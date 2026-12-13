import { Check, MapPin, Plus, Store } from 'lucide-react'
import { useState } from 'react'
import { BottomSheet } from '@/components/BottomSheet'
import { Button } from '@/components/Button'
import { it as t } from '@/i18n/it'
import { pluralize } from '@/lib/format'
import { useStores } from './useStores'

interface StoreBulkSheetProps {
  open: boolean
  /** Quanti prodotti sono selezionati, per il sottotitolo */
  count: number
  /** Supermercato in comune ai prodotti scelti, se ce n'è uno (undefined se diversi) */
  current: string | null | undefined
  onChoose: (store: string | null) => void
  onClose: () => void
}

/**
 * "Dove li compri?": un tocco su un supermercato (o "Ovunque") lo assegna a
 * tutti i prodotti selezionati. Si può anche aggiungere un supermercato nuovo;
 * rinominarli ed eliminarli resta nella scheda del singolo prodotto.
 */
export function StoreBulkSheet({ open, count, current, onChoose, onClose }: StoreBulkSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} title={t.list.whereToBuyTitle}>
      {open && <StoreChoices count={count} current={current} onChoose={onChoose} />}
    </BottomSheet>
  )
}

function StoreChoices({
  count,
  current,
  onChoose,
}: Pick<StoreBulkSheetProps, 'count' | 'current' | 'onChoose'>) {
  const { stores, addStore } = useStores()
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function submitNew() {
    if (!name.trim()) return
    setError(null)
    try {
      onChoose(await addStore.mutateAsync(name))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Non sono riuscito ad aggiungerlo')
    }
  }

  const options: { label: string; value: string | null }[] = [
    ...stores.map((s) => ({ label: s, value: s })),
    { label: t.list.anywhere, value: null },
  ]

  return (
    <div className="flex flex-col gap-3 pb-2">
      <p className="text-sm text-secondary">
        {pluralize(count, 'prodotto selezionato', 'prodotti selezionati')}
      </p>
      <ul className="flex flex-col gap-2">
        {options.map((option) => {
          const isCurrent = current !== undefined && current === option.value
          return (
            <li key={option.value ?? ''}>
              <button
                type="button"
                onClick={() => onChoose(option.value)}
                className="flex min-h-12 w-full items-center gap-3 rounded-2xl bg-surface px-4 text-left text-base font-bold text-primary ring-1 ring-subtle active:bg-sand/40"
              >
                {option.value === null ? (
                  <MapPin size={18} className="text-secondary" aria-hidden="true" />
                ) : (
                  <Store size={18} className="text-secondary" aria-hidden="true" />
                )}
                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                {isCurrent && (
                  <Check size={18} strokeWidth={2.5} className="text-accent" aria-label="attuale" />
                )}
              </button>
            </li>
          )
        })}
      </ul>

      {adding ? (
        <div className="flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                void submitNew()
              }
            }}
            maxLength={40}
            autoFocus
            autoCapitalize="words"
            placeholder="Nome del supermercato"
            aria-label="Nome del nuovo supermercato"
            className="h-11 min-w-0 flex-1 rounded-2xl bg-elevated px-4 text-base text-primary ring-1 ring-subtle focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <Button
            type="button"
            className="h-11 px-4"
            onClick={() => void submitNew()}
            disabled={addStore.isPending || !name.trim()}
          >
            Aggiungi
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="flex min-h-12 w-full items-center gap-3 rounded-2xl border border-dashed border-[color:var(--border-subtle)] px-4 text-left text-base font-bold text-secondary"
        >
          <Plus size={18} aria-hidden="true" />
          Aggiungi un supermercato
        </button>
      )}
      {error && (
        <p className="text-xs font-bold text-rust" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
