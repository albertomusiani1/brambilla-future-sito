/**
 * Il controllo di email e password dell'area riservata.
 *
 * DOVE STANNO LE CREDENZIALI
 * Non qui. Questo file è pubblico su GitHub: chiunque lo legge. Email e
 * password stanno nelle impostazioni del sito su Cloudflare, come variabili
 * d'ambiente, e arrivano a questa funzione solo mentre gira. Nel repository
 * compaiono soltanto i loro nomi, e in `.env.example` dei valori finti.
 *
 * COME SI CAMBIA LA PASSWORD
 * Si cambia il valore nelle impostazioni del sito, senza toccare il codice.
 * Attenzione a un dettaglio che conta nel momento sbagliato: su Cloudflare le
 * variabili sono legate alla versione pubblicata, non lette a ogni richiesta,
 * quindi il nuovo valore vale solo dopo aver ripubblicato. Finché non lo si
 * fa, entra ancora la password vecchia.
 */
import { leggiVariabileFacoltativa, type Variabili } from './mailer.ts';

/** I nomi delle tre variabili. Cambiarli qui li cambia ovunque. */
export const VARIABILI = {
  email: 'ADMIN_EMAIL',
  password: 'ADMIN_PASSWORD',
  segreto: 'ADMIN_SESSION_SECRET',
} as const;

/** Lunghezza massima accettata: oltre, la richiesta è rifiutata senza guardarla. */
export const MAX_LUNGHEZZA = 256;

export type EsitoCredenziali =
  | { esito: 'ok'; email: string; segreto: string }
  | { esito: 'non-configurato'; variabile: string }
  | { esito: 'rifiutato' };

const codifica = new TextEncoder();

/**
 * Confronto a tempo costante.
 *
 * Un `===` fra stringhe si ferma al primo carattere diverso, quindi dal tempo
 * di risposta si può capire quanti caratteri iniziali erano giusti e indovinare
 * la password un pezzo per volta. Qui si confrontano invece le due impronte
 * SHA-256, che sono sempre lunghe uguali, scorrendole per intero e accumulando
 * le differenze: il tempo non dipende da dove cade l'errore né da quanti ce ne
 * sono.
 */
export async function confrontoCostante(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([
    crypto.subtle.digest('SHA-256', codifica.encode(a)),
    crypto.subtle.digest('SHA-256', codifica.encode(b)),
  ]);
  const primo = new Uint8Array(x);
  const secondo = new Uint8Array(y);
  let differenze = 0;
  for (let i = 0; i < primo.length; i += 1) differenze |= (primo[i] ?? 0) ^ (secondo[i] ?? 0);
  return differenze === 0;
}

/**
 * Verifica le credenziali ricevute.
 *
 * Tre esiti distinti, perché vanno trattati in modo diverso:
 *  - `non-configurato`: manca una variabile sul sito. È un errore di chi
 *    amministra, non di chi sta provando a entrare, e il messaggio nomina la
 *    variabile mancante: senza quel dettaglio si passano ore a indovinare.
 *  - `rifiutato`: credenziali sbagliate. Un solo messaggio per email errata e
 *    password errata, così non si scopre quale delle due esiste.
 *  - `ok`: si può emettere il biglietto di sessione.
 */
export async function verificaCredenziali(
  variabili: Variabili,
  email: unknown,
  password: unknown
): Promise<EsitoCredenziali> {
  const attesaEmail = leggiVariabileFacoltativa(variabili, VARIABILI.email);
  const attesaPassword = leggiVariabileFacoltativa(variabili, VARIABILI.password);
  const segreto = leggiVariabileFacoltativa(variabili, VARIABILI.segreto);

  if (attesaEmail === '') return { esito: 'non-configurato', variabile: VARIABILI.email };
  if (attesaPassword === '') return { esito: 'non-configurato', variabile: VARIABILI.password };
  if (segreto.length < 32) return { esito: 'non-configurato', variabile: VARIABILI.segreto };

  if (typeof email !== 'string' || typeof password !== 'string') return { esito: 'rifiutato' };
  if (email.length > MAX_LUNGHEZZA || password.length > MAX_LUNGHEZZA) return { esito: 'rifiutato' };

  // L'email si confronta senza distinguere maiuscole e senza spazi ai bordi:
  // è un indirizzo, non un segreto, e scriverlo con la maiuscola iniziale sul
  // telefono non deve impedire l'accesso. La password, al contrario, si
  // confronta esattamente com'è.
  const emailGiusta = await confrontoCostante(email.trim().toLowerCase(), attesaEmail.toLowerCase());
  const passwordGiusta = await confrontoCostante(password, attesaPassword);

  // Entrambi i confronti si fanno sempre, anche quando il primo è già
  // fallito: altrimenti dal tempo di risposta si capirebbe se l'email esiste.
  return emailGiusta && passwordGiusta ? { esito: 'ok', email: attesaEmail, segreto } : { esito: 'rifiutato' };
}
