// Conexión de la lógica de avisos y de datos con Cloudflare Workers:
//  · almacén: Durable Object con SQLite (worker/almacen.mjs), una sola instancia
//  · envío de avisos: WebCrypto (la librería «web-push» de Netlify usa crypto de Node)
// Misma forma que lib-avisos/netlify.mjs: { store, push, env, log } y { store, env, sha256 }.
import { buildPushPayload } from "@block65/webcrypto-web-push";

export const NOMBRE_INSTANCIA = "familia";
export const HOST_PRODUCCION_DEF = "finanzas-casa.eduardop-esp-ia.workers.dev";

/**
 * ¿Es la dirección de producción? Las vistas previas (y cualquier otra dirección del Worker) comparten
 * el almacén real, así que solo la de producción puede tocar los datos. Cambiable con HOST_PRODUCCION
 * (por ejemplo si algún día hay dominio propio).
 */
export const esProduccion = (url, env) => new URL(url).hostname.toLowerCase() === String(env.HOST_PRODUCCION || HOST_PRODUCCION_DEF).trim().toLowerCase();

function variables(env) {
  return {
    FAMILIA_CODIGO: env.FAMILIA_CODIGO,
    VAPID_PUBLICA: env.VAPID_PUBLICA,
    VAPID_PRIVADA: env.VAPID_PRIVADA,
    VAPID_CONTACTO: env.VAPID_CONTACTO || "mailto:avisos@example.com",
  };
}

/** Almacén «nombre» ("avisos" o "datos") con la interfaz que espera la lógica */
export function almacenCloudflare(env, nombre) {
  const dao = () => env.ALMACEN.get(env.ALMACEN.idFromName(NOMBRE_INSTANCIA));
  return {
    get: (k) => dao().get(nombre, k),
    set: (k, v) => dao().set(nombre, k, v),
    del: (k) => dao().del(nombre, k),
    list: (prefijo) => dao().list(nombre, prefijo),
    getEtag: (k) => dao().getEtag(nombre, k),
    setSi: (k, v, cond) => dao().setSi(nombre, k, v, cond),
  };
}

/** Error como el de web-push: lleva statusCode para que la lógica borre los móviles que ya no existen (404/410) */
export class ErrorEnvio extends Error {
  constructor(statusCode, cuerpo) {
    super(`El servicio de avisos respondió ${statusCode}${cuerpo ? `: ${cuerpo}` : ""}`);
    this.statusCode = statusCode;
  }
}

/** Envío de un aviso cifrado (RFC 8291) con VAPID (RFC 8292), todo con WebCrypto */
export function enviarAviso(e, fetchFn = fetch) {
  return async (sub, payload) => {
    const { headers, method, body } = await buildPushPayload(
      // mismo JSON que en Netlify; TTL de un día y urgencia alta para que iOS no lo retrase
      { data: payload, options: { ttl: 86400, urgency: "high" } },
      { endpoint: sub.endpoint, expirationTime: sub.expirationTime == null ? null : sub.expirationTime, keys: sub.keys },
      { subject: e.VAPID_CONTACTO, publicKey: e.VAPID_PUBLICA, privateKey: e.VAPID_PRIVADA },
    );
    const r = await fetchFn(sub.endpoint, { method, headers, body });
    if (!r.ok) {
      let cuerpo = "";
      try { cuerpo = (await r.text()).slice(0, 200); } catch (x) { /* sin cuerpo */ }
      throw new ErrorEnvio(r.status, cuerpo);
    }
    return { statusCode: r.status };
  };
}

export function depsCloudflare(env, opciones = {}) {
  const e = variables(env);
  return { store: almacenCloudflare(env, "avisos"), push: enviarAviso(e, opciones.fetch), env: e, log: (m) => console.log(m) };
}

async function sha256Hex(texto) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(texto)));
  return Array.from(new Uint8Array(h), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Almacén «datos» del guardado automático cifrado, con escrituras condicionadas */
export function depsDatosCloudflare(env) {
  return { store: almacenCloudflare(env, "datos"), env: variables(env), sha256: sha256Hex };
}
