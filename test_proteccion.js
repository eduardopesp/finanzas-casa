// Pruebas de la protección de metas frente a la bolsa
const base = require('fs').readFileSync('/home/claude/sff/test_metas.js', 'utf8').split('(async () => {')[0];
eval(base + `
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  let { ctx, page } = await nuevo(browser, 390, 'prot', { ejemplo: true, fecha: '2026-11-24T19:00:00' });
  const kInv = await page.evaluate(() => Array.from(document.querySelectorAll('.kpis > .kpi')).map((k) => k.innerText.replace(/\\s+/g, ' ').trim()).find((k) => /^Inversión/.test(k)));
  OK(/Para «Entrada de un piso» \\(sep 2029\\)/.test(kInv) && /hacen falta 20/.test(kInv), 'KPI de inversión: horquilla para la meta del piso', kInv);
  const prop = await txt(page, '.aviso [data-act=prot-aplicar]') !== null;
  const avTxt = await page.evaluate(() => { const b = document.querySelector('.aviso [data-act=prot-aplicar]'); return b ? b.closest('.aviso').innerText.replace(/\\s+/g, ' ') : null; });
  OK(prop && /empezar 5 años antes/.test(avTxt) && /vended unos 182 €/.test(avTxt), 'Resumen propone proteger el piso', avTxt);
  await shot(page, 'prot_resumen');
  await ruta(page, 'metas');
  const card = await page.evaluate(() => Array.from(document.querySelectorAll('.meta-card')).map((c) => c.innerText.replace(/\\s+/g, ' ')).find((t) => /Entrada de un piso/.test(t)));
  OK(/Propuesta: protegerla ya/.test(card) && /llegaría, pero quedaría poco margen/.test(card), 'tarjeta de la meta con propuesta y riesgo', card);
  await shot(page, 'prot_metas_antes');
  await clic(page, '.meta-card [data-act=prot-aplicar]');
  const card2 = await page.evaluate(() => Array.from(document.querySelectorAll('.meta-card')).map((c) => c.innerText.replace(/\\s+/g, ' ')).find((t) => /Entrada de un piso/.test(t)));
  OK(/Protegida de la bolsa/.test(card2) && /Quitar protección/.test(card2), 'al aplicar, la meta queda protegida', card2);
  const est = await A(page, '(S, A, d) => ({ p: d.metas.find((m) => m.id === "meta_ej_piso").proteccion, ord: A.ordenes.mapa, prot: A.ordenes.proteccion, piso: A.metas.instancias.find((i) => i.meta.id === "meta_ej_piso") && A.metas.instancias.find((i) => i.meta.id === "meta_ej_piso").deInv, av: A.avisos.map((a) => a.clave) })');
  OK(est.p.estado === 'activa' && est.prot === 69 && !est.ord['A.trInversion'] && est.piso < 1 && !est.av.includes('proteccion'), 'órdenes desviadas y sin propuesta repetida', est);
  await shot(page, 'prot_metas_despues');
  await ruta(page, 'este-mes');
  const nota = await page.evaluate(() => { const c = Array.from(document.querySelectorAll('.callout')).find((x) => /Protección de la meta/.test(x.innerText)); return c ? c.innerText.replace(/\\s+/g, ' ') : null; });
  OK(nota && /69 € van a Objetivos/.test(nota), 'Este mes explica el desvío', nota);
  await shot(page, 'prot_estemes');
  // JSON: el archivo lo guarda y vuelve a leerlo
  const vuelta = await page.evaluate(() => { const C = window.SFFApp.C; const j = C.serializar(window.SFFApp.S.datos); const n = C.normalizar(j); return n.datos.metas.find((m) => m.id === 'meta_ej_piso').proteccion; });
  OK(vuelta && vuelta.estado === 'activa', 'la decisión se guarda en el JSON', vuelta);
  // hoja de meta: ventana elegida
  await ruta(page, 'metas');
  await clic(page, '.meta-card [data-act=meta-edit][data-id=meta_ej_piso]');
  OK(await page.evaluate(() => !!document.querySelector('[data-meta=ventana]') && !document.querySelector('[data-meta-ventana]').classList.contains('hidden')), 'la hoja de meta muestra la ventana');
  await page.selectOption('[data-meta=ventana]', '24');
  await shot(page, 'prot_hoja');
  await clic(page, '[data-act=meta-guardar]');
  const v2 = await A(page, '(S, A, d) => ({ v: d.metas.find((m) => m.id === "meta_ej_piso").ventanaProteccion, x: A.proteccion.meta_ej_piso && { ini: A.proteccion.meta_ej_piso.inicio, motivo: A.proteccion.meta_ej_piso.ventana.motivo, estado: d.metas.find((m) => m.id === "meta_ej_piso").proteccion.estado } })');
  OK(v2.v === 24 && v2.x.ini === '2027-10' && v2.x.estado === 'activa', 'ventana de 2 años elegida a mano', v2);
  // ventas: simulamos estar en la ventana de ventas
  await A(page, '(S, A, d) => { d.metas.find((m) => m.id === "meta_ej_piso").ventanaProteccion = undefined; }');
  await page.evaluate(() => { window.SFFApp.recalcular && window.SFFApp.recalcular(); });
  // quitar protección
  await ruta(page, 'metas');
  await clic(page, '.meta-card [data-act=prot-quitar]');
  await clic(page, '.meta-card [data-act=prot-quitar]');
  const q = await A(page, '(S, A, d) => ({ e: d.metas.find((m) => m.id === "meta_ej_piso").proteccion.estado, prot: A.ordenes.proteccion || 0 })');
  OK(q.e === 'no' && !q.prot, 'quitar la protección vuelve a las órdenes del Anexo', q);
  const card3 = await page.evaluate(() => Array.from(document.querySelectorAll('.meta-card')).map((c) => c.innerText.replace(/\\s+/g, ' ')).find((t) => /Entrada de un piso/.test(t)));
  OK(/Sin proteger/.test(card3), 'la tarjeta dice que está sin proteger', card3);
  await ctx.close();

  // ===== registro con la protección aplicada (5 dic 2026) =====
  ({ ctx, page } = await nuevo(browser, 390, 'prot-reg', { ejemplo: true, fecha: '2026-11-24T19:00:00' }));
  await page.evaluate(() => { const b = document.querySelector('.aviso [data-act=prot-aplicar]'); b.scrollIntoView(); b.click(); });
  await page.waitForTimeout(300);
  const json = await page.evaluate(() => window.SFFApp.C.serializar(window.SFFApp.S.datos));
  await ctx.close();
  ({ ctx, page } = await nuevo(browser, 390, 'prot-reg2', { ejemplo: true, fecha: '2026-12-05T10:00:00' }));
  await page.evaluate((j) => { const S = window.SFFApp.S; S.datos = window.SFFApp.C.normalizar(j).datos; window.SFFApp.recalcular(); }, json);
  await ruta(page, 'registrar');
  const espObj = await A(page, '(S) => { const e = window.SFFApp.C.esperadoEn(S.datos, "2026-12-05", null, {}); return { obj: e.saldos.fondoObjetivos, inv: e.saldos.fondoInversion, ap: e.aportado, p: e.proteccion }; }');
  OK(espObj.p.redirige === 69, 'lo esperado al registrar ya cuenta el desvío a Objetivos', espObj);
  await ctx.close();
  await browser.close();
  R(fallos ? \`\\n\${fallos} FALLOS\` : '\\nTODO OK');
  R('ERRORES/AVISOS DE CONSOLA: ' + (errors.length ? '\\n' + errors.join('\\n') : 'ninguno'));
})();
`);
