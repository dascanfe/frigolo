/**
 * Feedback aptico. Nell'app nativa usa il Taptic Engine (@capacitor/haptics);
 * sul web la vibrazione del browser, dove c'è (Android Chrome sì, iOS Safari no).
 * Fallisce in silenzio: è un dettaglio, non deve mai rompere l'interazione.
 */
import { isNativeApp } from './native'

type NativeKind = 'light' | 'success' | 'medium'

function vibrate(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern)
    }
  } catch {
    // alcuni browser lanciano se la pagina non è stata ancora toccata
  }
}

function nativeHaptic(kind: NativeKind): void {
  void import('@capacitor/haptics')
    .then(({ Haptics, ImpactStyle, NotificationType }) => {
      if (kind === 'success') return Haptics.notification({ type: NotificationType.Success })
      return Haptics.impact({ style: kind === 'light' ? ImpactStyle.Light : ImpactStyle.Medium })
    })
    .catch(() => {
      // plugin assente o non disponibile: niente
    })
}

function feedback(kind: NativeKind, pattern: number | number[]): void {
  if (isNativeApp()) nativeHaptic(kind)
  else vibrate(pattern)
}

export const haptics = {
  /** tocco leggero: aggiunta o spostamento di un prodotto */
  tap: () => feedback('light', 10),
  /** conferma: spesa completata */
  success: () => feedback('success', [10, 40, 10]),
  /** long press riconosciuto */
  hold: () => feedback('medium', 15),
}
