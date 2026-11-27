const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  for (const [w, tag] of [[390, 'm'], [1440, 'd']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 600, hasTouch: w < 600 });
    await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: '' }));
    await ctx.addInitScript(() => localStorage.setItem('sff4.bienvenida', '1'));
    const p = await ctx.newPage(); await p.clock.setFixedTime(new Date('2026-11-27T13:00:00'));
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('file:///home/claude/sff/dist-nuevo/index.html'); await p.waitForTimeout(700);
    console.log(tag, 'Hoy toca:', (await p.textContent('.nv-toca .h2')).trim(), '| botón foto en Hoy:', await p.locator('.nv-toca [data-r="registrar"]').count());
    await p.evaluate(() => window.SFFApp.ir('mimes')); await p.waitForTimeout(300);
    console.log(tag, 'Mi mes, botón «Anotar los saldos de hoy»:', await p.locator('[data-r="registrar"]:has-text("Anotar")').count());
    await p.click('main [data-r="registrar"]:has-text("Anotar")'); await p.waitForTimeout(400);
    console.log(tag, '→', (await p.textContent('.page-head .kicker')).trim(), '| campos:', await p.locator('[data-reg]').count(), '| pestaña activa:', await p.getAttribute('[data-nav="mimes"][aria-current]', 'data-nav').catch(() => '-'));
    await p.evaluate(() => window.SFFApp.ir('hoy'));
    await p.click(w < 980 ? '.tabbar [data-act="apuntar"]' : '.side [data-act="apuntar"]'); await p.waitForTimeout(300);
    await p.click('.sheet [data-v="foto"]'); await p.waitForTimeout(400);
    console.log(tag, 'Apuntar › foto →', (await p.textContent('.page-head .kicker')).trim());
    if (w > 980) console.log(tag, 'menú lateral «Foto de saldos»:', await p.locator('.side [data-nav="registrar"]').count());
    await ctx.close();
  }
  await b.close(); console.log(errs.length ? 'ERRORES ' + errs.join(' | ') : 'Sin errores');
})();
