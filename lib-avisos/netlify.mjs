// Conexión de la lógica de avisos con Netlify (Blobs) y con el envío de notificaciones (web-push).
import { getStore } from "@netlify/blobs";
import * as webpush from "web-push";

const env = () => ({
  FAMILIA_CODIGO: process.env.FAMILIA_CODIGO,
  VAPID_PUBLICA: process.env.VAPID_PUBLICA,
  VAPID_PRIVADA: process.env.VAPID_PRIVADA,
  VAPID_CONTACTO: process.env.VAPID_CONTACTO || "mailto:avisos@example.com",
});

export function depsNetlify() {
  const e = env();
  let s0 = null;
  const s = () => (s0 = s0 || getStore({ name: "avisos", consistency: "strong" }));
  const store = {
    get: (k) => s().get(k, { type: "json" }),
    set: (k, v) => s().setJSON(k, v),
    del: (k) => s().delete(k),
    list: async (prefix) => (await s().list({ prefix })).blobs.map((b) => b.key),
  };
  let listo = false;
  const push = async (sub, payload) => {
    if (!listo) { webpush.setVapidDetails(e.VAPID_CONTACTO, e.VAPID_PUBLICA, e.VAPID_PRIVADA); listo = true; }
    // urgencia alta para que iOS no lo retrase; TTL de un día
    return webpush.sendNotification(sub, JSON.stringify(payload), { TTL: 86400, urgency: "high" });
  };
  return { store, push, env: e, log: (m) => console.log(m) };
}

/** Almacén «datos» del guardado automático cifrado, con escrituras condicionadas (ETag) */
export function depsDatos() {
  const e = env();
  let s0 = null;
  const s = () => (s0 = s0 || getStore({ name: "datos", consistency: "strong" }));
  const store = {
    get: (k) => s().get(k, { type: "json" }),
    set: (k, v) => s().setJSON(k, v),
    del: (k) => s().delete(k),
    list: async (prefix) => (await s().list({ prefix })).blobs.map((b) => b.key),
    getEtag: async (k) => { const r = await s().getWithMetadata(k, { type: "json" }); return r ? { valor: r.data, etag: r.etag } : { valor: null, etag: null }; },
    setSi: async (k, v, c) => (await s().setJSON(k, v, c && c.nuevo ? { onlyIfNew: true } : { onlyIfMatch: c.etag })).modified,
  };
  return { store, env: e };
}
