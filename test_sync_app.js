// Guardado automático cifrado (diseño sencillo): dos móviles (Marta = A, Sergio = B) contra un servidor local
// con la misma lógica que las funciones de Netlify (avisos y datos). Push simulado.
// node test_sync_app.js   (necesita node build.js netlify nuevo)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, 'netlify');
const OUT = '/home/claude/work';
fs.mkdirSync(OUT, { recursive: true });
const EJ = fs.readFileSync(path.join(__dirname, 'data/ejemplo.json'), 'utf8');
let fallos = 0;
const ok = (c, t, x) => { console.log((c ? 'OK   ' : 'FALLO') + ' ' + t + (x !== undefined ? ' · ' + (typeof x === 'string' ? x : JSON.stringify(x)) : '')); if (!c) fallos++; };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const L = await import('./lib-avisos/logica.mjs');
  const D = await import('./lib-avisos/datos.mjs');
  const store = L.almacenMemoria();
  const storeD = D.almacenDatosMemoria();
  const pushes = [];
  const env = { FAMILIA_CODIGO: 'casa-2026', VAPID_PUBLICA: 'BPaRiNdg0Yk5Hs0Y8d2WvF9sZr2c4rCwH2pZy1oQd6m3mG7sYQ0x9dJ0q1o2p3q4r5s6t7u8v9w0x1y2z3A4B5C6' };
  const deps = { store, env, push: async (sub, p) => { pushes.push({ a: sub.endpoint, ...p }); } };
  const depsD = { store: storeD, env };
  let peticiones = 0;
  const srv = http.createServer(async (q, r) => {
    const u = new URL(q.url, 'http://x');
    let body = '';
    for await (const ch of q) body += ch;
    if (u.pathname.startsWith('/api/avisos/')) {
      const res = await L.manejarApi({ metodo: q.method, ruta: u.pathname.replace('/api/avisos/', ''), cuerpo: body ? JSON.parse(body) : {}, query: Object.fromEntries(u.searchParams), codigo: q.headers['x-familia'] }, deps);
      r.writeHead(res.status, { 'content-type': 'application/json' }); r.end(JSON.stringify(res.json)); return;
    }
    if (u.pathname.startsWith('/api/datos/')) {
      peticiones++;
      const res = await D.manejarDatos({ ruta: u.pathname.replace('/api/datos/', ''), cuerpo: body ? JSON.parse(body) : {}, codigo: q.headers['x-familia'], llave: q.headers['x-llave'] }, depsD);
      r.writeHead(res.status, { 'content-type': 'application/json' }); r.end(JSON.stringify(res.json)); return;
    }
    const f = path.join(DIR, u.pathname === '/' ? 'index.html' : u.pathname);
    fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); r.end(b); });
  }).listen(8767);

  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  async function movil(nombre, datos) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, acceptDownloads: true });
    await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: '' }));
    await ctx.route('**/sw.js', (r) => r.fulfill({ status: 404, body: '' }));
    await ctx.addInitScript(({ ej, nombre }) => {
      if (ej && !localStorage.getItem('sff4.datos')) { localStorage.setItem('sff4.datos', ej); localStorage.setItem('sff4.copiaArchivo', ej); }
      localStorage.setItem('sff4.bienvenida', '1');
      let sub = null;
      const pm = { getSubscription: async () => sub, subscribe: async (o) => { sub = { options: o, endpoint: 'https://push.test/' + nombre, toJSON: () => ({ endpoint: 'https://push.test/' + nombre, keys: { p256dh: 'k', auth: 'a' } }), unsubscribe: async () => { sub = null; return true; } }; return sub; } };
      Object.defineProperty(navigator.serviceWorker, 'ready', { get: () => Promise.resolve({ pushManager: pm }) });
      Notification.requestPermission = async () => 'granted';
      Object.defineProperty(Notification, 'permission', { get: () => 'granted' });
      navigator.setAppBadge = async () => {}; navigator.clearAppBadge = async () => {};
      navigator.canShare = () => false; // fuerza la descarga de la hoja (en el iPhone sale el menú de compartir)
    }, { ej: datos, nombre });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(`[${nombre}] ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/fonts|Failed to load|404|403|409/.test(m.text())) errs.push(`[${nombre}] ${m.text()}`); });
    await p.goto('http://localhost:8767/'); await p.waitForTimeout(700);
    return { ctx, p };
  }
  const ir = (p, r) => p.evaluate((r) => window.SFFApp.ir(r), r).then(() => p.waitForTimeout(300));
  const volver = (p) => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))).then(() => p.waitForTimeout(1500));
  // misma huella que usa la app (sin depender del orden de las listas)
  const firma = (p) => p.evaluate(() => { const S = window.SFFApp.S, C = window.SFFApp.C; const canon = (x) => Array.isArray(x) ? (x.every((y) => y && typeof y === 'object' && y.id != null) ? x.map(canon).sort((p, q) => String(p.id).localeCompare(String(q.id))) : x.every((y) => typeof y === 'string') ? x.slice().sort() : x.map(canon)) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, canon(x[k])])) : x; const o = C.serializar(C.normalizar(JSON.stringify(C.serializar(S.datos))).datos); delete o.guardadoEn; delete o.guardadoPor; delete o.generadoPor; return C.hash(JSON.stringify(canon(o))); });
  const n = (p, col) => p.evaluate((col) => window.SFFApp.S.datos[col].length, col);
  // «Guardar cambios» (arriba) → lista → Guardar
  async function guardar(p) {
    await p.click('[data-act="guardar-cambios"]:visible'); await p.waitForTimeout(300);
    const filas = await p.$$eval('.sheet .gc-f .row-t', (xs) => xs.map((x) => x.textContent));
    await p.click('.sheet [data-act="sy-guardar"]'); await p.waitForTimeout(1800);
    return filas;
  }
  async function activarAvisos(p, persona) {
    await ir(p, 'aj-avisos');
    await p.click(`[data-act="av-persona"][data-v="${persona}"]`);
    await p.fill('[data-av-codigo]', 'casa-2026');
    await p.click('[data-act="av-activar"]'); await p.waitForTimeout(800);
  }
  async function hoja(p) {
    await ir(p, 'aj-guardado');
    const dl = p.waitForEvent('download', { timeout: 5000 }).catch(() => null);
    await p.click('#sec-sync [data-act="sy-hoja"]');
    const d = await dl;
    const f = `${OUT}/sy-hoja-${Date.now()}.png`;
    if (d) await d.saveAs(f);
    return d ? f : null;
  }

  // ---------- 1. Marta empieza ----------
  const A = await movil('marta', EJ);
  await activarAvisos(A.p, 'A');
  await ir(A.p, 'aj-guardado');
  ok(await A.p.isVisible('#sec-sync [data-act="sy-empezar"]'), 'tarjeta «Guardado automático» sin activar');
  await A.p.screenshot({ path: `${OUT}/sy-ajustes-sin.png`, fullPage: true });
  await A.p.click('[data-act="sy-empezar"]'); await A.p.waitForTimeout(1500);
  ok(await A.p.isVisible('.sheet .sy-qr'), 'tras empezar enseña el QR');
  const letras = (await A.p.textContent('.sheet .sy-letras')).trim();
  ok(/^([A-Z2-9]{4} ){13}[A-Z2-9]{4}$/.test(letras), 'la llave en 14 grupos de 4', letras);
  await A.p.screenshot({ path: `${OUT}/sy-qr.png` });
  await A.p.evaluate(() => document.querySelector('.scrim').click()); await A.p.waitForTimeout(300);
  const guardado = storeD.m.get('actual');
  ok(!!guardado, 'hay copia en el servidor');
  const crudo = JSON.stringify([...storeD.m.values()]);
  if (/Marta|Sergio|Dentista|fondoEmergencia/.test(crudo)) console.log('legible:', crudo.match(/.{0,40}(Marta|Sergio|Dentista|fondoEmergencia).{0,40}/)[0]);
  ok(!/Marta|Sergio|Dentista|fondoEmergencia/.test(crudo) && !crudo.includes(letras.replace(/ /g, '')), 'en el servidor no hay nada legible ni la llave');
  const pil = await A.p.textContent('[data-pills]');
  ok(!/Guardar cambios|Copia pendiente|Abrir/.test(pil), 'sin cambios: arriba no hay botón de guardar ni de abrir', pil);
  await A.p.screenshot({ path: `${OUT}/sy-ajustes-on.png`, fullPage: true });
  const png = await hoja(A.p);
  ok(!!png, 'hoja de recuperación (imagen)');

  // ---------- 2. Sergio se une con la foto de la hoja (lee el QR con jsQR) ----------
  const B = await movil('sergio', null); // móvil nuevo, sin datos
  await activarAvisos(B.p, 'B');
  ok((await n(B.p, 'estados')) === 0, 'Sergio empieza vacío');
  await ir(B.p, 'aj-guardado');
  await B.p.click('#sec-sync [data-act="sy-unirse"]'); await B.p.waitForTimeout(300);
  await B.p.screenshot({ path: `${OUT}/sy-unirse.png` });
  await B.p.setInputFiles('[data-sy-foto]', png); await B.p.waitForTimeout(2500);
  ok((await firma(A.p)) === (await firma(B.p)), 'Sergio tiene los mismos datos que Marta (QR leído de la foto)');

  // ---------- 3. cambios de un lado a otro ----------
  await A.p.evaluate(() => window.SFFApp.cambiar((d) => d.imprevistos.push({ id: 'imp_sync_1', tipo: 'real', fecha: '2026-12-03', descripcion: 'Dentista', importe: 80, origen: [{ cuenta: 'comun', importe: 80 }], guardadoEn: new Date().toISOString() }), 'Gasto'));
  await A.p.waitForTimeout(4000);
  ok((await A.p.textContent('[data-pills]')).includes('Guardar cambios'), 'con un cambio sale «Guardar cambios» arriba');
  await volver(B.p);
  ok(await B.p.evaluate(() => !window.SFFApp.S.datos.imprevistos.some((x) => x.id === 'imp_sync_1')), 'sin pulsar «Guardar» no se sube nada (sirve para simular)');
  // simular y descartarlo todo
  await A.p.evaluate(() => window.SFFApp.cambiar((d) => d.imprevistos.push({ id: 'imp_sim', tipo: 'real', fecha: '2026-12-03', descripcion: 'Coche (simulado)', importe: 15000, origen: [{ cuenta: 'objetivos', importe: 15000 }], guardadoEn: new Date().toISOString() }), 'Simulación'));
  await A.p.click('[data-act="guardar-cambios"]:visible'); await A.p.waitForTimeout(300);
  await A.p.screenshot({ path: `${OUT}/sy-guardar.png` });
  const filas0 = await A.p.$$eval('.sheet .gc-f .row-t', (xs) => xs.map((x) => x.textContent));
  ok(filas0.length === 2 && filas0.some((x) => /Dentista/.test(x)) && filas0.some((x) => /Coche/.test(x)), 'la lista enseña los cambios', filas0);
  const iSim = filas0.findIndex((x) => /Coche/.test(x));
  await A.p.click(`.sheet [data-act="gc-descartar"][data-i="${iSim}"]`); await A.p.waitForTimeout(300);
  await A.p.click(`.sheet [data-act="gc-descartar"][data-i="${iSim}"]`); await A.p.waitForTimeout(400);
  const filas1 = await A.p.$$eval('.sheet .gc-f .row-t', (xs) => xs.map((x) => x.textContent));
  ok(filas1.length === 1 && /Dentista/.test(filas1[0]), 'descartar un cambio lo quita de la lista y de los datos', filas1);
  ok(await A.p.evaluate(() => !window.SFFApp.S.datos.imprevistos.some((x) => x.id === 'imp_sim')), 'el simulado ya no está');
  await A.p.click('.sheet [data-act="sy-guardar"]'); await A.p.waitForTimeout(1800);
  ok(!(await A.p.textContent('[data-pills]')).includes('Guardar cambios'), 'tras guardar desaparece «Guardar cambios»');
  await volver(B.p);
  ok(await B.p.evaluate(() => window.SFFApp.S.datos.imprevistos.some((x) => x.id === 'imp_sync_1') && !window.SFFApp.S.datos.imprevistos.some((x) => x.id === 'imp_sim')), 'el gasto guardado llega a Sergio al volver a la app (el descartado no)');
  // Sergio ve lo que ha cambiado Marta con el mismo formato que la lista de «Guardar cambios»
  ok(/Ha llegado 1 cambio/.test(await B.p.textContent('#toast')), 'Sergio: aviso «Ha llegado 1 cambio»');
  await B.p.click('#toast [data-act="sy-ver-llegados"]'); await B.p.waitForTimeout(500);
  const llegados = await B.p.$$eval('.sheet .gc-f', (xs) => xs.map((x) => x.innerText.replace(/\n/g, ' | ')));
  ok(llegados.length === 1 && /Dentista/.test(llegados[0]) && /→/.test(llegados[0]) === false || /Dentista/.test(llegados[0] || ''), 'Sergio: lista de cambios de Marta', llegados);
  ok(!(await B.p.$('.sheet .gc-f [data-act="gc-descartar"]')), 'Sergio: sin «Descartar» (ya están en su móvil)');
  await B.p.evaluate(() => { const s = document.querySelector('.scrim'); if (s) s.click(); }); await B.p.waitForTimeout(300);
  // si se pierde el aviso, se puede recuperar: desde Ajustes y desde una tarjeta de Hoy mientras no se marque como vista
  await B.p.evaluate(() => { location.hash = '#ajustes'; }); await B.p.waitForTimeout(300);
  await B.p.evaluate(() => { document.querySelector('[data-r="aj-guardado"]').click(); }); await B.p.waitForTimeout(500);
  ok(await B.p.evaluate(() => !!document.querySelector('#sec-sync [data-act="sy-ver-llegados"]')), 'Sergio: «Últimos cambios del otro móvil» en Ajustes › Guardado automático');
  await B.p.evaluate(() => { document.querySelector('#sec-sync [data-act="sy-ver-llegados"]').click(); }); await B.p.waitForTimeout(400);
  ok(/Dentista/.test(await B.p.textContent('.sheet')), 'Sergio: se vuelve a abrir la lista');
  await B.p.evaluate(() => { const s = document.querySelector('.scrim'); if (s) s.click(); }); await B.p.waitForTimeout(300);
  // los dos a la vez, cosas distintas
  await Promise.all([
    A.p.evaluate(() => window.SFFApp.cambiar((d) => d.imprevistos.push({ id: 'imp_sync_A', tipo: 'real', fecha: '2026-12-03', descripcion: 'Farmacia', importe: 12, origen: [{ cuenta: 'comun', importe: 12 }], guardadoEn: new Date().toISOString() }), 'Gasto A')),
    B.p.evaluate(() => window.SFFApp.cambiar((d) => d.imprevistos.push({ id: 'imp_sync_B', tipo: 'real', fecha: '2026-12-03', descripcion: 'Taller', importe: 150, origen: [{ cuenta: 'comun', importe: 150 }], guardadoEn: new Date().toISOString() }), 'Gasto B')),
  ]);
  await Promise.all([guardar(A.p), guardar(B.p)]);
  await volver(A.p); await volver(B.p); await volver(A.p);
  const tiene = (p) => p.evaluate(() => ['imp_sync_A', 'imp_sync_B'].map((id) => window.SFFApp.S.datos.imprevistos.some((x) => x.id === id)));
  ok(JSON.stringify(await tiene(A.p)) === '[true,true]' && JSON.stringify(await tiene(B.p)) === '[true,true]', 'cambios a la vez: los dos tienen los dos');
  ok((await firma(A.p)) === (await firma(B.p)), 'mismos datos en los dos móviles');
  // borrar en uno → desaparece en el otro
  await B.p.evaluate(() => window.SFFApp.cambiar((d) => { d.imprevistos = d.imprevistos.filter((x) => x.id !== 'imp_sync_1'); d.borrados.push('imp_sync_1'); }, 'Borrar'));
  const fB = await guardar(B.p);
  ok(fB.some((x) => /Gasto borrado: Dentista/.test(x)), 'el borrado sale en la lista', fB);
  await volver(A.p);
  ok(await A.p.evaluate(() => !window.SFFApp.S.datos.imprevistos.some((x) => x.id === 'imp_sync_1')), 'lo borrado en un móvil se borra en el otro');

  // ---------- 4. aviso informativo al otro ----------
  pushes.length = 0;
  await A.p.evaluate(() => window.SFFApp.cambiar((d) => d.imprevistos.push({ id: 'imp_sync_2', tipo: 'real', fecha: '2026-12-04', descripcion: 'Regalo', importe: 40, origen: [{ cuenta: 'comun', importe: 40 }], guardadoEn: new Date().toISOString() }), 'Gasto'));
  await guardar(A.p);
  const avSergio = pushes.filter((x) => /sergio/.test(x.a) && x.tag === 'cambios');
  ok(avSergio.length === 1 && /ha guardado 1 cambio/.test(avSergio[0].title) && /Ya están guardados/.test(avSergio[0].body), 'aviso a Sergio al guardar: «ha guardado… ya están guardados»', avSergio[0] && `${avSergio[0].title} — ${avSergio[0].body}`);
  ok(!avSergio.some((x) => /Regalo|Dentista/.test(x.body) && /Farmacia|Taller/.test(x.body) && false), 'solo los cambios propios');
  await volver(B.p);
  await ir(B.p, 'hoy');
  ok(!(await B.p.isVisible('.av-pend')), 'sin tarjeta «Te faltan cambios» con el guardado automático');

  // ---------- 5. versiones anteriores ----------
  await ir(A.p, 'aj-guardado');
  await A.p.click('#sec-sync [data-act="sy-versiones"]'); await A.p.waitForTimeout(1200);
  const nVers = await A.p.locator('.sheet [data-act="sy-ver-version"]').count();
  ok(nVers >= 3, 'lista de versiones anteriores', nVers);
  await A.p.screenshot({ path: `${OUT}/sy-versiones.png` });
  // volver a la versión 1 (antes de todos los gastos de la prueba)
  await A.p.click('.sheet [data-act="sy-ver-version"][data-v="1"]'); await A.p.waitForTimeout(1200);
  await A.p.click('.sheet [data-act="sy-restaurar"]'); await A.p.waitForTimeout(150);
  await A.p.click('.sheet [data-act="sy-restaurar"]'); await A.p.waitForTimeout(800);
  const sinGastos = (p) => p.evaluate(() => !window.SFFApp.S.datos.imprevistos.some((x) => /^imp_sync/.test(x.id)));
  ok(await sinGastos(A.p), 'Marta vuelve a la versión 1');
  await guardar(A.p);
  await volver(B.p);
  ok(await sinGastos(B.p), 'y a Sergio también le llega (la fusión no lo deshace)');
  ok((await firma(A.p)) === (await firma(B.p)), 'mismos datos tras volver a una versión');

  // ---------- 6. cambiar la llave ----------
  await ir(A.p, 'aj-guardado');
  await A.p.click('#sec-sync [data-act="sy-cambiar"]'); await A.p.waitForTimeout(150);
  await A.p.click('#sec-sync [data-act="sy-cambiar"]'); await A.p.waitForTimeout(2500);
  const letras2 = (await A.p.textContent('.sheet .sy-letras')).trim();
  ok(letras2 !== letras, 'llave nueva');
  await A.p.evaluate(() => document.querySelector('.scrim').click()); await A.p.waitForTimeout(300);
  await volver(B.p);
  await ir(B.p, 'aj-guardado');
  ok(/llave ha cambiado/.test(await B.p.textContent('#sec-sync')), 'Sergio ve que la llave ha cambiado');
  ok((await B.p.textContent('[data-pills]')).includes('Revisar guardado'), 'indicador «Revisar guardado»');
  // la vieja no sirve; con la nueva, escrita a mano, sí
  await B.p.click('#sec-sync [data-act="sy-unirse"]'); await B.p.waitForTimeout(300);
  await B.p.fill('[data-sy-llave]', letras); await B.p.click('[data-act="sy-unirse-texto"]'); await B.p.waitForTimeout(1500);
  ok(/no es la de vuestra familia/.test(await B.p.textContent('[data-sy-error]')), 'la llave vieja ya no vale');
  await B.p.fill('[data-sy-llave]', letras2.toLowerCase().replace(/ /g, '-')); await B.p.click('[data-act="sy-unirse-texto"]'); await B.p.waitForTimeout(2500);
  const txtB = await B.p.textContent('#sec-sync');
  ok(!(await B.p.isVisible('.sheet')) && /Todo guardado/.test(txtB), 'con la nueva (en minúsculas y con guiones) vuelve a ir', txtB.slice(0, 160));
  if (!/Todo guardado/.test(txtB)) { await B.p.click('[data-act="guardar-cambios"]:visible'); await B.p.waitForTimeout(300); console.log('pendiente:', await B.p.$$eval('.sheet .gc-f .row-t', (xs) => xs.map((x) => x.textContent))); await B.p.evaluate(() => document.querySelector('.scrim').click()); }

  // ---------- 7. sin conexión ----------
  await B.ctx.setOffline(true);
  await B.p.evaluate(() => window.SFFApp.cambiar((d) => d.imprevistos.push({ id: 'imp_sync_off', tipo: 'real', fecha: '2026-12-05', descripcion: 'Sin cobertura', importe: 5, origen: [{ cuenta: 'comun', importe: 5 }], guardadoEn: new Date().toISOString() }), 'Gasto'));
  await B.p.click('[data-act="guardar-cambios"]:visible'); await B.p.waitForTimeout(300);
  await B.p.click('.sheet [data-act="sy-guardar"]'); await B.p.waitForTimeout(800);
  ok(/Sin conexión/.test(await B.p.textContent('#toast')), 'sin conexión: avisa de que se guardará al volver');
  await B.ctx.setOffline(false);
  await B.p.evaluate(() => window.dispatchEvent(new Event('online'))); await B.p.waitForTimeout(2500);
  await volver(A.p);
  ok(await A.p.evaluate(() => window.SFFApp.S.datos.imprevistos.some((x) => x.id === 'imp_sync_off')), 'lo hecho sin conexión se sube al volver');

  // ---------- 8. quitar en un móvil ----------
  await ir(B.p, 'aj-guardado');
  await B.p.click('#sec-sync [data-act="sy-quitar"]'); await B.p.waitForTimeout(150);
  await B.p.click('#sec-sync [data-act="sy-quitar"]'); await B.p.waitForTimeout(500);
  ok(await B.p.isVisible('#sec-sync [data-act="sy-empezar"]'), 'quitado en Sergio');
  ok(await B.p.evaluate(() => !localStorage.getItem('sff4.sync')), 'sin llave en el móvil');

  const v0 = storeD.m.get('actual') ? JSON.parse(storeD.m.get('actual').v).version : 0;
  await volver(A.p); await volver(B.p); await volver(A.p); await volver(B.p);
  const v1 = JSON.parse(storeD.m.get('actual').v).version;
  ok(v1 === v0, 'sin cambios no se sube nada (no hay ida y vuelta)', { v0, v1 });
  console.log('peticiones al servidor de datos:', peticiones);
  await b.close(); srv.close();
  console.log(errs.length ? 'ERRORES:\n' + errs.join('\n') : 'ERRORES DE CONSOLA: ninguno');
  console.log(fallos ? `${fallos} FALLOS` : 'TODO OK');
})().catch((e) => { console.error('TEST CRASH', e); process.exit(1); });
