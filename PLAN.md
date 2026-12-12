# PLAN.md — Sito vetrina PROJECTUNE (progettazione meccanica e montaggi)

Sito statico Astro, italiano, corporate sobrio. CSS puro, zero JS al client tranne
l'isola del form contatti. Collection `progetti` estendibile via file Markdown.

## Stato attuale

- 2026-09-09 20:15 — **Terzo giro sul design, e un secondo tema.** Su indicazioni
  del proprietario, con quattro immagini di riferimento. Nove richieste, tutte
  fatte: intestazione unita al hero (fissa e trasparente, il fondo compare
  scorrendo); hero con dietro un video **astratto** sfocato e ombreggiato nei
  colori del marchio; carattere dei titoli più tecnologico (Space Grotesk) ed
  etichette in JetBrains Mono; palette metallica intorno al blu PROJECTUNE; hero
  ridotto al titolo — non più tutto maiuscolo — e alla didascalia; transizione fra
  le pagine dichiarata in CSS; **un solo fondo scuro dall'inizio alla fine**, via
  l'alternanza fra fasce chiare e scure; nella pagina Lavori un menu fisso a
  sinistra con la barra di avanzamento e la colonna che scorre a destra, un
  segnaposto per il video e, come ultima voce ben visibile, il visualizzatore dei
  disegni; **tema 2**, il sito disegnato su un foglio da disegno tecnico con le
  quote finte intorno alle sezioni, che si carica con `npm run build:tema2`.
  Nessun JavaScript in più: le isole restano tre, 14,6 kB, e menu, avanzamento e
  transizioni sono tutti CSS. La pagina è passata da 174 a 136 kB. Verifiche
  rieseguite: Lighthouse 99/100/100/100 (il punto di Performance è il prezzo del
  terzo carattere, misurato: LCP da 1,66 a 1,81 s), CLS 0, responsive 48/48,
  html-validate 0 errori, 60 collegamenti, 14 test verdi.
- 2026-09-23 16:30 — **Le schede dei lavori diventano una cosa seria.** Su
  indicazioni del proprietario: di un lavoro restano obbligatori **solo titolo
  e abstract**, tutto il resto compare se compilato e sparisce se no; punti
  chiave sotto l'abstract; copertina facoltativa, con segnaposto nell'anteprima
  e, nella pagina, dopo i punti chiave invece che in cima; **anagrafica unica
  dei committenti** (`src/lib/committenti.ts`) con marchio e interruttore
  «visibile», che alimenta insieme le schede e la fascia delle referenze; in
  fondo alla scheda «Lavori simili», filtrati per tag, al posto di «Altri
  lavori»; pannello **Filtri** con tag, committente e ordinamento per
  rilevanza o data; impaginazione a tre righe per pagina; la fascia dei
  committenti spostata sotto l'elenco dei lavori; pagina Servizi rifatta a
  riquadri quadrati che si aprono. Una quarta isola JavaScript, 2,2 kB, solo
  su `/progetti`, e solo per quello che senza calcolo non si può fare: senza
  JavaScript l'elenco è completo e il filtro per tag funziona lo stesso.
  Restano fuori, perché richiedono un'architettura diversa, l'area riservata
  `/admin` e le sue funzioni: sono descritte in «Problemi aperti».
  Verifiche: 0 errori di tipo su 60 file, 14 test verdi, 24/24 pagine,
  html-validate 0 errori, 61 collegamenti, responsive 48/48, Lighthouse
  100 di accessibilità su tutte le pagine provate.
- 2026-12-01 22:30 — **Il sito è su Cloudflare e l'accesso esiste davvero.**
  Trasloco completato (intestazioni, funzione del modulo contatti, indirizzi)
  e login scritto: una email, una password, tenute nelle impostazioni del
  sito. Provato sul simulatore di Cloudflare e con un browser vero, non solo
  con i test. Resta da collegare il salvataggio: oggi il pannello scrive
  ancora solo nel browser di chi guarda.
- 2026-12-01 21:30 — **L'accesso all'area riservata sarà una credenziale sola.**
  Scelta del proprietario dopo aver visto le alternative. Di conseguenza
  tolte la schermata Account (inviti, poteri, revoche) che era stata
  costruita il 10 novembre, e le sue rotte nell'anteprima: prometteva una
  cosa che non esisterà. Tolti dalla radice anche i quattro file residui
  dell'admin locale — `credentials.json` e tre `site-state*.json` — e messi
  in `.gitignore` perché non ci tornino: su un repository pubblico non ci
  devono stare, e con questa scelta non servono proprio più.
- 2026-11-10 — **L'area amministrativa diventa visibile online.** Il pannello
  di Giorgio (unito il 10 novembre con la pull request #1) parla con un
  server che esiste solo in sviluppo; `src/admin/anteprima.ts` ne prende il
  posto nel browser, così l'interfaccia si guarda e si fa evolvere online.
  Non salva sul sito e lo dichiara in un avviso.
- 2026-08-30 09:40 — PLAN.md creato. Nessun codice ancora scritto.
- 2026-08-30 10:05 — Fasi 1–7 completate: setup, design system, layout, tutte le 10 pagine,
  collection con 6 progetti, form contatti con funzione Netlify e 14 test verdi, SEO e
  netlify.toml. Build e `astro check` puliti, check-pages 15/15. Restano le verifiche
  finali (fase 9) e la documentazione (README, RESULTS).
- 2026-09-07 14:55 — **Rifacimento del hero e nuovo visualizzatore di disegni**, su
  richiesta del proprietario. La home apre con un video a schermo intero, titolo in
  carattere display e due chiamate all'azione; le pagine progetto mostrano tavole 2D
  ingrandibili e modelli 3D in STL che si ruotano col mouse, col dito o inclinando il
  telefono. Il vincolo «zero JavaScript tranne il form» è caduto per volontà del
  proprietario: adesso ci sono tre isole dichiarate, 14,6 kB in tutto, verificate da
  `npm run check:js`. Nessun'altra parte del sito è stata toccata. Tutte le verifiche
  rieseguite: Lighthouse 100/100/100/100 su home e su una pagina progetto col
  visualizzatore.
- 2026-09-09 17:55 — **Secondo giro sul design, sui riferimenti del proprietario.**
  Ha passato due siti che gli piacciono (Logic Automation e Besa) chiedendo di
  prenderne il tipo di design e le animazioni, restando sull'esagono. Da lì:
  grana su tutta la pagina, tipografia molto più grande e stretta, angoli
  ampiamente arrotondati, sezioni più larghe, titoli che si accendono parola per
  parola scorrendo, hero che si dissolve uscendo, barra in alto translucida e
  sfocata, voci di menu con il testo che scorre, numeri giganti con simbolo in
  apice, categoria e bollino sull'immagine delle schede, una parola che ruota nel
  richiamo finale. Tutto in CSS: le isole restano tre, 14,6 kB.
  Due difetti trovati **guardando il CSS costruito e le pagine scorse fino in
  fondo**, non il sorgente: il minificatore fondeva `animation` e
  `animation-timeline` in una scorciatoia non valida (nessuna animazione partiva,
  e i titoli restavano al 16 % di opacità), e gli intervalli su `cover` non si
  chiudevano mai per l'ultima sezione della pagina. Verifiche rieseguite:
  Lighthouse 100/100/100/100, CLS 0, responsive 48/48.
- 2026-09-09 17:05 — **Rifacimento grafico: il sito diventa tecnico, non solo
  sobrio.** Su richiesta del proprietario («troppo semplice»): sistema di elementi
  grafici derivati dall'esagono del marchio — pastiglie, trame a favo, etichette
  monospaziate, squadrature agli angoli — sezioni numerate come un fascicolo
  tecnico, intestazione appiccicosa con emblema, hero con riga di dati e titolo a
  due colori, quattro passi del metodo in esagoni collegati, viewport 3D scuro da
  CAD, comparse allo scorrimento in CSS puro. Il visualizzatore dei disegni, che
  esisteva solo nelle schede lavoro ed era invisibile a chi non ci entrava, ora è
  anche in home come sezione 03, e le schede segnalano con un bollino quali
  lavori hanno tavole o modelli. Nessun JavaScript in più: le isole restano tre,
  14,6 kB. Verifiche rieseguite: Lighthouse 100/100/100/100, responsive 48/48.
- 2026-09-09 16:30 — **Il sito diventa di PROJECTUNE.** Il proprietario ha passato il
  marchio del cliente (PDF vettoriale e biglietto da visita) e il testo di presentazione
  dell'azienda: identità, palette, tipografia e contenuti sono stati rifatti su quelli.
  Antracite `#303435` e blu `#3093C9` letti dal PDF; marchio convertito in SVG da uno
  script, non ridisegnato; titoli passati da un serif editoriale ad Archivo, che sta a un
  marchio geometrico; intestazione e piè di pagina antracite come il biglietto da visita.
  Contenuti veri: due referenti con i loro numeri, i quattro servizi che sanno fare
  davvero, la storia dei due fratelli, l'officina di 500 m² condivisa con AZ Vacuum e la
  fascia dei clienti in fondo alla home. Dove il cliente non ha ancora fornito un dato
  (via della sede, orari) il sito lo omette invece di inventarlo. Tutte le verifiche
  rieseguite: Lighthouse 100/100/100/100, responsive 48/48.
- 2026-09-07 15:05 — Allineata la documentazione ai numeri nuovi: `GUIDA.md` (e la
  sua versione stampabile) diceva ancora «80 kB a pagina» e «2,4 kB di JavaScript su
  una pagina sola». Ora dice 104 kB in home, una ventina sulle altre, 14,6 kB di
  JavaScript in tre isole. Rimossa anche `public/img/hero-officina.svg`, rimasta
  senza riferimenti dopo il nuovo hero.
- 2026-08-30 19:20 — Primo deploy reale su Netlify: la home rispondeva con un ciclo
  di reindirizzamenti. Causa: la regola `from = "/*/"` con `force = true` in
  `netlify.toml`, in cui lo splat può corrispondere alla stringa vuota e quindi la
  radice veniva reindirizzata su se stessa. Regola rimossa; la forma canonica resta
  garantita dal tag `<link rel="canonical">` di ogni pagina.
- 2026-08-30 12:45 — Predisposto il deploy di prova: indirizzo del sito letto
  dall'ambiente (variabile `URL` di Netlify) invece che fissato nel codice,
  `robots.txt` generato alla build così da non poter divergere dall'indirizzo
  reale, e blocco dell'indicizzazione via `X-Robots-Tag` in `netlify.toml`,
  finché i contenuti sono segnaposto. Verifiche rieseguite: tutte verdi.
- 2026-08-30 11:40 — Sito separato in un repository dedicato, con storia propria: i tre
  file dell'applicazione preesistente non ne fanno parte. Nessuna modifica al codice del
  sito, quindi i 15 check restano validi.
- 2026-08-30 10:22 — **Lavoro concluso. Tutti i 15 check della Definizione di Fatto
  passano**, output reale in `RESULTS.md`. Lungo la fase 9 sono state corrette cinque
  cose: numeri di telefono con spazi normali (51 errori html-validate), CLS 0,307 in home
  (Performance 84 → 100), script del modulo incorporato nella pagina e quindi
  incompatibile con la CSP senza `unsafe-inline`, testi legali scritti dentro il markup
  invece che come dati, e tre difetti tipografici visti solo rileggendo gli screenshot.
  README e RESULTS.md scritti.

---

## Task list

### Fase 1 — Setup
- [x] Scaffold Astro con `npm create astro@latest` (template minimal + TypeScript strict)
- [x] Spostare lo scaffold nella root del repo senza toccare i file preesistenti
- [x] `engines.node` in `package.json` con la LTS attiva
- [x] `.gitignore`, `.env.example`
- [x] Integrazioni ufficiali: `@astrojs/sitemap`
- [x] Configurazione i18n Astro (`defaultLocale: 'it'`, `prefixDefaultLocale: false`)
- [x] Registrare le versioni esatte in `## Versioni installate`

### Fase 2 — Design system
- [x] Font self-hosted WOFF2 in `public/fonts/` con `font-display: swap`
- [x] `src/styles/global.css`: custom properties (palette, scala tipografica, scala spazi `--space-1`…`--space-8`)
- [x] Reset, stili base, focus visibile, `prefers-reduced-motion`
- [x] Breakpoint mobile-first 640 / 1024 / 1280
- [x] Verifica contrasto ≥ 4.5:1 sulle coppie colore usate

### Fase 3 — Layout e componenti
- [x] `src/i18n/it.json` + helper `t()`
- [x] `BaseLayout.astro` (skip link, header, footer, `lang="it"`)
- [x] `SEO.astro` (title, description, OG, Twitter, canonical assoluto, JSON-LD)
- [x] `Header.astro` / `Nav` (navigazione da tastiera, stato pagina corrente)
- [x] `Footer.astro`
- [x] `Card` progetto, `ServiceCard`, `Section`, `Button`, `Breadcrumbs`
- [x] Immagini SVG geometriche generate a mano (hero, progetti, mappa statica, OG)

### Fase 4 — Pagine
- [x] `/` Home (hero, servizi sintesi, 3 progetti in evidenza, CTA)
- [x] `/servizi` (4–5 servizi con descrizione estesa)
- [x] `/progetti` (griglia + filtro categoria solo CSS/HTML)
- [x] `/progetti/[slug]` (da Markdown)
- [x] `/chi-siamo`
- [x] `/contatti`
- [x] `/privacy`
- [x] `/cookie-policy`
- [x] `/404`
- [x] `/contatti/grazie` (fallback no-JS del form)

### Fase 5 — Collection progetti
- [x] `src/content.config.ts` con schema Zod (fallisce la build se un campo manca)
- [x] 6 progetti `.md` con contenuti realistici e lunghezze variabili
- [x] Documentare in README la procedura di aggiunta, con esempio commentato riga per riga

### Fase 6 — Form contatti
- [x] `netlify/functions/lib/mailer.ts` — interfaccia astratta, nessun riferimento al fornitore
- [x] `netlify/functions/lib/mailer-mailjet.ts` — unica implementazione
- [x] `netlify/functions/contact.ts` — validazione server, Turnstile, honeypot, rate limit, doppia email
- [x] Env var obbligatorie: errore esplicito che nomina la variabile mancante
- [x] Isola JS del form: stati loading / successo / errore senza reload
- [x] Fallback `<form method="POST">` funzionante senza JS
- [x] Test `npm test` con mailer e Turnstile mockati (6 casi)

### Fase 7 — SEO
- [x] `@astrojs/sitemap` → `sitemap-index.xml`
- [x] `public/robots.txt` con riferimento alla sitemap
- [x] Title unici ≤ 60 char, description uniche 120–160 char su ogni pagina
- [x] JSON-LD: `Organization`/`LocalBusiness` in home, `BreadcrumbList` interne, `CreativeWork` sui progetti
- [x] Un solo `<h1>`, gerarchia titoli senza salti
- [x] `width`/`height` e `alt` su ogni immagine
- [x] `netlify.toml`: header di sicurezza + redirect trailing slash

### Fase 8 — Ottimizzazione
- [x] Preload font, CSS critico inline gestito da Astro
- [x] Nessun JS al client fuori dall'isola form
- [x] Peso pagine sotto controllo

### Fase 9 — Verifiche finali (Definizione di Fatto, 15 check)
- [x] 1 `npm run build` exit 0, zero warning
- [x] 2 `npx astro check` 0 errori 0 warning
- [x] 3 `scripts/check-pages.mjs` tutte le URL della sitemap 200
- [x] 4 404 personalizzata servita
- [x] 5 Lighthouse home mobile ≥ 95/95/95/100
- [x] 6 Lighthouse dettaglio progetto, stesse soglie
- [x] 7 Nessun JS al client tranne il form
- [x] 8 `npx html-validate "dist/**/*.html"` 0 errori
- [x] 9 `npx linkinator dist --recurse` 0 link rotti
- [x] 10 `npm test` tutti verdi
- [x] 10b `grep -in "mailjet" netlify/functions/contact.ts` nessuna corrispondenza
- [x] 11 Schema collection: build fallisce con campo mancante
- [x] 12 Nessun segreto hardcoded
- [x] 13 `npm audit --audit-level=high` pulito
- [x] 14 Responsive 360/768/1280 senza overflow orizzontale
- [x] 15 Nessuna stringa di interfaccia hardcoded
- [x] `RESULTS.md` con output reali

---

## Decisioni prese in autonomia

1. **Scaffold manuale invece di `npm create astro@latest`.** Il proxy di rete della
   sessione blocca `api.github.com` e `codeload.github.com` con 403, e l'installer
   scarica i template da lì: `npm create astro@latest` fallisce con
   «Failed to download … 403 Forbidden». Ho creato a mano la stessa struttura del
   template ufficiale (package.json, tsconfig che estende `astro/tsconfigs/strict`,
   astro.config.mjs, src/pages) installando `astro` dal registry npm, che è
   raggiungibile. Versione: quella che npm ha scaricato, non fissata a memoria.
   Alternativa scartata: fissare una versione di Astro a memoria — vietato dal brief.

2. **Font presi dai pacchetti npm `@fontsource`.** Non potendo scaricare da
   fonts.google.com, ho installato `@fontsource/inter` e `@fontsource/source-serif-4`
   in una cartella temporanea fuori dal progetto, copiato i soli file `.woff2` del
   sottoinsieme latino in `public/fonts/` insieme alle licenze SIL OFL, e disinstallato
   i pacchetti. Nel progetto non resta nessuna dipendenza.
   Alternativa scartata: font di sistema — avrebbe reso il sito visivamente diverso su
   ogni macchina.

3. **`build.format` predefinito (`directory`) con `trailingSlash: 'never'`.** Gli URL
   pubblicati restano senza slash finale come richiesto; il formato a cartelle è quello
   che i server statici (Netlify, anteprima Astro, linkinator) risolvono senza
   configurazione aggiuntiva. Alternativa scartata: `format: 'file'`, che avrebbe
   richiesto la riscrittura degli URL puliti a ogni verifica.

4. **`build.inlineStylesheets: 'never'`.** Serve per poter dichiarare una CSP con
   `style-src 'self'` senza `'unsafe-inline'`. Per la stessa ragione ho tolto l'unico
   attributo `style` inline del progetto (nel logo), sostituito da una classe.
   Alternativa scartata: CSP con `'unsafe-inline'` sugli stili — indebolisce l'header
   di sicurezza richiesto.

5. **Titolo delle pagine di dettaglio progetto senza suffisso di marca.** Il vincolo
   «title unico, max 60 caratteri» non lascia spazio per «… | Brambilla Future» dopo un
   titolo di progetto reale. Il titolo del progetto è già unico. `src/lib/seo.ts`
   interrompe la build se un titolo supera i 60 caratteri o se una meta description esce
   dall'intervallo 120–160. Alternativa scartata: troncare il titolo con i puntini.

6. **Il token antispam viene verificato solo quando è presente.** Cloudflare Turnstile
   è un widget JavaScript: senza JavaScript il token non può esistere, quindi
   pretenderlo sempre renderebbe impossibile il fallback `<form method="POST">`, che il
   brief richiede esplicitamente. Compromesso adottato: se il token c'è viene verificato
   e, se non è valido, la richiesta è respinta con 403; se non c'è, la richiesta passa
   ma il limite di frequenza per IP scende da 5 a 1 invio ogni 15 minuti, oltre a
   honeypot e validazione. È il punto in cui i due requisiti si contraddicono e la
   scelta è documentata anche nel README.
   Alternativa scartata: rifiutare le richieste senza token — avrebbe rotto il fallback.

7. **La fabbrica `creaMailer()` sta in `mailer.ts`, non in `contact.ts`.** Il brief
   chiede sia che `contact.ts` non contenga nessuna stringa del fornitore, sia che
   cambiare fornitore costi «una riga di import». L'unico modo per soddisfarli entrambi
   senza aggiungere file alla struttura richiesta è tenere in `mailer.ts` l'interfaccia
   più una singola riga di import marcata «PUNTO DI SOSTITUZIONE». `contact.ts` importa
   solo dall'interfaccia. Alternativa scartata: un terzo file `mailer-attivo.ts`, fuori
   dalla struttura di cartelle richiesta.

8. **Nomi generici per le chiavi del mailer.** L'adattatore legge `MAILER_API_KEY` e
   `MAILER_API_SECRET`, accettando come ricaduta i nomi storici del fornitore. Così un
   cambio di servizio non obbliga a rinominare le variabili su tutti gli ambienti.

9. **Pagina `/contatti/errore`.** Il brief prevede la pagina di conferma per il
   fallback senza JavaScript, ma non dice dove finisce un invio fallito senza
   JavaScript. Ho aggiunto una pagina gemella, in `noindex` ed esclusa dalla sitemap,
   che spiega i motivi possibili e mostra l'indirizzo email in chiaro.
   Alternativa scartata: rimandare al modulo vuoto, lasciando l'utente senza spiegazione.

10. **Immagini social in PNG.** Le anteprime Open Graph in SVG non sono supportate dai
    social. `scripts/genera-immagini-social.mjs` rasterizza `og-default.png` (1200×630) e
    `apple-touch-icon.png` a partire da SVG scritti a mano, usando `sharp` che è già
    dipendenza di Astro: non aggiunge pacchetti. Tutte le altre immagini del sito sono
    SVG.

11. **Progetti a lunghezza variabile: la variabilità è nel corpo, non nella sintesi.**
    `descrizioneBreve` alimenta anche la meta description, che deve stare fra 120 e 160
    caratteri: non poteva essere «molto corta». Lo stress sul layout è dato dai titoli
    (da 31 a 56 caratteri) e dai corpi Markdown, uno molto lungo
    (`piastra-raffreddamento-pacco-batteria`) e uno molto corto
    (`linea-collaudo-tenuta-serbatoi`).

12. **Il sito vive in un repository suo, separato dall'applicazione preesistente.** Il
    repository di partenza conteneva `index.html`, `dati.json` e `manifest.json` di
    un'applicazione diversa («Conti»), che si aggiorna da sola scrivendo `dati.json` con
    commit automatici su `main`: decine di commit «aggiornamento dati — data e ora». Su
    indicazione del proprietario il sito è stato separato in un repository dedicato, con
    una storia nuova che non contiene nessuno di quei file né quei commit. Così i due
    progetti hanno deploy indipendenti (Netlify per il sito, GitHub Pages per
    l'applicazione) e i salvataggi automatici dell'applicazione non sporcano la storia del
    sito. Alternative scartate: un solo repository con due cartelle — spostare
    `index.html` fuori dalla radice avrebbe rotto l'indirizzo pubblico
    dell'applicazione e il percorso con cui salva `dati.json`; oppure due rami permanenti
    nello stesso repository, che divergono per sempre e condividono un solo GitHub Pages.

13. **`playwright` è l'unica dipendenza di sviluppo aggiunta**, e serve solo al check 14:
    per misurare l'overflow orizzontale e produrre gli screenshot a 360, 768 e 1280 px
    serve un browser vero. Non entra nel sito: `dist/` non contiene nulla che venga da
    lì, e `npm audit --audit-level=high` resta a zero. Gli altri strumenti di verifica
    (`html-validate`, `linkinator`, `lighthouse`) girano con `npx` e non sono dipendenze
    del progetto. Alternativa scartata: screenshot con Chromium da riga di comando, che
    però non permette di valutare l'overflow via DOM.

14. **Lo script del modulo sta in `src/scripts/modulo-contatti.ts` e non dentro il
    componente.** Astro incorporava lo script nella pagina, cosa incompatibile con una
    CSP `script-src 'self'` senza `'unsafe-inline'`. Con `vite.build.assetsInlineLimit: 0`
    Astro lo emette come file esterno di 2,4 kB. Alternativa scartata: mettere l'hash
    dello script nella CSP, che si rompe a ogni modifica del codice.

15. **Privacy policy e cookie policy tenute come dati, non come markup.** Il brief chiede
    contenuti «strutturati in modo che spostarli sia meccanico»: il testo interlacciato ai
    tag non lo è. Sono in `src/lib/testi-legali.ts` come stringhe pure, con segnaposto
    `{email}` e collegamenti nella forma `[testo](/percorso)`, resi da
    `TestoLegale.astro`, che non contiene nessuna stringa. Tradurre significa copiare un
    file e tradurre le stringhe. Alternativa scartata: lasciare il testo nelle pagine.

16. **Il comando Lighthouse del brief non è valido.** `--preset=desktop=false` non esiste
    (`--preset` accetta `desktop`, `perf`, `experimental`). Il profilo mobile è quello
    predefinito, quindi la misura è stata fatta senza `--preset`, verificando nel report
    che `configSettings.formFactor` sia `mobile`.

17. **`linkinator` con `--skip` sul dominio di produzione.** Gli URL assoluti verso
    `https://www.brambillafuture.it` (canonical, `og:image`, JSON-LD) non sono
    risolvibili dalla macchina di build e venivano contati come 63 link rotti con stato 0.
    Sono verificati davvero dal check 3, che li estrae dall'HTML e li riporta sul server
    di anteprima. Alternativa scartata: costruire con `site` puntato a localhost solo per
    la verifica, che avrebbe misurato un artefatto diverso da quello pubblicato.

18. **Il vincolo «zero JavaScript» è stato sostituito, non aggirato.** Un video che
    parte e si ferma da sé e un visualizzatore 3D non si fanno senza JavaScript: la
    richiesta del proprietario prevale sul vincolo iniziale. Per non perdere la
    proprietà che rendeva quel vincolo utile, la regola è stata riscritta in una forma
    verificabile — *nessuno script fuori dalle isole dichiarate, e ogni isola solo sulle
    pagine che la usano* — ed è controllata da `scripts/check-js.mjs`, che fallisce se
    entra un file JavaScript estraneo, se una pagina carica un'isola che non le compete
    o se compare uno script scritto dentro l'HTML. Risultato: tre isole, 14,6 kB in
    tutto. Alternativa scartata: lasciare il check come grep manuale, che con tre isole
    non distingue più fra ciò che è previsto e ciò che è entrato per sbaglio.

19. **Il video del hero è generato, non filmato.** Non ho riprese dello stabilimento e
    non potevo scaricarne: `scripts/genera-video-hero.mjs` calcola 200 fotogrammi di un
    wireframe di flangia che ruota in proiezione ortografica su una griglia da tavolo da
    disegno, e li codifica in H.264. 398 kB per 8 secondi, ciclo senza stacco. `ffmpeg`
    non è dipendenza del progetto: lo script si esegue una tantum e i file si committano.
    Alternativa scartata: un filmato di stock, che avrebbe richiesto una licenza e non
    sarebbe stato coerente con la palette.

20. **Solo MP4, niente WebM.** L'H.264 di questo filmato pesa 398 kB contro gli 800 kB
    del VP9 a qualità confrontabile — su contenuto vettoriale piatto x264 è più
    efficiente — ed è supportato da ogni browser in uso. Un secondo formato avrebbe
    aggiunto peso al repository senza servire a nessuno.

21. **Fermo immagine in WebP con `srcset`, JPEG come ricaduta.** È l'elemento più grande
    della pagina e quindi quello che fissa il Largest Contentful Paint. La prima misura
    con il solo JPEG da 74 kB dava Performance 99; passando a WebP (7,6 kB a 900 px) la
    home è tornata a 100. Il video ha perso l'attributo `poster`, che avrebbe scaricato
    una seconda copia dell'immagine in formato diverso.

22. **Terzo carattere, solo per il titolo del hero.** Il vincolo iniziale era due
    caratteri al massimo; «font fighi» richiesti dal proprietario prevalgono. Archivo
    700 (14,5 kB, sottoinsieme latino) è usato **solo** dal titolo del hero, tutto in
    maiuscolo: fuori da lì il sito resta su Inter e Source Serif 4.

23. **Il formato dei modelli 3D è STL.** È quello che esportano tutti i CAD, quindi il
    proprietario può caricare i modelli veri senza conversioni. Il visualizzatore legge
    sia il binario sia l'ASCII e ricalcola sempre le normali, perché quelle scritte nei
    file sono spesso a zero. Alternativa scartata: un formato mio a vertici e spigoli,
    più comodo da disegnare ma impossibile da esportare da un CAD.

24. **Resa 3D con l'algoritmo del pittore, senza WebGL né librerie.** Le facce e gli
    spigoli finiscono in **una sola lista ordinata per profondità**: tenendoli separati
    — prima le facce, poi le linee — gli spigoli del lato nascosto si vedevano
    attraverso il pieno. Ogni triangolo viene anche contornato del proprio colore, per
    chiudere le righe di antialiasing che a occhio sembravano una rigatura sulla
    superficie. Agli spigoli vivi si aggiungono a runtime le **sagome** (dove una faccia
    in vista incontra una faccia girata via): senza di esse il filo di ferro di un
    cilindro sembra spezzato. Misurato: 60 fotogrammi al secondo su un modello da 2 304
    triangoli. Alternativa scartata: WebGL, che avrebbe dato prestazioni superiori ma
    richiesto shader e una ricaduta per i browser senza contesto 3D.

25. **L'altezza dell'intestazione la misura l'isola, non il CSS.** Il hero occupa
    `100svh` meno l'intestazione, ma quell'altezza in CSS non è conoscibile: dipende da
    quante righe occupa il menu, e fra 360 e 768 px cambia in modo non monotono (161,
    119, 141, 89 px). L'isola la misura e la scrive nella variabile CSS; scrivere sulla
    CSSOM non è interessato dalla CSP, che riguarda i fogli e gli attributi `style` nel
    markup. La ricaduta senza JavaScript è volutamente generosa, così se sbaglia il hero
    resta più corto e le due chiamate all'azione restano visibili. Verificato a 360, 480,
    640, 768 e 1280 px.

26. **Il marchio si converte, non si ridisegna.** Il PDF del cliente è vettoriale (esce
    da Inkscape, testo già in tracciati): `scripts/genera-logo.mjs` ne legge il flusso di
    contenuto e ne ricava gli SVG. Rifarlo a mano sarebbe stato più veloce ma avrebbe
    prodotto un marchio *somigliante*; così è lo stesso identico disegno, e se il cliente
    manda una versione nuova basta sostituire il PDF. Lo script si ferma se il numero di
    tracciati cambia, invece di produrre in silenzio un marchio mutilato. Il PDF originale
    resta nel repository, in `brand/`. Alternativa scartata: incollare l'SVG esportato a
    mano una volta e dimenticarsi da dove viene.

27. **Nella barra in alto va la sola scritta del marchio.** Il marchio completo ha
    proporzione 304 × 224: a 190 px di larghezza sarebbe alto 140, cioè il doppio di una
    barra di navigazione, e rimpicciolito a 60 px di altezza avrebbe la scritta alta 5 px.
    Le due alternative erano inventare un blocco orizzontale spostando l'ingranaggio
    accanto alla scritta — cioè modificare il disegno del cliente — oppure usarne una
    parte così com'è. Ho scelto la seconda: la scritta in alto, il marchio intero nel piè
    di pagina, nella favicon e nell'immagine per i social, dove lo spazio c'è.

28. **Tre blu invece di uno.** Il blu del marchio su bianco dà 3,42:1, sotto il 4,5:1
    richiesto per il testo (e 3,68:1 su antracite, sempre sotto). Tenerlo per il testo
    avrebbe rotto un requisito del progetto; cambiarlo avrebbe rotto il marchio. Il foglio
    di stile ha quindi `--marchio-blu` per la grafica e i titoli grandi, `--colore-accento`
    (`#1B6E9B`, 5,6:1) per testo e bottoni su chiaro, `--colore-accento-chiaro`
    (`#6FBBE6`, 5,95:1) per il testo su antracite. È lo stesso blu, scurito o schiarito
    quanto basta: a occhio la differenza non si nota, a leggerlo sì.

29. **Il sito resta chiaro, con l'antracite nelle fasce.** Marchio e biglietto da visita
    sono su fondo scuro, e la tentazione di fare tutto il sito scuro era forte. Ma dieci
    pagine di testo tecnico su fondo scuro si leggono peggio, e il sito ne ha parecchio.
    Compromesso: intestazione, piè di pagina, hero e due fasce interne in antracite, il
    corpo del testo su fondo chiaro. Il rapporto fra i due colori resta quello del
    biglietto da visita.

30. **Il serif editoriale è stato sostituito da Archivo per tutti i titoli.** Source Serif
    stava bene con la vecchia identità, non sta con un marchio geometrico e tecnico. I
    caratteri restano due (Inter per il testo, Archivo per i titoli): un file in meno da
    scaricare rispetto a prima, e le etichette maiuscole riprendono la spaziatura
    larghissima della scritta del logo.

31. **Dove manca un dato, non si inventa: si omette.** Via e CAP della sede non sono stati
    forniti, gli orari nemmeno. Un indirizzo plausibile ma sbagliato finirebbe nei dati
    strutturati e da lì nelle schede di Google, dove correggerlo è molto più difficile che
    non scriverlo. Il sito mostra «Castel Maggiore (BO)», il JSON-LD omette la via, e i
    campi sono segnati `DA COMPLETARE` in `src/lib/azienda.ts`.

32. **I marchi dei clienti non si scaricano da internet.** Il proprietario
    li ha chiesti, ma un logo altrui si pubblica se l'azienda lo manda o dà il consenso.
    `src/lib/clienti.ts` ha il campo `logo` facoltativo: finché è vuoto la targa mostra il
    nome composto nella tipografia del sito, con la stessa altezza delle altre, così la
    fila resta ordinata mentre i marchi arrivano uno alla volta.

33. **Le sei schede lavoro sono esempi coerenti, non commesse reali.** Le vecchie schede
    inventavano nomi di clienti e cifre di risultato: su un sito vero è pubblicità
    ingannevole. Le nuove restano nei mestieri che il cliente ha dichiarato, senza numeri
    di prestazione e senza nomi di committenti non autorizzati (il campo `cliente` dice
    che *tipo* di azienda è). Vanno sostituite quando arrivano le foto e i testi veri.

34. **L'elenco delle pagine del check responsive si ricava da `dist/`.** Era scritto a
    mano e conteneva ancora i vecchi indirizzi dei progetti: le pagine rinominate venivano
    controllate come 404, che ovviamente non hanno overflow, e il check passava verde su
    pagine che non esistevano più. Ora l'elenco si costruisce dai file prodotti: 48
    combinazioni invece di 42, e non può più invecchiare in silenzio.

35. **Un sistema grafico, non una spolverata di decorazioni.** «Più moderno» si
    poteva risolvere con qualche ombra e un gradiente. Ho preferito costruire sei
    elementi riusabili — pastiglia esagonale, trama a favo, etichetta tecnica,
    squadratura, comparsa, collegamento tecnico — definiti una volta in
    `global.css` e applicati con una classe. Costa più CSS (da 33 a 45 kB) ma
    tiene insieme le pagine e rende ovvio come si aggiunge la prossima.

36. **Le trame a favo sono file SVG generati, non `data:` URI incollati nel CSS.**
    Le tessere sono continue per costruzione (il reticolo si ripete ogni
    √3·lato × 3·lato e il viewBox taglia il resto), quindi vanno calcolate:
    `npm run trame`. Un `data:` URI sarebbe stato una riga illeggibile e non
    ricalcolabile; un file si scarica una volta e resta in cache per tutte le
    pagine.

37. **Il monospaziato è quello di sistema.** Le etichette tecniche chiedevano un
    carattere a spaziatura fissa: prenderne uno da scaricare avrebbe aggiunto un
    quarto file solo per le scritte piccole. `ui-monospace` e le sue ricadute
    danno lo stesso effetto a costo zero, e ogni sistema ci mette il suo, che è
    esattamente il tono giusto per un'etichetta da pannello.

38. **Le comparse allo scorrimento sono CSS, non JavaScript.**
    `animation-timeline: view()` fa quello che di solito si fa con un
    IntersectionObserver. Dove il browser non lo supporta il contenuto è già al
    suo posto — nessun blocco invisibile in attesa di uno script, che è il modo
    tipico in cui queste animazioni rompono le pagine. Ed è dentro
    `prefers-reduced-motion: no-preference`.

39. **Il visualizzatore 3D va anche in home.** Era il pezzo più forte del sito ed
    era sepolto in tre schede lavoro su sei: chi arrivava dalla home non sapeva
    che esistesse. Ora la sezione 03 ne mostra uno vero, preso dalla prima scheda
    che ne ha uno invece di duplicarlo, e le schede lavoro segnalano col bollino
    quali portano tavole o modelli. L'isola resta caricata solo dalle pagine che
    la usano, e il modello si scarica solo quando la sezione entra in vista.

40. **Il modello 3D sta in un viewport scuro, le tavole 2D su carta bianca.** Un
    disegno quotato è carta e va guardato come carta; un modello è un oggetto in
    uno spazio, e ogni CAD lo mostra su fondo scuro. Distinguerli aiuta a capire
    che cosa si sta guardando, e in filo di ferro le linee chiare su fondo scuro
    si leggono molto meglio del contrario. Ha richiesto di invertire il colore
    delle linee del filo di ferro e di rifare le anteprime statiche con lo stesso
    fondo, altrimenti si vedeva un lampo bianco prima che partisse l'isola.

41. **L'intestazione resta attaccata in alto.** Su un sito di dieci pagine il
    menu deve essere sempre raggiungibile; senza JavaScript basta
    `position: sticky`. Serviva anche `scroll-padding-top`, altrimenti saltando a
    un'ancora il titolo finisce dietro la barra.

42. **Le sigle dei clienti si calcolano, non si scrivono.** La placca esagonale
    mostra due lettere finché non arriva il marchio vero: si prende il nome
    commerciale (quello prima di «di», che introduce il titolare e non l'azienda),
    si scartano le forme societarie e si tiene la sigla se il nome ne è già una.
    Scriverle a mano avrebbe voluto dire ricordarsi di farlo a ogni cliente nuovo.

43. **Le animazioni allo scorrimento restano in CSS anche quando diventano
    tante.** Titoli parola per parola, hero che si dissolve, comparse dei
    blocchi: con `animation-timeline: view()` sono tutte dichiarative, non
    costano JavaScript e si spengono da sole con `prefers-reduced-motion`. Il
    prezzo è che la sequenza fra le parole non si fa con un ritardo — le
    animazioni legate allo scorrimento non ne hanno uno — ma sfasando
    l'intervallo di ogni parola, e siccome una CSP senza 'unsafe-inline' vieta
    gli attributi `style`, le regole per indice sono scritte a mano fino a
    dodici parole. Alternativa scartata: un IntersectionObserver, cioè una
    quarta isola di JavaScript per un effetto decorativo.

44. **`animation-timeline` non va mai accanto alla scorciatoia `animation`.**
    Il minificatore le fonde in `animation: linear both nome view()`, che
    nessun browser accetta: la dichiarazione sparisce e resta solo lo stato di
    partenza, cioè un titolo quasi invisibile. Il difetto non si vede nel
    sorgente, solo nel CSS costruito: è stato trovato leggendo `dist/` e poi
    interrogando il browser (`getComputedStyle`, `getAnimations()`).

45. **Gli intervalli delle animazioni si chiudono dentro `entry`.** Con
    `cover 20%` l'ultima sezione della pagina non arriva mai in fondo
    all'intervallo — non c'è abbastanza scorrimento sotto — e resta per sempre
    a metà. Vale per tutte le animazioni legate allo scorrimento e non c'è modo
    di accorgersene se non scorrendo la pagina fino in fondo e misurando
    l'opacità.

46. **Il taglio voluto si dichiara nel markup.** L'effetto del testo che scorre
    nei menu tiene la copia nascosta sotto il bordo di un contenitore che
    taglia, e il check del responsive lo segnalava — giustamente — come testo
    tagliato. Invece di allentare il controllo, il markup porta
    `data-taglio-voluto`: il check continua a trovare tutti gli altri casi, e
    l'eccezione è scritta dove la si può vedere.

47. **Un fondo solo, dall'inizio alla fine del sito.** Le fasce non si alternano
    più fra chiaro e scuro: `.sezione--alt` e `.sezione--scura` sono state tolte
    dal CSS e dal markup, e con loro una trentina di regole che servivano solo a
    rimettere a posto i colori del testo dentro le fasce scure. A separare le
    sezioni restano lo spazio e un filetto di luce da un pixel. Il fondo della
    pagina è `background-attachment: fixed`, quindi la sfumatura non scorre: da
    qualunque punto della pagina si guardi, è la stessa lastra. Alternativa
    scartata: tenere le classi e dare loro lo stesso colore — avrebbe lasciato in
    piedi il meccanismo dell'alternanza, pronto a tornare al primo che riusa la
    classe.

48. **La palette è metallica, non semplicemente scura.** Sei grigi freddi tirati
    verso il blu (`--metallo-0` … `--metallo-5`), un filo di luce sul bordo alto
    dei pannelli (`--filo-luce`) e una sfumatura di riflesso (`--lucido`). Su
    fondo scuro l'ombra nera non si vede: quello che stacca una lastra dal fondo
    è la riga di luce sopra, non l'ombra sotto. Il bottone pieno è blu marchio
    con la scritta quasi nera — 5,6:1 contro i 3,4:1 che darebbe la scritta
    bianca — ed è anche più vicino a una targhetta di macchina.

49. **Tre caratteri invece di due, e il conto è stato pagato in chiaro.** Space
    Grotesk per i titoli e JetBrains Mono per etichette e numeri sono quello che
    rende «tecnologico» il sito: sono due caratteri da schermo, disegnati per
    l'interfaccia e per il codice. Costano 44 kB in più di Archivo da solo, e il
    prezzo si vede: Lighthouse Performance passa da 100 a 99, con l'LCP simulato
    da 1,66 a 1,81 s. Misurato costruendo il commit precedente in un worktree a
    parte e mettendo i due risultati uno accanto all'altro. Il punto si
    riprenderebbe togliendo un carattere, cioè togliendo la cosa che era stata
    chiesta: la scelta è stata di tenerlo e dichiararlo. Il monospaziato è un
    file statico a un peso solo (21,8 kB invece dei 31,4 kB della versione
    variabile): i pesi che non si usano non si scaricano.

50. **L'intestazione sta dentro il hero, e il suo fondo compare scorrendo.**
    `position: fixed` e sfondo trasparente: il video comincia dal bordo della
    finestra e la barra ci galleggia sopra. Il fondo velato arriva da
    un'animazione legata allo scorrimento (`animation-timeline: scroll()`),
    quindi senza un ascoltatore di eventi e senza JavaScript. Dove le linee del
    tempo non ci sono, e dove il sistema chiede meno animazioni, la barra è
    velata sempre: meglio un fondo di troppo che un menu illeggibile sopra una
    parte chiara del filmato.

51. **Nel hero restano il titolo e la didascalia.** Via l'occhiello, le due
    chiamate all'azione e la riga di dati. Le chiamate all'azione non sono
    sparite: stanno nel richiamo in fondo alla home, dove chi ha letto la pagina
    le trova al momento giusto. È rimasto un solo segno in più, il filo verticale
    in basso a destra che dice che si scorre: non ha parole, l'etichetta c'è ma
    la sentono solo i lettori di schermo. Alternativa scartata: toglierlo del
    tutto — su una schermata alta quanto la finestra, senza nessun indizio,
    qualcuno non scorre.

52. **Il video del hero è astratto.** Al posto della flangia che ruotava, un favo
    che respira dentro tre aloni di luce blu che si spostano lentamente. La
    ragione è pratica prima che estetica: il CSS sfoca il filmato di 14 px per
    tenerlo dietro al titolo, e un soggetto riconoscibile, sfocato, diventa una
    macchia che distrae. Le forme sono grandi e lente perché dopo la sfocatura
    resti qualcosa da vedere. Ogni movimento è funzione di sin/cos di 2π·t: il
    ciclo si chiude senza stacco.

53. **Il passaggio da una pagina all'altra è dichiarato in CSS.**
    `@view-transition { navigation: auto }` più due `@keyframes`: la pagina
    vecchia arretra e sfuma, la nuova sale da sotto dietro un taglio netto, come
    una tavola che esce dal plotter. L'intestazione porta
    `view-transition-name: intestazione` e resta ferma mentre tutto il resto si
    muove. Alternativa scartata: il router di Astro (`<ClientRouter />`), che fa
    la stessa cosa ma con un'isola di JavaScript su tutte le pagine. Dove il
    browser non conosce la regola, i collegamenti funzionano come sempre.

54. **Il menu del percorso Lavori si accende senza JavaScript.** Ogni tappa
    dichiara una linea del tempo con `view-timeline-name`; `timeline-scope`
    sull'antenato comune la rende visibile al menu, che sta in un altro ramo del
    documento; la voce corrispondente porta un'animazione con
    `animation-fill-mode: none` e due fotogrammi identici fra loro. Fuori
    dall'intervallo l'animazione non si applica affatto, dentro sì: è un
    interruttore, non una dissolvenza. La barra di avanzamento è la stessa idea
    applicata alla colonna intera.

    **L'intervallo è la parte che ha richiesto due tentativi.** Il primo usava
    `contain`, cioè «la tappa si vede tutta intera»: sembrava giusto e non lo
    era. Con tappe di altezze diverse, due corte vicine risultano attive
    insieme, e una più alta della finestra non lo è mai — misurando la pagina
    a sette altezze di scorrimento, dalla metà in giù non si accendeva più
    niente. Il secondo tentativo definisce una **riga di lettura** a 35 %
    dall'alto della finestra: una tappa è attiva finché quella riga le cade
    dentro. Si scrive `animation-range: cover 65vh calc(100% - 35vh + 5rem)` —
    il bordo alto che tocca la riga, il bordo basso che la tocca, più lo spazio
    fra una tappa e l'altra perché il menu non resti spento nel mezzo. Così gli
    intervalli si susseguono senza sovrapporsi e senza buchi, qualunque sia
    l'altezza delle tappe. Verificato di nuovo alle stesse sette altezze: una
    voce accesa per volta, sempre quella giusta.

    Ricaduta dove le linee del tempo non ci sono:
    `:has()` guarda quale tappa è il bersaglio dell'ancora e accende la voce
    nella stessa posizione — il menu torna a essere un indice, che è il minimo
    che deve fare. Alternativa scartata: un IntersectionObserver, cioè una quarta
    isola per un effetto di navigazione.

55. **Il secondo tema è un foglio di stile in `public/`, scelto da una variabile
    d'ambiente.** `PUBLIC_TEMA=2` mette `data-tema="2"` su `<html>` e aggiunge un
    `<link>` a `/temi/tema-2.css`; tutte le sue regole sono più specifiche di
    quelle di base, quindi vincono qualunque sia l'ordine di arrivo dei due
    fogli. Sta fuori dal pacchetto e non dentro `src/`, così il tema di serie non
    paga un byte per un vestito che non indossa. Un terzo tema è un file in più e
    una riga in `src/lib/tema.ts`: nessun componente da duplicare, nessun ramo di
    codice nelle pagine. Alternative scartate: un interruttore nel browser (uno
    stato in più da gestire, e due temi caricati sempre), e due cartelle di
    componenti (la copia si sarebbe scollata dall'originale al primo cambio di
    contenuto).

56. **Lo spazio sopra il hero è una variabile diversa dall'altezza misurata.**
    L'isola del hero misura l'intestazione vera e la scrive in
    `--altezza-intestazione`; se il hero usasse quel valore per il proprio
    spazio, la correzione a pagina pronta sposterebbe il titolo — uno scarto di
    layout piccolo ma misurato (CLS 0,003). Il hero usa `--spazio-eroe`,
    dichiarata solo in CSS: il valore misurato serve ad altro (lo scorrimento
    alle ancore) e non muove niente.

57. **Il corpo del visualizzatore è un componente a sé.** Serve in due cornici
    diverse: dentro la sua sezione, con la testata, e dentro il percorso della
    pagina Lavori, dove il titolo lo mette il percorso. Invece di un parametro
    che accende e spegne mezzo template, il corpo sta in
    `VisualizzatoreCorpo.astro` e la sezione lo incorpora. Di conseguenza l'isola
    dichiarata in `check-js.mjs` ha cambiato nome: il nome è quello del file che
    porta lo `<script>`, e va tenuto vero.

58. **Di un lavoro sono obbligatori solo il titolo e l'abstract.** Tutto il
    resto è facoltativo e **quello che manca non compare**, invece di comparire
    vuoto: niente «Cliente: —», niente riquadri con un trattino dentro. È la
    regola che permette di pubblicare un lavoro appena si sa qualcosa e di
    completarlo dopo, invece di tenerlo nel cassetto finché non è perfetto.
    Due eccezioni, perché sono coppie che non hanno senso a metà e la build le
    controlla: un'immagine senza il suo testo alternativo (difetto di
    accessibilità) e un modello 3D senza anteprima (buco senza JavaScript).

59. **I committenti sono un'anagrafica, non un campo di testo.** Prima il nome
    del cliente era una stringa libera dentro ogni file, e l'elenco delle
    referenze era un secondo file scritto a mano: due posti dove scrivere la
    stessa azienda, e nessuno che impedisse «Revortex srl» in uno e «Revortex
    S.r.l.» nell'altro. Adesso `src/lib/committenti.ts` è l'unica anagrafica,
    i lavori la referenziano per id, e **la build si ferma se l'id non
    esiste**. L'interruttore `visibile` separa «abbiamo lavorato per loro» da
    «possiamo dirlo»: un committente non visibile compare nella scheda del suo
    lavoro ma non fra le referenze. Alternativa scartata: tenere le due liste
    separate e raccomandare attenzione — le raccomandazioni non passano le
    verifiche.

60. **La pagina del lavoro non si apre più con l'immagine.** Quello che dice di
    che lavoro si tratta è il testo: titolo, abstract, punti chiave. La
    copertina arriva dopo, prima del tag e dei dati. Un'immagine in cima spinge
    sotto la piega proprio le tre righe che servono a capire se vale la pena
    leggere.

61. **Una quarta isola, e solo per quello che senza calcolo non si fa.** Filtro
    per committente, ordinamento e impaginazione richiedono di contare e
    riordinare: in CSS puro si sarebbero potuti fare solo duplicando l'elenco
    per ogni ordinamento possibile, e l'impaginazione non si sarebbe potuta
    ricalcolare a filtro attivo. L'isola pesa 2,2 kB e sta solo su
    `/progetti`. **Il filtro per tag resta in CSS** e continua a funzionare
    senza JavaScript; i due comandi che senza JavaScript non funzionerebbero
    **non compaiono affatto**, invece di comparire inerti. Un bottone che non
    fa niente è peggio di un bottone che non c'è.

62. **`[hidden]` deve vincere su `display`.** Difetto trovato guardando la
    pagina, non il sorgente: il contatore dei filtri mostrava «0» e
    l'impaginazione restava visibile con una pagina sola, perché `display:
    grid` e `display: flex` dichiarati dopo battono l'attributo `hidden`. La
    riga `[hidden] { display: none !important }` nel reset lo risolve una volta
    per tutte. Vale la pena saperlo: è un difetto che non si vede mai leggendo
    il codice.

63. **I riquadri dei servizi e il pannello dei filtri sono `<details>`.**
    Apertura, chiusura, stato e tastiera li gestisce il browser; l'attributo
    `name` sui servizi li rende un gruppo, quindi ne resta aperto uno per
    volta. E un servizio raggiunto da `/servizi#progettazione` si apre da solo,
    perché il browser apre il `<details>` che è bersaglio dell'ancora.
    Alternativa scartata: un accordion scritto a mano, che sarebbe stato
    JavaScript per rifare peggio una cosa che il browser fa già.

64. **Una sola email e una sola password per l'area riservata, tenute fuori
    dal repository.** Il proprietario ha scelto la via più semplice, dopo
    aver visto le quattro possibili: niente servizio di identità, niente
    account multipli, niente inviti. La ragione che ha dato è giusta e va
    scritta: **dentro l'admin non ci sono dati di nessuno**, quindi non c'è
    niente da cui proteggere qualcuno.

    Resta però una conseguenza che non è di riservatezza ma di integrità:
    chi entra non legge, **scrive sul sito**. Il danno possibile non è una
    fuga di dati, è che qualcuno cambi le pagine del cliente. Si neutralizza
    a costo zero, e per questo lo facciamo: **la password non sta nel
    codice**, che è pubblico, ma nelle variabili d'ambiente del sito, e il
    confronto avviene sul server, mai nel browser. Semplicità identica,
    rischio tolto.

    Alternative scartate, con la ragione: un servizio di identità dedicato
    (un fornitore in più per due persone), scriverci un sistema di account
    completo (due o tre giornate e la responsabilità per anni), e
    Cloudflare Access (tecnicamente la più solida — la pagina non viene
    nemmeno servita a chi non è in elenco — ma sposta l'invito fuori dal
    pannello e richiede una configurazione che il proprietario non vuole).
    Se un domani servisse distinguere le persone, l'ultima è quella a cui
    tornare.

65. **Il sito passa da Netlify a Cloudflare Pages.** Netlify conta ogni
    pubblicazione a crediti — 15 a deploy, una ventina al mese — e il tetto
    arrivava addosso ogni mese. Cloudflare conta 500 build al mese: il
    problema sparisce invece di essere amministrato. Scartate: restare su
    Netlify pagando (un canone per un sito che non ne ha bisogno) e passare a
    GitHub Pages (niente funzioni, quindi niente modulo contatti e niente
    accesso).

66. **Una pagina, un file (`build.format: 'file'`).** Trovato provando il
    sito sul simulatore di Cloudflare, non leggendo la documentazione: con le
    pagine scritte come cartelle, Cloudflare **aggiunge** la barra finale
    mentre Netlify la toglieva. Ogni pagina avrebbe risposto con un rimando a
    un indirizzo diverso da quello che dichiara come ufficiale.

    Il contraccolpo è che `Astro.url.pathname` porta il `.html`, e questo
    rompeva in silenzio tre cose: il canonical, la voce attiva del menù e il
    filtro dei committenti in home. Per questo esiste
    `src/lib/percorso-pubblico.ts`: un posto solo dove la differenza viene
    riconciliata. L'alternativa — tenere le cartelle e togliere la barra con
    una regola di reindirizzamento — è stata scartata perché la stessa regola
    aveva già mandato il sito in errore su Netlify con un ciclo infinito, e
    qui non si potrebbe provarla prima di pubblicare.

67. **L'accesso è un biglietto firmato, non un elenco di sessioni.** Il sito
    non ha un archivio e le funzioni nascono e muoiono a ogni richiesta, su
    macchine diverse: un elenco in memoria sarebbe vuoto una volta su due. Il
    server firma una scadenza con `ADMIN_SESSION_SECRET` e la mette in un
    cookie HttpOnly, Secure, SameSite=Strict, per 30 giorni.

    Il prezzo, scritto anche nel README perché non si scopra nel momento
    sbagliato: non si può buttare fuori una singola sessione prima della
    scadenza. Per invalidarle tutte — l'unico caso che conta, un computer
    perso — si cambia il segreto. Scartato un archivio esterno (su Cloudflare
    si chiama KV): un pezzo in più da mantenere per una funzione che serve
    una volta ogni mai.

68. **Si protegge la scrittura, non la pagina.** Scelta del proprietario fra
    le due possibili. Chi conosce l'indirizzo `/admin/progetti` può scaricarne
    il sorgente senza essere entrato; non può salvare niente.

    Questo ha però fatto emergere un problema vero, trovato da un controllo
    che Giorgio aveva scritto e che era rimasto indietro: nella pagina
    pubblicata finiva l'anagrafica **intera**, committenti marcati
    `visibile: false` compresi. Oggi erano nomi di comodo e non è trapelato
    niente, ma il giorno in cui fossero clienti veri non ancora annunciati
    sarebbe stato un errore serio e silenzioso. Ora nella build pubblicata
    entra solo ciò che è già pubblico, e `scripts/check-admin.mjs` fallisce
    se una bozza o un nascosto riappaiono.

69. **Contro i tentativi a raffica: mezzo secondo su ogni accesso, più un
    blocco dopo cinque errori.** Il ritardo è la difesa vera, perché vale
    sempre; si applica anche agli accessi riusciti, altrimenti dal tempo di
    risposta si capirebbe quando si è indovinato. Il blocco è un dosso, non
    un muro: il conteggio vive nella memoria di una singola copia della
    funzione e Cloudflare ne tiene molte. È scritto nel codice e nel README
    invece di essere lasciato credere più robusto di quanto sia.

70. **Due controlli del progetto sono stati rimessi in piedi, non aggirati.**
    `check:html` girava con uno strumento che il progetto non dichiarava fra
    le dipendenze (ora c'è), e `check:admin` pretendeva Microsoft Edge, quindi
    non partiva in nessun ambiente automatico: ora usa il Chromium di sistema
    con lo stesso criterio già adottato da `check:responsive`. Un controllo
    che non parte è peggio di un controllo che manca, perché sembra esserci.

71. **Corretta un'affermazione sbagliata sul cambio password.** Avevo scritto,
    qui e nel README, che cambiare `ADMIN_PASSWORD` nelle impostazioni del
    sito ha effetto immediato. Leggendo la documentazione di Cloudflare per
    preparare la guida al trasloco è saltato fuori il contrario: *«Changes
    take effect on the next deployment»*. Le variabili sono legate alla
    versione pubblicata, non lette a ogni richiesta. Finché non si
    ripubblica, entra ancora la password vecchia.

    Non è un dettaglio: è esattamente il momento in cui uno crede di aver
    chiuso la porta e non l'ha chiusa. Corretto in README, .env.example e nel
    commento di `functions/_lib/credenziali.ts`. Il codice non cambia —
    sbagliata era solo la spiegazione.

---

## Versioni installate

| Componente | Versione |
|---|---|
| Node.js | v22.22.2 (LTS attiva, dichiarata in `engines`: `>=22.12.0`) |
| npm | 10.9.7 |
| astro | 7.2.9 |
| @astrojs/sitemap | 3.7.3 |
| @astrojs/check | 0.9.10 |
| typescript | 6.0.3 |

Dipendenze di runtime aggiuntive: **nessuna**. Il progetto ha quattro pacchetti diretti,
tutti ufficiali Astro o TypeScript. `sharp` è usato solo dallo script una tantum delle
immagini social e arriva già come dipendenza di Astro.

| Dipendenza di sviluppo | Versione | Perché |
|---|---|---|
| playwright | 1.62.1 | Solo per il check 14 (overflow e screenshot a 360/768/1280 px). Non finisce in `dist/`. |

Caratteri: Inter 400/600 (testo), **Space Grotesk 300–700 variabile** (titoli e hero) e
**JetBrains Mono 500** (etichette tecniche, numeri, menu), sottoinsieme latino, licenza
SIL Open Font License 1.1. Archivo è stato rimosso con il terzo giro sul design. Quattro
file, 92 kB in tutto.

`sharp` serve agli script delle immagini e della grana, e arriva già come
dipendenza di Astro. `ffmpeg` serve solo a `npm run video` e non è dipendenza del progetto: il video è
committato già codificato.

Strumenti di verifica eseguiti con `npx`, non installati nel progetto:
lighthouse 13.4.1, html-validate, linkinator.

Font (copiati come file, non come dipendenze): Inter 400/600, Space Grotesk variabile e
JetBrains Mono 500, sottoinsieme latino, licenza SIL Open Font License 1.1. Le licenze
stanno accanto ai file, in `public/fonts/`.

---

## Problemi aperti

Nessun check della Definizione di Fatto resta rosso. Restano cose che dipendono dal
proprietario e dal cliente, e non possono essere chiuse da qui:

1. **Mancano quattro cose del cliente**, elencate nel README in «Cosa sostituire prima di
   andare online → la lista corta»: via e CAP della sede, le foto dei lavori, i testi veri
   delle commesse, i marchi dei clienti. Nel frattempo il sito omette i dati mancanti
   invece di inventarli, e le sei schede lavoro sono esempi coerenti con i mestieri
   dichiarati, non commesse realmente svolte: vanno confermate o sostituite prima di
   togliere il blocco dell'indicizzazione.
2. **Privacy policy e cookie policy vanno rilette da chi tratta i dati.** Il testo è
   coerente con quello che il modulo raccoglie davvero, ma è una base, non un parere
   legale: in particolare vanno indicati per nome i fornitori nominati responsabili del
   trattamento.
3. **`netlify.toml` non è coperto da nessuna verifica automatica.** Le quindici
   verifiche girano contro `astro preview`, che non legge quel file: redirect e
   intestazioni non vengono mai eseguiti in locale. È il buco da cui è passato il ciclo
   di reindirizzamenti del 30 agosto. Ogni modifica a `netlify.toml` va provata su un
   deploy reale, controllando almeno la home, una pagina interna e `/robots.txt`.
4. **L'area riservata `/admin` è chiesta ma non decisa.** Il proprietario ha
   chiesto: accesso con credenziali su `/admin`, riordino dei lavori
   trascinandoli, creazione di lavori e committenti da interfaccia, analytics
   e l'elenco di chi ha lasciato i contatti. Il modello dei dati è già pronto
   per riceverla — l'anagrafica dei committenti, i campi facoltativi, il campo
   `ordine` come rilevanza sono esattamente ciò che un pannello andrebbe a
   scrivere — ma **l'area in sé richiede una scelta di architettura** che non
   va presa per conto del proprietario: un CMS su Git (gratuito, resta tutto
   statico, non dà analytics né i contatti ricevuti), un CMS ospitato (canone
   mensile), o un'applicazione con database e autenticazione (un progetto
   diverso). Le tre strade, con costi e conseguenze, sono state messe per
   iscritto al proprietario; finché non sceglie, il sito resta statico e i
   contenuti si modificano dai file.

5. **Il modulo contatti non è mai stato provato contro i servizi veri**, perché le chiavi
   non esistono ancora. La logica è coperta da 14 test con mailer e verifica antispam
   mockati; il primo invio reale va provato subito dopo il deploy, controllando che
   arrivino entrambe le email e che la copia al visitatore non finisca nella posta
   indesiderata.

## Diario — 12 dicembre 2026: il sito va online su Cloudflare Pages

Il primo tentativo di pubblicazione ha creato per sbaglio un **Worker**, non un
progetto **Pages**. Non è stato un errore del proprietario: il pannello di
Cloudflare mette in cima un banner che spinge verso i Worker, e la voce «Pages»
è stata tolta dal menù «Create application». La costruzione è fallita e il sito
non è mai stato raggiungibile (nessun indirizzo attivo, zero invocazioni).

La causa è concreta, non burocratica: `wrangler.toml` contiene
`pages_build_output_dir = "dist"`, una riga che esiste solo nel mondo Pages, e
soprattutto la cartella `functions/` — dove stanno il modulo contatti e tutto
l'accesso amministrativo — **è una convenzione Pages che i Worker non leggono**.
Su un Worker il sito si sarebbe visto, ma il pulsante «entra» non avrebbe fatto
nulla.

**Decisione: restare su Pages**, invece di riscrivere le undici funzioni per il
formato Worker. Motivo: il codice era già scritto e verificato contro il runtime
Pages (24/24 risorse, 41/41 test, simulatore `wrangler pages dev`), e la
documentazione di Cloudflare conferma che Pages non è deprecato — il banner
riguarda le *nuove* applicazioni, non la fine del prodotto. L'alternativa
scartata (conversione a Worker con assets statici e un router scritto a mano)
costava circa un'ora di lavoro più il rifacimento di tutte le verifiche, per
arrivare allo stesso risultato.

Il progetto Pages si è dovuto creare da un **indirizzo diretto**
(`/pages/new/provider/github`), perché dal menù del pannello non è più
raggiungibile. La procedura guidata, una volta aperta, funziona ancora
normalmente. Vale la pena annotarlo: se un domani il sito va rifatto, il
pulsante non si troverà.

Il nome del progetto è **`projectune`**, scelto per corrispondere al `name` già
presente in `wrangler.toml` e per dare un indirizzo presentabile
(`projectune.pages.dev`) invece del nome storico del repository.

Verifiche eseguite sul sito pubblicato, non in locale: otto pagine a 200 senza
redirect; `/progetti/` e `/servizi/` reindirizzano correttamente alla forma
senza barra finale; 404 personalizzata servita; nessun canonical contiene
`.html`; tutte le intestazioni di sicurezza presenti, compreso
`X-Robots-Tag: noindex, nofollow` che tiene il sito fuori da Google; cache di un
anno sui file statici; `check-pages.mjs` 24/24.

Sull'accesso amministrativo, con le variabili d'ambiente ancora **non**
impostate: la sessione senza cookie dà 401, l'origine estranea dà 403, il cambio
credenziali dà 403, e il login risponde **503 dicendo quale variabile manca**.
Cioè il sistema **si chiude**, non si apre, quando è configurato a metà. Era il
comportamento voluto ed è ora verificato sul sito vero.

Corretti due commenti rimasti indietro in `src/pages/robots.txt.ts`, che
rimandavano ancora a `netlify.toml` per la riga che blocca l'indicizzazione:
quella riga oggi sta in `public/_headers`.
