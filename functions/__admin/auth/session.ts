import { gestisciSessione } from '../../_lib/accesso.ts';
import type { Variabili } from '../../_lib/mailer.ts';

export const onRequest = (c: { request: Request; env: Variabili }): Promise<Response> =>
  gestisciSessione(c.request, c.env);
