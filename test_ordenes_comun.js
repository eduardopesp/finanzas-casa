// Pruebas de las órdenes por la Común (nov 2026): cada uno a la Común el día 2, la Común a Revolut y Trade Republic el día 3, reparto el día 4
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs');
const path = require('path');
const F = '/home/claude/fonts/node_modules/@fontsource';
const URL = 'file:///home/claude/sff/dist/index.html';
const css = [['Manrope',[400,500,600,700,800],'manrope'],['Newsreader',[400,500,600],'newsreader']].map(([fam,ws,dir]) => ws.map(w => `@font-face{font-family:'${fam}';font-weight:${w};src:url(https://fonts.gstatic.com/local/${dir}/${dir}-latin-${w}-normal.woff2) format('woff2');}`).join('\n')).join('\n');
let fallos = 0;
const errores = [];
const OK = (c, t, x) => { if (!c) fallos++; console.log(`${c ? 'OK   ' : 'FALLO'} ${t}${x !== undefined && !c ? ' · ' + JSON.stringify(x).slice(0, 400) : ''}`); };
async function nuevo(browser, w) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 860 }, deviceScaleFactor: 2, isMobile: w < 600, hasTouch: w < 600, acceptDownloads: true });
  await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: css }));
  await ctx.route('https://fonts.gstatic.com/**', (r) => { const p = r.request().url().split('/local/')[1]; const [dir, file] = p.split('/'); r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(`${F}/${dir}/files/${file}`) }); });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errores.push(m.text()); });
  page.on('pageerror', (e) => errores.push('pageerror ' + e.message));
  await page.clock.setFixedTime(new Date('2026-11-25T10:00:00'));
  return { ctx, page };
}
const ruta = async (page, r) => { await page.evaluate((r) => window.SFFApp.ir(r), r); await page.waitForTimeout(350); };
const clic = async (page, sel) => { await page.evaluate((s) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'center' }); }, sel); await page.waitForTimeout(60); await page.click(sel); await page.waitForTimeout(250); };
const A = (page, fn) => page.evaluate(`(${fn})(window.SFFApp.S, window.SFFApp.S.A, window.SFFApp.C)`);
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  let { ctx, page } = await nuevo(browser, 390);
  await page.goto(URL);
  await page.evaluate(() => { localStorage.setItem('sff4.modo', 'ejemplo'); localStorage.setItem('sff4.ejemploId', 'marta'); });
  await page.reload(); await page.waitForTimeout(600);


  // ===== 1. Estado de partida (órdenes directas) =====
  // el ejemplo ya viene con «Todo por la Común»: se pasa a directas y se apuntan las que tocan
  await ruta(page, 'configuracion');
  await clic(page, '[data-act=ord-modo][data-v=directo]');
  await clic(page, '[data-act=ord-copiar]'); await clic(page, '[data-act=ord-guardar]');
  const antes = await A(page, (S, A, C) => ({ pat: A.patrimonio, proy: JSON.stringify(A.proy.map((p) => p.saldos)), esp: JSON.stringify(C.esperadoEn(S.datos, '2026-12-05', null, {}).operativos), ord: S.datos.ordenesPermanentes.map((o) => [o.id, o.miembro, o.destino, o.importe]), conf: S.datos.ordenesPermanentes.reduce((a, o) => a + o.importe, 0) }));
  OK(antes.ord.length >= 8, 'el ejemplo tiene órdenes directas', antes.ord.length);

  // ===== 2. Cambiar a «Todo por la Común» en Configuración =====
  await ruta(page, 'configuracion');
  await clic(page, '[data-act=ord-modo][data-v=comun]');
  const tras = await A(page, (S, A, C) => ({ modo: S.datos.ajustes.ordenesDesdeComun, ord: S.datos.ordenesPermanentes.map((o) => [o.id, o.miembro, o.destino, o.importe]), borr: S.datos.borrados, pat: A.patrimonio, proy: JSON.stringify(A.proy.map((p) => p.saldos)), esp: JSON.stringify(C.esperadoEn(S.datos, '2026-12-05', null, {}).operativos), conf: S.datos.ordenesPermanentes.filter((o) => o.miembro !== 'C').reduce((a, o) => a + o.importe, 0), cmp: A.comparacion }));
  OK(tras.modo === true, 'se guarda la opción en ajustes');
  OK(tras.ord.some((o) => o[1] === 'C' && o[2] === 'revolut') && tras.ord.some((o) => o[1] === 'C' && o[2] === 'trObjetivos') && tras.ord.some((o) => o[1] === 'C' && o[2] === 'trInversion'), 'aparecen las órdenes de la Común', tras.ord);
  OK(Math.abs(tras.conf - antes.conf) < 0.01, 'lo que sale de las cuentas personales es lo mismo que antes', { antes: antes.conf, ahora: tras.conf });
  const quitadas = antes.ord.filter((o) => !tras.ord.some((x) => x[0] === o[0])).map((o) => o[0]);
  OK(quitadas.length > 0 && quitadas.every((id) => tras.borr.includes(id)), 'las órdenes directas que sobran se borran con lápida', quitadas);
  OK(tras.pat === antes.pat && tras.proy === antes.proy, 'patrimonio y proyección no cambian');
  OK(tras.esp === antes.esp, 'lo esperado del día 5 en cada cuenta no cambia', { antes: antes.esp, ahora: tras.esp });
  OK(tras.cmp.filas.every((f) => (f.miembro === 'C') === ['revolut', 'trObjetivos', 'trInversion'].includes(f.destino)), 'la comparación usa los destinos nuevos');
  await page.screenshot({ path: 'shots/oc-config-390.png', fullPage: true });

  // ===== 3. Este mes: calendario y tarjeta de órdenes =====
  await ruta(page, 'este-mes');
  const txt = await page.textContent('#view');
  OK(/Transferencias a la Común/.test(txt) && /De la Común a las huchas/.test(txt) && /Reparto en Revolut/.test(txt), 'calendario con días 2, 3 y 4');
  OK(/Santander Común · día 3/.test(txt) && /Día 4, dentro de Revolut/.test(txt), 'tarjeta de órdenes con el grupo de la Común y el reparto');
  OK(/Día 4: reparte .* en Revolut/.test(txt), 'tarjeta del día 4: reparto en Revolut');
  await page.screenshot({ path: 'shots/oc-mes-390.png', fullPage: true });

  // ===== 4. Desglose de lo esperado en la Común =====
  const des = await A(page, (S, A, C) => C.esperadoEn(S.datos, '2026-12-05', null, {}).desglose.comun.lineas.map((l) => [l.t, l.v]));
  const pf = des.find((l) => /para las huchas/.test(l[0])), sal = des.find((l) => /a Revolut y Trade Republic/.test(l[0]));
  OK(pf && sal && Math.abs(pf[1] + sal[1]) < 0.01 && pf[1] > 0, 'en la Común entra y sale lo de los fondos', des);

  // ===== 5. Cambiar un importe y marcar como puestas =====
  await ruta(page, 'configuracion');
  await page.fill('[data-ord="C.revolut"]', '1');
  await clic(page, '[data-act=ord-guardar]');
  const c1 = await A(page, (S, A) => A.comparacion.cambios.map((c) => c.miembro + '.' + c.destino));
  OK(c1.includes('C.revolut') && !c1.some((k) => /^[AB]\./.test(k)), 'avisa de la orden de la Común mal puesta (y no de las personales)', c1);
  const av = await A(page, (S, A) => (A.avisos.find((a) => a.clave === 'ordenes') || {}).titulo);
  OK(/antes del día 2/.test(av || ''), 'el aviso habla del día 2', av);
  await ruta(page, 'este-mes');
  await clic(page, '[data-act=ord-marcar]');
  const c2 = await A(page, (S, A) => A.comparacion.cambios.length);
  OK(c2 === 0, 'tras marcar, ya no hay cambios', c2);

  // ===== 6. Escritorio =====
  await ctx.close();
  ({ ctx, page } = await nuevo(browser, 1440));
  await page.goto(URL);
  await page.evaluate(() => { localStorage.setItem('sff4.modo', 'ejemplo'); localStorage.setItem('sff4.ejemploId', 'marta'); });
  await page.reload(); await page.waitForTimeout(600);
  await ruta(page, 'configuracion');
  await clic(page, '[data-act=ord-modo][data-v=comun]');
  await ruta(page, 'este-mes');
  await page.screenshot({ path: 'shots/oc-mes-1440.png', fullPage: true });

  // ===== 7. Volver a órdenes directas =====
  await ruta(page, 'configuracion');
  await clic(page, '[data-act=ord-modo][data-v=directo]');
  const v = await A(page, (S, A) => ({ modo: S.datos.ajustes.ordenesDesdeComun, n: S.datos.ordenesPermanentes.length, hay: A.comparacion.hayConf, filas: A.comparacion.filas.map((f) => f.miembro).join('') }));
  OK(v.modo === false && v.n === 0 && !v.hay && !/C/.test(v.filas), 'al volver, pide apuntar las órdenes directas otra vez', v);

  // ===== 8. Compatibilidad con la versión antigua =====
  await clic(page, '[data-act=ord-modo][data-v=comun]');
  const vacio = await A(page, (S, A) => ({ n: S.datos.ordenesPermanentes.length, hay: A.comparacion.hayConf }));
  OK(vacio.n === 0 && !vacio.hay, 'sin órdenes apuntadas, al pasar a la Común no se inventan importes', vacio);
  await ruta(page, 'este-mes');
  await clic(page, '[data-act=ord-marcar]');
  const json = await A(page, (S, A, C) => JSON.stringify(C.serializar(S.datos)));
  global.SFFEngine = require('/home/claude/viejo/src/engine.js');
  const viejo = require('/home/claude/viejo/src/core.js');
  const r = viejo.normalizar(json);
  let fallaViejo = null; try { viejo.analizar(r.datos, '2026-11-25'); } catch (e) { fallaViejo = e.message; }
  OK(!fallaViejo && r.datos.ordenesPermanentes.length === JSON.parse(json).ordenesPermanentes.length, 'la versión antigua lo abre y lo analiza sin perder ninguna', { fallaViejo, n: r.datos.ordenesPermanentes.length });
  const vuelta = JSON.stringify(viejo.serializar(r.datos));
  const nuevoC = require('/home/claude/sff/src/core.js');
  const n2 = nuevoC.normalizar(vuelta).datos;
  OK(n2.ajustes.ordenesDesdeComun === true && n2.ordenesPermanentes.filter((o) => o.miembro === 'C').length === 3, 'tras guardar con la versión antigua, las órdenes de la Común se recuperan');

  console.log(`\n${fallos} FALLOS`);
  console.log('ERRORES DE CONSOLA:', errores.length ? errores.join(' | ') : 'ninguno');
  await browser.close();
})();
