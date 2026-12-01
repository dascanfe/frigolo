// Rubrica del mese: C1 (novembre) e C6 (dicembre). Dati dalle Ispirazioni dell'app (mesi.ts) e dal catalogo (dati/catalogo.json, da catalogo-esporta.mjs).
//   node marketing/kit/scripts/caroselli-mese.mjs [C1|C6]
import { readFileSync, rmSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { root, schermoCrop, iphone, fmt, esc, tile, riga, ico, piede, mascotte, schermo, renderSlides, scrivi, DA_PUBBLICARE } from './caroselli-lib.mjs'

// Piatti, idee e ingredienti: direttamente dall'app (src/features/inspiration/mesi.ts, Node >= 23.6 toglie i tipi da solo)
const { MESI } = await import(pathToFileURL(path.join(root, 'src/features/inspiration/mesi.ts')).href)
const { existsSync } = await import('node:fs')
const ORIGINALI = path.join(process.env.PACCHETTO || '', '0-profilo/prove-illustrazioni/originali')
/** Illustrazione del piatto come data URI: l'originale ad alta risoluzione se c'è, altrimenti la webp dell'app */
// illustrazioni.ts e public/ricette arrivano con le ricette illustrate dell'app: servono solo ai mesi con illustrate: true
async function illu(nome, w, h) {
  const { slugPiatto } = await import(pathToFileURL(path.join(root, 'src/features/inspiration/illustrazioni.ts')).href)
  const sharp = (await import('sharp')).default
  const slug = slugPiatto(nome)
  const orig = path.join(ORIGINALI, slug + '.png')
  const file = existsSync(orig) ? orig : path.join(root, 'public/ricette', slug + '.webp')
  const buf = await sharp(file).resize(w * 2, h * 2, { fit: 'cover', position: 'centre' }).jpeg({ quality: 92 }).toBuffer()
  return 'data:image/jpeg;base64,' + buf.toString('base64')
}
const CATALOGO = JSON.parse(readFileSync(path.join(root, 'marketing/kit/scripts/dati/catalogo.json'), 'utf8'))

const CONF = {
  C1: {
    cartella: '2026-11-25-C1-carosello-novembre-nel-carrello', mese: 11, nome: 'novembre',
    titoli: ['Pasta e *fagioli*', 'Gnocchi al *gorgonzola* e noci', '*Verza* e salsiccia', 'Insalata di *melograno* e finocchi', 'Monte *Bianco*'],
    copertina: ['Fagioli borlotti', 'Gorgonzola', 'Verza', 'Melograno', 'Castagne', 'Noci'],
    frutta: null,
    verdura: ['Zucca', 'Verza', 'Cavolfiore', 'Cavolo nero', 'Cavolini di Bruxelles', 'Broccoli', 'Radicchio', 'Finocchi', 'Porri', 'Topinambur', 'Sedano rapa', 'Funghi porcini'],
    schermata: 'i04-ispirazioni-novembre-comesifa.png',
    layout: ['A', 'B', 'C', 'C', 'A'], sfondi: ['crema', 'menta', 'crema', 'menta', 'crema'],
  },
  C6: {
    cartella: '2026-12-01-C6-carosello-dicembre-nel-carrello', mese: 12, nome: 'dicembre',
    titoli: ['Tortellini in *brodo*', 'Baccalà in *umido*', 'Cotechino con *lenticchie*', 'Insalata di *rinforzo*', '*Tiramisù*'],
    copertina: ['Tortellini', 'Baccalà', 'Cotechino', 'Cavolfiore', 'Savoiardi', 'Mascarpone'],
    frutta: null,
    verdura: ['Cavolfiore', 'Cavolo romanesco', 'Cavolo nero', 'Cavolini di Bruxelles', 'Radicchio', 'Finocchi', 'Porri', 'Zucca', 'Puntarelle', 'Cardi', 'Topinambur', 'Sedano rapa'],
    schermata: 'i05-ispirazioni-dicembre-comesifa.png',
    layout: ['R', 'R', 'R', 'R', 'R'], sfondi: ['menta', 'crema', 'menta', 'crema', 'menta'], illustrate: true,
  },
}

function chip(nome) {
  return `<span class="chipP"><span class="ic">${ico(nome)}</span>${esc(nome)}</span>`
}
const CSS_MESE = `
.chipP { display:inline-flex; align-items:center; gap:14px; background:var(--cream); color:var(--ink); font-weight:700; font-size:33px; padding:11px 24px 11px 16px; border-radius:999px; margin:0 12px 14px 0 }
.chipP .ic svg { width:46px; height:46px; stroke-width:1.8; color:var(--brick); display:block }
.grid3 { position:absolute; left:80px; right:80px; display:grid; grid-template-columns:repeat(3,var(--S)); gap:var(--G); justify-content:center; --S:230px; --G:24px }
.grid3.cop { --S:250px; --G:24px }
.stretta h1 { font-size:80px !important }
.stretta p.t { font-size:36px !important; line-height:1.25 }
.stretta { gap:14px !important }
.grid3.s { grid-template-columns:repeat(4,var(--S)); --S:196px; --G:20px }
/* tessera identica a quella dell'app (ProductTile idle, tema Autunno): quadrata, raggio 18% del lato, bordo sabbia, nessuna ombra, icona ink-soft 25% del lato, nome Lato 700 al 12,6% del lato */
.tile { width:var(--S); height:var(--S); aspect-ratio:1; box-sizing:border-box; padding:calc(var(--S)*.072); gap:calc(var(--S)*.054); border:calc(var(--S)*.0135) solid var(--sand); border-radius:calc(var(--S)*.18); background:var(--cream); box-shadow:none; color:var(--ink) }
.tile .ic svg { width:calc(var(--S)*.252); height:calc(var(--S)*.252); stroke-width:1.75; color:var(--ink-soft) }
.tile .nm { font-size:calc(var(--S)*.126); font-weight:700; line-height:1.15; max-height:2.3em; overflow:hidden }
.nota { position:absolute; left:80px; right:80px; font-weight:700; font-size:38px; color:var(--soft) }
.col { position:absolute; left:80px; right:80px; bottom:130px; display:flex; flex-direction:column; gap:24px }
.col > h1, .col > p.t { position:static }
/* prodotti più piccoli e leggeri (richiesta di Daniele, 19 novembre) */
.riga { font-size:38px; font-weight:400; padding:30px 0 }
.fit .riga { padding:20px 0 }
.carta { padding:44px 60px 40px !important }
.scontrino { padding:44px 60px 60px !important }
.scontrino.fit { padding:40px 60px 56px !important }
.riga .ic svg { width:52px; height:52px }
.riga .spunta { width:38px; height:38px; border-width:3px }
.scontrino .voce { font-size:38px; font-weight:400; padding:24px 0 }
.scontrino.fit .voce { font-size:34px; padding:16px 0 }
.chipP { font-size:28px; font-weight:400; gap:12px; padding:10px 22px 10px 14px }
.chipP .ic svg { width:40px; height:40px }
.fit2 .riga { padding:11px 0; font-size:35px }
.fit2 .riga .ic svg { width:44px; height:44px }
.fit2 .riga .spunta { width:32px; height:32px }
.foto { position:absolute; border-radius:46px; border:12px solid #fffaf2; box-shadow:0 22px 50px rgba(58,44,33,.2); background:#fffaf2; overflow:hidden }
.foto img { display:block; width:100%; height:100%; object-fit:cover }
.cerchioPassi { position:absolute; width:210px; height:210px; border-radius:50%; background:var(--brick); color:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; font-weight:900; box-shadow:0 10px 0 rgba(58,44,33,.12); transform:rotate(-8deg) }
.cerchioPassi b { font-family:var(--font-display); font-size:46px; line-height:1 }
.cerchioPassi span { font-size:26px; line-height:1.15; margin-top:6px }
.colR { position:absolute; left:80px; right:80px; display:flex; flex-direction:column; gap:14px }
.colR > h1 { position:static; font-size:66px }
.colR > p.t { position:static; font-size:36px; line-height:1.25 }
.gridR { display:grid; gap:16px; --S:170px; margin-top:12px }
.num { position:absolute; right:80px; font-family:var(--font-display); font-style:italic; font-weight:700; font-size:150px; line-height:1; color:var(--acc); opacity:.9 }
`

async function slides(c) {
  const mese = MESI[c.mese - 1]
  const IMG = c.illustrate ? await Promise.all(mese.piatti.map((p) => illu(p.nome, 600, 450))) : []
  const tot = 8
  const out = []
  // 1 copertina
  out.push({ nome: 'copertina', sfondo: 'arancio', extraCss: CSS_MESE, body:
    `<div class="macchia" style="width:900px;height:900px;right:-300px;bottom:-330px"></div>` +
    `<div class="etichetta" style="top:92px;color:var(--cream)">La rubrica del mese</div>` +
    `<h1 style="top:150px;font-size:124px;text-align:center">${fmt('Cosa mettere|nel *carrello*|a ' + c.nome)}</h1>` +
    (c.illustrate
      ? [[0, 'left:70px;top:600px;transform:rotate(-6deg)'], [4, 'left:560px;top:590px;transform:rotate(5deg)'], [2, 'left:290px;top:815px;transform:rotate(-2deg)']]
          .map(([i, st]) => `<div class="foto" style="width:440px;height:330px;${st}"><img src="${IMG[i]}" alt=""></div>`).join('')
      : `<div class="grid3 cop" style="top:612px">${c.copertina.map((n) => tile(n)).join('')}</div>`) +
    `<div class="nota" style="top:1180px;right:auto;white-space:nowrap;font-size:35px;color:var(--cream);line-height:1.4">Salvalo: ti serve alla prossima spesa.<br>Scorri ${'→'}</div>` +
    mascotte('contenta', 'width:290px;left:710px;top:1120px') })
  // 2-6 piatti
  mese.piatti.forEach((p, i) => {
    const L = c.layout[i]
    const sfondo = c.sfondi[i]
    if (L === 'R') {
      // ricetta illustrata, come C10: illustrazione, passi e ingredienti da prendere
      const n = p.ingredienti.length
      const colonne = n <= 5 ? n : Math.ceil(n / 2)
      out.push({ nome: 'piatto-' + (i + 1), sfondo, extraCss: CSS_MESE, body:
        `<div class="etichetta" style="top:92px">Piatto ${i + 1} di 5</div><div class="num" style="top:46px;right:84px;font-size:84px">${i + 1}</div>` +
        `<div class="foto" style="left:80px;top:150px;width:600px;height:450px;transform:rotate(${i % 2 ? 1.2 : -1.2}deg)"><img src="${IMG[i]}" alt="${esc(p.nome)}"></div>` +
        `<div class="cerchioPassi" style="left:760px;top:280px"><b>${p.procedimento.length} passi</b><span>per 2 persone</span></div>` +
        `<div class="colR" style="top:640px"><h1>${fmt(c.titoli[i])}</h1><p class="t">${esc(p.idea)}</p>` +
        `<div class="gridR" style="grid-template-columns:repeat(${colonne},170px)">${p.ingredienti.map((x) => tile(x)).join('')}</div></div>` +
        piede(i + 2, tot) })
      return
    }
    let b = `<div class="etichetta" style="top:92px">Piatto ${i + 1} di 5</div>`
    b += `<div class="num" style="top:60px">${i + 1}</div>`
    if (L === 'A') b += `<div class="macchia" style="width:760px;height:760px;right:-260px;top:-300px"></div>`
    const stretta = (L === 'A' && p.ingredienti.length > 5) || L === 'B'
    b += `<div class="col ${stretta ? 'stretta' : ''}" style="top:160px"><h1 style="font-size:104px;margin-right:130px">${fmt(c.titoli[i])}</h1><p class="t">${esc(p.idea)}</p>`
    if (L === 'A') {
      b += `<div class="carta ${p.ingredienti.length > 5 ? 'fit' : ''} ${p.ingredienti.length > 7 ? 'fit2' : ''}" style="position:static;margin-top:16px"><div style="font-family:var(--font-display);font-style:italic;font-size:40px;color:var(--brick)">Da mettere in lista</div>${p.ingredienti.map((n) => riga(n)).join('')}</div>`
    } else if (L === 'B') {
      b += `<div style="display:flex;align-items:flex-end;justify-content:space-between;margin-top:30px"><img class="mascotte" style="position:static;width:300px;margin-bottom:20px" src="../mascotte/frigolo-pensierosa.png" alt="">`
      b += `<div class="scontrino ${p.ingredienti.length > 4 ? 'fit' : ''}" style="position:static;width:560px;transform:rotate(2.5deg)"><div class="intest">La spesa</div>${p.ingredienti.map((n) => `<div class="voce"><span class="nm">${esc(n)}</span><span class="punti"></span><span>1</span></div>`).join('')}<div class="tot"><span>Piatto</span><span>${esc(p.nome.split(' ')[0])}</span></div></div></div>`
    } else {
      b += `<div class="grid3 ${p.ingredienti.length > 6 ? 's' : ''}" style="position:static;margin-top:26px">${p.ingredienti.map((n) => tile(n)).join('')}</div>`
    }
    b += `<div class="nota" style="position:static;font-size:32px;font-weight:400;margin-top:${L === 'C' ? 18 : L === 'B' ? 44 : 4}px">Il procedimento è nell'app: "Come si fa", per 2 persone.</div>`
    b += `</div>` + piede(i + 2, tot)
    out.push({ nome: 'piatto-' + (i + 1), sfondo, body: b, extraCss: CSS_MESE })
  })
  // 7 stagione
  const frutta = CATALOGO.filter((x) => x.cat === 'frutta' && x.mesi.includes(c.mese) && !['Litchi', 'Alchechengi'].includes(x.nome)).map((x) => x.nome)
  out.push({ nome: 'di-stagione', sfondo: 'inchiostro', extraCss: CSS_MESE, body:
    `<div class="etichetta" style="top:92px">Dal catalogo dell'app</div>` +
    `<div class="col" style="top:150px"><h1 style="font-size:96px">${fmt('Di stagione|a *' + c.nome + '*')}</h1>` +
    `<div style="margin-top:20px"><div class="etichetta" style="position:static;color:var(--peach);margin-bottom:18px">Frutta</div>${frutta.map(chip).join('')}</div>` +
    `<div><div class="etichetta" style="position:static;color:var(--peach);margin-bottom:18px">Verdura</div>${c.verdura.map(chip).join('')}</div></div>` +
    piede(7, tot) })
  // 8 app
  out.push({ nome: 'nellapp', sfondo: 'crema', extraCss: CSS_MESE, body:
    `<div class="macchia" style="width:900px;height:900px;left:-420px;bottom:-300px"></div>` +
    `<h1 style="top:110px;font-size:88px;text-align:left;right:600px">${fmt('Ogni mese, *nell\'app*')}</h1>` +
    `<p class="t" style="top:400px;right:600px;font-size:42px;color:var(--ink)">Un tocco e gli ingredienti sono in lista.</p>` +
    `<div class="pill" style="left:80px;top:700px;background:var(--brick);color:#fff">Link nella bio</div>` +
    mascotte('contenta', 'width:340px;left:80px;top:840px') +
    iphone(c.schermata, { left: 560, top: 175, width: 450 }) +
    piede(8, tot, { destra: '' }) })
  return out
}

const TESTI = {
  C1: {
    quando: "Mercoledì 25 novembre 2026 alle 12:30 (piano d'inverno, settimana 4). Carosello 8 slide, formato 4:5: tocca l'icona del formato prima di Seleziona più. Fatto per essere salvato.",
    didascalia: `Cosa mettere nel carrello a novembre 🛒

Cinque piatti di stagione, con gli ingredienti già pronti come lista della spesa: pasta e fagioli, gnocchi al gorgonzola e noci, verza e salsiccia, insalata di melograno e finocchi, Monte Bianco. In fondo, la frutta e la verdura di novembre.

Nell'app, in "Ispirazioni", ogni piatto ha anche "Come si fa": il procedimento passo passo, con le dosi per 2 persone. Un tocco e gli ingredienti sono in lista.

Salvalo per la prossima spesa. Quale piatto fai questa settimana? Scrivilo nei commenti 👇

Link nella bio 💚

#frigolo #listadellaspesa #novembre #distagione #cosadicucinare #cucinaitaliana #spesaintelligente #ricetteautunnali`,
    alt: [
      'Copertina arancione: "Cosa mettere nel carrello a novembre", con sei tessere di prodotti (fagioli borlotti, gorgonzola, verza, melograno, castagne, noci) e il frigorifero Frigolo contento.',
      'Pasta e fagioli: una lista della spesa con nove ingredienti (ditalini, fagioli borlotti, pancetta, passata di pomodoro, sedano, carote, cipolle, rosmarino, olio extravergine) e la riga "Il procedimento è nell\'app".',
      'Gnocchi al gorgonzola e noci: uno scontrino con gnocchi, gorgonzola, noci, latte fresco e burro, accanto a Frigolo pensieroso.',
      'Verza e salsiccia: sette tessere dei prodotti da comprare (verza, salsicce, patate, cipolle, vino bianco, salvia, olio extravergine).',
      'Insalata di melograno e finocchi: sei tessere dei prodotti da comprare (finocchi, melograno, arance, rucola, noci, olio extravergine).',
      'Monte Bianco: lista con castagne, latte fresco, zucchero, cacao amaro, panna da montare e zucchero a velo.',
      'Frutta e verdura di novembre dal catalogo dell\'app, in tante piccole etichette con la loro icona.',
      'La pagina Ispirazioni dell\'app con il piatto Pasta e fagioli e il procedimento "Come si fa" aperto, con le dosi per 2 persone; accanto la scritta "Ogni mese, nell\'app" e Frigolo contento.',
    ],
  },
  C6: {
    quando: "Martedì 1 dicembre 2026 alle 12:30 (piano d'inverno, settimana 5). Carosello 8 slide, formato 4:5: tocca l'icona del formato prima di Seleziona più. Fratello di C1: la rubrica del mese.",
    didascalia: `Cosa mettere nel carrello a dicembre 🎄

Cinque piatti delle feste, ognuno con la sua illustrazione e gli ingredienti da prendere: tortellini in brodo, baccalà in umido, cotechino con lenticchie, insalata di rinforzo, tiramisù. In fondo, la frutta e la verdura di dicembre.

Nell'app, in "Ispirazioni", ogni piatto ha anche "Come si fa": il procedimento passo passo, con le dosi per 2 persone. Un tocco e gli ingredienti sono in lista.

Salvalo per la spesa delle feste. Qual è il piatto che non può mancare a casa tua? Scrivilo nei commenti 👇

Link nella bio 💚

#frigolo #listadellaspesa #dicembre #natale #cenone #cucinaitaliana #spesaintelligente #ricettedinatale`,
    alt: [
      'Copertina arancione: "Cosa mettere nel carrello a dicembre", con tre illustrazioni di piatti in stile adesivo (tortellini in brodo, tiramisù, cotechino con lenticchie) leggermente ruotate e il frigorifero Frigolo contento.',
      'Tortellini in brodo: illustrazione del piatto, "4 passi, per 2 persone", e gli otto ingredienti da prendere con la loro icona (tortellini, carne per brodo, gallina, carote, sedano, cipolle, chiodi di garofano, Parmigiano Reggiano).',
      'Baccalà in umido: illustrazione del piatto, "4 passi, per 2 persone", e gli otto ingredienti da prendere con la loro icona (baccalà, polpa di pomodoro, cipolle, olive, capperi, farina 00, origano, olio extravergine).',
      'Cotechino con lenticchie: illustrazione del piatto, "4 passi, per 2 persone", e i nove ingredienti da prendere con la loro icona (cotechino, lenticchie, carote, sedano, cipolle, alloro, rosmarino, brodo vegetale, olio extravergine).',
      'Insalata di rinforzo: illustrazione del piatto, "4 passi, per 2 persone", e i sette ingredienti da prendere con la loro icona (cavolfiore, giardiniera, olive, acciughe sott\'olio, capperi, aceto, olio extravergine).',
      'Tiramisù: illustrazione del dolce, "5 passi, per 2 persone", e i sei ingredienti da prendere con la loro icona (savoiardi, mascarpone, uova, zucchero, caffè macinato, cacao amaro).',
      'Frutta e verdura di dicembre dal catalogo dell\'app, in tante piccole etichette con la loro icona.',
      'La pagina Ispirazioni dell\'app con il piatto Tortellini in brodo, la sua illustrazione, gli otto ingredienti e il procedimento "Come si fa" aperto, con le dosi per 2 persone; accanto la scritta "Ogni mese, nell\'app" e Frigolo contento.',
    ],
  },
}
const quali = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CONF)
for (const k of quali) {
  const c = CONF[k]
  const files = await renderSlides(c.cartella, await slides(c))
  console.log(k, files.length)
  const t = TESTI[k]
  scrivi(c.cartella, 'didascalia.txt', t.didascalia)
  scrivi(c.cartella, 'quando.txt', t.quando)
  scrivi(c.cartella, 'testo-alternativo.txt', files.map((f, i) => `${f}: ${t.alt[i]}`).join('\n'))
  rmSync(path.join(DA_PUBBLICARE, c.cartella, 'DA-FARE.txt'), { force: true })
}
