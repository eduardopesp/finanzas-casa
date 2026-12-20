// Almacén clave→JSON sobre SQLite, con la misma interfaz que el de Netlify Blobs.
// Lo usa el Durable Object de Cloudflare (worker/almacen.mjs) y la prueba en Node (node:sqlite).
// No importa nada de Cloudflare para poder probarlo igual en los dos sitios.
//
// «sql» es el objeto de Cloudflare ctx.storage.sql, o algo con la misma forma:
//   sql.exec(consulta, ...valores) → { toArray() }
//
// Todo método es síncrono y cada escritura condicionada es UNA sola sentencia: en un Durable Object
// nada se puede colar entre la comprobación y la escritura, así que no se pierden versiones.
//
// Cada escritura apunta un número de versión que no se repite nunca (ni siquiera si se borra la clave
// y se vuelve a crear): ese número es el «etag» que usa la lógica del guardado cifrado.

const LIMITE_SUPERIOR = "\u{10FFFF}"; // mayor carácter posible: sirve para cortar «todo lo que empieza por…»

export function crearAlmacenSql(sql) {
  // toArray() siempre: así la sentencia se ejecuta entera, también las de escribir
  const filas = (q, ...v) => sql.exec(q, ...v).toArray();

  filas("CREATE TABLE IF NOT EXISTS kv (a TEXT NOT NULL, k TEXT NOT NULL, v TEXT NOT NULL, ver INTEGER NOT NULL, PRIMARY KEY (a, k)) WITHOUT ROWID");
  filas("CREATE TABLE IF NOT EXISTS contador (id INTEGER PRIMARY KEY CHECK (id = 1), n INTEGER NOT NULL)");
  filas("INSERT OR IGNORE INTO contador (id, n) VALUES (1, 0)");

  // siguiente número de versión (una sentencia: sube y devuelve)
  const siguiente = () => filas("UPDATE contador SET n = n + 1 WHERE id = 1 RETURNING n")[0].n;

  return {
    /** Valor guardado (JSON) o null */
    get(a, k) {
      const f = filas("SELECT v FROM kv WHERE a = ? AND k = ?", a, k);
      return f.length ? JSON.parse(f[0].v) : null;
    },
    /** Guarda sin condiciones */
    set(a, k, v) {
      filas("INSERT INTO kv (a, k, v, ver) VALUES (?, ?, ?, ?) ON CONFLICT (a, k) DO UPDATE SET v = excluded.v, ver = excluded.ver", a, k, JSON.stringify(v), siguiente());
    },
    del(a, k) {
      filas("DELETE FROM kv WHERE a = ? AND k = ?", a, k);
    },
    /** Claves que empiezan por «prefijo», ordenadas (orden de bytes, como en Netlify) */
    list(a, prefijo) {
      const p = String(prefijo || "");
      return filas("SELECT k FROM kv WHERE a = ? AND k >= ? AND k < ? ORDER BY k", a, p, p + LIMITE_SUPERIOR).map((f) => f.k);
    },
    /** { valor, etag }; si no existe, { valor: null, etag: null } */
    getEtag(a, k) {
      const f = filas("SELECT v, ver FROM kv WHERE a = ? AND k = ?", a, k);
      return f.length ? { valor: JSON.parse(f[0].v), etag: String(f[0].ver) } : { valor: null, etag: null };
    },
    /**
     * Escritura condicionada: { nuevo: true } solo si la clave no existe; { etag } solo si sigue
     * teniendo ese etag. Devuelve true si escribió y false si no se cumplía la condición.
     */
    setSi(a, k, v, cond) {
      const texto = JSON.stringify(v);
      if (cond && cond.nuevo) {
        return filas("INSERT INTO kv (a, k, v, ver) VALUES (?, ?, ?, ?) ON CONFLICT (a, k) DO NOTHING RETURNING ver", a, k, texto, siguiente()).length === 1;
      }
      if (cond && cond.etag != null) {
        const e = Number(cond.etag);
        if (!Number.isSafeInteger(e)) return false;
        return filas("UPDATE kv SET v = ?, ver = ? WHERE a = ? AND k = ? AND ver = ? RETURNING ver", texto, siguiente(), a, k, e).length === 1;
      }
      return false; // sin condición no tiene sentido setSi (en Netlify tampoco)
    },
  };
}
