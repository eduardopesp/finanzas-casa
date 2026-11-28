// Guardado automático cifrado: /api/datos/<accion>. El servidor solo guarda texto cifrado en el móvil.
import { manejarDatos } from "../lib-avisos/datos.mjs";
import { depsDatos } from "../lib-avisos/netlify.mjs";

const responder = (status, json) => new Response(JSON.stringify(json), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

export default async (req) => {
  if (req.method !== "POST") return responder(405, { error: "Método no permitido" });
  const url = new URL(req.url);
  const ruta = url.pathname.replace(/^\/api\/datos\/?/, "").replace(/\/$/, "");
  let cuerpo = {};
  try { cuerpo = await req.json(); } catch (e) { return responder(400, { error: "JSON no válido" }); }
  try {
    const r = await manejarDatos({ ruta, cuerpo, codigo: req.headers.get("x-familia"), llave: req.headers.get("x-llave") }, depsDatos());
    return responder(r.status, r.json);
  } catch (e) {
    console.error(e);
    return responder(500, { error: "Error del servidor de datos" });
  }
};

export const config = { path: "/api/datos/*" };
