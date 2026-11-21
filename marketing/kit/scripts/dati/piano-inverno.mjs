// Piano editoriale per il file Numbers (letto solo da numbers/esporta.mjs).
// Sta separato da instagram-dati.mjs perché quel file pilota anche il rendering delle immagini (instagram.mjs):
// qui niente genera o altera immagini. Fonte: pacchetto-instagram/PIANO-INVERNO.md e le cartelle 1-da-pubblicare / 2-pubblicati.
// Per ogni contenuto: [data ISO, ora, codice, titolo, formato, dove, evidenza, attenzione, linea, stato]
const CO = 'Profilo + collab'
const ME = 'Profilo + menzione'
export const PIANO = [
  ['2026-10-18', '19:30', 'S1-01', 'Carosello "Frigolo è online"', 'Carosello 4:5 · 4 slide', CO, '', '', '', 'pubblicato'],
  ['2026-10-20', '19:30', 'S1-02', 'Reel "Chi compra il latte?"', 'Reel 9:16', CO, '', '', '', 'pubblicato'],
  ['2026-10-23', '12:30', 'S2-01', 'Carosello "Frigolo è per chi..."', 'Carosello 4:5 · 6 slide', CO, '', '', '', 'pubblicato'],
  ['2026-10-28', '12:30', 'S3-01', 'Carosello "Dietro le quinte"', 'Carosello 4:5 · 6 slide', CO, '', '', '', 'pubblicato'],
  ['2026-11-08', '18:30', 'N1', 'Carosello "Frigolo 2.2 è qui"', 'Carosello 4:5 · 7 slide', CO, '', '', '', 'pubblicato'],
  ['2026-11-10', '20:00', 'R1', 'Reel "Che soddisfazione"', 'Reel 9:16 · 12 s', CO, '', '', 'altro', 'pubblicato'],
  ['2026-11-11', '08:00', 'ST1', 'Storie: sondaggio "Come fai la lista?"', 'Storie 9:16 · 2', ME, '', '', 'altro', 'pubblicato'],
  ['2026-11-12', '12:30', 'S3-03', 'Carosello "Analitiche e temi"', 'Carosello 4:5 · 4 slide', CO, '', '', 'altro', 'pubblicato'],
  ['2026-11-20', '19:00', 'L1', 'Carosello "Lo scontrino di Frigolo"', 'Carosello 4:5 · 6 slide', CO, '', '2.3.0 online', 'condivisione', 'pronto, serve la 2.3.0 online'],
  ['2026-11-20', '19:05', 'STL', 'Storie: lancio dello scontrino', 'Storie 9:16 · 3', ME, 'Scontrini', 'Raccolta "Scontrini"', 'condivisione', 'pronto, serve la 2.3.0 online'],
  ['2026-11-23', '12:30', 'C10', 'Carosello "Cosa cucino stasera?"', 'Carosello 4:5 · 9 slide', CO, '', 'Formato 4:5', 'acquisto', 'pronto'],
  ['2026-11-25', '08:00', 'ST5', 'Storie: catena "Aggiungi il tuo"', 'Storie 9:16 · 2', ME, '', 'Sticker Aggiungi il tuo', 'condivisione', 'pronto'],
  ['2026-11-25', '12:30', 'C1', 'Carosello "Novembre nel carrello"', 'Carosello 4:5 · 8 slide', CO, '', 'Formato 4:5', 'acquisto', 'pronto'],
  ['2026-11-26', '12:30', 'C5', 'Carosello "Che compagno di spesa sei?"', 'Carosello 4:5 · 9 slide', CO, '', 'Formato 4:5', 'condivisione', 'pronto'],
  ['2026-11-27', '08:00', 'ST3', 'Storie: quiz "Il prodotto più aggiunto?"', 'Storie 9:16 · 2', ME, '', 'Mettere la risposta vera', 'acquisto', 'manca la risposta'],
  ['2026-12-01', '12:30', 'C6', 'Carosello "Dicembre nel carrello"', 'Carosello 4:5 · 8 slide', CO, '', 'Formato 4:5', 'acquisto', 'pronto'],
  ['2026-12-02', '08:00', 'ST4', 'Storie: "La tua lista più strana"', 'Storie 9:16 · 2', ME, '', '', 'altro', 'pronto'],
  ['2026-12-03', '12:30', 'C2', 'Carosello "Il cenone in una lista"', 'Carosello 4:5 · 7 slide', CO, '', 'Formato 4:5', 'condivisione', 'pronto'],
  ['2026-12-04', '12:30', 'S4-01', 'Post "Cosa manca?" + storie', 'Post 4:5 + 2 storie', CO, 'Domande', 'Formato 4:5', 'altro', 'pronto'],
  ['2026-12-09', '12:30', 'C7', 'Carosello "Il gruppo Spesa contro Frigolo"', 'Carosello 4:5 · 6 slide', CO, '', 'Formato 4:5', 'condivisione', 'pronto'],
  ['2026-12-10', '12:30', 'C3', 'Carosello "7 cose che si dimenticano a Natale"', 'Carosello 4:5 · 9 slide', CO, '', 'Formato 4:5', 'acquisto', 'pronto'],
  ['2026-12-11', '08:00', 'ST7', 'Storie: "I vostri scontrini"', 'Storie 9:16 · 2', ME, 'Scontrini', 'Anche nei giorni dopo', 'condivisione', 'pronto'],
  ['2026-12-15', '12:30', 'C8', 'Carosello "A Natale installala ai tuoi"', 'Carosello 4:5 · 5 slide', CO, '', 'Formato 4:5', 'altro', 'pronto'],
  ['2026-12-16', '08:00', 'ST6', 'Storie: catena "Il piatto delle feste"', 'Storie 9:16 · 2', ME, '', 'Sticker Aggiungi il tuo', 'condivisione', 'pronto'],
  ['2026-12-17', '12:30', 'C4', 'Carosello "Due mesi di Frigolo"', 'Carosello 4:5 · 6 slide', CO, '', 'Mettere i numeri veri', 'altro', 'mancano i numeri'],
  ['2026-12-22', '19:00', 'C9', 'Carosello "Lo scontrino del 2026"', 'Carosello 4:5 · 5 slide', CO, '', 'Formato 4:5', 'condivisione', 'pronto'],
]
// Raccolte in evidenza della pagina: [spunta, raccolta, quando, n. storie, cartella]
export const STORIE = [
  [true, 'Installa', 'Pubblicata; aggiungi C8 il 15 dicembre', '7', '0-profilo/storie-in-evidenza/1-installa'],
  [true, 'Come funziona', "Aggiornata con l'app 2.2.3", '4', '0-profilo/storie-in-evidenza/2-come-funziona'],
  [true, 'Novità', 'Pubblicata il 18 ottobre; R1 aggiunto il 10 novembre', '1', '0-profilo/storie-in-evidenza/3-novita'],
  [false, 'Domande', 'Venerdì 4 dicembre, con S4-01', '2', '0-profilo/storie-in-evidenza/4-domande'],
  [false, 'Scontrini', 'Nuova: venerdì 20 novembre, con le storie del lancio', '3', '1-da-pubblicare/2026-11-20-STL-storie-lo-scontrino'],
]
