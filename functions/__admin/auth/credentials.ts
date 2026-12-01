import { gestisciCambioCredenziali } from '../../_lib/accesso.ts';

export const onRequest = (): Response => gestisciCambioCredenziali();
