import { gestisciLogout } from '../../_lib/accesso.ts';

export const onRequest = (c: { request: Request }): Response => gestisciLogout(c.request);
