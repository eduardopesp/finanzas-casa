// Peticiones de la app para los avisos: /api/avisos/<accion>
import { manejarApi } from "../lib-avisos/logica.mjs";
import { depsNetlify } from "../lib-avisos/netlify.mjs";

const responder = (status, json) => new Response(JSON.stringify(json), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

export default async (req) => {
  const url = new URL(req.url);
  const ruta = url.pathname.replace(/^\/api\/avisos\/?/, "").replace(/\/$/, "");
  let cuerpo = {};
  if (req.method === "POST") { try { cuerpo = await req.json(); } catch (e) { return responder(400, { error: "JSON no válido" }); } }
  try {
    const r = await manejarApi({ metodo: req.method, ruta, cuerpo, query: Object.fromEntries(url.searchParams), codigo: req.headers.get("x-familia") }, depsNetlify());
    return responder(r.status, r.json);
  } catch (e) {
    console.error(e);
    return responder(500, { error: "Error del servidor de avisos" });
  }
};

export const config = { path: "/api/avisos/*" };
