// Almacén de Cloudflare (SQLite) y envío de avisos con WebCrypto, sin Cloudflare: node test_almacen_cloudflare.mjs
// El almacén es el mismo código que corre en el Durable Object, pero sobre node:sqlite.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { webcrypto, createDecipheriv, createHmac, createPublicKey, createVerify, createECDH, randomBytes } from "node:crypto";
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite");
import { crearAlmacenSql } from "./lib-avisos/almacen-sql.mjs";
import { almacenCloudflare, enviarAviso, ErrorEnvio, esProduccion, HOST_PRODUCCION_DEF } from "./lib-avisos/cloudflare.mjs";
import { manejarDatos, MAX_HIST } from "./lib-avisos/datos.mjs";
import { manejarApi, tareaHora } from "./lib-avisos/logica.mjs";

/* ---- adaptador: node:sqlite con la forma de ctx.storage.sql ---- */
function sqlNode() {
  const db = new DatabaseSync(":memory:");
  return { exec: (q, ...v) => { const s = db.prepare(q); return { toArray: () => (s.columns().length ? s.all(...v) : (s.run(...v), [])) }; } };
}
/* ---- «env» falso: el Durable Object es el mismo objeto de siempre, llamado como si fuera RPC ---- */
function envFalso() {
  const alm = crearAlmacenSql(sqlNode());
  // el RPC de Cloudflare es asíncrono y copia los valores: se imita con await y structuredClone
  const dao = Object.fromEntries(Object.keys(alm).map((m) => [m, async (...a) => structuredClone(alm[m](...a))]));
  return { ALMACEN: { idFromName: (n) => n, get: () => dao } };
}

/* ================= almacén ================= */
const env = envFalso();
const st = almacenCloudflare(env, "datos");
assert.equal(await st.get("x"), null);
assert.deepEqual(await st.getEtag("x"), { valor: null, etag: null });
await st.set("x", { a: 1, b: ["ñ", "€"] });
assert.deepEqual(await st.get("x"), { a: 1, b: ["ñ", "€"] });
await st.del("x"); await st.del("no-existe");
assert.equal(await st.get("x"), null);

// separados: «avisos» y «datos» no se mezclan
const av = almacenCloudflare(env, "avisos");
await st.set("k", 1); await av.set("k", 2);
assert.equal(await st.get("k"), 1); assert.equal(await av.get("k"), 2);

// list: por prefijo y ordenado
for (const k of ["hist/00000010", "hist/00000002", "hist/00000009", "histo", "hi", "actual", "ñu/1", "ñu/0"]) await st.set(k, k);
assert.deepEqual(await st.list("hist/"), ["hist/00000002", "hist/00000009", "hist/00000010"]);
assert.deepEqual(await st.list("ñu/"), ["ñu/0", "ñu/1"]);
assert.deepEqual(await st.list("zzz"), []);
assert.equal((await st.list("")).length, 8 + 1, "sin prefijo salen todas");
assert.deepEqual(await av.list(""), ["k"], "cada almacén lista lo suyo");

// escritura condicionada: solo si es nueva
assert.equal(await st.setSi("llave", { n: 1 }, { nuevo: true }), true);
assert.equal(await st.setSi("llave", { n: 2 }, { nuevo: true }), false, "ya existe");
assert.deepEqual(await st.get("llave"), { n: 1 }, "no se pisa");
// solo si sigue igual (etag)
let { valor, etag } = await st.getEtag("llave");
assert.deepEqual(valor, { n: 1 });
assert.ok(etag);
assert.equal(await st.setSi("llave", { n: 3 }, { etag }), true);
assert.equal(await st.setSi("llave", { n: 4 }, { etag }), false, "etag viejo: conflicto de versión");
assert.deepEqual(await st.get("llave"), { n: 3 });
const e2 = (await st.getEtag("llave")).etag;
assert.notEqual(e2, etag, "cada escritura cambia el etag");
await st.set("llave", { n: 5 }); // escritura normal también lo cambia
assert.equal(await st.setSi("llave", { n: 6 }, { etag: e2 }), false);
assert.equal(await st.setSi("no-hay", 1, { etag: "1" }), false, "etag sobre una clave que no existe");
assert.equal(await st.setSi("llave", 1, { etag: "abc" }), false, "etag raro");
// borrar y volver a crear no devuelve un etag viejo (sin «ABA»)
const e3 = (await st.getEtag("llave")).etag;
await st.del("llave"); await st.set("llave", { n: 7 });
assert.equal(await st.setSi("llave", { n: 8 }, { etag: e3 }), false, "etag de antes de borrar");
// carrera: dos escrituras con el mismo etag → solo una gana
const e4 = (await st.getEtag("llave")).etag;
const res = await Promise.all([st.setSi("llave", "A", { etag: e4 }), st.setSi("llave", "B", { etag: e4 }), st.setSi("llave", "C", { etag: e4 })]);
assert.equal(res.filter(Boolean).length, 1, "solo gana una");
const carrera = await Promise.all(Array.from({ length: 5 }, (_, i) => st.setSi("nueva", i, { nuevo: true })));
assert.equal(carrera.filter(Boolean).length, 1, "solo una crea la clave");

/* ================= guardado cifrado sobre este almacén (mismo guion que test_datos_servidor.mjs) ================= */
const deps = { store: almacenCloudflare(envFalso(), "datos"), env: { FAMILIA_CODIGO: "casa-2026" }, ahora: () => new Date("2026-12-01T10:00:00Z"),
  sha256: async (t) => { const h = await webcrypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return Buffer.from(h).toString("hex"); } };
const T1 = "a".repeat(43), T2 = "b".repeat(43);
const pedir = (ruta, cuerpo, llave = T1, codigo = "casa-2026") => manejarDatos({ ruta, cuerpo, codigo, llave }, deps);
const copia = (n) => ({ iv: "aXZpdml2aXZpdml2", ct: Buffer.from("cifrado " + n).toString("base64"), por: "Edu" });
let r = await pedir("leer", {});
assert.deepEqual(r.json, { vacio: true });
r = await pedir("guardar", Object.assign({ base: null }, copia(1)));
assert.equal(r.json.version, 1, "primera copia");
r = await pedir("guardar", Object.assign({ base: null }, copia(1)), T2);
assert.equal(r.status, 403, "otra llave no escribe");
r = await pedir("guardar", Object.assign({ base: 0 }, copia(2)));
assert.equal(r.status, 409, "conflicto de versión");
assert.equal(r.json.actual.version, 1);
for (let v = 1; v < 40; v++) { r = await pedir("guardar", Object.assign({ base: v }, copia(v + 1))); assert.equal(r.json.version, v + 1); }
// historial: las 30 anteriores, de la más nueva a la más vieja
r = await pedir("historial", {});
assert.equal(r.json.versiones.length, MAX_HIST);
assert.equal(r.json.actual.version, 40);
assert.equal(r.json.versiones[0].version, 39);
assert.equal(r.json.versiones.at(-1).version, 10);
r = await pedir("version", { version: 25 });
assert.equal(Buffer.from(r.json.ct, "base64").toString(), "cifrado 25");
assert.equal((await pedir("version", { version: 3 })).status, 404, "las muy viejas se borran");
// carrera de dos móviles con la misma base
const [a, b] = await Promise.all([pedir("guardar", Object.assign({ base: 40 }, copia("A"))), pedir("guardar", Object.assign({ base: 40 }, copia("B")))]);
assert.equal([a.status, b.status].sort().join(), "200,409", "solo gana una");
// cambio de llave
assert.equal((await pedir("llave", Object.assign({ base: 40, nuevo: T2 }, copia("nueva")))).status, 409, "cambio con base vieja");
r = await pedir("llave", Object.assign({ base: 41, nuevo: T2 }, copia("nueva")));
assert.equal(r.json.version, 42);
assert.equal((await pedir("leer", {})).status, 403, "la llave vieja ya no vale");
r = await pedir("leer", {}, T2);
assert.equal(Buffer.from(r.json.ct, "base64").toString(), "cifrado nueva");
assert.equal((await pedir("historial", {}, T2)).json.versiones.length, 0, "las versiones de la llave vieja se borran");
// dos móviles que empiezan a la vez: gana el primero
const deps2 = Object.assign({}, deps, { store: almacenCloudflare(envFalso(), "datos") });
const emp = await Promise.all([manejarDatos({ ruta: "guardar", cuerpo: Object.assign({ base: null }, copia(1)), codigo: "casa-2026", llave: T1 }, deps2), manejarDatos({ ruta: "guardar", cuerpo: Object.assign({ base: null }, copia(1)), codigo: "casa-2026", llave: T2 }, deps2)]);
// el que llega justo después recibe 409 («ya empezado») o 403 (la llave ya es de otro), según quién lea antes
assert.equal(emp.filter((x) => x.status === 200).length, 1, "solo un móvil empieza");
assert.ok(emp.some((x) => x.status === 403 || x.status === 409), "el otro no escribe");

/* ================= avisos sobre este almacén ================= */
const enviados = [];
const depsA = { store: almacenCloudflare(envFalso(), "avisos"), env: { FAMILIA_CODIGO: "c", VAPID_PUBLICA: "PUB" }, ahora: () => new Date("2026-12-04T19:00:00Z"), push: async (s, p) => { enviados.push(p); } };
await manejarApi({ metodo: "POST", ruta: "alta", cuerpo: { id: "movil-edu-1", persona: "A", nombre: "Edu", sub: { endpoint: "https://x.example/1", keys: {} } }, codigo: "c" }, depsA);
await manejarApi({ metodo: "POST", ruta: "agenda", cuerpo: { id: "movil-edu-1", dom: [{ fecha: "2026-12-05", texto: "Luz", textoSin: "Luz" }], pasos: [], registrados: [] }, codigo: "c" }, depsA);
assert.deepEqual((await tareaHora(depsA)).map((x) => x.tipo), ["dom"]);

/* ================= envío de avisos con WebCrypto ================= */
// Suscripción de un móvil y claves VAPID de verdad, y se descifra lo que sale como lo haría el móvil
const b64u = (b) => Buffer.from(b).toString("base64url");
const ua = createECDH("prime256v1"); ua.generateKeys();
const sub = { endpoint: "https://web.push.apple.com/abc", keys: { p256dh: b64u(ua.getPublicKey()), auth: b64u(randomBytes(16)) } };
const vp = createECDH("prime256v1"); vp.generateKeys();
const VAPID = { VAPID_PUBLICA: b64u(vp.getPublicKey()), VAPID_PRIVADA: b64u(vp.getPrivateKey()), VAPID_CONTACTO: "mailto:avisos@example.com" };
const payload = { title: "Mañana se cobra un recibo", body: "Luz ~62 € (Común)", tag: "dom", badge: 2, url: "./#mimes" };
let visto;
const push = enviarAviso(VAPID, async (url, init) => { visto = { url, ...init }; return new Response(null, { status: 201 }); });
await push(sub, payload);
assert.equal(visto.url, sub.endpoint);
assert.equal(visto.headers.ttl, "86400");
assert.equal(visto.headers.urgency, "high");
assert.equal(visto.headers["content-encoding"], "aes128gcm");
// VAPID: JWT firmado con ES256 que se comprueba con la clave pública
const [, t, k] = /^vapid t=(\S+), k=(\S+)$/.exec(visto.headers.authorization);
assert.equal(k, VAPID.VAPID_PUBLICA);
const [h, p, s] = t.split(".");
const claims = JSON.parse(Buffer.from(p, "base64url"));
assert.equal(claims.aud, "https://web.push.apple.com");
assert.equal(claims.sub, "mailto:avisos@example.com");
assert.ok(claims.exp > Date.now() / 1000 && claims.exp - Date.now() / 1000 <= 24 * 3600, "caduca en menos de 24 h");
const pub = createPublicKey({ key: { kty: "EC", crv: "P-256", x: b64u(vp.getPublicKey().subarray(1, 33)), y: b64u(vp.getPublicKey().subarray(33, 65)) }, format: "jwk" });
assert.ok(createVerify("SHA256").update(`${h}.${p}`).verify({ key: pub, dsaEncoding: "ieee-p1363" }, Buffer.from(s, "base64url")), "firma VAPID válida");
// cifrado RFC 8291 (aes128gcm): lo descifra el «móvil»
const cuerpo = Buffer.from(visto.body);
const salt = cuerpo.subarray(0, 16), idlen = cuerpo[20], keyid = cuerpo.subarray(21, 21 + idlen), cifrado = cuerpo.subarray(21 + idlen);
const hkdf = (sal, ikm, info, n) => { const prk = createHmac("sha256", sal).update(ikm).digest(); return createHmac("sha256", prk).update(Buffer.concat([info, Buffer.from([1])])).digest().subarray(0, n); };
const secreto = ua.computeSecret(keyid);
const ikm = hkdf(Buffer.from(sub.keys.auth, "base64url"), secreto, Buffer.concat([Buffer.from("WebPush: info\0"), ua.getPublicKey(), keyid]), 32);
const cek = hkdf(salt, ikm, Buffer.from("Content-Encoding: aes128gcm\0"), 16), nonce = hkdf(salt, ikm, Buffer.from("Content-Encoding: nonce\0"), 12);
const dec = createDecipheriv("aes-128-gcm", cek, nonce); dec.setAuthTag(cifrado.subarray(-16));
const claro = Buffer.concat([dec.update(cifrado.subarray(0, -16)), dec.final()]);
let fin = claro.length; while (fin > 0 && claro[fin - 1] === 0) fin--; // relleno de ceros
assert.equal(claro[fin - 1], 2, "delimitador del último bloque");
assert.deepEqual(JSON.parse(claro.subarray(0, fin - 1)), payload, "el móvil recibe el mismo JSON");
// errores: 404/410 borran el móvil (lo hace la lógica con el statusCode); otros fallos no
for (const code of [404, 410, 500]) {
  const falla = enviarAviso(VAPID, async () => new Response("no", { status: code }));
  await assert.rejects(() => falla(sub, payload), (e) => e instanceof ErrorEnvio && e.statusCode === code);
}
const depsB = { store: almacenCloudflare(envFalso(), "avisos"), env: { FAMILIA_CODIGO: "c", VAPID_PUBLICA: VAPID.VAPID_PUBLICA }, ahora: () => new Date(), log: () => {} };
await manejarApi({ metodo: "POST", ruta: "alta", cuerpo: { id: "movil-edu-1", persona: "A", nombre: "Edu", sub }, codigo: "c" }, depsB);
depsB.push = enviarAviso(VAPID, async () => new Response("no", { status: 500 }));
assert.equal((await manejarApi({ metodo: "POST", ruta: "prueba", cuerpo: { id: "movil-edu-1" }, codigo: "c" }, depsB)).status, 502);
assert.ok(await depsB.store.get("disp/movil-edu-1"), "con un 500 el móvil se queda");
depsB.push = enviarAviso(VAPID, async () => new Response("gone", { status: 410 }));
await manejarApi({ metodo: "POST", ruta: "prueba", cuerpo: { id: "movil-edu-1" }, codigo: "c" }, depsB);
assert.equal(await depsB.store.get("disp/movil-edu-1"), null, "con un 410 se borra el móvil");
/* ================= guarda de producción ================= */
assert.equal(esProduccion(`https://${HOST_PRODUCCION_DEF}/api/datos/leer`, {}), true);
assert.equal(esProduccion("https://pr-7-finanzas-casa.eduardop-esp-ia.workers.dev/api/datos/leer", {}), false, "vista previa");
assert.equal(esProduccion("https://finanzas-casa.eduardop-esp-ia.workers.dev.otro.com/", {}), false);
assert.equal(esProduccion("http://127.0.0.1:8787/api/datos/leer", {}), false, "en local hay que poner HOST_PRODUCCION");
assert.equal(esProduccion("http://127.0.0.1:8787/", { HOST_PRODUCCION: "127.0.0.1" }), true);
assert.equal(esProduccion("https://FINANZAS.example.com/", { HOST_PRODUCCION: " finanzas.example.com " }), true, "dominio propio");
console.log("OK almacén y avisos de Cloudflare");
