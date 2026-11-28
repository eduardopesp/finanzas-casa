// Guardado automático cifrado · lógica del servidor (sin depender de Netlify, para poder probarla).
// La usa funciones/datos.mjs. El servidor nunca ve los datos: solo guarda texto cifrado en el móvil
// con una llave que tienen los dos móviles (y la hoja de recuperación). Tampoco ve la llave: para
// escribir hace falta un comprobante sacado de ella (SHA-256), y aquí solo se guarda su huella.
//
// Qué se guarda (almacén «datos» de Netlify Blobs):
//   llave            { huella, desde }: huella (SHA-256) del comprobante de escritura
//   actual           { version, iv, ct, fecha, por, tam }: la última copia cifrada
//   hist/<00000012>  las copias anteriores (las 30 últimas), con la misma forma
//
// Peticiones (todas POST, cabeceras x-familia = código de familia y x-llave = comprobante):
//   leer       → la copia actual (o { vacio: true })
//   guardar    { base, iv, ct, por } → guarda si «base» es la versión actual (si no, 409 con la actual)
//   historial  → versiones anteriores (sin el contenido)
//   version    { version } → una versión anterior entera
//   llave      { nuevo, base, iv, ct, por } → cambia la llave: nueva huella, copia cifrada con la llave nueva
//                y se borran las versiones anteriores (estaban cifradas con la vieja)

export const MAX_HIST = 30;
const MAX_CT = 6 * 1024 * 1024; // 6 MB de texto cifrado (los datos reales ocupan unos 20 kB)
const okB64 = (x, max) => typeof x === "string" && x.length > 0 && x.length <= max && /^[A-Za-z0-9+/=_-]+$/.test(x);
const okTok = (x) => typeof x === "string" && /^[A-Za-z0-9_-]{40,64}$/.test(x);
const txt = (x, n) => String(x == null ? "" : x).slice(0, n || 40);
const claveHist = (v) => `hist/${String(v).padStart(8, "0")}`;

/** Comparación sin atajos (que no se pueda adivinar la huella por el tiempo de respuesta) */
function iguales(a, b) {
  a = String(a); b = String(b);
  let r = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) r |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return r === 0;
}
async function huella(tok, deps) {
  return deps.sha256 ? deps.sha256(tok) : (await import("node:crypto")).createHash("sha256").update(String(tok)).digest("hex");
}
const resumen = (x) => (x ? { version: x.version, fecha: x.fecha, por: x.por, tam: x.tam } : null);

/**
 * req: { ruta, cuerpo, codigo (x-familia), llave (x-llave) }
 * deps: { store: { get, set, del, list, getEtag, setSi }, env: { FAMILIA_CODIGO }, ahora: () => Date }
 */
export async function manejarDatos(req, deps) {
  const st = deps.store;
  const env = deps.env || {};
  if (!env.FAMILIA_CODIGO) return { status: 503, json: { error: "Falta el código de familia en Netlify" } };
  if (!req.codigo || String(req.codigo).trim() !== String(env.FAMILIA_CODIGO).trim()) return { status: 401, json: { error: "Código de familia incorrecto" } };
  if (!okTok(req.llave)) return { status: 400, json: { error: "Falta la llave" } };
  const ahora = (deps.ahora ? deps.ahora() : new Date()).toISOString();
  const b = req.cuerpo || {};
  const ruta = req.ruta;
  const hTok = await huella(req.llave, deps);
  const reg = await st.get("llave");
  const llaveOk = !!reg && iguales(reg.huella, hTok);
  const entrada = () => {
    if (!okB64(b.iv, 64) || !okB64(b.ct, MAX_CT)) return null;
    return { iv: b.iv, ct: b.ct, por: txt(b.por), fecha: ahora, tam: b.ct.length };
  };

  if (ruta === "leer") {
    if (!reg) return { status: 200, json: { vacio: true } };
    if (!llaveOk) return { status: 403, json: { error: "La llave no es la de esta familia", llaveVieja: true } };
    const x = await st.get("actual");
    return { status: 200, json: x ? Object.assign({ vacio: false }, x) : { vacio: true } };
  }

  if (ruta === "guardar") {
    const e = entrada();
    if (!e) return { status: 400, json: { error: "Copia cifrada no válida" } };
    if (!reg) {
      // el primer móvil deja la huella de su llave; si otro se adelanta, gana el primero
      const ok = await st.setSi("llave", { huella: hTok, desde: ahora }, { nuevo: true });
      if (!ok) return { status: 409, json: { error: "Otro móvil acaba de empezar el guardado automático", yaEmpezado: true } };
      const x = Object.assign({ version: 1 }, e);
      await st.set("actual", x);
      return { status: 200, json: { ok: true, version: 1, fecha: ahora } };
    }
    if (!llaveOk) return { status: 403, json: { error: "La llave no es la de esta familia", llaveVieja: true } };
    const { valor: act, etag } = await st.getEtag("actual");
    const vAct = act ? act.version : 0;
    if ((b.base == null ? 0 : Number(b.base)) !== vAct) return { status: 409, json: { conflicto: true, actual: act } };
    const x = Object.assign({ version: vAct + 1 }, e);
    const ok = await st.setSi("actual", x, act ? { etag } : { nuevo: true });
    if (!ok) return { status: 409, json: { conflicto: true, actual: await st.get("actual") } };
    if (act) {
      await st.set(claveHist(act.version), act);
      const hs = (await st.list("hist/")).sort();
      for (const k of hs.slice(0, Math.max(0, hs.length - MAX_HIST))) await st.del(k);
    }
    return { status: 200, json: { ok: true, version: x.version, fecha: ahora } };
  }

  if (!reg) return { status: 404, json: { error: "Aún no hay guardado automático", vacio: true } };
  if (!llaveOk) return { status: 403, json: { error: "La llave no es la de esta familia", llaveVieja: true } };

  if (ruta === "historial") {
    const hs = (await st.list("hist/")).sort().reverse();
    const out = [];
    for (const k of hs) { const x = await st.get(k); if (x) out.push(resumen(x)); }
    return { status: 200, json: { actual: resumen(await st.get("actual")), versiones: out } };
  }

  if (ruta === "version") {
    const v = Math.round(Number(b.version));
    if (!(v > 0)) return { status: 400, json: { error: "Versión no válida" } };
    const act = await st.get("actual");
    const x = act && act.version === v ? act : await st.get(claveHist(v));
    return x ? { status: 200, json: x } : { status: 404, json: { error: "Esa versión ya no está" } };
  }

  if (ruta === "llave") {
    const e = entrada();
    if (!e || !okTok(b.nuevo)) return { status: 400, json: { error: "Datos para cambiar la llave no válidos" } };
    const { valor: act, etag } = await st.getEtag("actual");
    const vAct = act ? act.version : 0;
    if ((b.base == null ? 0 : Number(b.base)) !== vAct) return { status: 409, json: { conflicto: true, actual: act } };
    const x = Object.assign({ version: vAct + 1 }, e);
    const ok = await st.setSi("actual", x, act ? { etag } : { nuevo: true });
    if (!ok) return { status: 409, json: { conflicto: true, actual: await st.get("actual") } };
    await st.set("llave", { huella: await huella(b.nuevo, deps), desde: ahora });
    for (const k of await st.list("hist/")) await st.del(k);
    return { status: 200, json: { ok: true, version: x.version, fecha: ahora } };
  }

  return { status: 404, json: { error: "Ruta desconocida" } };
}

/** Almacén en memoria (pruebas) con la misma forma que el de Netlify, con escrituras condicionadas */
export function almacenDatosMemoria() {
  const m = new Map();
  let n = 0;
  const get = async (k) => (m.has(k) ? JSON.parse(m.get(k).v) : null);
  return {
    m,
    get,
    set: async (k, v) => { m.set(k, { v: JSON.stringify(v), etag: `e${++n}` }); },
    del: async (k) => { m.delete(k); },
    list: async (prefix) => Array.from(m.keys()).filter((k) => k.startsWith(prefix)).sort(),
    getEtag: async (k) => (m.has(k) ? { valor: JSON.parse(m.get(k).v), etag: m.get(k).etag } : { valor: null, etag: null }),
    setSi: async (k, v, c) => {
      const x = m.get(k);
      if (c && c.nuevo && x) return false;
      if (c && c.etag && (!x || x.etag !== c.etag)) return false;
      m.set(k, { v: JSON.stringify(v), etag: `e${++n}` });
      return true;
    },
  };
}
