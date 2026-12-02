import { describe, expect, it } from 'vitest'
import { groupByStore } from './groupByStore'

const e = (id: string, store: string | null) => ({ id, store })

describe('groupByStore', () => {
  it('supermercati in ordine alfabetico, "Ovunque" in fondo', () => {
    const groups = groupByStore([e('1', null), e('2', 'Lidl'), e('3', 'Esselunga'), e('4', null)])
    expect(groups.map((g) => g.store)).toEqual(['Esselunga', 'Lidl', null])
    expect(groups[2]?.entries.map((x) => x.id)).toEqual(['1', '4'])
  })

  it("dentro ogni gruppo tiene l'ordine di corsia ricevuto", () => {
    const groups = groupByStore([e('a', 'Coop'), e('b', null), e('c', 'Coop'), e('d', 'Coop')])
    expect(groups[0]?.entries.map((x) => x.id)).toEqual(['a', 'c', 'd'])
  })

  it('senza supermercati resta un solo gruppo "Ovunque"', () => {
    expect(groupByStore([e('1', null), e('2', null)])).toEqual([
      { store: null, entries: [e('1', null), e('2', null)] },
    ])
  })

  it('lista vuota: nessun gruppo', () => {
    expect(groupByStore([])).toEqual([])
  })
})
