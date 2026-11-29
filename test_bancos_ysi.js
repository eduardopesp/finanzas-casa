// Nombres de banco configurables, intereses, impuestos de la bolsa y «¿Y si…?» (diseño sencillo, dist/)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs');
const F = '/home/claude/fonts/node_modules/@fontsource';
const css = [['Manrope',[400,500,600,700,800],'manrope'],['Newsreader',[400,500,600],'newsreader']].map(([fam,ws,dir]) => ws.map(w => `@font-face{font-family:'${fam}';font-weight:${w};src:url(https://fonts.gstatic.com/local/${dir}/${dir}-latin-${w}-normal.woff2) format('woff2');}`).join('')).join('');
const OUT = '/home/claude/work';
let fallos = 0;
const ok = (c, t, x) => { console.log((c ? 'OK   ' : 'FALLO') + ' ' + t + (x !== undefined ? ' · ' + (typeof x === 'string' ? x : JSON.stringify(x)) : '')); if (!c) fallos++; };
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  for (const [w, h, tag] of [[390, 844, 'm'], [1440, 900, 'd']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 600, hasTouch: w < 600 });
    await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: css }));
    await ctx.route('https://fonts.gstatic.com/**', (r) => { const p = r.request().url().split('/local/')[1]; const [dir, file] = p.split('/'); r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(`${F}/${dir}/files/${file}`) }); });
    await ctx.addInitScript(() => { localStorage.setItem('sff4.bienvenida', '1'); });
    const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date('2026-12-05T10:00:00'));
    p.on('pageerror', (e) => errs.push(`[${tag}] ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/fonts|Failed to load/.test(m.text())) errs.push(`[${tag}] ${m.text()}`); });
    await p.goto('file:///home/claude/sff/dist/index.html'); await p.waitForTimeout(800);
    // bancos, intereses y titular
    await p.evaluate(() => window.SFFApp.cambiar((d) => { d.ajustes.bancos = { diario: 'BancoUno', colchones: 'BancoDos', metas: 'BancoTres' }; d.ajustes.intereses = { fondoEmergencia: 2, fondoObjetivos: 2.25 }; d.ajustes.inversionTitular = 'AB'; }));
    await p.waitForTimeout(300);
    const RE = /Santander|Revolut|Trade Republic/;
    const restos = [];
    const mirar = async (donde) => {
      const t = await p.evaluate(() => document.body.innerText);
      t.split('\n').forEach((l) => { if (RE.test(l) && !/a nombre de|Entidad/i.test(l)) restos.push(`${donde}: ${l.trim().slice(0, 110)}`); });
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      if (sw > w) restos.push(`${donde}: SCROLL-H ${sw}`);
    };
    for (const r of ['hoy', 'mimes', 'ajustes', 'configuracion', 'registrar', 'cierre', 'este-mes', 'resumen', 'patrimonio', 'ahorro', 'datos', 'ysi']) {
      await p.evaluate((r) => window.SFFApp.ir(r), r); await p.waitForTimeout(350); await mirar(r);
    }
    for (const t of ['huchas', 'metas', 'ninos', 'evolucion', 'movimientos']) {
      await p.evaluate(() => window.SFFApp.ir('ahorros')); await p.click(`.nv-chips [data-v="${t}"]`); await p.waitForTimeout(350); await mirar('ahorros>' + t);
    }
    // «¿Qué es esto?» y bienvenida
    await p.evaluate(() => window.SFFApp.ir('mimes')); await p.waitForTimeout(200);
    const ques = await p.$$eval('[data-act="nv-que"]', (xs) => xs.map((x) => x.getAttribute('data-k')));
    for (const k of ques) { await p.evaluate((k) => document.querySelector(`[data-act="nv-que"][data-k="${k}"]`).click(), k); await p.waitForTimeout(150); await mirar('que:' + k); await p.evaluate(() => { const s = document.querySelector('.scrim'); if (s) s.click(); }); await p.waitForTimeout(150); }
    await p.evaluate(() => window.SFFApp.ir('ajustes')); await p.click('[data-act="nv-bienvenida"]'); await p.waitForTimeout(200);
    for (let i = 0; i < 5; i++) { await mirar('bienvenida ' + (i + 1)); await p.evaluate(() => { const b = document.querySelector('.sheet .btn.primary'); if (b) b.click(); }); await p.waitForTimeout(150); }
    ok(restos.length === 0, `[${tag}] sin nombres de banco de serie ni scroll horizontal`, restos.slice(0, 12).join(' | '));
    // tarjeta de bancos
    await p.evaluate(() => window.SFFApp.ir('ajustes')); await p.click('[data-r="sec-bancos"]'); await p.waitForTimeout(400);
    ok(await p.isVisible('#sec-bancos'), `[${tag}] tarjeta Bancos, intereses e impuestos`);
    ok((await p.inputValue('#bn-diario')) === 'BancoUno', `[${tag}] el campo muestra el banco guardado`);
    await p.fill('#bn-diario', 'Ibercaja'); await p.press('#bn-diario', 'Tab'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => window.SFFApp.S.datos.ajustes.bancos.diario === 'Ibercaja'), `[${tag}] cambiar el banco se guarda`);
    await p.fill('#int-fondoPersonalMiembroA', '1,5'); await p.press('#int-fondoPersonalMiembroA', 'Tab'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => window.SFFApp.S.datos.ajustes.intereses.fondoPersonalMiembroA === 1.5), `[${tag}] interés con coma`);
    const nota = await p.textContent('#sec-bancos');
    ok(/al mes ya sin IRPF/.test(nota), `[${tag}] estimación de intereses al mes`);
    await p.click('#sec-bancos [data-act="inv-titular"][data-v="A"]'); await p.waitForTimeout(300);
    ok(await p.evaluate(() => window.SFFApp.S.datos.ajustes.inversionTitular === undefined), `[${tag}] titular A = valor por defecto`);
    await p.evaluate(() => document.querySelector('#sec-bancos').scrollIntoView());
    await p.screenshot({ path: `${OUT}/b-${tag}-bancos.png`, fullPage: false });
    // ¿Y si…?
    await p.evaluate(() => window.SFFApp.ir('ysi')); await p.waitForTimeout(300);
    ok((await p.textContent('#ysi-res')).includes('Cambiad algo'), `[${tag}] ¿Y si…? empieza vacío`);
    await p.click('[data-act="ysi-atajo"][data-v="redB"]'); await p.waitForTimeout(200);
    await p.click('[data-act="ysi-atajo"][data-v="coche"]'); await p.waitForTimeout(700);
    const res = await p.textContent('#ysi-res');
    ok(/Con este cambio/.test(res) && /Nueva: Coche/.test(res), `[${tag}] resultado con resumen y la meta nueva`, res.slice(0, 160));
    ok(await p.evaluate(() => window.SFFApp.S.datos.metas.every((m) => m.id !== 'meta_simulacion') && window.SFFApp.S.datos.anexo.every((a) => a.id !== 'anx_simulacion')), `[${tag}] no toca los datos`);
    await p.click('summary:has-text("Un gasto que no estaba previsto")');
    await p.fill('[data-ysi="gasto.importe"]', '5000'); await p.waitForTimeout(700);
    ok(/Ahorrado dentro de 1 año/.test(await p.textContent('#ysi-res')), `[${tag}] escribir recalcula`);
    await p.screenshot({ path: `${OUT}/b-${tag}-ysi.png`, fullPage: true });
    // la app sigue igual tras simular (contextos restaurados)
    const pat = await p.evaluate(() => { const A1 = window.SFFApp.S.A.patrimonio; window.SFFApp.recalcular(); return [A1, window.SFFApp.S.A.patrimonio]; });
    ok(pat[0] === pat[1], `[${tag}] el análisis real no cambia`, pat);
    await p.click('[data-act="ysi-borrar"]'); await p.waitForTimeout(300);
    ok((await p.textContent('#ysi-res')).includes('Cambiad algo'), `[${tag}] empezar de cero`);
    // metas e impuestos
    await p.evaluate(() => window.SFFApp.ir('ahorros')); await p.click('.nv-chips [data-v="metas"]'); await p.waitForTimeout(400);
    ok(await p.locator('[data-r="ysi"]').count() > 0, `[${tag}] botón ¿Y si…? en Metas`);
    await p.screenshot({ path: `${OUT}/b-${tag}-metas.png`, fullPage: true });
    await ctx.close();
  }
  // un ejemplo con bolsa y ventas: impuestos
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: css }));
  await ctx.route('https://fonts.gstatic.com/**', (r) => { const q = r.request().url().split('/local/')[1]; const [dir, file] = q.split('/'); r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(`${F}/${dir}/files/${file}`) }); });
  await ctx.addInitScript(() => { localStorage.setItem('sff4.bienvenida', '1'); });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date('2026-12-05T10:00:00'));
  p.on('pageerror', (e) => errs.push(`[ej] ${e.message}`));
  await p.goto('file:///home/claude/sff/dist/index.html'); await p.waitForTimeout(800);
  const ids = await p.evaluate(() => JSON.parse(document.getElementById('datos-ejemplo').textContent).map((x) => x.id));
  for (const id of ids) {
    await p.evaluate((id) => { const S = window.SFFApp.S; const ej = JSON.parse(document.getElementById('datos-ejemplo').textContent).find((x) => x.id === id); S.modo = 'ejemplo'; S.ejemploId = id; S.datos = window.SFFApp.C.normalizar(JSON.stringify(ej.datos)).datos; window.SFFApp.recalcular(); window.SFFApp.ir('hoy'); window.SFFApp.render(); }, id);
    await p.waitForTimeout(300);
    const bn = await p.evaluate(() => window.SFFApp.S.A.bancos);
    await p.evaluate(() => window.SFFApp.ir('ahorros')); await p.click('.nv-chips [data-v="metas"]'); await p.waitForTimeout(400);
    const irpf = await p.locator('#sec-irpf').count();
    const lineas = await p.locator('text=Impuestos al vender').count();
    console.log(`ejemplo ${id}: bancos ${bn.diario}/${bn.colchones}/${bn.metas} · tarjeta IRPF ${irpf} · líneas «Impuestos al vender» ${lineas}`);
    if (id === 'casi-casa' || id === 'siete-anios') await p.screenshot({ path: `${OUT}/b-ej-${id}-metas.png`, fullPage: true });
    await p.evaluate(() => window.SFFApp.ir('ahorros')); await p.click('.nv-chips [data-v="huchas"]'); await p.waitForTimeout(300);
    if (id === 'siete-anios') await p.screenshot({ path: `${OUT}/b-ej-${id}-huchas.png`, fullPage: true });
  }
  await b.close();
  console.log(errs.length ? 'ERRORES:\n' + errs.join('\n') : 'ERRORES DE CONSOLA: ninguno');
  console.log(fallos ? `${fallos} FALLOS` : 'TODO OK');
})().catch((e) => { console.error('TEST CRASH', e); process.exit(1); });
