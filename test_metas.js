// Pruebas de metas, ingresos extra, dinero pendiente de mover, aportado a Inversión y KPIs nuevos
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs');
const F = '/home/claude/fonts/node_modules/@fontsource';
const URL = 'file:///home/claude/sff/dist/index.html';
const css = [['Manrope', [400, 500, 600, 700, 800], 'manrope'], ['Newsreader', [400, 500, 600], 'newsreader']].map(([fam, ws, dir]) =>
  ws.map((w) => `@font-face{font-family:'${fam}';font-weight:${w};font-style:normal;src:url(https://fonts.gstatic.com/local/${dir}/${dir}-latin-${w}-normal.woff2) format('woff2');}`).join('\n')).join('\n');
const errors = [];
let fallos = 0;
const R = (m) => console.log(m);
const OK = (cond, msg, extra) => { if (!cond) fallos++; R(`${cond ? 'OK   ' : 'FALLO'} ${msg}${extra !== undefined ? ' · ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : ''}`); };
async function nuevo(browser, w, tag, opt) {
  opt = opt || {};
  const ctx = await browser.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 2, hasTouch: w < 600, isMobile: w < 600 });
  await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: css }));
  await ctx.route('https://fonts.gstatic.com/**', (r) => { const p = r.request().url().split('/local/')[1]; const [dir, file] = p.split('/'); r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(`${F}/${dir}/files/${file}`) }); });
  await ctx.addInitScript((o) => { localStorage.setItem('sff4.bienvenida', '1'); if (!localStorage.getItem('sff4.ui')) localStorage.setItem('sff4.ui', JSON.stringify({ tema: o.tema || 'oscuro', vista: 'completa' })); if (o.ejemplo && !localStorage.getItem('sff4.modo')) localStorage.setItem('sff4.modo', 'ejemplo'); }, opt);
  const page = await ctx.newPage();
  if (opt.fecha) await page.clock.setFixedTime(new Date(opt.fecha));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(`[${tag}] ${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${tag}] pageerror: ${e.message}`));
  await page.goto(URL + '#resumen');
  await page.waitForTimeout(600);
  return { ctx, page };
}
async function clic(page, sel) { await page.evaluate((s) => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'center' }); }, sel); await page.waitForTimeout(60); await page.click(sel); await page.waitForTimeout(120); }
async function ruta(page, r) { await page.evaluate((x) => window.SFFApp.ir(x), r); await page.waitForTimeout(300); }
async function shot(page, name) { await page.screenshot({ path: `/home/claude/sff/shots/${name}.png`, fullPage: true }); }
async function sinScrollH(page, tag) { const vw = page.viewportSize().width; const sw = await page.evaluate(() => document.documentElement.scrollWidth); if (sw > vw) errors.push(`[${tag}] desborda en horizontal ${sw} > ${vw}`); }
const txt = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, sel);
const A = (page, fn) => page.evaluate(`(() => { const S = window.SFFApp.S, A = S.A, d = S.datos; return (${fn})(S, A, d); })()`);

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });

  // ===== 1. Resumen del ejemplo (22 nov 2026) =====
  let { ctx, page } = await nuevo(browser, 390, 'res', { ejemplo: true, fecha: '2026-11-22T10:00:00' });
  const kpis = await page.evaluate(() => Array.from(document.querySelectorAll('.kpis > .kpi')).map((k) => k.innerText.replace(/\s+/g, ' ').trim()));
  R('KPIs: \n  ' + kpis.join('\n  '));
  const sob = kpis.find((k) => /^Gastasteis de más|^Os sobró/.test(k));
  OK(sob && /Santander Común/.test(sob) && /Santander Marta/.test(sob) && /Santander Sergio/.test(sob), 'KPI del mes pasado con total y las 3 cuentas', sob);
  const s = await A(page, (S, A) => A.sobrante);
  OK(Math.abs(s.total - (s.cuentas.comun + s.cuentas.personalA + s.cuentas.personalB)) < 0.02, 'el total del mes pasado es la suma de las 3 cuentas', s);
  const inv = kpis.find((k) => /^Inversión rinde/.test(k));
  OK(inv && /\+346 €/.test(inv) && /\+5,3 %/.test(inv), 'KPI de inversión en € y %', inv);
  OK(kpis.some((k) => /^Metas a tiempo 3\s*de 3/.test(k)), 'KPI de metas: 3 de 3');
  OK(kpis.some((k) => /^Frente al plan −1\.264 €/.test(k)), 'Frente al plan sin la bolsa');
  OK(kpis.some((k) => /^Patrimonio en huchas .*De ello, \+346 € por la bolsa/.test(k)), 'Patrimonio separa el efecto de la bolsa');
  await clic(page, '[data-act=ir-plan]');
  await page.waitForTimeout(400);
  const plan = await page.evaluate(() => ({ ruta: window.SFFApp.S.ruta, top: Math.round(document.getElementById('sec-plan').getBoundingClientRect().top), cas: document.querySelector('.cascada') ? document.querySelector('.cascada').innerText.replace(/\s+/g, ' ') : null }));
  OK(plan.ruta === 'ahorro' && plan.top < 200 && /Real sin la bolsa/.test(plan.cas), 'Frente al plan lleva a la cascada de Ahorro', plan);
  const cas = await A(page, (S, A) => A.plan.cascada);
  OK(Math.abs(cas.plan - cas.gastos + cas.ingresos - cas.pendiente + cas.barrido + (cas.ahorroExtra || 0) - (cas.desvios || 0) - (cas.pagasSantander || 0) + cas.otros - cas.real) < 0.02, 'la cascada cuadra: plan − gastos + ingresos − pendiente + sobrante ± otros = real', cas);
  OK(await page.$('#sec-sobrante .sob-row') != null, 'Ahorro muestra lo que sobra cada mes');
  await sinScrollH(page, 'res evolucion');
  await shot(page, 'mt-evolucion');

  // ===== 2. Metas: crear, previsualizar, techo, pagar =====
  await ruta(page, 'metas');
  const h = await txt(page, '.headline');
  OK(h === 'Las 3 metas llegan a tiempo', 'titular de Metas', h);
  await sinScrollH(page, 'metas');
  await shot(page, 'mt-metas');
  await clic(page, '[data-act=meta-nueva][data-p=""]');
  await clic(page, '[data-act=meta-plant][data-p=piso]');
  const piso = await page.evaluate(() => ({ precio: document.querySelector('[data-meta=precio]').value, imp: document.querySelector('[data-meta=importe]').value, inv: document.querySelector('[data-act=meta-inv][data-v="1"]').getAttribute('aria-pressed') }));
  OK(piso.imp === '75000' && piso.inv === 'true', 'plantilla Casa: 30 % del precio y se apoya en Inversión', piso);
  await page.fill('[data-meta=precio]', '300000');
  await page.waitForTimeout(400);
  const prev = await page.evaluate(() => ({ imp: document.querySelector('[data-meta=importe]').value, prev: document.querySelector('[data-meta-prev]').innerText }));
  OK(prev.imp === '90000' && /Llega a tiempo|Faltarían/.test(prev.prev), 'al cambiar el precio recalcula el importe y la previsión', prev);
  await shot(page, 'mt-meta-sheet');
  await page.click('[data-act=cerrar-sheet] >> nth=1').catch(() => page.keyboard.press('Escape'));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  // nueva meta corta que no llega
  await clic(page, '[data-act=meta-nueva][data-p=""]');
  await clic(page, '[data-act=meta-plant][data-p=otra]');
  await page.fill('[data-meta=nombre]', 'Prueba: viaje a Japón');
  await page.fill('[data-meta=importe]', '6000');
  await page.selectOption('[data-meta=mes]', '4');
  await page.selectOption('[data-meta=anio]', '2027');
  await page.waitForTimeout(400);
  const pj = await txt(page, '[data-meta-prev]');
  OK(/Faltarían/.test(pj), 'previsión de una meta que no llega', pj);
  await clic(page, '[data-act=meta-guardar]');
  await page.waitForTimeout(300);
  const mj = await A(page, (S, A, d) => { const m = d.metas.find((x) => x.nombre === 'Prueba: viaje a Japón'); const pm = A.metas.porMeta.find((x) => x.meta.id === m.id); return { m, llega: pm.proxima.llega, falta: pm.proxima.falta, cuota: pm.proxima.cuotaExtra, realista: pm.proxima.fechaRealista, avisos: A.avisos.map((a) => a.titulo).filter((t) => /meta/i.test(t)) }; });
  OK(mj.m.fecha === '2027-04' && mj.m.importe === 6000 && !mj.llega && mj.avisos.length, 'meta guardada; no llega y lo avisa', mj);
  // techo de Objetivos
  await page.fill('[data-ajuste=techo]', '100');
  await page.dispatchEvent('[data-ajuste=techo]', 'change');
  await page.waitForTimeout(300);
  const techo = await A(page, (S, A, d) => ({ techo: d.ajustes.techoObjetivos, exceso: A.metas.exceso, aviso: A.avisos.some((a) => a.clave === 'techo') }));
  OK(techo.techo === 100 && techo.exceso === 0 && !techo.aviso, 'techo bajo pero todo Objetivos está apartado: no propone mover', techo);
  await page.fill('[data-ajuste=techo]', '');
  await page.dispatchEvent('[data-ajuste=techo]', 'change');
  await page.waitForTimeout(300);
  OK((await A(page, (S, A, d) => d.ajustes.techoObjetivos)) === null, 'vacío = sin techo');
  // marcar pagada la meta de Japón
  const idJ = mj.m.id;
  await clic(page, `[data-act=meta-pagar][data-id="${idJ}"]`);
  await page.waitForTimeout(300);
  const hoja = await page.evaluate(() => ({ t: document.querySelector('#sheet-t').textContent, meta: window.SFFApp.S.imp.metaId, org: window.SFFApp.S.imp.origen, nota: document.querySelector('.sheet .callout.accent').innerText }));
  OK(hoja.t === 'Pagar meta' && hoja.meta === idJ && hoja.org.length && hoja.org[0].cuenta === 'objetivos', 'pagar meta abre el gasto con la meta y propone Objetivos primero', hoja);
  await page.fill('[data-imp=importe]', '600');
  await page.waitForTimeout(200);
  await clic(page, '[data-act=imp-guardar]');
  await page.waitForTimeout(300);
  const pag = await A(page, (S, A, d) => { const i = d.imprevistos.find((x) => x.metaId && x.descripcion.startsWith('Prueba')); const pm = A.metas.porMeta.find((x) => x.meta.id === i.metaId); return { i: { metaId: i.metaId, metaClave: i.metaClave, importe: i.importe, tipoGasto: i.tipoGasto }, proxima: pm.proxima, conFecha: A.metas.conFecha }; });
  const japonPagadas = await A(page, (S, A, d) => d.imprevistos.filter((x) => x.metaId && x.descripcion.startsWith('Prueba')).length);
  OK(pag.proxima === null && japonPagadas === 1, 'la meta queda pagada y deja de contar', pag);
  await ruta(page, 'metas');
  OK(/Cumplida/.test(await txt(page, '.meta-cards')), 'la tarjeta muestra Cumplida');
  await ctx.close();

  // ===== 3. Ingresos extra =====
  ({ ctx, page } = await nuevo(browser, 390, 'ing', { ejemplo: true, fecha: '2026-11-22T10:00:00' }));
  await ruta(page, 'extraordinarios');
  await clic(page, '[data-act=extra-tab][data-v=ingresos]');
  OK(/ingresos extra/.test(await txt(page, '.headline')), 'pestaña Ingresos', await txt(page, '.headline'));
  OK(/Pendiente de mover: 180 €/.test(await txt(page, '.callout.warn')), 'avisa de la bici pendiente de mover');
  await sinScrollH(page, 'ingresos');
  await shot(page, 'mt-ingresos');
  await clic(page, '[data-act=ing-nuevo]');
  await page.fill('[data-ing=concepto]', 'Prueba: bonus');
  await page.fill('[data-ing=importe]', '250');
  await clic(page, '[data-act=ing-cuenta][data-v=personalA]');
  const def = await page.evaluate(() => ({ rep: window.SFFApp.S.ing.reparto, movido: window.SFFApp.S.ing.movido, dis: document.querySelector('[data-act=ing-guardar]').disabled, nota: document.querySelector('[data-ing-repnota]').innerText }));
  OK(def.rep.length === 1 && def.rep[0].destino === 'fondoEmergencia' && def.rep[0].importe === '250' && def.movido === false && def.dis === false, 'propone el reparto del plan (Emergencia 250 €) y sin mover', def);
  await page.selectOption('[data-ing-radd]', 'personalA');
  await page.waitForTimeout(100);
  await page.fill('[data-ing-rl="0"]', '200');
  let rp = await page.evaluate(() => ({ dis: document.querySelector('[data-act=ing-guardar]').disabled, nota: document.querySelector('[data-ing-repnota]').innerText }));
  OK(rp.dis === true && /Reparto: 200\D+250/.test(rp.nota), 'añadir Santander Marta con el resto y descuadrar bloquea guardar', rp);
  await page.fill('[data-ing-rl="1"]', '50');
  rp = await page.evaluate(() => ({ dis: document.querySelector('[data-act=ing-guardar]').disabled, rep: window.SFFApp.S.ing.reparto }));
  OK(rp.dis === false, 'cuadrado (200 a Emergencia + 50 a Santander Marta) deja guardar', rp);
  await shot(page, 'mt-ing-sheet');
  await clic(page, '[data-act=ing-guardar]');
  await page.waitForTimeout(300);
  let pm = await A(page, (S, A) => ({ tot: A.porMoverTotal, refs: A.porMover.map((x) => x.concepto), aviso: (A.avisos.find((a) => a.clave === 'porMover') || {}).titulo, ini: A.ini.extraPorMover }));
  OK(pm.tot === 380 && pm.refs.includes('Prueba: bonus') && /380/.test(pm.aviso), 'solo la parte que va a fondos (200 €) queda pendiente de mover', pm);
  const gB = await A(page, (S, A, d) => d.ingresosExtra.find((x) => x.concepto === 'Prueba: bonus'));
  OK(JSON.stringify(gB.reparto) === JSON.stringify([{ destino: 'fondoEmergencia', importe: 200 }, { destino: 'personalA', importe: 50 }]) && gB.destino === 'fase', 'guarda el reparto elegido', gB.reparto);
  const idB = await A(page, (S, A, d) => d.ingresosExtra.find((x) => x.concepto === 'Prueba: bonus').id);
  await clic(page, `[data-act=ing-edit][data-id="${idB}"]`);
  await clic(page, '[data-act=ing-movido][data-v="1"]');
  await clic(page, '[data-act=ing-guardar]');
  await page.waitForTimeout(300);
  pm = await A(page, (S, A) => ({ tot: A.porMoverTotal }));
  OK(pm.tot === 180, 'al marcarlo como movido sale de lo pendiente', pm);
  // previsto: suma en la proyección del mes siguiente
  const antes = await A(page, (S, A) => A.proy.find((p) => p.mes === '2027-03').saldos);
  await clic(page, '[data-act=ing-nuevo]');
  await clic(page, '[data-act=ing-tipo][data-v=previsto]');
  await page.fill('[data-ing=concepto]', 'Prueba: herencia');
  await page.fill('[data-ing=importe]', '1000');
  await page.fill('[data-ing=mes]', '1');
  await page.waitForTimeout(100);
  await clic(page, '[data-act=ing-guardar]');
  await page.waitForTimeout(300);
  const desp = await A(page, (S, A) => A.proy.find((p) => p.mes === '2027-03').saldos);
  const sumA = Object.values(antes).reduce((a, b) => a + b, 0), sumD = Object.values(desp).reduce((a, b) => a + b, 0);
  OK(Math.abs(sumD - sumA - 1000) < 1, 'un ingreso previsto suma 1.000 € a la proyección', { antes: Math.round(sumA), despues: Math.round(sumD) });
  await ruta(page, 'resumen');
  const kAl = await txt(page, '.kpi.alerta');
  OK(/Diciembre .*Prueba: herencia \(ingreso\) \+1\.000/.test(kAl), 'el KPI de extraordinarios incluye el ingreso previsto', kAl);
  await ctx.close();

  // ===== 4. Registrar el 5 de diciembre: dinero extra y aportado =====
  ({ ctx, page } = await nuevo(browser, 390, 'reg', { ejemplo: true, fecha: '2026-12-05T10:00:00' }));
  await ruta(page, 'registrar');
  const ex = await page.evaluate(() => Array.from(document.querySelectorAll('.x-row')).map((r) => r.innerText.replace(/\s+/g, ' ')));
  OK(ex.some((x) => /Venta de la bici/.test(x)), 'Registrar lista el dinero extra pendiente', ex);
  const e1 = await page.evaluate(() => ({ em: document.querySelector('[data-act=reg-esp][data-k=fondoEmergencia]').getAttribute('data-v'), co: document.querySelector('[data-act=reg-esp][data-k=comun]').getAttribute('data-v'), ap: document.querySelector('[data-act=reg-esp][data-k=inversionAportado]').getAttribute('data-v') }));
  await clic(page, '.x-row [data-act=reg-mov][data-ref="ing:ing_ej_2"][data-v="0"]');
  const e2 = await page.evaluate(() => ({ em: document.querySelector('[data-act=reg-esp][data-k=fondoEmergencia]').getAttribute('data-v'), co: document.querySelector('[data-act=reg-esp][data-k=comun]').getAttribute('data-v') }));
  OK(Math.abs(e1.em - e2.em - 180) < 0.01 && Math.abs(e2.co - e1.co - 180) < 0.01, 'marcar Pendiente pasa 180 € de Emergencia a la cuenta común en lo esperado', { e1, e2 });
  await shot(page, 'mt-registrar');
  await clic(page, '[data-act=reg-rellenar]');
  await page.fill('[data-reg=fondoInversion]', '1300');
  await clic(page, 'form[data-form=reg] button[type=submit]'); if (await page.$('[data-act=reg-forzar]')) await clic(page, '[data-act=reg-forzar]');
  await page.waitForTimeout(400);
  const est = await A(page, (S, A, d) => { const e = d.estados[d.estados.length - 1]; return { fecha: e.fecha, ap: e.inversionAportado, pend: e.pendientesDeMover, inv: A.inversion, porMover: A.porMover.map((x) => x.concepto), sob: A.sobrante && A.sobrante.desde }; });
  OK(est.fecha === '2026-12-05' && est.ap === Number(e1.ap) && est.pend && est.pend[0].concepto === 'Venta de la bici', 'la medición guarda lo aportado y lo pendiente', est);
  OK(est.inv.conocido && Math.abs(est.inv.resultado - (1300 - est.ap)) < 0.01, 'rentabilidad = valor − aportado', est.inv);
  OK(est.porMover.includes('Venta de la bici') && est.sob === '2026-11-05', 'sigue pendiente y el mes pasado se recalcula', est);
  const avs = await A(page, (S, A) => A.avisos.filter((a) => a.clave === 'saldos').map((a) => a.lineas));
  OK(!avs.length || !JSON.stringify(avs).includes('Inversión'), 'la bolsa no genera aviso de saldo distinto', avs);
  // JSON
  const js = await page.evaluate(() => JSON.parse(JSON.stringify(window.SFFApp.C.serializar(window.SFFApp.S.datos))));
  OK(js.metas.length === 3 && js.ingresosExtra.length === 3 && js.ajustes.techoObjetivos === 12000 && js.estados.some((e) => e.inversionAportado != null && e.pendientesDeMover), 'el JSON guarda metas, ingresos, techo, aportado y pendientes', { metas: js.metas.length, ing: js.ingresosExtra.length });
  const vuelta = await page.evaluate((j) => { const C = window.SFFApp.C; const n = C.normalizar(JSON.stringify(j)); return { metas: n.datos.metas.length, ing: n.datos.ingresosExtra.length, pend: n.datos.estados.filter((e) => e.pendientesDeMover).length }; }, js);
  OK(vuelta.metas === 3 && vuelta.ing === 3 && vuelta.pend >= 1, 'el JSON se vuelve a leer igual', vuelta);
  await ctx.close();

  // ===== 5. Futuro: la meta de julio de 2027 se da por pagada =====
  ({ ctx, page } = await nuevo(browser, 390, 'fut', { ejemplo: true, fecha: '2026-11-22T10:00:00' }));
  await page.selectOption('[data-viaje]', '2027-08');
  await page.waitForTimeout(500);
  const fut = await A(page, (S, A) => ({ hoy: A.hoy, venc: A.metas.vencidas.map((v) => v.meta.nombre + ' ' + v.mes), saldos: A.avisos.filter((a) => a.clave === 'saldos').length, metasAv: A.avisos.filter((a) => /meta/i.test(a.titulo)).map((a) => a.titulo), prox: A.metas.porMeta.map((x) => x.meta.nombre + ':' + (x.proxima ? x.proxima.mes : '-')) }));
  OK(!fut.venc.length && fut.saldos === 0 && fut.prox.includes('Vacaciones de verano:2028-07'), 'en agosto de 2027 las vacaciones ya cuentan como pagadas y la siguiente es 2028', fut);
  await ruta(page, 'metas'); await shot(page, 'mt-metas-futuro');
  await ctx.close();

  // ===== 5b. Ajustes nuevos: nómina real, mejora, confirmar movimiento, fecha posible, ayuda entre miembros =====
  ({ ctx, page } = await nuevo(browser, 390, 'aj', { ejemplo: true, fecha: '2026-11-22T10:00:00' }));
  const kS = await txt(page, '.kpi-sob');
  OK(/Aparte, nóminas frente a vuestras reglas: Marta −36 €/.test(kS), 'el KPI separa la nómina de Marta (−36 €)', kS);
  OK(await A(page, (S, A) => A.avisos.some((a) => a.clave === 'nomina')), 'aviso: la nómina lleva 3 meses por debajo');
  const casN = await A(page, (S, A) => A.plan.cascada);
  OK(casN.ingresos === 180 && casN.ingresosPlan === 310, 'la renta (como nómina) va en el plan; la bici cuenta como mejora', casN);
  // confirmar el movimiento desde el aviso del Resumen
  const bot = await page.$('.aviso [data-act=mov-hecho]');
  OK(!!bot, 'el aviso de dinero por mover tiene botón «Ya está movido»');
  await clic(page, '.aviso [data-act=mov-hecho]');
  await page.waitForTimeout(300);
  const tras = await A(page, (S, A, d) => ({ pm: A.porMover.length, aviso: A.avisos.some((a) => a.clave === 'porMover'), mov: d.estados[d.estados.length - 1].pendientesDeMover[0].movidoEl }));
  OK(tras.pm === 0 && !tras.aviso && tras.mov === '2026-11-22', 'al confirmarlo desaparece el aviso y queda la fecha', tras);
  // nómina en Registrar (5 de diciembre de 2026 no: hoy es 22 nov; la medición sería del mismo ciclo) → comprobar campos
  await ruta(page, 'registrar');
  const nomIn = await page.evaluate(() => Array.from(document.querySelectorAll('[data-reg-nom]')).map((i) => i.value));
  OK(nomIn.length === 2 && nomIn[0] === '2150' && nomIn[1] === '1190', 'Registrar propone la nómina del Anexo', nomIn);
  await page.fill('[data-reg-nom=A]', '2110');
  OK(/−40 € frente a vuestras reglas/.test(await txt(page, '[data-nom-dif=A]')), 'muestra la diferencia al escribirla');
  await clic(page, '[data-act=reg-rellenar]');
  await clic(page, 'form[data-form=reg] button[type=submit]'); if (await page.$('[data-act=reg-forzar]')) await clic(page, '[data-act=reg-forzar]');
  await page.waitForTimeout(400);
  const eN = await A(page, (S, A, d) => d.estados.find((e) => e.fecha === '2026-11-22').nominas);
  OK(eN && eN.A === 2110 && eN.B == null, 'guarda solo la nómina que difiere', eN);
  // ingreso como nómina: no cambia frente al plan
  await ruta(page, 'ingresos');
  await clic(page, '[data-act=ing-nuevo]');
  await page.fill('[data-ing=concepto]', 'Prueba: paga no programada');
  await page.fill('[data-ing=importe]', '300');
  await page.fill('[data-ing=fecha]', '2026-11-20');
  await page.dispatchEvent('[data-ing=fecha]', 'input');
  await clic(page, '[data-act=ing-mejora][data-v="0"]');
  await clic(page, '[data-act=ing-movido][data-v="1"]');
  await clic(page, '[data-act=ing-guardar]');
  await page.waitForTimeout(300);
  const ingN = await A(page, (S, A, d) => d.ingresosExtra.find((i) => i.concepto === 'Prueba: paga no programada'));
  OK(ingN.mejora === false && ingN.movido === true, 'el ingreso guarda «como nómina»', ingN);
  await shot(page, 'mt-ajustes-ingresos');
  // meta: fecha posible y dependencia
  await ruta(page, 'metas');
  await clic(page, '[data-act=meta-nueva][data-p=""]');
  await clic(page, '[data-act=meta-plant][data-p=otra]');
  await page.fill('[data-meta=nombre]', 'Prueba: Japón');
  await page.fill('[data-meta=importe]', '6000');
  await page.selectOption('[data-meta=mes]', '4');
  await page.selectOption('[data-meta=anio]', '2027');
  await page.waitForTimeout(700);
  const pv = await txt(page, '[data-meta-prev]');
  OK(/Con el plan actual se llega en/.test(pv) && /depende de «Vacaciones de verano»/.test(pv), 'la meta recomienda fecha y dice de qué depende', pv);
  await clic(page, '[data-act=meta-usar-fecha]');
  await page.waitForTimeout(700);
  const pv2 = await txt(page, '[data-meta-prev]');
  OK(/Llega a tiempo/.test(pv2), 'con la fecha recomendada llega a tiempo', pv2);
  await page.screenshot({ path: '/home/claude/sff/shots/mt-meta-fecha.png' });
  await page.keyboard.press('Escape');
  await ctx.close();
  // ayuda entre miembros (motor intacto, órdenes reorganizadas)
  ({ ctx, page } = await nuevo(browser, 390, 'ayuda', { ejemplo: true, fecha: '2026-11-22T10:00:00' }));
  const ay = await page.evaluate(() => { const C = window.SFFApp.C, d = window.SFFApp.S.datos; const P = C.clone(C.paramsEnFecha(d, '2026-11-22')); P.ingresos.miembroA = 3600; P.ingresos.miembroB = 100; const o = C.ordenesDe(P, d.estados[d.estados.length - 1].saldos); return { mapa: o.mapa, ayuda: o.ayuda, a: o.totalA + o.quedaA + P.gastoFamiliar.domiciliadoMiembroA, b: o.totalB + o.quedaB + P.gastoFamiliar.domiciliadoMiembroB }; });
  OK(ay.ayuda.B === 180 && ay.mapa['A.otroMiembro'] === 180 && ay.a === 3600 && ay.b === 280, 'si Sergio cobra 100 €, Marta le pasa 180 € y todo cuadra', ay);
  const ay0 = await A(page, (S, A) => ({ ayuda: A.ordenes.ayuda, otro: Object.keys(A.ordenes.mapa).filter((k) => k.endsWith('otroMiembro')) }));
  OK(!ay0.otro.length, 'con sueldos normales no aparece transferencia entre vosotros', ay0);
  await ctx.close();

  // ===== 5c. Domiciliaciones con fechas e ingresos periódicos =====
  ({ ctx, page } = await nuevo(browser, 390, 'per', { ejemplo: true, fecha: '2026-11-22T10:00:00' }));
  const rec = await page.evaluate(() => { const C = window.SFFApp.C, d = window.SFFApp.S.datos; return { ago: C.recibosMes(d, '2026-08').map((x) => x.concepto), sep: C.recibosMes(d, '2026-09').map((x) => x.concepto) }; });
  OK(rec.ago.includes('Préstamo del sofá') && !rec.sep.includes('Préstamo del sofá'), 'el préstamo con fecha de fin deja de cobrarse en septiembre', rec);
  await ruta(page, 'configuracion');
  OK(/terminó en ago 2026/.test(await txt(page, '#sec-dom') || await txt(page, '#view')), 'la lista de domiciliaciones dice que terminó');
  await clic(page, '[data-act=dom-nueva]');
  await page.fill('[data-dom=concepto]', 'Prueba: préstamo');
  await page.fill('[data-dom=importe]', '120');
  await page.fill('[data-dom=desde]', '2026-12');
  await page.fill('[data-dom=hasta]', '2027-11');
  await clic(page, '[data-act=dom-guardar]');
  await page.waitForTimeout(300);
  const dom = await page.evaluate(() => { const C = window.SFFApp.C, d = window.SFFApp.S.datos; const x = d.domiciliaciones.find((y) => y.concepto === 'Prueba: préstamo'); return { x, nov: C.recibosMes(d, '2026-11').some((y) => y.id === x.id), dic: C.recibosMes(d, '2026-12').some((y) => y.id === x.id), dic27: C.recibosMes(d, '2027-12').some((y) => y.id === x.id) }; });
  OK(dom.x.desde === '2026-12' && dom.x.hasta === '2027-11' && !dom.nov && dom.dic && !dom.dic27, 'una domiciliación nueva solo cuenta entre sus fechas', dom);
  // ingreso periódico con parte a fondos
  await ruta(page, 'ingresos');
  OK(/Alquiler de la plaza de garaje/.test(await txt(page, '#view')), 'la pestaña Ingresos lista el periódico del ejemplo');
  await clic(page, '[data-act=ing-nuevo]');
  await clic(page, '[data-act=ing-tipo][data-v=periodico]');
  await page.fill('[data-ing=concepto]', 'Prueba: ayuda');
  await page.fill('[data-ing=importe]', '100');
  await page.fill('[data-ing=dia]', '10');
  await page.fill('[data-ing=desde]', '2026-11');
  await page.fill('[data-ing=hasta]', '2027-04');
  await page.waitForTimeout(100);
  const pmej = await page.evaluate(() => window.SFFApp.S.ing.mejora);
  await page.screenshot({ path: '/home/claude/sff/shots/mt-ing-periodico.png' });
  await clic(page, '[data-act=ing-guardar]');
  await page.waitForTimeout(300);
  const per = await A(page, (S, A, d) => { const t = d.ingresosPeriodicos.find((x) => x.concepto === 'Prueba: ayuda'); const inst = window.SFFApp.C.listaIngresos(d).filter((x) => x.plantillaId === t.id); return { t, reales: inst.filter((x) => x.tipo === 'real').map((x) => x.fecha), previstos: inst.filter((x) => x.tipo === 'previsto').map((x) => x.mesReferencia), pm: A.porMover.map((x) => x.ref) }; });
  OK(pmej === false && per.t.desde === '2026-11' && per.reales.join() === '2026-11-10' && per.previstos.join() === '2026-12,2027-01,2027-02,2027-03,2027-04' && per.pm.includes(`ing:${per.t.id}@2026-11`), 'el periódico genera un cobro ocurrido (por mover) y 5 previstos', per);
  await ruta(page, 'resumen');
  await page.evaluate((ref) => document.querySelector(`.aviso [data-ref="${ref}"]`).click(), `ing:${per.t.id}@2026-11`);
  await page.waitForTimeout(300);
  const per2 = await A(page, (S, A, d) => ({ movidos: d.ingresosPeriodicos.find((x) => x.concepto === 'Prueba: ayuda').movidos, pm: A.porMover.length }));
  OK(per2.movidos.join() === '2026-11' && per2.pm === 1, 'confirmar el cobro lo marca como movido en el periódico', per2);
  const js2 = await page.evaluate(() => window.SFFApp.C.serializar(window.SFFApp.S.datos));
  OK(js2.ingresosPeriodicos.length === 2 && js2.domiciliaciones.some((x) => x.hasta === '2027-11'), 'el JSON guarda periódicos y fechas de domiciliaciones');
  await ctx.close();

  // ===== 5d. Pagas extra del Anexo: nómina esperada, reparto al registrar y aviso =====
  ({ ctx, page } = await nuevo(browser, 390, 'paga', { fecha: '2026-12-05T10:00:00' }));
  await page.evaluate(() => { const S = window.SFFApp.S; const a = S.datos.anexo[S.datos.anexo.length - 1]; a.params.pagasExtra = { miembroA: [], miembroB: [{ mes: 12, importe: 1500 }], personalPct: 0, reparto: 'fase' }; window.SFFApp.recalcular(); window.SFFApp.ir('registrar'); });
  await page.waitForTimeout(400);
  const nomB = await page.evaluate(() => document.querySelector('[data-reg-nom=B]').value);
  OK(nomB === '3000', 'en el ciclo de la paga se espera nómina + paga (3.000 €)', nomB);
  OK(/Paga extra de María/.test(await txt(page, '.reg-extra')), 'Registrar muestra la paga con su reparto');
  const espAntes = await page.evaluate(() => document.querySelector('[data-act=reg-esp][data-k=comun]').getAttribute('data-v'));
  await clic(page, '[data-act=paga-repartir]');
  await page.fill('[data-pr-rl="0"]', '1200');
  await page.selectOption('[data-pr-add]', 'comun');
  await page.waitForTimeout(100);
  await clic(page, '[data-act=paga-guardar]');
  await page.waitForTimeout(300);
  const espDesp = await page.evaluate(() => document.querySelector('[data-act=reg-esp][data-k=comun]').getAttribute('data-v'));
  OK(Number(espDesp) - Number(espAntes) === 300, 'si 300 € de la paga van a la Común, la Común espera 300 € más', { espAntes, espDesp });
  await clic(page, '[data-act=reg-rellenar]');
  await clic(page, 'form[data-form=reg] button[type=submit]'); if (await page.$('[data-act=reg-forzar]')) await clic(page, '[data-act=reg-forzar]');
  await page.waitForTimeout(400);
  const ep = await A(page, (S, A, d) => d.estados.find((e) => e.fecha === '2026-12-05').pagas);
  OK(ep && ep[0].reparto.length === 2 && ep[0].reparto.some((l) => l.destino === 'comun' && l.importe === 300), 'la medición guarda el reparto de la paga', ep);
  await ctx.close();
  ({ ctx, page } = await nuevo(browser, 390, 'paga2', { fecha: '2026-11-23T10:00:00' }));
  await page.evaluate(() => { const S = window.SFFApp.S; const a = S.datos.anexo[S.datos.anexo.length - 1]; a.params.pagasExtra = { miembroA: [], miembroB: [{ mes: 12, importe: 1500 }], personalPct: 0, reparto: 'fase' }; window.SFFApp.recalcular(); window.SFFApp.render(); });
  await page.waitForTimeout(300);
  OK(/Diciembre .*Paga extra de María/.test(await txt(page, '.kpi.alerta') || ''), 'el Resumen avisa de la paga del mes que viene', await txt(page, '.kpi.alerta'));
  await ctx.close();

  // ===== 6. Datos reales: sin metas ni ingresos, nada se rompe =====
  ({ ctx, page } = await nuevo(browser, 390, 'real', { fecha: '2026-11-22T10:00:00' }));
  for (const r of ['resumen', 'metas', 'extraordinarios', 'ingresos', 'registrar', 'patrimonio', 'ahorro', 'ninos', 'transferencias', 'este-mes']) { await ruta(page, r); await sinScrollH(page, 'real ' + r); const e = await page.$('#view .err:not(.hidden):not(:empty)'); OK(!e, `datos reales · ${r} se pinta`); }
  await ruta(page, 'metas'); await shot(page, 'mt-real-metas');
  OK(/Vacaciones de verano/.test(await txt(page, '#view')), 'Metas con los datos reales (vacaciones, piso, reforma)');
  await ctx.close();

  // ===== 7. Claro y escritorio =====
  for (const [w, tema] of [[390, 'claro'], [1280, 'oscuro'], [1280, 'claro']]) {
    ({ ctx, page } = await nuevo(browser, w, `${w}${tema}`, { ejemplo: true, tema, fecha: '2026-11-22T10:00:00' }));
    for (const r of ['resumen', 'metas', 'ingresos', 'patrimonio', 'ahorro']) { await ruta(page, r); await sinScrollH(page, `${w}${tema} ${r}`); await shot(page, `mt-${w}${tema[0]}-${r}`); }
    await ctx.close();
  }

  await browser.close();
  R(`\n${fallos ? fallos + ' FALLOS' : 'TODO OK'}`);
  R('ERRORES/AVISOS DE CONSOLA: ' + (errors.length ? '\n' + errors.join('\n') : 'ninguno'));
})().catch((e) => { console.error('TEST CRASH', e); process.exit(1); });
