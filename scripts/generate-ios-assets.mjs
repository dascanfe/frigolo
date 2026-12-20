/**
 * Icona e schermata di avvio dell'app iOS (Capacitor) a partire da
 * assets/mascot.webp, come le icone della PWA (scripts/generate-icons.mjs).
 *
 *   node scripts/generate-ios-assets.mjs
 *
 * - icona 1024x1024 senza trasparenza (l'App Store la rifiuta) e senza angoli
 *   arrotondati: li applica iOS;
 * - splash 2732x2732 su fondo crema: iOS la ritaglia al centro (aspectFill),
 *   quindi la mascotte resta piccola e centrata.
 *
 * Provvisorie finché Paprika non disegna le versioni definitive.
 */
import path from 'node:path'
import sharp from 'sharp'

const BG = '#F4ECE2'
const MASCOT = path.resolve('assets/mascot.webp')
const ASSETS = path.resolve('ios/App/App/Assets.xcassets')

async function centred(size, glyph, outFile) {
  const mascot = await sharp(MASCOT)
    .resize(glyph, glyph, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer()
  await sharp({ create: { width: size, height: size, channels: 3, background: BG } })
    .composite([{ input: mascot, gravity: 'centre' }])
    .flatten({ background: BG })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(outFile)
  console.log('scritto', path.relative(process.cwd(), outFile))
}

await centred(1024, 860, path.join(ASSETS, 'AppIcon.appiconset/AppIcon-512@2x.png'))
for (const name of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']) {
  await centred(2732, 640, path.join(ASSETS, 'Splash.imageset', name))
}
