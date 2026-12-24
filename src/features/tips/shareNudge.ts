/**
 * Invito discreto a condividere la lista, in due momenti e una volta per
 * ciascuno: al primo prodotto di chi parte da zero (lista vuota, nessuna
 * spesa) e dopo una spesa finita da soli, quando si è capito a cosa serve.
 * Sparisce appena viene chiuso o aperto. Store minimale per useSyncExternalStore.
 */

export type ShareNudgeMoment = 'first' | 'trip'
const KEYS: Record<ShareNudgeMoment, string> = {
  first: 'frigolo:share-nudge',
  trip: 'frigolo:share-nudge-trip',
}
type NudgeState = 'pending' | 'done'

const listeners = new Set<() => void>()

function read(moment: ShareNudgeMoment): NudgeState | null {
  try {
    const value = window.localStorage.getItem(KEYS[moment])
    return value === 'pending' || value === 'done' ? value : null
  } catch {
    return null
  }
}

function write(moment: ShareNudgeMoment, value: NudgeState) {
  try {
    window.localStorage.setItem(KEYS[moment], value)
  } catch {
    // storage non disponibile: l'invito vale solo finché non lo si chiude
  }
  for (const listener of listeners) listener()
}

/** Al primo prodotto di chi parte da zero: da ora l'invito può comparire */
export function armShareNudge() {
  if (read('first') === null) write('first', 'pending')
}

/** Dopo "Spesa finita" di chi è da solo nella lista: la seconda e ultima occasione */
export function armTripShareNudge() {
  if (read('trip') === null) write('trip', 'pending')
}

/** Chiuso o usato: quel momento non torna più */
export function dismissShareNudge() {
  for (const moment of ['first', 'trip'] as const) {
    if (read(moment) === 'pending') write(moment, 'done')
  }
}

/** Qualcuno è entrato nella lista: niente più inviti, nemmeno più avanti */
export function closeShareNudges() {
  for (const moment of ['first', 'trip'] as const) {
    if (read(moment) !== 'done') write(moment, 'done')
  }
}

/** Il momento da mostrare ora: dopo una spesa conta di più quello della spesa */
export function getShareNudge(): ShareNudgeMoment | null {
  if (read('trip') === 'pending') return 'trip'
  return read('first') === 'pending' ? 'first' : null
}

export function isShareNudgePending(): boolean {
  return getShareNudge() !== null
}

export function subscribeShareNudge(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
