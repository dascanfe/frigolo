/**
 * Coda offline per le modifiche alla lista.
 *
 * Con networkMode "online" TanStack Query mette in pausa le mutation quando il
 * dispositivo è offline: l'optimistic update resta visibile e la richiesta
 * parte al ritorno della rete. Perché sopravvivano anche a una chiusura
 * dell'app, la cache (mutation in pausa comprese) viene persistita su
 * IndexedDB e alla riapertura le mutation vengono riprese: serve quindi una
 * mutationFn registrata a livello globale, che sappia eseguire ogni tipo di
 * modifica a partire dalle sole variabili serializzate.
 *
 * Le modifiche partono una alla volta, nell'ordine in cui sono state fatte
 * (scope): così "Spesa finita" arriva al server dopo gli ultimi prodotti messi
 * nel carrello, anche con rete lenta o assente.
 */
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import { dehydrate, hydrate, onlineManager, useIsMutating } from '@tanstack/react-query'
import type { Mutation, QueryClient } from '@tanstack/react-query'
import { del, get, set } from 'idb-keyval'
import { useSyncExternalStore } from 'react'
import type { ListEntry } from '@/types/domain'
import { errorMessage } from './dbErrors'
import { supabase } from './supabase'

export const LIST_MUTATION_KEY = ['list-mutation'] as const

export type ListMutationVariables =
  | { type: 'insert'; householdId: string; row: ListEntry }
  | { type: 'remove'; householdId: string; entryId: string }
  | { type: 'patch'; householdId: string; entryId: string; changes: Partial<ListEntry> }
  | { type: 'clear'; householdId: string }
  /** Spesa finita: carrello -> storico. L'id distingue due spese uguali in coda */
  | { type: 'complete'; id: string; householdId: string; store: string | null }

/** Oltre questo tempo una richiesta è persa: si riprova, senza bloccare la coda */
const TIMEOUT_MS = 15_000

/** Come cambiano le righe della lista per ogni tipo di modifica */
export function applyListChange(rows: ListEntry[], variables: ListMutationVariables): ListEntry[] {
  switch (variables.type) {
    case 'insert':
      return [...rows.filter((r) => r.item_id !== variables.row.item_id), variables.row]
    case 'remove':
      return rows.filter((r) => r.id !== variables.entryId)
    case 'patch':
      return rows.map((r) => (r.id === variables.entryId ? { ...r, ...variables.changes } : r))
    case 'clear':
      return []
    case 'complete':
      return rows.filter((r) => r.status !== 'cart')
  }
}

/**
 * Righe lette dal server con sopra le modifiche non ancora arrivate: senza,
 * un ricaricamento a metà coda farebbe tornare indietro la lista per un attimo.
 */
export function withPendingChanges(
  queryClient: QueryClient,
  householdId: string,
  rows: ListEntry[],
): ListEntry[] {
  return pendingListMutations(queryClient)
    .map((m) => m.state.variables as ListMutationVariables)
    .filter((variables) => variables.householdId === householdId)
    .reduce(applyListChange, rows)
}

function pendingListMutations(queryClient: QueryClient): Mutation[] {
  return queryClient
    .getMutationCache()
    .findAll({ mutationKey: LIST_MUTATION_KEY, status: 'pending' })
}

/** Errori del database che riprovando non cambiano (permessi, limiti, dati non validi) */
export function isPermanentError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : ''
  return /^(22|23|42|P0|PT)[0-9A-Z]{3}$/.test(code)
}

/** Esegue una modifica alla lista contro Supabase */
export async function runListMutation(variables: ListMutationVariables): Promise<void> {
  const signal = AbortSignal.timeout(TIMEOUT_MS)
  switch (variables.type) {
    case 'insert': {
      const { error } = await supabase
        .from('list_entries')
        .upsert(variables.row, { onConflict: 'id' })
        .abortSignal(signal)
      if (error) throw error
      return
    }
    case 'remove': {
      const { error } = await supabase
        .from('list_entries')
        .delete()
        .eq('id', variables.entryId)
        .abortSignal(signal)
      if (error) throw error
      return
    }
    case 'patch': {
      const { error } = await supabase
        .from('list_entries')
        .update(variables.changes)
        .eq('id', variables.entryId)
        .abortSignal(signal)
      if (error) throw error
      return
    }
    case 'clear': {
      const { error } = await supabase
        .from('list_entries')
        .delete()
        .eq('household_id', variables.householdId)
        .abortSignal(signal)
      if (error) throw error
      return
    }
    case 'complete': {
      const { error } = await supabase
        .rpc('complete_shopping_trip', {
          p_household_id: variables.householdId,
          p_store: variables.store ?? undefined,
        })
        .abortSignal(signal)
      // carrello già vuoto: la spesa risulta chiusa (la risposta di un tentativo
      // precedente si è persa, o l'ha chiusa un'altra persona della lista)
      if (error && !errorMessage(error).includes('Nessun articolo nel carrello')) throw error
      return
    }
  }
}

/** Da chiamare una volta, prima del provider: rende riprendibili le mutation persistite */
export function registerOfflineMutations(queryClient: QueryClient) {
  queryClient.setMutationDefaults(LIST_MUTATION_KEY, {
    mutationFn: runListMutation,
    scope: { id: 'list' },
    retry: (count, error) => count < 3 && !isPermanentError(error),
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30_000),
    onSuccess: (_data, variables: ListMutationVariables) => {
      if (variables.type !== 'complete') return
      const { householdId } = variables
      void queryClient.invalidateQueries({ queryKey: ['purchases', householdId] })
      void queryClient.invalidateQueries({ queryKey: ['analytics', householdId] })
    },
  })
  // copia di salvataggio delle modifiche in coda, indipendente dalla cache principale
  // (che cambiando versione dell'app viene scartata dal "buster")
  let timer: number | undefined
  queryClient.getMutationCache().subscribe(() => {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => void savePendingMutations(queryClient), 300)
  })
}

const PENDING_KEY = 'frigolo-pending-mutations'

/**
 * Salva subito le modifiche in coda su IndexedDB. Si chiama prima di
 * ricaricare la pagina per un aggiornamento: la cache principale è throttled e
 * con una versione nuova viene scartata, questa copia no. Comprende anche la
 * modifica in volo o in attesa di riprovare (la cache principale salva solo
 * quelle in pausa): segnata in pausa, alla riapertura riparte. Rifarla è innocuo.
 */
export async function savePendingMutations(queryClient: QueryClient): Promise<void> {
  try {
    const { mutations } = dehydrate(queryClient, {
      shouldDehydrateQuery: () => false,
      shouldDehydrateMutation: (m) =>
        m.state.status === 'pending' &&
        (m.state.isPaused || m.options.mutationKey?.[0] === LIST_MUTATION_KEY[0]),
    })
    const paused = mutations.map((m) => ({ ...m, state: { ...m.state, isPaused: true } }))
    if (paused.length > 0) await set(PENDING_KEY, JSON.stringify(paused))
    else await del(PENDING_KEY)
  } catch {
    // il salvataggio è un extra: se fallisce resta la cache principale
  }
}

/**
 * Rimette in coda le modifiche salvate da savePendingMutations. La copia è più
 * fresca della cache principale e ha l'ordine giusto: le modifiche in pausa che
 * ci sono in entrambe si tolgono e si ricaricano da qui, senza doppioni.
 */
export async function restorePendingMutations(queryClient: QueryClient): Promise<void> {
  try {
    const raw = await get<string>(PENDING_KEY)
    if (!raw) return
    const saved = JSON.parse(raw) as ReturnType<typeof dehydrate>['mutations']
    const savedKeys = new Set(saved.map((m) => JSON.stringify(m.state.variables)))
    const cache = queryClient.getMutationCache()
    for (const mutation of cache.getAll()) {
      const duplicate = savedKeys.has(JSON.stringify(mutation.state.variables))
      if (mutation.state.isPaused && duplicate) cache.remove(mutation)
    }
    hydrate(queryClient, { mutations: saved, queries: [] })
  } catch {
    // dati illeggibili: si ignorano
  }
}

/** Persister su IndexedDB (idb-keyval), una sola chiave per tutta la cache */
export const queryPersister = createAsyncStoragePersister({
  storage: {
    getItem: async (key) => (await get<string>(key)) ?? null,
    setItem: (key, value) => set(key, value),
    removeItem: (key) => del(key),
  },
  key: 'frigolo-query-cache',
  throttleTime: 1000,
})

/** Stato di rete come visto da TanStack Query (navigator.onLine + eventi) */
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(
    (callback) => onlineManager.subscribe(callback),
    () => onlineManager.isOnline(),
    () => true,
  )
}

/** Quante modifiche alla lista sono in attesa di rete */
export function usePendingListMutations(): number {
  return useIsMutating({ mutationKey: LIST_MUTATION_KEY, predicate: (m) => m.state.isPaused })
}
