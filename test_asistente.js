// Prueba del asistente: simula la API de Gemini (no hay red hacia Google en este entorno)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const URL = 'file:///home/claude/sff/' + (process.argv[2] || 'netlify') + '/index.html';
const errors = [];
const R = (m) => console.log(m);
let ultimoCuerpo = null, peticiones = 0;
const RESP = 'Según el plan actual, llegaréis a **65.000 €** en **junio de 2029**.\n\n- Con la bolsa en el caso malo: igual, junio de 2029.\n- La media de ahorro prevista es de 2.403 € al mes.\n\n| Mes | Plan |\n|---|---|\n| 2029-05 | 63.285 € |\n| 2029-06 | 66.230 € |';
async function nuevo(browser, w, h, tag) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: w < 600, isMobile: w < 600 });
  await ctx.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: '' }));
  await ctx.route('https://generativelanguage.googleapis.com/**', async (r) => {
    const u = r.request().url();
    peticiones++;
    if (r.request().headers()['x-goog-api-key'] !== 'CLAVE-PRUEBA') return r.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: { message: 'API key not valid. Please pass a valid API key.' } }) });
    if (/\/models\?/.test(u)) return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ models: [
      { name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-3.5-flash-lite', supportedGenerationMethods: ['generateContent'] },
      { name: 'models/gemini-flash-latest', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-embedding-001', supportedGenerationMethods: ['embedContent'] },
      { name: 'models/gemini-3-pro-image-preview', supportedGenerationMethods: ['generateContent'] }] }) });
    ultimoCuerpo = JSON.parse(r.request().postData());
    const trozos = RESP.match(/[\s\S]{1,25}/g).map((t) => 'data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: t }], role: 'model' } }] }) + '\r\n\r\n');
    trozos.push('data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: '' }] }, finishReason: 'STOP' }] }) + '\r\n\r\n');
    return r.fulfill({ contentType: 'text/event-stream', body: trozos.join('') });
  });
  await ctx.addInitScript(() => localStorage.setItem('sff4.bienvenida', '1')); // diseño sencillo: sin bienvenida
  const page = await ctx.newPage();
  page.on('console', (m) => { if (['error'].includes(m.type())) errors.push(`[${tag}] ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${tag}] pageerror: ${e.message}`));
  return { ctx, page };
}
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const [w, h, tag] of [[390, 844, 'm'], [1440, 900, 'd']]) {
    const { ctx, page } = await nuevo(browser, w, h, tag);
    await page.goto(URL + '#asistente'); await page.waitForTimeout(700);
    // sin clave: se ven los ajustes
    R(`[${tag}] ajustes visibles sin clave: ${await page.isVisible('[data-ia-clave]')}`);
    await page.screenshot({ path: `shots/ia-${tag}-1-sinclave.png` });
    // clave mala
    await page.fill('[data-ia-clave]', 'MALA'); await page.click('[data-act=ia-guardar-clave]'); await page.waitForTimeout(400);
    R(`[${tag}] clave mala → ${await page.textContent('.ia-aj .callout').catch(() => 'sin aviso')}`);
    // clave buena
    await page.fill('[data-ia-clave]', 'CLAVE-PRUEBA'); await page.click('[data-act=ia-guardar-clave]'); await page.waitForTimeout(500);
    const mod = await page.evaluate(() => localStorage.getItem('sff4.ia.modelo'));
    R(`[${tag}] clave buena → ajustes ocultos: ${!(await page.isVisible('[data-ia-clave]'))}; modelo: ${mod}; modelos: ${await page.evaluate(() => JSON.parse(localStorage.getItem('sff4.ia.modelos')).map((m) => m.id).join(','))}`);
    await page.screenshot({ path: `shots/ia-${tag}-2-vacio.png` });
    // pregunta sin datos
    await page.click('.ia-ej'); await page.waitForTimeout(700);
    R(`[${tag}] sin datos → guía completa: ${/Cómo se hace cada cosa/.test(ultimoCuerpo.systemInstruction.parts[0].text)}; tamaño: ${ultimoCuerpo.systemInstruction.parts[0].text.length}; system con JSON: ${/ARCHIVO JSON/.test(ultimoCuerpo.systemInstruction.parts[0].text)}; contents: ${ultimoCuerpo.contents.length}; burbujas: ${await page.locator('.ia-m').count()}`);
    // activar datos y preguntar
    await page.click('.ia-sw'); await page.fill('[data-ia-txt]', '¿Cuándo llegamos a 65.000 €?');
    await page.click('.ia-send'); await page.waitForTimeout(800);
    const sys = ultimoCuerpo.systemInstruction.parts[0].text;
    R(`[${tag}] con datos → resumen: ${/RESUMEN CALCULADO/.test(sys)}; JSON: ${/"formato":"sff-datos"/.test(sys)}; tamaño system: ${sys.length}; contents: ${ultimoCuerpo.contents.length} (roles ${ultimoCuerpo.contents.map((c) => c.role).join(',')})`);
    R(`[${tag}] tabla pintada: ${await page.locator('.ia-tabla table').count()}; negritas: ${await page.locator('.ia-m.ella b').count()}; etiqueta datos: ${await page.locator('.ia-tag').count()}`);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    R(`[${tag}] scroll horizontal: ${sw > w ? 'SÍ ' + sw : 'no'}`);
    await page.screenshot({ path: `shots/ia-${tag}-3-conversacion.png` });
    // persistencia tras recargar
    await page.reload(); await page.waitForSelector('.ia-m', { timeout: 5000 }).catch(() => {}); await page.waitForTimeout(300);
    R(`[${tag}] tras recargar burbujas: ${await page.locator('.ia-m').count()}`);
    await page.click('[data-act=ia-nuevo]'); await page.waitForTimeout(300);
    R(`[${tag}] nueva conversación burbujas: ${await page.locator('.ia-m').count()}`);
    // menú Más (móvil)
    if (tag === 'm' && await page.locator('[data-act=mas]').count()) { await page.click('[data-act=mas]'); await page.waitForTimeout(300); R(`[m] Más incluye Asistente: ${await page.isVisible('.more-item[data-r=asistente]')}`); await page.screenshot({ path: 'shots/ia-m-4-mas.png' }); }
    await ctx.close();
  }
  await browser.close();
  R('peticiones simuladas: ' + peticiones);
  R(errors.length ? 'ERRORES:\n' + errors.join('\n') : 'Sin errores de consola');
})();
