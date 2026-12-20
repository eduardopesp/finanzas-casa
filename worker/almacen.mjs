// Almacén de la familia en Cloudflare: un Durable Object con SQLite, una sola instancia ("familia").
// Hace de Netlify Blobs: guarda texto por clave y permite escrituras condicionadas (ver lib-avisos/almacen-sql.mjs).
// Dentro hay dos almacenes separados, como en Netlify: "avisos" y "datos".
import { DurableObject } from "cloudflare:workers";
import { crearAlmacenSql } from "../lib-avisos/almacen-sql.mjs";

export class AlmacenFamilia extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.alm = crearAlmacenSql(ctx.storage.sql);
  }
  get(a, k) { return this.alm.get(a, k); }
  set(a, k, v) { return this.alm.set(a, k, v); }
  del(a, k) { return this.alm.del(a, k); }
  list(a, prefijo) { return this.alm.list(a, prefijo); }
  getEtag(a, k) { return this.alm.getEtag(a, k); }
  setSi(a, k, v, cond) { return this.alm.setSi(a, k, v, cond); }
}
