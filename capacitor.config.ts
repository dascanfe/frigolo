import type { CapacitorConfig } from '@capacitor/cli'

/**
 * App iOS di Frigolo (Capacitor). Stesso codice e stessa build della PWA:
 * `pnpm ios:sync` copia `dist/` nel progetto Xcode in `ios/`.
 * Guida: docs/SVILUPPO.md, sezione "App iOS".
 */
const config: CapacitorConfig = {
  appId: 'com.dascanfe.frigolo',
  appName: 'Frigolo',
  webDir: 'dist',
  // colore di fondo della webview durante l'avvio (background_color del manifest)
  backgroundColor: '#F4ECE2',
  ios: {
    // la pagina gestisce da sola le aree sicure (env(safe-area-inset-*))
    contentInset: 'never',
    // niente anteprima dei link al tocco prolungato: l'app usa il long press
    allowsLinkPreview: false,
  },
}

export default config
