# Publicar la app con GitHub y Netlify (con avisos)

La app (diseño sencillo, el único desde el 29 nov 2026) ya no se sube con un zip. El código vive en un repositorio
privado de GitHub y Netlify lo publica solo cada vez que llega un cambio. Así funcionan las
funciones del servidor de avisos, que con el zip arrastrado no se publican.

La versión original se quitó el 29 nov 2026 (código, carpetas y guía). Su sitio de Netlify (ssf-familia.netlify.app) y su artifact son cosa aparte: se borran a mano si se quiere.

## Una sola vez (desde el ordenador)

### 1. Subir el repositorio a GitHub
1. En github.com → **New repository** → nombre, por ejemplo, `finanzas-casa` → **Private** → sin README → Create.
2. En el ordenador, dentro de la carpeta del proyecto (la que tiene este archivo):
   ```
   git remote add origin https://github.com/TU_USUARIO/finanzas-casa.git
   git push -u origin main
   ```
   Si pide contraseña, usa un token de GitHub o GitHub Desktop (Add existing repository → Publish).

`data/real.json` (vuestros datos) no se sube: está en `.gitignore`.

### 2. Conectar el sitio de Netlify que ya tenéis
Importante: **el mismo sitio**, no uno nuevo. Los datos de cada móvil están guardados para esa
dirección; si cambia la dirección, la app sale vacía (habría que abrir el archivo de iCloud otra vez)
y hay que volver a añadir el icono.

1. Netlify → el sitio del diseño sencillo → **Site configuration › Build & deploy › Continuous deployment** → **Link repository** → GitHub → elegir `finanzas-casa`.
2. Netlify lee `netlify.toml` y rellena lo demás (build `node build.js netlify`, carpeta `netlify`, funciones `funciones`). No hay que tocar nada.

### 3. Poner las claves de los avisos
Netlify → el sitio → **Site configuration › Environment variables** → añadir las cuatro del archivo
`secretos-avisos.txt` (te lo pasa Claude aparte; no se sube a GitHub):

| Variable | Qué es |
|---|---|
| `FAMILIA_CODIGO` | El código que escribiréis una vez en cada móvil |
| `VAPID_PUBLICA` | Clave pública de los avisos |
| `VAPID_PRIVADA` | Clave privada (secreta) |
| `VAPID_CONTACTO` | `mailto:` y tu correo |

Después: **Deploys → Trigger deploy → Deploy site** para que las funciones las lean.

### 4. Activar los avisos en cada móvil
1. Abrir la app **desde el icono** de la pantalla de inicio.
2. Ajustes → **Avisos en el móvil** → quién eres → código de familia → **Activar avisos** → Permitir.
3. Llega un aviso de prueba. Repetir en el otro móvil.

## Cada vez que haya cambios: probar en la rama `pruebas`

| | |
|---|---|
| Sitio de Netlify | `sff-familia` (https://sff-familia.netlify.app) |
| Repositorio | `eduardopesp/finanzas-casa` |
| Producción | rama `main` |
| Pruebas | rama `pruebas` (https://pruebas--sff-familia.netlify.app) |

### Una sola vez: dar de alta la rama
Netlify → **Project configuration › Developer settings › Branches and deploy contexts › Configure**
→ «Let me add individual branches» → `pruebas`. Claude pide confirmación a Edu antes de hacerlo.

### En cada tanda
1. **Nunca se sube a `main` para probar.**
2. Subir `CACHE` en `netlify/sw.js` (`sff-sencillo-13` → `-14`…) para que el móvil coja la versión nueva.
3. Subir la rama `pruebas`. Claude pasa la dirección de pruebas con la lista de **todo** lo que hay
   que probar, de una vez.
4. Solo con el visto bueno de Edu se pasa a `main`, **una vez por tanda**. Antes, Claude le dice
   los créditos que quedan.
5. Si `main` sale mal: Netlify → **Deploys** → el despliegue anterior → **Publish deploy** (gratis).

### Cuidado en la rama de pruebas
- Su dirección se instala en el móvil como **otra app, vacía**. Probar con datos de ejemplo.
- Los almacenes de Blobs `datos` y `avisos` son **los mismos que en producción**. En la rama no se
  activa el guardado automático ni los avisos con la llave o el código de familia. Si hay que probar
  esa parte, antes se propone usar un almacén aparte cuando `context.deploy.context` no sea
  `"production"`.
- La función programada `avisos-hora` no se ejecuta en la rama.
- La dirección de pruebas es **pública** (se abre sin iniciar sesión). Se cambia en Netlify →
  **Project configuration › General › Visitor access**.

## Coste
Plan Free: **300 créditos al mes, del día 7 al día 6**, compartidos con el proyecto del plan de comida.
- Publicar `main`: **15 créditos**.
- Publicar otra rama: **0**.
- Volver a publicar un despliegue anterior: **0**.

Si se acaban los créditos, el sitio se pausa hasta el mes siguiente.

## Guardado automático cifrado (desde el 28 nov 2026)
No necesita nada nuevo en Netlify: usa el mismo `FAMILIA_CODIGO` de los avisos. Se publica con el resto
(función `datos` en `/api/datos/*`, almacén de Blobs `datos`). Después, en la app instalada:
Ajustes → **Guardado automático** → Empezar en el móvil con los datos al día → guardar la hoja de
recuperación → en el otro móvil, «Unirme con la llave del otro».

## Comprobar que funciona
- Netlify → **Logs › Functions**: `avisos` (peticiones de la app) y `avisos-hora` (cada hora).
- Netlify → **Blobs** → almacén `avisos`: móviles dados de alta (`disp/…`), agenda, envíos.
- Netlify → **Logs › Functions** → `datos` y **Blobs** → almacén `datos`: `llave` (solo una huella), `actual` y `hist/…` (texto cifrado).
