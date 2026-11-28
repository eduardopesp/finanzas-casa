const fs = require('fs');
const NETLIFY = process.argv.includes('netlify');
const NUEVO = process.argv.includes('nuevo'); // diseño simplificado (Hoy · Mi mes · Apuntar · Ahorros)
const rd = (p) => fs.readFileSync(__dirname + '/' + p, 'utf8');
const safe = (s) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const ICON = {
  resumen: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
  mes: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  registrar: '<path d="M4 20h4.5L19.5 9 15 4.5 4 15.5V20Z"/><path d="m13 6.5 4.5 4.5"/>',
  imprevistos: '<path d="M13 2.8 5 13.2h6l-1 8 8-10.4h-6l1-8Z"/>',
  mas: '<circle cx="5.5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
  evolucion: '<path d="M4 4v16h16"/><path d="m7.5 15 4-4.5 3 3L20 7"/>',
  configuracion: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  metas: '<path d="M5.5 21V3.8"/><path d="M5.5 4.5h11.8l-2.6 4.3 2.6 4.3H5.5"/>',
  extra: '<path d="M7.5 4v15.5M4 16l3.5 3.5L11 16"/><path d="M16.5 20V4.5M13 8l3.5-3.5L20 8"/>',
  datos: '<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6"/><path d="M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/>',
  ahorro: '<circle cx="12" cy="12" r="8.5"/><path d="m9 15 6-6"/><circle cx="9.3" cy="9.3" r="1.1"/><circle cx="14.7" cy="14.7" r="1.1"/>',
  ia: '<path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-6l-4.5 4v-4H7a2.5 2.5 0 0 1-2.5-2.5v-7Z"/><path d="M8.5 9.2h7M8.5 12.2h4.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  ninos: '<circle cx="9" cy="7.8" r="2.6"/><circle cx="16.5" cy="9.8" r="2"/><path d="M4.5 19c0-2.8 2-4.8 4.5-4.8s4.5 2 4.5 4.8"/><path d="M14 19c0-2.2 1.1-3.8 2.5-3.8S19.5 16.8 19.5 19"/>',
};
// guía de la aplicación para el asistente: todos los docs/*.md en orden
const guia = () => { const dir = __dirname + (NUEVO ? '/docs-nuevo' : '/docs'); if (!fs.existsSync(dir)) return '[]'; return JSON.stringify(fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => ({ f, txt: fs.readFileSync(dir + '/' + f, 'utf8').trim() }))); };
const ico = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
const mark = `<span class="brand-mark"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 19.5 8.5 12l4 3.2L21 6v13.5Z" fill="currentColor" opacity=".35"/><path d="M3 19.5 8.5 14.5l4 2.3L21 11v8.5Z" fill="currentColor"/></svg></span>`;
const nav = (r, i, t) => `<a class="nav-a" href="#${r}" data-nav="${r}" data-act="ir" data-r="${r}">${ico(i)}<span>${t}</span></a>`;
const tab = (r, i, t) => `<a class="tab" href="#${r}" data-nav="${r}" data-act="ir" data-r="${r}"><span class="ico-wrap">${ico(i)}</span>${t}</a>`;
const html = `<!DOCTYPE html>
<html lang="es" data-sff="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark light">
<title>Sistema Financiero Familiar</title>${NETLIFY ? `
<meta name="theme-color" content="#0b0e13">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="${NUEVO ? 'Finanzas+' : 'Finanzas'}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-192.png">` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600&display=swap" rel="stylesheet">
<style>
${rd('src/styles.css')}
</style>
</head>
<body>
<div class="app">
  <aside class="side" aria-label="Menú principal">
    <a class="brand" href="#resumen" data-act="ir" data-r="resumen">${mark}<span><span class="brand-name">Sistema Financiero Familiar</span><br><span class="brand-sub" data-familia></span></span></a>
${NUEVO ? `    <nav class="nav-g" aria-label="Día a día"><div class="nav-gt">Día a día</div>${nav('hoy','resumen','Hoy')}${nav('mimes','mes','Mi mes')}${nav('registrar','registrar','Foto de saldos')}<a class="nav-a" href="#apuntar" data-act="apuntar">${ico('extra')}<span>Apuntar</span></a></nav>
    <nav class="nav-g" aria-label="Ahorros"><div class="nav-gt">Ahorros</div>${nav('ahorros','evolucion','Ahorros')}</nav>
    <nav class="nav-g" aria-label="Ajustes"><div class="nav-gt">Ajustes</div>${nav('ajustes','configuracion','Ajustes')}${nav('asistente','ia','Asistente')}</nav>
` : `    <nav class="nav-g" aria-label="Hoy"><div class="nav-gt">Hoy</div>${nav('resumen','resumen','Resumen')}${nav('este-mes','mes','Este mes')}${nav('registrar','registrar','Registrar saldos')}</nav>
    <nav class="nav-g" aria-label="Dinero"><div class="nav-gt">Dinero</div>${nav('metas','metas','Metas')}${nav('extraordinarios','extra','Extraordinarios')}${nav('patrimonio','evolucion','Patrimonio')}${nav('ahorro','ahorro','Ahorro')}${nav('ninos','ninos','Niños')}</nav>
    <nav class="nav-g" aria-label="Ajustes"><div class="nav-gt">Ajustes</div>${nav('asistente','ia','Asistente')}${nav('configuracion','configuracion','Configuración')}${nav('datos','datos','Datos y copias')}</nav>
`}    <div class="side-foot" data-pills></div>
  </aside>
  <main>
    <header class="top">
      <a class="brand" href="#resumen" data-act="ir" data-r="resumen">${mark}<span><span class="brand-name" data-familia></span><span class="brand-sub" style="display:block">Sistema financiero</span></span></a>
      <span class="sp"></span><span data-pills></span>
    </header>
    <div class="view" id="view"></div>
  </main>
${NUEVO ? `  <nav class="tabbar nv4" aria-label="Navegación">
    ${tab('hoy','resumen','Hoy')}${tab('mimes','mes','Mi mes')}<button class="tab nv-plus" type="button" data-act="apuntar" aria-label="Apuntar algo que ha pasado"><span class="ico-wrap">${ico('plus')}</span>Apuntar</button>${tab('ahorros','evolucion','Ahorros')}
  </nav>` : `  <nav class="tabbar" aria-label="Navegación">
    ${tab('resumen','resumen','Resumen')}${tab('este-mes','mes','Este mes')}${tab('registrar','registrar','Registrar')}${tab('extraordinarios','extra','Extras')}
    <button class="tab" type="button" data-nav="mas" data-act="mas" aria-label="Más: Metas, Niños, Patrimonio, Ahorro, Asistente, Configuración, Datos"><span class="ico-wrap">${ico('mas')}</span>Más</button>
  </nav>`}
</div>
<div id="sheet-root"></div>
<div id="toast" class="toast" role="status" aria-live="polite"></div>
<script type="application/json" id="datos-iniciales">${NETLIFY ? 'null' : safe(rd('data/real.json'))}</script>
<script type="application/json" id="guia-app">${safe(guia())}</script>
<script type="application/json" id="datos-ejemplo">${safe(JSON.stringify(JSON.parse(rd('data/ejemplos.json'))))}</script>
${NUEVO ? '<script>window.SFF_DISENO = "nuevo";</script>\n' : ''}${NUEVO ? `<script>\n${safe(rd('vendor/qrcode.min.js'))}\n</script>\n<script>\n${safe(rd('vendor/jsqr.min.js'))}\n</script>\n` : ''}<script>
${safe(rd('src/engine.js'))}
</script>
<script>
${safe(rd('src/core.js'))}
</script>
<script>
${safe(rd('src/app.js'))}
</script>
${NETLIFY ? `<script>if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));</script>\n` : ''}</body>
</html>
`;
const out = __dirname + (NETLIFY ? (NUEVO ? '/netlify-nuevo' : '/netlify') : NUEVO ? '/dist-nuevo' : '/dist');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(out + '/index.html', html);
console.log('built', (html.length/1024).toFixed(1) + ' KB');
