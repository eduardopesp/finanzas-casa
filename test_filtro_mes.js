const base = require('fs').readFileSync('/home/claude/sff/test_metas.js', 'utf8').split('(async () => {')[0];
eval(base + `
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  let { ctx, page } = await nuevo(browser, 390, 'g', { ejemplo: true, fecha: '2026-11-24T19:00:00' });
  await ruta(page, 'datos'); await clic(page, '[data-act=ejemplo-on][data-id=siete-anios]');
  await ruta(page, 'extraordinarios');
  const pulsar = async (id, mesIdx) => { const box = await (await page.$('#' + id)).boundingBox(); await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'center' }), id); await page.waitForTimeout(100); const b = await (await page.$('#' + id)).boundingBox(); const x = b.x + 30 + (b.width - 40) * (mesIdx + 0.5) / 12; await page.mouse.click(x, b.y + b.height / 2); await page.waitForTimeout(400); };
  await pulsar('g-imp', 7);
  R('gastos tras tocar agosto: ' + await txt(page, '.lay-aside-izq > section:last-child .card-head') + ' | filas ' + await page.evaluate(() => document.querySelectorAll('.lay-aside-izq > section:last-child .rows .row').length));
  await pulsar('g-imp', 7);
  R('gastos tras tocar otra vez: ' + await txt(page, '.lay-aside-izq > section:last-child .card-head'));
  await clic(page, '[data-act=extra-tab][data-v=ingresos]');
  R('ingresos gráfica: ' + await txt(page, '#g-ing') ? 'sí' : 'no');
  await clic(page, '[data-act=f-set][data-f="ing.anio"][data-v="2023"]').catch(async () => { await page.evaluate(() => { document.querySelector('details.filtros').open = true; }); await clic(page, '[data-act=f-set][data-f="ing.anio"][data-v="2023"]'); });
  await pulsar('g-ing', 2);
  R('ingresos marzo 2023: ' + await page.evaluate(() => Array.from(document.querySelectorAll('.card .card-head h2')).map((h) => h.innerText).join(' | ')) + ' | filas ' + await page.evaluate(() => Array.from(document.querySelectorAll('.card')).find((c) => /Puntuales/.test(c.innerText)).querySelectorAll('.rows .row').length));
  await page.evaluate(() => document.getElementById('g-ing').scrollIntoView({ block: 'start' }));
  await page.screenshot({ path: 'shots/g_ing.png' });
  // registrar: repaso
  await ruta(page, 'registrar');
  R('repaso (móvil, tarjeta): ' + await txt(page, '.repaso-pc .card-head') + ' | «Repasar lo apuntado» quitado: ' + !(await page.$('details.repaso')) + ' | listas «Últimas mediciones»: ' + await page.locator('h2:has-text("Últimas mediciones"), summary:has-text("Últimas mediciones")').count());
  await page.evaluate(() => { document.querySelector('.repaso-pc').scrollIntoView({ block: 'start' }); });
  await page.screenshot({ path: 'shots/g_repaso.png' });
  await sinScrollH(page, 'g');
  await ctx.close();
  // registrar en Marta (con gastos en el periodo) y en ordenador
  ({ ctx, page } = await nuevo(browser, 1440, 'g2', { ejemplo: true, fecha: '2026-12-05T10:00:00' }));
  await ruta(page, 'registrar');
  R('pc repaso: ' + await txt(page, '.repaso-pc'));
  await page.screenshot({ path: 'shots/g_pc.png' });
  await browser.close();
  R('ERRORES: ' + (errors.length ? errors.join('\\n') : 'ninguno'));
})();`);
