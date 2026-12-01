// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import adminUpload from './scripts/admin-upload.mjs';

/**
 * Indirizzo pubblico del sito. Da qui escono gli URL canonici, le anteprime
 * social, la sitemap e il robots.txt: se è sbagliato, il sito è online ma
 * "si presenta" con un indirizzo che non esiste.
 *
 * Come viene scelto, in ordine:
 *   1. la variabile SITE_URL, se la imposti tu esplicitamente;
 *   2. la variabile URL. Netlify la forniva da sola; Cloudflare no, quindi
 *      oggi conta solo se la imposti tu. Resta accettata per non rompere
 *      niente se un domani si tornasse indietro;
 *   3. il dominio definitivo scritto qui sotto, usato in sviluppo locale.
 *
 * QUANDO COMPRI IL DOMINIO VERO: sostituisci l'indirizzo in DOMINIO_DEFINITIVO
 * e, su Cloudflare, collega il dominio e imposta SITE_URL allo stesso valore.
 */
// DA CONFERMARE: il dominio definitivo non è ancora stato registrato.
// È solo la ricaduta: in produzione si imposta SITE_URL nelle impostazioni
// del sito, e questo valore non viene usato.
const DOMINIO_DEFINITIVO = 'https://www.projectune.it';

/**
 * Accetta solo indirizzi http/https: una variabile sporca non deve rompere la build.
 * @param {unknown} valore
 * @returns {string | undefined}
 */
const indirizzoValido = (valore) =>
  typeof valore === 'string' && /^https?:\/\/[^\s]+$/.test(valore) ? valore.replace(/\/$/, '') : undefined;

export const SITE_URL =
  indirizzoValido(process.env.SITE_URL) ??
  indirizzoValido(process.env.URL) ??
  DOMINIO_DEFINITIVO;

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'never',
  build: {
    /**
     * Una pagina per file — `progetti.html` e non `progetti/index.html`.
     *
     * Non è un dettaglio estetico. Con le cartelle, Cloudflare risponde a
     * /progetti con un rimando a /progetti/, mentre ogni pagina del sito
     * dichiara come indirizzo ufficiale quello SENZA barra finale (vedi
     * `trailingSlash: 'never'` qui sopra e il <link rel="canonical"> in
     * SEO.astro). Il risultato sarebbe un rimando in più su ogni singola
     * pagina e due indirizzi diversi per la stessa cosa: lento per chi
     * naviga, ambiguo per i motori di ricerca.
     *
     * Con un file per pagina il verso si inverte: /progetti risponde subito,
     * e semmai è /progetti/ a rimandare lì. Che è quello che vogliamo.
     *
     * Su Netlify non serviva perché normalizzava da sé nella direzione
     * giusta. È una delle due differenze vere emerse nel trasloco.
     */
    format: 'file',
    // Nessun foglio di stile inline: permette una Content-Security-Policy
    // con style-src 'self', senza 'unsafe-inline'.
    inlineStylesheets: 'never',
  },
  i18n: {
    defaultLocale: 'it',
    locales: ['it'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    server: { fs: { deny: ['**/.admin-local/**', '**/.env', '**/.env.*', '**/*.{crt,pem}', '**/.git/**'] } },
    // Local development only: server-side sessions and authenticated uploads.
    plugins: [adminUpload()],
    build: {
      // Nessuna risorsa inline: lo script del modulo contatti viene emesso
      // come file esterno, così la CSP può restare senza 'unsafe-inline'.
      assetsInlineLimit: 0,
    },
  },
  integrations: [
    sitemap({
      // Le pagine con noindex non devono finire in sitemap.
      filter: (page) =>
        !new URL(page).pathname.startsWith('/admin') && !['/404', '/contatti/grazie', '/contatti/errore'].some((escluso) =>
          page.replace(/\/$/, '').endsWith(escluso)
        ),
    }),
  ],
});
