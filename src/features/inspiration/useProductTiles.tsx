import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { ProductTile } from '@/components/ProductTile'
import type { TileState } from '@/components/ProductTile'
import { useCatalog } from '@/features/catalog/useCatalog'
import { useList } from '@/features/list/useList'
import { useListMutations } from '@/features/list/useToggleItem'
import type { Item, ListEntryWithItem } from '@/types/domain'
import type { Piatto } from './mesi'

function tileState(entry: ListEntryWithItem | undefined): TileState {
  if (!entry) return 'idle'
  return entry.status === 'cart' ? 'done' : 'active'
}

/**
 * Tile dei prodotti che si mettono in lista e si tolgono con un tocco, più la
 * ricerca dei prodotti del catalogo per nome (per gli ingredienti delle ricette).
 */
export function useProductTiles() {
  const catalog = useCatalog()
  const list = useList()
  const mutations = useListMutations()

  /** Prodotti del catalogo per nome, senza badare a maiuscole */
  const byName = useMemo(() => {
    const map = new Map<string, Item>()
    for (const item of catalog.items) {
      const key = item.name.toLowerCase()
      // il catalogo base vince su un eventuale prodotto personalizzato con lo stesso nome
      if (!map.has(key) || item.household_id === null) map.set(key, item)
    }
    return map
  }, [catalog.items])

  function toggle(item: Item) {
    const entry = list.entryByItemId.get(item.id)
    if (entry) mutations.remove(entry.id)
    else mutations.add(item)
  }

  function tiles(items: Item[]): ReactNode {
    return items.map((item) => {
      const entry = list.entryByItemId.get(item.id)
      return (
        <ProductTile
          key={item.id}
          name={item.name}
          icon={item.icon}
          state={tileState(entry)}
          onTap={() => toggle(item)}
        />
      )
    })
  }

  function ingredienti(piatto: Piatto): Item[] {
    return piatto.ingredienti
      .map((nome) => byName.get(nome.toLowerCase()))
      .filter((item): item is Item => Boolean(item))
  }

  return { catalog, tiles, ingredienti }
}
