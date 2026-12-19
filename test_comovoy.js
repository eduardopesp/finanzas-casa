// Prueba de «¿Cómo voy?» (control del gasto a mitad de ciclo). Uso: node test_comovoy.js [dist|dist|netlify]
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const dir = process.argv[2] || 'dist';
const OUT = '/home/claude/work';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = []; let fallos = 0;
  const ok = (c, t) => { console.log((c ? 'OK   ' : 'FALLO ') + t); if (!c) fallos++; };
  for (const [w, h, tag] of [[390, 844, 'm'], [1440, 900, 'd']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 600, hasTouch: w < 600 });
    await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: '' }));
    // sin datos reales (Netlify): modo ejemplo
    await ctx.addInitScript(() => { localStorage.setItem('sff4.bienvenida', '1'); if (!localStorage.getItem('sff4.modo')) localStorage.setItem('sff4.modo', 'ejemplo'); });
    const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date('2026-11-28T10:00:00'));
    p.on('pageerror', (e) => errs.push(`[${tag}] ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/fonts|Failed to load/.test(m.text())) errs.push(`[${tag}] ${m.text()}`); });
    await p.goto(`file:///home/claude/sff/${dir}/index.html`); await p.waitForTimeout(900);
    for (let i = 0; i < 6; i++) { await p.evaluate(() => { const b = document.querySelector('.nv-bv') && document.querySelector('.sheet .sheet-f .btn.primary'); if (b) b.click(); }); await p.waitForTimeout(200); }
    await p.evaluate(() => { const s = document.querySelector('.scrim'); if (s) s.click(); });
    // si no hay datos (Netlify), cargar un ejemplo
    await p.evaluate(() => window.SFFApp.ir('hoy')); await p.waitForTimeout(500);
    ok(await p.locator('#sec-ciclo').count() === 1, `[${tag}] tarjeta «Para gastar este ciclo»`);
    ok((await p.locator('#sec-ciclo .cg-fila').count()) === 3, `[${tag}] tres cuentas`);
    await p.locator('#sec-ciclo').screenshot({ path: `${OUT}/cg-${tag}-tarjeta.png` });
    await p.click('#sec-ciclo [data-act="cg-nuevo"]'); await p.waitForTimeout(400);
    ok(await p.isVisible('.sheet [data-cg-k="comun"]'), `[${tag}] hoja ¿Cómo voy?`);
    ok(await p.isDisabled('[data-act="cg-guardar"]'), `[${tag}] sin importes no se guarda`);
    await p.fill('[data-cg-k="comun"]', '300'); await p.fill('[data-cg-k="personalA"]', '120');
    await p.waitForTimeout(200);
    ok((await p.locator('.cg-cta.con-res').count()) === 2, `[${tag}] resultado en vivo de dos cuentas`);
    ok(await p.isEnabled('[data-act="cg-guardar"]'), `[${tag}] se puede guardar`);
    await p.screenshot({ path: `${OUT}/cg-${tag}-hoja.png` });
    await p.click('[data-act="cg-guardar"]'); await p.waitForTimeout(500);
    const n = await p.evaluate(() => (window.SFFApp._datos ? 0 : 0));
    ok((await p.locator('#sec-ciclo .cg-fila.con-med').count()) === 2, `[${tag}] dos cuentas con medición`);
    await p.locator('#sec-ciclo').screenshot({ path: `${OUT}/cg-${tag}-tarjeta2.png` });
    await p.click('#sec-ciclo [data-act="cg-nuevo"]'); await p.waitForTimeout(300);
    ok((await p.inputValue('[data-cg-k="comun"]')) === '300' && (await p.inputValue('[data-cg-k="personalA"]')) === '120', `[${tag}] al volver a abrir, sale lo apuntado hoy`);
    await p.fill('[data-cg-k="comun"]', '280'); await p.click('[data-act="cg-guardar"]'); await p.waitForTimeout(400);
    await p.click('#sec-ciclo [data-act="cg-ver"][data-k="comun"]'); await p.waitForTimeout(400);
    ok(await p.isVisible('.sheet .cg-svg'), `[${tag}] detalle con gráfica`);
    ok((await p.locator('.sheet [data-act="cg-edit"]').count()) === 1, `[${tag}] corregir no crea otra medición`);
    await p.screenshot({ path: `${OUT}/cg-${tag}-detalle.png`, fullPage: false });
    await p.evaluate(() => { const b = document.querySelector('.sheet-b'); b.scrollTop = 9999; }); await p.waitForTimeout(200);
    await p.screenshot({ path: `${OUT}/cg-${tag}-detalle2.png` });
    // editar y borrar desde el historial
    await p.click('.sheet [data-act="cg-edit"]'); await p.waitForTimeout(300);
    ok((await p.inputValue('[data-cg-k="comun"]')) === '280', `[${tag}] editar recupera el importe`);
    await p.click('[data-act="cg-borrar"]'); await p.click('[data-act="cg-borrar"]'); await p.waitForTimeout(400);
    ok((await p.locator('#sec-ciclo .cg-fila.con-med').count()) === 0, `[${tag}] borrada`);
    // día de cambio
    await p.clock.setFixedTime(new Date('2026-12-02T10:00:00'));
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= w, `[${tag}] sin scroll horizontal`);
    await ctx.close();
  }
  ok(!errs.length, 'sin errores de página' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
  console.log(fallos ? `${fallos} fallos` : 'Todo bien');
})();
