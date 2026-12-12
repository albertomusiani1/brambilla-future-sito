# PROJECTUNE — sito vetrina

Sito statico in **Astro** per PROJECTUNE di Matteuzzi Davide, progettazione
meccanica, montaggi e revisioni a Castel Maggiore (BO). Italiano, sobrio, senza
framework CSS e con il JavaScript confinato in quattro isole dichiarate.

- **Palette e marchio del cliente**: antracite `#303435` e blu `#3093C9`, i due
  colori del logo, con i file SVG ricavati dal PDF originale (`npm run logo`).
- **CSS puro** con custom properties: chi conosce HTML e CSS può mettere mano ai
  file senza imparare nulla di nuovo.
- **Sezione Lavori che cresce da sola**: si aggiunge un file Markdown, il sito
  fa il resto.
- **Video a schermo intero** in home, con titolo e due chiamate all'azione.
- **Visualizzatore di disegni**: le tavole 2D si ingrandiscono e si trascinano,
  i modelli 3D in STL si ruotano col mouse, col dito o inclinando il telefono.
- **Modulo contatti funzionante** anche senza JavaScript, con doppia email
  (conferma al visitatore, notifica al titolare).

**Quanto JavaScript.** Tre isole, 14,6 kB in tutto, ognuna solo sulle pagine
che la usano: il video del hero (solo `/`), il modulo contatti (solo
`/contatti`), il visualizzatore (solo le pagine progetto che hanno disegni).
Tutto il resto del sito — menu, filtro dei progetti, effetti al passaggio del
mouse — è HTML e CSS. `npm run check:js` lo verifica e fallisce se entra uno
script non dichiarato.

> **Non sai da dove cominciare?** Questo file è il manuale operativo: dice *come*
> fare le cose. Se prima vuoi capire *perché* sono fatte così — cos'è un sito
> statico, cosa fanno HTML, CSS e JavaScript, cosa succede fra il tuo computer e
> il browser di un visitatore — parti da [`GUIDA.md`](./GUIDA.md), scritto per
> chi non fa il mestiere.

---

## Indice

1. [Requisiti e avvio](#requisiti-e-avvio)
2. [Comandi disponibili](#comandi-disponibili)
3. [Struttura delle cartelle](#struttura-delle-cartelle)
4. [Come aggiungere un progetto](#come-aggiungere-un-progetto)
5. [Cosa sostituire prima di andare online](#cosa-sostituire-prima-di-andare-online)
6. [Variabili d'ambiente](#variabili-dambiente)
7. [Il marchio](#il-marchio)
8. [Il sistema grafico](#il-sistema-grafico)
9. [I due temi](#i-due-temi)
10. [La pagina Lavori: filtri, ordine, pagine](#la-pagina-lavori-filtri-ordine-pagine)
11. [La pagina Servizi](#la-pagina-servizi)
12. [Il percorso nella pagina Lavori](#il-percorso-nella-pagina-lavori)
13. [I committenti: un'anagrafica sola](#i-committenti-unanagrafica-sola)
14. [Come funziona il modulo contatti](#come-funziona-il-modulo-contatti)
15. [Come cambiare fornitore di posta](#come-cambiare-fornitore-di-posta)
16. [Come aggiungere l'inglese](#come-aggiungere-linglese)
17. [Deploy su Cloudflare Pages](#deploy-su-cloudflare-pages)
17b. [L'accesso all'area riservata](#laccesso-allarea-riservata)
18. [Verifiche](#verifiche)

---

## Requisiti e avvio

Serve **Node.js 22.12 o superiore** (la versione è dichiarata in `package.json`
sotto `engines`).

```bash
npm install       # installa le dipendenze
npm run dev       # sito in sviluppo su http://localhost:4321
```

Per il modulo contatti in locale copiare `.env.example` in `.env` e riempirlo con
le proprie chiavi. Senza `.env` il sito si costruisce e si naviga lo stesso: solo
l'invio del modulo non funziona.

---

## Comandi disponibili

| Comando | Che cosa fa |
|---|---|
| `npm run dev` | Server di sviluppo con ricarica automatica |
| `npm run build` | Costruisce il sito in `dist/` (tema 1) |
| `npm run build:tema2` | Costruisce il sito con il **tema 2**, il foglio da disegno |
| `npm run dev:tema2` | Server di sviluppo con il tema 2 |
| `npm run preview` | Serve `dist/` come lo farebbe il server di produzione |
| `npm run check` | Controllo TypeScript di pagine, componenti e funzioni |
| `npm test` | Test del modulo contatti (non serve nessuna chiave) |
| `npm run check:pages` | Tutte le URL della sitemap rispondono 200 e la 404 è quella del sito |
| `npm run check:i18n` | Nessuna stringa di interfaccia scritta a mano nei componenti |
| `npm run check:js` | Nessuno script fuori dalle quattro isole dichiarate |
| `npm run check:responsive` | Screenshot a 360, 768 e 1280 px e controllo overflow |
| `npm run check:html` | Validazione HTML di `dist/` |
| `npm run check:links` | Nessun collegamento interno rotto |
| `npm run logo` | Ricava gli SVG del marchio e la favicon dal PDF in `brand/` |
| `npm run immagini:social` | Rigenera `og-default.png` e `apple-touch-icon.png` |
| `npm run immagini:progetti` | Rigenera le sei illustrazioni delle schede lavoro |
| `npm run trame` | Rigenera le tessere a favo e la grana |
| `npm run disegni` | Rigenera i disegni e i modelli di esempio |
| `npm run video` | Rigenera il video del hero e i fermi immagine (serve ffmpeg) |

`check:pages`, `check:responsive` e `check:links` vogliono `npm run build` già
fatto; i primi due vogliono anche `npm run preview` in esecuzione in un altro
terminale.

---

## Struttura delle cartelle

```
├── astro.config.mjs          Configurazione: dominio, i18n, sitemap
├── brand/                    Il marchio originale del cliente (PDF vettoriale)
├── wrangler.toml             Configurazione di Cloudflare Pages
├── public/_headers           Header di sicurezza e cache
├── .env.example              Elenco delle variabili d'ambiente (valori fittizi)
├── functions/               Codice che gira sul server (Cloudflare)
│   ├── contact.ts            Riceve il modulo: validazione, antispam, invio
│   └── lib/
│       ├── mailer.ts         Interfaccia astratta di invio email
│       └── mailer-mailjet.ts Unica implementazione, sostituibile
├── public/                   File serviti così come sono
│   ├── fonts/                Caratteri self-hosted in WOFF2
│   ├── img/                  Illustrazioni SVG e fermi immagine del hero
│   ├── img/clienti/          Marchi dei clienti (quando arrivano)
│   ├── video/hero.mp4        Il filmato del hero
│   ├── disegni/              Tavole 2D dei progetti (SVG)
│   ├── modelli/              Modelli 3D (STL) e loro anteprime (PNG)
│   ├── favicon.svg  og-default.png  apple-touch-icon.png
├── scripts/                  Script di verifica e di servizio
└── src/
    ├── components/           Pezzi riutilizzabili (header, schede, modulo…)
    ├── content/progetti/     ← UN FILE .md PER PROGETTO
    ├── content.config.ts     Schema dei progetti: fa fallire la build se sbagliato
    ├── i18n/it.json          Tutte le stringhe di interfaccia
    ├── layouts/              Struttura comune delle pagine
    ├── lib/                  Dati dell'azienda, servizi, clienti, testi legali
    ├── marchio/              Gli SVG del logo, prodotti da `npm run logo`
    ├── lib/processo.ts       I quattro passi della sezione «Come lavoriamo»
    ├── pages/                Una pagina per file (robots.txt incluso, generato)
    ├── scripts/              Le quattro isole JavaScript inviate al browser
    └── styles/global.css     Palette, tipografia, spaziature, componenti
```

---

## Come aggiungere un progetto

1. Creare un file nuovo in `src/content/progetti/`.
   **Il nome del file diventa l'indirizzo della pagina**: `nuova-commessa.md`
   diventa `https://…/progetti/nuova-commessa`. Usare solo lettere minuscole,
   cifre e trattini.
2. Mettere l'immagine in `public/img/progetti/` (SVG o PNG, proporzioni 16:10,
   per esempio 800×500 px).
3. Copiare il modello qui sotto e riempirlo.
4. Salvare e ricostruire (`npm run build`). Il progetto compare da solo nella
   griglia di `/progetti`, nel filtro per categoria e — se `inEvidenza: true` —
   fra i tre progetti in home.

Non serve toccare nessun altro file.

### File di esempio, commentato riga per riga

```markdown
---
# ↓ Fra i due "---" ci sono i dati del lavoro.
# OBBLIGATORI SONO SOLO DUE: titolo e descrizioneBreve.
# Tutto il resto è facoltativo, e quello che non scrivi non compare:
# niente "Cliente: —", niente riquadri vuoti.

# OBBLIGATORIO. Titolo del lavoro: titolo della pagina e della scheda.
# Massimo 60 caratteri: oltre, la build si ferma e lo dice (limite SEO).
titolo: Collettore di scarico in acciaio inox

# OBBLIGATORIO. L'abstract: apre la pagina ed è la descrizione per Google.
# Fra 120 e 160 caratteri. Le virgolette servono se il testo contiene ":".
descrizioneBreve: "Fornitura di 12.000 collettori l'anno, con saldatura orbitale certificata e prova di tenuta su ogni pezzo prima della spedizione."

# --- da qui in giù è tutto facoltativo ---

# I punti chiave, mostrati sotto l'abstract: le cose che si devono capire
# senza leggere tutta la scheda. Frasi brevi, al massimo sei.
puntiChiave:
  - Saldatura orbitale certificata su ogni giunto
  - Prova di tenuta su tutti i pezzi prima della spedizione
  - Serie annuale da 12.000 unità

# Il committente: l'ID di una voce di src/lib/committenti.ts, NON il nome.
# Scrivendo un id che lì non esiste, la build si ferma e lo dice.
# Se il committente non c'è ancora, lo si aggiunge prima a quel file.
committente: officine-barattieri

# Il tag del lavoro. Uno solo — i tag sono esclusivi — e deve essere
# ESATTAMENTE uno di questi quattro valori:
#   Progettazione · Montaggio · Revisione · Collaudo
# Per aggiungerne uno si modifica CATEGORIE_PROGETTO in src/content.config.ts
categoria: Montaggio

# Data della commessa, sempre nel formato AAAA-MM-GG.
# Serve all'ordinamento "per data". Senza, il lavoro finisce in fondo.
data: 2026-02-10

# Immagine di copertina, con il percorso che parte da "/" (cioè da public/).
# Senza, la scheda mostra un segnaposto della stessa altezza: la griglia
# resta allineata e la pagina del lavoro semplicemente non ha l'immagine.
immagine: /img/progetti/collettore-acciaio-inox.svg

# Descrizione dell'immagine per chi non la vede.
# Obbligatoria SE c'è l'immagine, almeno 10 caratteri.
# Va descritto che cosa si vede, non ripetuto il titolo.
immagineAlt: Disegno schematico di un collettore di scarico a quattro condotti convergenti in un unico tubo di uscita.

# true = il lavoro compare fra quelli in evidenza in home (predefinito false).
inEvidenza: false

# La RILEVANZA: numeri più bassi vengono prima. È l'ordine di serie della
# pagina Lavori. Senza, il lavoro si ordina per data, dal più recente.
ordine: 7
---

## La richiesta

Da qui in giù si scrive normalmente. Le righe che iniziano con "##" diventano
titoli di sezione della pagina.

## Come l'abbiamo affrontata

Testo normale. Per un elenco puntato basta iniziare le righe con un trattino:

- primo punto
- secondo punto

## Che cosa resta al cliente

Ultima sezione.
```

### Se qualcosa è sbagliato

La build si ferma con un messaggio che dice **quale file** e **quale campo**. Per
esempio, togliendo `descrizioneBreve`:

```
[InvalidContentEntryDataError] progetti → nuova-commessa data does not match collection schema.
  descrizioneBreve: Required
  Location: src/content/progetti/nuova-commessa.md
```

Lo stesso succede scrivendo un `committente` che non esiste nell'anagrafica.
Il campo `immagineAlt` è facoltativo e non ha una lunghezza minima: quando manca,
il sito usa il titolo del progetto come testo alternativo dell'immagine.

---

## Cosa sostituire prima di andare online

Nomi, telefoni, email, partita IVA, servizi, storia e clienti sono quelli veri
forniti dal cliente. Restano da completare le cose che il cliente non ha ancora
mandato: sono poche e sono tutte elencate qui.

### 0. Le cose che mancano davvero — la lista corta

| Che cosa | Dove si mette |
|---|---|
| **Via e CAP** della sede di Castel Maggiore | `src/lib/azienda.ts`, campi `indirizzo.via` e `indirizzo.cap`, oggi vuoti e segnati `DA COMPLETARE` |
| **Foto dei lavori** (progettazione e montaggi) | `public/img/progetti/`, poi il campo `immagine` nel file `.md` del lavoro |
| **Testi veri dei lavori** | `src/content/progetti/*.md`: le sei schede di oggi sono esempi coerenti con quello che sapete fare, non commesse realmente svolte |
| **Marchi dei committenti** | `public/img/clienti/`, poi il campo `logo` in `src/lib/committenti.ts` (vedi più sotto) |
| **Dominio definitivo** | `astro.config.mjs`, costante `DOMINIO_DEFINITIVO` |
| **Chiavi di posta e antispam** | Variabili d'ambiente su Cloudflare (vedi più sotto) |

Finché la via non c'è, il sito **non la scrive**: l'indirizzo mostra solo
«Castel Maggiore (BO)» e i dati strutturati per Google omettono la via invece di
inventarla. Stessa cosa per gli orari di apertura, che non sono stati forniti e
quindi non compaiono.

### 1. Dati dell'azienda — `src/lib/azienda.ts`

È il file più importante: footer, pagina contatti, privacy policy e dati
strutturati per Google leggono tutti da qui.

| Campo | Che cosa contiene |
|---|---|
| `nome`, `nomeLegale` | Nome commerciale e ragione sociale |
| `descrizioneBreve` | Una riga su che cosa fa l'azienda |
| `fondazione` | Anno di fondazione |
| `email` | Indirizzo di posta |
| `referenti[]` | Le persone con il loro numero diretto: nome, ruolo, telefono |
| `telefono` | Con **spazi unificatori** (U+00A0), non spazi normali: il numero non deve andare a capo |
| `telefonoLink` | Lo stesso numero senza spazi, per il link «chiama» |
| `indirizzo.*` | Via, CAP, città, provincia |
| `superficieOfficina` | Metri quadri dell'officina |
| `datiSocietari` | Partita IVA |
| `dipendenti` | Numero di persone |

### 2. Dominio — un punto solo

| File | Che cosa cambiare |
|---|---|
| `astro.config.mjs` | `DOMINIO_DEFINITIVO`: da `https://www.projectune.it` (segnaposto) al dominio vero |

Il `robots.txt` e la sitemap si allineano da soli: sono generati alla build a
partire dall'indirizzo del sito, non scritti a mano. Su Cloudflare non serve
nemmeno toccare `DOMINIO_DEFINITIVO` per un deploy di prova: la configurazione
legge la variabile `SITE_URL`, da impostare una volta nelle impostazioni del
sito. (Su Netlify c'era una variabile `URL` fornita d'ufficio; Cloudflare non
la fornisce, quindi va scritta a mano.)

L'ordine di precedenza è: variabile `SITE_URL` se la imposti tu → variabile
`SITE_URL` → `DOMINIO_DEFINITIVO`.

### 3. Testi delle pagine

| File | Contenuto |
|---|---|
| `src/i18n/it.json` | Tutte le etichette, i titoli di sezione, i messaggi del modulo, i titoli e le descrizioni per Google |
| `src/lib/servizi.ts` | I quattro servizi: titolo, sommario, descrizione estesa, elenco «che cosa comprende» |
| `src/lib/committenti.ts` | L'anagrafica dei committenti: nome, marchio, e se compaiono fra le referenze |
| `src/lib/testi-legali.ts` | Privacy policy e cookie policy — **da far verificare a chi tratta i dati** |
| `src/pages/chi-siamo.astro` | Storia, credo, persone, officina (blocchi `storia`, `valori`, `persone`, `officina` in cima al file) |
| `src/pages/index.astro` | Le quattro cifre della sezione «in cifre» (blocco `numeri` in cima al file) |
| `src/content/progetti/*.md` | Le sei schede lavoro di esempio: sostituirle con commesse vere, e con le loro tavole e modelli veri nel campo `disegni` |

Ogni blocco da sostituire è marcato nel codice con il commento
`CONTENUTO — SOSTITUIRE`.

### 4. Immagini — `public/img/` e `public/`

Sono tutte SVG geometriche, nella palette del marchio.

| File | Che cos'è |
|---|---|
| `img/mappa-castel-maggiore.svg` | Mappa schematica della pagina contatti (non è una mappa vera: indica la zona, non la via) |
| `img/progetti/*.svg` | Un'immagine per lavoro, generate da `npm run immagini:progetti` |
| `video/hero.mp4` + `img/hero-poster*` | Il filmato del hero e i suoi fermi immagine (vedi la sezione dedicata) |
| `disegni/*.svg`, `modelli/*.stl` + `*.png` | Le tavole e i modelli mostrati nel visualizzatore |
| `favicon.svg` | Icona del sito |
| `og-default.png`, `apple-touch-icon.png` | Generate da `npm run immagini:social`, che le ricava dagli SVG scritti in `scripts/genera-immagini-social.mjs` |

Il `robots.txt` non è un file: lo genera `src/pages/robots.txt.ts` a ogni build,
prendendo l'indirizzo del sito dalla configurazione. Così non può mai puntare a
un dominio sbagliato.

Sostituendo un'immagine va aggiornato anche il testo alternativo: per i progetti
è il campo `immagineAlt`, per le altre la chiave corrispondente in `it.json`.

### 5. Chiavi dei servizi

Vedi la sezione seguente: vanno procurate prima del primo deploy, altrimenti il
modulo contatti risponde con un errore di configurazione.

---

## Variabili d'ambiente

L'elenco completo con valori fittizi è in `.env.example`. **Nessuna chiave sta
nel codice**: sono tutte lette da `process.env` e vanno impostate nel pannello
dell'hosting (su Cloudflare: *Settings → Variables and Secrets*).

| Variabile | A che serve | Dove si ottiene |
|---|---|---|
| `MAILER_API_KEY` | Chiave pubblica del servizio di posta | Pannello del fornitore |
| `MAILER_API_SECRET` | Chiave segreta del servizio di posta | Pannello del fornitore |
| `CONTACT_TO_EMAIL` | Dove arrivano le notifiche | Scelta dell'azienda |
| `CONTACT_FROM_EMAIL` | Mittente delle email; deve essere **verificato** presso il fornitore | Pannello del fornitore |
| `CONTACT_FROM_NAME` | Nome mostrato come mittente | Scelta dell'azienda |
| `TURNSTILE_SECRET_KEY` | Chiave segreta del servizio antispam | dash.cloudflare.com → Turnstile |
| `PUBLIC_TURNSTILE_SITE_KEY` | Chiave pubblica del widget antispam | dash.cloudflare.com → Turnstile |

I nomi `MAILER_*` sono volutamente generici, così cambiare fornitore non obbliga
a rinominare le variabili su tutti gli ambienti. L'adattatore attuale accetta
anche i nomi storici del fornitore come alternativa.

**Se una variabile obbligatoria manca**, la funzione non risponde con un errore
generico: risponde 500 e nei log scrive per nome quale variabile manca.

---

## Il marchio

Il file originale del cliente è `brand/logo-projectune.pdf`: un PDF vettoriale
uscito da Inkscape. Da lì `npm run logo` ricava tre file, **senza ridisegnare
niente a mano**:

| File | Dove si usa |
|---|---|
| `src/marchio/logo-projectune.svg` | Marchio completo: piè di pagina, immagine per i social |
| `src/marchio/logo-projectune-testo.svg` | Solo la scritta: barra in alto |
| `public/favicon.svg` | Icona del browser |

I primi due stanno in `src/` e non in `public/` perché vengono incorporati nella
pagina: così prendono il colore dal CSS (`currentColor`) e non costano una
richiesta di rete.

**Se il cliente manda un marchio aggiornato** basta sostituire il PDF e
rilanciare `npm run logo`. Lo script si ferma con un messaggio chiaro se il
disegno è cambiato di struttura, invece di produrre un file sbagliato in
silenzio.

Nella barra in alto compare la sola scritta e non il marchio completo: il
marchio è alto quanto largo, e alla larghezza di una barra di navigazione la
scritta dentro l'esagono sarebbe alta cinque pixel. Il marchio intero sta nel
piè di pagina, nella favicon e nell'immagine per i social, dove lo spazio c'è.

### I due colori

Sono quelli letti dal PDF: antracite `#303435` e blu `#3093C9`. Stanno in
`src/styles/global.css` come `--marchio-antracite` e `--marchio-blu`, e **non
vanno cambiati**.

C'è però un problema che vale la pena conoscere: il blu del marchio su fondo
bianco raggiunge un contrasto di 3,42:1, sotto il 4,5:1 che serve perché un
testo sia leggibile da tutti (ed è un requisito, non un'opinione: è lo standard
WCAG AA). Per questo il foglio di stile ha tre blu:

| Variabile | Valore | Dove si usa |
|---|---|---|
| `--marchio-blu` | `#3093C9` | Grafica, filetti, bordi, titoli grandi |
| `--colore-accento` | `#1B6E9B` | Testo e bottoni su fondo chiaro (5,6:1) |
| `--colore-accento-chiaro` | `#6FBBE6` | Testo su fondo antracite (5,95:1) |

È lo stesso blu, scurito o schiarito quanto basta. A occhio la differenza non si
nota; a leggerlo, sì.

---

## Il sistema grafico

Il sito non è «un tema»: è un pugno di elementi che tornano dappertutto, tutti
derivati dal marchio. Sono definiti una volta sola in `src/styles/global.css`,
sezione **12**, e si applicano aggiungendo una classe.

| Classe | Che cos'è | Dove si vede |
|---|---|---|
| `.esagono` | Pastiglia esagonale: qualunque riquadro diventa un esagono | Icone dei servizi, numeri del processo, monogrammi, placche dei clienti |
| `.etichetta-tecnica` | Etichetta monospaziata maiuscola con l'esagono davanti e il filetto dietro | Testate di sezione, colonne dei contatti, «che cosa comprende» |
| `.trama` / `.trama--fitta` | Favo di sfondo, sfumato con una maschera | Fasce scure, intestazione, piè di pagina, riquadro finale |
| `.squadrato` | Due angoli blu che compaiono al passaggio del mouse | Schede lavoro, schede del credo |
| `.rivela` | Comparsa dal basso mentre si scorre | Quasi tutti i blocchi |
| `.rivela-parole` | Titolo che si accende **parola per parola** mentre si scorre | Tutte le testate di sezione |
| `.scorri-testo` | Testo che scorre in su lasciando il posto alla sua copia | Voci del menu |
| `.parole-rotanti` | Una parola che cambia da sola dentro un titolo | Richiamo finale della home |
| `.collegamento-tecnico` | Collegamento a pastiglia, monospaziato | «Guarda i disegni» nelle schede lavoro |

**Il fondo è uno solo.** Le sezioni non si alternano più fra chiaro e scuro: il
colore della pagina è dichiarato una volta su `body`, con
`background-attachment: fixed` perché la sfumatura non scorra, e a separare una
sezione dall'altra ci sono lo spazio e un filetto di luce da un pixel. Se serve
togliere anche quello, `.sezione--senza-filetto`. Non esistono più
`.sezione--alt` né `.sezione--scura`: se le si ritrova in una vecchia copia,
vanno cancellate, non ripristinate.

Sopra tutto c'è la **grana** (`body::after`): un velo di rumore fisso, al 5 %
di opacità, che rompe le campiture piatte e le sfumature — quelle che sui fondi
scuri mostrano le bande di colore. È l'unica cosa che sta sopra ogni altro
elemento, ma non intercetta il puntatore.

Il componente `IntestazioneSezione.astro` mette insieme indice, etichetta,
titolo ed eventuale sommario: è quello che dà alle pagine l'aria del fascicolo
tecnico numerato. Si usa così:

```astro
<IntestazioneSezione
  indice="02"
  etichetta="Metodo"
  titolo="Come lavoriamo"
  testo="Quattro passi, sempre gli stessi."
  id="titolo-processo"
/>
```

**Le comparse allo scorrimento non usano JavaScript.** Sono fatte con
`animation-timeline: view()`, una funzione CSS recente: dove il browser non la
supporta il contenuto è semplicemente già al suo posto, senza né errori né
salti. Ed è disattivata quando il sistema chiede meno animazioni.

> **Due trappole, se ci si mette mano.**
>
> 1. **Non scrivere mai `animation-timeline` accanto alla scorciatoia
>    `animation`.** Il minificatore le fonde in
>    `animation: linear both nome view()`, che nessun browser accetta: la
>    dichiarazione viene scartata in silenzio e l'animazione non parte più,
>    lasciando il testo all'opacità di partenza. Nel foglio di stile le
>    proprietà stanno separate apposta (`animation-name`,
>    `animation-timing-function`, `animation-fill-mode`, e il timeline in una
>    regola a parte). Si controlla guardando il CSS costruito, non il sorgente.
> 2. **L'intervallo deve chiudersi dentro la fase `entry`.** Un `cover 20%`
>    sembra funzionare finché il blocco non è l'ultimo della pagina: lì non si
>    può scorrere abbastanza per arrivarci, e il blocco resta per sempre a metà
>    animazione.

**I caratteri sono tre**, tutti in `public/fonts/` e tutti con la loro licenza
accanto:

| Famiglia | Peso | Dove | Perché |
|---|---|---|---|
| Inter | 400 e 600 | Testo corrente | Si legge bene a qualunque misura |
| Space Grotesk | variabile 300–700 | Titoli, hero | Grottesca da schermo, geometrica e stretta: è il carattere che dà il tono tecnologico |
| JetBrains Mono | 500 | Etichette tecniche, numeri, voci di menu | Monospaziato da codice: fa sembrare le etichette quelle di un cartiglio |

Space Grotesk è un file variabile — un solo scaricamento copre tutti i pesi dei
titoli. JetBrains Mono è statico a un peso solo: i pesi che non si usano non si
scaricano. In tutto 92 kB, contro i 62 di prima; il conto esatto di che cosa è
costato sta nella decisione 49 di `PLAN.md`.

**Le due tessere a favo** (`public/img/trama-esagoni*.svg`) sono generate da
`npm run trame`: sono continue, cioè ripetendole non si vedono giunture, e sono
grigie perché lo stesso file deve funzionare su fondo chiaro e su fondo scuro.
L'intensità si regola dal CSS con l'opacità.

### Il modello 3D in home

La sezione 03 della home mostra il visualizzatore con un modello vero, preso
dalla prima scheda lavoro che ne ha uno: se un domani cambierà il file, cambierà
anche in home. È lo stesso componente delle pagine lavoro, con la lista di
scelta nascosta perché il disegno è uno solo.

Il modello 3D si vede in un **viewport scuro** con il reticolo blu, come in un
CAD; le tavole 2D restano su carta bianca. Sono due cose diverse e devono
sembrarlo.

---

## I due temi

Il sito ha due vestiti sullo stesso corpo. Struttura, contenuti, componenti e
verifiche sono identici: cambia solo il foglio di stile.

| Tema | Come si chiama | Com'è |
|---|---|---|
| **1** | officina | Fondo scuro metallico, blu PROJECTUNE, esagoni. È quello di serie. |
| **2** | tavola | Il sito disegnato su un foglio da disegno tecnico: carta millimetrata, inchiostro, e intorno alle sezioni le quote rosse con le misure. |

Si sceglie con una variabile d'ambiente letta **quando il sito viene
costruito** — non c'è nessun interruttore nel browser e nessuna pagina doppia:

```bash
npm run build          # tema 1
npm run build:tema2    # tema 2
npm run dev:tema2      # per guardarlo mentre si lavora
```

Su Cloudflare si ottiene lo stesso risultato aggiungendo `PUBLIC_TEMA=2` fra le
variabili d'ambiente del sito.

**Come è fatto, e perché così.** `src/lib/tema.ts` legge la variabile e
`BaseLayout.astro` mette `data-tema="1"` o `data-tema="2"` sull'elemento
`<html>`. Con il tema 2 aggiunge anche un collegamento a `/temi/tema-2.css`, che
sta in `public/` e quindi non entra nel pacchetto: il tema di serie non paga un
byte per un vestito che non indossa. Tutte le regole del tema 2 cominciano con
`[data-tema='2']` e sono perciò più specifiche di quelle di base: vincono
qualunque sia l'ordine con cui i due fogli arrivano al browser.

**Come se ne aggiunge un terzo.** Tre passi, nient'altro:

1. scrivere `public/temi/tema-3.css`, con tutte le regole dentro
   `[data-tema='3']` (conviene partire da una copia di `tema-2.css`);
2. aggiungere `'3'` all'elenco `TEMI` in `src/lib/tema.ts`;
3. copiare la riga `build:tema2` in `package.json` cambiando il numero.

Nessun componente da duplicare, nessun `if` nelle pagine. Un tema che dimentica
un componente non rompe niente: quel pezzo resta con l'aspetto del tema 1.

**Che cosa cambia il tema 2, in concreto.** Le variabili di colore (carta,
inchiostro, il rosso delle quote), i raggi degli angoli portati a zero, ombre e
riflessi spenti, il carattere dei titoli passato al monospaziato, il reticolo
millimetrato sul fondo, la squadratura lungo il bordo della finestra, le quote
intorno a ogni sezione e il piè di pagina disegnato come il cartiglio di una
tavola. **Le misure sono finte** e devono restarlo: farle vere vorrebbe dire
ricalcolarle a ogni cambio di testo. Si cambiano in fondo al file, nelle regole
`.sezione:nth-of-type(…)`.

---

## La pagina Lavori: filtri, ordine, pagine

Sopra l'elenco c'è un pulsante **Filtri** che apre un pannello. È un
`<details>`: si apre e si chiude da solo, senza JavaScript.

| Comando | Cosa fa | Funziona senza JavaScript? |
|---|---|---|
| **Tag** | Un tag per volta — sono esclusivi per costruzione, perché un lavoro ne porta uno solo | **Sì**, lo fa il CSS con `:has()` |
| **Committente** | Mostra i lavori di un committente | No: il gruppo compare solo se c'è JavaScript |
| **Ordina per** | Rilevanza (l'ordine deciso dal proprietario nel campo `ordine`) oppure data della commessa | No, come sopra |
| **Pagine** | Nove lavori per pagina, cioè tre righe da tre | No: senza JavaScript l'elenco è completo, il che va benissimo |

I due comandi che richiedono un calcolo **non compaiono** quando JavaScript
non c'è, invece di comparire e non fare niente: un bottone finto è peggio di un
bottone assente. Sotto l'elenco c'è la fascia dei committenti, e sotto ancora
il percorso delle tappe.

L'isola che se ne occupa è `src/scripts/filtro-lavori.ts`, 2,2 kB, dichiarata
in `scripts/check-js.mjs` e servita solo su `/progetti`. Non tocca la rete: i
lavori sono già tutti nel documento, lei ne mostra una parte.

**Per cambiare quanti lavori stanno in una pagina**, si modifica `PER_PAGINA`
in cima a `src/pages/progetti.astro`. Il valore arriva all'isola come attributo
`data-per-pagina`, quindi non va cambiato in due posti.

---

## La pagina Servizi

Ogni servizio è un riquadro quadrato. Cliccandolo si apre, e il servizio si
distende su tutta la riga con i suoi paragrafi e il suo elenco.

Anche qui sono `<details>`, tutti con lo stesso attributo `name`: è quello che
li rende un gruppo, e fa sì che **ne resti aperto uno per volta**. Nessun
JavaScript. Arrivando da un indirizzo con l'ancora — per esempio
`/servizi#progettazione`, che è dove portano le schede della home — il browser
apre da solo il riquadro giusto.

I contenuti restano dove erano: `src/lib/servizi.ts`.

---

## Il percorso nella pagina Lavori

Sotto l'elenco dei lavori c'è un blocco a due colonne: a sinistra un menu che
resta fermo mentre si scorre, con una barra che si riempie; a destra le tappe,
una dopo l'altra. L'ultima voce, in evidenza, è il visualizzatore dei disegni,
con dentro tutte le tavole e tutti i modelli dei lavori pubblicati.

- **I testi delle tappe** stanno in `src/lib/percorso.ts`, con la stessa forma
  dei quattro passi della home (`src/lib/processo.ts`). Ogni tappa ha una voce
  di menu, un titolo, un testo e un elenco di dettagli.
- **Le tappe sono quattro al massimo**, più i disegni. Non è un capriccio: le
  regole CSS che assegnano una linea del tempo a ogni tappa sono scritte a mano,
  una per posizione, perché una CSP senza `'unsafe-inline'` vieta gli attributi
  `style`. Aggiungendo una quinta tappa, quella in più non si accende nel menu —
  tutto il resto continua a funzionare. Per aggiungerla davvero servono due
  righe in più in `PercorsoLavori.astro`, nel blocco `@supports`.
- **Il video è un segnaposto.** Sta nella tappa che ha `video: true` in
  `percorso.ts`. Quando arriva la ripresa vera, si sostituisce il riquadro con
  un `<video>` nelle stesse proporzioni (16/9): niente si sposta, perché il
  riquadro le ha già.
- **Niente JavaScript.** Il menu è `position: sticky`; la voce accesa e la barra
  sono animazioni legate allo scorrimento, condivise fra i due rami del
  documento con `timeline-scope`. Dove il browser non le conosce, si accende la
  voce cliccata (via `:target`) e il menu funziona come un indice.

---

## I committenti: un'anagrafica sola

`src/lib/committenti.ts` è l'elenco unico delle aziende per cui abbiamo
lavorato. Serve a due cose insieme, ed è il motivo per cui è un file solo:

- ogni lavoro punta a un committente di questa lista (campo `committente` nel
  file del progetto). **Scrivendo un id che qui non esiste, la build si ferma
  e lo dice**: è il modo di non ritrovarsi «Revortex srl» e «Revortex S.r.l.»
  come se fossero due aziende diverse;
- la fascia **«Con chi abbiamo lavorato»** — in fondo alla home e sotto
  l'elenco dei Lavori — è generata da qui, e mostra **solo** i committenti con
  `visibile: true`.

### Il campo `visibile`

È la differenza fra «abbiamo lavorato per loro» e «possiamo dirlo».

```ts
// Compare fra le referenze e nei lavori che lo citano
{ id: 'revortex', nome: 'Revortex srl', visibile: true },

// Compare solo nella scheda del suo lavoro, non fra le referenze
{ id: 'costruttore-farmaceutico',
  nome: 'Costruttore di macchine automatiche, settore farmaceutico',
  visibile: false },
```

Un lavoro può anche non avere committente: in quel caso la scheda non mostra
la riga, e basta.

### Aggiungere un committente

```ts
{
  id: 'officine-barattieri',          // minuscolo, con i trattini: è la chiave
  nome: 'Officine Barattieri',        // come va scritto sul sito
  visibile: true,
},
```

L'`id` è quello che si scrive poi nei file dei lavori. Cambiarlo dopo vuol dire
cambiarlo anche lì — la build lo segnala, quindi non si sbaglia in silenzio.

### Aggiungere un marchio

Finché un'azienda non manda il proprio marchio, il sito ne compone il nome
nello stile del sito: le targhe hanno tutte la stessa altezza, quindi la fila
resta ordinata anche mentre i marchi arrivano uno alla volta.

1. mettere il file in `public/img/clienti/` — SVG, oppure PNG largo almeno
   400 px e con lo sfondo trasparente;
2. aggiungere `logo` e `logoAlt` alla voce corrispondente:

```ts
{
  id: 'az-vacuum',
  nome: 'AZ Vacuum',
  logo: '/img/clienti/az-vacuum.svg',
  logoAlt: 'Marchio AZ Vacuum',
  visibile: true,
},
```

Il campo `sito` è facoltativo e per ora non è usato: serve se un domani si vorrà
rendere i marchi cliccabili.

> **Una raccomandazione, non tecnica.** Il marchio di un'altra azienda si
> pubblica se l'azienda lo manda o dà il via libera. Una riga di email che dice
> «possiamo mettervi fra i nostri clienti sul sito?» evita discussioni dopo.

---

## Come funziona il modulo contatti

1. Il modulo fa `POST` a `/api/contatti`. Non serve nessun inoltro: su
   Cloudflare l'indirizzo di una funzione è il suo percorso, e il file è
   `functions/api/contatti.ts`. Quel file è solo un adattatore di dodici
   righe; la sostanza sta in `functions/_lib/contatti.ts`, che non sa dove
   gira ed è provato da `tests/contact.test.ts`.
2. La funzione controlla, **in quest'ordine**:
   - **honeypot** — un campo nascosto via CSS che gli umani non vedono. Se è
     pieno risponde 200 fingendo successo e butta via la richiesta;
   - **limite di frequenza per indirizzo IP** — 5 invii ogni 15 minuti;
   - **validazione dei dati** — campi obbligatori, formato dell'email, lunghezze
     massime, consenso spuntato. Il client non è mai considerato affidabile;
   - **token antispam** — verificato presso Cloudflare Turnstile.
3. Se tutto è a posto invia due email: la notifica al titolare (con
   `Reply-To` impostato sull'indirizzo del visitatore, così si risponde
   direttamente) e la conferma di riepilogo al visitatore.
4. Risponde in JSON alla pagina, che mostra lo stato senza ricaricarsi.

**Senza JavaScript** il modulo funziona lo stesso: il browser esegue una POST
normale e la funzione risponde con un redirect a `/contatti/grazie` in caso di
successo o a `/contatti/errore` in caso contrario.

> **Nota sul compromesso antispam.** Turnstile è un widget JavaScript: senza
> JavaScript il token non può esistere. Pretenderlo sempre renderebbe impossibile
> il funzionamento senza JavaScript, che è un requisito del progetto. Perciò: se
> il token c'è viene verificato e, se non è valido, la richiesta è respinta; se
> non c'è, la richiesta passa ma il limite per quell'IP scende a **1 invio ogni
> 15 minuti**. Per rendere il token obbligatorio basta togliere il controllo
> `if (dati.token !== '')` in `contact.ts`, accettando che il modulo smetta di
> funzionare senza JavaScript.

**Se l'invio della notifica fallisce**, il visitatore riceve un messaggio che lo
invita a scrivere all'indirizzo in chiaro, e il contenuto completo della
richiesta viene scritto nei log della funzione: nessun contatto sparisce in
silenzio.

---

## Come cambiare fornitore di posta

L'invio è isolato dietro un'interfaccia. `contact.ts` **non nomina nessun
fornitore**: importa solo `Mailer` e `creaMailer` da `lib/mailer.ts`.

Per passare, per esempio, a **Resend**:

**1.** Creare `functions/_lib/mailer-resend.ts` con la stessa firma:

```ts
import {
  leggiVariabileObbligatoria,
  type EsitoInvio,
  type Mailer,
  type MessaggioEmail,
} from './mailer.ts';

export function creaMailer(): Mailer {
  return {
    verificaConfigurazione() {
      // Deve lanciare nominando la variabile mancante.
      leggiVariabileObbligatoria('MAILER_API_KEY', 'RESEND_API_KEY');
      leggiVariabileObbligatoria('CONTACT_FROM_EMAIL');
      leggiVariabileObbligatoria('CONTACT_FROM_NAME');
    },

    async inviaEmail(messaggio: MessaggioEmail): Promise<EsitoInvio> {
      const chiave = leggiVariabileObbligatoria('MAILER_API_KEY', 'RESEND_API_KEY');
      const da = `${leggiVariabileObbligatoria('CONTACT_FROM_NAME')} <${leggiVariabileObbligatoria('CONTACT_FROM_EMAIL')}>`;

      try {
        const risposta = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${chiave}`,
          },
          body: JSON.stringify({
            from: da,
            to: [messaggio.to],
            subject: messaggio.subject,
            text: messaggio.text,
            html: messaggio.html,
            ...(messaggio.replyTo ? { reply_to: messaggio.replyTo } : {}),
          }),
          signal: AbortSignal.timeout(10_000),
        });

        if (!risposta.ok) {
          return {
            inviata: false,
            stato: risposta.status,
            errore: `Risposta ${risposta.status}: ${(await risposta.text()).slice(0, 300)}`,
          };
        }

        const dati = (await risposta.json()) as { id?: string };
        return { inviata: true, identificativo: dati.id };
      } catch (errore) {
        return {
          inviata: false,
          errore: errore instanceof Error ? errore.message : String(errore),
        };
      }
    },
  };
}
```

**2.** Cambiare **una riga** in `functions/_lib/mailer.ts`, quella marcata
`PUNTO DI SOSTITUZIONE DEL FORNITORE`:

```diff
- import { creaMailer as creaMailerAttivo } from './mailer-mailjet.ts';
+ import { creaMailer as creaMailerAttivo } from './mailer-resend.ts';
```

**3.** Impostare `MAILER_API_KEY` con la chiave del nuovo servizio (Resend usa
una sola chiave: `MAILER_API_SECRET` non serve più) e verificare il dominio del
mittente presso il nuovo fornitore.

**4.** `npm test` continua a passare senza modifiche: i test lavorano
sull'interfaccia, non sul fornitore.

`contact.ts` non va toccato. Se per cambiare fornitore servisse modificarlo,
l'astrazione sarebbe sbagliata.

---

## Come aggiungere l'inglese

Il sito è predisposto: `astro.config.mjs` ha già la configurazione i18n con
`defaultLocale: 'it'` e `prefixDefaultLocale: false`, quindi gli indirizzi
italiani restano `/servizi` e non diventano `/it/servizi`.

**1.** Aggiungere la lingua alla configurazione, in `astro.config.mjs`:

```diff
  i18n: {
    defaultLocale: 'it',
-   locales: ['it'],
+   locales: ['it', 'en'],
```

**2.** Copiare `src/i18n/it.json` in `src/i18n/en.json` e tradurre i valori
(**le chiavi non si toccano**).

**3.** Registrare il dizionario in `src/i18n/index.ts`:

```diff
  import it from './it.json';
+ import en from './en.json';

- export const locales = ['it'] as const;
+ export const locales = ['it', 'en'] as const;

- const dizionari: Record<Locale, Dizionario> = { it };
+ const dizionari: Record<Locale, Dizionario> = { it, en };
```

TypeScript segnala in fase di build ogni chiave mancante o di troppo nel file
inglese: `npm run check` non passa finché la traduzione non è completa.

**4.** Tradurre i contenuti, che sono già isolati in file di dati:

| Da copiare e tradurre | In |
|---|---|
| `src/lib/servizi.ts` | `src/lib/servizi.en.ts` |
| `src/lib/testi-legali.ts` | `src/lib/testi-legali.en.ts` |
| `src/content/progetti/*.md` | `src/content/progetti/en/*.md` |

**5.** Creare le pagine inglesi in `src/pages/en/`, che riusano gli stessi
layout e componenti passando `locale="en"` all'helper: i componenti non
contengono nessuna stringa, quindi non vanno duplicati.

**6.** Aggiungere i tag `hreflang` in `src/components/SEO.astro`, uno per
lingua, e togliere il filtro sulla lingua nella sitemap se serve.

Il lavoro è tutto di traduzione: nessun componente va rifattorizzato.

---

## Deploy su Cloudflare Pages

> **Perché abbiamo lasciato Netlify.** Netlify conta ogni pubblicazione di
> produzione a crediti: misurati sul progetto vero, **15 crediti a deploy**,
> cioè una ventina di pubblicazioni al mese sul piano gratuito. Non era il
> traffico a consumare — meno di un credito in un mese intero — erano i push.
> Con un sito che si aggiorna spesso, e con un'area riservata da far evolvere,
> quel tetto arrivava addosso ogni mese.
>
> Cloudflare Pages conta **500 build al mese** e traffico illimitato. Il
> problema sparisce invece di essere amministrato.

0. **Due avvertenze da sapere prima di cominciare.**
   - In cima alla guida di Cloudflare c'è un invito a usare *Workers Builds*
     invece di Pages per i progetti nuovi. Noi restiamo su **Pages**: le
     funzioni di questo sito sono scritte nella forma di Pages (cartella
     `functions/`, file `public/_headers`), e Pages non è deprecato. Si
     cambierà il giorno in cui ci sarà una ragione, non perché il pannello
     suggerisce qualcosa.
   - Scegliendo il collegamento a Git **non si potrà più passare al
     caricamento manuale** per questo progetto. È la strada giusta per noi
     (si pubblica con un `git push`), ma è una porta a senso unico.

1. Collegare il repository: dal pannello di Cloudflare, pagina **Workers &
   Pages** → **Create application** → in fondo alla pagina il collegamento
   per proseguire su Pages (**Get started** o **Continue to Pages**) →
   **Import an existing Git repository** → **GitHub** → scegliere
   `brambilla-future-sito` → **Begin setup**.

   Nella schermata di configurazione: *Framework preset* **Astro**, che
   compila da sé *Build command* `npm run build` e *Build output directory*
   `dist` — gli stessi valori che useremmo a mano. *Root directory
   (advanced)* si lascia vuota. *Production branch*: `main`.
2. Impostare le variabili d'ambiente elencate sopra, in
   *Settings → Variables and Secrets → Add*. Per quelle dell'accesso
   (`ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`) premere **Encrypt** prima di
   **Save**: diventano segreti e non sono più rileggibili nemmeno da chi
   amministra. Vanno impostate **prima** della pubblicazione che le userà.
3. Collegare il dominio. `astro.config.mjs` legge la variabile `SITE_URL`:
   su Cloudflare va impostata a mano una volta (Netlify la forniva da sé con
   il nome `URL`). Finché non c'è, vale `DOMINIO_DEFINITIVO` nel file.
4. Le funzioni non vanno configurate: tutto ciò che sta in `functions/`
   diventa un indirizzo, e il percorso del file è l'indirizzo.

5. **Il `wrangler.toml` del repository prende il comando.** Contiene la chiave
   `pages_build_output_dir`, e la documentazione avverte che da quel momento
   Pages usa la configurazione del file invece di quella del pannello. Per noi
   va bene — il file contiene solo nome, cartella di pubblicazione e la data
   di compatibilità, cioè esattamente ciò che vogliamo in produzione — ma va
   saputo: **le impostazioni delle funzioni si cambiano lì, non nel
   pannello**. Le variabili e i segreti restano invece nel pannello.

La versione di Node si prende da `.node-version` (contiene `22`); senza quel
file Cloudflare userebbe la sua predefinita.

### Le tre differenze vere emerse nel trasloco

Non sono dettagli: due erano errori silenziosi, trovati solo provando il sito
sul simulatore di Cloudflare invece che fidandosi.

**1. La barra finale, al contrario.** Netlify toglieva da sé la barra finale
dagli indirizzi; Cloudflare, con le pagine scritte come cartelle, la
**aggiunge**. Ogni pagina avrebbe risposto con un rimando a un indirizzo
diverso da quello che dichiara come ufficiale: lento per chi naviga, ambiguo
per i motori. Risolto con `build.format: 'file'` in `astro.config.mjs` — una
pagina, un file — che inverte il verso. Il contraccolpo è che dentro le pagine
`Astro.url.pathname` porta il `.html`, e per questo esiste
`src/lib/percorso-pubblico.ts`: l'unico posto dove la differenza va
riconciliata.

**2. Niente `process.env`.** Le funzioni di Cloudflare non girano su Node: le
variabili arrivano come parametro, non da `process.env`, e non esistono
`Buffer` né le altre API di Node. Le due funzioni sono state cambiate di
conseguenza (`btoa` al posto di `Buffer`, variabili passate esplicitamente),
e in cambio ora si provano con un test che passa un ambiente finto.

**3. Non c'è la regola `ignore`.** Netlify poteva saltare la build quando un
commit toccava solo i `.md`. Su Cloudflare l'equivalente si imposta nel
pannello (*Build watch paths*) e non in un file del repository. Con 500 build
al mese non è più una necessità, ma se si volesse: escludere `*.md` e
`reports/`.

### Cose che non sono cambiate

Gli header di sicurezza sono gli stessi, trascritti senza ritocchi in
`public/_headers`: CSP, `X-Frame-Options`, `Referrer-Policy`,
`Permissions-Policy`, HSTS, e la cache di un anno per font e file con impronta
nel nome. Se in futuro si aggiunge una risorsa da un dominio terzo va aggiunta
anche alla `Content-Security-Policy`, altrimenti il browser la blocca.

---

## L'accesso all'area riservata

L'area riservata si apre con **una sola email e una sola password**. Non c'è
un servizio di identità esterno, non ci sono account multipli, non ci sono
inviti: è la scelta del proprietario, presa sapendo che dentro non ci sono
dati di nessuno.

### Dove stanno le credenziali, e perché non nel codice

Nelle **impostazioni del sito su Cloudflare**, come variabili d'ambiente. Mai
nel repository, che è pubblico. Nel codice compaiono solo i loro nomi:

| Variabile | Che cos'è |
|---|---|
| `ADMIN_EMAIL` | L'indirizzo con cui si entra. Maiuscole e spazi non contano. |
| `ADMIN_PASSWORD` | La password. Qui invece conta tutto, lettera per lettera. |
| `ADMIN_SESSION_SECRET` | Il segreto con cui il server firma la sessione. Non lo conosce nessuno, nemmeno chi entra. Almeno 32 caratteri casuali. |

Se ne genera uno così:

```bash
node -e "console.log(crypto.randomUUID()+crypto.randomUUID())"
```

### Come si cambia la password (ed è anche il «password dimenticata»)

Si cambia il valore di `ADMIN_PASSWORD` in *Settings → Variables and Secrets*.
Non serve toccare il codice, ma **serve ripubblicare**: la documentazione di
Cloudflare è esplicita — *«Changes take effect on the next deployment»*. Le
variabili vengono legate alla versione pubblicata, non lette a ogni richiesta.
Dal pannello si ripubblica l'ultima versione senza fare un commit nuovo.

Finché non si ripubblica, **vale ancora la password vecchia**. È la cosa da
sapere nel momento in cui serve davvero, quindi è scritta qui e non lasciata
scoprire.

Chi ha già la sessione aperta resta dentro: cambiare la password non caccia
nessuno. **Per buttare fuori tutti, da ogni dispositivo** — la cosa da fare se
un computer con l'accesso aperto viene perso — si cambia invece
`ADMIN_SESSION_SECRET` e si ripubblica: da quel momento nessuna sessione in
circolazione viene più riconosciuta.

### Come funziona, in breve

Quando l'accesso va a buon fine il server consegna al browser un biglietto:
una data di scadenza accompagnata da una firma calcolata con
`ADMIN_SESSION_SECRET`. Il browser può leggerlo ma non fabbricarne uno nuovo
né spostarne la scadenza — cambiando un carattere la firma non torna. Dura
**30 giorni**.

Il biglietto viaggia in un cookie `HttpOnly` (nessuno script della pagina può
leggerlo), `Secure` (solo su connessione cifrata) e `SameSite=Strict` (il
browser non lo allega alle richieste che partono da altri siti).

Non c'è un elenco di sessioni da nessuna parte, perché non c'è un archivio:
la prova sta tutta dentro il biglietto. È il motivo per cui l'unico modo di
invalidare le sessioni è cambiare il segreto.

### Che cosa protegge, e che cosa no — detto chiaro

Protegge **le operazioni di scrittura**. Il controllo è una funzione sola,
`richiediSessione` in `functions/_lib/accesso.ts`, da mettere in cima a ogni
funzione che salva qualcosa: così non ci si può dimenticare un pezzo.

Non nasconde **le pagine** dell'area riservata. Il sito è fatto di file già
pronti: chi conosce l'indirizzo `/admin/progetti` può scaricarne il sorgente
senza essere entrato, e ci trova il pannello con i progetti già pubblici sul
sito. È una conseguenza accettata della scelta più semplice. Due cose però
sono garantite, e un controllo automatico le verifica a ogni build
(`scripts/check-admin.mjs`):

- nel sorgente della pagina **non finisce nessuna credenziale**;
- nel sorgente **non finisce niente che non sia già pubblico**: né bozze non
  pubblicate, né committenti marcati `visibile: false`.

### Contro i tentativi a tappeto

Ogni tentativo di accesso costa mezzo secondo, riuscito o fallito — non si
nota quando entri, ma rende inutilizzabile il provare password a raffica. Dopo
cinque tentativi sbagliati dallo stesso indirizzo si blocca per dieci minuti.

Onestà sul secondo: il conteggio vive nella memoria di una singola copia della
funzione, e Cloudflare ne tiene molte. È un dosso, non un muro. Il muro è il
ritardo, che vale sempre, unito a una password lunga.

### In sviluppo non cambia niente

Sul computer di chi sviluppa continua a girare il server di Giorgio
(`scripts/admin-auth.mjs`), con il suo username, la sua password locale e il
cambio credenziali dalla schermata. Gli indirizzi sono gli stessi
(`/__admin/auth/login`, `/logout`, `/session`), quindi il pannello non sa in
quale dei due posti si trova e funziona identico.

---

## Mettere online un sito di prova senza farsi trovare su Google

Il sito è già configurato per stare online **senza** finire nei risultati di
ricerca. Serve finché i contenuti sono segnaposto: ragione sociale, partita IVA,
indirizzo e recapiti sono inventati, e la home li dichiara ai motori come scheda
aziendale (dati strutturati `LocalBusiness`). Un'anagrafica finta indicizzata si
toglie male, perché i motori tengono le pagine in cache per settimane.

Il blocco è in `public/_headers`, nella sezione `/*`: un'intestazione
`X-Robots-Tag: noindex, nofollow` su tutte le pagine.

Attenzione a una distinzione che confonde spesso:

| | Che cosa fa | Quando usarlo |
|---|---|---|
| `Disallow` in robots.txt | Vieta di **leggere** la pagina | Pagine che non devono essere nemmeno scaricate |
| `X-Robots-Tag: noindex` | Permette di leggerla, vieta di **pubblicarla** nei risultati | Sito di prova |

Usare `Disallow: /` per nascondere un sito è un errore comune e
controproducente: un motore che non può leggere la pagina non può nemmeno
vedere che gli stai chiedendo di non indicizzarla, e l'indirizzo può comparire
lo stesso nei risultati, solo senza descrizione. Per questo il `robots.txt` di
questo sito lascia passare tutto e il divieto sta nell'intestazione.

**Per aprire il sito a Google**, quando dentro ci sono i dati veri:

1. cancella la riga `X-Robots-Tag: noindex, nofollow` in `public/_headers`;
2. commit e push: Cloudflare ripubblica da solo;
3. verifica che l'intestazione sia sparita (in Chrome: F12 → scheda *Rete* →
   ricarica → clic sulla prima riga → *Intestazioni risposta*);
4. registra il sito su Google Search Console e invia `sitemap-index.xml`.

## Il video del hero

La home apre con un video astratto a schermo intero, il titolo e la sua
didascalia. **Nient'altro**: niente occhiello, niente bottoni, niente riga di
dati. Non è una dimenticanza — le chiamate all'azione stanno nel richiamo in
fondo alla pagina, dove chi ha letto le trova al momento giusto. L'unico altro
segno è il filo verticale in basso a destra, che dice che si scorre e non ha
parole (l'etichetta c'è, ma la sentono solo i lettori di schermo).

**Il video è sfocato e ombreggiato dal CSS**, non dal filmato: `filter:
blur(14px) saturate(135%) contrast(108%) brightness(62%)` su
`.eroe__poster, .eroe__video`, più la scala all'8 % che copre i bordi (sfocando,
un'immagine perde nitidezza anche fuori dai propri margini, e senza la scala
comparirebbe una cornice sfumata lungo i lati). Sopra ci vanno i veli di
`.eroe__velo`, che tirano il tutto verso il blu del marchio e chiudono in basso
sul colore del fondo pagina, così il hero e la prima sezione si toccano senza
una riga di stacco.

**L'intestazione ci sta dentro.** È fissa e trasparente, e il fondo velato le
compare sotto appena si comincia a scorrere: è un'animazione legata allo
scorrimento, non un ascoltatore di eventi. Se si mette mano al hero, va tenuto
conto che il contenuto è spinto giù di `--spazio-eroe` — una variabile diversa
da `--altezza-intestazione`, che invece il JavaScript corregge a pagina pronta:
usare quella sposterebbe il titolo e produrrebbe uno scarto di layout.

**Come si comporta.** Senza JavaScript resta il fermo immagine, che è anche
l'elemento che decide la velocità percepita della pagina. Con JavaScript il
video parte quando il hero è in vista e si mette in pausa appena lo si è
scorso via, per non consumare batteria a vuoto. Se il sistema del visitatore
chiede meno animazioni (`prefers-reduced-motion`), il video non parte affatto.
Il filmato è muto, senza traccia audio: non c'è niente da silenziare.

**Sostituirlo con riprese vere.** È l'unica cosa da fare:

1. metti il montaggio in `public/video/hero.mp4` — H.264, muto, pensato per
   girare in ciclo, **sotto il mezzo megabyte** (quello attuale pesa 401 kB per
   8 secondi: un video di riprese reali va compresso di conseguenza);
2. metti un fotogramma rappresentativo in `public/img/hero-poster.jpg` e le sue
   versioni leggere in `public/img/hero-poster-900.webp` e
   `hero-poster-1600.webp`;
3. aggiorna la descrizione in `src/i18n/it.json`, voce
   `home.heroVideoDescrizione`, e valuta la sfocatura: su riprese vere
   dell'officina probabilmente va abbassata (`.eroe__poster, .eroe__video` in
   `global.css`, sezione 10).

**Il video attuale è generato, non filmato.** `npm run video` lo ricostruisce da
zero: un favo che respira dentro tre aloni di luce blu che si spostano
lentamente, calcolato in `scripts/genera-video-hero.mjs`. È astratto di
proposito: il CSS lo sfoca di 14 px per tenerlo dietro al titolo, e un soggetto
riconoscibile — la flangia che c'era prima — sfocato diventa una macchia che
distrae. Le forme sono grandi e i movimenti lenti perché dopo la sfocatura resti
qualcosa da vedere; ogni movimento è funzione di sin/cos di 2π·t, così il ciclo
si chiude senza stacco.
Serve `ffmpeg` installato (`FFMPEG=/percorso/ffmpeg npm run video` se non è nel
PATH). Non è una dipendenza del progetto: si esegue una volta e i file prodotti
si committano.

> **Attenzione al contrasto.** Il titolo è testo chiaro sopra un filmato. La
> sfocatura, la luminosità al 62 % e i veli di `.eroe__velo` esistono per
> garantire la leggibilità: con riprese più chiare di quelle attuali va abbassata
> la luminosità o rialzata l'opacità dei veli, altrimenti il titolo diventa
> illeggibile e il punteggio di accessibilità crolla.

---

## I disegni dei progetti

Ogni progetto può mostrare in fondo alla sua pagina un elenco di tavole e
modelli. La sezione compare da sola se il progetto ha il campo `disegni`, e
sparisce se non ce l'ha.

**Come funziona il visualizzatore.** La scelta fra i disegni è fatta con dei
radio e una regola CSS: funziona anche senza JavaScript. Senza JavaScript ogni
disegno mostra la propria immagine statica più il collegamento per scaricare il
file originale. Con JavaScript:

- le **tavole 2D** si trascinano e si ingrandiscono, con la rotellina che
  ingrandisce nel punto del puntatore e il pizzico a due dita sul telefono;
- i **modelli 3D** si ruotano trascinando, col dito, con le frecce della
  tastiera o **inclinando il telefono** (su iOS il permesso va concesso col
  pulsante «Inclina il telefono»). Si passa fra vista piena e filo di ferro,
  e la rotazione automatica si ferma appena si tocca il modello.

### Aggiungere una tavola 2D

1. Esporta la tavola dal CAD in **SVG** (meglio) o PNG e mettila in
   `public/disegni/`.
2. Aggiungi la voce al progetto:

```yaml
disegni:
  - titolo: Sede pistone — sezione A-A
    tipo: disegno2d
    file: /disegni/sede-pistone-sezione.svg
    nota: "Tavola BF-4471-03, revisione C, scala 1:2"
```

### Aggiungere un modello 3D

Il formato è **STL**, quello che esportano tutti i CAD: in SolidWorks, Fusion,
Inventor, Creo, Onshape è *File → Esporta* o *Salva con nome → STL*. Va bene
sia binario sia ASCII; il binario pesa molto meno. Tieni la tolleranza di corda
sui **0,02 mm** e il numero di triangoli **sotto i 20.000**: oltre, il disegno
diventa pesante da scaricare e lento da ruotare sui telefoni.

1. Metti il file in `public/modelli/`.
2. Serve anche un'**anteprima PNG**, che è quello che si vede senza JavaScript e
   mentre il modello si carica. Se non ce l'hai, uno screenshot della vista
   isometrica dal CAD va benissimo.
3. Aggiungi la voce al progetto:

```yaml
disegni:
  - titolo: Puleggia di rinvio del tenditore
    tipo: modello3d
    file: /modelli/puleggia-dentata.stl
    anteprima: /modelli/puleggia-dentata.png
    nota: "Z=24, passo 8 mm — STL esportato dal CAD"
```

Se dimentichi `anteprima` su un modello 3D, `npm run build` si ferma e te lo
dice: è lo schema Zod che lo pretende, perché senza anteprima chi non ha
JavaScript vedrebbe un buco.

**Come sono resi i modelli.** Nessuna libreria 3D. Il file STL viene letto, le
facce ordinate per profondità e dipinte dalla più lontana alla più vicina;
sopra vengono tracciati gli *spigoli vivi* — quelli fra due facce che formano
un angolo netto — e le *sagome*, cioè il contorno delle superfici curve, che
cambia a ogni rotazione. È il motivo per cui il risultato somiglia a un disegno
e non a un rendering.

I quattro disegni di esempio sono generati da `npm run disegni` e sono
inventati: vanno sostituiti con quelli veri del cliente.

---

## Verifiche

```bash
npm run build && npm run check && npm test
npm run preview &            # in un altro terminale
npm run check:pages
npm run check:responsive
npm run check:html
npm run check:links
npm run check:i18n
npm run check:js
```

L'esito dell'ultima esecuzione completa, con l'output reale dei comandi e i
punteggi Lighthouse, è in [`RESULTS.md`](./RESULTS.md).
