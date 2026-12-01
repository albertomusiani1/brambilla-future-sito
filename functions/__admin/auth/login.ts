import { gestisciLogin } from '../../_lib/accesso.ts';
import type { Variabili } from '../../_lib/mailer.ts';

export const onRequest = (c: { request: Request; env: Variabili }): Promise<Response> =>
  gestisciLogin(c.request, c.env);
