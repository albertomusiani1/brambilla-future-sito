import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir, readFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { existsSync } from 'node:fs';
const base = process.argv[2] ?? 'http://localhost:4321';

// Stesso criterio di scripts/check-responsive.mjs: se la macchina ha gia' un
// Chromium (gli ambienti CI lo hanno) si usa quello. Senza questo, il
// controllo gira solo dove e' installato Edge, e in CI non parte proprio.
const chromiumDiSistema = process.env['CHROME_PATH'] ?? '/opt/pw-browsers/chromium';
const browser = existsSync(chromiumDiSistema)
  ? await chromium.launch({ headless: true, executablePath: chromiumDiSistema, args: ['--no-sandbox', '--disable-dev-shm-usage'] })
  : await chromium.launch({ headless: true, channel: process.env.ADMIN_BROWSER ?? 'msedge' });
const uploaded = [];
let context;
let testStarted=false;
try {
  context = await browser.newContext();
  const external = [];
  await context.route('**/*', route => {
    if (new URL(route.request().url()).origin !== new URL(base).origin) { external.push(route.request().url()); return route.abort(); }
    return route.continue();
  });
  const page = await context.newPage();
  const settled = () => page.waitForFunction(() => document.querySelector('#workspace')?.getAttribute('aria-busy') !== 'true');
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  page.on('response',async response=>{if(response.url().endsWith('/__admin/site') && response.status()>=400)console.error('Salvataggio admin:',response.status(),await response.text());});
  page.on('response', async r => { if (r.url().endsWith('/__admin/upload') && r.status() === 201) uploaded.push((await r.json()).path); });
  await page.goto(`${base}/admin/progetti`);
  assert.equal(new URL(page.url()).pathname,'/admin');
  const noSession=await context.request.post(`${base}/__admin/upload`,{headers:{Origin:base,'X-Projectune-Admin':'local-upload'}});assert.equal(noSession.status(),401);
  await page.locator('#login-form [name=username]').fill(process.env.ADMIN_TEST_USERNAME ?? 'admin');
  await page.locator('#login-form [name=password]').fill('password-errata');
  await page.locator('#login-form button[type=submit]').click();
  await settled();
  await page.waitForFunction(()=>document.querySelector('#login-error').textContent.includes('non corretti'));
  await page.locator('#login-form [name=password]').fill(process.env.ADMIN_TEST_PASSWORD ?? 'password');
  await page.locator('#login-form button[type=submit]').click();
  await settled();
  await page.waitForURL('**/admin/dashboard');
  const current=await context.request.get(`${base}/__admin/site`);
  assert.equal((await current.json()).atBaseline,true,'Test requires the restored baseline. Reset the site before running this test.');
  testStarted=true;
  assert.equal((await context.cookies()).find(c=>c.name==='projectune_admin').httpOnly,true);
  await page.locator('#periodo').selectOption({ label: 'Ultimi 7 giorni' });
  assert.match(await page.locator('#analytics-status').textContent(), /Analytics non configurato.*7 giorni/);
  assert.equal(await page.locator('#lista-progetti').count(), 0, 'dashboard separated from content');
  await page.getByRole('link', {name:'02 Progetti e committenti'}).click();
  await settled();
  await page.locator('#lista-progetti .row').first().waitFor();
  assert.equal(await page.locator('#lista-progetti .row').count(), 6);
  assert.equal(await page.locator('#lista-progetti input[type=checkbox],#lista-committenti input[type=checkbox]').count(),0);
  assert.equal(await page.locator('#form-progetto').isVisible(), false);
  await page.locator('#nuovo-progetto').click();
  await settled();
  const pf = page.locator('#form-progetto');
  await pf.locator('[name=titolo]').first().fill('Progetto di prova locale');
  await pf.locator('[name=descrizioneBreve]').fill('Descrizione sufficientemente lunga per verificare il prototipo locale.');
  await pf.locator('[name=body]').fill('## Contenuto\n**Contenuto pubblicato di prova locale.**');
  await page.locator('#select-committente').selectOption('__new__');
  const cf = page.locator('#form-committente');
  assert.equal(await page.locator('#editor-progetto').evaluate(e=>e.open), true);
  await cf.locator('[name=nome]').fill('Cliente di prova locale');
  await cf.locator('[name=visibile]').check();
  await settled();
  await page.locator('#upload-logo').setInputFiles('public/modelli/puleggia-dentata.png');
  await page.waitForFunction(() => document.querySelector('#form-committente [name=logo]').value.startsWith('/uploads/admin/'));
  await cf.locator('button[type=submit]').click();
  await settled();
  assert.equal(await page.locator('#editor-committente').evaluate(e=>e.open), false);
  assert.equal(await page.locator('#select-committente').inputValue(), 'cliente-di-prova-locale');
  assert.equal(await pf.locator('[name=titolo]').first().inputValue(), 'Progetto di prova locale');
  await page.locator('#upload-immagine').setInputFiles('public/modelli/puleggia-dentata.png');
  await page.waitForFunction(() => document.querySelector('#form-progetto [name=immagine]').value.startsWith('/uploads/admin/'));
  await page.locator('#thumb-immagine button').click();
  await settled();
  assert.equal(await page.locator('#asset-viewer').evaluate(e=>e.open),true);
  await page.mouse.click(5,5);
  await settled();
  assert.equal(await page.locator('#asset-viewer').evaluate(e=>e.open),false);
  assert.equal(await pf.locator('[name=immagineAlt]').getAttribute('minlength'),null);
  assert.equal(await pf.locator('[name=immagineAlt]').inputValue(),'');
  await page.locator('#aggiungi-disegno').click();
  await settled();
  const attachment = page.locator('#disegni fieldset');
  await attachment.locator('[name=titolo]').fill('Modello di prova');
  await attachment.locator('[name=tipo]').selectOption('modello3d');
  await attachment.locator('input[type=file]').first().setInputFiles('public/modelli/puleggia-dentata.stl');
  await page.waitForFunction(() => document.querySelector('#disegni [name=file]').value.startsWith('/uploads/admin/'));
  await pf.locator('[name=azione][value=bozza]').click();
  await settled();
  assert.match(await page.locator('#errori-progetto').textContent(), /anteprima/);
  await attachment.locator('input[type=file]').nth(1).setInputFiles('public/modelli/puleggia-dentata.png');
  await page.waitForFunction(() => document.querySelector('#disegni [name=anteprima]').value.startsWith('/uploads/admin/'));
  await page.locator('#anteprima').click();
  await settled();
  assert.equal(await page.locator('#preview').evaluate(e => e.open), true);
  assert.equal(await page.locator('#preview-content script').count(), 0);
  await page.locator('#chiudi-preview').click();
  await settled();
  await pf.locator('[name=azione][value=bozza]').click();
  await settled();
  assert.equal(await page.locator('#editor-progetto').evaluate(e => e.open), false);
  assert.equal(await page.locator('#lista-progetti .row').count(), 7);
  await page.reload();
  await page.locator('#lista-progetti .row').first().waitFor();
  const testRow = page.locator('#lista-progetti .row').filter({hasText:'Progetto di prova locale'});
  assert.match(await testRow.textContent(), /Bozza/);
  await testRow.getByRole('button', {name:'Modifica'}).click();
  await settled();
  assert.equal(await pf.locator('[name=inEvidenza]').isDisabled(),true);
  await page.locator('#chiudi-progetto').click();
  await settled();
  await page.locator('#ordine-progetti').click();
  await settled();
  assert.equal(await page.locator('#lista-ordine input[type=checkbox]:checked').count(),3);
  assert.equal(await page.locator('#lista-ordine input[type=checkbox]:not(:checked):not(:disabled)').count(),0);
  await page.locator('#lista-ordine .row').first().getByLabel('In home',{exact:true}).uncheck();
  await settled();
  await page.locator('#fine-ordine-progetti').click();
  await settled();
  await testRow.getByRole('button', {name:'Modifica'}).click();
  await settled();
  await pf.locator('[name=inEvidenza]').check();
  await settled();
  if(process.env.ADMIN_TEST_HOLD_MS){
    console.log('Verifica sessione: editor aperto oltre il precedente timeout.');
    await new Promise(resolve=>setTimeout(resolve,Number(process.env.ADMIN_TEST_HOLD_MS)));
    assert.equal((await context.request.get(`${base}/__admin/auth/session`)).status(),200,'session survives while the editor is open');
  }
  await pf.locator('[name=azione][value=pubblicato]').click();
  await settled();
  assert.equal(await page.locator('#conferma').evaluate(e=>e.open),true);
  await page.locator('#conferma').getByRole('button',{name:'Pubblica',exact:true}).click();
  await settled();
  const publicCheck=await context.newPage();
  await publicCheck.goto(`${base}/progetti/progetto-di-prova-locale`);
  await publicCheck.getByRole('heading',{name:'Progetto di prova locale',exact:true}).waitFor();
  assert.equal(await publicCheck.getByText('Cliente di prova locale',{exact:true}).count(),1);
  assert.equal(await publicCheck.locator('.progetto__copertina img, img[alt="Progetto di prova locale"]').count()>0,true,'automatic alt fallback');
  await publicCheck.close();
  await page.locator('#ordine-progetti').click();
  await settled();
  const orderRow = page.locator('#lista-ordine .row').filter({hasText:'Progetto di prova locale'});
  await orderRow.locator('input[type=number]').fill('1');
  await orderRow.getByRole('button', {name:'Applica', exact:true}).click();
  await settled();
  assert.match(await page.locator('#lista-ordine .row').first().textContent(), /Progetto di prova locale/);
  assert.match(await page.locator('#home-preview li').first().textContent(), /Progetto di prova locale/);
  await page.getByRole('button', {name:'Sposta giù Progetto di prova locale', exact:true}).click();
  await settled();
  assert.match(await page.locator('#lista-ordine .row').nth(1).textContent(), /Progetto di prova locale/);
  await page.locator('#lista-ordine .row').nth(1).dragTo(page.locator('#lista-ordine .row').first());
  await settled();
  assert.match(await page.locator('#lista-ordine .row').first().textContent(), /Progetto di prova locale/);
  await page.locator('#fine-ordine-progetti').click();
  await settled();
  await page.locator('#ordine-committenti').click();
  await settled();
  const clientHomeChecks=page.locator('#lista-ordine-committenti label').filter({hasText:/^In home$/}).locator('input');
  assert.equal(await clientHomeChecks.count(),13);
  assert.equal(await clientHomeChecks.evaluateAll(inputs=>inputs.filter(i=>i.checked).length),7);
  const clientOrder = page.locator('#lista-ordine-committenti .row').filter({hasText:'Cliente di prova locale'});
  await clientOrder.locator('input[type=number]').fill('1');
  await clientOrder.getByRole('button',{name:'Applica',exact:true}).click();
  await settled();
  assert.match(await page.locator('#lista-committenti .row').first().textContent(), /Cliente di prova locale/);
  await page.locator('#lista-ordine-committenti .row').first().dragTo(page.locator('#lista-ordine-committenti .row').nth(1));
  await settled();
  assert.match(await page.locator('#lista-committenti .row').nth(1).textContent(), /Cliente di prova locale/);
  await page.locator('#fine-ordine-committenti').click();
  await settled();
  const clientRow = page.locator('#lista-committenti .row').filter({hasText:'Cliente di prova locale'});
  await clientRow.getByRole('button',{name:'Modifica'}).click();
  await settled();
  assert.equal(await cf.locator('[name=inHome]').isDisabled(),true,'eighth visible client cannot enter home');
  await cf.locator('[name=visibile]').uncheck();
  await settled();
  assert.equal(await cf.locator('[name=inHome]').isChecked(),false);
  await cf.getByRole('button',{name:'Salva committente',exact:true}).click();
  await settled();
  await page.locator('#ordine-committenti').click();
  await settled();
  const firstClientOrder=page.locator('#lista-ordine-committenti .row').first();
  await firstClientOrder.getByLabel('In home',{exact:true}).uncheck();
  await settled();
  const testClientOrder=page.locator('#lista-ordine-committenti .row').filter({hasText:'Cliente di prova locale'});
  assert.equal(await testClientOrder.getByLabel('In home',{exact:true}).isDisabled(),true,'hidden client cannot enter home even with space');
  await testClientOrder.getByLabel('Visibile nel sito',{exact:true}).check();
  await settled();
  await testClientOrder.getByLabel('In home',{exact:true}).check();
  await settled();
  assert.equal(await page.locator('#lista-ordine-committenti label').filter({hasText:/^In home$/}).locator('input').evaluateAll(inputs=>inputs.filter(i=>i.checked).length),7);
  await testClientOrder.getByLabel('Visibile nel sito',{exact:true}).uncheck();
  await settled();
  assert.equal(await testClientOrder.getByLabel('In home',{exact:true}).isChecked(),false);
  await page.locator('#fine-ordine-committenti').click();
  await settled();
  await clientRow.getByRole('button',{name:'Modifica'}).click();
  await settled();
  assert.equal(await cf.locator('[name=visibile]').isChecked(),false);
  await page.locator('#chiudi-committente').click();
  await settled();
  await page.locator('#nuovo-progetto').click();
  await settled();
  const beforeScroll=await page.locator('#chiudi-progetto').boundingBox();
  await page.locator('#editor-progetto').evaluate(e=>{e.scrollTop=e.scrollHeight;});
  const afterScroll=await page.locator('#chiudi-progetto').boundingBox();
  assert.ok(Math.abs(beforeScroll.y-afterScroll.y)<2,'close button remains anchored while scrolling');
  assert.equal(await page.locator('#chiudi-progetto').evaluate(e=>document.elementFromPoint(e.getBoundingClientRect().x+20,e.getBoundingClientRect().y+20)===e),true,'close button stays clickable');
  await page.locator('#editor-progetto').evaluate(e=>{e.scrollTop=0;});
  assert.equal(await pf.locator('[name=immagine]').inputValue(),'');
  assert.equal(await pf.locator('input[name=id]').isVisible(),false);
  await pf.locator('[name=titolo]').first().fill('Modifica non salvata');
  await page.mouse.click(5,5);
  await settled();
  assert.equal(await page.locator('#conferma').evaluate(e=>e.open),true);
  await page.locator('#conferma').getByRole('button',{name:'Continua a modificare',exact:true}).click();
  await settled();
  assert.equal(await pf.locator('[name=titolo]').first().inputValue(),'Modifica non salvata');
  await page.locator('#chiudi-progetto').click();
  await settled();
  await page.locator('#conferma').getByRole('button',{name:'Chiudi senza salvare',exact:true}).click();
  await settled();
  await testRow.getByRole('button',{name:'Modifica'}).click();
  await settled();
  await pf.locator('[name=titolo]').first().fill('Progetto di prova locale aggiornato');
  await page.locator('#chiudi-progetto').click();
  await settled();
  await page.locator('#conferma').getByRole('button',{name:'Salva bozza',exact:true}).click();
  await settled();
  assert.equal(await page.locator('#editor-progetto').evaluate(e=>e.open),false);
  const saved = await page.evaluate(()=>JSON.parse(localStorage.getItem('projectune-admin-prototipo-v1')));
  assert.equal(saved.progetti.find(p=>p.data.titolo==='Progetto di prova locale aggiornato').id,'progetto-di-prova-locale');
  const publishedFixture=saved.pubblicati.find(p=>p.id==='progetto-di-prova-locale');
  await testRow.getByRole('button',{name:'Modifica'}).click();
  await settled();
  assert.equal(await page.locator('#editor-draft').isVisible(),true);
  await page.locator('#ripristina-pubblicato').click();
  await settled();
  await page.locator('#conferma').getByRole('button',{name:'Annulla',exact:true}).last().click();
  await settled();
  assert.equal(await pf.locator('[name=titolo]').first().inputValue(),'Progetto di prova locale aggiornato');
  await page.locator('#ripristina-pubblicato').click();
  await settled();
  await page.locator('#conferma').getByRole('button',{name:'Ripristina e cancella bozza'}).click();
  await settled();
  assert.equal(await pf.locator('[name=titolo]').first().inputValue(),'Progetto di prova locale');
  assert.equal(await page.locator('#editor-draft').isVisible(),false);
  assert.equal(await page.locator('#ripristina-pubblicato').isVisible(),false);
  const restored=await page.evaluate(()=>JSON.parse(localStorage.getItem('projectune-admin-prototipo-v1')).progetti.find(p=>p.id==='progetto-di-prova-locale'));
  assert.deepEqual(restored,publishedFixture,'restore retains all published fields, body and files');
  await page.locator('#chiudi-progetto').click();
  await settled();
  // A new unpublished draft has no publication to restore.
  await page.locator('#nuovo-progetto').click();
  await settled();
  await pf.locator('[name=titolo]').first().fill('Bozza progetto nuovo');
  await pf.locator('[name=descrizioneBreve]').fill('Descrizione di prova per una nuova bozza senza versione pubblicata.');
  await pf.locator('[name=azione][value=bozza]').click();
  await settled();
  await page.locator('#lista-progetti .row').filter({hasText:'Bozza progetto nuovo'}).getByRole('button',{name:'Modifica'}).click();
  await settled();
  assert.equal(await page.locator('#editor-draft').isVisible(),true);
  assert.equal(await page.locator('#ripristina-pubblicato').isVisible(),false);
  assert.match(await page.locator('#draft-restore-help').textContent(),/non ha ancora una versione pubblicata/);
  await page.locator('#chiudi-progetto').click();
  await settled();
  // An existing website project restores the original copy supplied by Astro.
  const websiteFixture=saved.pubblicati.find(p=>p.id==='banco-prova-tenuta');
  const websiteRow=page.locator('#lista-progetti .row').filter({hasText:websiteFixture.data.titolo});
  await websiteRow.getByRole('button',{name:'Modifica'}).click();
  await settled();
  await pf.locator('[name=body]').fill('Una modifica che deve essere scartata.');
  await pf.locator('[name=azione][value=bozza]').click();
  await settled();
  await page.reload();
  await websiteRow.getByRole('button',{name:'Modifica'}).click();
  await settled();
  assert.equal(await page.locator('#editor-draft').isVisible(),true);
  await page.locator('#ripristina-pubblicato').click();
  await settled();
  await page.locator('#conferma').getByRole('button',{name:'Ripristina e cancella bozza'}).click();
  await settled();
  const restoredWebsite=await page.evaluate(()=>JSON.parse(localStorage.getItem('projectune-admin-prototipo-v1')).progetti.find(p=>p.id==='banco-prova-tenuta'));
  assert.deepEqual(restoredWebsite,websiteFixture);
  await page.locator('#chiudi-progetto').click();
  await settled();
  await page.locator('#apri-credenziali').click();
  await settled();
  const credentialForm=page.locator('#credentials-form');
  await credentialForm.locator('[name=currentPassword]').fill('non-corretta');
  await credentialForm.locator('[name=username]').fill('giorgio');
  await credentialForm.locator('[name=password]').fill('nuova-password');
  await credentialForm.locator('[name=repeat]').fill('nuova-password');
  await credentialForm.getByRole('button',{name:'Aggiorna credenziali'}).click();
  await settled();
  await page.waitForFunction(()=>document.querySelector('#credentials-error').textContent.includes('non corretta'));
  await page.locator('#credenziali [data-close]').click();
  await settled();
  await page.locator('#conferma').getByRole('button',{name:'Chiudi senza salvare'}).click();
  await settled();
  const sensitive = await context.request.get(`${base}/@fs/${path.resolve('.admin-local/credentials.json').replaceAll('\\','/')}`);
  assert.equal(sensitive.status(),403,'credentials cannot be served by Vite');
  for (const width of [360,768,1280]) {
    await page.setViewportSize({width,height:900});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `overflow at ${width}px`);
  }
  await page.evaluate(() => scrollTo(0,0));
  await mkdir('reports', {recursive:true});
  await page.screenshot({path:'reports/admin-desktop.png',fullPage:true});
  assert.equal(uploaded.length,4);
  for (const upload of uploaded) {
    const response = await context.request.get(`${base}${upload}`); assert.equal(response.status(),200);
    assert.ok((await readFile(path.join('public',upload))).length > 0);
  }
  const denied = await context.request.post(`${base}/__admin/upload`,{headers:{Origin:'https://example.invalid','X-Projectune-Admin':'local-upload'},multipart:{kind:'image',file:{name:'bad.png',mimeType:'image/png',buffer:Buffer.from('bad')}}});
  assert.equal(denied.status(),403);
  const invalid = await context.request.post(`${base}/__admin/upload`,{headers:{Origin:base,'X-Projectune-Admin':'local-upload'},multipart:{kind:'image',file:{name:'bad.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg><script>alert(1)</script></svg>')}}});
  assert.equal(invalid.status(),400);
  await page.goto(`${base}/progetti/progetto-di-prova-locale`);
  assert.equal(await page.getByRole('heading',{name:'Progetto di prova locale',exact:true}).count(),1);
  assert.equal(await page.getByText('Contenuto pubblicato di prova locale.',{exact:true}).count(),1,await page.locator('main').innerText());
  assert.equal(await page.locator('body.admin').count(), 0);
  assert.deepEqual(errors, []); assert.deepEqual(external, []);
  // Un file per pagina: la build scrive admin.html, non admin/index.html
  // (vedi build.format in astro.config.mjs).
  //
  // NOTA SU UN CONTROLLO CAMBIATO (1 dicembre 2026).
  // Qui si pretendeva che la pagina costruita dicesse "Prototipo
  // amministrativo disattivato": nel disegno originale l'area riservata
  // esisteva solo in locale. Il proprietario ha poi chiesto il contrario —
  // vederla online e farla evolvere — e da allora la build mostra la
  // schermata di accesso. Il controllo e' stato aggiornato, non tolto.
  //
  // La meta' che conta non e' cambiata ed e' rimasta: nella pagina pubblicata
  // NON deve finire `admin-seed`, cioe' i contenuti veri del sito incorporati
  // nell'HTML. Quello sarebbe servire l'archivio a chiunque passi di li',
  // login o non login.
  for (const file of ['dist/admin.html','dist/admin/dashboard.html','dist/admin/progetti.html']) {
    const built = await readFile(file,'utf8');
    assert.ok(!/ADMIN_EMAIL|ADMIN_PASSWORD|ADMIN_SESSION_SECRET/.test(built), `${file}: nessuna credenziale deve comparire nella pagina`);
    // Il seme della pagina pubblicata non deve contenere NIENTE che non sia
    // gia' visibile sul sito: ne' bozze, ne' committenti nascosti.
    const seme = /data-seed="([^"]*)"/.exec(built);
    if (seme) {
      const dati = JSON.parse(seme[1].replaceAll('&quot;','"').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&#39;',"'"));
      const bozze = (dati.progetti ?? []).filter((p) => p.stato !== 'pubblicato').map((p) => p.id);
      const nascosti = (dati.committenti ?? []).filter((c) => !c.visibile).map((c) => c.id);
      assert.deepEqual(bozze, [], `${file}: bozze non pubblicate finite in una pagina pubblica`);
      assert.deepEqual(nascosti, [], `${file}: committenti nascosti finiti in una pagina pubblica`);
    }
  }
  // La porta d'ingresso mostra la schermata di accesso.
  assert.match(await readFile('dist/admin.html','utf8'), /id="login-form"/);
  await page.goto(`${base}/admin/progetti`);
  await page.locator('#lista-progetti .row').first().waitFor();
  const publicHome=await context.newPage();await publicHome.goto(base);
  const publicList=await context.newPage();await publicList.goto(`${base}/progetti`);
  assert.equal(await publicHome.getByRole('heading',{name:'Progetto di prova locale',exact:true}).count(),1);
  assert.equal(await publicList.locator('[data-elenco] > li').count(),7);
  await page.locator('#reset-sito').click();
  await page.locator('#conferma').getByRole('button',{name:'Ripristina sito',exact:true}).click();
  await page.waitForFunction(()=>document.querySelectorAll('#lista-progetti .row').length===6);
  const snapshot=JSON.parse(await readFile('.admin-local/site-baseline.json','utf8'));
  assert.equal(await readFile('src/lib/committenti.ts','utf8'),snapshot.clientsSource);
  assert.equal(await readFile('src/content.config.ts','utf8'),snapshot.configSource);
  for(const [name,text] of Object.entries(snapshot.files))assert.equal(await readFile(path.join('src/content/progetti',name),'utf8'),text);
  await assert.rejects(readFile('src/content/progetti/progetto-di-prova-locale.md'),{code:'ENOENT'});
  assert.equal((await (await context.request.get(`${base}/__admin/site`)).json()).atBaseline,true);
  await publicHome.getByText('AZ Vacuum',{exact:true}).waitFor();
  await publicHome.getByRole('heading',{name:'Progetto di prova locale',exact:true}).waitFor({state:'detached'});
  await publicList.waitForFunction(()=>document.querySelectorAll('[data-elenco] > li').length===6);
  assert.equal((await context.request.get(`${base}/progetti/progetto-di-prova-locale`)).status(),404);
  assert.equal(await publicHome.locator('.clienti > li').count(),7);
  await publicHome.close();await publicList.close();
  await page.goto(`${base}/admin/dashboard`);
  await page.locator('#logout').click(); await page.waitForURL('**/admin');
  await settled();
  await page.goto(`${base}/admin/dashboard`); assert.equal(new URL(page.url()).pathname,'/admin');
  console.log('Admin: pubblicazione sul sito localhost, nuovi committenti, bozze private, ripristino pubblicazione e reset esatto del sito verificati, oltre a login, popup, upload e ordinamento.');
} finally {
  if(testStarted && context){
    await context.request.post(`${base}/__admin/auth/login`,{headers:{Origin:base,'X-Projectune-Admin':'local-auth'},data:{username:process.env.ADMIN_TEST_USERNAME ?? 'admin',password:process.env.ADMIN_TEST_PASSWORD ?? 'password'}});
    const current=await (await context.request.get(`${base}/__admin/site`)).json();
    const reset=await context.request.post(`${base}/__admin/site`,{headers:{Origin:base,'X-Projectune-Admin':'local-site'},data:{action:'reset',revision:current.revision}});
    assert.equal(reset.status(),200,'test cleanup restores baseline');
  }
  await browser.close();
  // Remove only generated fixture uploads inside the project; never user uploads.
  for (const upload of uploaded) if (/^\/uploads\/admin\/[a-f0-9-]+\.(png|stl)$/.test(upload)) await unlink(path.join('public',upload)).catch(e=>{if(e.code!=='ENOENT')throw e;});
}



