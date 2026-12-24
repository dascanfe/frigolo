import { QueryClient, onlineManager } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ListEntry } from '@/types/domain'
import type { ListMutationVariables } from './offlineQueue'

const { calls, store, reply } = vi.hoisted(() => ({
  calls: [] as string[],
  store: new Map<string, string>(),
  reply: { next: [] as ({ code: string; message: string } | null)[], delay: 0 },
}))

vi.mock('idb-keyval', () => ({
  get: (key: string) => Promise.resolve(store.get(key)),
  set: (key: string, value: string) => Promise.resolve(void store.set(key, value)),
  del: (key: string) => Promise.resolve(void store.delete(key)),
}))

vi.mock('./supabase', () => {
  function request(name: string) {
    const builder = {
      eq: () => builder,
      abortSignal: async () => {
        calls.push(`inizio ${name}`)
        await new Promise((resolve) => setTimeout(resolve, reply.delay))
        calls.push(`fine ${name}`)
        return { error: reply.next.shift() ?? null }
      },
    }
    return builder
  }
  return {
    supabase: {
      from: () => ({
        upsert: () => request('insert'),
        update: () => request('patch'),
        delete: () => request('remove'),
      }),
      rpc: () => request('complete'),
    },
  }
})

const {
  LIST_MUTATION_KEY,
  isPermanentError,
  registerOfflineMutations,
  restorePendingMutations,
  savePendingMutations,
  withPendingChanges,
} = await import('./offlineQueue')
type Variables = ListMutationVariables

const householdId = 'casa'
const row = (id: string, status: ListEntry['status'] = 'todo'): ListEntry => ({
  id,
  household_id: householdId,
  item_id: `item-${id}`,
  quantity: 1,
  unit: null,
  note: null,
  store: null,
  status,
  added_by: null as unknown as ListEntry['added_by'],
  added_at: '2026-12-25T10:00:00Z',
  checked_at: null,
})
const insert: Variables = { type: 'insert', householdId, row: row('a') }
const patch: Variables = { type: 'patch', householdId, entryId: 'a', changes: { status: 'cart' } }
const complete: Variables = { type: 'complete', id: 'spesa-1', householdId, store: null }

const clients: QueryClient[] = []

function newClient() {
  const client = new QueryClient()
  clients.push(client)
  registerOfflineMutations(client)
  client.mount()
  return client
}

function run(client: QueryClient, variables: Variables) {
  const options = client.defaultMutationOptions({ mutationKey: LIST_MUTATION_KEY })
  const mutation = client.getMutationCache().build(client, options)
  void mutation.execute(variables).catch(() => undefined)
  return mutation
}

const starts = () => calls.filter((c) => c.startsWith('inizio')).map((c) => c.slice(7))

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', globalThis)
  calls.length = 0
  store.clear()
  reply.next = []
  reply.delay = 50
  onlineManager.setOnline(true)
})
afterEach(() => {
  for (const client of clients.splice(0)) {
    client.unmount()
    client.clear()
  }
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  onlineManager.setOnline(true)
})

describe('coda delle modifiche alla lista', () => {
  it('Spesa finita parte solo dopo gli ultimi tocchi ancora in volo', async () => {
    const client = newClient()
    run(client, insert)
    run(client, patch)
    run(client, complete)
    await vi.advanceTimersByTimeAsync(1000)
    expect(calls).toEqual([
      'inizio insert',
      'fine insert',
      'inizio patch',
      'fine patch',
      'inizio complete',
      'fine complete',
    ])
  })

  it('senza rete aspetta, e riparte in ordine quando torna', async () => {
    const client = newClient()
    onlineManager.setOnline(false)
    run(client, patch)
    run(client, complete)
    await vi.advanceTimersByTimeAsync(5000)
    expect(calls).toEqual([])
    onlineManager.setOnline(true)
    await vi.advanceTimersByTimeAsync(1000)
    expect(starts()).toEqual(['patch', 'complete'])
  })

  it("sopravvive alla chiusura dell'app, senza doppioni e in ordine", async () => {
    const before = newClient()
    onlineManager.setOnline(false)
    run(before, insert)
    run(before, patch)
    run(before, complete)
    await vi.advanceTimersByTimeAsync(500)
    before.unmount()

    const after = newClient()
    await restorePendingMutations(after)
    await restorePendingMutations(after)
    expect(after.getMutationCache().getAll()).toHaveLength(3)
    onlineManager.setOnline(true)
    await vi.advanceTimersByTimeAsync(1000)
    expect(starts()).toEqual(['insert', 'patch', 'complete'])
    expect(store.size).toBe(0)
  })

  it('salva anche la modifica in volo quando si chiude con poca rete', async () => {
    const before = newClient()
    reply.delay = 10_000
    run(before, complete)
    await vi.advanceTimersByTimeAsync(10)
    await savePendingMutations(before)
    const saved = store.get('frigolo-pending-mutations')
    expect(saved).toContain('spesa-1')
    before.clear()
    calls.length = 0
    reply.delay = 50
    store.set('frigolo-pending-mutations', saved ?? '')

    const after = newClient()
    await restorePendingMutations(after)
    void after.resumePausedMutations()
    await vi.advanceTimersByTimeAsync(1000)
    expect(starts()).toEqual(['complete'])
  })

  it('riprova gli errori di rete ma non quelli definitivi', async () => {
    const client = newClient()
    reply.next = [{ code: '', message: 'TypeError: Failed to fetch' }, null]
    const lost = run(client, complete)
    await vi.advanceTimersByTimeAsync(5000)
    expect(starts()).toHaveLength(2)
    expect(lost.state.status).toBe('success')

    reply.next = [{ code: 'P0001', message: 'Limite raggiunto' }]
    const refused = run(client, complete)
    await vi.advanceTimersByTimeAsync(5000)
    expect(starts()).toHaveLength(3)
    expect(refused.state.status).toBe('error')
  })

  it('carrello già vuoto sul server: la spesa risulta chiusa', async () => {
    const client = newClient()
    reply.next = [{ code: 'P0001', message: 'Nessun articolo nel carrello' }]
    const mutation = run(client, complete)
    await vi.advanceTimersByTimeAsync(1000)
    expect(mutation.state.status).toBe('success')
  })

  it('le righe rilette dal server tengono conto delle modifiche in coda', () => {
    const client = newClient()
    onlineManager.setOnline(false)
    run(client, patch)
    run(client, complete)
    expect(withPendingChanges(client, householdId, [row('a'), row('b')])).toEqual([row('b')])
    expect(withPendingChanges(client, 'altra', [row('a')])).toEqual([row('a')])
  })

  it('riconosce gli errori definitivi dal codice', () => {
    expect(isPermanentError({ code: '42501' })).toBe(true)
    expect(isPermanentError({ code: '' })).toBe(false)
    expect(isPermanentError(new Error('rete'))).toBe(false)
  })
})
