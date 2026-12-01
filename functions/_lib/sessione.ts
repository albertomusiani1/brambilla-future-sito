/**
 * La sessione dell'area riservata.
 *
 * COME FUNZIONA, IN BREVE
 * Quando l'accesso va a buon fine il server consegna al browser un biglietto:
 * una data di scadenza accompagnata da una firma. La firma si calcola con un
 * segreto che sta solo sul server, quindi il browser può leggere il biglietto
 * ma non può fabbricarne uno nuovo né spostarne la scadenza: cambiando anche
 * un solo carattere la firma non torna più.
 *
 * PERCHÉ NON TENIAMO UN ELENCO DI SESSIONI
 * Il sito non ha un archivio: è fatto di file già pronti, e le funzioni che
 * lo accompagnano nascono e muoiono a ogni richiesta, su macchine diverse.
 * Un elenco di sessioni in memoria sarebbe vuoto una volta su due. Il
 * biglietto firmato risolve il problema alla radice: non c'è niente da
 * ricordare, la prova sta tutta dentro il biglietto.
 *
 * IL PREZZO, DETTO CHIARAMENTE
 * Non potendo cancellare dall'elenco una sessione che non esiste, non si può
 * buttare fuori qualcuno prima della scadenza. L'uscita volontaria cancella il
 * biglietto dal browser, ed è il caso normale. Per invalidare *tutti* i
 * biglietti in circolazione — l'unico caso che conta davvero, se un computer
 * va perso — basta cambiare ADMIN_SESSION_SECRET nelle impostazioni del sito:
 * da quel momento nessuna firma vecchia torna più. È scritto nel README.
 */

/** Nome del cookie. Lo stesso che usa il server di sviluppo di Giorgio. */
export const NOME_COOKIE = 'projectune_admin';

/** Trenta giorni, la durata scelta per l'accesso. */
export const DURATA_SECONDI = 30 * 24 * 60 * 60;

const codifica = new TextEncoder();

/** base64url senza riempimento: sta in un cookie senza bisogno di virgolette. */
function inBase64Url(dati: ArrayBuffer | Uint8Array): string {
  const byte = dati instanceof Uint8Array ? dati : new Uint8Array(dati);
  let testo = '';
  for (const n of byte) testo += String.fromCharCode(n);
  return btoa(testo).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

function daBase64Url(testo: string): Uint8Array<ArrayBuffer> | null {
  try {
    const normale = testo.replaceAll('-', '+').replaceAll('_', '/');
    const pieno = normale + '='.repeat((4 - (normale.length % 4)) % 4);
    const binario = atob(pieno);
    // Si costruisce la vista su un ArrayBuffer esplicito invece di usare
    // Uint8Array.from: quest'ultimo produce un tipo generico che le API di
    // crittografia non accettano, perché potrebbe essere memoria condivisa
    // fra più thread. Scriverlo così toglie il dubbio senza forzare il tipo.
    const memoria = new ArrayBuffer(binario.length);
    const vista = new Uint8Array(memoria);
    for (let i = 0; i < binario.length; i += 1) vista[i] = binario.charCodeAt(i);
    return vista;
  } catch {
    return null;
  }
}

async function chiaveDiFirma(segreto: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    codifica.encode(segreto),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

/**
 * Crea il biglietto. `scadenza` è un istante in millisecondi.
 * Forma: `<scadenza>.<firma>`.
 */
export async function creaToken(segreto: string, scadenza: number): Promise<string> {
  const corpo = String(Math.trunc(scadenza));
  const firma = await crypto.subtle.sign('HMAC', await chiaveDiFirma(segreto), codifica.encode(corpo));
  return `${corpo}.${inBase64Url(firma)}`;
}

/**
 * Controlla un biglietto. Torna `true` solo se la firma è quella giusta E la
 * scadenza non è passata.
 *
 * Il confronto della firma lo fa `crypto.subtle.verify`, che impiega lo stesso
 * tempo qualunque sia l'esito: un confronto normale carattere per carattere si
 * ferma al primo errore, e da quanto ci mette si può indovinare la firma un
 * pezzo alla volta.
 */
export async function verificaToken(segreto: string, token: string, adesso = Date.now()): Promise<boolean> {
  const taglio = token.indexOf('.');
  if (taglio <= 0) return false;

  const corpo = token.slice(0, taglio);
  const firma = daBase64Url(token.slice(taglio + 1));
  if (firma === null || !/^\d{1,15}$/.test(corpo)) return false;

  const autentico = await crypto.subtle.verify(
    'HMAC',
    await chiaveDiFirma(segreto),
    firma,
    codifica.encode(corpo)
  );
  if (!autentico) return false;

  return Number(corpo) > adesso;
}

/**
 * Il valore dell'intestazione Set-Cookie.
 * Con `token` vuoto scrive un cookie già scaduto, che è il modo standard di
 * cancellarlo dal browser.
 *
 * HttpOnly  — nessuno script della pagina può leggerlo, nemmeno uno iniettato.
 * Secure    — viaggia solo su connessione cifrata.
 * SameSite  — il browser non lo allega alle richieste che partono da altri
 *             siti: toglie di mezzo la categoria di attacchi in cui una pagina
 *             estranea fa compiere al tuo browser un'azione a tua insaputa.
 */
export function intestazioneCookie(token: string, durataSecondi = DURATA_SECONDI): string {
  const base = `${NOME_COOKIE}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/`;
  return token === '' ? `${base}; Max-Age=0` : `${base}; Max-Age=${durataSecondi}`;
}

/** Estrae il biglietto dal cookie della richiesta, se c'è. */
export function leggiCookie(request: Request): string {
  const intestazione = request.headers.get('cookie');
  if (intestazione === null) return '';
  for (const pezzo of intestazione.split(';')) {
    const voce = pezzo.trim();
    if (voce.startsWith(`${NOME_COOKIE}=`)) return voce.slice(NOME_COOKIE.length + 1);
  }
  return '';
}
