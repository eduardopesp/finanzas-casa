const base = require('fs').readFileSync('/home/claude/sff/test_metas.js', 'utf8').split('(async () => {')[0];
eval(base + `
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  let { ctx, page } = await nuevo(browser, 390, 'x', { ejemplo: true, fecha: '2026-12-05T10:00:00' });
  await ruta(page, 'registrar');
  await clic(page, '[data-act=reg-extra]'); await page.waitForTimeout(300);
  R('elegir: ' + await txt(page, '.sheet'));
  await page.screenshot({ path: 'shots/x_elegir.png' });
  await clic(page, '[data-act=reg-extra-gasto]'); await page.waitForTimeout(400);
  R('gasto: ' + (await txt(page, '.sheet h2')));
  await clic(page, '.sheet [data-act=cerrar-sheet]'); await page.waitForTimeout(400);
  await clic(page, '[data-act=reg-extra]'); await page.waitForTimeout(300);
  await clic(page, '[data-act=reg-extra-ingreso]'); await page.waitForTimeout(400);
  R('ingreso: ' + (await txt(page, '.sheet h2')));
  await browser.close();
  R('ERRORES: ' + (errors.length ? errors.join('\\n') : 'ninguno'));
})();`);
