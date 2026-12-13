import { Pencil, Store, X } from 'lucide-react'
import { it as t } from '@/i18n/it'

interface SelectionBarProps {
  count: number
  onWhere: () => void
  /** Solo con un prodotto selezionato: apre la sua scheda */
  onEdit?: () => void
  onCancel: () => void
}

/** Barra in basso durante la selezione multipla, al posto di "Spesa finita" */
export function SelectionBar({ count, onWhere, onEdit, onCancel }: SelectionBarProps) {
  return (
    <div
      className="fixed inset-x-0 z-20 flex justify-center px-4"
      style={{ bottom: 'calc(var(--nav-offset) + 12px)' }}
    >
      <div
        className="flex w-full max-w-md items-center gap-2 rounded-full bg-[color:var(--text-primary)] p-1.5 pl-2 text-[color:var(--bg-app)] shadow-[0_14px_34px_rgb(0_0_0/0.28)]"
        role="toolbar"
        aria-label={count === 1 ? t.list.selectedOne : t.list.selected(String(count))}
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label={t.list.cancelSelection}
          className="flex size-10 shrink-0 items-center justify-center rounded-full active:bg-white/15"
        >
          <X size={20} strokeWidth={2.5} aria-hidden="true" />
        </button>
        <span className="min-w-0 flex-1 truncate text-sm font-black" aria-live="polite">
          {count === 1 ? t.list.selectedOne : t.list.selected(String(count))}
        </span>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-black active:bg-white/15"
          >
            <Pencil size={16} strokeWidth={2.5} aria-hidden="true" />
            {t.list.edit}
          </button>
        )}
        <button
          type="button"
          onClick={onWhere}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-black text-[color:var(--on-accent)] active:brightness-95"
        >
          <Store size={16} strokeWidth={2.5} aria-hidden="true" />
          {t.list.whereToBuy}
        </button>
      </div>
    </div>
  )
}
