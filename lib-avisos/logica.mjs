// Avisos en el móvil · lógica del servidor (sin depender de Netlify, para poder probarla).
// La usan funciones/avisos.mjs (peticiones de la app) y funciones/avisos-hora.mjs (cada hora).
//
// Qué se guarda en el almacén (Netlify Blobs), nunca el JSON de los datos:
//   disp/<id>        un móvil: quién es (A o B), su suscripción y qué avisos quiere
//   agenda           recibos y pasos del mes de los próximos meses (textos ya preparados por la app)
//   registrados      meses con foto de saldos hecha
//   envio/<id>       una copia guardada por alguien: resumen de sus cambios y quién los tiene ya
//   hecho/<día>/...  marcas para no repetir un aviso programado

export const PREFS_DEF = { paso2: true, paso3: true, paso4: true, registro: true, dom: true, cambios: true, recordar: true, sinImportes: false, horaManana: 9, horaTarde: 20 };
const DIAS_REGISTRO = [5, 7, 10];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const MAX_CAMBIOS = 300;

const okId = (x) => typeof x === "string" && /^[A-Za-z0-9_-]{6,80}$/.test(x);
const okFecha = (x) => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x);
const okMes = (x) => typeof x === "string" && /^\d{4}-\d{2}$/.test(x);
const txt = (x, n) => String(x == null ? "" : x).slice(0, n || 160);
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

export function limpiarPrefs(p) {
  const o = Object.assign({}, PREFS_DEF);
  if (p && typeof p === "object") {
    // «pasos» (versión anterior) valía para los tres días a la vez
    if (typeof p.pasos === "boolean") o.paso2 = o.paso3 = o.paso4 = p.pasos;
    ["paso2", "paso3", "paso4", "registro", "dom", "cambios", "recordar", "sinImportes"].forEach((k) => { if (typeof p[k] === "boolean") o[k] = p[k]; });
    ["horaManana", "horaTarde"].forEach((k) => { const h = Math.round(Number(p[k])); if (h >= 0 && h <= 23) o[k] = h; });
  }
  return o;
}

/** Fecha y hora de Madrid (cambia sola con el horario de verano) */
export function enMadrid(fecha) {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });
  const p = Object.fromEntries(f.formatToParts(fecha).map((x) => [x.type, x.value]));
  return { dia: `${p.year}-${p.month}-${p.day}`, hora: Number(p.hour) };
}
export function sumarDias(dia, n) {
  const d = new Date(dia + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/* ---------------- piezas comunes ---------------- */
async function dispositivos(st) {
  const keys = await st.list("disp/");
  const out = [];
  for (const k of keys) { const d = await st.get(k); if (d && d.sub) out.push(d); }
  return out;
}
async function envios(st) {
  const keys = await st.list("envio/");
  const out = [];
  for (const k of keys) { const e = await st.get(k); if (e) out.push(e); }
  return out.sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
}
/** Cambios de otros que esta persona aún no tiene cargados */
const pendientesDe = (lista, persona) => lista.filter((e) => e.autor !== persona && !(e.visto && e.visto[persona]));
// los cambios sin texto (ajustes después del primero) se comprueban pero no se cuentan
const visibles = (e) => (e.cambios || []).filter((c) => c.t);
const numPendientes = (lista, persona) => pendientesDe(lista, persona).reduce((a, e) => a + visibles(e).length, 0);

/** Manda un aviso; si el móvil ya no existe (desinstalado, permiso quitado), lo borra */
async function mandar(deps, d, payload) {
  try {
    await deps.push(d.sub, payload);
    return true;
  } catch (e) {
    const code = e && (e.statusCode || e.status);
    if (code === 404 || code === 410) await deps.store.del(`disp/${d.id}`);
    else if (deps.log) deps.log(`Aviso no enviado a ${d.id}: ${code || ""} ${e && e.message}`);
    return false;
  }
}

/* ---------------- peticiones de la app ---------------- */
/**
 * req: { metodo, ruta ("alta", "prefs"…), cuerpo (objeto), query (objeto), codigo (cabecera x-familia) }
 * deps: { store, push, env: { FAMILIA_CODIGO, VAPID_PUBLICA }, ahora: () => Date }
 * Devuelve { status, json }
 */
export async function manejarApi(req, deps) {
  const st = deps.store;
  const env = deps.env || {};
  if (!env.FAMILIA_CODIGO || !env.VAPID_PUBLICA) return { status: 503, json: { error: "Faltan las variables de los avisos en Netlify" } };
  if (!req.codigo || String(req.codigo).trim() !== String(env.FAMILIA_CODIGO).trim()) return { status: 401, json: { error: "Código de familia incorrecto" } };
  const ahora = (deps.ahora ? deps.ahora() : new Date()).toISOString();
  const b = req.cuerpo || {};
  const ruta = req.ruta;
  const leerDisp = async (id) => (okId(id) ? st.get(`disp/${id}`) : null);

  if (ruta === "clave" && req.metodo === "GET") return { status: 200, json: { clave: env.VAPID_PUBLICA } };
  if (req.metodo !== "POST" && ruta !== "estado") return { status: 405, json: { error: "Método no permitido" } };

  if (ruta === "alta") {
    if (!okId(b.id) || !["A", "B"].includes(b.persona) || !b.sub || !b.sub.endpoint) return { status: 400, json: { error: "Datos de alta incompletos" } };
    const prev = await st.get(`disp/${b.id}`);
    const d = { id: b.id, persona: b.persona, nombre: txt(b.nombre, 40), sub: b.sub, prefs: limpiarPrefs(b.prefs || (prev && prev.prefs)), alta: (prev && prev.alta) || ahora, visto: ahora };
    await st.set(`disp/${b.id}`, d);
    return { status: 200, json: { ok: true, prefs: d.prefs } };
  }
  const d = await leerDisp(b.id || (req.query && req.query.id));
  if (!d) return { status: 404, json: { error: "Este móvil no tiene los avisos activados", sinAlta: true } };

  if (ruta === "prefs") {
    d.prefs = limpiarPrefs(Object.assign({}, d.prefs, b.prefs));
    if (b.nombre) d.nombre = txt(b.nombre, 40);
    d.visto = ahora;
    await st.set(`disp/${d.id}`, d);
    return { status: 200, json: { ok: true, prefs: d.prefs } };
  }
  if (ruta === "baja") {
    await st.del(`disp/${d.id}`);
    return { status: 200, json: { ok: true } };
  }
  if (ruta === "prueba") {
    const lista = await envios(st);
    const ok = await mandar(deps, d, { title: "Avisos activados", body: `Así te llegarán los avisos de las finanzas de casa, ${d.nombre || ""}.`.replace(", .", "."), tag: "prueba", badge: numPendientes(lista, d.persona) });
    return { status: ok ? 200 : 502, json: { ok } };
  }
  if (ruta === "agenda") {
    const limpia = (l, conSin) => (Array.isArray(l) ? l : []).filter((x) => x && okFecha(x.fecha)).slice(0, 200).map((x) => (conSin ? { fecha: x.fecha, texto: txt(x.texto), textoSin: txt(x.textoSin || x.texto) } : { fecha: x.fecha, texto: txt(x.texto), detalle: txt(x.detalle, 200), detalleSin: txt(x.detalleSin, 200) }));
    await st.set("agenda", { dom: limpia(b.dom, true), pasos: limpia(b.pasos, false), actualizado: ahora, por: d.persona });
    const prev = (await st.get("registrados")) || { meses: [] };
    const meses = Array.from(new Set([...(prev.meses || []), ...(Array.isArray(b.registrados) ? b.registrados.filter(okMes) : [])])).sort().slice(-36);
    await st.set("registrados", { meses, actualizado: ahora });
    d.visto = ahora;
    await st.set(`disp/${d.id}`, d);
    return { status: 200, json: { ok: true } };
  }
  if (ruta === "envio") {
    const e = b.envio || {};
    const cambios = (Array.isArray(e.cambios) ? e.cambios : []).slice(0, MAX_CAMBIOS).map((c) => ({ col: txt(c.col, 30), id: txt(c.id, 80), ge: txt(c.ge, 40), acc: ["nuevo", "cambio", "borrado"].includes(c.acc) ? c.acc : "cambio", h: txt(c.h, 40), t: txt(c.t), ts: txt(c.t ? c.ts || c.t : "") }));
    if (!okId(e.id) || !cambios.length) return { status: 400, json: { error: "Envío vacío" } };
    if (await st.get(`envio/${e.id}`)) return { status: 200, json: { ok: true, repetido: true } };
    // sinc: los cambios ya están en el guardado automático; el otro los tiene en cuanto abre la app
    const env1 = Object.assign({ id: e.id, autor: d.persona, nombre: txt(e.nombre, 40) || d.nombre, fecha: ahora, archivo: txt(e.archivo, 40), cambios, visto: {}, recordado: {} }, e.sinc ? { sinc: true } : {});
    await st.set(`envio/${e.id}`, env1);
    const lista = await envios(st);
    const otros = (await dispositivos(st)).filter((x) => x.persona !== d.persona && limpiarPrefs(x.prefs).cambios);
    let enviados = 0;
    for (const x of otros) {
      const sin = limpiarPrefs(x.prefs).sinImportes;
      const vis = visibles(env1);
      const lineas = vis.slice(0, 3).map((c) => (sin ? c.ts : c.t));
      const resto = vis.length - lineas.length;
      const body = lineas.join(" · ") + (resto > 0 ? ` · y ${plural(resto, "cambio más", "cambios más")}` : "") + (env1.sinc ? ". Ya están guardados: los tendrás al abrir la app." : ". Abre el archivo de iCloud para tenerlos.");
      if (await mandar(deps, x, { title: `${env1.nombre || "Alguien"} ha guardado ${plural(visibles(env1).length, "cambio", "cambios")}`, body, tag: "cambios", url: "./#hoy", badge: numPendientes(lista, x.persona) })) enviados++;
    }
    return { status: 200, json: { ok: true, avisados: enviados } };
  }
  if (ruta === "estado") {
    const lista = await envios(st);
    const pend = pendientesDe(lista, d.persona).slice(-30);
    const mios = lista.filter((e) => e.autor === d.persona).slice(-5).reverse().map((e) => ({ id: e.id, fecha: e.fecha, n: visibles(e).length, visto: e.visto || {} }));
    const otrosDisp = (await dispositivos(st)).filter((x) => x.persona !== d.persona).length;
    return { status: 200, json: { persona: d.persona, prefs: limpiarPrefs(d.prefs), pendientes: pend, mios, otroActivo: otrosDisp > 0 } };
  }
  if (ruta === "confirmar") {
    const ids = (Array.isArray(b.envios) ? b.envios : []).filter(okId).slice(0, 100);
    let n = 0;
    for (const id of ids) {
      const e = await st.get(`envio/${id}`);
      if (!e || e.autor === d.persona) continue;
      e.visto = Object.assign({}, e.visto, { [d.persona]: ahora });
      await st.set(`envio/${id}`, e);
      n++;
    }
    return { status: 200, json: { ok: true, confirmados: n } };
  }
  return { status: 404, json: { error: "Ruta desconocida" } };
}

/* ---------------- tarea de cada hora ---------------- */
/** Devuelve la lista de avisos mandados (para las pruebas y el registro de Netlify) */
export async function tareaHora(deps) {
  const st = deps.store;
  const { dia, hora } = enMadrid(deps.ahora ? deps.ahora() : new Date());
  const manana = sumarDias(dia, 1);
  const diaN = Number(dia.slice(8, 10));
  const mes = dia.slice(0, 7);
  const disp = await dispositivos(st);
  const agenda = (await st.get("agenda")) || { dom: [], pasos: [] };
  const registrados = ((await st.get("registrados")) || { meses: [] }).meses || [];
  const lista = await envios(st);
  const log = [];
  const yaHecho = async (d, tipo) => {
    const k = `hecho/${dia}/${d.id}/${tipo}`;
    if (await st.get(k)) return true;
    await st.set(k, { t: new Date().toISOString() });
    return false;
  };
  const enviar = async (d, tipo, payload) => {
    if (await yaHecho(d, tipo)) return;
    payload.badge = numPendientes(lista, d.persona);
    if (await mandar(deps, d, payload)) log.push({ disp: d.id, tipo, title: payload.title, body: payload.body });
  };
  const recordarA = new Set();
  for (const d of disp) {
    const p = limpiarPrefs(d.prefs);
    if (hora === p.horaManana) {
      // cada día (2, 3 y 4) se activa por separado
      const pasos = (agenda.pasos || []).filter((x) => x.fecha === dia && p["paso" + Number(x.fecha.slice(8, 10))] !== false);
      if (pasos.length) await enviar(d, "pasos", { title: pasos.length === 1 ? `Hoy: ${pasos[0].texto}` : "Hoy toca", body: pasos.length === 1 ? (p.sinImportes ? pasos[0].detalleSin : pasos[0].detalle) || "Mira Mi mes para ver los detalles." : pasos.map((x) => x.texto).join(" · "), tag: "pasos", url: "./#mimes" });
      if (p.registro && DIAS_REGISTRO.includes(diaN) && !registrados.includes(mes)) {
        const nm = MESES[Number(mes.slice(5, 7)) - 1];
        await enviar(d, "registro", diaN === 5
          ? { title: "Hoy toca la foto de saldos", body: `Apuntad lo que hay en cada cuenta para cerrar ${nm}. Son unos 10 minutos.`, tag: "registro", url: "./#mimes" }
          : { title: `Falta la foto de saldos de ${nm}`, body: "Todavía nadie ha apuntado los saldos de este mes.", tag: "registro", url: "./#mimes" });
      }
      if (p.recordar) {
        // con el guardado automático no hay nada que cargar a mano: no se recuerda
        const viejos = pendientesDe(lista, d.persona).filter((e) => !e.sinc && enMadrid(new Date(e.fecha)).dia < dia && !(e.recordado && e.recordado[d.persona]));
        if (viejos.length) {
          const n = viejos.reduce((a, e) => a + visibles(e).length, 0);
          const quien = Array.from(new Set(viejos.map((e) => e.nombre || "el otro"))).join(" y ");
          await enviar(d, "recordar", { title: `Te faltan ${plural(n, "cambio", "cambios")} de ${quien}`, body: "Abre el archivo de iCloud en la app para tenerlos y no pisarlos al guardar.", tag: "cambios", url: "./#hoy" });
          recordarA.add(d.persona);
        }
      }
    }
    if (hora === p.horaTarde && p.dom) {
      const recs = (agenda.dom || []).filter((x) => x.fecha === manana);
      if (recs.length) {
        const lineas = recs.map((x) => (p.sinImportes ? x.textoSin : x.texto));
        await enviar(d, "dom", { title: recs.length === 1 ? "Mañana se cobra un recibo" : `Mañana se cobran ${recs.length} recibos`, body: lineas.join(" · "), tag: "dom", url: "./#mimes" });
      }
    }
  }
  // el recordatorio de cambios pendientes se manda una sola vez por envío
  for (const persona of recordarA) {
    for (const e of pendientesDe(lista, persona)) {
      if (e.sinc || (e.recordado && e.recordado[persona])) continue;
      e.recordado = Object.assign({}, e.recordado, { [persona]: dia });
      await st.set(`envio/${e.id}`, e);
    }
  }
  // limpieza de madrugada: envíos de hace más de 90 días y marcas de hace más de 3
  if (hora === 4) {
    const limite = sumarDias(dia, -90);
    for (const e of lista) if (enMadrid(new Date(e.fecha)).dia < limite) await st.del(`envio/${e.id}`);
    const ant = sumarDias(dia, -3);
    for (const k of await st.list("hecho/")) if (k.slice(6, 16) < ant) await st.del(k);
  }
  return log;
}

/** Almacén en memoria (pruebas) con la misma forma que el de Netlify */
export function almacenMemoria() {
  const m = new Map();
  return {
    m,
    get: async (k) => (m.has(k) ? JSON.parse(m.get(k)) : null),
    set: async (k, v) => { m.set(k, JSON.stringify(v)); },
    del: async (k) => { m.delete(k); },
    list: async (prefix) => Array.from(m.keys()).filter((k) => k.startsWith(prefix)).sort(),
  };
}
