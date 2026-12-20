# Publicar la app en Cloudflare (además de Netlify)

La app se puede publicar en **Cloudflare** con las mismas funciones que en Netlify: la página, los avisos
en el móvil y el guardado automático cifrado. Netlify sigue funcionando igual; son dos publicaciones
independientes, cada una con su dirección y sus datos.

> **Importante:** la dirección de Cloudflare es **otra app, vacía** para el móvil (igual que la rama de
> pruebas). Los datos y los avisos de Netlify no se pasan solos: hay que moverlos una vez, como se
> explica al final.

## Qué hay que crear

Nada más que lo que ya tienes:

- La **cuenta de Cloudflare** (ya existe). Con el plan gratuito basta.
- El **token** de Cloudflare ya está guardado en GitHub con el nombre `CLOUDFLARE_API_TOKEN`
  (lo usa la publicación automática).
- La base de datos del guardado **se crea sola** la primera vez que se publica. No hay que preparar nada.

La dirección será `https://finanzas-casa.eduardop-esp-ia.workers.dev`.

## Cómo se publica

### Automático (lo normal)
Cada vez que algo llega a la rama `main`, GitHub lo publica en Cloudflare (pestaña **Actions › Cloudflare**
del repositorio). No hay que hacer nada más.

En cada **PR** se sube además una **versión de prueba** con su propia dirección
(`https://pr-<número>-finanzas-casa.eduardop-esp-ia.workers.dev`), sin tocar la real. En esa dirección
se ve la página, pero **los avisos y el guardado automático están apagados** (responden «Vista previa…»)
para no escribir por error en vuestros datos de verdad.

> La versión de prueba de un PR **solo funciona después de la primera publicación real** (la de `main`),
> porque es entonces cuando Cloudflare crea el almacén. Si se mira un PR antes, la subida de prueba falla:
> es normal.

### A mano (la primera vez, o si hace falta)
Desde el ordenador, en la carpeta del proyecto (hace falta Node 22):

```bash
npm ci
node build.js netlify
npx wrangler@4 login
npx wrangler@4 deploy
```

La primera vez, Cloudflare pide elegir el nombre de la dirección `…workers.dev` de la cuenta. Hay que
poner el que ya figura en este archivo (`eduardop-esp-ia`); si fuese otro, hay que cambiar también la
variable `HOST_PRODUCCION` (ver «Si cambia la dirección»).

## Secretos: las cuatro claves de los avisos

Son **las mismas cuatro que usas en Netlify** (están en `secretos-avisos.txt`). Se ponen **una sola vez**,
después de la primera publicación, y se quedan guardadas aunque se publique de nuevo:

```bash
npx wrangler@4 secret put FAMILIA_CODIGO
npx wrangler@4 secret put VAPID_PUBLICA
npx wrangler@4 secret put VAPID_PRIVADA
npx wrangler@4 secret put VAPID_CONTACTO
```

Cada comando pregunta el valor y lo escribes (no se ve al teclear). También se pueden poner en el panel de
Cloudflare: **Workers y Pages › finanzas-casa › Configuración › Variables y secretos**.

| Variable | Qué es |
|---|---|
| `FAMILIA_CODIGO` | El código que escribís una vez en cada móvil |
| `VAPID_PUBLICA` | Clave pública de los avisos |
| `VAPID_PRIVADA` | Clave privada (secreta) |
| `VAPID_CONTACTO` | `mailto:` y tu correo |

Mientras falten, los avisos y el guardado responden «faltan las variables».

## Qué hace Edu en cada móvil

Hacedlo con calma, **primero en un móvil** y luego en el otro. No borréis nada de la app antigua hasta
que la nueva esté lista.

### En el primer móvil (el que tenga los datos más al día)
1. **Exportar** en la app antigua (la de Netlify): *Ajustes › Datos › Descargar .json*. Guarda el archivo
   en **Archivos**. Antes, si aparece «Guardar cambios», púlsalo.
2. Abre la **dirección nueva** (la de Cloudflare) en Safari.
3. Toca **Compartir › Añadir a pantalla de inicio**. A partir de ahora, abre siempre la app desde ese icono.
4. En la app nueva: *Ajustes › Datos › Cargar una copia › Abrir archivo*, elige el `.json` y pulsa
   **Sustituir mis datos**.
5. *Ajustes › Guardado automático*: escribe el **código de familia** y pulsa **Empezar en este móvil**.
   Después **Enseñar la llave** y guarda la **Hoja de recuperación** en un sitio seguro. Esta llave es
   **nueva**: la hoja de la app antigua no sirve para la nueva.
6. *Ajustes › Avisos en el móvil*: elige quién eres, escribe el código de familia y pulsa
   **Activar avisos** (y **Permitir**). Te llega un aviso de prueba.

### En el segundo móvil
1. Abre la dirección nueva, **Compartir › Añadir a pantalla de inicio** y abre la app desde el icono.
2. *Ajustes › Guardado automático*: escribe el código de familia y pulsa **Unirme con la llave**.
   Apunta la cámara al QR que sale en el primer móvil (*Enseñar la llave*). No hace falta importar el
   `.json`: los datos se descargan solos.
3. *Ajustes › Avisos en el móvil*: **Activar avisos** con el código de familia.

### Cuando todo funcione en los dos
En cada móvil, en la **app antigua**: *Ajustes › Avisos en el móvil › Desactivar en este móvil*.
Si no, recibiréis cada aviso dos veces (uno de Netlify y otro de Cloudflare).

## Si cambia la dirección

La app solo deja escribir en el guardado a la dirección «de producción». Si algún día usáis otra (por
ejemplo un dominio propio), hay que decírselo al Worker: añadir en el panel de Cloudflare la variable
`HOST_PRODUCCION` con el nombre nuevo (sin `https://`), por ejemplo `finanzas.midominio.es`. Mientras no
coincida, los avisos y el guardado responderán «Vista previa…».

## Cada vez que haya cambios

Igual que en Netlify: subir `CACHE` en `netlify/sw.js` (`sff-sencillo-14` → `-15`…) para que el móvil
coja la versión nueva. Netlify y Cloudflare usan el mismo `sw.js`, así que el cambio vale para los dos.

## Coste

El plan gratuito de Cloudflare basta de sobra para dos móviles: el almacén usa unos pocos kilobytes y la
tarea de cada hora hace muy pocas operaciones.

## Para quien toque el código

- `wrangler.jsonc`: configuración (carpeta `netlify/` como página, `/api/*` pasa por el Worker, cron cada hora).
- `worker/index.mjs`: rutas `/api/avisos/*`, `/api/datos/*` y la tarea de cada hora; usa la misma lógica que
  las funciones de Netlify (`lib-avisos/logica.mjs` y `lib-avisos/datos.mjs`).
- `worker/almacen.mjs` + `lib-avisos/almacen-sql.mjs`: el almacén (Durable Object con SQLite, una sola
  instancia). Las escrituras condicionadas son una sola sentencia, así que dos móviles no se pisan.
- `lib-avisos/cloudflare.mjs`: conexión con el almacén y envío de avisos con WebCrypto.
- Pruebas: `node test_datos_servidor.mjs`, `node test_avisos_servidor.mjs` y `node --no-warnings test_almacen_cloudflare.mjs`.
- Probar en local: crear `.dev.vars` (no se sube) con las cuatro variables y `HOST_PRODUCCION=127.0.0.1`,
  y `npx wrangler@4 dev`.
