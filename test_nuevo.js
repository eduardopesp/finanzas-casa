const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs');
const F = '/home/claude/fonts/node_modules/@fontsource';
const css = [['Manrope',[400,500,600,700,800],'manrope'],['Newsreader',[400,500,600],'newsreader']].map(([fam,ws,dir]) => ws.map(w => `@font-face{font-family:'${fam}';font-weight:${w};src:url(https://fonts.gstatic.com/local/${dir}/${dir}-latin-${w}-normal.woff2) format('woff2');}`).join('')).join('');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  for (const [w, h, tag] of [[390, 844, 'm'], [1440, 900, 'd']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 600, hasTouch: w < 600 });
    await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: css }));
    await ctx.route('https://fonts.gstatic.com/**', (r) => { const p = r.request().url().split('/local/')[1]; const [dir, file] = p.split('/'); r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(`${F}/${dir}/files/${file}`) }); });
    await ctx.addInitScript(() => { Date.now = ((o) => () => o() )(Date.now); });
    const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date('2026-12-05T10:00:00'));
    p.on('pageerror', (e) => errs.push(`[${tag}] ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/fonts|Failed to load/.test(m.text())) errs.push(`[${tag}] ${m.text()}`); });
    await p.goto('file:///home/claude/sff/dist/index.html'); await p.waitForTimeout(900);
    const bv = await p.isVisible('.nv-bv'); console.log(tag, 'bienvenida visible:', bv);
    if (tag === 'm') await p.screenshot({ path: '/home/claude/work/n-bv.png' });
    for (let i = 0; i < 5; i++) { await p.evaluate(() => { const b = document.querySelector('.sheet .sheet-f .btn.primary, .sheet .btn.primary'); if (b) b.click(); }); await p.waitForTimeout(250); }
    console.log(tag, 'bienvenida cerrada:', !(await p.isVisible('.nv-bv')));
    for (const r of ['hoy', 'mimes', 'ahorros', 'ajustes']) {
      await p.evaluate((r) => window.SFFApp.ir(r), r); await p.waitForTimeout(400);
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      console.log(tag, r, 'h1:', (await p.textContent('.headline')).trim().slice(0, 60), sw > w ? 'SCROLL-H ' + sw : '');
      await p.screenshot({ path: `/home/claude/work/n-${tag}-${r}.png`, fullPage: true });
    }
    for (const t of ['metas', 'ninos', 'evolucion', 'movimientos']) {
      await p.evaluate(() => window.SFFApp.ir('ahorros')); await p.click(`.nv-chips [data-v="${t}"]`); await p.waitForTimeout(400);
      console.log(tag, 'ahorros>', t, (await p.textContent('.headline')).trim().slice(0, 50));
    }
    // vista completa
    await p.evaluate(() => window.SFFApp.ir('ajustes')); await p.click('[data-act="nv-vista"][data-v="completa"]'); await p.waitForTimeout(300);
    for (const r of ['hoy', 'mimes', 'ahorros']) { await p.evaluate((r) => window.SFFApp.ir(r), r); await p.waitForTimeout(400); if (r === 'ahorros') { await p.click('.nv-chips [data-v="evolucion"]'); await p.waitForTimeout(400); } console.log(tag, 'completa', r, 'ok, barra tiempo:', await p.locator('.tiempo').count()); }
    await p.evaluate(() => window.SFFApp.ir('ajustes')); await p.click('[data-act="nv-vista"][data-v="sencilla"]');
    // apuntar
    await p.evaluate(() => window.SFFApp.ir('hoy')); await p.waitForTimeout(200);
    const cerrar = () => p.evaluate(() => { const b = document.querySelector('.scrim'); if (b) b.click(); });
    await p.click(w < 980 ? '.tabbar [data-act="apuntar"]' : '.side [data-act="apuntar"]'); await p.waitForTimeout(300);
    console.log(tag, 'apuntar opciones:', await p.locator('.sheet [data-act="nv-ap"]').count());
    if (tag === 'm') await p.screenshot({ path: '/home/claude/work/n-apuntar.png' });
    await cerrar(); await p.waitForTimeout(400);
    for (const v of ['gasto', 'ingreso', 'trf', 'meta', 'prever']) {
      await p.click(w < 980 ? '.tabbar [data-act="apuntar"]' : '.side [data-act="apuntar"]'); await p.waitForTimeout(250);
      await p.click(`.sheet [data-act="nv-ap"][data-v="${v}"]`); await p.waitForTimeout(300);
      console.log(tag, 'apuntar', v, '→', (await p.textContent('#sheet-t').catch(() => '?')).trim());
      if (v === 'prever') { await p.click('.sheet [data-v="gasto-prev"]'); await p.waitForTimeout(300); console.log(tag, '  prever gasto → tipo', await p.evaluate(() => window.SFFApp.S.imp && window.SFFApp.S.imp.tipo), (await p.textContent('#sheet-t')).trim()); }
      await cerrar(); await p.waitForTimeout(450);
    }
    // regla guiada
    await p.evaluate(() => window.SFFApp.ir('ajustes')); await p.waitForTimeout(200); await p.click('[data-act="nv-regla"]'); await p.waitForTimeout(200); await p.click('[data-act="nv-regla-op"][data-v="sueldoB"]'); await p.waitForTimeout(500);
    console.log(tag, 'regla →', (await p.textContent('#sheet-t')).trim(), '| motivo:', await p.inputValue('[data-anx-mot]'), '| foco:', await p.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-anx')));
    await cerrar(); await p.waitForTimeout(450);
    // cierre paso desde Mi mes
    await p.evaluate(() => window.SFFApp.ir('mimes')); await p.waitForTimeout(300);
    // Mi mes es un calendario (dic 2026): el día 5 lleva al cierre
    const bt = p.locator('.cal-d[data-f$="-05"]'); console.log(tag, 'calendario: días', await p.locator('.cal-d').count(), '· día 5:', await bt.count());
    if (await bt.count()) { await bt.first().click(); await p.waitForTimeout(400); console.log(tag, 'cierre →', (await p.textContent('.headline')).trim().slice(0, 50), '| tab activo:', await p.getAttribute('[data-nav="mimes"][aria-current]', 'data-nav').catch(() => 'ninguno')); }
    await ctx.close();
  }
  await b.close();
  console.log(errs.length ? 'ERRORES:\n' + errs.join('\n') : 'Sin errores');
})();
