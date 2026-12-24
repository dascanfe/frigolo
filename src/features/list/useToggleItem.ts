import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useHousehold } from '@/features/auth/useHousehold'
import { haptics } from '@/lib/haptics'
import { LIST_MUTATION_KEY, applyListChange } from '@/lib/offlineQueue'
import type { ListMutationVariables } from '@/lib/offlineQueue'
import { armTripShareNudge } from '@/features/tips/shareNudge'
import { markFirstAdd, triggerTip } from '@/features/tips/tips'
import { describeDbError, describeQuotaError } from '@/lib/dbErrors'
import { it as t } from '@/i18n/it'
import { toast } from '@/lib/toast'
import type { Item, ListEntry, ListEntryStatus } from '@/types/domain'
import { listQueryKey } from './useList'

interface AddOptions {
  quantity?: number
  unit?: string | null
  note?: string | null
  store?: string | null
}

interface EntryPatch {
  quantity?: number
  unit?: string | null
  note?: string | null
  store?: string | null
}

interface MutationContext {
  previous: ListEntry[]
}

/**
 * Tutte le mutation sulla lista, con optimistic update e rollback.
 * La cache di ['list', householdId] viene aggiornata subito; se la richiesta
 * fallisce si ripristina lo snapshot. L'invalidazione finale parte solo quando
 * non ci sono altre mutation in volo, così tap rapidi in sequenza non si
 * sovrascrivono a vicenda con un refetch intermedio.
 *
 * La mutationFn vive in lib/offlineQueue (default globale della chiave), così
 * le modifiche fatte offline vengono riprese anche dopo aver chiuso l'app.
 */
export function useListMutations() {
  const { household, members, userId } = useHousehold()
  const queryClient = useQueryClient()
  const queryKey = listQueryKey(household.id)

  const mutation = useMutation<void, Error, ListMutationVariables, MutationContext>({
    mutationKey: LIST_MUTATION_KEY,
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<ListEntry[]>(queryKey) ?? []
      queryClient.setQueryData<ListEntry[]>(queryKey, applyListChange(previous, variables))
      return { previous }
    },
    onError: (error, variables, context) => {
      if (context) queryClient.setQueryData(queryKey, context.previous)
      if (variables.type === 'complete') {
        toast(describeDbError(error, t.trip.failed), 'error')
        return
      }
      // i limiti della lista (300 prodotti) vanno spiegati, il resto si riprova da solo
      const quota = describeQuotaError(error)
      if (quota) toast(quota, 'error')
    },
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: LIST_MUTATION_KEY }) <= 1) {
        void queryClient.invalidateQueries({ queryKey })
      }
    },
  })

  const householdId = household.id

  return {
    /** Aggiunge un prodotto alla lista (stato "da comprare") */
    add(item: Item, options: AddOptions = {}) {
      haptics.tap()
      markFirstAdd()
      triggerTip('added')
      const row: ListEntry = {
        id: crypto.randomUUID(),
        household_id: householdId,
        item_id: item.id,
        quantity: options.quantity ?? 1,
        unit: options.unit ?? item.default_unit,
        note: options.note?.trim() || null,
        store: options.store ?? null,
        status: 'todo',
        added_by: userId,
        added_at: new Date().toISOString(),
        checked_at: null,
      }
      mutation.mutate({ type: 'insert', householdId, row })
    },
    /** Toglie una riga dalla lista */
    remove(entryId: string) {
      haptics.tap()
      mutation.mutate({ type: 'remove', householdId, entryId })
    },
    /** Da comprare <-> nel carrello */
    setStatus(entryId: string, status: ListEntryStatus) {
      haptics.tap()
      if (status === 'cart') {
        triggerTip('cart')
        triggerTip('finish')
      }
      mutation.mutate({
        type: 'patch',
        householdId,
        entryId,
        changes: { status, checked_at: status === 'cart' ? new Date().toISOString() : null },
      })
    },
    /** Quantità, unità, nota */
    update(entryId: string, changes: EntryPatch) {
      mutation.mutate({
        type: 'patch',
        householdId,
        entryId,
        changes: {
          ...changes,
          note: changes.note === undefined ? undefined : changes.note?.trim() || null,
        },
      })
    },
    /** Svuota tutta la lista */
    clear() {
      mutation.mutate({ type: 'clear', householdId })
    },
    /**
     * Spesa finita: carrello -> storico. Passa dalla stessa coda delle altre
     * modifiche: parte dopo gli ultimi tocchi e, senza rete, resta in attesa
     * anche se si chiude l'app.
     */
    completeTrip(store: string | null, onError: () => void) {
      haptics.success()
      triggerTip('firstTrip')
      if (members.length === 1) armTripShareNudge()
      mutation.mutate(
        { type: 'complete', id: crypto.randomUUID(), householdId, store },
        { onError },
      )
    },
    lastError: mutation.error,
  }
}
