// Pruebas de lo nuevo (nov 2026): cuentas de los niños, transferencias, ahorro, filtros de domiciliaciones y nombre del archivo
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

  // ===== 1. Niños: alta de dos cuentas =====
  await ruta(page, 'ninos');
  OK(/Todavía no hay cuentas/.test(await page.textContent('#view')), 'Niños vacío invita a añadir');
  await clic(page, '[data-act=nino-nuevo]');
  await page.fill('[data-nino=nombre]', 'Pablo');
  const imp0 = await page.inputValue('[data-nino=importe]');
  OK(imp0 === '30', 'importe por defecto 30 €', imp0);
  const hor0 = await page.inputValue('[data-nino=horizonte]');
  OK(hor0 === '20', 'horizonte por defecto 20 años', hor0);
  await clic(page, '[data-act=nino-guardar]');
  await clic(page, '[data-act=nino-nuevo]');
  await page.fill('[data-nino=nombre]', 'Álvaro');
  const ini2 = await page.inputValue('[data-nino=inicio]');
  await clic(page, '[data-act=nino-guardar]');
  const ns = await A(page, (S) => S.datos.ninos.map((n) => ({ nombre: n.nombre, inicio: n.inicio, ap: n.aportaciones, titular: n.titular })));
  OK(ns.length === 2 && ns[0].inicio === ns[1].inicio && ns[0].ap[0].importe === 30 && ns[1].ap[0].importe === 30 && ns[0].inicio === '2026-12', 'dos niños, mismo importe y misma fecha (dic 2026)', ns);
  OK(ns[0].titular !== ns[1].titular, 'el segundo, por defecto, a nombre del otro', ns);
  await page.screenshot({ path: 'shots/tn-ninos-390.png', fullPage: true });
  // aviso: suben los niños y el gasto familiar no
  const av = await A(page, (S, A) => A.avisos.find((a) => a.clave === 'ninosGasto'));
  OK(av && /60\s€/.test(av.titulo), 'aviso de subir el gasto familiar 60 €', av);

  // ===== 2. Historial: de 30 a 50 € desde febrero =====
  const idP = await A(page, (S) => S.datos.ninos[0].id);
  await page.evaluate((id) => document.querySelector(`[data-act=nino-edit][data-id="${id}"]`).click(), idP);
  await page.waitForTimeout(250);
  await page.fill('[data-nino=importe]', '50');
  await page.waitForTimeout(100);
  OK(await page.isVisible('[data-nino=desde]'), 'al cambiar el importe pide desde qué mes');
  await page.fill('[data-nino=desde]', '2027-02');
  await clic(page, '[data-act=nino-guardar]');
  const apo = await A(page, (S, A, C) => { const n = S.datos.ninos[0]; return { ap: n.aportaciones, mayo: C.aportadoNino(S.datos, n, '2027-05-10').total }; });
  // dic 30 + ene 30 + feb 50 + mar 50 + abr 50 + may 50 = 260
  OK(apo.ap.length === 2 && apo.mayo === 260, 'aportado con historial: 30+30+50×4 = 260 € en mayo', apo);
  // aportación extra (regalo)
  await page.evaluate((id) => document.querySelector(`[data-act=nino-extra][data-id="${id}"]`).click(), idP);
  await page.waitForTimeout(250);
  await page.fill('[data-nex=importe]', '100');
  await page.fill('[data-nex=concepto]', 'Regalo de los abuelos');
  await clic(page, '[data-act=nex-guardar]');
  const apo2 = await A(page, (S, A, C) => C.aportadoNino(S.datos, S.datos.ninos[0], '2027-05-10'));
  OK(apo2.total === 360 && apo2.extras === 100, 'el regalo suma a lo aportado', apo2);

  // ===== 3. Esperado de la Común: niños dentro del gasto familiar (no cambia el total) =====
  const esp = await A(page, (S, A, C) => { const e = C.esperadoEn(S.datos, '2026-12-05', null, {}); return e ? e.desglose.comun.lineas.map((l) => l.t + ' ' + l.v) : null; });
  OK(esp && esp.some((l) => /^Cuentas de los niños -60$/.test(l)), 'lo esperado de la Común muestra la línea de los niños', esp);

  // ===== 4. Transferencia de Emergencia a la Común (desvío) =====
  await ruta(page, 'transferencias');
  OK(/Mes justo: seguro y gasolina/.test(await page.textContent('#view')), 'pestaña Transferencias con las del ejemplo');
  await clic(page, '[data-act=trf-nueva]');
  await page.fill('[data-trf=fecha]', '2026-11-20');
  await page.fill('[data-trf=importe]', '200');
  await page.selectOption('[data-trf-sel=origen]', 'fondoEmergencia');
  await page.selectOption('[data-trf-sel=destino]', 'comun');
  await page.fill('[data-trf=concepto]', 'Íbamos justos');
  const nota = await page.textContent('[data-trf-tipo]');
  OK(/sacado de los ahorros/i.test(nota), 'se clasifica sola como «sacado de los ahorros»', nota);
  await page.screenshot({ path: 'shots/tn-trf-hoja-390.png' });
  await clic(page, '[data-act=trf-guardar]');
  const t1 = await A(page, (S, A, C) => { const sin = C.inicioProyeccion(Object.assign({}, S.datos, { transferencias: S.datos.transferencias.filter((t) => t.concepto !== 'Íbamos justos') })); return { n: S.datos.transferencias.length, emer: A.ini.saldos.fondoEmergencia, emerSin: sin.saldos.fondoEmergencia, comun: A.ini.comun, comunSin: sin.comun }; });
  OK(t1.n === 5 && Math.abs(t1.emerSin - 200 - t1.emer) < 0.01 && Math.abs(t1.comun - 200 - t1.comunSin) < 0.01, 'la proyección parte con 200 € menos en Emergencia y 200 más en la Común', t1);
  // registro de diciembre: lo esperado ya cuenta la transferencia
  const e2 = await A(page, (S, A, C) => { const ult = A.ini.ultimo; const e = C.esperadoEn(S.datos, '2026-12-05', null, {}); const sin = C.esperadoEn(Object.assign({}, S.datos, { transferencias: S.datos.transferencias.filter((t) => t.concepto !== 'Íbamos justos') }), '2026-12-05', null, {}); return { com: e.operativos.comun - sin.operativos.comun, em: e.saldos.fondoEmergencia - sin.saldos.fondoEmergencia, n: e.transferencias.length }; });
  OK(Math.abs(e2.com - 200) < 0.01 && Math.abs(e2.em + 200) < 0.01 && e2.n === 2, 'lo esperado: +200 en la Común y −200 en Emergencia', e2);
  // medición de diciembre con exactamente lo esperado: lo que sobra no cuenta los 200 como ahorro
  const sob = await A(page, (S, A, C) => {
    const e = C.esperadoEn(S.datos, '2026-12-05', null, {});
    const est = { id: 'est_prueba', fecha: '2026-12-05', tipo: 'real', nota: '', guardadoEn: '2026-12-05T09:00:00Z', saldos: e.saldos, operativos: e.operativos };
    const d2 = Object.assign({}, S.datos, { estados: S.datos.estados.concat([est]) });
    const sin = Object.assign({}, d2, { transferencias: d2.transferencias.filter((t) => t.concepto !== 'Íbamos justos') });
    const a = C.sobranteEntre(d2, A.ini.ultimo, est), b = C.sobranteEntre(sin, A.ini.ultimo, est);
    const pv = C.planVsReal(d2).cascada;
    const ah = C.serieAhorro(d2, C.analizar(d2, '2026-12-06')).find((m) => m.mes === '2026-12');
    return { con: a.cuentas.comun, sin: b.cuentas.comun, trf: a.transferencias, desvios: pv.desvios, otros: pv.otros, ahDesvio: ah && ah.desvio };
  });
  OK(Math.abs(sob.sin - sob.con - 200) < 0.01 && sob.trf.desvio === 200 && sob.trf.ahorro === 120, 'lo que sobra en la Común no cuenta los 200 € como ahorro', sob);
  OK(sob.desvios === 350, 'frente al plan: «sacado de los ahorros» 350 € (150 de septiembre y 200 de noviembre)', sob);
  OK(sob.ahDesvio === 200, 'Ahorro: el desvío sale por debajo de cero en diciembre', sob);
  await page.screenshot({ path: 'shots/tn-trf-390.png', fullPage: true });

  // ===== 5. Registro: campos de los niños y guardado en la medición =====
  await ruta(page, 'registrar');
  const camposN = await page.$$('[data-reg-nino]');
  OK(camposN.length === 1, 'antes de su primer mes, el registro solo pide la de Pablo (ya tiene el regalo)', camposN.length);
  await page.evaluate(() => { const S = window.SFFApp.S; S.reg = { fecha: '2026-12-05', v: {}, nota: '', noMovidos: null }; window.SFFApp.render(); });
  await page.waitForTimeout(300);
  const camposN2 = await page.$$('[data-reg-nino]');
  OK(camposN2.length === 2, 'en diciembre, el registro pide lo que vale cada cuenta');
  await clic(page, '[data-act=reg-rellenar]');
  await page.fill(`[data-reg-nino="${idP}"]`, '31');
  await page.evaluate(() => document.querySelector('form[data-form=reg] button[type=submit]').click());
  await page.waitForTimeout(400);
  if (await page.$('[data-act=reg-forzar]')) { await clic(page, '[data-act=reg-forzar]'); }
  const med = await A(page, (S) => { const e = S.datos.estados.find((x) => x.fecha === '2026-12-05'); return e ? e.ninos : null; });
  OK(med && med[idP] === 31, 'la medición guarda lo que vale la cuenta de Pablo', med);
  await page.clock.setFixedTime(new Date('2026-12-06T10:00:00'));
  await ruta(page, 'ninos');
  const res = await A(page, (S, A) => A.ninos.map((r) => ({ n: r.nino.nombre, val: r.valor, ap: r.aportadoAlValor, res: r.resultado })));
  OK(res[0].val && res[0].val.valor === 31 && res[0].ap === 130 && res[0].res === -99, 'Pablo: vale 31 y lleva 130 aportados (30 + regalo de 100)', res);
  await page.screenshot({ path: 'shots/tn-ninos2-390.png', fullPage: true });

  // ===== 6. Ahorro: los niños cuentan como ahorro, no como patrimonio =====
  const ah = await A(page, (S, A) => { const m = A.ahorro.find((x) => x.mes === '2027-01'); return { ninos: m.ah.ninos, pat: m.aPatrimonio, ahorrado: m.ahorrado }; });
  OK(ah.ninos === 60 && Math.abs(ah.ahorrado - ah.pat - 60) < 0.01, 'enero: 60 € a los niños cuentan como ahorro aparte del patrimonio', ah);
  await ruta(page, 'ahorro');
  await clic(page, '[data-act=ah-vista][data-v=anios]');
  OK(await page.$('#g-ah svg rect, #g-ah svg path') != null, 'vista por años dibuja barras');
  await clic(page, '[data-act=ah-quien][data-v=A]');
  const kp = await page.textContent('#sec-ahorro .ah-kpis');
  OK(/Aporta al ahorro/.test(kp), 'vista de una persona', kp);
  await clic(page, '[data-act=ah-vista][data-v=meses]');
  await clic(page, '[data-act=ah-quien][data-v=fam]');
  await page.screenshot({ path: 'shots/tn-ahorro-390.png', fullPage: true });
  await ruta(page, 'patrimonio');
  const lin = await page.textContent('.linea-ing');
  OK(/han ido a patrimonio/.test(lin), 'Patrimonio: línea de lo que entra y va a patrimonio', lin);

  // ===== 7. Compatibilidad: la versión antigua conserva lo nuevo =====
  const json = await A(page, (S, A, C) => JSON.stringify(C.serializar(S.datos)));
  global.window = undefined;
  const viejoE = require('/home/claude/viejo/src/engine.js'); global.SFFEngine = viejoE;
  delete require.cache[require.resolve('/home/claude/viejo/src/core.js')];
  const viejo = require('/home/claude/viejo/src/core.js');
  const r = viejo.normalizar(json);
  const vuelta = JSON.parse(JSON.stringify(viejo.serializar(r.datos)));
  const est = vuelta.estados.find((e) => e.fecha === '2026-12-05');
  OK(vuelta.formato === 'sff-datos' && vuelta.version === 3, 'sigue siendo sff-datos v3');
  OK(Array.isArray(vuelta.ninos) && vuelta.ninos.length === 2 && Array.isArray(vuelta.transferencias) && vuelta.transferencias.length === 5 && est && est.ninos && est.ninos[idP] === 31, 'la versión antigua abre el archivo y conserva niños, transferencias y valores', { n: vuelta.ninos && vuelta.ninos.length, t: vuelta.transferencias && vuelta.transferencias.length, est: est && est.ninos });
  const viejoA = viejo.analizar(r.datos, '2026-12-06');
  OK(!!viejoA && !viejoA.vacio, 'la versión antigua lo analiza sin fallar');

  // ===== 8. Filtros de domiciliaciones =====
  await ruta(page, 'configuracion');
  const nDom = await A(page, (S) => S.datos.domiciliaciones.length);
  await page.evaluate(() => { const d = document.querySelector('#sec-dom details.filtros'); if (d) d.open = true; });
  await clic(page, '[data-f="dom.per"][data-v="12"]');
  const anual = await page.$$eval('#sec-dom .rows button[data-act=dom-edit]', (b) => b.length);
  const nAnual = await A(page, (S) => S.datos.domiciliaciones.filter((x) => x.cadaMeses === 12).length);
  OK(anual === nAnual && nAnual < nDom, 'filtro anual: solo los anuales', { anual, nAnual, nDom });
  const txt = await page.textContent('#sec-dom');
  OK(/Anual, en /.test(txt) && /al año/.test(txt) && /también está filtrada/.test(txt), 'muestra en qué mes cae, el total al año y avisa de la gráfica filtrada');
  await page.screenshot({ path: 'shots/tn-dom-390.png', fullPage: true });
  await clic(page, '[data-act=f-limpiar][data-f=dom]');
  await page.evaluate(() => { const d = document.querySelector('#sec-dom details.filtros'); if (d) d.open = true; });
  await clic(page, '[data-f="dom.orden"][data-v="importe"]');
  const imps = await A(page, (S) => S.datos.domiciliaciones.map((x) => x.importe));
  const orden = await page.$$eval('#sec-dom .rows button[data-act=dom-edit] .row-v', (els) => els.map((e) => e.textContent));
  OK(orden.length === imps.length && orden[0].includes(String(Math.max(...imps)).replace('.', ',')), 'ordenar por importe: el más caro primero', orden.slice(0, 3));
  await page.evaluate(() => { const d = document.querySelector('#sec-dom details.filtros'); if (d) d.open = true; });
  await page.fill('[data-f-txt="dom.q"]', 'seguro');
  await page.press('[data-f-txt="dom.q"]', 'Enter'); await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(300);
  const busc = await page.$$eval('#sec-dom .rows button[data-act=dom-edit] .row-t', (els) => els.map((e) => e.textContent));
  OK(busc.length >= 1 && busc.every((t) => /seguro/i.test(t)), 'buscador por nombre', busc);
  await clic(page, '[data-act=f-limpiar][data-f=dom]');

  // ===== 9. Nombre del archivo con fecha y hora =====
  await ctx.close();
  ({ ctx, page } = await nuevo(browser, 390));
  await page.goto(URL + '#datos'); await page.waitForTimeout(600);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => document.querySelector('[data-act=descargar]').click())]);
  const nom = dl.suggestedFilename();
  OK(/^.+_2026-11-25_\d{2}-\d{2}-\d{2}\.json$/.test(nom), 'la descarga lleva fecha y hora en el nombre', nom);
  const base = await page.evaluate(() => { localStorage.setItem('sff4.archivo', 'Edu-y-Maria (12).json'); return null; });
  void base;
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => document.querySelector('[data-act=descargar]').click())]);
  OK(/^Edu-y-Maria_2026-11-25_\d{2}-\d{2}-\d{2}\.json$/.test(dl2.suggestedFilename()), 'quita el «(12)» del iPhone y usa el nombre base', dl2.suggestedFilename());
  await ctx.close();
  console.log(fallos ? `\n${fallos} FALLOS` : '\nTODO OK');
  console.log('ERRORES DE CONSOLA: ' + (errores.length ? errores.join(' | ') : 'ninguno'));
  await browser.close();
})();
