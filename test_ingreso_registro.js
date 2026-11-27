const base = require('fs').readFileSync('/home/claude/sff/test_metas.js', 'utf8').split('(async () => {')[0];
eval(base + `
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  let { ctx, page } = await nuevo(browser, 390, 'i', { ejemplo: true, fecha: '2026-12-05T10:00:00' });
  await ruta(page, 'registrar');
  const esp = await page.evaluate(() => Number(document.querySelector('[data-act=reg-esp][data-k=comun]').getAttribute('data-v')));
  await page.fill('[data-reg="comun"]', String(Math.round(esp + 800))); await page.waitForTimeout(200);
  R('aviso: ' + await txt(page, '[data-aviso="comun"]'));
  await clic(page, '[data-act=reg-ingreso][data-k=comun]');
  R('hoja: ' + (await txt(page, '.sheet')).slice(0, 300));
  await page.fill('.sheet [data-ing="concepto"]', 'Regalo de los abuelos').catch(() => R('sin campo concepto'));
  await page.evaluate(() => { const b = document.querySelector('.sheet [data-act=ing-guardar]'); b && b.click(); }); await page.waitForTimeout(400);
  R('tras guardar ingreso: [' + await txt(page, '[data-aviso="comun"]') + '] esperado ahora ' + await page.evaluate(() => document.querySelector('[data-act=reg-esp][data-k=comun]').getAttribute('data-v')));
  await browser.close();
  R('ERRORES: ' + (errors.length ? errors.join('\\n') : 'ninguno'));
})();`);
