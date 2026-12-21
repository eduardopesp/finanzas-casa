// Prueba de la tarjeta «Frente al plan» de Hoy. Uso: node test_frente_plan.js [dist|netlify]
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const dir = process.argv[2] || 'dist';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = []; let fallos = 0;
  const ok = (c, t) => { console.log((c ? 'OK   ' : 'FALLO ') + t); if (!c) fallos++; };
  for (const [w, h, tag] of [[390, 844, 'm'], [1440, 900, 'd']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 600, hasTouch: w < 600 });
    await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: '' }));
    await ctx.addInitScript(() => { localStorage.setItem('sff4.bienvenida', '1'); if (!localStorage.getItem('sff4.modo')) localStorage.setItem('sff4.modo', 'ejemplo'); });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(`[${tag}] ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/fonts|Failed to load/.test(m.text())) errs.push(`[${tag}] ${m.text()}`); });
    await p.goto(`file:///home/claude/sff/${dir}/index.html`); await p.waitForTimeout(900);
    for (let i = 0; i < 6; i++) { await p.evaluate(() => { const x = document.querySelector('.nv-bv') && document.querySelector('.sheet .sheet-f .btn.primary'); if (x) x.click(); }); await p.waitForTimeout(200); }
    await p.evaluate(() => { const s = document.querySelector('.scrim'); if (s) s.click(); });
    await p.evaluate(() => window.SFFApp.ir('hoy')); await p.waitForTimeout(500);
    ok(await p.locator('#sec-frente-plan').count() === 1, `[${tag}] tarjeta «Frente al plan» en Hoy`);
    const t = await p.locator('#sec-frente-plan').innerText();
    ok(/Frente al plan/.test(t) && /Sin contar la bolsa/.test(t), `[${tag}] dice qué es y que no cuenta la bolsa`);
    ok(await p.locator('#sec-frente-plan [data-act="ir-plan"]').count() === 1, `[${tag}] la tarjeta entera abre la gráfica`);
    await p.click('#sec-frente-plan button'); await p.waitForTimeout(800);
    ok(await p.locator('#sec-plan').count() === 1 && await p.locator('#g-plan').count() === 1, `[${tag}] lleva a la gráfica «Real frente al plan»`);
    await ctx.close();
  }
  ok(!errs.length, 'sin errores de página' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
  console.log(fallos ? `${fallos} fallos` : 'Todo bien');
  process.exit(fallos ? 1 : 0);
})();
