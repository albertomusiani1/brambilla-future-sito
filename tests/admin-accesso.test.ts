/**
 * Prove dell'accesso all'area riservata.
 *
 * Non avviano niente: le funzioni prendono una Request e tornano una
 * Response, quindi si provano come funzioni normali. Le credenziali sono
 * finte e vivono solo dentro questo file.
 */
import assert from 'node:assert/strict';
import test, { describe } from 'node:test';

import {
  BLOCCO_MS,
  MAX_TENTATIVI,
  azzeraTentativi,
  gestisciLogin,
  gestisciLogout,
  gestisciSessione,
  gestisciCambioCredenziali,
  origineValida,
  richiediSessione,
} from '../functions/_lib/accesso.ts';
import { confrontoCostante, verificaCredenziali } from '../functions/_lib/credenziali.ts';
import {
  NOME_COOKIE,
  creaToken,
  intestazioneCookie,
  leggiCookie,
  verificaToken,
} from '../functions/_lib/sessione.ts';

const SEGRETO = 'un-segreto-abbastanza-lungo-da-passare-il-controllo';
const AMBIENTE = {
  ADMIN_EMAIL: 'dave@projectune.it',
  ADMIN_PASSWORD: 'cavallo-batteria-graffetta-corretto',
  ADMIN_SESSION_SECRET: SEGRETO,
};
const ORIGINE = 'https://www.projectune.it';

function richiesta(corpo: unknown, opzioni: { origine?: string | null; marcatore?: boolean; cookie?: string } = {}) {
  const intestazioni = new Headers({ 'Content-Type': 'application/json' });
  if (opzioni.origine !== null) intestazioni.set('Origin', opzioni.origine ?? ORIGINE);
  if (opzioni.marcatore !== false) intestazioni.set('X-Projectune-Admin', 'local-auth');
  if (opzioni.cookie !== undefined) intestazioni.set('Cookie', `${NOME_COOKIE}=${opzioni.cookie}`);
  return new Request(`${ORIGINE}/__admin/auth/login`, {
    method: 'POST',
    headers: intestazioni,
    body: JSON.stringify(corpo),
  });
}

const biglietto = (risposta: Response) =>
  (risposta.headers.get('set-cookie') ?? '').split(';')[0]?.split('=').slice(1).join('=') ?? '';

describe('il biglietto di sessione', () => {
  test('una firma autentica e non scaduta vale', async () => {
    const token = await creaToken(SEGRETO, Date.now() + 1000);
    assert.equal(await verificaToken(SEGRETO, token), true);
  });

  test('un biglietto scaduto non vale', async () => {
    const token = await creaToken(SEGRETO, Date.now() - 1);
    assert.equal(await verificaToken(SEGRETO, token), false);
  });

  test('spostare la scadenza a mano invalida la firma', async () => {
    const token = await creaToken(SEGRETO, Date.now() + 1000);
    const firma = token.slice(token.indexOf('.'));
    const falsificato = `${Date.now() + 99_000_000}${firma}`;
    assert.equal(await verificaToken(SEGRETO, falsificato), false);
  });

  test('un altro segreto non riconosce il biglietto: cambiarlo fa uscire tutti', async () => {
    const token = await creaToken(SEGRETO, Date.now() + 1000);
    assert.equal(await verificaToken(`${SEGRETO}-nuovo`, token), false);
  });

  test('spazzatura al posto del biglietto non fa esplodere niente', async () => {
    for (const rifiuto of ['', '.', 'abc', 'abc.def', '123.', '1e9.AAAA', `${Date.now() + 1000}.!!!`]) {
      assert.equal(await verificaToken(SEGRETO, rifiuto), false, rifiuto);
    }
  });

  test('il cookie è HttpOnly, Secure e SameSite=Strict', async () => {
    const intestazione = intestazioneCookie(await creaToken(SEGRETO, Date.now() + 1000));
    for (const atteso of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/']) {
      assert.ok(intestazione.includes(atteso), `manca ${atteso}`);
    }
  });

  test('uscire scrive un cookie già scaduto', () => {
    assert.ok(intestazioneCookie('').includes('Max-Age=0'));
  });

  test('il cookie si legge anche in mezzo ad altri', () => {
    const r = new Request(ORIGINE, { headers: { Cookie: `altro=1; ${NOME_COOKIE}=xyz; ancora=2` } });
    assert.equal(leggiCookie(r), 'xyz');
    assert.equal(leggiCookie(new Request(ORIGINE)), '');
  });
});

describe('il confronto delle credenziali', () => {
  test('riconosce uguale e diverso', async () => {
    assert.equal(await confrontoCostante('abc', 'abc'), true);
    assert.equal(await confrontoCostante('abc', 'abd'), false);
    assert.equal(await confrontoCostante('abc', 'abcd'), false);
    assert.equal(await confrontoCostante('', ''), true);
  });

  test("l'email passa anche con maiuscole e spazi, la password no", async () => {
    assert.equal(
      (await verificaCredenziali(AMBIENTE, '  Dave@ProjectUne.IT ', AMBIENTE.ADMIN_PASSWORD)).esito,
      'ok'
    );
    assert.equal(
      (await verificaCredenziali(AMBIENTE, AMBIENTE.ADMIN_EMAIL, ' cavallo-batteria-graffetta-corretto'))
        .esito,
      'rifiutato'
    );
  });

  test('se manca una variabile lo dice, e dice quale', async () => {
    for (const [nome, atteso] of [
      ['ADMIN_EMAIL', 'ADMIN_EMAIL'],
      ['ADMIN_PASSWORD', 'ADMIN_PASSWORD'],
      ['ADMIN_SESSION_SECRET', 'ADMIN_SESSION_SECRET'],
    ] as const) {
      const parziale = { ...AMBIENTE, [nome]: '' };
      const esito = await verificaCredenziali(parziale, AMBIENTE.ADMIN_EMAIL, AMBIENTE.ADMIN_PASSWORD);
      assert.equal(esito.esito, 'non-configurato');
      assert.equal(esito.esito === 'non-configurato' ? esito.variabile : '', atteso);
    }
  });

  test('un segreto troppo corto è trattato come assente', async () => {
    const esito = await verificaCredenziali(
      { ...AMBIENTE, ADMIN_SESSION_SECRET: 'corto' },
      AMBIENTE.ADMIN_EMAIL,
      AMBIENTE.ADMIN_PASSWORD
    );
    assert.equal(esito.esito, 'non-configurato');
  });

  test('valori non testuali o smisurati sono rifiutati senza guardarli', async () => {
    for (const cattivo of [null, 42, {}, [], 'x'.repeat(300)]) {
      assert.equal((await verificaCredenziali(AMBIENTE, cattivo, AMBIENTE.ADMIN_PASSWORD)).esito, 'rifiutato');
      assert.equal((await verificaCredenziali(AMBIENTE, AMBIENTE.ADMIN_EMAIL, cattivo)).esito, 'rifiutato');
    }
  });
});

describe('il controllo di origine', () => {
  test('passa solo con origine giusta e marcatore del pannello', () => {
    assert.equal(origineValida(richiesta({})), true);
    assert.equal(origineValida(richiesta({}, { origine: 'https://sito-ostile.example' })), false);
    assert.equal(origineValida(richiesta({}, { origine: null })), false);
    assert.equal(origineValida(richiesta({}, { marcatore: false })), false);
  });
});

describe('entrare e uscire', () => {
  test('le credenziali giuste aprono e consegnano un biglietto valido', async () => {
    azzeraTentativi();
    const risposta = await gestisciLogin(
      richiesta({ username: AMBIENTE.ADMIN_EMAIL, password: AMBIENTE.ADMIN_PASSWORD }),
      AMBIENTE
    );
    assert.equal(risposta.status, 200);
    assert.deepEqual(await risposta.json(), { username: AMBIENTE.ADMIN_EMAIL });
    assert.equal(await verificaToken(SEGRETO, biglietto(risposta)), true);
  });

  test('email giusta e password sbagliata danno lo stesso errore di email sbagliata', async () => {
    azzeraTentativi();
    const a = await gestisciLogin(richiesta({ username: AMBIENTE.ADMIN_EMAIL, password: 'no' }), AMBIENTE);
    azzeraTentativi();
    const b = await gestisciLogin(richiesta({ username: 'altro@esempio.it', password: 'no' }), AMBIENTE);
    assert.equal(a.status, 401);
    assert.equal(b.status, 401);
    assert.deepEqual(await a.json(), await b.json());
  });

  test('una richiesta da un altro sito è respinta prima di guardare la password', async () => {
    azzeraTentativi();
    const risposta = await gestisciLogin(
      richiesta(
        { username: AMBIENTE.ADMIN_EMAIL, password: AMBIENTE.ADMIN_PASSWORD },
        { origine: 'https://sito-ostile.example' }
      ),
      AMBIENTE
    );
    assert.equal(risposta.status, 403);
    assert.equal(risposta.headers.get('set-cookie'), null);
  });

  test('il metodo GET non entra', async () => {
    const risposta = await gestisciLogin(new Request(`${ORIGINE}/__admin/auth/login`), AMBIENTE);
    assert.equal(risposta.status, 405);
  });

  test('dopo cinque tentativi sbagliati blocca, e dopo dieci minuti riapre', async () => {
    azzeraTentativi();
    const adesso = Date.now();
    const sbagliata = () =>
      gestisciLogin(richiesta({ username: AMBIENTE.ADMIN_EMAIL, password: 'no' }), AMBIENTE, adesso);
    for (let i = 0; i < MAX_TENTATIVI; i += 1) assert.equal((await sbagliata()).status, 401);
    assert.equal((await sbagliata()).status, 429);

    // Anche con le credenziali giuste, finché il blocco dura.
    const giusta = await gestisciLogin(
      richiesta({ username: AMBIENTE.ADMIN_EMAIL, password: AMBIENTE.ADMIN_PASSWORD }),
      AMBIENTE,
      adesso
    );
    assert.equal(giusta.status, 429);

    const dopo = await gestisciLogin(
      richiesta({ username: AMBIENTE.ADMIN_EMAIL, password: AMBIENTE.ADMIN_PASSWORD }),
      AMBIENTE,
      adesso + BLOCCO_MS + 1
    );
    assert.equal(dopo.status, 200);
  });

  test('un accesso riuscito azzera il conteggio dei tentativi', async () => {
    azzeraTentativi();
    const adesso = Date.now();
    for (let i = 0; i < MAX_TENTATIVI - 1; i += 1) {
      await gestisciLogin(richiesta({ username: AMBIENTE.ADMIN_EMAIL, password: 'no' }), AMBIENTE, adesso);
    }
    await gestisciLogin(
      richiesta({ username: AMBIENTE.ADMIN_EMAIL, password: AMBIENTE.ADMIN_PASSWORD }),
      AMBIENTE,
      adesso
    );
    for (let i = 0; i < MAX_TENTATIVI; i += 1) {
      const r = await gestisciLogin(
        richiesta({ username: AMBIENTE.ADMIN_EMAIL, password: 'no' }),
        AMBIENTE,
        adesso
      );
      assert.equal(r.status, 401);
    }
  });

  test('senza le variabili impostate risponde 503 e nomina quella mancante', async () => {
    azzeraTentativi();
    const risposta = await gestisciLogin(
      richiesta({ username: 'x@y.it', password: 'z' }),
      { ...AMBIENTE, ADMIN_PASSWORD: '' }
    );
    assert.equal(risposta.status, 503);
    assert.match((await risposta.json() as { error: string }).error, /ADMIN_PASSWORD/);
  });

  test('uscire cancella il cookie', () => {
    const risposta = gestisciLogout(richiesta({}));
    assert.equal(risposta.status, 200);
    assert.ok((risposta.headers.get('set-cookie') ?? '').includes('Max-Age=0'));
  });

  test('cambiare password da qui non si può, e il messaggio spiega dove si fa', async () => {
    const risposta = gestisciCambioCredenziali();
    assert.equal(risposta.status, 403);
    assert.match((await risposta.json() as { error: string }).error, /impostazioni del sito/);
  });
});

describe('chi sono e cosa posso scrivere', () => {
  test('con un biglietto valido la sessione risponde con l\'email', async () => {
    const token = await creaToken(SEGRETO, Date.now() + 1000);
    const risposta = await gestisciSessione(richiesta({}, { cookie: token }), AMBIENTE);
    assert.equal(risposta.status, 200);
    assert.deepEqual(await risposta.json(), { username: AMBIENTE.ADMIN_EMAIL });
  });

  test('senza biglietto la sessione risponde 401 e pulisce il cookie', async () => {
    const risposta = await gestisciSessione(richiesta({}), AMBIENTE);
    assert.equal(risposta.status, 401);
    assert.ok((risposta.headers.get('set-cookie') ?? '').includes('Max-Age=0'));
  });

  test('il controllo per le funzioni di scrittura lascia passare solo chi è entrato', async () => {
    const token = await creaToken(SEGRETO, Date.now() + 1000);
    assert.equal(await richiediSessione(richiesta({}, { cookie: token }), AMBIENTE), null);
    assert.equal((await richiediSessione(richiesta({}), AMBIENTE))?.status, 401);
    assert.equal((await richiediSessione(richiesta({}, { cookie: 'inventato' }), AMBIENTE))?.status, 401);
  });

  test('con biglietto valido ma origine estranea la scrittura è comunque respinta', async () => {
    const token = await creaToken(SEGRETO, Date.now() + 1000);
    const risposta = await richiediSessione(
      richiesta({}, { cookie: token, origine: 'https://sito-ostile.example' }),
      AMBIENTE
    );
    assert.equal(risposta?.status, 403);
  });
});
