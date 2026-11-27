const base = require('fs').readFileSync('/home/claude/sff/test_metas.js', 'utf8').split('(async () => {')[0];
eval(base + `
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  let { ctx, page } = await nuevo(browser, 390, 'c', { ejemplo: true, fecha: '2026-12-05T10:00:00' });
  R('tarjeta: ' + await txt(page, '.cierre-card'));
  await shot(page, 'c_resumen');
  await clic(page, '.cierre-card [data-act=cierre-mes]');
  R('paso: ' + await txt(page, '.page-head') + ' | ' + await txt(page, '.cierre-pasos'));
  await shot(page, 'c_paso1');
  await clic(page, '[data-act=reg-rellenar]');
  await page.evaluate(() => document.querySelector('form[data-form=reg] button[type=submit]').click()); await page.waitForTimeout(400);
  const err = await txt(page, '[data-reg-err]'); if (err) { R('avisos: ' + err); await clic(page, '[data-act=reg-forzar]'); }
  R('tras guardar: ' + await txt(page, '.page-head') + ' | ' + await txt(page, '.cierre-paso'));
  await shot(page, 'c_paso2');
  for (let i = 0; i < 6; i++) { const b = await page.$('.cierre-paso [data-act=cierre-check], .cierre-paso [data-act=mov-hecho]'); if (!b) break; await b.click(); await page.waitForTimeout(250); }
  R('mover tras hecho: ' + await txt(page, '.cierre-paso'));
  await clic(page, '.cierre-pie [data-act=cierre-paso]:last-of-type');
  R('órdenes: ' + await txt(page, '.cierre-paso'));
  await shot(page, 'c_paso3');
  const ob = await page.$('.cierre-paso [data-act=ord-marcar]'); if (ob) { await ob.click(); await page.waitForTimeout(300); R('órdenes tras marcar: ' + await txt(page, '.cierre-paso')); }
  await page.evaluate(() => { const b = Array.from(document.querySelectorAll('.cierre-pie [data-act=cierre-paso]')).pop(); b.click(); }); await page.waitForTimeout(300);
  R('metas: ' + await txt(page, '.cierre-paso'));
  await shot(page, 'c_paso4');
  await page.evaluate(() => { const b = Array.from(document.querySelectorAll('.cierre-pie [data-act=cierre-paso]')).pop(); b.click(); }); await page.waitForTimeout(300);
  R('cerrar: ' + await txt(page, '.cierre-paso'));
  await clic(page, '[data-act=cierre-cerrar]');
  R('tras cerrar: ' + await txt(page, '.cierre-paso') + ' | ' + await txt(page, '.cierre-pasos'));
  await shot(page, 'c_paso5');
  await ruta(page, 'resumen');
  R('resumen: ' + await txt(page, '.cierre-ok'));
  const json = await A(page, '(S, A, d) => d.estados.slice(-1)[0].cierre');
  OK(!!json, 'la medición guarda el cierre', json);
  await sinScrollH(page, 'cierre');
  await browser.close();
  R('ERRORES: ' + (errors.length ? errors.join('\\n') : 'ninguno'));
})();`);
