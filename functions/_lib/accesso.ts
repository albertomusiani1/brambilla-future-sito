/**
 * Le operazioni dell'accesso: entra, esci, chi sei, e il controllo che
 * proteggerà le funzioni di scrittura.
 *
 * Qui sta tutta la logica; i file dentro `functions/__admin/auth/` sono solo
 * tre righe ciascuno. Il motivo è che così questa parte si prova con dei test
 * normali, senza avviare niente.
 *
 * GLI INDIRIZZI SONO QUELLI DEL SERVER DI SVILUPPO
 * `/__admin/auth/login`, `/logout`, `/session`: gli stessi che il pannello
 * chiama già quando Giorgio lavora in locale. Così il pannello non va toccato
 * e funziona in tutti e due i posti senza sapere dove si trova.
 */
import {
  DURATA_SECONDI,
  creaToken,
  intestazioneCookie,
  leggiCookie,
  verificaToken,
} from './sessione.ts';
import { VARIABILI, verificaCredenziali } from './credenziali.ts';
import { leggiVariabileFacoltativa, type Variabili } from './mailer.ts';

/** Quanti tentativi sbagliati prima del blocco, e per quanto. */
export const MAX_TENTATIVI = 5;
export const BLOCCO_MS = 10 * 60 * 1000;

/**
 * Ritardo applicato a ogni tentativo di accesso, riuscito o no.
 *
 * Mezzo secondo non si nota quando entri, ma porta un attacco che prova le
 * password a mano a un ritmo inutilizzabile. Si applica anche ai tentativi
 * riusciti: se valesse solo per quelli falliti, dal tempo di risposta si
 * capirebbe subito quando si è indovinato.
 */
export const RITARDO_MS = 500;

interface Tentativi {
  conteggio: number;
  fino: number;
}

/**
 * Il conteggio dei tentativi sbagliati.
 *
 * ONESTÀ SUI LIMITI: questa mappa vive nella memoria di una singola copia
 * della funzione, e Cloudflare ne tiene parecchie, in posti diversi del
 * mondo. Chi insiste da più indirizzi, o semplicemente con fortuna, può
 * finire su copie diverse e vedersi azzerare il conteggio. È un dosso, non un
 * muro. Il muro vero è il ritardo qui sopra, che vale sempre, unito a una
 * password lunga. Per un conteggio davvero condiviso servirebbe un archivio
 * esterno (su Cloudflare si chiama KV): una ventina di righe, il giorno in cui
 * servisse.
 */
const tentativi = new Map<string, Tentativi>();

export function azzeraTentativi(): void {
  tentativi.clear();
}

function indirizzo(request: Request): string {
  return request.headers.get('cf-connecting-ip') ?? request.headers.get('x-forwarded-for') ?? 'sconosciuto';
}

function bloccato(chiave: string, adesso: number): boolean {
  const voce = tentativi.get(chiave);
  if (voce === undefined) return false;
  if (voce.fino <= adesso) {
    tentativi.delete(chiave);
    return false;
  }
  return voce.conteggio >= MAX_TENTATIVI;
}

function registraFallimento(chiave: string, adesso: number): void {
  const voce = tentativi.get(chiave);
  tentativi.set(
    chiave,
    voce !== undefined && voce.fino > adesso
      ? { conteggio: voce.conteggio + 1, fino: voce.fino }
      : { conteggio: 1, fino: adesso + BLOCCO_MS }
  );
}

function attendi(ms: number): Promise<void> {
  return new Promise((risolvi) => setTimeout(risolvi, ms));
}

// ---------------------------------------------------------------------------
// Risposte
// ---------------------------------------------------------------------------
export function json(stato: number, corpo: unknown, cookie?: string): Response {
  const intestazioni = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  if (cookie !== undefined) intestazioni.set('Set-Cookie', cookie);
  return new Response(JSON.stringify(corpo), { status: stato, headers: intestazioni });
}

/**
 * Difesa contro le richieste partite da un altro sito.
 *
 * Due controlli che si rinforzano:
 *  1. `Origin` deve essere il sito stesso. Il browser compila questa
 *     intestazione da solo e una pagina non può falsificarla.
 *  2. deve esserci l'intestazione `X-Projectune-Admin`, che il pannello
 *     aggiunge. Una pagina estranea non può allegare intestazioni inventate a
 *     una richiesta verso un altro sito senza che il browser chieda prima il
 *     permesso a quel sito — permesso che non diamo.
 *
 * Più il `SameSite=Strict` del cookie, che è la terza serratura.
 */
export function origineValida(request: Request): boolean {
  if (request.headers.get('x-projectune-admin') === null) return false;
  const dichiarata = request.headers.get('origin');
  if (dichiarata === null) return false;
  try {
    return new URL(dichiarata).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

async function corpoJson(request: Request): Promise<Record<string, unknown>> {
  const testo = await request.text();
  if (testo.length > 8192) throw new Error('richiesta troppo grande');
  const dati: unknown = JSON.parse(testo);
  return typeof dati === 'object' && dati !== null ? (dati as Record<string, unknown>) : {};
}

// ---------------------------------------------------------------------------
// Le tre operazioni
// ---------------------------------------------------------------------------

/** `POST /__admin/auth/login` */
export async function gestisciLogin(
  request: Request,
  variabili: Variabili,
  adesso = Date.now()
): Promise<Response> {
  if (request.method !== 'POST') return json(405, { error: 'Metodo non consentito.' });
  if (!origineValida(request)) return json(403, { error: 'Origine non valida.' });

  const chiave = indirizzo(request);
  if (bloccato(chiave, adesso)) {
    return json(429, { error: 'Troppi tentativi. Riprova fra 10 minuti.' });
  }

  let corpo: Record<string, unknown>;
  try {
    corpo = await corpoJson(request);
  } catch {
    return json(400, { error: 'Richiesta non valida.' });
  }

  // Il pannello manda il campo con il nome `username`: online ci si scrive
  // l'email. Il nome resta per non toccare il pannello, che deve continuare a
  // funzionare identico sul computer di Giorgio.
  const esito = await verificaCredenziali(variabili, corpo['username'], corpo['password']);
  await attendi(RITARDO_MS);

  if (esito.esito === 'non-configurato') {
    console.error(`[accesso] manca la variabile ${esito.variabile} nelle impostazioni del sito`);
    return json(503, {
      error: `Accesso non ancora configurato: manca ${esito.variabile} nelle impostazioni del sito.`,
    });
  }

  if (esito.esito === 'rifiutato') {
    registraFallimento(chiave, adesso);
    return json(401, { error: 'Email o password non corretti.' });
  }

  tentativi.delete(chiave);
  const token = await creaToken(esito.segreto, adesso + DURATA_SECONDI * 1000);
  return json(200, { username: esito.email }, intestazioneCookie(token));
}

/** `POST /__admin/auth/logout` */
export function gestisciLogout(request: Request): Response {
  if (request.method !== 'POST') return json(405, { error: 'Metodo non consentito.' });
  if (!origineValida(request)) return json(403, { error: 'Origine non valida.' });
  return json(200, { ok: true }, intestazioneCookie(''));
}

/** `GET /__admin/auth/session` — chi sono, se sono qualcuno. */
export async function gestisciSessione(request: Request, variabili: Variabili): Promise<Response> {
  const valida = await sessioneValida(request, variabili);
  return valida
    ? json(200, { username: leggiVariabileFacoltativa(variabili, VARIABILI.email) })
    : json(401, { error: 'Accesso richiesto.' }, intestazioneCookie(''));
}

/** `POST /__admin/auth/credentials` — online non si fa da qui. */
export function gestisciCambioCredenziali(): Response {
  return json(403, {
    error:
      'Online la password si cambia nelle impostazioni del sito, non da questa schermata. ' +
      'Chiedi a chi amministra il sito di aggiornare ADMIN_PASSWORD.',
  });
}

// ---------------------------------------------------------------------------
// Il controllo che useranno le funzioni di scrittura
// ---------------------------------------------------------------------------

/** Vero se la richiesta porta un biglietto di sessione valido. */
export async function sessioneValida(
  request: Request,
  variabili: Variabili,
  adesso = Date.now()
): Promise<boolean> {
  const segreto = leggiVariabileFacoltativa(variabili, VARIABILI.segreto);
  if (segreto.length < 32) return false;
  const token = leggiCookie(request);
  return token !== '' && verificaToken(segreto, token, adesso);
}

/**
 * Da mettere in cima a ogni funzione che SCRIVE qualcosa.
 *
 * Torna `null` se si può procedere, oppure la risposta di rifiuto già pronta.
 * Il senso di averlo come funzione unica è che il giorno in cui il pannello
 * salverà davvero sul sito, proteggere la nuova funzione sarà una riga sola e
 * non ci si potrà dimenticare un pezzo.
 */
export async function richiediSessione(request: Request, variabili: Variabili): Promise<Response | null> {
  if (!(await sessioneValida(request, variabili))) {
    return json(401, { error: 'Sessione scaduta. Accedi nuovamente.' });
  }
  if (request.method !== 'GET' && !origineValida(request)) {
    return json(403, { error: 'Origine non valida.' });
  }
  return null;
}
