const base = require('fs').readFileSync('/home/claude/sff/test_metas.js', 'utf8').split('(async () => {')[0];
eval(base + `
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  let { ctx, page } = await nuevo(browser, 390, 'c2', { ejemplo: true, fecha: '2026-11-24T19:00:00' });
  await ruta(page, 'datos'); await clic(page, '[data-act=ejemplo-on][data-id=siete-anios]');
  // desde dic 2026 los ejemplos traen los meses cerrados: esta prueba parte de meses sin cerrar
  await page.evaluate(() => { window.SFFApp.S.datos.estados.forEach((e) => delete e.cierre); window.SFFApp.recalcular(); });
  await ruta(page, 'resumen');
  R('tarjeta: ' + await txt(page, '.cierre-card'));
  await clic(page, '.cierre-card [data-act=cierre-mes][data-m=""]');
  await clic(page, '[data-act=cierre-paso][data-i="1"]');
  R('mover: ' + await txt(page, '.cierre-paso'));
  await clic(page, '.cierre-paso [data-act=cierre-mover]');
  R('tras hecho: ' + await txt(page, '.cierre-paso') + ' | toast: ' + await txt(page, '#toast'));
  const pm1 = await A(page, '(S, A) => (A.porMover || []).length');
  await clic(page, '.cierre-paso [data-act=cierre-desmover]');
  const pm2 = await A(page, '(S, A) => (A.porMover || []).length');
  OK(pm1 === 0 && pm2 === 1, 'Hecho y Deshacer en mover dinero', { pm1, pm2 });
  R('tras deshacer: ' + await txt(page, '.cierre-paso'));
  // octubre sin cerrar: cerramos noviembre primero? No: probamos cerrar octubre
  await page.evaluate(() => { const d = window.SFFApp.S.datos; const e = d.estados.find((x) => x.fecha === '2026-09-05'); e.cierre = '2026-09-06'; window.SFFApp.recalcular(); });
  await ruta(page, 'resumen');
  R('tarjeta con pendiente: ' + await txt(page, '.cierre-card'));
  await clic(page, '.cierre-pend [data-act=cierre-mes]');
  R('cierre octubre: ' + await txt(page, '.page-head') + ' | ' + await txt(page, '.cierre-meses') + ' | ' + await txt(page, '.cierre-pasos'));
  await clic(page, '[data-act=cierre-paso][data-i="1"]');
  R('paso cerrar oct: ' + await txt(page, '.cierre-paso'));
  await clic(page, '[data-act=cierre-cerrar]');
  R('tras cerrar oct: ' + await txt(page, '.cierre-paso') + ' | toast: ' + await txt(page, '#toast'));
  await page.screenshot({ path: 'shots/c2_oct.png' });
  await ruta(page, 'resumen'); R('resumen: ' + await txt(page, '.cierre-card'));
  await sinScrollH(page, 'c2');
  await browser.close();
  R('ERRORES: ' + (errors.length ? errors.join('\\n') : 'ninguno'));
})();`);
