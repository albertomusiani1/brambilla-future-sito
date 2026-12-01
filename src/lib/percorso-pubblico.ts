/**
 * L'indirizzo pubblico di una pagina, ripulito dal nome del file.
 *
 * PERCHÉ ESISTE
 * Il sito è costruito «un file per pagina» (`build.format: 'file'` in
 * astro.config.mjs): la pagina dei progetti è il file `progetti.html`. È la
 * scelta che evita a Cloudflare di rimandare ogni indirizzo a una versione
 * con la barra finale, cosa che litigherebbe con gli indirizzi ufficiali che
 * il sito dichiara.
 *
 * Il contraccolpo è che dentro le pagine `Astro.url.pathname` diventa
 * `/progetti.html`, mentre l'indirizzo che il visitatore vede nella barra del
 * browser è `/progetti`. Chi confronta i due si sbaglia, in silenzio: il
 * canonical punterebbe a un indirizzo con `.html`, e il menù non saprebbe più
 * quale voce è quella corrente.
 *
 * Questa funzione è l'unico posto dove la differenza viene riconciliata.
 * Chiunque debba ragionare sull'indirizzo di una pagina passa di qui.
 */
export function percorsoPubblico(percorso: string): string {
  const senzaEstensione = percorso.replace(/\.html$/, '');
  const senzaIndice = senzaEstensione.replace(/\/index$/, '');
  // La radice resta '/', non la stringa vuota.
  return senzaIndice === '' ? '/' : senzaIndice;
}
