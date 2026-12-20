# Quaderno di Fragola

Aggiornato da Fragola alla fine di ogni incarico. Il più recente in alto.

## Stato

Frontend di profili, liste multiple, onboarding, captcha, link delle email e "I tuoi dati"
nel branch `fragola/profili-liste` (draft PR #18 verso `main`, dipende dalla #16 di Basilio).
Provato solo in locale (migration 0001-0023, utenti di `supabase/checks/seed_dev.sql`).

## Da fare

- Con SMTP e conferma email attivi: provare "Controlla la posta", "Mandala di nuovo" e i
  link `/auth/confirm` con email vere (in locale provati con link generati dall'API admin).
- Captcha con Supabase attivo: provarlo in locale con le chiavi di test (vedi SVILUPPO.md).
- Immagine Open Graph definitiva di Paprika al posto di `public/og-image.png` (segnaposto).
  Un'anteprima per singolo invito ("Ti invitano nella lista ...") richiede una pagina
  servita dal server: da valutare.
- `og:image` è un percorso relativo: alcune app (WhatsApp) vogliono l'URL assoluto; quando
  il dominio `frigolo.dascanfe.com` è attivo, metterlo assoluto.
- i18n: restano nei componenti i testi di catalogo, analitiche, pannelli dei prodotti e
  password.

- Banner "server non raggiungibile": oggi il banner offline guarda solo la rete del
  telefono; quando il telefono ha rete ma Supabase non risponde non si vede niente (l'app
  però si apre con la cache). Da fare più avanti.

## Domande aperte per Daniele

- Supermercati di partenza (Lidl, Eurospin, Conad, Coop, Carrefour, MD, Mercato): in attesa
  della sua risposta tramite il PM.

## Diario

### 2026-12-20 - Prototipo dell'app iOS con Capacitor (branch `fragola/capacitor`)

- Capacitor 8.6.3 (la 9 vuole Node 24) con i plugin App, Haptics e Share; progetto Xcode in
  `ios/` (bundle `com.dascanfe.frigolo`, solo iPhone, solo verticale, versione 2.6.1,
  `ITSAppUsesNonExemptEncryption` false). Icona e splash provvisorie dalla mascotte
  (`scripts/generate-ios-assets.mjs`), Privacy Manifest in bozza.
- `src/lib/native.ts`: link delle email e degli inviti con l'indirizzo pubblico, niente
  service worker, niente banner di installazione, niente donazioni, condivisione e aptica
  native, link universali verso `/auth/confirm` e `/invito/<token>`. Sul web non cambia nulla
  (provato con Playwright: invito catturato, service worker registrato).
- `delete-account` accetta l'origine `capacitor://localhost` (da pubblicare con l'ok).
- Non provato su iOS: da Linux non si compila. Da provare sul Mac (lista in SVILUPPO.md,
  sezione "App iOS").

### 2026-11-22 - Utilizzo delle sezioni e delle ricette (branch `fragola/analitiche-uso`, versione 2.6.0)

- Migration 0033: `metrics_record_visit(p_sezione)` (elenco chiuso, limite 'visita' 200
  l'ora) e `metrics_record_recipe(p_piatto)` (limite 'ricetta' 60 l'ora, piatto solo se è in
  `metrics.piatti`, i 60 slug di `mesi.ts`); `metrics.event_days` per le persone diverse
  (180 giorni, cascade con l'account); `metrics.utilizzo(da, a)` in `metrics_app`,
  `periodo` e `periodo_corto`. Test che tiene allineati gli slug della migration e di `mesi.ts`.
- Client: `recordVisit` nel layout al cambio rotta (tetto 20 per sezione per apertura),
  scontrino all'apertura del foglio, `recordRecipe` all'apertura di "Come si fa" (un piatto
  una volta per apertura, tetto 30). Il client Supabase in `telemetry.ts` si carica una volta.
- Provato in locale nel browser e con le RPC (account demo): conteggi, scarto di
  sezioni e piatti inventati, limite 200, account esclusi, cancellazione a cascata.
- Cruscotto e informativa del sito nel pacchetto FTP `2026-11-22-utilizzo` (fuori dal repo).

### 2026-11-20 - Recupero password (branch `fragola/recupero-password`, versione 2.4.1)

- Ripreso il lavoro interrotto (stash "recupero-password-annullato"; il commit `95c348f` era già
  in `main`) e completato.
- Accesso: sotto "Entra" il link "Non ricordi la password? Creane una nuova".
- `ForgotPasswordScreen.tsx` su `/password-dimenticata` (`authRoute.ts`, `useSignedOutRoute.ts`:
  indirizzo vero, tasto indietro del telefono e freccia come nel resto dell'app). Email già
  compilata se scritta nell'accesso, Turnstile (`action="recovery"`), "Mandami il link", poi
  "Controlla la posta" con spam e durata di 1 ora. Stesso messaggio per email non registrate;
  rete assente e limite di invii con i messaggi di `describeAuthError`.
- `UpdatePasswordScreen.tsx`: "Nuova password" e "Conferma password" con mostra/nascondi, regole
  spuntate (`passwordRules.ts`, minimo 10), "Password cambiata!" e "Vai alla tua lista". Link
  scaduto o usato: schermata "Questo link non vale più" con "Chiedi un link nuovo"; se la sessione
  del link scade mentre si scrive, la stessa spiegazione nella pagina.
- Mail `recovery`: oggetto e pulsante "Crea una nuova password", durata in grassetto, link di
  riserva che va a capo solo nell'indirizzo. In produzione serve `supabase config push`.
- Provato in locale con `giulia@frigolo.test` (Mailpit, password riportata a quella di prima).
  Il Supabase locale legge i template dal worktree di Basilio: la mail nuova l'ho vista
  rimandando in Mailpit il template di questo branch con il token vero.

### 2026-11-20 - Ricette nelle Ispirazioni (branch `fragola/ricette`, versione 2.4.0)

- `mesi.ts`: 60 piatti rivisti (16 nuovi, scelti per stagione e varietà: primi, secondi, contorni,
  qualche dolce), ingredienti completi (media 7,1 tessere, prima 5,2; mai acqua, sale e pepe) e nuovo
  campo `procedimento` (3-4 passi con dosi per 2 persone). Testi scritti da zero: GialloZafferano
  (e per pesche al vino, pomodori col riso, rucola e fragole qualche blog italiano) solo come
  riferimento per ingredienti e passaggi.
- `RecipeSteps.tsx`: "Come si fa" sotto le tessere, chiuso di default, `aria-expanded` e
  `aria-controls`, pannello che si apre in altezza (`grid-template-rows`, `--dur-organic`) e da
  chiuso è `visibility: hidden`; fermo con prefers-reduced-motion. Numero e unità ("500 g") non
  vanno a capo separati.
- Migration `0032_catalogo_ricette_e_nuovi_prodotti.sql` (idempotente, provata due volte in
  locale: 120 inseriti, poi 0) e `seed.sql`: 124 prodotti base nuovi, da 497 a 621. Gli
  ingredienti delle ricette (Alloro, Carne per brodo, Ricotta salata, Giardiniera) e quelli giusti
  al posto dei "vicini": Ditalini (pasta e ceci, pasta e fagioli), Trofie (pesto), Riso parboiled
  (insalata di riso), Fagioli borlotti (pasta e fagioli, minestrone), Fagioli cannellini
  (ribollita), Gallina (tortellini in brodo), Lievito di birra (schiacciata). Più 113 prodotti
  comuni in tutte le categorie, scritti da conoscenza generale (mai dai prodotti personalizzati).
- Test: 5 piatti per mese, 4-10 ingredienti del catalogo, 3-5 passi non vuoti senza dosi "per 4",
  nomi unici, prodotti della 0032 identici nel seed e usati.
- Screenshot 375x812 in `Frigolo published/pacchetto-instagram/0-profilo/prove-app/`.

### 2026-11-19 - Lo scontrino di Frigolo (branch `fragola/scontrino`, versione 2.3.0)

- Scheda "Lo scontrino" in cima alle analitiche (sopra i filtri, perché ha il suo periodo):
  mini scontrino decorativo, scelta tra mese in corso, mese scorso e "Tutto il 2026", pulsante
  "Crea lo scontrino". Il foglio è un pezzo caricato solo al tocco (`ReceiptSheet`, 8 KB gzip
  con il QR di `uqr`, MIT) e il carattere JetBrains Mono (OFL, 400 e 700) arriva con lui.
- Voci calcolate da `src/features/receipt/receiptModel.ts` (funzione pura con test): spese
  chiuse, prodotti presi, re del mese (almeno x2), chi ha messo più cose (2+ persone e "Mostra i
  nomi"), record (2+ spese), di stagione (diverso dal re se si può). Periodo senza spese:
  scontrino ironico, con l'invito.
- Disegno in `drawReceipt.ts` (canvas 1080x1920, carta seghettata, fondo dell'accento del tema,
  mascotte contenta, QR con margine bianco verificato con BarcodeDetector). Condividi con
  `navigator.share({ files })`, altrimenti scarica il PNG.
- Migration 0031 (0030 + `scontrino_creato`, `scontrino_condiviso`), informativa aggiornata.
- Provato in locale con i dati demo (Casa, Monolocale da sola, mese vuoto, tema Mare).

### 2026-11-08 - Nuova home, catalogo esteso, Ispirazioni (branch `fragola/nuova-home`, versione 2.2.0)

Richiesta di Daniele, tutto in locale (niente produzione):

- Via la barra in basso (`BottomNav` e `useKeyboardOpen` eliminati; `--nav-offset` ora vale solo l'area sicura di iOS).
  Impostazioni: ingranaggio in alto a destra, staccato dagli avatar. Gli avatar sono un solo link alle analitiche della lista
  (la gestione persone resta in Impostazioni). "Sfoglia il catalogo" sulla riga di "Da comprare". Catalogo, Analitiche,
  Impostazioni e Ispirazioni hanno `PageHeader` con la freccia per tornare alla lista.
- "Gli ultimi acquisti": prodotti unici delle ultime 3 spese chiuse (`useRecentTripItems`, chiave sotto `['purchases', lista]`).
- Migration `0029_catalogo_esteso.sql` e `seed.sql`: Carne e Pesce separati (slug `carne` al posto di `carne-pesce`, nuovo `pesce`,
  ordine 40 e 45), 263 prodotti base nuovi (da 234 a 497). Elenco in `docs/catalogo-proposta.md`. Il test `catalogSeed.test.ts`
  legge `seed.sql` e controlla icone, unità, mesi, nomi unici e che gli ingredienti di Ispirazioni esistano.
- Catalogo: sezione "Di stagione" (frutta e verdura con i mesi del mese corrente) in cima.
- Ispirazioni (`/ispirazioni`, dati in `src/features/inspiration/mesi.ts`): intro del mese, frutta/verdura/pesce di stagione
  dai `season_months` del catalogo, 5 idee di piatto per mese con gli ingredienti come tile.
- Colori categoria: `--cat-pesce` nuovo (#5a82b4), `--cat-carne` prende il posto di `--cat-carne-pesce`.

Da sapere: la migration sposta in Pesce anche `purchases.category_id` dei 9 prodotti base di pesce, così le analitiche per
categoria restano coerenti. Le app aperte con la versione vecchia vedono per un attimo la categoria "carne" senza colore
finché non si aggiornano.

### 2026-10-24 - Schermo bianco da lista a catalogo (branch `fragola/schermo-bianco`, versione 2.0.1)

Segnalazione: su iPhone (PWA, build "1.4.0" tra il 18 e il 23 ottobre) passando dalla lista al catalogo
lo schermo diventa bianco con "Script error."; in telemetria 4 errori `errore`, `Script error.`, pagina `/`.

Fatto (rete di sicurezza):

- `ErrorBoundary` in `App.tsx` (fuori da provider, accesso e router) e `errorElement` sulle rotte
  (`RouteError`): schermata `CrashScreen` con la mascotte, "Qualcosa è andato storto", "Ricarica" e
  "Torna alla lista" (senza router né query, quindi funziona anche se quelli sono rotti). Per gli errori
  delle schermate resta la barra in basso, si può cambiare pagina. Prima gli errori di render nelle rotte
  mostravano la pagina grigia di react-router ("Unexpected Application Error!", verificato), quelli fuori
  dalle rotte (accesso, provider, toast) davvero lo schermo bianco.
- Telemetria: `reportError('render', errore, { componentStack })` manda al server il tipo già ammesso
  `errore` con messaggio `[render] Nome: messaggio @ Componente file.js:riga:colonna` (200 caratteri,
  ripulito) e la pagina reale. Nessuna migration 0028 necessaria: se un giorno si vorrà separarli, basta
  aggiungere `render` all'elenco di `metrics_record_error` e togliere la mappa `TIPO_SERVER` in `telemetry.ts`.
  In produzione i nomi dei componenti sono accorciati dal minificatore: senza sourcemap restano file:riga
  e il messaggio vero, che di solito bastano.
- Un pezzo lazy non caricato (versione nuova uscita) ricarica una volta sola (`reloadOnceForNewVersion`).
- Dati imprevisti: `indexCatalog` e `useList` tollerano cache vecchie o righe malformate.
- Scroll-spy: il tocco su una chip non lascia più listener e timer uscendo dalla pagina (correggeva
  lo scroll della schermata successiva).

Ipotesi sulla causa, con probabilità (non riproducibile in locale):

1. 35%, rumore cross-origin non legato al catalogo: "Script error." è il messaggio mascherato di uno script
   di un'altra origine (Turnstile di Cloudflare sulla schermata di accesso, che sta su `/` e invia la metrica
   appena c'è la sessione; oppure estensioni e traduzione di Safari). Conferma: gli errori arrivano subito
   dopo l'accesso, mai da `/catalogo`; smentita: compare un `[render]` con la stessa pagina.
2. 20%, aggiornamento del service worker mentre l'app è aperta (il 23 ottobre sono uscite 3 versioni
   con lo stesso "1.4.0", skipWaiting e clientsClaim). Il catalogo non è un pezzo lazy (solo Analitiche
   lo è, verificato nel build), quindi può colpire al massimo la scheda Analitiche. Ora gestito.
3. 10%, cache persistita (IndexedDB) di una build vecchia letta da una nuova con lo stesso buster `1.4.0`.
   Dal diff tra il 18 e il 23 ottobre le forme dei dati delle query non cambiano: poco probabile. Da qui in
   avanti: cambiare la versione ogni volta che cambia la forma di un dato in cache.
4. 10%, iPhone con iOS vecchio (sotto 16.4: il build usa il target `baseline-widely-available` di Vite)
   con errore di sintassi o API mancante. Un errore di analisi dello script non è catturabile da React.
5. 7%, scroll-spy e IntersectionObserver: provati 6 cicli rapidi lista, catalogo, chip, lista nel build
   di produzione, nessun errore; trovato solo il bug dello scroll corretto sopra.
6. 3%, icone, categorie, prodotti personalizzati: tutti i 132 nomi di icona del database sono nel catalogo
   (test `iconsInUse.test.ts`); nomi come `constructor`, `__proto__`, vuoto, emoji ricadono sul cestino;
   prodotti con nome da 60 caratteri e icona da 40 reggono. Provati in locale con 12 prodotti limite.
7. 15%, altro non riconducibile con i dati che abbiamo.

Da guardare nei prossimi giorni: `metrics.error_counts` con messaggi `[render]`: se ce ne sono, la causa
è nell'app e il messaggio la dice; se restano solo `Script error.`, è il caso 1 o 4.

Da decidere: testi della schermata di cortesia con Zenzero (`it.crash` in `src/i18n/it.ts`); una mascotte
dispiaciuta vera da Paprika (oggi è quella di sempre, inclinata, con un punto interrogativo).

### 2026-10-23 - Rifiniture di ottobre (branch `fragola/rifiniture-ottobre`)

1. Barra in basso: `useKeyboardOpen` (focus su un campo di testo o `visualViewport` ridotto di oltre
   120px) la nasconde con la tastiera aperta; il body non viene mai fissato.
2. Ricerca (`features/search/fuzzy.ts`): esatto, nome che inizia, parola che inizia, sottostringa
   (da 4 caratteri), refusi solo se i risultati esatti sono meno di 5 e con tolleranza legata alla
   lunghezza della query (sotto 5 lettere nessuna). A parità: acquisti, poi alfabetico.
   Resta che "cacc" trova ancora "Focaccia" (sottostringa), ma da sola e senza rumore.
3. Installazione: `InstallCard` in pagina (sostituisce `InstallBanner`), `IosInstallGuide` (3 passaggi
   e freccia verso Condividi), stato in `lib/installNudge.ts` (ricompare dopo 3 giorni, al massimo
   3 volte), `lib/installPlatform.ts` riconosce Safari e gli altri browser su iOS. L'esito del
   prompt di Android è solo in localStorage: mandarlo alle metriche richiede una RPC di Basilio.
4. `UpdateBar`: barra in alto con accento del tema e mascotte, "Aggiorna ora" (`applyUpdate`) e X
   (chiusa solo in memoria: torna alla riapertura). Il controllo orario resta.
5. Home: tolta la sezione "Suggeriti per te", resta il motore in `features/suggestions`.
6. Catalogo: scroll-spy con IntersectionObserver (`useCategoryScrollSpy`); le pill non filtrano più,
   portano alla categoria; l'evidenziazione resta ferma durante lo scorrimento animato.
7. "I più acquistati": solo accento del tema, opacità decrescente.

Debug in sviluppo: `window.__frigoloPwa.setSwState({ needRefresh: true })` e
`setInstallState({ canPrompt: true })`.

Non provato su dispositivi veri: tastiera iOS, installazione reale su Android e iPhone (l'indicatore
punta in basso al centro: con Safari di iOS 26 il tasto Condividi sta nel menu "...").

### 2026-10-20 - Primo uso: più prodotti aggiunti e invito a condividere

Dati: su 16 iscritti solo 9 (56%) aggiungono un prodotto; 1 lista su 17 è condivisa.
Ipotesi sulla lista vuota di prima:

1. L'unico bottone era "Apri il catalogo": portava via da dove si aggiunge in un tocco.
2. "Per cominciare" era una riga di chip piccoli sotto un'icona grande, con il titolo a 12px:
   sembravano filtri, non prodotti.
3. Il sottotitolo diceva "Tocca un prodotto" ma in vista non c'era nessun prodotto, solo la ricerca.
4. Solo 6 prodotti e senza icona: poco riconoscibili, poca scelta.
5. Il primo prodotto non festeggiava nulla (comparivano il suggerimento "Tieni premuto..."
   e poi il banner di installazione) e la condivisione stava solo nelle Impostazioni.

Cambiato: 9 prodotti di partenza come tile con icona (stessa griglia della lista), "Tocca per
aggiungere" con un saltello dei primi tre (spento con prefers-reduced-motion), catalogo ridotto
a link; primo prodotto di chi parte da zero (lista vuota, nessuna spesa) con toast della
mascotte al posto del suggerimento "added"; poi una scheda in pagina, una volta sola e
chiudibile, "La spesa si fa in due?" che apre il pannello invito (`ShareNudge`, stato in
`tips/shareNudge.ts`, `localStorage` `frigolo:share-nudge`). Non compare con altre persone in
lista, con acquisti o a chi ha già prodotti. Toast con mascotte opzionale (`toast(..., true)`).

### 2026-10-11 - Landing rifatta con Bootstrap e motion design (PR #20)

- Bootstrap 5.3 compilato con Sass (`landing/src/scss/`): solo reboot, griglia, bottoni e poche
  utility, palette del kit di Paprika, font dell'app self-hosted. CSS in linea nell'HTML
  (niente richiesta bloccante), nessun JavaScript di Bootstrap, nessuna risorsa di terzi.
- Hero con telefono in prospettiva che fluttua, sezione funzioni con telefono sticky che cambia
  schermata (IntersectionObserver), due telefoni per il realtime, comparsa allo scroll,
  microinterazioni; solo transform e opacity; `prefers-reduced-motion` rispettato.
- Screenshot: `build.mjs` usa `landing/assets/screens/<codice>-*.png` o `marketing/screenshot`
  del worktree di Paprika, altrimenti segnaposto 390x844 (WebP 390/520/780 con srcset).
  Video: `landing/assets/video/*.mp4|webm` (16:9) o `marketing/video/out`; senza file resta il
  poster con "Il video arriva presto" e non esce il JSON-LD `VideoObject`.
- SEO: title, description, canonical, hreflang, Open Graph e Twitter assoluti, JSON-LD
  `SoftwareApplication`, `FAQPage` (generato dalle domande in pagina) e `VideoObject`.
- Tracciante di Pepe (`track.js`): la chiave si mette in build con `FRIGOLO_STATS_KEY`; senza
  chiave resta spento.
- Lighthouse (server con gzip, simulazione 4G lenta): mobile 98/100/100/100, desktop 100/100/100/100.
- Da fare: sostituire gli screenshot ancora segnaposto (s03, s04, s14, s17), mettere il video di
  Paprika, rigenerare con la chiave delle statistiche, caricare via FTP (lo fa il PM).
- Aggiunte due domande alle FAQ (iPhone e Android, codice aperto): da far rivedere a Zenzero.

### 2026-10-23 - Aggiornamenti automatici della PWA

- `vite.config.ts`: `skipWaiting: true` (con `clientsClaim`), `registerType` resta `prompt` così il plugin non ricarica mai da solo. Il nuovo worker si attiva appena installato.
- `src/lib/pwa.ts`: il `controllerchange` (con pagina già controllata) accende `needRefresh` e quindi `UpdateBar`. La pagina si ricarica da sola solo alla ripresa dopo 3 minuti o più in background (`shouldReloadOnResume`), mai mentre è visibile. `applyUpdate` ricarica subito se il worker nuovo è già attivo.
- `setupChunkErrorReload`: `vite:preloadError` e import dinamici falliti ricaricano una volta sola (flag `frigolo-preload-reload` in sessionStorage, azzerato 10 s dopo il caricamento).
- Coda offline: `savePendingMutations` / `restorePendingMutations` in `offlineQueue.ts` tengono una copia delle mutation in pausa su IndexedDB (chiave `frigolo-pending-mutations`), scritta a ogni cambio e prima di ogni ricarica; riletta in `App.tsx` prima di `resumePausedMutations`. Serve perché il `buster` (versione) scarta la cache principale a ogni release.
- Provato in locale con due build di `pnpm preview` e Chrome vero: worker nuovo attivo da solo, pagina aperta non ricaricata, ricarica alla ripresa simulata, preloadError ricarica una volta. La barra non l'ho vista perché sta dopo il login.
- Rischio: i telefoni con la versione vecchia (senza skipWaiting) si aggiornano solo quando il vecchio worker rilascia (chiusura completa dell'app); dopo quella volta è tutto automatico.

### 2026-10-10 - Landing (Fase 2)

- Sorgenti in `landing/` (branch `fragola/landing`): `src/` (HTML, CSS, JS, `.htaccess`),
  `build.mjs` e il modello delle pagine legali. `node landing/build.mjs` prepara
  `landing/dist`; `--legal-from origin/aglio/audit-legale` rigenera privacy e termini da
  `docs/legale`; `--copy-to <cartella>` copia nel sito. Copiata in
  `_Dascanfe Website/.../sub/frigolo/` (niente FTP).
- Nessuna risorsa di terzi: font dell'app self-hosted, mascotte in webp, tema chiaro e
  scuro da `prefers-color-scheme`. Installazione con schede iPhone e Android (Android
  aperta per prima sui telefoni Android). Attributi `data-track` per Pepe e
  `track.js` commentato.
- Lighthouse 13 mobile sul server locale: prestazioni 99, accessibilità 100, best
  practices 100, SEO 100. Verificata a 375px e 1280px, in chiaro e scuro, senza
  scorrimento orizzontale.
- Da fare: schermate vere nel telefono finto e immagine Open Graph (Paprika), testi
  rivisti da Zenzero, pagine legali definitive (Aglio).

### 2026-10-10 - Secondo giro: limiti, captcha, link delle email, i tuoi dati

- Limiti di Daniele (2 liste, 5 persone) spiegati prima di provare: "Nuova lista" e "Ho un
  codice" disattivati con spiegazione, invito che avvisa a lista piena, link d'invito che
  dice se la lista è piena o se le liste sono già due.
- Captcha Turnstile su accesso, registrazione, recupero e "Mandala di nuovo"; script
  caricato solo lì; senza site key o se lo script non si carica si invia lo stesso.
- `/auth/confirm` con `token_hash` e `verifyOtp` (conferma, recupero, cambio email); link
  scaduto con "Mandala di nuovo".
- Errori del database riconosciuti da `error.hint`; password minima 10 caratteri.
- "I tuoi dati": export JSON ed eliminazione account con doppia conferma (#9).
- Primo uso: "Cosa manca?" con prodotti "Per cominciare", suggerimenti uno per volta,
  banner di installazione dopo il primo prodotto, toast "{nome} ora è nella lista".
- Revisione di Aglio: nomi casuali per le foto e cancellazione della precedente; al logout
  via anche invito in sospeso e lista aperta salvata.
- Anteprima dei link con immagine segnaposto; più testi in `src/i18n/it.ts`; glossario:
  "Nuovo invito".
- Verificato a 375px: limite di 2 liste, captcha con chiave di prova (token passato
  all'accesso), primo prodotto e suggerimento, toast di nuova persona via realtime, foto
  sostituita (la vecchia sparisce dal bucket), link scaduto, link di recupero valido,
  export JSON, eliminazione account con edge function servita in locale.

### 2026-10-10 - Profili, liste multiple, onboarding, M6 e M8 (#3, #4, #5, #6)

- Profilo unico: nome, colore e foto su `profiles` (`update_my_profile`, foto come
  `avatar_path` nel bucket). Senza foto l'avatar è la mascotte sul colore scelto
  (`public/mascot-avatar.webp`); nel selettore le anteprime della mascotte sui 9 colori e
  "Carica una foto" / "Torna alla mascotte". Via `src/lib/avatars.ts`, `avatar-a.png`,
  `avatar-b.png`.
- Liste multiple: query `['lists', userId]` con persone e profili, lista aperta salvata
  sul dispositivo (`currentList.ts`), selettore dal titolo della schermata principale,
  Impostazioni con rinomina, persone, invito (Web Share con il messaggio di Zenzero, copia
  link, codice, scadenza, "Nuovo invito"), lascia ed elimina con conferma e avviso per
  l'ultima persona. Realtime per lista più `profiles`. Le schermate si rimontano cambiando
  lista.
- Onboarding: registrazione con il nome, "Controlla la posta", "Come ti chiami?", "La tua
  prima lista", invito; link `/invito/<token>` conservato in `localStorage` durante
  registrazione e accesso, poi "Ti invitano in {lista}".
- Supermercati generici per le liste nuove (#6). Testi allineati alla tabella di Zenzero.
  Errori delle quote (0020) tradotti.
- Audit: M6 (logout svuota cache TanStack su IndexedDB, coda offline e cache
  `supabase-rest`), M8 (font da `@fontsource`, niente Google).
- Verifiche nel browser a 375px: utente da zero (Carla), lista "con altre persone" e
  invito, invito via link tra due utenti (Bruno), Bruno con 2 liste che passa dall'una
  all'altra (analitiche comprese, scelta ricordata dopo il ricaricamento), uscita non
  ultima e uscita dell'ultima persona (lista eliminata, ritorno a "La tua prima lista"),
  codice sbagliato, foto caricata e tolta, logout con IndexedDB svuotato.
