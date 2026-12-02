/** Un gruppo della lista "Da comprare": i prodotti di un supermercato, o quelli "Ovunque" */
export interface StoreGroup<T> {
  /** Nome del supermercato, null per i prodotti senza supermercato ("Ovunque") */
  store: string | null
  entries: T[]
}

/**
 * Divide i prodotti per supermercato: prima i supermercati in ordine alfabetico,
 * poi quelli senza supermercato ("Ovunque"), che si possono prendere dappertutto.
 * Dentro ogni gruppo resta l'ordine ricevuto (quello di corsia).
 */
export function groupByStore<T extends { store: string | null }>(entries: T[]): StoreGroup<T>[] {
  const byStore = new Map<string, T[]>()
  const anywhere: T[] = []
  for (const entry of entries) {
    if (entry.store === null) {
      anywhere.push(entry)
      continue
    }
    const group = byStore.get(entry.store)
    if (group) group.push(entry)
    else byStore.set(entry.store, [entry])
  }
  const groups: StoreGroup<T>[] = [...byStore.keys()]
    .sort((a, b) => a.localeCompare(b, 'it'))
    .map((store) => ({ store, entries: byStore.get(store) ?? [] }))
  if (anywhere.length > 0) groups.push({ store: null, entries: anywhere })
  return groups
}
