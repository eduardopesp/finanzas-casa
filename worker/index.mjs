// Publicación en Cloudflare Workers. Hace lo mismo que las funciones de Netlify (funciones/*.mjs):
//   /api/avisos/*  → manejarApi    (peticiones de la app para los avisos)
//   /api/datos/*   → manejarDatos  (guardado automático cifrado)
//   cada hora      → tareaHora     (avisos programados)
// La página y los iconos los sirve Cloudflare directamente desde la carpeta netlify/ (ver wrangler.jsonc).
import { manejarApi, tareaHora } from "../lib-avisos/logica.mjs";
import { manejarDatos } from "../lib-avisos/datos.mjs";
import { depsCloudflare, depsDatosCloudflare, esProduccion } from "../lib-avisos/cloudflare.mjs";

export { AlmacenFamilia } from "./almacen.mjs";

const responder = (status, json) => new Response(JSON.stringify(json), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const rutaDe = (url, base) => url.pathname.replace(base, "").replace(/\/$/, "");

async function avisos(req, env) {
  const url = new URL(req.url);
  const ruta = rutaDe(url, /^\/api\/avisos\/?/);
  let cuerpo = {};
  if (req.method === "POST") { try { cuerpo = await req.json(); } catch (e) { return responder(400, { error: "JSON no válido" }); } }
  try {
    const r = await manejarApi({ metodo: req.method, ruta, cuerpo, query: Object.fromEntries(url.searchParams), codigo: req.headers.get("x-familia") }, depsCloudflare(env));
    return responder(r.status, r.json);
  } catch (e) {
    console.error(e);
    return responder(500, { error: "Error del servidor de avisos" });
  }
}

async function datos(req, env) {
  if (req.method !== "POST") return responder(405, { error: "Método no permitido" });
  const url = new URL(req.url);
  const ruta = rutaDe(url, /^\/api\/datos\/?/);
  let cuerpo = {};
  try { cuerpo = await req.json(); } catch (e) { return responder(400, { error: "JSON no válido" }); }
  try {
    const r = await manejarDatos({ ruta, cuerpo, codigo: req.headers.get("x-familia"), llave: req.headers.get("x-llave") }, depsDatosCloudflare(env));
    return responder(r.status, r.json);
  } catch (e) {
    console.error(e);
    return responder(500, { error: "Error del servidor de datos" });
  }
}

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    // Una vista previa (o cualquier dirección que no sea la de producción) usa el mismo almacén que la real:
    // no se deja ni leer ni escribir. La página sí se ve.
    if (pathname.startsWith("/api/") && !esProduccion(req.url, env)) return responder(503, { error: "Vista previa: los avisos y el guardado automático solo funcionan en la dirección de producción" });
    if (pathname === "/api/avisos" || pathname.startsWith("/api/avisos/")) return avisos(req, env);
    if (pathname === "/api/datos" || pathname.startsWith("/api/datos/")) return datos(req, env);
    if (pathname.startsWith("/api/")) return responder(404, { error: "Ruta desconocida" });
    return env.ASSETS.fetch(req);
  },

  // Cada hora: recibos de mañana, pasos del mes, foto de saldos pendiente y cambios sin cargar.
  async scheduled(_evento, env, ctx) {
    const tarea = (async () => {
      const deps = depsCloudflare(env);
      if (!deps.env.VAPID_PRIVADA) { console.log("Avisos sin configurar (faltan las variables VAPID)"); return; }
      const log = await tareaHora(deps);
      if (log.length) console.log(`Avisos enviados: ${log.map((x) => `${x.tipo}→${x.disp}`).join(", ")}`);
    })();
    ctx.waitUntil(tarea);
    await tarea;
  },
};
