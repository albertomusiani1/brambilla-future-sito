/**
 * Punto d'ingresso del modulo contatti su Cloudflare Pages.
 *
 * Qui non c'è logica: tutta la sostanza sta in `_lib/contatti.ts`, che non sa
 * dove gira e si può provare con un test ordinario. Questo file fa solo da
 * adattatore fra la forma che Cloudflare si aspetta (`onRequest` con un
 * contesto) e una funzione che prende una richiesta e torna una risposta.
 *
 * Se un domani si cambiasse di nuovo fornitore di hosting, è questo file a
 * essere riscritto — una dozzina di righe — e non il resto.
 *
 * L'indirizzo pubblico resta `/api/contatti`, lo stesso di prima: le pagine
 * già costruite e il modulo senza JavaScript continuano a funzionare.
 */
import gestisciContatti from '../_lib/contatti.ts';
import type { Variabili } from '../_lib/mailer.ts';

interface Contesto {
  request: Request;
  env: Variabili;
}

export const onRequest = async (contesto: Contesto): Promise<Response> =>
  gestisciContatti(contesto.request, contesto.env);
