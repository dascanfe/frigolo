import { useEffect, useState } from 'react'
import { CloudOff, RefreshCw } from 'lucide-react'
import { useOnlineStatus, usePendingListMutations } from '@/lib/offlineQueue'
import { it as t } from '@/i18n/it'

/** Con la rete, la coda si svuota in un attimo: si segnala solo se dura */
const SYNC_DELAY_MS = 1500

/**
 * Pillola discreta in alto: compare offline, o mentre le modifiche fatte
 * offline vengono sincronizzate al ritorno della rete.
 */
export function OfflineBanner() {
  const online = useOnlineStatus()
  const pending = usePendingListMutations()

  const syncing = online && pending > 0
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!syncing) return
    const timeout = window.setTimeout(() => setSlow(true), SYNC_DELAY_MS)
    return () => {
      window.clearTimeout(timeout)
      setSlow(false)
    }
  }, [syncing])

  if (online && !(syncing && slow)) return null

  let message: string
  if (!online) {
    message =
      pending === 1
        ? t.offline.pendingOne
        : pending > 1
          ? t.offline.pendingMany(pending)
          : t.offline.idle
  } else {
    message = t.offline.syncing(pending)
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-40 flex justify-center px-4"
      style={{ top: 'calc(var(--safe-top) + 8px)' }}
      role="status"
      aria-live="polite"
    >
      <div className="glass flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-primary">
        {online ? (
          <RefreshCw size={14} className="animate-spin text-accent" aria-hidden="true" />
        ) : (
          <CloudOff size={14} className="text-secondary" aria-hidden="true" />
        )}
        {message}
      </div>
    </div>
  )
}
