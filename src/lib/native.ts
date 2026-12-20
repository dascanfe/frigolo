/**
 * App nativa (Capacitor, iOS): cosa cambia rispetto alla PWA.
 *
 * Nell'app i file sono dentro il pacchetto e la pagina gira su
 * `capacitor://localhost`, quindi:
 * - i link da mandare fuori (email di Supabase, inviti) usano l'indirizzo
 *   pubblico dell'app, non `window.location.origin`;
 * - niente service worker (i file sono già sul telefono, gli aggiornamenti
 *   passano dall'App Store);
 * - niente banner di installazione e niente donazioni con link esterni
 *   (regola 3.1.1 dell'App Store);
 * - i link universali (`https://frigolo.dascanfe.com/auth/confirm?...`,
 *   `/invito/<token>`) aprono l'app: l'indirizzo arriva da `@capacitor/app` e
 *   si ricarica la pagina su quel percorso, così lo leggono gli stessi
 *   `captureAuthConfirm` e `captureInviteFromUrl` della PWA.
 *
 * Sul web `Capacitor.isNativePlatform()` è false e tutto resta com'era.
 */
import { Capacitor } from '@capacitor/core'

/** Indirizzo pubblico dell'app web, quello dei link nelle email e negli inviti */
export const PUBLIC_APP_URL = 'https://frigolo.dascanfe.com'

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform()
}

/** Origine da usare nei link che escono dall'app (email, inviti) */
export function publicOrigin(): string {
  return isNativeApp() ? PUBLIC_APP_URL : window.location.origin
}

/** Host da mostrare all'utente (testo dell'invito) */
export function publicHost(): string {
  return new URL(publicOrigin()).host
}

/** Percorsi che un link universale può aprire nell'app */
const HANDLED_PATH = /^\/(auth\/confirm\/?|invito\/[^/]+\/?)$/

/**
 * Dal link universale ricevuto al percorso da aprire nell'app (con la query),
 * null se il link non è dell'app o non è uno dei percorsi gestiti.
 */
export function appPathFromUrl(rawUrl: string, publicUrl = PUBLIC_APP_URL): string | null {
  let url: URL
  try {
    url = new URL(rawUrl)
  } catch {
    return null
  }
  if (url.origin !== new URL(publicUrl).origin) return null
  if (!HANDLED_PATH.test(url.pathname)) return null
  return `${url.pathname}${url.search}`
}

const LAUNCH_URL_KEY = 'frigolo:launch-url'

/** True se questo link di avvio è già stato aperto (e lo segna come aperto) */
function alreadyOpened(url: string): boolean {
  try {
    if (sessionStorage.getItem(LAUNCH_URL_KEY) === url) return true
    sessionStorage.setItem(LAUNCH_URL_KEY, url)
    return false
  } catch {
    return true // senza sessionStorage meglio non rischiare un ciclo di ricariche
  }
}

/** Salva la coda offline e apre il percorso ricaricando la pagina */
async function openPath(path: string) {
  try {
    const [{ savePendingMutations }, { queryClient }] = await Promise.all([
      import('./offlineQueue'),
      import('./queryClient'),
    ])
    await savePendingMutations(queryClient)
  } catch {
    // si apre comunque: resta la cache principale
  }
  window.location.assign(path)
}

/** Da chiamare una volta all'avvio (main.tsx). Sul web non fa niente. */
export function setupNativeApp() {
  if (!isNativeApp()) return
  document.documentElement.dataset.native = Capacitor.getPlatform()
  void import('@capacitor/app').then(async ({ App }) => {
    const handle = (rawUrl: string | undefined) => {
      const path = rawUrl ? appPathFromUrl(rawUrl) : null
      if (path) void openPath(path)
    }
    // App aperta da chiusa con un link: l'indirizzo della pagina è ancora "/".
    // getLaunchUrl resta lo stesso anche dopo la ricarica: si apre una volta sola.
    const launch = await App.getLaunchUrl()
    if (launch?.url && !alreadyOpened(launch.url)) handle(launch.url)
    // app già aperta (o in background) quando arriva il link
    void App.addListener('appUrlOpen', (event) => handle(event.url))
  })
}
