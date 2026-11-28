// Avisos en el móvil (diseño sencillo): dos móviles (Marta = A, Sergio = B) contra un servidor local
// que usa la misma lógica que las funciones de Netlify. La suscripción push se simula.
// node test_avisos_app.js   (necesita node build.js netlify nuevo)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const DIR = path.join(__dirname, 'netlify-nuevo');
const OUT = '/home/claude/work';
fs.mkdirSync(OUT, { recursive: true });
const EJ = fs.readFileSync(path.join(__dirname, 'data/ejemplo.json'), 'utf8');

(async () => {
  const L = await import('./lib-avisos/logica.mjs');
  const store = L.almacenMemoria();
  const pushes = [];
  let ahora = new Date('2026-12-04T10:00:00Z');
  const deps = { store, env: { FAMILIA_CODIGO: 'casa-2026', VAPID_PUBLICA: 'BPaRiNdg0Yk5Hs0Y8d2WvF9sZr2c4rCwH2pZy1oQd6m3mG7sYQ0x9dJ0q1o2p3q4r5s6t7u8v9w0x1y2z3A4B5C6' }, ahora: () => ahora, push: async (sub, p) => { pushes.push({ a: sub.endpoint, ...p }); } };
  const srv = http.createServer(async (q, r) => {
    const u = new URL(q.url, 'http://x');
    if (u.pathname.startsWith('/api/avisos/')) {
      let body = '';
      for await (const ch of q) body += ch;
      const res = await L.manejarApi({ metodo: q.method, ruta: u.pathname.replace('/api/avisos/', ''), cuerpo: body ? JSON.parse(body) : {}, query: Object.fromEntries(u.searchParams), codigo: q.headers['x-familia'] }, deps);
      r.writeHead(res.status, { 'content-type': 'application/json' }); r.end(JSON.stringify(res.json)); return;
    }
    const f = path.join(DIR, u.pathname === '/' ? 'index.html' : u.pathname);
    fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); r.end(b); });
  }).listen(8766);

  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  async function movil(nombre) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, acceptDownloads: true });
    await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: '' }));
    await ctx.route('**/sw.js', (r) => r.fulfill({ status: 404, body: '' }));
    await ctx.addInitScript(({ ej, nombre }) => {
      if (!localStorage.getItem('sff4.datos')) { localStorage.setItem('sff4.datos', ej); localStorage.setItem('sff4.copiaArchivo', ej); }
      localStorage.setItem('sff4.bienvenida', '1');
      // push simulado (en Chrome sin conexión no hay servicio de push real)
      let sub = null;
      const pm = { getSubscription: async () => sub, subscribe: async (o) => { sub = { options: o, endpoint: 'https://push.test/' + nombre, toJSON: () => ({ endpoint: 'https://push.test/' + nombre, keys: { p256dh: 'k', auth: 'a' } }), unsubscribe: async () => { sub = null; return true; } }; return sub; } };
      Object.defineProperty(navigator.serviceWorker, 'ready', { get: () => Promise.resolve({ pushManager: pm }) });
      Notification.requestPermission = async () => 'granted';
      Object.defineProperty(Notification, 'permission', { get: () => 'granted' });
      window.__insignia = null;
      navigator.setAppBadge = async (n) => { window.__insignia = n; };
      navigator.clearAppBadge = async () => { window.__insignia = 0; };
    }, { ej: EJ, nombre });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(`[${nombre}] ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/fonts|Failed to load|404/.test(m.text())) errs.push(`[${nombre}] ${m.text()}`); });
    await p.clock.setFixedTime(new Date('2026-12-04T11:00:00'));
    await p.goto('http://localhost:8766/'); await p.waitForTimeout(700);
    return { ctx, p };
  }
  const ir = (p, r) => p.evaluate((r) => window.SFFApp.ir(r), r).then(() => p.waitForTimeout(300));
  async function activar(p, persona) {
    await ir(p, 'aj-avisos');
    await p.click(`[data-act="av-persona"][data-v="${persona}"]`);
    await p.fill('[data-av-codigo]', 'casa-2026');
    await p.click('[data-act="av-activar"]');
    await p.waitForTimeout(800);
  }
  async function guardarCopia(p) {
    const dl = p.waitForEvent('download', { timeout: 4000 }).catch(() => null);
    await p.click('[data-act="guardar-cambios"]:visible'); await p.waitForTimeout(250);
    await p.click('.sheet [data-act="descargar"]');
    const d = await dl;
    await p.waitForTimeout(600);
    return d;
  }

  // ---------- 1. alta en los dos móviles ----------
  const E = await movil('marta');
  await ir(E.p, 'aj-avisos');
  await E.p.screenshot({ path: `${OUT}/av-ajustes-sin.png`, fullPage: true });
  // código equivocado
  await E.p.click('[data-act="av-persona"][data-v="A"]');
  await E.p.fill('[data-av-codigo]', 'otro');
  await E.p.click('[data-act="av-activar"]'); await E.p.waitForTimeout(500);
  assert.match(await E.p.textContent('#toast'), /código de familia no es correcto/);
  await activar(E.p, 'A');
  const cfgE = JSON.parse(await E.p.evaluate(() => localStorage.getItem('sff4.av')));
  assert.equal(cfgE.persona, 'A');
  assert.equal(pushes.pop().title, 'Avisos activados');
  await E.p.waitForTimeout(1800);
  const ag = await store.get('agenda');
  assert.ok(ag && ag.dom.length > 0, 'agenda subida');
  console.log('agenda: recibos', ag.dom.length, '· p. ej.', ag.dom[0].fecha, ag.dom[0].texto, '/', ag.dom[0].textoSin);
  console.log('agenda: pasos', ag.pasos.map((x) => `${x.fecha} ${x.texto} — ${x.detalle}`).slice(0, 3).join(' | '));
  assert.ok(ag.pasos.some((x) => x.fecha === '2027-01-02'), 'pasos por la Común (día 2)');
  await E.p.screenshot({ path: `${OUT}/av-ajustes-on.png`, fullPage: true });

  const M = await movil('sergio');
  await activar(M.p, 'B');
  assert.equal(pushes.pop().title, 'Avisos activados');

  // ---------- 2. Marta apunta dos cosas y guarda la copia ----------
  await E.p.evaluate(() => {
    const { C, cambiar } = window.SFFApp;
    cambiar((d) => {
      d.transferencias.push(C.normTransferencia({ fecha: '2026-12-04', origen: 'fondoEmergencia', destino: 'comun', importe: 200, concepto: 'Vamos justos' }));
      d.imprevistos.push(C.normImprevisto({ tipo: 'real', fecha: '2026-12-04', descripcion: 'Dentista', importe: 80, origen: [{ cuenta: 'comun', importe: 80 }], tipoGasto: 'familiar' }));
    }, 'Prueba');
  });
  const dlE = await guardarCopia(E.p);
  assert.ok(dlE, 'Marta descarga');
  const fileE = path.join(OUT, 'copia-marta.json');
  await dlE.saveAs(fileE);
  const aviso = pushes.pop();
  assert.equal(aviso.a, 'https://push.test/sergio');
  assert.equal(aviso.title, 'Marta ha guardado 2 cambios');
  console.log('aviso a Sergio:', aviso.title, '—', aviso.body, '| insignia', aviso.badge);
  assert.match(aviso.body, /Transferencia: Vamos justos 200\s€/);
  assert.equal(aviso.badge, 2);

  // ---------- 3. Sergio: pendiente de actualizar ----------
  await M.p.reload(); await M.p.waitForTimeout(900);
  await ir(M.p, 'hoy');
  assert.equal(await M.p.locator('.av-pend').count(), 1);
  console.log('Hoy de Sergio:', (await M.p.textContent('.av-pend h2')).trim());
  assert.equal(await M.p.evaluate(() => window.__insignia), 2);
  await M.p.screenshot({ path: `${OUT}/av-hoy-pendiente.png` });

  // Sergio cambia algo y quiere guardar: le frena
  await M.p.evaluate(() => { const { C, cambiar } = window.SFFApp; cambiar((d) => d.imprevistos.push(C.normImprevisto({ tipo: 'real', fecha: '2026-12-04', descripcion: 'Farmacia', importe: 12, origen: [{ cuenta: 'comun', importe: 12 }], tipoGasto: 'familiar' })), 'Prueba'); });
  await M.p.click('[data-act="guardar-cambios"]:visible'); await M.p.waitForTimeout(250);
  await M.p.click('.sheet [data-act="descargar"]'); await M.p.waitForTimeout(400);
  assert.equal((await M.p.textContent('#sheet-t')).trim(), 'Te faltan cambios');
  await M.p.screenshot({ path: `${OUT}/av-freno.png` });
  // abre el archivo de Marta desde el propio aviso → juntar
  await M.p.setInputFiles('.sheet [data-file-rapido]', fileE); await M.p.waitForTimeout(500);
  await M.p.click('.sheet [data-act="rapido-fusionar"]'); await M.p.waitForTimeout(900);
  assert.equal(await M.p.locator('.av-pend').count(), 0, 'el aviso se quita solo');
  assert.equal(await M.p.evaluate(() => window.__insignia), 0);
  const env1 = (await store.list('envio/')).length === 1 && (await store.get((await store.list('envio/'))[0]));
  assert.ok(env1.visto.B, 'confirmado en el servidor');

  // Sergio guarda: solo cuenta lo suyo (la farmacia), no lo de Marta
  const dlM = await guardarCopia(M.p);
  assert.ok(dlM, 'Sergio descarga sin freno');
  const aviso2 = pushes.pop();
  assert.equal(aviso2.a, 'https://push.test/marta');
  assert.equal(aviso2.title, 'Sergio ha guardado 1 cambio');
  console.log('aviso a Marta:', aviso2.title, '—', aviso2.body);

  // ---------- 4. Marta ve que Sergio ya tiene lo suyo y que le falta lo de Sergio ----------
  await E.p.reload(); await E.p.waitForTimeout(900);
  await ir(E.p, 'hoy');
  assert.equal(await E.p.locator('.av-pend').count(), 1);
  assert.equal(await E.p.locator('.av-mio').count(), 0);
  await ir(E.p, 'aj-avisos');
  const txt = await E.p.textContent('.card:has([data-av-pref])');
  assert.match(txt, /Sergio ya los tiene ✓/);
  // «Ya los tengo» a mano
  await ir(E.p, 'hoy');
  await E.p.click('[data-act="av-ya"]'); await E.p.click('[data-act="av-ya"]'); await E.p.waitForTimeout(400);
  assert.equal(await E.p.locator('.av-pend').count(), 0);

  // ---------- 5. preferencias y avisos programados ----------
  await ir(M.p, 'aj-avisos');
  await M.p.click('label:has([data-av-pref="sinImportes"])'); await M.p.waitForTimeout(900);
  await M.p.selectOption('[data-av-hora="horaTarde"]', '21'); await M.p.waitForTimeout(900);
  const dM = (await Promise.all((await store.list('disp/')).map((k) => store.get(k)))).find((x) => x.persona === 'B');
  assert.equal(dM.prefs.sinImportes, true);
  assert.equal(dM.prefs.horaTarde, 21);
  const ag2 = await store.get('agenda');
  const prox = ag2.dom[0];
  // víspera a las 20:00 (Marta) y 21:00 (Sergio) en Madrid
  const visp = L.sumarDias(prox.fecha, -1);
  pushes.length = 0;
  ahora = new Date(`${visp}T19:00:00Z`); await L.tareaHora(deps);
  ahora = new Date(`${visp}T20:00:00Z`); await L.tareaHora(deps);
  console.log('recibos de mañana:', pushes.map((x) => `${x.a.split('/').pop()}: ${x.title} — ${x.body}`).join(' | '));
  assert.equal(pushes.length, 2);
  assert.ok(!/€/.test(pushes.find((x) => x.a.endsWith('sergio')).body), 'Sergio sin importes');

  // ---------- 6. desactivar ----------
  await ir(E.p, 'aj-avisos');
  await E.p.click('[data-act="av-baja"]'); await E.p.click('[data-act="av-baja"]'); await E.p.waitForTimeout(500);
  assert.equal(await E.p.evaluate(() => localStorage.getItem('sff4.av')), null);
  assert.equal((await store.list('disp/')).length, 1);

  await b.close(); srv.close();
  if (errs.length) { console.log('ERRORES', errs.join(' | ')); process.exit(1); }
  console.log('OK avisos en la app');
})().catch((e) => { console.error(e); process.exit(1); });
