const base = require('fs').readFileSync('/home/claude/sff/test_metas.js', 'utf8').split('(async () => {')[0];
eval(base + `
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  let { ctx, page } = await nuevo(browser, 390, 'r', { ejemplo: true, fecha: '2026-12-05T10:00:00' });
  await ruta(page, 'registrar');
  const escribir = async (k, v) => { await page.fill('[data-reg="' + k + '"]', v); await page.waitForTimeout(150); };
  await escribir('fondoObjetivos', '5939');   // esperado ~593: cero de más?
  R('cero de más: ' + await txt(page, '[data-aviso="fondoObjetivos"]'));
  await escribir('fondoEmergencia', '4500');
  R('salto: ' + await txt(page, '[data-aviso="fondoEmergencia"]'));
  await escribir('comun', '2,3');
  R('coma: ' + await txt(page, '[data-aviso="comun"]'));
  await page.evaluate(() => document.querySelector('[data-aviso="fondoEmergencia"]').scrollIntoView({ block: 'center' }));
  await page.screenshot({ path: 'shots/r_aviso.png' });
  await clic(page, '[data-act=reg-ok][data-k=fondoEmergencia]');
  R('tras es correcto: [' + await txt(page, '[data-aviso="fondoEmergencia"]') + ']');
  await clic(page, '[data-act=reg-esp][data-k=comun]');
  R('común tras usar esperado: [' + await txt(page, '[data-aviso="comun"]') + ']');
  await clic(page, '[data-act=reg-rellenar]');
  await page.evaluate(() => document.querySelector('form[data-form=reg] button[type=submit]').click()); await page.waitForTimeout(300);
  R('al guardar: ' + await txt(page, '[data-reg-err]'));
  await clic(page, '[data-act=reg-forzar]');
  const n1 = await A(page, '(S, A, d) => d.estados.length');
  R('guardada, mediciones ' + n1 + ' · toast: ' + await txt(page, '#toast'));
  // el diseño sencillo no lleva «Deshacer» en el aviso: se lanza la misma acción
  await page.evaluate(() => { const b = document.createElement('button'); b.setAttribute('data-act', 'deshacer'); document.body.appendChild(b); b.click(); b.remove(); }); await page.waitForTimeout(300);
  const n2 = await A(page, '(S, A, d) => d.estados.length');
  OK(n2 === n1 - 1, 'deshacer quita la medición', { n1, n2 });
  // meta añadida y deshecha desde Datos
  await ruta(page, 'datos');
  R('últimos cambios: ' + await txt(page, '#sec-cambios'));
  await browser.close();
  R('ERRORES: ' + (errors.length ? errors.join('\\n') : 'ninguno'));
})();`);
