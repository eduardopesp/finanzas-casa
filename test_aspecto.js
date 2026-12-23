// Ajustes › Aspecto: los cinco estilos en claro y oscuro, que se recuerdan, que no tocan los datos y que nada se sale de la pantalla. node test_aspecto.js [netlify] (con netlify, también el color de la barra del móvil)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const URL = 'file:///home/claude/sff/' + (process.argv[2] || 'dist') + '/index.html';
let fallos = 0;
const ok = (c, t, x) => { if (!c) fallos++; console.log(`${c ? 'OK   ' : 'FALLO'} ${t}${!c && x !== undefined ? ' · ' + JSON.stringify(x).slice(0, 500) : ''}`); };
const ESTILOS = ['menta', 'papel', 'mar', 'barro', 'nitido'];
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const errs = [];
  await Promise.all([[390, 844, 'm'], [1440, 900, 'd']].map(async ([w, h, tag]) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 600, hasTouch: w < 600 });
    await ctx.route(/^https?:/, (r) => r.abort());
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(`[${tag}] ${e.message}`));
    await p.goto(URL);
    await p.evaluate(() => { localStorage.setItem('sff4.bienvenida', '1'); localStorage.setItem('sff4.modo', 'ejemplo'); localStorage.setItem('sff4.ejemploId', 'marta'); });
    await p.goto('about:blank'); await p.goto(URL + '#ajustes'); await p.waitForSelector('[data-act="estilo"]');
    const html = () => p.evaluate(() => ({ e: document.documentElement.getAttribute('data-estilo'), m: document.documentElement.getAttribute('data-sff'), fondo: getComputedStyle(document.body).backgroundColor, acento: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(), barra: (document.querySelector('meta[name="theme-color"]') || {}).content, pintado: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() }));
    ok((await html()).e === 'menta', `[${tag}] de entrada, el estilo de siempre (Menta)`);
    ok(await p.locator('[data-act="estilo"]').count() === 5 && await p.locator('[data-act="tema"]').count() === 3, `[${tag}] cinco estilos y claro, oscuro o automático`);
    const datos = () => p.evaluate(() => { const C = window.SFFApp.C, d = C.serializar(window.SFFApp.S.datos); delete d.guardadoEn; return JSON.stringify(d); });
    const antes = await datos();
    const vistos = new Set();
    for (const m of ['claro', 'oscuro']) for (const e of ESTILOS) {
      await p.evaluate(() => window.SFFApp.ir('ajustes'));
      await p.click(`[data-act="tema"][data-v="${m}"]`); await p.click(`[data-act="estilo"][data-v="${e}"]`);
      const x = await html(); vistos.add(x.fondo + x.acento);
      const pul = await p.getAttribute(`[data-act="estilo"][data-v="${e}"]`, 'aria-pressed');
      const mal = [];
      for (const r of ['hoy', 'mimes', 'ajustes', 'registrar', 'este-mes', 'patrimonio', 'configuracion']) {
        await p.evaluate((r) => window.SFFApp.ir(r), r);
        const sw = await p.evaluate(() => document.documentElement.scrollWidth); if (sw > w) mal.push(`${r}: ${sw}`);
      }
      if (tag === 'm') { // la barra de abajo: cinco botones que caben con su nombre
        const t = await p.$$eval('.tabbar > *', (xs) => xs.map((x) => ({ t: x.textContent.trim(), cabe: x.scrollWidth <= x.clientWidth + 1 })));
        if (t.map((x) => x.t).join() !== 'Hoy,Mi mes,Apuntar,Ahorros,Ajustes' || t.some((x) => !x.cabe)) mal.push('barra: ' + JSON.stringify(t));
      }
      ok(x.e === e && x.m === (m === 'claro' ? 'light' : 'dark') && pul === 'true' && (x.barra === undefined || x.barra === x.pintado) && !mal.length, `[${tag}] ${e}, ${m}: se pone, tiñe la barra del móvil y nada se sale`, { x, pul, mal });
    }
    ok(vistos.size === 10, `[${tag}] diez aspectos distintos`, [...vistos]);
    // se recuerda
    await p.evaluate(() => window.SFFApp.ir('ajustes'));
    await p.click('[data-act="tema"][data-v="claro"]'); await p.click('[data-act="estilo"][data-v="papel"]');
    await p.reload(); await p.waitForSelector('#view > *');
    const y = await html(); ok(y.e === 'papel' && y.m === 'light', `[${tag}] tras recargar sigue Papel en claro`, y);
    ok(await datos() === antes, `[${tag}] los datos no cambian`);
    // automático: como el móvil
    await p.evaluate(() => window.SFFApp.ir('ajustes')); await p.click('[data-act="tema"][data-v="sistema"]');
    await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForTimeout(150); const o = (await html()).m;
    await p.emulateMedia({ colorScheme: 'light' }); await p.waitForTimeout(150); const c = (await html()).m;
    ok(o === 'dark' && c === 'light', `[${tag}] Automático sigue al móvil`, { o, c });
    // un valor que no existe no rompe nada
    await p.evaluate(() => { const u = JSON.parse(localStorage.getItem('sff4.ui')); u.estilo = 'loquesea'; localStorage.setItem('sff4.ui', JSON.stringify(u)); });
    await p.reload(); await p.waitForSelector('#view > *');
    ok((await html()).e === 'menta', `[${tag}] un estilo desconocido vuelve a Menta`);
    // todos los avisos se pueden abrir también en la vista sencilla
    await p.evaluate(() => window.SFFApp.ir('hoy'));
    const av = await p.evaluate(() => [document.querySelectorAll('.hoy-avisos .avp').length, window.SFFApp.S.A.avisos.length]);
    ok(av[0] > 0 && av[0] >= av[1] - 1, `[${tag}] Hoy enseña todos los avisos`, av);
    await ctx.close();
  }));
  await b.close();
  ok(!errs.length, 'sin errores', errs);
  console.log(fallos ? `${fallos} fallos` : 'Todo bien');
  process.exitCode = fallos ? 1 : 0;
})();
