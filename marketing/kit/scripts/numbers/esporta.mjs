// Esporta il piano Instagram in JSON per il file Numbers (vedi crea.js)
//   node esporta.mjs <repo> <pacchetto-instagram> <uscita.json>
import fs from 'node:fs'
import path from 'node:path'
const [repo, pacchetto, out] = process.argv.slice(2)
const { CONTENUTI, PAGINA } = await import(path.join(repo, 'marketing/kit/scripts/instagram-dati.mjs'))
const { RACCOLTE } = await import(path.join(repo, 'marketing/kit/scripts/storie-pagina-dati.mjs'))
const giorni = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab']
const mesi = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']
const fmt = (d) => { const x = new Date(d + 'T12:00:00'); return `${giorni[x.getDay()]} ${x.getDate()} ${mesi[x.getMonth()]}` }
const leggi = (f) => { try { return fs.readFileSync(f, 'utf8').trim() } catch { return '' } }
const { PIANO, STORIE } = await import(path.join(repo, 'marketing/kit/scripts/dati/piano-inverno.mjs'))
const cartellaDi = (cod) => {
  for (const dir of ['1-da-pubblicare', '2-pubblicati']) {
    try {
      const d = fs.readdirSync(path.join(pacchetto, dir)).find((n) => (dir === '2-pubblicati' ? n.startsWith(cod + '-') : n.includes(`-${cod}-`)))
      if (d) return path.join(pacchetto, dir, d)
    } catch {}
  }
  return null
}
const testoDi = (cod) => {
  const d = cartellaDi(cod)
  return d ? leggi(path.join(d, 'didascalia.txt')) || leggi(path.join(d, 'istruzioni.txt')) : ''
}
// Le righe vengono da dati/piano-inverno.mjs (non da instagram-dati.mjs, che pilota le immagini)
const post = PIANO.map(([iso, ora, codice, titolo, formatoBreve, doveBreve, evidenzaBreve, notaBreve, linea, stato]) => ({
  iso, data: fmt(iso), ora, codice, titolo, formatoBreve, doveBreve, evidenzaBreve, notaBreve, linea, stato,
  fatto: stato === 'pubblicato', didascalia: testoDi(codice),
})).sort((a, b) => (a.iso + a.ora).localeCompare(b.iso + b.ora))
const storie = STORIE.map(([fatto, raccolta, quandoBreve, n, cartella]) => ({ fatto, raccolta, quandoBreve, n, cartella }))
fs.writeFileSync(out, JSON.stringify({ post, storie, pagina: PAGINA }))
console.log(`esportati ${post.length} contenuti e ${storie.length} raccolte`)
