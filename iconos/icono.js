const { chromium } = require('/opt/npm-tools/node_modules/playwright');
// Cinco huchas que suben: colchón A y B (violeta), emergencia (teja), metas (azul), inversión (oro).
const svg = (fondo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fondo[0]}"/><stop offset="1" stop-color="${fondo[1]}"/></linearGradient></defs>
<rect width="1024" height="1024" fill="url(#g)"/>
<g transform="translate(0,-40)">
<rect x="196" y="610" width="104" height="214" rx="52" fill="#8f83e6"/>
<rect x="326" y="540" width="104" height="284" rx="52" fill="#a99ff0"/>
<rect x="456" y="450" width="104" height="374" rx="52" fill="#d27454"/>
<rect x="586" y="350" width="104" height="474" rx="52" fill="#4f98db"/>
<rect x="716" y="236" width="104" height="588" rx="52" fill="#d4a63a"/>
</g></svg>`;
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
  for (const [n, f] of [['original', ['#141a22', '#0b0e13']], ['sencillo', ['#12352d', '#0a1d19']]]) {
    await p.setContent(`<html><body style="margin:0">${svg(f)}</body></html>`);
    await p.screenshot({ path: `icono-${n}-1024.png`, clip: { x: 0, y: 0, width: 1024, height: 1024 } });
  }
  await b.close();
})();
