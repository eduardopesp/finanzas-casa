const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs');
const F = '/home/claude/fonts/node_modules/@fontsource';
const URL = 'file:///home/claude/sff/dist/index.html';
const css = [['Manrope',[400,500,600,700,800],'manrope'],['Newsreader',[400,500,600],'newsreader']].map(([fam,ws,dir]) =>
  ws.map(w => `@font-face{font-family:'${fam}';font-weight:${w};font-style:normal;font-display:swap;src:url(https://fonts.gstatic.com/local/${dir}/${dir}-latin-${w}-normal.woff2) format('woff2');}`).join('\n')).join('\n');
const errors = [];
const R = (m) => console.log(m);
async function nuevo(browser, w, h, tema, tag) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: w < 600, isMobile: w < 600, permissions: ['clipboard-read', 'clipboard-write'] });
  await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: css }));
  await ctx.route('https://fonts.gstatic.com/**', (r) => { const p = r.request().url().split('/local/')[1]; const [dir, file] = p.split('/'); r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(`${F}/${dir}/files/${file}`) }); });
  if (tema) await ctx.addInitScript((t) => { if (!localStorage.getItem('sff4.ui')) localStorage.setItem('sff4.ui', JSON.stringify({ tema: t })); }, tema);
  const page = await ctx.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(`[${tag}] ${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${tag}] pageerror: ${e.message}`));
  return { ctx, page };
}
async function clic(page, sel) { await page.evaluate((sel) => { const e = document.querySelector(sel); if (e) e.scrollIntoView({ block: 'center' }); }, sel); await page.waitForTimeout(60); await page.click(sel); }
async function ruta(page, r) { await page.evaluate((r) => window.SFFApp.ir(r), r); await page.waitForTimeout(350); }
async function sinScrollH(page, tag) { const vw = page.viewportSize().width; const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth })); if (o.sw > vw || o.w > vw) errors.push(`[${tag}] horizontal overflow ${o.sw} > ${o.w}`); return o; }
async function shot(page, name) { await page.screenshot({ path: `/home/claude/sff/shots/${name}.png`, fullPage: true }); }
const RUTAS = ['resumen', 'este-mes', 'registrar', 'gastos-extra', 'patrimonio', 'ahorro', 'ninos', 'transferencias', 'configuracion', 'datos'];
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  // ===== 390 oscuro: datos reales =====
  let { ctx, page } = await nuevo(browser, 390, 844, null, 'm390d');
  await page.goto(URL + '#resumen');
  await page.waitForTimeout(800);
  const st = await page.evaluate(() => { const A = window.SFFApp.S.A; return { pat: A.patrimonio, fase: A.fase, n: window.SFFApp.S.datos.estados.length, anexo: window.SFFApp.S.datos.anexo.length, imp: window.SFFApp.S.datos.imprevistos.map(i => i.descripcion + '|' + i.tipo), borr: window.SFFApp.S.datos.borrados.length, h1: document.querySelector('.headline').textContent }; });
  R('CARGA JSON real: ' + JSON.stringify(st));
  for (const r of RUTAS) { await ruta(page, r); await sinScrollH(page, 'm390d ' + r); await shot(page, `m390d-${r}`); }
  // sumas de órdenes
  const sumas = await page.evaluate(() => { const A = window.SFFApp.S.A; const ap = A.ordenes.aportaciones; const P = A.params; return { A: A.ordenes.totalA + A.ordenes.quedaA + ap.gasto.domiciliadoA, ingA: P.ingresos.miembroA, B: A.ordenes.totalB + A.ordenes.quedaB + ap.gasto.domiciliadoB, ingB: P.ingresos.miembroB, sumaMapa: Object.values(A.ordenes.mapa).reduce((a, b) => a + b, 0), totAB: A.ordenes.totalA + A.ordenes.totalB }; });
  R('SUMAS órdenes: ' + JSON.stringify(sumas) + (sumas.A === sumas.ingA && sumas.B === sumas.ingB && sumas.sumaMapa === sumas.totAB ? '  OK' : '  FALLO'));
  // ===== imprevisto repartido en 2 cuentas =====
  await ruta(page, 'gastos-extra');
  await clic(page, '[data-act=imp-nuevo]');
  await page.waitForTimeout(350);
  await page.fill('[data-imp=descripcion]', 'Prueba: ruedas bici');
  await clic(page, '[data-act=imp-tg][data-v=individual]');
  await page.fill('[data-imp=importe]', '500');
  await page.waitForTimeout(150);
  let rep = await page.evaluate(() => ({ txt: document.querySelector('[data-reparto]').textContent, org: window.SFFApp.S.imp.origen, dis: document.querySelector('[data-act=imp-guardar]').disabled }));
  R('PROPUESTA individual Edu 500: ' + JSON.stringify(rep));
  await shot(page, 'm390d-imp-sheet');
  // editar a mano: descuadrar y volver a cuadrar
  const inputs = await page.$$('[data-org]');
  await inputs[1].fill('300');
  rep = await page.evaluate(() => ({ txt: document.querySelector('[data-reparto]').textContent, dis: document.querySelector('[data-act=imp-guardar]').disabled }));
  R('Descuadrado: ' + JSON.stringify(rep));
  await inputs[1].fill('400');
  rep = await page.evaluate(() => ({ txt: document.querySelector('[data-reparto]').textContent, dis: document.querySelector('[data-act=imp-guardar]').disabled }));
  R('Cuadrado: ' + JSON.stringify(rep));
  await clic(page, '[data-act=imp-guardar]');
  await page.waitForTimeout(400);
  const trasImp = await page.evaluate(() => { const S = window.SFFApp.S; const i = S.datos.imprevistos.find(x => x.descripcion.startsWith('Prueba')); return { imp: i, ini: S.A.ini.saldos, posteriores: S.A.ini.posteriores.length, medido: S.A.ini.ultimo.saldos }; });
  R('GUARDADO imprevisto: ' + JSON.stringify(trasImp));
  const sumaOrg = trasImp.imp.origen.reduce((a, o) => a + o.importe, 0);
  R(`  origen suma ${sumaOrg} = importe ${trasImp.imp.importe}: ${sumaOrg === trasImp.imp.importe ? 'OK' : 'FALLO'}; personalA ${trasImp.medido.fondoPersonalMiembroA}→${trasImp.ini.fondoPersonalMiembroA}, emergencia ${trasImp.medido.fondoEmergencia}→${trasImp.ini.fondoEmergencia}`);
  await shot(page, 'm390d-imprevistos-tras');
  // ===== registrar medición =====
  await ruta(page, 'registrar');
  const esp = await page.evaluate(() => Array.from(document.querySelectorAll('[data-act=reg-esp]')).map(b => b.getAttribute('data-k') + '=' + b.getAttribute('data-v')));
  R('ESPERADOS (deben descontar el imprevisto): ' + esp.join(', '));
  await clic(page, '[data-act=reg-rellenar]');
  await page.fill('[data-reg=fondoInversion]', '251,30');
  await page.fill('[data-reg=comun]', '3.420');
  await page.waitForTimeout(100);
  const dif = await page.evaluate(() => Array.from(document.querySelectorAll('[data-dif]')).map(e => e.getAttribute('data-dif') + ':' + e.textContent).filter(s => !s.endsWith(':')));
  R('DIFERENCIAS en vivo: ' + dif.join(' | '));
  await clic(page, 'form[data-form=reg] button[type=submit]'); if (await page.$('[data-act=reg-forzar]')) await clic(page, '[data-act=reg-forzar]');
  await page.waitForTimeout(500);
  const res = await page.evaluate(() => ({ titulo: document.querySelector('.headline').textContent, avisos: Array.from(document.querySelectorAll('.card .aviso-t')).map(e => e.textContent), lineas: Array.from(document.querySelectorAll('.card .lineas li')).slice(0, 12).map(e => e.textContent), n: window.SFFApp.S.datos.estados.length }));
  R('TRAS GUARDAR: ' + JSON.stringify(res, null, 1));
  await shot(page, 'm390d-registrar-resultado');
  // ===== copiar y comprobar JSON =====
  await ruta(page, 'datos');
  await clic(page, '[data-act=copiar]');
  await page.waitForTimeout(300);
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  const j = JSON.parse(clip);
  R('JSON copiado: ' + JSON.stringify({ formato: j.formato, version: j.version, claves: Object.keys(j), estados: j.estados.length, eventos: j.ajustes.eventos, imprevistos: j.imprevistos.length }));
  // simular app antigua: solo lee estados/anexo/ajustes
  const viejo = { estados: j.estados.every(e => e.saldos && e.operativos && e.fecha), anexo: j.anexo.every(a => a.params && a.vigenteDesde), eventosOk: j.ajustes.eventos.every(e => typeof e.mes === 'number' && e.fondo && e.importe > 0) };
  R('Lectura por app antigua: ' + JSON.stringify(viejo));
  // fusionar el archivo original
  const orig = fs.readFileSync('/home/claude/sff/data/real.json', 'utf8');
  await page.fill('[data-pegar]', orig);
  await clic(page, '[data-act=revisar]');
  await page.waitForTimeout(250);
  const prevTxt = await page.evaluate(() => document.querySelector('.callout.accent') && document.querySelector('.callout.accent').textContent);
  R('PREVIA fusión: ' + prevTxt);
  const antes = await page.evaluate(() => { const d = window.SFFApp.S.datos; return [d.estados.length, d.anexo.length, d.imprevistos.length]; });
  await clic(page, '[data-act=fusionar]');
  await page.waitForTimeout(300);
  const despues = await page.evaluate(() => { const d = window.SFFApp.S.datos; return [d.estados.length, d.anexo.length, d.imprevistos.length]; });
  R(`FUSIÓN por id: antes ${antes} después ${despues} ${JSON.stringify(antes) === JSON.stringify(despues) ? 'OK (sin duplicados)' : 'REVISAR'}`);
  // ver y corregir una medición
  await clic(page, '[data-act=est-ver]');
  await page.waitForTimeout(350);
  await shot(page, 'm390d-medicion-ver');
  await clic(page, '[data-act=est-editar]');
  await page.waitForTimeout(350);
  const idEd = await page.evaluate(() => window.SFFApp.S.estEdit.id);
  await page.fill('[data-est=fondoObjetivos]', '410');
  await page.fill('[data-est-nota]', 'Corregida');
  await shot(page, 'm390d-medicion-editar');
  await clic(page, '[data-act=est-guardar]');
  await page.waitForTimeout(350);
  const ed = await page.evaluate((id) => { const e = window.SFFApp.S.datos.estados.find((x) => x.id === id); return { obj: e.saldos.fondoObjetivos, nota: e.nota, n: window.SFFApp.S.datos.estados.length }; }, idEd);
  R('EDICIÓN medición: ' + JSON.stringify(ed) + (ed.obj === 410 && ed.nota === 'Corregida' ? ' OK' : ' FALLO'));
  // borrado en dos pasos desde la ficha
  const n0 = await page.evaluate(() => window.SFFApp.S.datos.estados.length);
  await clic(page, '[data-act=est-ver]');
  await page.waitForTimeout(300);
  await clic(page, '[data-act=est-borrar]');
  const n1 = await page.evaluate(() => window.SFFApp.S.datos.estados.length);
  await clic(page, '[data-act=est-borrar].armed');
  await page.waitForTimeout(300);
  const n2 = await page.evaluate(() => ({ n: window.SFFApp.S.datos.estados.length, b: window.SFFApp.S.datos.borrados.length }));
  R(`BORRADO 2 pasos: ${n0} → (1er toque) ${n1} → (2º toque) ${n2.n}, lápidas ${n2.b}`);
  // ver y corregir una versión del Anexo
  await ruta(page, 'configuracion');
  await page.evaluate(() => document.querySelectorAll('details.fold').forEach((d) => (d.open = true)));
  const nAnx0 = await page.evaluate(() => window.SFFApp.S.datos.anexo.length);
  await clic(page, '[data-act=anexo-ver]');
  await page.waitForTimeout(350);
  await shot(page, 'm390d-version-ver');
  const idV = await page.evaluate(() => document.querySelector('.sheet [data-act=anexo-editar]').getAttribute('data-id'));
  await clic(page, '.sheet [data-act=anexo-editar]');
  await page.waitForTimeout(350);
  await page.fill('[data-anx-mot]', 'Cambio de límites operativos (corregido)');
  await page.fill('[data-anx="fondoEmergencia.mesesCobertura"]', '6');
  await clic(page, '[data-act=anexo-guardar]');
  await page.waitForTimeout(350);
  const v = await page.evaluate((id) => { const d = window.SFFApp.S.datos; const a = d.anexo.find((x) => x.id === id); return { n: d.anexo.length, motivo: a.motivo, meses: a.params.fondoEmergencia.mesesCobertura, objetivo: window.SFFApp.S.A.objetivoEmergencia }; }, idV);
  R(`EDICIÓN versión: antes ${nAnx0} versiones, después ${JSON.stringify(v)} ${v.n === nAnx0 && v.meses === 6 ? 'OK' : 'FALLO'}`);
  await ruta(page, 'datos');
  await shot(page, 'm390d-datos-tras');
  await ctx.close();

  // ===== ejemplo, 390 oscuro =====
  ({ ctx, page } = await nuevo(browser, 390, 844, null, 'm390ej'));
  await page.goto(URL + '#datos');
  await page.waitForTimeout(500);
  await clic(page, '[data-act=ejemplo-on]');
  await page.waitForTimeout(400);
  for (const r of RUTAS) { await ruta(page, r); await sinScrollH(page, 'm390ej ' + r); await shot(page, `m390ej-${r}`); }
  // tooltip táctil en la gráfica
  await ruta(page, 'resumen');
  const box = await (await page.$('#g-pat')).boundingBox();
  await page.evaluate(() => document.querySelector('#g-pat').scrollIntoView({ block: 'center' }));
  const box2 = await (await page.$('#g-pat')).boundingBox();
  await page.touchscreen.tap(box2.x + box2.width * 0.7, box2.y + box2.height * 0.5);
  await page.waitForTimeout(250);
  const tipOn = await page.evaluate(() => { const t = document.querySelector('#g-pat .tip'); return t && t.classList.contains('on') ? t.textContent : null; });
  R('TOOLTIP táctil patrimonio: ' + tipOn);
  await page.screenshot({ path: '/home/claude/sff/shots/m390ej-tooltip.png' });
  void box;
  await ctx.close();

  // ===== 390 claro, ejemplo =====
  ({ ctx, page } = await nuevo(browser, 390, 844, 'claro', 'm390l'));
  await page.goto(URL + '#datos');
  await page.waitForTimeout(400);
  await clic(page, '[data-act=ejemplo-on]');
  await page.waitForTimeout(300);
  for (const r of ['resumen', 'este-mes', 'gastos-extra', 'patrimonio', 'ahorro']) { await ruta(page, r); await sinScrollH(page, 'm390l ' + r); await shot(page, `m390l-${r}`); }
  await ruta(page, 'gastos-extra');
  await page.click('[data-act=imp-edit] >> nth=0');
  await page.waitForTimeout(350);
  await shot(page, 'm390l-imp-edit');
  await ctx.close();

  // ===== pagas extra y domiciliaciones periódicas (datos reales) =====
  ({ ctx, page } = await nuevo(browser, 390, 844, null, 'm390pg'));
  await page.goto(URL + '#configuracion'); await page.waitForTimeout(600);
  const hitoAntes = await page.evaluate(() => window.SFFApp.S.A.hitos.emergencia.mes);
  await page.evaluate(() => document.querySelectorAll('details.fold').forEach((d) => (d.open = true)));
  await clic(page, '[data-act=anexo-ver]'); await page.waitForTimeout(300);
  await clic(page, '.sheet [data-act=anexo-editar]'); await page.waitForTimeout(300);
  await clic(page, '[data-act=pg-preset][data-m=A]'); await page.waitForTimeout(100);
  await clic(page, '[data-act=pg-add][data-m=B]'); await page.waitForTimeout(100);
  await page.selectOption('[data-pg-mes="B:0"]', '12');
  await page.fill('[data-pg-imp="B:0"]', '1.500');
  await page.evaluate(() => document.querySelector('[data-anx-pagas]').scrollIntoView({ block: 'center' }));
  await page.screenshot({ path: '/home/claude/sff/shots/m390pg-anexo-pagas.png' });
  await clic(page, '[data-act=anexo-guardar]'); await page.waitForTimeout(400);
  const pg = await page.evaluate(() => { const A = window.SFFApp.S.A; return { anual: A.pagasAnuales, hito: A.hitos.emergencia.mes, ene: A.proy.find((p) => p.mes === '2027-01').pagas.map((x) => x.miembro + ':' + x.importe + '→' + JSON.stringify(x.aFondos)), jul: A.proy.find((p) => p.mes === '2027-07').pagas.length, kpi: document.body.innerText.includes('al año en pagas extra') || null }; });
  R(`PAGAS: emergencia completa antes ${hitoAntes} → ahora ${pg.hito} · ${JSON.stringify(pg)}`);
  // domiciliación anual aproximada
  await clic(page, '[data-act=dom-nueva]'); await page.waitForTimeout(300);
  await page.fill('[data-dom=concepto]', 'Seguro del coche');
  await page.fill('[data-dom=importe]', '480');
  await page.fill('[data-dom=dia]', '12');
  await page.selectOption('[data-dom=cadaMeses]', '12');
  await page.selectOption('[data-dom=primerMes]', '12');
  await clic(page, '[data-act=dom-tipo][data-v=aproximado]');
  const nota = await page.evaluate(() => document.querySelector('[data-dom-meses]').textContent);
  await page.screenshot({ path: '/home/claude/sff/shots/m390pg-dom-sheet.png' });
  await clic(page, '[data-act=dom-guardar]'); await page.waitForTimeout(300);
  await clic(page, '[data-act=dom-nueva]'); await page.waitForTimeout(300);
  await page.fill('[data-dom=concepto]', 'Gas'); await page.fill('[data-dom=importe]', '90'); await page.fill('[data-dom=dia]', '20');
  await page.selectOption('[data-dom=cadaMeses]', '2'); await page.selectOption('[data-dom=primerMes]', '1'); await clic(page, '[data-act=dom-tipo][data-v=aproximado]');
  await clic(page, '[data-act=dom-guardar]'); await page.waitForTimeout(300);
  const dom = await page.evaluate(() => { const S = window.SFFApp.S; return { doms: S.datos.domiciliaciones.map((x) => `${x.concepto}:${x.cadaMeses}/${x.primerMes}/${x.importeTipo}`), recibosCiclo: S.A.recibosCiclo.map((x) => x.concepto), avisos: S.A.avisos.map((a) => a.titulo), eqv: S.A.equivalenteRecibos }; });
  R('DOMICILIACIONES: nota "' + nota + '" · ' + JSON.stringify(dom));
  await page.evaluate(() => document.querySelector('#g-rec') && document.querySelector('#g-rec').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(200);
  await shot(page, 'm390pg-config');
  const ser = await page.evaluate(() => JSON.parse(JSON.stringify(window.SFFApp.C.serializar(window.SFFApp.S.datos))));
  R('JSON: pagas en anexo ' + JSON.stringify(ser.anexo[1].params.pagasExtra) + ' · dom ' + JSON.stringify(ser.domiciliaciones[0]));
  await ctx.close();
  // ===== ejemplo en diciembre: ciclo de enero con paga =====
  ({ ctx, page } = await nuevo(browser, 390, 844, null, 'm390dic'));
  await page.clock.setFixedTime(new Date('2026-12-12T10:00:00'));
  await page.goto(URL + '#datos'); await page.waitForTimeout(500);
  await clic(page, '[data-act=ejemplo-on]'); await page.waitForTimeout(300);
  await ruta(page, 'este-mes');
  const mes = await page.evaluate(() => ({ h: document.querySelector('.headline').textContent, tl: Array.from(document.querySelectorAll('.tl li')).map((li) => li.innerText.replace(/\n+/g, ' | ')).slice(0, 6), pagas: (document.querySelector('.callout.accent') || {}).innerText }));
  R('ESTE MES (12 dic, ejemplo): ' + JSON.stringify(mes, null, 1));
  await shot(page, 'm390dic-este-mes');
  await ruta(page, 'patrimonio'); await shot(page, 'm390dic-patrimonio'); await ruta(page, 'ahorro'); await shot(page, 'm390dic-ahorro');
  await ctx.close();

  // ===== KPIs: recibos y gastos extraordinarios (mes en curso + siguiente) =====
  ({ ctx, page } = await nuevo(browser, 390, 844, null, 'm390kpi'));
  await page.goto(URL + '#datos'); await page.waitForTimeout(500);
  await clic(page, '[data-act=ejemplo-on]'); await page.waitForTimeout(300);
  await ruta(page, 'resumen');
  const k = await page.evaluate(() => ({ recibos: document.querySelectorAll('.kpi-dos')[document.querySelectorAll('.kpi-dos').length - 1].innerText.replace(/\n+/g, ' | '), rojo: Array.from(document.querySelectorAll('.kpi-fila[data-act=ir-recibos] .kpi-fila-v')).map((e) => e.classList.contains('delta-neg')), gastos: (document.querySelector('.kpi.alerta') || {}).innerText }));
  R('KPI (22 nov, ejemplo): ' + JSON.stringify(k));
  await page.screenshot({ path: '/home/claude/sff/shots/m390kpi-resumen.png' });
  await page.evaluate(() => document.querySelectorAll('.kpi-fila[data-act=ir-recibos]')[1].click()); await page.waitForTimeout(500);
  R('IR A RECIBOS: ' + JSON.stringify(await page.evaluate(() => ({ ruta: window.SFFApp.S.ruta, top: Math.round(document.getElementById('sec-dom').getBoundingClientRect().top), bloque: document.querySelector('#sec-dom .callout .h3').textContent }))));
  // viaje al pasado en el ejemplo
  await page.selectOption('[data-viaje]', '2026-07'); await page.waitForTimeout(400);
  const pas = await page.evaluate(() => ({ cls: document.querySelector('.tiempo').className, estados: window.SFFApp.S.datos.estados.length, hoy: window.SFFApp.S.A.hoy, imp: window.SFFApp.S.datos.imprevistos.map((i) => i.descripcion), completos: window.SFFApp.S.datosGuard.estados.length }));
  R('PASADO jul 2026: ' + JSON.stringify(pas));
  await ruta(page, 'resumen'); await shot(page, 'm390viaje-pasado');
  await ruta(page, 'gastos-extra');
  await clic(page, '[data-act=imp-nuevo]'); await page.waitForTimeout(300);
  await page.fill('[data-imp=descripcion]', 'No debería guardarse'); await page.fill('[data-imp=importe]', '10'); await clic(page, '[data-act=imp-tg][data-v=familiarPequeno]');
  await clic(page, '[data-act=imp-guardar]'); await page.waitForTimeout(300);
  R('Bloqueo en el pasado: ' + JSON.stringify(await page.evaluate(() => ({ toast: document.querySelector('#toast').textContent, guardado: window.SFFApp.S.datosGuard.imprevistos.some((i) => i.descripcion === 'No debería guardarse') }))));
  // viaje al futuro
  await page.selectOption('[data-viaje]', '2027-03'); await page.waitForTimeout(400);
  await ruta(page, 'resumen');
  const fut = await page.evaluate(() => ({ cls: document.querySelector('.tiempo').className, estados: window.SFFApp.S.datos.estados.length, pat: window.SFFApp.S.A.patrimonio, h1: document.querySelector('.headline').textContent, gastos: (document.querySelector('.kpi.alerta') || {}).innerText }));
  R('FUTURO mar 2027: ' + JSON.stringify(fut));
  await shot(page, 'm390viaje-futuro');
  await clic(page, '[data-act=viaje-hoy]'); await page.waitForTimeout(300);
  R('Vuelta a hoy: ' + JSON.stringify(await page.evaluate(() => ({ viaje: window.SFFApp.S.viaje, estados: window.SFFApp.S.datos.estados.length, hoy: window.SFFApp.S.A.hoy }))));
  await ctx.close();
  // gasto extraordinario del mes en curso (ejemplo, 10 dic)
  ({ ctx, page } = await nuevo(browser, 390, 844, null, 'm390dic2'));
  await page.clock.setFixedTime(new Date('2026-12-10T10:00:00'));
  await page.goto(URL + '#datos'); await page.waitForTimeout(500);
  await clic(page, '[data-act=ejemplo-on]'); await page.waitForTimeout(300);
  await ruta(page, 'resumen');
  R('KPI GASTOS (10 dic): ' + await page.evaluate(() => (document.querySelector('.kpi.alerta') || {}).innerText));
  await page.screenshot({ path: '/home/claude/sff/shots/m390dic2-resumen.png' });
  await page.evaluate(() => document.querySelector('.kpi.alerta .kpi-fila[data-act]').click()); await page.waitForTimeout(400);
  R('Al tocar diciembre (paga + gasto) va a: ' + await page.evaluate(() => window.SFFApp.S.ruta));
  await ctx.close();
  // datos reales: viaje al futuro y escritorio
  ({ ctx, page } = await nuevo(browser, 1280, 860, null, 'd1280viaje'));
  await page.goto(URL + '#resumen'); await page.waitForTimeout(500);
  await page.selectOption('[data-viaje]', '2027-11'); await page.waitForTimeout(400);
  R('REAL futuro nov 2027: ' + JSON.stringify(await page.evaluate(() => ({ h1: document.querySelector('.headline').textContent, pat: window.SFFApp.S.A.patrimonio, fase: window.SFFApp.S.A.fase }))));
  await page.screenshot({ path: '/home/claude/sff/shots/d1280viaje-futuro.png' });
  await sinScrollH(page, 'd1280viaje');
  await ctx.close();

  // ===== descargas (capacidad simulada) =====
  ({ ctx, page } = await nuevo(browser, 390, 844, null, 'm390dl'));
  await ctx.addInitScript(() => { window.claude = { use: async (n) => (n === 'downloads' ? { save: async (r) => { window.__saved = { filename: r.filename, n: r.data.length, formato: JSON.parse(r.data).formato }; return { status: 'saved' }; } } : null) }; });
  await page.goto(URL + '#gastos-extra');
  await page.waitForTimeout(600);
  const pill0 = await page.evaluate(() => document.querySelector('.top [data-pills]').textContent.trim());
  await clic(page, '[data-act=imp-nuevo]'); await page.waitForTimeout(300);
  await page.fill('[data-imp=descripcion]', 'Prueba descarga'); await clic(page, '[data-act=imp-tg][data-v=familiarPequeno]'); await page.fill('[data-imp=importe]', '40');
  await clic(page, '[data-act=imp-guardar]'); await page.waitForTimeout(300);
  const pill1 = await page.evaluate(() => ({ pill: document.querySelector('.top [data-pills]').textContent.trim(), toast: document.querySelector('#toast').textContent }));
  await page.screenshot({ path: '/home/claude/sff/shots/m390dl-pendiente.png' });
  await page.click('.top [data-act=copia-menu]'); await page.waitForTimeout(300);
  await page.click('.sheet [data-act=descargar]'); await page.waitForTimeout(300);
  const saved = await page.evaluate(() => ({ saved: window.__saved, pill: document.querySelector('.top [data-pills]').textContent.trim() }));
  R(`DESCARGA: antes "${pill0}" · tras guardar ${JSON.stringify(pill1)} · al tocar ${JSON.stringify(saved)}`);
  await ruta(page, 'datos'); await shot(page, 'm390dl-datos');
  await ctx.close();

  // ===== 1280 oscuro y claro =====
  for (const tema of ['oscuro', 'claro']) {
    ({ ctx, page } = await nuevo(browser, 1280, 860, tema, 'd1280' + tema));
    await page.goto(URL + '#resumen');
    await page.waitForTimeout(600);
    await shot(page, `d1280${tema[0]}-real-resumen`);
    await page.click('[data-act=ir][data-r=datos] >> nth=0');
    await page.waitForTimeout(300);
    await clic(page, '[data-act=ejemplo-on]');
    await page.waitForTimeout(300);
    for (const r of RUTAS) { await ruta(page, r); await sinScrollH(page, `d1280${tema} ` + r); await shot(page, `d1280${tema[0]}-${r}`); }
    for (const id of ['#g-pat2', '#g-plan', '#g-apo', '#g-ah']) {
      await ruta(page, id === '#g-pat2' ? 'patrimonio' : 'ahorro');
      const el = await page.$(id);
      await el.scrollIntoViewIfNeeded();
      const b = await el.boundingBox();
      await page.mouse.move(b.x + b.width * 0.55, b.y + b.height * 0.45);
      await page.waitForTimeout(200);
      const on = await page.evaluate((id) => { const t = document.querySelector(id + ' .tip'); return t && t.classList.contains('on') ? t.textContent.slice(0, 90) : null; }, id);
      R(`TOOLTIP ratón ${tema} ${id}: ${on}`);
    }
    await page.screenshot({ path: `/home/claude/sff/shots/d1280${tema[0]}-tooltip.png` });
    await ruta(page, 'gastos-extra');
    const el = await page.$('#g-imp'); await el.scrollIntoViewIfNeeded(); const b = await el.boundingBox();
    await page.mouse.move(b.x + b.width * (7.5 / 12), b.y + b.height * 0.6);
    await page.waitForTimeout(200);
    R('TOOLTIP imprevistos agosto: ' + await page.evaluate(() => { const t = document.querySelector('#g-imp .tip'); return t && t.classList.contains('on') ? t.textContent : null; }));
    await clic(page, '[data-act=imp-nuevo]');
    await page.waitForTimeout(350);
    await shot(page, `d1280${tema[0]}-imp-sheet`);
    await ctx.close();
  }
  await browser.close();
  R('\nERRORES/AVISOS DE CONSOLA: ' + (errors.length ? '\n' + errors.join('\n') : 'ninguno'));
})().catch((e) => { console.error('TEST CRASH', e); process.exit(1); });
