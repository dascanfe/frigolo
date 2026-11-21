// C10, carosello "Le Ispirazioni hanno le illustrazioni" (novità 2.5: un'illustrazione per ognuno dei 60 piatti).
//   node marketing/kit/scripts/caroselli-c10.mjs
import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { esc, fmt, tessera, grigliaTessere, piede, mascotte, pubblica } from './caroselli-lib.mjs'

// Codice dell'app aggiornato (2.5.1): piatti e illustrazioni
const APP = process.env.FRIGOLO_APP ||
  path.join(os.homedir(), 'Library/Mobile Documents/com~apple~CloudDocs/Works/Frigolo published')
const { MESI } = await import(pathToFileURL(path.join(APP, 'src/features/inspiration/mesi.ts')).href)
const { slugPiatto } = await import(pathToFileURL(path.join(APP, 'src/features/inspiration/illustrazioni.ts')).href)
const ORIGINALI = path.join(APP, 'pacchetto-instagram/0-profilo/prove-illustrazioni/originali')

/** Illustrazione come data URI (originale ad alta risoluzione se c'è, altrimenti la webp dell'app) */
async function illu(nome, w, h) {
  const slug = slugPiatto(nome)
  const orig = path.join(ORIGINALI, slug + '.png')
  const file = existsSync(orig) ? orig : path.join(APP, 'public/ricette', slug + '.webp')
  const buf = await sharp(file).resize(w * 2, h * 2, { fit: 'cover', position: 'centre' }).jpeg({ quality: 92 }).toBuffer()
  return 'data:image/jpeg;base64,' + buf.toString('base64')
}

const nov = MESI[10]
const dic = MESI[11]
const TITOLI = ['Pasta e *fagioli*', 'Gnocchi al *gorgonzola* e noci', '*Verza* e salsiccia', 'Insalata di *melograno* e finocchi', 'Monte *Bianco*']
const SFONDI = ['crema', 'menta', 'crema', 'menta', 'crema']
const ROT = [-1.2, 1.2, -1.2, 1.2, -1.2]

const CSS = `
.chipP { display:inline-flex; align-items:center; gap:12px; background:var(--cream); color:var(--ink); font-weight:700; font-size:29px; padding:10px 22px 10px 14px; border-radius:999px; margin:0 12px 12px 0 }
.chipP .ic svg { width:40px; height:40px; stroke-width:1.8; color:var(--brick); display:block }
.crema .chipP { background:#fffaf2 }
.num { position:absolute; right:84px; top:46px; font-family:var(--font-display); font-style:italic; font-weight:700; font-size:84px; line-height:1; color:var(--acc); opacity:.9 }
.foto { position:absolute; border-radius:46px; border:12px solid #fffaf2; box-shadow:0 22px 50px rgba(58,44,33,.2); background:#fffaf2; overflow:hidden }
.foto img { display:block; width:100%; height:100%; object-fit:cover }
.badge { position:absolute; background:var(--brick); color:#fff; font-weight:900; font-size:32px; letter-spacing:.02em; padding:16px 34px; border-radius:999px; box-shadow:0 8px 0 rgba(58,44,33,.12); white-space:nowrap }
.col { position:absolute; left:80px; right:80px; display:flex; flex-direction:column; gap:14px }
.col > h1 { position:static; font-size:66px }
.col > p.t { position:static; font-size:36px; line-height:1.25 }
.cerchioPassi { position:absolute; width:210px; height:210px; border-radius:50%; background:var(--brick); color:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; font-weight:900; box-shadow:0 10px 0 rgba(58,44,33,.12); transform:rotate(-8deg) }
.cerchioPassi b { font-family:var(--font-display); font-size:46px; line-height:1 }
.cerchioPassi span { font-size:26px; line-height:1.15; margin-top:6px }
.pannello { background:#fffaf2; color:var(--ink); border-radius:34px; padding:34px 40px; box-shadow:0 14px 34px rgba(58,44,33,.14) }
.pannello .ch { display:flex; align-items:center; gap:14px; font-weight:900; font-size:32px; color:var(--brick) }
.pannello .ch svg { width:38px; height:38px }
.pannello .dosi { font-weight:900; font-size:24px; letter-spacing:.1em; text-transform:uppercase; color:var(--ink-soft); margin:18px 0 14px }
.pannello .pas { display:flex; gap:18px; align-items:flex-start; font-size:32px; line-height:1.25; padding:7px 0 }
.pannello .pas b { flex:none; width:44px; height:44px; border-radius:50%; background:var(--brick); color:#fff; font-size:26px; display:flex; align-items:center; justify-content:center; font-weight:900 }
.punto { display:flex; gap:26px; align-items:flex-start }
.punto .n { flex:none; width:76px; height:76px; border-radius:50%; background:var(--cream); color:var(--brick); font-family:var(--font-display); font-weight:700; font-style:italic; font-size:48px; display:flex; align-items:center; justify-content:center }
.punto p { margin:0; font-size:40px; line-height:1.25; color:var(--cream); font-weight:700 }
.punto p span { display:block; font-weight:400; font-size:34px; color:var(--sand); margin-top:4px }
`

const tot = 9
const out = []

// 1 copertina
{
  const [a, b, c] = await Promise.all([illu(nov.piatti[0].nome, 480, 360), illu(nov.piatti[4].nome, 480, 360), illu(nov.piatti[1].nome, 480, 360)])
  const f = (src, st) => `<div class="foto" style="width:500px;height:375px;${st}"><img src="${src}" alt=""></div>`
  out.push({ nome: 'copertina', sfondo: 'menta', extraCss: CSS, body:
    `<div class="macchia" style="width:980px;height:980px;left:-300px;bottom:-440px"></div>` +
    `<div class="etichetta" style="top:92px;color:var(--mint-deep)">Novità in Frigolo</div>` +
    `<h1 style="top:160px;font-size:136px;text-align:left">${fmt('Cosa cucino|*stasera*?')}</h1>` +
    f(a, 'left:70px;top:590px;transform:rotate(-7deg)') +
    f(b, 'left:500px;top:560px;transform:rotate(5deg)') +
    f(c, 'left:250px;top:840px;transform:rotate(-2deg)') +
    `<div class="badge" style="left:80px;top:500px;transform:rotate(-3deg)">Ora con le illustrazioni</div>` +
    mascotte('contenta', 'width:300px;left:740px;top:930px') +
    piede(1, tot, { destra: '' }) })
}

// 2-6 un piatto per slide
for (let i = 0; i < 5; i++) {
  const p = nov.piatti[i]
  const src = await illu(p.nome, 600, 450)
  const n = p.ingredienti.length
  const colonne = n <= 5 ? n : Math.ceil(n / 2)
  out.push({ nome: 'piatto-' + (i + 1), sfondo: SFONDI[i], extraCss: CSS, body:
    `<div class="etichetta" style="top:92px">Piatto ${i + 1} di 5</div><div class="num">${i + 1}</div>` +
    `<div class="foto" style="left:80px;top:150px;width:600px;height:450px;transform:rotate(${ROT[i]}deg)"><img src="${src}" alt="${esc(p.nome)}"></div>` +
    `<div class="cerchioPassi" style="left:760px;top:280px"><b>${p.procedimento.length} passi</b><span>per 2 persone</span></div>` +
    `<div class="col" style="top:640px"><h1>${fmt(TITOLI[i])}</h1><p class="t">${esc(p.idea)}</p>` +
    grigliaTessere(p.ingredienti, { S: 170, gap: 16, colonne, extra: 'margin-top:12px;justify-content:start' }) + `</div>` +
    piede(i + 2, tot) })
}

// 7 come funziona
{
  const piatto = nov.piatti[1]
  const mini = piatto.ingredienti.slice(0, 3).map((n) => tessera(n, { S: 200 }))
  out.push({ nome: 'come-funziona', sfondo: 'inchiostro', extraCss: CSS, body:
    `<div class="etichetta" style="top:92px">Come funziona</div>` +
    `<div class="col" style="top:160px;gap:40px"><h1 style="font-size:92px">${fmt('Cinque piatti|ogni *mese*')}</h1>` +
    `<div class="punto"><div class="n" style="background:var(--peach);color:var(--ink)">1</div><p>Ogni piatto ha la sua illustrazione<span>e il procedimento in "Come si fa", in 4 passi, con le dosi per 2 persone.</span></p></div>` +
    `<div class="punto"><div class="n" style="background:var(--peach);color:var(--ink)">2</div><p>Tocca un ingrediente per metterlo in lista<span>Toccalo ancora per toglierlo.</span></p></div>` +
    `<div style="display:flex;gap:20px;margin:0 0 0 102px">${mini.join('')}</div>` +
    `<div class="punto"><div class="n" style="background:var(--peach);color:var(--ink)">3</div><p>Il primo del mese cambiano da soli<span>Non devi fare niente: li trovi in "Ispirazioni".</span></p></div></div>` +
    mascotte('contenta', 'width:210px;left:800px;top:1050px') +
    piede(7, tot) })
}

// 8 anteprima dicembre
{
  const imgs = await Promise.all(dic.piatti.map((p) => illu(p.nome, 300, 225)))
  const cella = (i, st) => `<div style="position:absolute;width:300px;${st}"><div class="foto" style="position:relative;width:300px;height:225px;border-width:9px;border-radius:34px"><img src="${imgs[i]}" alt=""></div><div style="font-weight:700;font-size:30px;line-height:1.15;text-align:center;margin-top:16px">${esc(dic.piatti[i].nome)}</div></div>`
  out.push({ nome: 'anteprima-dicembre', sfondo: 'crema', extraCss: CSS, body:
    `<div class="macchia" style="width:900px;height:900px;right:-340px;top:-360px"></div>` +
    `<div class="etichetta" style="top:92px">Anteprima</div>` +
    `<h1 style="top:150px;font-size:112px;text-align:left">${fmt('Dal 1')}<span style="font-family:var(--font-body);font-weight:700">°</span> ${fmt('*dicembre*')}</h1>` +
    `<p class="t" style="top:300px;font-size:42px;right:120px">Arrivano i cinque piatti delle feste.</p>` +
    cella(0, 'left:80px;top:490px') + cella(1, 'left:390px;top:490px') + cella(2, 'left:700px;top:490px') +
    cella(3, 'left:235px;top:860px') + cella(4, 'left:545px;top:860px') +
    piede(8, tot) })
}

// 9 chiusura
out.push({ nome: 'chiusura', sfondo: 'arancio', extraCss: CSS, body:
  `<div class="macchia" style="width:900px;height:900px;right:-300px;bottom:-300px"></div>` +
  `<div class="etichetta" style="top:92px;color:var(--cream)">Provala</div>` +
  `<h1 style="top:160px;font-size:118px;text-align:left">${fmt('Salvalo per quando non sai *cosa cucinare*')}</h1>` +
  `<p class="t" style="top:600px;right:120px;font-size:46px;color:var(--cream)">Frigolo è gratis, senza pubblicità, e si apre da un link.</p>` +
  `<div class="pill" style="left:80px;top:850px;background:var(--cream);color:var(--ink);white-space:nowrap;font-size:40px">frigolo.dascanfe.com</div>` +
  mascotte('posta', 'width:380px;left:640px;top:880px') +
  piede(9, tot, { destra: '' }) })

await pubblica({
  cartella: '2026-11-23-C10-carosello-ricette-illustrate', slides: out,
  quando: 'Lunedì 23 novembre 2026, 12:30',
  didascalia: `Cosa cucino stasera? 🍲

Le Ispirazioni di Frigolo hanno una novità: ogni piatto ha la sua illustrazione. Sono 60 in tutto, cinque per ogni mese, tutti di stagione.

Aprendo un piatto trovi gli ingredienti, che tocchi per metterli in lista, e "Come si fa": il procedimento in 4 passi, con le dosi per 2 persone. Il primo del mese i piatti cambiano da soli, e dal 1° dicembre arrivano quelli delle feste.

Salvalo per quando non sai cosa cucinare. Quale piatto di novembre provi questa settimana? Scrivilo nei commenti 👇

Link nella bio 💚

#frigolo #ricettedistagione #cosacucinostasera #listadellaspesa #distagione #cucinaitaliana`,
  alt: [
    'Copertina verde menta: "Novità in Frigolo, cosa cucino stasera?". Tre illustrazioni di piatti in stile adesivo (pasta e fagioli, Monte Bianco, gnocchi al gorgonzola) leggermente ruotate, la scritta "Ora con le illustrazioni" e il frigorifero Frigolo contento.',
    'Pasta e fagioli: illustrazione del piatto, "4 passi, per 2 persone", e i nove ingredienti con la loro icona (ditalini, fagioli borlotti, pancetta, passata di pomodoro, sedano, carote, cipolle, rosmarino, olio extravergine).',
    'Gnocchi al gorgonzola e noci: illustrazione del piatto, "4 passi, per 2 persone", e cinque ingredienti con la loro icona (gnocchi, gorgonzola, noci, latte fresco, burro).',
    'Verza e salsiccia: illustrazione del piatto, "4 passi, per 2 persone", e sette ingredienti con la loro icona (verza, salsicce, patate, cipolle, vino bianco, salvia, olio extravergine).',
    'Insalata di melograno e finocchi: illustrazione del piatto, "4 passi, per 2 persone", e sei ingredienti con la loro icona (finocchi, melograno, arance, rucola, noci, olio extravergine).',
    'Monte Bianco: illustrazione del dolce, "4 passi, per 2 persone", e sei ingredienti con la loro icona (castagne, latte fresco, zucchero, cacao amaro, panna da montare, zucchero a velo).',
    'Come funziona, su fondo scuro: ogni mese cinque piatti; ognuno ha l\'illustrazione e il procedimento in 4 passi con le dosi per 2 persone; si tocca un ingrediente per metterlo in lista e ancora per toglierlo; il primo del mese i piatti cambiano da soli.',
    'Dal 1° dicembre: le illustrazioni dei cinque piatti delle feste (tortellini in brodo, baccalà in umido, cotechino con lenticchie, insalata di rinforzo, tiramisù al panettone).',
    'Chiusura arancione: "Salvalo per quando non sai cosa cucinare", Frigolo è gratis, senza pubblicità e si apre da un link, frigolo.dascanfe.com, con Frigolo che regge una busta.',
  ],
})
