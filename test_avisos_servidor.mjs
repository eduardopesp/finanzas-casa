// Prueba de la lógica del servidor de avisos (sin Netlify): node test_avisos_servidor.mjs
import assert from "node:assert/strict";
import { manejarApi, tareaHora, almacenMemoria, enMadrid } from "./lib-avisos/logica.mjs";

let reloj = new Date("2026-12-04T18:00:00Z"); // 19:00 en Madrid
const enviados = [];
const muertos = new Set();
const store = almacenMemoria();
const deps = {
  store,
  env: { FAMILIA_CODIGO: "secreto-123", VAPID_PUBLICA: "PUB" },
  ahora: () => reloj,
  push: async (sub, payload) => {
    if (muertos.has(sub.endpoint)) { const e = new Error("gone"); e.statusCode = 410; throw e; }
    enviados.push({ a: sub.endpoint, ...payload });
  },
};
const api = (ruta, cuerpo, extra) => manejarApi(Object.assign({ metodo: "POST", ruta, cuerpo, codigo: "secreto-123" }, extra), deps);
const sub = (n) => ({ endpoint: `https://web.push.apple.com/${n}`, keys: { p256dh: "x", auth: "y" } });

// código incorrecto
assert.equal((await manejarApi({ metodo: "GET", ruta: "clave", codigo: "malo" }, deps)).status, 401);
assert.equal((await manejarApi({ metodo: "GET", ruta: "clave", codigo: "secreto-123" }, deps)).json.clave, "PUB");

// altas: Edu (A) y María (B)
assert.equal((await api("alta", { id: "movil-edu-1", persona: "A", nombre: "Edu", sub: sub("edu") })).status, 200);
assert.equal((await api("alta", { id: "movil-maria-1", persona: "B", nombre: "María", sub: sub("maria"), prefs: { horaTarde: 21, sinImportes: true } })).status, 200);
assert.equal((await api("prefs", { id: "nadie-123456", prefs: {} })).status, 404);

// prueba
await api("prueba", { id: "movil-edu-1" });
assert.equal(enviados.pop().title, "Avisos activados");

// agenda subida por Edu
await api("agenda", {
  id: "movil-edu-1",
  dom: [{ fecha: "2026-12-05", texto: "Luz ~62 € (Común)", textoSin: "Luz (Común)" }, { fecha: "2026-12-05", texto: "Agua 30 € (Edu)", textoSin: "Agua (Edu)" }],
  pasos: [{ fecha: "2026-12-02", texto: "órdenes a la Común", detalle: "Edu pasa 1.813 € y María 1.280 €" }],
  registrados: ["2026-11"],
});

// Edu guarda copia con 4 cambios → a María le llega uno, sin importes
const r = await api("envio", { id: "movil-edu-1", envio: { id: "env_aaaaaa1", archivo: "2026-12-04T18:00:00Z", cambios: [
  { col: "imprevistos", id: "imp1", ge: "2026-12-04T17:00:00Z", acc: "nuevo", t: "Gasto: Mercadona 45 €", ts: "Gasto: Mercadona" },
  { col: "transferencias", id: "trf1", ge: "2026-12-04T17:01:00Z", acc: "nuevo", t: "Transferencia 200 €", ts: "Transferencia" },
  { col: "anexo", id: "anx1", ge: "2026-12-04T17:02:00Z", acc: "nuevo", t: "Reglas nuevas desde enero", ts: "Reglas nuevas desde enero" },
  { col: "metas", id: "met1", ge: "2026-12-04T17:03:00Z", acc: "borrado", t: "Meta borrada: Coche", ts: "Meta borrada: Coche" },
] } });
assert.equal(r.json.avisados, 1);
const m = enviados.pop();
assert.equal(m.a, sub("maria").endpoint);
assert.equal(m.title, "Edu ha guardado 4 cambios");
assert.ok(m.body.includes("Gasto: Mercadona · Transferencia · Reglas nuevas desde enero · y 1 cambio más"), m.body);
assert.ok(!m.body.includes("45"), "sin importes");
assert.equal(m.badge, 4);
assert.equal(enviados.length, 0, "a Edu no le llega su propio cambio");
// repetir el mismo envío no avisa otra vez
assert.equal((await api("envio", { id: "movil-edu-1", envio: { id: "env_aaaaaa1", cambios: [{ col: "x", id: "y" }] } })).json.repetido, true);

// estado de María: 1 envío pendiente; estado de Edu: sus envíos sin ver
let eM = (await manejarApi({ metodo: "GET", ruta: "estado", query: { id: "movil-maria-1" }, codigo: "secreto-123" }, deps)).json;
assert.equal(eM.pendientes.length, 1);
assert.equal(eM.pendientes[0].cambios.length, 4);
let eE = (await manejarApi({ metodo: "GET", ruta: "estado", query: { id: "movil-edu-1" }, codigo: "secreto-123" }, deps)).json;
assert.equal(eE.pendientes.length, 0);
assert.equal(eE.mios[0].visto.B, undefined);
assert.equal(eE.otroActivo, true);

// 20:00 Madrid de la víspera del día 5 (19:00 UTC): Edu recibe recibos (hora 20); María no (hora 21)
reloj = new Date("2026-12-04T19:00:00Z");
let log = await tareaHora(deps);
assert.deepEqual(log.map((x) => `${x.disp}:${x.tipo}`), ["movil-edu-1:dom"]);
assert.equal(enviados.pop().body, "Luz ~62 € (Común) · Agua 30 € (Edu)");
reloj = new Date("2026-12-04T20:00:00Z");
log = await tareaHora(deps);
assert.deepEqual(log.map((x) => `${x.disp}:${x.tipo}`), ["movil-maria-1:dom"]);
assert.equal(enviados.pop().body, "Luz (Común) · Agua (Edu)");
// repetir la misma hora no duplica
assert.equal((await tareaHora(deps)).length, 0);

// día 5 a las 9:00 Madrid (8:00 UTC): foto de saldos para los dos; a María además el recordatorio de cambios
reloj = new Date("2026-12-05T08:00:00Z");
log = await tareaHora(deps);
assert.deepEqual(log.map((x) => `${x.disp}:${x.tipo}`).sort(), ["movil-edu-1:registro", "movil-maria-1:recordar", "movil-maria-1:registro"]);
assert.ok(enviados.some((x) => x.title === "Te faltan 4 cambios de Edu"));
assert.ok(enviados.some((x) => x.title === "Hoy toca la foto de saldos"));
enviados.length = 0;
// el recordatorio no se repite al día siguiente
reloj = new Date("2026-12-06T08:00:00Z");
assert.equal((await tareaHora(deps)).length, 0);

// María registra diciembre → el día 7 no hay aviso de foto
await api("agenda", { id: "movil-maria-1", dom: [], pasos: [], registrados: ["2026-12"] });
reloj = new Date("2026-12-07T08:00:00Z");
assert.equal((await tareaHora(deps)).length, 0);
const reg = await store.get("registrados");
assert.deepEqual(reg.meses, ["2026-11", "2026-12"], "se juntan los meses de los dos");

// María confirma; Edu lo ve
await api("confirmar", { id: "movil-maria-1", envios: ["env_aaaaaa1"] });
eE = (await manejarApi({ metodo: "GET", ruta: "estado", query: { id: "movil-edu-1" }, codigo: "secreto-123" }, deps)).json;
assert.ok(eE.mios[0].visto.B);
eM = (await manejarApi({ metodo: "GET", ruta: "estado", query: { id: "movil-maria-1" }, codigo: "secreto-123" }, deps)).json;
assert.equal(eM.pendientes.length, 0);
// Edu no puede confirmar sus propios envíos
assert.equal((await api("confirmar", { id: "movil-edu-1", envios: ["env_aaaaaa1"] })).json.confirmados, 0);

// pasos del mes: día 2 a las 9 en horario de verano no aplica; en invierno 8:00 UTC = 9:00 Madrid
await api("agenda", { id: "movil-edu-1", dom: [], pasos: [{ fecha: "2027-01-02", texto: "órdenes a la Común", detalle: "Edu pasa 1.813 € y María 1.280 €", detalleSin: "Lo hace el banco." }], registrados: [] });
// María apaga el día 2
await api("prefs", { id: "movil-maria-1", prefs: { paso2: false } });
await api("prefs", { id: "movil-edu-1", prefs: { sinImportes: true } });
reloj = new Date("2027-01-02T08:00:00Z");
log = await tareaHora(deps);
assert.equal(log.filter((x) => x.tipo === "pasos").length, 1, "solo Edu: María apagó el día 2");
assert.equal(enviados.find((x) => x.tag === "pasos").title, "Hoy: órdenes a la Común");
assert.equal(enviados.find((x) => x.tag === "pasos").body, "Lo hace el banco.", "sin importes");

// horario de verano: 9:00 en Madrid son las 7:00 UTC
assert.deepEqual(enMadrid(new Date("2027-07-02T07:00:00Z")), { dia: "2027-07-02", hora: 9 });

// suscripción caducada: se borra el móvil
muertos.add(sub("maria").endpoint);
await api("prueba", { id: "movil-maria-1" });
assert.equal(await store.get("disp/movil-maria-1"), null);

// baja
await api("baja", { id: "movil-edu-1" });
assert.equal((await store.list("disp/")).length, 0);
console.log("OK servidor de avisos");
