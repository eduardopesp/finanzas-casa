// Ajustes como lista, asistente que vuelve atrás, desde/hasta en «Ingresos y ahorro» y órdenes de la Común (dist/)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs');
const F = '/home/claude/fonts/node_modules/@fontsource';
const css = [['Manrope',[400,500,600,700,800],'manrope'],['Newsreader',[400,500,600],'newsreader']].map(([fam,ws,dir]) => ws.map(w => `@font-face{font-family:'${fam}';font-weight:${w};src:url(https://fonts.gstatic.com/local/${dir}/${dir}-latin-${w}-normal.woff2) format('woff2');}`).join('')).join('');
const OUT = '/home/claude/work';
let fallos = 0;
const ok = (c, t, x) => { console.log((c ? 'OK   ' : 'FALLO') + ' ' + t + (x !== undefined ? ' · ' + (typeof x === 'string' ? x : JSON.stringify(x)) : '')); if (!c) fallos++; };
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  for (const [w, h, tag] of [[390, 844, 'm'], [1440, 900, 'd']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 600, hasTouch: w < 600 });
    await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: css }));
    await ctx.route('https://fonts.gstatic.com/**', (r) => { const p = r.request().url().split('/local/')[1]; const [dir, file] = p.split('/'); r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(`${F}/${dir}/files/${file}`) }); });
    await ctx.addInitScript(() => { localStorage.setItem('sff4.bienvenida', '1'); });
    const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date('2026-12-05T10:00:00'));
    p.on('pageerror', (e) => errs.push(`[${tag}] ${e.message}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/fonts|Failed to load/.test(m.text())) errs.push(`[${tag}] ${m.text()}`); });
    await p.goto('file:///home/claude/sff/dist/index.html'); await p.waitForTimeout(800);
    const ir = (r) => p.evaluate((r) => window.SFFApp.ir(r), r).then(() => p.waitForTimeout(350));
    // Ajustes como lista
    await ir('ajustes');
    ok(!(await p.isVisible('#sec-sync')) && !(await p.isVisible('[data-act="av-activar"]')), `[${tag}] Ajustes sin tarjetas abiertas`);
    const items = await p.$$eval('.more-item', (xs) => xs.map((x) => x.querySelector('span:not(.mi-ico)').childNodes[0].textContent.trim()));
    ok(['Guardado automático', 'Avisos en el móvil', 'Bloquear con Face ID'].every((t) => items.includes(t)), `[${tag}] entradas de Este móvil`, items.join(' | '));
    ok(await p.isVisible('[data-act="nv-vista"]'), `[${tag}] «¿Cuánto queréis ver?» sigue a la vista`);
    await p.screenshot({ path: `${OUT}/aj-${tag}-lista.png`, fullPage: true });
    for (const [r, sel] of [['aj-avisos', 'text=Avisos en el móvil'], ['aj-bloqueo', 'text=Bloquear con Face ID'], ['aj-guardado', '#sec-sync']]) {
      await p.click(`.more-item[data-r="${r}"]`); await p.waitForTimeout(350);
      ok(await p.locator(sel).first().isVisible(), `[${tag}] ${r} abre su pantalla`);
      if (tag === 'm') await p.screenshot({ path: `${OUT}/aj-${tag}-${r}.png`, fullPage: true });
      await p.click('.aj-volver [data-act="ir"]'); await p.waitForTimeout(300);
      ok(await p.evaluate(() => location.hash === '#ajustes'), `[${tag}] «‹ Ajustes» vuelve a la lista`);
    }
    // arriba: solo asistente y ajustes (sin abrir ni descargar)
    await ir('hoy');
    const pills = await p.$$eval('.top [data-pills] > *, .side [data-pills] > *', (xs) => xs.map((x) => x.getAttribute('data-act') || x.tagName));
    ok(!pills.some((x) => x === 'LABEL' || x === 'descargar' || x === 'copia-menu') , `[${tag}] arriba sin abrir ni descargar`, pills);
    // cada opción de Ajustes se abre sola y con «‹ Ajustes»
    for (const [r, txt] of [['sec-dom', 'Recibos'], ['sec-anexo', 'Reglas'], ['sec-ordenes', 'ransferencias automáticas'], ['sec-bancos', 'Bancos, intereses'], ['sec-escenario', 'Inversión: supuestos'], ['datos', 'Datos'], ['ysi', '¿Y si'], ['asistente', 'Asistente']]) {
      await ir('ajustes');
      await p.click(`.more-item[data-r="${r}"]`); await p.waitForTimeout(400);
      const n = await p.locator('#view section.card').count();
      ok(await p.isVisible('.aj-volver') && (await p.textContent('#view')).includes(txt) && (r.startsWith('sec-') ? n <= 2 : true), `[${tag}] ${r}: sola y con «‹ Ajustes»`, n);
      await p.click('.aj-volver [data-act="ir"]'); await p.waitForTimeout(300);
      ok(await p.evaluate(() => location.hash === '#ajustes'), `[${tag}] ${r}: vuelve a Ajustes`);
    }
    // lista de cambios sin guardado automático ni archivo (artifact): se compara con los datos que trae la app
    await p.evaluate(() => window.SFFApp.cambiar((d) => d.imprevistos.push({ id: 'imp_t1', tipo: 'real', fecha: '2026-12-03', descripcion: 'Dentista', importe: 80, origen: [{ cuenta: 'comun', importe: 80 }], guardadoEn: new Date().toISOString() }), 'Gasto'));
    await p.click('[data-act="guardar-cambios"]:visible'); await p.waitForTimeout(400);
    const filasGC = await p.$$eval('.sheet .gc-f .row-t', (xs) => xs.map((x) => x.textContent));
    ok(filasGC.some((x) => /Dentista/.test(x)), `[${tag}] «Guardar cambios» enseña la lista`, filasGC);
    if (tag === 'm') await p.screenshot({ path: `${OUT}/aj-${tag}-guardar.png` });
    const iD = filasGC.findIndex((x) => /Dentista/.test(x));
    await p.click(`.sheet [data-act="gc-descartar"][data-i="${iD}"]`); await p.waitForTimeout(300);
    ok(await p.evaluate(() => window.SFFApp.S.datos.imprevistos.some((x) => x.id === 'imp_t1')), `[${tag}] descartar pide confirmar antes`);
    await p.click(`.sheet [data-act="gc-descartar"][data-i="${iD}"]`); await p.waitForTimeout(500);
    ok(await p.evaluate(() => !window.SFFApp.S.datos.imprevistos.some((x) => x.id === 'imp_t1')), `[${tag}] descartar lo quita`);
    await p.evaluate(() => { const s = document.querySelector('.scrim'); if (s) s.click(); }); await p.waitForTimeout(300);
    ok(await p.evaluate(() => !document.querySelector('[data-act="guardar-cambios"]')), `[${tag}] sin cambios, desaparece «Guardar cambios»`);
    // asistente: abrir y volver donde estabas (el botón de arriba es del móvil; en el ordenador está en el menú)
    if (tag === 'm') {
    await ir('ahorros'); await p.click('.nv-chips [data-v="metas"]'); await p.waitForTimeout(300);
    await p.evaluate(() => window.scrollTo(0, 700)); await p.waitForTimeout(200);
    const y0 = await p.evaluate(() => window.scrollY);
    const pulsarIA = () => p.evaluate(() => [...document.querySelectorAll('.top [data-act="ia-alternar"]')].find((x) => x.offsetParent).click()); // sin desplazar la página
    await pulsarIA(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => location.hash === '#asistente'), `[${tag}] el botón abre el asistente`);
    ok(await p.isVisible('.ia-volver'), `[${tag}] dentro, «Volver a Ahorros»`, await p.textContent('.ia-volver'));
    await pulsarIA(); await p.waitForTimeout(500);
    const vuelta = await p.evaluate(() => ({ h: location.hash, tab: window.SFFApp.S.ui.ahTab, y: window.scrollY }));
    ok(vuelta.h === '#ahorros' && vuelta.tab === 'metas' && Math.abs(vuelta.y - y0) < 40, `[${tag}] pulsado otra vez vuelve a la pantalla, pestaña y posición`, Object.assign({ y0 }, vuelta));
    }
    // ingresos y ahorro: desde y hasta
    await ir('ahorros'); await p.click('.nv-chips [data-v="evolucion"]'); await p.waitForTimeout(400);
    ok(await p.locator('#sec-ahorro .ah-rango input[type=month]').count() === 2, `[${tag}] desde y hasta de mes y año`);
    await p.fill('#sec-ahorro [data-ah-rango="desde"]', '2026-12'); await p.dispatchEvent('#sec-ahorro [data-ah-rango="desde"]', 'change'); await p.waitForTimeout(300);
    await p.fill('#sec-ahorro [data-ah-rango="hasta"]', '2027-05'); await p.dispatchEvent('#sec-ahorro [data-ah-rango="hasta"]', 'change'); await p.waitForTimeout(400);
    const filas = await p.$$eval('#sec-ahorro table tbody tr', (xs) => xs.length);
    ok(filas === 6 && /dic 2026 – may 2027/i.test(await p.textContent('#sec-ahorro .card-head')), `[${tag}] diciembre a mayo: 6 meses`, filas);
    if (tag === 'm') { await p.evaluate(() => document.getElementById('sec-ahorro').scrollIntoView()); await p.screenshot({ path: `${OUT}/aj-${tag}-ahorro-meses.png` }); }
    await p.click('#sec-ahorro [data-act="ah-vista"][data-v="anios"]'); await p.waitForTimeout(400);
    ok(await p.locator('#sec-ahorro select[data-ah-rango="aDesde"]').count() === 1, `[${tag}] por años, desde y hasta de año`);
    await p.selectOption('#sec-ahorro [data-ah-rango="aHasta"]', '2027'); await p.waitForTimeout(400);
    const filasA = await p.$$eval('#sec-ahorro table tbody tr td:first-child', (xs) => xs.map((x) => x.textContent));
    ok(filasA.length >= 1 && filasA.every((x) => +x.slice(0, 4) <= 2027), `[${tag}] años hasta 2027`, filasA);
    await p.click('#sec-ahorro [data-act="ah-vista"][data-v="meses"]'); await p.waitForTimeout(300);
    await p.click('#sec-ahorro [data-act="ah-rango-quitar"]'); await p.waitForTimeout(300);
    ok(await p.locator('#sec-ahorro .per').count() === 1, `[${tag}] «Quitar» vuelve a los periodos`);
    // órdenes de la Común: tres transferencias el día 3
    await ir('mimes');
    const txt = await p.textContent('#view');
    ok(/Objetivos/.test(txt) && /Inversión/.test(txt), `[${tag}] día 3 con Objetivos e Inversión aparte`); // la orden vieja solo sale si los datos aún la tienen
    if (tag === 'm') await p.screenshot({ path: `${OUT}/aj-${tag}-mimes.png`, fullPage: true });
    await ctx.close();
  }
  await b.close();
  console.log(errs.length ? 'ERRORES:\n' + errs.join('\n') : 'ERRORES DE CONSOLA: ninguno');
  console.log(fallos ? `${fallos} FALLOS` : 'TODO OK');
})().catch((e) => { console.error('TEST CRASH', e); process.exit(1); });
