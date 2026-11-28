// Servidor del guardado automático cifrado (sin Netlify): node test_datos_servidor.mjs
import assert from "node:assert/strict";
import { manejarDatos, almacenDatosMemoria, MAX_HIST } from "./lib-avisos/datos.mjs";

const store = almacenDatosMemoria();
const deps = { store, env: { FAMILIA_CODIGO: "casa-2026" }, ahora: () => new Date("2026-12-01T10:00:00Z") };
const T1 = "a".repeat(43), T2 = "b".repeat(43), MALA = "c".repeat(43);
const pedir = (ruta, cuerpo, llave = T1, codigo = "casa-2026") => manejarDatos({ ruta, cuerpo, codigo, llave }, deps);
const copia = (n) => ({ iv: "aXZpdml2aXZpdml2", ct: Buffer.from("cifrado " + n).toString("base64"), por: "Edu" });

let r = await pedir("leer", {}, T1, "otro");
assert.equal(r.status, 401, "código malo");
r = await pedir("leer", {});
assert.deepEqual(r.json, { vacio: true }, "vacío al principio");
r = await pedir("historial", {});
assert.equal(r.status, 404);
r = await pedir("guardar", Object.assign({ base: null }, copia(1)));
assert.equal(r.json.version, 1, "primera copia");
assert.ok(!JSON.stringify([...store.m.values()]).includes(T1), "la llave no se guarda");
r = await pedir("guardar", Object.assign({ base: null }, copia(1)), T2);
assert.equal(r.status, 403, "otra llave no puede escribir");
r = await pedir("leer", {}, MALA);
assert.equal(r.status, 403, "otra llave no puede leer");
assert.ok(r.json.llaveVieja);
r = await pedir("guardar", Object.assign({ base: 0 }, copia(2)));
assert.equal(r.status, 409, "base vieja → conflicto");
assert.equal(r.json.actual.version, 1);
r = await pedir("guardar", Object.assign({ base: 1 }, copia(2)));
assert.equal(r.json.version, 2);
r = await pedir("leer", {});
assert.equal(r.json.version, 2);
assert.equal(Buffer.from(r.json.ct, "base64").toString(), "cifrado 2");
// muchas versiones: solo se guardan las 30 anteriores
for (let v = 2; v < 40; v++) { r = await pedir("guardar", Object.assign({ base: v }, copia(v + 1))); assert.equal(r.json.version, v + 1); }
r = await pedir("historial", {});
assert.equal(r.json.versiones.length, MAX_HIST, "30 versiones anteriores");
assert.equal(r.json.actual.version, 40);
assert.equal(r.json.versiones[0].version, 39);
assert.equal(r.json.versiones.at(-1).version, 10);
r = await pedir("version", { version: 25 });
assert.equal(Buffer.from(r.json.ct, "base64").toString(), "cifrado 25");
r = await pedir("version", { version: 3 });
assert.equal(r.status, 404, "las muy viejas se borran");
// carrera: dos escrituras con la misma base → solo una gana
const [a, b] = await Promise.all([pedir("guardar", Object.assign({ base: 40 }, copia("A"))), pedir("guardar", Object.assign({ base: 40 }, copia("B")))]);
assert.equal([a.status, b.status].sort().join(), "200,409", "solo gana una");
// cambiar la llave
r = await pedir("llave", Object.assign({ base: 40, nuevo: T2 }, copia("nueva")));
assert.equal(r.status, 409, "cambiar la llave con base vieja");
r = await pedir("llave", Object.assign({ base: 41, nuevo: T2 }, copia("nueva")));
assert.equal(r.json.version, 42);
r = await pedir("leer", {});
assert.equal(r.status, 403, "la llave vieja ya no vale");
r = await pedir("leer", {}, T2);
assert.equal(Buffer.from(r.json.ct, "base64").toString(), "cifrado nueva");
r = await pedir("historial", {}, T2);
assert.equal(r.json.versiones.length, 0, "las versiones con la llave vieja se borran");
r = await pedir("guardar", Object.assign({ base: 42 }, { iv: "x", ct: "no vale!" }), T2);
assert.equal(r.status, 400, "copia mal formada");
console.log("OK servidor de datos");
