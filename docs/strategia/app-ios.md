# Frigolo su App Store: analisi e piano

Stato: proposta, da decidere con Daniele. Data: 2026-12-20.

Nota: il 2026-10-10 in `docs/DECISIONI.md` si era scelto "PWA tramite link, niente App Store"
(costo e rischio di rifiuto per le app web impacchettate). Questo documento riapre la
questione con un'analisi più precisa. I costi e le regole di Apple e Google qui sotto sono
quelli noti a oggi: vanno ricontrollati sulle pagine ufficiali prima di pagare.

## In breve

- **Sì, è possibile**, e conviene farlo con **Capacitor**: riusa il 95% del codice React di
  oggi, stesso Supabase, stessi utenti e stessi dati.
- La PWA resta: `frigolo.dascanfe.com` continua a funzionare per chi la usa già e per
  Android finché non c'è la versione Play.
- Per passare la revisione Apple (regola 4.2) l'app deve fare cose che il sito non fa:
  **notifiche push, condivisione nativa, link che aprono l'app**, in seguito un widget.
- Il punto più delicato sono le **donazioni PayPal/Satispay**: nell'app iOS vanno tolte (o
  sostituite da un "caffè" con acquisto in-app), altrimenti rischio di rifiuto.
- Costo fisso: **99 €/anno** Apple (più 25 $ una tantum se si fa anche Google Play).
  Tempo: **4-6 settimane** di lavoro della squadra, più i tempi di Apple.
- **Nessuna migrazione dei dati**: l'app parla con lo stesso progetto Supabase. Le uniche
  modifiche al database sono aggiunte (tabella dei token per le notifiche).
- **Partita IVA**: per pubblicare l'app gratis non serve. Per vendere l'app o fare acquisti
  nell'app con continuità quasi certamente sì (vedi punto 7).

## 1. Le strade a confronto

| Strada                                   | Riuso del codice                       | Tempi indicativi  | Pro                                                                                                    | Contro                                                                                                           |
| ---------------------------------------- | -------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| **A. Solo PWA** (com'è oggi)             | 100%                                   | 0                 | Gratis, aggiornamenti immediati, già fatta                                                             | Niente App Store, installazione macchinosa su iPhone, push web solo da app installata (iOS 16.4+), niente widget |
| **B. PWA + app Capacitor** (consigliata) | ~95% (stesso React, stesso build Vite) | 4-6 settimane     | Un solo codice per web, iOS e Android; plugin nativi per push, condivisione, haptics; widget possibile | Webview: va curata la sensazione "nativa"; qualche adattamento (auth, captcha, service worker, donazioni)        |
| C. React Native / Expo                   | ~30% (logica, tipi, query Supabase)    | 2-4 mesi          | UI davvero nativa, buon ecosistema, build cloud (EAS) senza Mac per compilare                          | Tutte le schermate da riscrivere (Tailwind, Recharts, Bootstrap non valgono), due codici da mantenere            |
| D. Swift nativo (SwiftUI)                | ~0%                                    | 4-6 mesi solo iOS | Massima qualità e integrazione (widget, Siri, Live Activities)                                         | Riscrittura totale, Android a parte, serve chi sa Swift, il web resta un terzo codice                            |

Costi esterni comuni a B, C, D: account Apple 99 €/anno; opzionale Google Play 25 $ una
tantum; eventuale servizio di build in cloud (Codemagic, EAS) nel piano gratuito basta.

**Raccomandazione: B.** Frigolo è già una PWA curata (offline, coda delle modifiche,
optimistic update, realtime): Capacitor la mette dentro un guscio nativo senza riscriverla e
le dà i pezzi nativi che servono per l'App Store. Se un giorno servisse un'esperienza più
nativa, il widget e le estensioni si scrivono comunque in Swift dentro lo stesso progetto
Capacitor, senza buttare nulla.

## 2. Cosa serve

### Account e strumenti (Daniele)

- **Apple Developer Program**: 99 €/anno, rinnovo automatico. Come **persona fisica**
  (veloce, il nome di Daniele compare come venditore) oppure come organizzazione (serve un
  numero D-U-N-S e un'entità giuridica, settimane in più). Per partire basta la persona fisica.
- **Stato di "trader" (Digital Services Act, UE)**: App Store Connect chiede se chi pubblica è
  un professionista. Se sì, indirizzo, telefono ed email diventano pubblici sulla scheda.
  Per un'app gratuita, senza vendite e senza pubblicità, si dichiara "non trader": è la
  scelta consigliata. Le donazioni restano sul sito, fuori dall'app (vedi punti 3 e 7).
- **Mac con Xcode** (versione recente, l'App Store richiede l'SDK attuale): per compilare,
  firmare, provare sul simulatore e caricare. Daniele ha già un Mac: basta installare Xcode
  (gratis dal Mac App Store, una decina di GB).
- **iPhone** di Daniele per le prove reali (push e universal link non si provano bene sul
  simulatore).
- **Certificati e profili**: con "Automatically manage signing" in Xcode li crea Xcode stesso
  dopo il login con l'account sviluppatore. Per le notifiche serve una chiave APNs (file `.p8`)
  da creare nel portale e da conservare **fuori dal repo**.
- **App Store Connect**: scheda dell'app (nome, sottotitolo, descrizione, parole chiave,
  categoria Shopping o Lifestyle, età 4+), URL della privacy (`docs/legale/privacy.md`
  pubblicata) e del supporto, account di prova per i revisori.
- **TestFlight**: per far provare l'app prima a Daniele e a pochi amici (gratis, fino a 10.000
  tester esterni, con una revisione leggera).

### Materiale grafico (Paprika)

- Icona 1024x1024 senza trasparenza (si parte da `icon-512.png` ridisegnata in grande).
- Schermate per iPhone 6,9" (obbligatorie) e opzionali 6,5"; per iPad solo se si abilita iPad
  (consiglio: **solo iPhone** all'inizio, l'app è in verticale).
- Splash: con Capacitor si genera dalle stesse risorse (`@capacitor/assets`).

### Privacy (Aglio)

- **App Privacy** ("etichette nutrizionali") in App Store Connect. Dati raccolti oggi:
  email e account (collegati all'utente, per il funzionamento), contenuti dell'utente
  (liste, prodotti, spese, foto del profilo), dati d'uso e diagnostica anonimi della
  telemetria (`src/lib/telemetry.ts`: non collegati all'identità, nessun tracciamento).
  Niente "Tracking" e quindi niente richiesta ATT.
- **Privacy Manifest** (`PrivacyInfo.xcprivacy`): obbligatorio. Capacitor e i suoi plugin
  ufficiali includono il loro; nell'app si dichiarano le "required reason API" usate (per
  esempio `UserDefaults` dal plugin Preferences) e gli stessi tipi di dati dell'etichetta.
- **Eliminazione dell'account dall'app** (regola 5.1.1(v)): c'è già (`delete-account`). Va solo
  verificato che funzioni dall'app (vedi origini al punto 3).

### Regole di revisione che ci riguardano

- **4.2 Minimum functionality**: un sito impacchettato senza nulla di nativo viene rifiutato.
  Frigolo è un'app vera (offline, realtime, liste condivise), ma per stare tranquilli serve
  almeno: notifiche push, foglio di condivisione nativo per gli inviti, universal link,
  haptics nativi, niente barre o elementi "da browser".
- **4.8 Login services**: Sign in with Apple è obbligatorio solo se ci sono login di terzi
  (Google, Facebook...). Frigolo usa solo email e password proprie: **non serve**. Se in futuro
  si aggiunge Google, va aggiunto anche Apple (Supabase lo supporta).
- **3.1.1 Acquisti in-app**: vedi donazioni al punto 3.
- **2.1 Completezza**: account di prova funzionante per il revisore, nessuna schermata "in
  arrivo" (`ComingSoon.tsx` va nascosto se ancora usato).
- **2.5.2 / 3.3.2**: aggiornare il JavaScript senza passare dalla revisione è tollerato solo se
  non cambia lo scopo dell'app (vedi aggiornamenti al punto 3).

### Android e Google Play (facoltativo, dopo iOS)

Con Capacitor il progetto Android esce quasi gratis. Servono 25 $ una tantum e, per i nuovi
account personali, un **test chiuso con almeno 12 tester per 14 giorni** prima della
pubblicazione. Si può anche restare con la PWA su Android, che lì funziona già bene
(installazione e notifiche web complete).

## 3. Complicazioni e come risolverle

| Tema                                                    | Oggi                                                                 | Cosa cambia nell'app                                                                                                                                                                                                                                                                            | Soluzione                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Origine della webview**                               | L'app gira su `https://frigolo.dascanfe.com`                         | Capacitor serve i file da `capacitor://localhost`                                                                                                                                                                                                                                               | Ovunque si usa `window.location.origin` (`LoginScreen.tsx`, `ForgotPasswordScreen.tsx` per `emailRedirectTo`/`redirectTo`) usare un URL fisso `https://frigolo.dascanfe.com` nella build nativa                                                                                                                                                                                                                               |
| **Link nelle email** (conferma, recupero, cambio email) | Portano a `/auth/confirm?token_hash=...`, verificati con `verifyOtp` | Devono aprire l'app se installata                                                                                                                                                                                                                                                               | **Universal link**: file `apple-app-site-association` in `public/.well-known/` (servito da Vercel, senza redirect, con content type JSON) e "Associated Domains" `applinks:frigolo.dascanfe.com` nell'app. Il plugin `@capacitor/app` riceve l'URL e lo passa a `authConfirm.ts`. Il flusso `token_hash` funziona già da qualunque dispositivo: è il caso migliore. Se l'app non è installata il link apre il sito, come oggi |
| **Inviti** `/invito/<token>`                            | Link web                                                             | Stesso meccanismo                                                                                                                                                                                                                                                                               | Gli stessi universal link: il token arriva all'app e parte il flusso esistente (`frigolo:pending-invite`)                                                                                                                                                                                                                                                                                                                     |
| **Sessione Supabase**                                   | In `localStorage` della PWA                                          | Lo storage della webview è separato da Safari                                                                                                                                                                                                                                                   | Chi passa dalla PWA all'app **rifà l'accesso una volta**. Nessun dato si perde (tutto è sul server). Valutare `@capacitor/preferences` o Keychain per una sessione più robusta (iOS può svuotare lo storage web)                                                                                                                                                                                                              |
| **Service worker e offline**                            | Workbox: precache e cache delle letture Supabase                     | In WKWebView con schema `capacitor://` i service worker non sono disponibili                                                                                                                                                                                                                    | Nella build nativa **non registrare il service worker** (`pwa.ts` ha già l'uscita se manca `serviceWorker`, va resa esplicita). I file sono già dentro l'app, quindi l'avvio offline è garantito. I dati offline restano coperti da TanStack Query persistito su IndexedDB e dalla coda delle modifiche (`offlineQueue.ts`)                                                                                                   |
| **Aggiornamenti**                                       | Push su `main` = tutti aggiornati al prossimo avvio                  | I file sono nel pacchetto: un aggiornamento passa dalla revisione (di solito 1-2 giorni)                                                                                                                                                                                                        | Rilasci raggruppati (ogni 2-4 settimane). Opzionale: "live update" del solo JavaScript (Capgo o simili) per correzioni urgenti, ammesso se non cambia lo scopo dell'app. **Il database deve restare compatibile con le versioni vecchie**, che resteranno in giro per mesi (vedi punto 5)                                                                                                                                     |
| **Turnstile (captcha)**                                 | Widget in login, registrazione, recupero                             | Il widget controlla il dominio della pagina, che diventa `localhost`                                                                                                                                                                                                                            | Aggiungere `localhost` ai domini del widget Turnstile (pannello Cloudflare, lo fa Daniele) e `https://challenges.cloudflare.com` resta permesso. **Da provare per primo nel prototipo**: se nella webview desse problemi, alternative: Turnstile in modalità "invisibile", o la pagina di accesso caricata da `frigolo.dascanfe.com`                                                                                          |
| **CORS di `delete-account`**                            | Accetta solo i domini pubblici                                       | L'app chiama con `Origin: capacitor://localhost`                                                                                                                                                                                                                                                | Aggiungere `capacitor://localhost` a `ALLOWED_ORIGINS` (`supabase/functions/delete-account/index.ts`) e ripubblicare la funzione (con revisione di Aglio e ok di Daniele)                                                                                                                                                                                                                                                     |
| **Notifiche push**                                      | Non ci sono                                                          | APNs via `@capacitor/push-notifications`                                                                                                                                                                                                                                                        | Nuova tabella `push_tokens` (utente, dispositivo, token, piattaforma) con RLS, solo **aggiunta**. Invio da una edge function con la chiave APNs nei segreti di Supabase (mai nel repo). Casi d'uso: "Marco ha aggiunto 3 prodotti", "Spesa salvata", promemoria. Su iOS l'utente deve dare il consenso: chiederlo al momento giusto, non all'avvio                                                                            |
| **Donazioni PayPal/Satispay** (`DonationNote.tsx`)      | Link esterni "Offrimi un caffè"                                      | Per Apple una mancia allo sviluppatore è un acquisto digitale: va fatta con acquisto in-app (regola 3.1.1). Le eccezioni valgono solo per enti non profit registrati. Negli USA ora i link esterni sono permessi, nell'UE ci sono regole alternative con commissioni: troppo complicato per noi | **Nascondere `DonationNote` nella build iOS** (e Android Play, che ha una regola simile). In seguito, se serve, un "caffè" con acquisto in-app consumabile (Apple trattiene 15% col Small Business Program). La landing e la PWA continuano a mostrare PayPal e Satispay. Niente testo nell'app che rimandi al sito per donare                                                                                                |
| **Dominio e associazione**                              | `frigolo.dascanfe.com` su Vercel, CNAME da Aruba                     | Serve per gli universal link                                                                                                                                                                                                                                                                    | Il file AASA si pubblica su Vercel (cartella `public/.well-known/`, regola in `vercel.json` per non riscriverlo su `index.html`). Nessuna modifica DNS                                                                                                                                                                                                                                                                        |
| **CSP e header** (`vercel.json`)                        | Valgono per il sito                                                  | Nell'app non si applicano                                                                                                                                                                                                                                                                       | Nessun rischio; la build nativa avrà una CSP nel suo `index.html` se serve                                                                                                                                                                                                                                                                                                                                                    |
| **Telemetria**                                          | Modalità "installata" o "browser", dispositivo ios/android/desktop   | Va distinta l'app nativa                                                                                                                                                                                                                                                                        | Aggiungere la modalità `app` (Pepe), così le metriche separano PWA e App Store                                                                                                                                                                                                                                                                                                                                                |
| **Banner di installazione** (`features/install/`)       | Spiega come aggiungere alla schermata Home                           | Nell'app non ha senso                                                                                                                                                                                                                                                                           | Nascosto nella build nativa; sul sito iOS si può proporre "Scarica dall'App Store"                                                                                                                                                                                                                                                                                                                                            |

## 4. Cosa migliora per chi usa Frigolo

- **Installazione**: si trova sull'App Store e si installa con un tocco, invece del giro
  "Condividi > Aggiungi alla schermata Home" che oggi molti non conoscono.
- **Notifiche**: avvisi quando qualcuno aggiunge prodotti alla lista condivisa o salva una spesa,
  promemoria prima del giorno di spesa. È il miglioramento più utile per le liste di coppia e
  famiglia.
- **Condivisione nativa**: inviti con il foglio di iOS (WhatsApp, Messaggi), link che aprono
  direttamente l'app e la lista giusta.
- **Widget** (fase successiva, in Swift): "Da comprare" sulla schermata Home e Blocco, numero di
  prodotti in lista.
- **Affidabilità**: iOS non cancella i dati di un'app come può fare con quelli di una PWA poco
  usata; sessione più stabile; avvio offline garantito.
- **Prestazioni e sensazione**: haptics nativi, tastiera e barra di stato gestite meglio, niente
  ricariche per gli aggiornamenti del service worker.
- **Fiducia e visibilità**: la presenza sullo store, le recensioni e la ricerca "lista spesa"
  portano utenti nuovi (lavoro di ASO per Zenzero e Paprika).

## 5. I dati esistenti restano dove sono

Verifica fatta su `src/lib/supabase.ts` e sulle migration `supabase/migrations/0001`-`0034`.

- **Stesso progetto, stessi utenti.** Il client si crea con `VITE_SUPABASE_URL` e
  `VITE_SUPABASE_ANON_KEY`: la build Capacitor usa gli stessi valori di produzione, quindi gli
  stessi account di Supabase Auth. Chi ha un account lo usa nell'app con la stessa email e
  password.
- **Stesse tabelle.** Liste (`households`, `household_members`), profili (`profiles`),
  catalogo e prodotti (`categories`, `items`), lista attiva (`list_entries`), storico
  (`shopping_trips`, `purchases`), metriche (schema `metrics`). L'app usa le stesse query, RPC e
  policy RLS: **nessuna tabella nuova per i dati esistenti, nessuna copia, nessuna migrazione**.
- **Le migration non hanno operazioni distruttive sui dati degli utenti.** Gli unici `delete`
  sono nelle funzioni previste dal prodotto (togliere dalla lista, uscire o eliminare una lista,
  salvataggio notturno della spesa) e nelle pulizie a tempo delle tabelle tecniche (tentativi
  di invito, contatori delle metriche, log di pg_cron). I `drop` riguardano solo vincoli,
  ricreati subito dopo. Non ci sono `drop table` né `truncate`.
- **Cosa si aggiunge**: solo la tabella `push_tokens` (e la sua RLS) per le notifiche, con una
  nuova migration numerata, provata in locale e rivista da Aglio.

### Rischi e come evitarli

| Rischio                                                                 | Come si evita                                                                                                                                                                                                                                                                                                  |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Creare per errore un nuovo progetto Supabase per l'app                  | Vietato: l'app usa il progetto `frigolo` di produzione. Lo sviluppo si fa contro Supabase **locale**, come oggi                                                                                                                                                                                                |
| `supabase db reset` sul progetto sbagliato                              | Si lancia solo in locale; in produzione solo `supabase db push` di migration nuove, dopo revisione di Aglio e ok di Daniele                                                                                                                                                                                    |
| Versioni vecchie dell'app sugli iPhone che rompono con uno schema nuovo | Regola "**espandi, poi contrai**": le colonne e le RPC si aggiungono, non si cambiano; si tolgono solo quando nessuna versione in giro le usa (le colonne deprecate di `household_members` devono aspettare). Aggiungere un controllo di versione minima (tabella o RPC) per chiedere l'aggiornamento se serve |
| Modifiche offline fatte nella PWA e non ancora inviate                  | La coda è sul dispositivo: prima di passare all'app basta aprire la PWA online una volta. Lo diciamo nel messaggio di lancio                                                                                                                                                                                   |
| Utente che si confonde e si registra di nuovo con un'altra email        | Messaggio chiaro alla prima apertura: "Hai già Frigolo? Entra con la stessa email"                                                                                                                                                                                                                             |
| Chiave APNs o segreti nel repo pubblico                                 | Solo nei segreti di Supabase e nel portachiavi del Mac, mai nei file                                                                                                                                                                                                                                           |
| Captcha o CORS che bloccano l'accesso dall'app                          | Provati nel prototipo (fase 1) prima di qualunque invio ad Apple                                                                                                                                                                                                                                               |
| Registrazioni aperte dall'app ad account di test dei revisori           | Account di prova dedicato e dichiarato nella scheda; si elimina dopo l'approvazione se serve                                                                                                                                                                                                                   |

## 6. Piano a fasi

| Fase                                          | Cosa                                                                                                                                                                                         | Chi                                                 | Durata indicativa                                   |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------- |
| **0. Decisione**                              | Daniele legge questo piano e decide; si aggiorna `docs/DECISIONI.md`                                                                                                                         | Daniele, PM                                         | -                                                   |
| **1. Prototipo locale** (senza account Apple) | Branch `fragola/capacitor`: progetto Capacitor iOS, build nativa senza service worker, URL fissi per auth, prova su simulatore contro Supabase locale; prova di Turnstile e `delete-account` | Fragola, Basilio; Daniele installa Xcode            | 1 settimana                                         |
| **2. Account e prova sul telefono**           | Iscrizione all'Apple Developer Program, scelta "trader/non trader", firma automatica in Xcode, app sull'iPhone di Daniele                                                                    | **Daniele** (account e pagamento), Fragola          | 1-3 giorni + attesa di Apple (di solito 1-2 giorni) |
| **3. Pezzi nativi**                           | Universal link (AASA su Vercel), condivisione nativa, haptics, tabella `push_tokens` e edge function per le notifiche, donazioni nascoste su iOS, modalità `app` nella telemetria            | Fragola, Basilio, Pepe; revisione di Aglio          | 2-3 settimane                                       |
| **4. Scheda e privacy**                       | Icona e schermate, testi della scheda e parole chiave, etichette App Privacy, Privacy Manifest, privacy policy aggiornata (push, token)                                                      | Paprika, Zenzero, Aglio                             | in parallelo alla 3                                 |
| **5. TestFlight**                             | Build caricata, prova di Daniele e di 5-10 persone per una o due settimane                                                                                                                   | Daniele carica (o noi con il suo ok), tutti provano | 1-2 settimane                                       |
| **6. Invio ad Apple**                         | Revisione (di solito 1-3 giorni), correzioni se rifiutata, pubblicazione                                                                                                                     | Daniele invia e approva                             | 1 settimana                                         |
| **7. Dopo**                                   | Widget, Google Play (se si vuole), "caffè" con acquisto in-app, ASO                                                                                                                          | Squadra                                             | da decidere                                         |

### Cosa deve fare Daniele

1. Decidere se procedere e se come persona fisica o organizzazione.
2. Installare Xcode sul Mac.
3. Iscriversi all'Apple Developer Program e pagare 99 €/anno (con autenticazione a due fattori
   sull'Apple ID).
4. In App Store Connect: accettare gli accordi, dichiarare lo stato di trader, creare la scheda
   dell'app (o farla preparare a noi e controllarla).
5. Creare la chiave APNs e salvarla nei segreti di Supabase (con le nostre istruzioni passo passo).
6. Aggiungere `localhost` ai domini del widget Turnstile su Cloudflare.
7. Dare l'ok a ogni passo che tocca la produzione: migration, edge function, file AASA su
   Vercel, invio ad Apple.
8. Decidere cosa fare delle donazioni nell'app (consiglio: nasconderle all'inizio).
9. Più avanti: se fare Google Play (25 $) e un account di test per i revisori.

### Cosa possiamo fare noi

Tutto il codice (Capacitor, adattamenti, push, universal link), la migration e la edge
function (provate in locale), i testi della scheda, le etichette privacy, il Privacy Manifest,
icone e schermate, la checklist di revisione e le istruzioni passo passo per ogni azione di
Daniele. Niente account creati e niente credenziali inserite da noi.

## 7. Partita IVA, vendite e acquisti nell'app

Nota: indicazioni generali, non una consulenza fiscale. Prima di incassare qualunque cosa
dagli store, Daniele ne parla con un commercialista.

### App gratuita: si pubblica senza partita IVA

- Apple come **persona fisica** (99 €/anno) e Google Play con un **account personale** (25 $
  una tantum) non chiedono la partita IVA.
- Stato di trader (DSA): con un'app gratuita, senza vendite e senza pubblicità, ci si dichiara
  **non trader**, quindi indirizzo e telefono di Daniele non diventano pubblici.
- Le donazioni PayPal e Satispay restano solo sul sito e sulla PWA (punto 3).

### Vendita o acquisti nell'app: cosa cambia

- **L'IVA verso i clienti la gestiscono gli store**: Apple e Google vendono al cliente,
  incassano, versano l'IVA e girano allo sviluppatore il ricavato tolta la commissione
  (15% con lo Small Business Program di Apple e la fascia ridotta di Google).
- **Quel bonifico è un reddito per il fisco italiano.** Una vendita sporadica può rientrare
  tra i redditi occasionali, da dichiarare senza partita IVA. Un'app in vendita, con acquisti
  nell'app o abbonamenti, è però un'attività abituale: in quel caso serve la **partita IVA**.
- **Il "caffè" con acquisto in-app** è comunque una vendita per Apple e Google: vale lo
  stesso ragionamento.
- **Con la partita IVA** (regime forfettario): imposta del 5% per i primi 5 anni, poi del 15%,
  più i contributi INPS (circa un quarto del reddito) e il costo del commercialista
  (qualche centinaio di euro l'anno).
- **Stato di trader**: chi incassa è quasi sempre trader, quindi indirizzo, telefono ed email
  compaiono sulla scheda dell'app. Si può indicare un recapito professionale al posto di
  quello di casa.

### Licenza AGPL e store

Le condizioni degli store non sono compatibili con l'AGPL, ma chi possiede il codice può
distribuirlo anche con altre condizioni. Oggi tutti i commit di Frigolo sono di Daniele
(o fatti per lui), quindi può pubblicare sugli store. Prima di accettare contributi esterni
serve un accordo con chi contribuisce (CLA) che permetta la distribuzione sugli store, da
aggiungere a `CONTRIBUTING.md`.

### Raccomandazione

1. Uscire **gratis** su App Store (e poi su Google Play) come persona fisica e "non trader":
   nessuna partita IVA, nessun commercialista.
2. Donazioni solo sul sito.
3. Se l'app cresce e Daniele vuole guadagnarci: prima di attivare vendite o abbonamenti,
   commercialista e conti alla mano (i ricavi previsti devono coprire INPS e costi fissi).
   Con i numeri di oggi probabilmente non conviene.

## Domande aperte per Daniele

1. Procediamo con Capacitor (strada B)?
2. Account Apple come persona fisica o come organizzazione?
3. Donazioni: nasconderle nell'app iOS o fare un "caffè" con acquisto in-app?
4. Solo iPhone all'inizio, o anche iPad?
5. Google Play subito dopo iOS, o resta la PWA su Android?
6. Confermi l'uscita gratuita, come persona fisica "non trader" e senza partita IVA?
