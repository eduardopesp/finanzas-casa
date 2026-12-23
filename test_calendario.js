// Calendario de «Mi mes»: marcas, hoja de cada día, editar desde el día y añadir con «+». node test_calendario.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs');
const F = '/home/claude/fonts/node_modules/@fontsource';
const css = [['Manrope',[400,500,600,700,800],'manrope'],['Newsreader',[400,500,600],'newsreader']].map(([fam,ws,dir]) => ws.map(w => `@font-face{font-family:'${fam}';font-weight:${w};src:url(https://fonts.gstatic.com/local/${dir}/${dir}-latin-${w}-normal.woff2) format('woff2');}`).join('')).join('');
const SAL = process.argv[2] || 'dist';
let fallos = 0;
const ok = (c, t) => { console.log((c ? 'OK   ' : 'FALLO') + ' ' + t); if (!c) fallos++; };
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  for (const [w, h, tag] of [[390, 844, 'm'], [1440, 900, 'd']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 600, hasTouch: w < 600 });
    await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: css }));
    await ctx.route('https://fonts.gstatic.com/**', (r) => { const p = r.request().url().split('/local/')[1]; const [dir, file] = p.split('/'); r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(`${F}/${dir}/files/${file}`) }); });
    const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date('2026-12-03T10:00:00'));
    p.on('pageerror', (e) => errs.push(`[${tag}] ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/fonts|Failed to load/.test(m.text())) errs.push(`[${tag}] ${m.text()}`); });
    await p.goto(`file:///home/claude/sff/${SAL}/index.html`); await p.waitForTimeout(900);
    for (let i = 0; i < 6; i++) { await p.evaluate(() => { const b = document.querySelector('.sheet .sheet-f .btn.primary, .sheet .btn.primary'); if (b) b.click(); }); await p.waitForTimeout(220); }
    await p.evaluate(() => { const s = document.querySelector('.scrim'); if (s) s.click(); }); await p.waitForTimeout(300);
    const cerrar = async () => { await p.evaluate(() => { const s = document.querySelector('.scrim'); if (s) s.click(); }); await p.waitForTimeout(420); };
    const dia = (f) => `.cal-d[data-f="${f}"]`;
    await p.evaluate(() => window.SFFApp.ir('mimes')); await p.waitForTimeout(400);
    const sw = await p.evaluate(() => document.documentElement.scrollWidth);
    ok(sw <= w, `[${tag}] sin scroll horizontal (${sw})`);
    ok((await p.textContent('.cal-tit .h2')).trim() === 'Diciembre 2026', `[${tag}] carga el mes en curso`);
    ok(await p.locator('.cal-d').count() === 31, `[${tag}] 31 días`);
    ok(await p.locator(`${dia('2026-12-03')}.hoy`).count() === 1, `[${tag}] hoy marcado`);
    ok(await p.locator(`${dia('2026-12-02')} .cal-ic svg`).count() >= 1 && await p.locator(`${dia('2026-12-04')} .cal-ic svg`).count() >= 1, `[${tag}] iconos de los días 2 y 4`);
    ok(await p.locator(`${dia('2026-12-31')} .cal-ic svg`).count() >= 1, `[${tag}] nómina el día 31`);
    const recs = await p.locator('.cal-rec').count();
    ok(recs > 0, `[${tag}] recibos con importe (${recs} días)`);
    await p.screenshot({ path: `/home/claude/work/cal-${tag}-dic.png`, fullPage: true });
    // día 3: hoja con explicación
    await p.click(dia('2026-12-03')); await p.waitForTimeout(400);
    ok(/3 de diciembre/.test(await p.textContent('#sheet-t')), `[${tag}] hoja del día 3: ${(await p.textContent('#sheet-t')).trim()}`);
    ok(await p.locator('.sheet .cal-ev').count() >= 1 && await p.locator('.sheet [data-act="cal-add"]').count() === 1, `[${tag}] explicación y botón +`);
    if (tag === 'm') await p.screenshot({ path: `/home/claude/work/cal-m-dia3.png` });
    await cerrar();
    await p.click(dia('2026-12-04')); await p.waitForTimeout(400);
    ok(/Repartir/.test(await p.textContent('.sheet')), `[${tag}] día 4: cómo repartir`);
    if (tag === 'm') await p.screenshot({ path: `/home/claude/work/cal-m-dia4.png` });
    await cerrar();
    // día 5 → cierre
    await p.click(dia('2026-12-05')); await p.waitForTimeout(500);
    ok(await p.evaluate(() => window.SFFApp.S.ruta) === 'cierre', `[${tag}] el día 5 lleva al cierre (${(await p.textContent('.headline')).trim().slice(0, 40)})`);
    // noviembre: gastos, ingreso periódico, transferencia y foto
    await p.evaluate(() => window.SFFApp.ir('mimes')); await p.waitForTimeout(300);
    await p.click('[data-act="cal-mes"][data-d="-1"]'); await p.waitForTimeout(300);
    ok((await p.textContent('.cal-tit .h2')).trim() === 'Noviembre 2026', `[${tag}] mes anterior`);
    ok(await p.locator(`${dia('2026-11-22')} .cal-x.neg`).count() === 1 && await p.locator(`${dia('2026-11-22')} .cal-x.pos`).count() === 1, `[${tag}] 22 nov: gasto en rojo e ingreso en verde`);
    ok((await p.textContent(`${dia('2026-11-25')} .cal-x.neg`)).includes('200'), `[${tag}] 25 nov: dos gastos sumados (${(await p.textContent(`${dia('2026-11-25')} .cal-x.neg`)).trim()})`);
    ok(await p.locator(`${dia('2026-11-26')} .cal-trf`).count() === 1, `[${tag}] 26 nov: transferencia apuntada con flechas rojas`);
    ok(await p.locator(`${dia('2026-11-06')} .cal-m.foto`).count() === 1, `[${tag}] 6 nov: marca de la foto de saldos`);
    if (tag === 'm') await p.screenshot({ path: `/home/claude/work/cal-m-nov.png`, fullPage: true });
    await p.click(dia('2026-11-25')); await p.waitForTimeout(400);
    ok(await p.locator('.sheet .cal-row').count() === 2, `[${tag}] 25 nov: dos filas en la hoja`);
    await p.click('.sheet .cal-row >> nth=0'); await p.waitForTimeout(400);
    ok(/Editar gasto/.test(await p.textContent('#sheet-t')), `[${tag}] se edita desde el día: ${(await p.textContent('#sheet-t')).trim()}`);
    await cerrar();
    // «¿Cómo voy?» desde un día: se apunta, sale con tres puntos y se ve cómo iba
    await p.click(dia('2026-11-20')); await p.waitForTimeout(350);
    await p.click('.sheet [data-act="cal-add"]'); await p.waitForTimeout(300);
    ok(await p.getAttribute('.sheet .more-list > :first-child', 'data-v') === 'comovoy', `[${tag}] 20 nov: «¿Cómo voy?» es la primera opción del +`);
    await p.click('.sheet [data-act="cal-add-op"][data-v="comovoy"]'); await p.waitForTimeout(400);
    ok(await p.inputValue('[data-cg="fecha"]') === '2026-11-20', `[${tag}] «¿Cómo voy?» con la fecha del día`);
    await p.fill('[data-cg-k="comun"]', '900'); await p.waitForTimeout(150); await p.fill('[data-cg-k="personalA"]', '50'); await p.waitForTimeout(300);
    const res = (await p.textContent('[data-cg-r="comun"]')).replace(/\s+/g, ' ').trim(); // desde dic 2026 sale en cada cuenta
    ok(/Con margen|Hay que frenar|No llega|En plan|hasta el 4/.test(res), `[${tag}] al anotar se ve qué tal vais: ${res.slice(0, 90)}`);
    if (tag === 'm') await p.screenshot({ path: `/home/claude/work/cal-m-cg-editor.png` });
    await p.click('[data-act="cg-guardar"]'); await p.waitForTimeout(500);
    const pts = await p.$$eval(`${dia('2026-11-20')} .ctl3 b`, (bs) => bs.map((b) => b.className));
    ok(pts.length === 3 && pts[2] === 'gris' && pts[0] !== 'gris' && pts[1] !== 'gris', `[${tag}] tres puntos en el 20 nov: ${pts.join(', ')}`);
    await p.click(dia('2026-11-20')); await p.waitForTimeout(350);
    ok(await p.locator('.sheet .cal-cg .row').count() === 3 && /No se apuntó/.test(await p.textContent('.sheet .cal-cg')), `[${tag}] la hoja enseña cómo iba cada cuenta`);
    if (tag === 'm') await p.screenshot({ path: `/home/claude/work/cal-m-cg-dia.png` });
    await p.click('.sheet .cal-cg .row >> nth=0'); await p.waitForTimeout(400);
    ok(/Corregir/.test(await p.textContent('#sheet-t')) && await p.inputValue('[data-cg-k="comun"]') !== '', `[${tag}] se pueden cambiar los importes: ${(await p.textContent('#sheet-t')).trim()}`);
    await cerrar();
    if (tag === 'm') await p.screenshot({ path: `/home/claude/work/cal-m-nov2.png`, fullPage: true });
    // un día de este mes que aún no ha llegado: también se puede
    await p.click('[data-act="cal-hoy"]'); await p.waitForTimeout(300);
    await p.click(dia('2026-12-18')); await p.waitForTimeout(300); await p.click('.sheet [data-act="cal-add"]'); await p.waitForTimeout(300);
    await p.click('.sheet [data-act="cal-add-op"][data-v="comovoy"]'); await p.waitForTimeout(400);
    await p.fill('[data-cg-k="comun"]', '600'); await p.waitForTimeout(300);
    ok(!(await p.isDisabled('[data-act="cg-guardar"]')), `[${tag}] 18 dic (futuro): se puede guardar`);
    await p.click('[data-act="cg-guardar"]'); await p.waitForTimeout(500);
    ok(await p.locator(`${dia('2026-12-18')} .ctl3`).count() === 1, `[${tag}] 18 dic con sus puntos`);
    // un día del 1 al 4: explica por qué no
    await p.click(dia('2026-12-03')); await p.waitForTimeout(300); await p.click('.sheet [data-act="cal-add"]'); await p.waitForTimeout(300);
    ok(/del día 5 en adelante/.test(await p.textContent('.sheet .cal-no').catch(() => '')), `[${tag}] día 3: explica por qué no se puede`);
    await cerrar();
    // volver a entrar en Mi mes: mes en curso
    await p.evaluate(() => window.SFFApp.ir('hoy')); await p.waitForTimeout(200); await p.evaluate(() => window.SFFApp.ir('mimes')); await p.waitForTimeout(300);
    ok((await p.textContent('.cal-tit .h2')).trim() === 'Diciembre 2026', `[${tag}] al volver, otra vez el mes en curso`);
    // enero: lo previsto sin día va debajo del nombre del mes
    await p.click('[data-act="cal-mes"][data-d="1"]'); await p.waitForTimeout(300);
    ok(await p.locator('.cal-prev .cal-chip').count() >= 1, `[${tag}] enero: previstos bajo el nombre (${(await p.textContent('.cal-prev').catch(() => '')).trim().slice(0, 80)})`);
    const d3e = await p.textContent(`${dia('2027-01-03')}`).catch(() => '');
    await p.click(dia('2027-01-03')); await p.waitForTimeout(350);
    ok(/€/.test(await p.textContent('.sheet .lineas').catch(() => '')), `[${tag}] enero, día 3: importes previstos`);
    await cerrar();
    void d3e;
    if (tag === 'm') await p.screenshot({ path: `/home/claude/work/cal-m-ene.png`, fullPage: true });
    // añadir un recibo el 15 de diciembre
    await p.click('[data-act="cal-hoy"]'); await p.waitForTimeout(300);
    await p.click(dia('2026-12-15')); await p.waitForTimeout(350);
    await p.click('.sheet [data-act="cal-add"]'); await p.waitForTimeout(300);
    ok(await p.locator('.sheet [data-act="cal-add-op"]').count() >= 5, `[${tag}] el + pregunta qué añadir`);
    if (tag === 'm') await p.screenshot({ path: `/home/claude/work/cal-m-add.png` });
    await p.click('.sheet [data-act="cal-add-op"][data-v="recibo"]'); await p.waitForTimeout(350);
    ok(await p.inputValue('[data-dom="dia"]') === '15', `[${tag}] recibo nuevo con el día 15`);
    await p.fill('[data-dom="concepto"]', 'Prueba calendario'); await p.fill('[data-dom="importe"]', '33');
    await p.click('[data-act="dom-guardar"]'); await p.waitForTimeout(500);
    ok((await p.textContent(dia('2026-12-15'))).includes('33'), `[${tag}] el recibo sale el día 15 (${(await p.textContent(dia('2026-12-15'))).trim()})`);
    // gasto previsto en febrero
    await p.click('[data-act="cal-mes"][data-d="1"]'); await p.waitForTimeout(200); await p.click('[data-act="cal-mes"][data-d="1"]'); await p.waitForTimeout(300);
    await p.click(dia('2027-02-10')); await p.waitForTimeout(300); await p.click('.sheet [data-act="cal-add"]'); await p.waitForTimeout(300);
    await p.click('.sheet [data-act="cal-add-op"][data-v="gasto"]'); await p.waitForTimeout(400);
    ok(await p.getAttribute('[data-act="imp-tipo"][data-v="simulado"]', 'aria-pressed') === 'true', `[${tag}] en un mes futuro, el gasto es previsto (${(await p.textContent('[data-imp-mesl]')).trim()})`);
    await cerrar();
    if (tag === 'd') await p.evaluate(() => window.SFFApp.ir('mimes'));
    await p.waitForTimeout(300);
    await p.screenshot({ path: `/home/claude/work/cal-${tag}-final.png`, fullPage: true });
    await ctx.close();
  }
  await b.close();
  ok(!errs.length, 'sin errores' + (errs.length ? ': ' + errs.join(' | ') : ''));
  console.log(fallos ? `${fallos} fallos` : 'Todo bien');
})();
