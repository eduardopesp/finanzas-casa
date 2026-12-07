// Guía de cada pantalla (botón «?»): abre en todas las rutas, recorre los pasos y comprueba que el hueco enseña cada apartado. node test_guia.js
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
    await p.clock.setFixedTime(new Date('2026-12-04T10:00:00'));
    p.on('pageerror', (e) => errs.push(`[${tag}] ${e.message}`));
    await p.goto(`file:///home/claude/sff/${SAL}/index.html`); await p.waitForTimeout(900);
    for (let i = 0; i < 6; i++) { await p.evaluate(() => { const b = document.querySelector('.sheet .btn.primary'); if (b) b.click(); }); await p.waitForTimeout(200); }
    await p.evaluate(() => { const s = document.querySelector('.scrim'); if (s) s.click(); }); await p.waitForTimeout(300);
    const rutas = ['hoy', 'mimes', 'ahorros', 'ajustes', 'registrar', 'cierre', 'asistente', 'datos', 'ysi', 'metas', 'aj-guardado'];
    for (const r of rutas) {
      await p.evaluate((r) => window.SFFApp.ir(r), r); await p.waitForTimeout(450);
      await p.locator('.pill-guia:visible').first().click(); await p.waitForTimeout(650);
      const n = await p.evaluate(() => { const t = document.querySelector('.tour-n'); return t ? t.textContent : ''; });
      const total = +(n.split(' de ')[1] || 0);
      ok(total >= 1, `[${tag}] ${r}: guía con ${total} pasos`);
      let malos = 0;
      for (let i = 0; i < total; i++) {
        // el hueco tiene que tapar el apartado (tras la transición)
        const enc = await p.evaluate(() => { const hole = document.querySelector('.tour-hole').getBoundingClientRect(); const box = document.querySelector('.tour-box').getBoundingClientRect(); return { hole: [hole.top, hole.bottom, hole.height], box: [box.top, box.bottom], vh: innerHeight }; });
        if (enc.hole[2] < 20 || enc.box[0] < 0 || enc.box[1] > enc.vh + 1) malos++;
        if (tag === 'm' && (r === 'mimes' || r === 'hoy') && i < 12) await p.screenshot({ path: `/home/claude/work/guia-${r}-${i}.png` });
        if (i === 2 && r === 'mimes' && tag === 'm') { await p.click('[data-act="guia-sig"]'); await p.waitForTimeout(220); await p.screenshot({ path: `/home/claude/work/guia-mimes-trans.png` }); await p.waitForTimeout(500); continue; }
        await p.click('[data-act="guia-sig"]'); await p.waitForTimeout(650);
      }
      ok(!malos, `[${tag}] ${r}: el hueco y la tarjeta caben en todos los pasos (${malos} mal)`);
      ok(await p.locator('.tour').count() === 0, `[${tag}] ${r}: al terminar se cierra`);
    }
    // Escape cierra
    await p.evaluate(() => window.SFFApp.ir('hoy')); await p.waitForTimeout(300);
    await p.locator('.pill-guia:visible').first().click(); await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    ok(await p.locator('.tour').count() === 0, `[${tag}] Escape cierra la guía`);
    await ctx.close();
  }
  await b.close();
  ok(!errs.length, 'sin errores' + (errs.length ? ': ' + errs.join(' | ') : ''));
  console.log(fallos ? `${fallos} fallos` : 'Todo bien');
})();
