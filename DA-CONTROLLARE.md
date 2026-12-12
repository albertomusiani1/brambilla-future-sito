# Cose da controllare lato codice

Aggiornato al 12 dicembre 2026, dopo la pubblicazione su Cloudflare Pages.

Legenda: **OK** già verificato · **DA FARE** non ancora verificato · **PROBLEMA**
cosa nota che va sistemata.

---

## 1. Il sito funziona?

| | Che cosa | Stato |
|---|---|---|
| 1.1 | Otto pagine principali rispondono 200 sul sito pubblicato | OK |
| 1.2 | `/progetti/` e `/servizi/` con barra finale reindirizzano alla forma senza barra | OK |
| 1.3 | Pagina 404 personalizzata servita | OK |
| 1.4 | 24/24 risorse (immagini, icone, sitemap) raggiungibili — `check-pages.mjs` | OK |
| 1.5 | 41/41 test automatici | OK |
| 1.6 | `astro check`: 0 errori su 87 file | OK |
| 1.7 | HTML valido — `check:html` | OK |
| 1.8 | Nessuna stringa scritta a mano fuori da `i18n/it.json` — `check:i18n` | OK |
| 1.9 | 57/57 combinazioni di schermo senza sfondamenti — `check:responsive` | OK (in locale) |
| 1.10 | Rifare `check:responsive` **sul sito pubblicato**, non in locale | DA FARE |
| 1.11 | Provare il sito su un telefono vero (iPhone e Android), non solo simulato | DA FARE |

## 2. Collegamenti sbagliati

| | Che cosa | Stato |
|---|---|---|
| 2.1 | 574 riferimenti interni su 19 pagine: **0 rotti** | OK |
| 2.2 | `check:links` è dichiarato in `package.json` ma `linkinator` **non è mai stato installato**: quel controllo non è mai girato. Stesso difetto già trovato su `html-validate` | PROBLEMA |
| 2.3 | Tutti i collegamenti esterni puntano a `www.projectune.it`, dominio che **non esiste ancora**. Voluto, ma da ricontrollare il giorno in cui il dominio viene acceso | DA FARE |

## 3. Il visualizzatore dei disegni

Come è fatto: la scelta del disegno è fatta con **radio nascosti e una regola CSS**,
non con JavaScript. Senza JavaScript ogni disegno mostra la sua immagine statica
(la tavola per il 2D, un'anteprima generata in fase di build per il 3D) più il
collegamento per scaricare il file originale. Con JavaScript la tavola diventa
ingrandibile e trascinabile, e il modello 3D si ruota col mouse, col dito o
inclinando il telefono.

| | Che cosa | Stato |
|---|---|---|
| 3.1 | **Limite di 8 disegni per progetto.** Gli identificatori sono fissi (`disegno-0`…`disegno-7`) perché le regole CSS sono statiche — necessario per stare dentro la CSP senza `unsafe-inline`. Oggi il massimo è 2, quindi non si vede; il nono disegno sparirebbe in silenzio | PROBLEMA (latente) |
| 3.2 | Provare l'ingrandimento e il trascinamento della tavola 2D su schermo tattile | DA FARE |
| 3.3 | Provare la rotazione del 3D col dito e con l'inclinazione del telefono | DA FARE |
| 3.4 | Provare con JavaScript disattivato: deve restare l'immagine statica più il download | DA FARE |
| 3.5 | Verificare che il file scaricabile sia quello giusto e si apra davvero | DA FARE |
| 3.6 | I disegni di oggi sono **generati da uno script**, non sono tavole vere del cliente | PROBLEMA (contenuto) |

## 4. Modulo contatti ed email

| | Che cosa | Stato |
|---|---|---|
| 4.1 | Logica coperta da 14 test con posta e antispam simulati | OK |
| 4.2 | `/api/contatti` in GET risponde 405 | OK |
| 4.3 | **Mai provato contro i servizi veri.** Le cinque chiavi della posta non sono mai esistite | PROBLEMA |
| 4.4 | Primo invio reale: controllare che arrivino **entrambe** le email (quella all'azienda e la copia al visitatore) | DA FARE |
| 4.5 | Controllare che la copia al visitatore **non finisca nella posta indesiderata** | DA FARE |
| 4.6 | L'antispam Turnstile **non è nella pagina pubblicata**: `PUBLIC_TURNSTILE_SITE_KEY` è una variabile letta in fase di costruzione e non c'era. Il server lo gestisce bene (applica una soglia più severa a chi arriva senza token), ma va rifatta la pubblicazione dopo aver messo la chiave | PROBLEMA |
| 4.7 | Provare le pagine `/contatti/grazie` e `/contatti/errore` dopo un invio vero | DA FARE |
| 4.8 | Provare cosa succede inviando il modulo con JavaScript disattivato | DA FARE |

## 5. Area amministrativa

| | Che cosa | Stato |
|---|---|---|
| 5.1 | Senza variabili impostate il sistema **si chiude**: sessione 401, login 503, origine estranea 403, cambio credenziali 403 | OK |
| 5.2 | Cookie di sessione firmato, `HttpOnly`, `SameSite=Strict`, 30 giorni, illeggibile da JavaScript | OK (sul simulatore) |
| 5.3 | Rifare la prova del login completo **sul sito vero**, dopo aver messo le tre variabili | DA FARE |
| 5.4 | **`/admin` si apre senza login** e mostra i progetti già pubblici. Non si può salvare nulla, ma il pannello si vede | PROBLEMA (scelta consapevole, da riconfermare) |
| 5.5 | **Il pannello non scrive ancora sul sito**: le modifiche restano nel browser di chi le fa (`localStorage`). Manca la funzione che scrive davvero su GitHub | PROBLEMA (lavoro non ancora fatto) |
| 5.6 | Il seme dei dati non deve contenere bozze né committenti nascosti — difetto trovato e corretto, ora coperto da un controllo automatico | OK |
| 5.7 | Provare il recupero password: oggi si cambia la variabile su Cloudflare, e **richiede una ripubblicazione** per avere effetto | DA FARE |
| 5.8 | Avvisare Giorgio: il suo login di sviluppo non è quello che gira online | DA FARE |

## 6. Sicurezza e privacy

| | Che cosa | Stato |
|---|---|---|
| 6.1 | CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP presenti sul sito vero | OK |
| 6.2 | `X-Robots-Tag: noindex, nofollow` su tutte le pagine: il sito è fuori da Google | OK |
| 6.3 | Nessuna chiave o segreto nel codice: tutto in variabili d'ambiente | OK |
| 6.4 | Cache di un anno sui file statici | OK |
| 6.5 | Quando si accende il dominio vero, **togliere il blocco a Google** e ricontrollare che sia sparito | DA FARE |
| 6.6 | Privacy policy e cookie policy vanno rilette da chi tratta davvero i dati | DA FARE |
| 6.7 | Controllare che il modulo contatti non registri più dati di quelli dichiarati nella privacy | DA FARE |

## 7. Contenuti ancora da sostituire

| | Che cosa | Stato |
|---|---|---|
| 7.1 | **Via e CAP** della sede: oggi vuoti, il sito scrive solo «Castel Maggiore (BO)» | PROBLEMA (contenuto) |
| 7.2 | **Foto vere dei lavori**: oggi sono immagini generate | PROBLEMA (contenuto) |
| 7.3 | **Testi veri dei lavori**: le sei schede sono esempi coerenti, non commesse reali | PROBLEMA (contenuto) |
| 7.4 | **Marchi dei committenti** | PROBLEMA (contenuto) |
| 7.5 | **Dominio definitivo** in `astro.config.mjs` | DA FARE |

## 8. Accessibilità e prestazioni

| | Che cosa | Stato |
|---|---|---|
| 8.1 | Contrasto 4.5:1, focus visibile, salto al contenuto, `prefers-reduced-motion` | OK (per costruzione) |
| 8.2 | Provare il sito **con la sola tastiera**, dall'inizio alla fine | DA FARE |
| 8.3 | Provarlo con un lettore di schermo | DA FARE |
| 8.4 | Misurare la velocità reale sul sito pubblicato (Lighthouse) | DA FARE |
| 8.5 | Controllare il video della pagina iniziale su connessione lenta e su telefono | DA FARE |

## 9. Documentazione

| | Che cosa | Stato |
|---|---|---|
| 9.1 | `PLAN.md` aggiornato col diario del passaggio a Cloudflare | OK |
| 9.2 | `README.md` aggiornato | OK |
| 9.3 | `GUIDA.md` e la versione `.docx` sono ferme a settembre: diversi capitoli indietro | PROBLEMA |
| 9.4 | `RESULTS.md` cita ancora Netlify in più punti: lasciato come storia, ma va detto in testa al documento | DA FARE |
