# Sistema Financiero Familiar — notas del proyecto

App web de finanzas familiares de Edu y María. Está escrita en JavaScript sin frameworks y se compila en un único `index.html`. La interfaz está en español, con tema oscuro y claro, y pensada primero para el móvil (en ordenador tiene su propia maquetación a partir de 980 px).

## Dónde vive

**Dos versiones conviven mientras Edu prueba la sencilla.** Mismo código (`src/`), mismos datos y mismo formato de archivo; cambia el build.

| Qué | Nombre del artifact | Slug | Build | Netlify |
|---|---|---|---|---|
| **App original** (la de siempre) | «Sistema Financiero Familiar» | `1a4a4bd9-49b6-49bd-a145-e1ade7fa30ad` | `node build.js` → `dist/` | `node build.js netlify` → `netlify/` (ssf-familia.netlify.app, caché `sff-v4-25`) |
| **App diseño sencillo (producción)** | «Sistema Financiero Familiar · diseño sencillo» | `7eb5a9e6-208d-49f4-97d0-2ceb7e155d9d` | `node build.js nuevo` → `dist-nuevo/` | **GitHub → Netlify automático** (`netlify.toml` de la raíz: `node build.js netlify nuevo` → `netlify-nuevo/`, funciones en `funciones/`; caché `sff-sencillo-4`, icono «Finanzas+»). Ver `PUBLICAR.md`. |
| Propuesta visual (lienzo, no es la app) | «Propuesta de rediseño simplificado · Sistema Financiero Familiar» | `38e0d612-836a-4830-8cc0-62135b4dc090` | — | — |
| Manual de usuario (documento, versión original) | «Manual de usuario · Sistema Financiero Familiar» | `2fb2783f-d144-4e10-9486-dbe930a033ff` | — | — |

Guía del asistente: `docs/` para la original y `docs-nuevo/` para la sencilla (el build elige). Si se cambia una pantalla, hay que actualizar la guía de esa versión.
Publicar: cada artifact con su `index.html` (`dist/` o `dist-nuevo/`), con `list_files`/`get_artifact` para la versión. Los dos tienen la capacidad `downloads`.

- **Artifact privado (con los datos reales):** slug `1a4a4bd9-49b6-49bd-a145-e1ade7fa30ad`, título «Sistema Financiero Familiar».
- **Netlify (PWA, sin datos reales):** ssf-familia.netlify.app. Se sube a mano con el zip de la carpeta `netlify/`.
- **Los datos de verdad** están en un archivo `.json` en el iCloud de Edu (por ejemplo `Edu-y-Maria.json`). La app lo abre y lo descarga con el mismo nombre. La sincronización depende de ese archivo, y es así a propósito.

## Estructura

| Archivo | Qué es |
|---|---|
| `src/engine.js` | Motor de reglas (`window.SFFEngine`): fases, aportaciones, dinero personal, excedentes. **No se toca nunca.** |
| `src/core.js` | Lógica (`window.SFFCore`): normalizar o serializar el JSON, proyecciones, lo esperado al registrar, lo que sobra, plan frente a real, metas, protección de metas frente a la bolsa, horquilla de inversión (simulación de Monte Carlo), avisos… |
| `src/app.js` | Interfaz (`window.SFFApp`): vistas (Resumen, Este mes, Registrar, Extraordinarios, Metas, Niños, Patrimonio, Ahorro, Configuración, Datos, Cierre), hojas, gráficas en SVG, filtros, cierre de mes, deshacer. |
| `src/styles.css` | Estilos. Los ajustes de ordenador van en `@media (min-width: 980px)`. |
| `build.js` | `node build.js` crea `dist/index.html` (con `data/real.json`). `node build.js netlify` crea `netlify/index.html` (con `datos-iniciales` = null). |
| `data/real.json` | Copia de los datos reales que se incrusta en el artifact. |
| `data/ejemplo.json` | Ejemplo de Marta y Sergio (lo genera `gen_ejemplo.js`). |
| `data/ejemplos.json` | Las 6 familias de ejemplo (lo genera `gen_ejemplos.js`, que incluye `ejemplo.json`). |
| `docs/*.md` | Guía de la app para el asistente (índice, conceptos, mes, pantallas, recetas, preguntas, JSON). `build.js` la incrusta como `guia-app` (JSON con un elemento por archivo). **Si cambia la app, hay que actualizar la guía.** |
| `netlify/` | `sw.js` (con la constante `CACHE`, ahora `sff-v4-23`), manifest, iconos y `netlify.toml`. |
| `test_asistente.js` | Prueba del asistente simulando la API de Gemini (`node test_asistente.js` usa netlify/, `node test_asistente.js dist` usa los datos reales). |
| `test_*.js` | Pruebas con Playwright y Chrome (`test_ninos_trf.js, test_ordenes_comun.js`: niños, transferencias, ahorro, filtros y nombre del archivo). |

## Reglas que hay que respetar

1. **`engine.js` no se modifica.** Las reglas nuevas van en `core.js` y se apoyan en el motor.
2. **El formato del JSON es `{formato:"sff-datos", version:3, …}`.** Los campos nuevos son siempre opcionales, y un archivo nuevo tiene que poder abrirse con la versión antigua de la app. `normalizar` conserva los campos desconocidos.
3. **Nunca se inventan datos en el JSON real.** Los datos reales solo van en el artifact; el build de Netlify no lleva datos.
4. **Los cambios para ordenador no pueden alterar cómo se ve el móvil.**
5. **Las respuestas y textos, siempre en español,** con lenguaje llano y sin anglicismos.

## Cómo se trabaja

1. Cambiar `src/*` (y, si hace falta, `gen_ejemplos.js` y luego `node gen_ejemplos.js q` para regenerar los ejemplos).
2. `node build.js && node build.js netlify`.
3. Probar: `node test_asistente.js`, `node test_metas.js`, `node test_browser.js`, `node test_proteccion.js`, `node test_cierre.js`, `node test_cierre2.js`, `node test_registro.js`, `node test_ingreso_registro.js`, `node test_extra_registro.js`, `node test_filtro_mes.js`, `node test_ninos_trf.js` y `node test_core.js`.
   - Usan Playwright en `/opt/npm-tools/node_modules/playwright`, Chrome en `/usr/bin/google-chrome` y las fuentes de `/home/claude/fonts/node_modules/@fontsource`, con la ruta de trabajo `/home/claude/sff`. Si el entorno es otro, hay que ajustar esas rutas o instalar lo necesario.
   - Algunas pruebas fijan la fecha (`page.clock.setFixedTime`) en noviembre o diciembre de 2026.
4. Revisar con capturas a 390 px (móvil) y a 1440 px (ordenador).
5. **Publicar en el artifact:** `list_files` del slug para obtener la versión, y después `publish_files` con `dist/index.html` como `index.html` y esa versión como `base_version`.
6. **Diseño sencillo:** subir `CACHE` en `netlify-nuevo/sw.js` y hacer commit; Edu hace `git push` y Netlify publica solo. **Zip de Netlify (solo la original):** subir `CACHE` en `netlify/sw.js` (`sff-v4-20` → `sff-v4-23`…), comprobar que `netlify/index.html` lleva `"datos-iniciales">null`, crear el zip con el contenido de `netlify/` (sin la carpeta) y enviarlo.

## Conceptos clave (para no perderse)

- **Ciclo del mes:** la nómina del mes M llega a finales de M−1; el día 3 salen las órdenes permanentes; el día 4 se reparte en Revolut; el día 5 se registran los saldos (`mesBaseDeFecha`: del día 3 en adelante cuenta como ese mes).
- **Cuentas:** Santander Común, Santander de cada uno, Revolut Personal (fondos personales), Revolut Común (emergencia), Trade Republic Objetivos y Trade Republic Inversión (fondo VWCE, FTSE All-World).
- **Fases del motor:** 1 (fondos personales), 2 (emergencia) y 3 (objetivos e inversión). El Anexo I tiene versiones con fecha.
- **Lo esperado al registrar** = saldo anterior + nómina − órdenes − recibos − dinero personal + ajustes (nómina real, pagas, ingresos, extras, excedente, gastos). Tiene desglose («Cómo se calcula»). Usa las órdenes del plan, no las que el usuario tiene apuntadas (cambio pendiente).
- **Plan frente a real:** sin contar la bolsa (Inversión cuenta por lo aportado). Pagar una meta y los ingresos «como nómina» van dentro del plan.
- **Metas:** salen primero de Objetivos y después de Inversión si la meta lo permite. Se puede **proteger** una meta de la bolsa: en una ventana de 1, 3 o 5 años, lo que va a Inversión (órdenes y pagas) pasa a Objetivos y, si no basta, se vende en los últimos 12 a 18 meses. La decisión se guarda en `meta.proteccion` y cada medición guarda `estado.proteccion`.
- **Cierre de mes** (ruta `cierre`): saldos → mover dinero → órdenes → metas y gastos → cerrar. Se guarda en `estado.cierre`. Los meses pasados sin cerrar solo tienen «saldos» y «cerrar».
- **Deshacer:** los 15 últimos cambios se guardan en localStorage (`sff4.deshacer.*`). Hay un aviso con «Deshacer» y una lista en Datos y copias.
- **Avisos de importes raros al registrar:** saltan con más de 300 € y del 15 % (en Inversión, 8 %), y detectan errores al teclear. Ofrecen «Apuntar gasto» o «Apuntar ingreso».

## Hecho el 25 nov 2026

- **Nombre del archivo** al descargar: `Nombre_AAAA-MM-DD_HH-MM-SS.json` (sin «:»). Al abrir uno, se quita la fecha y el «(n)» del iPhone para recordar el nombre base (`nombreBase`, `nombreDescarga` en app.js).
- **Filtros de domiciliaciones** (Configuración): buscador, cada cuánto, importe (menos de 20, 20–100, más de 100), cuenta, tipo, estado y orden (día, importe, nombre); total filtrado (recibos, media al mes, al año). También filtran la gráfica de 12 meses. Se guardan en `S.ui.f.dom` (navegador, no en el JSON).
- **Transferencias entre cuentas**: colección opcional `transferencias` [{id, fecha, origen, destino, importe, concepto, guardadoEn}]. Cuentas: `comun|personalA|personalB` (Santander), las de `FONDOS`, y `nino:<id>` (solo destino). Clasificación automática (`tipoTransferencia`): ahorro (día a día → fondo), desvio (fondo → día a día), recolocar (fondo → fondo), entreCuentas, ninos. Entran en `esperadoEn` (líneas del desglose y fondos; Inversión ajusta lo aportado), `inicioProyeccion`, `sobranteEntre` (no cuentan como gasto ni ahorro del día a día), `planVsReal` (cascada: `ahorroExtra` y `desvios`) y `serieAhorro`. Pestaña «Transferencias» en Extraordinarios, opción en «Añadir extraordinario», bloque en «Mover dinero» del cierre y botón «Apuntar transferencia» en los avisos de importes raros.
- **Cuentas de los niños**: colección opcional `ninos` [{id, nombre, titular A|B, entidad, inicio AAAA-MM, horizonte años, perfil global|mixto|conservador|personal (+rentabilidad, volatilidad), aportaciones [{desde, importe}], extras [{id, fecha, importe, concepto}], guardadoEn}]. Lo que vale cada una se guarda en la medición: `estado.ninos = {id: valor}`. La aportación mensual sale de la Común el día de las órdenes y forma parte del gasto familiar: en el desglose de lo esperado de la Común sale aparte, sin cambiar el total; en lo que sobra, el disponible de la Común se reduce en lo de los niños. Aviso `ninosGasto` si lo de los niños sube y el gasto familiar del Anexo no (botón «Ya está incluido» → `ajustes.ninosEnGasto`). Aportaciones extra «de fuera» van en `extras`; «de vuestras cuentas», como transferencia a `nino:<id>`. Horquilla Monte Carlo por niño (`horquillaNino`). No cuentan en patrimonio ni en plan frente a real; en Ahorro, sí como ahorro. Pantalla «Niños» (menú Más) y tarjeta en el Resumen.
- **Evolución se divide** en **Patrimonio** (gráfica, horquilla de la bolsa, tabla; arriba, «de lo que ha entrado este año, X € (Y %) han ido a patrimonio») y **Ahorro** (tarjeta «Ingresos y ahorro», real frente al plan, lo que sobra y aportaciones). La ruta `evolucion` sigue funcionando y lleva a Patrimonio. «Ingresos y ahorro»: `serieAhorro` y `sumaAhorro` en core.js; mes a mes o por años; familia o cada uno; ahorrado = fondos (aportaciones del plan, pagas a fondos, excedente movido, ingresos extra a fondos, transferencias de ahorro) + niños; gastado = ingresos − ahorrado; extraordinarios desde fondos y lo sacado de los ahorros por debajo de cero. La tarjeta «Capacidad de ahorro» del Resumen enseña también el % real de los últimos 12 meses.
- Prueba nueva: `test_ninos_trf.js` (incluye que la versión anterior de core.js abre y conserva lo nuevo; necesita esa versión en `/home/claude/viejo/src/`).
- **Órdenes por la Común** (`ajustes.ordenesDesdeComun: true`, opción en Configuración «Camino del dinero»). Decidido con Edu: día 2, cada uno pasa a la Santander Común todo (gasto familiar + su parte de los fondos, también el fondo personal); día 3, la Común manda **una** transferencia a Revolut y **una** a Trade Republic; día 4, reparto dentro de cada una. Las pagas extra siguen saliendo directamente de quien las cobra. Las órdenes de la Común se guardan con `miembro: "C"` y destinos `revolut` / `tradeRepublic`; las de cada uno, `comun` (y `otroMiembro`). En `core.js`: `mapaComun`, `repartoInterno`, `destinosDe`, `convertirOrdenesGuardadas`; `compararOrdenes` y `cambiosFuturos` usan el mapa del modo; `ordenesDe` (y todo el cálculo) sigue igual: solo cambia el camino. Lo esperado del día 5 es idéntico (en la Común entra y sale lo de los fondos, con líneas informativas). Al cambiar de modo, las órdenes guardadas se pasan sumando y las que sobran llevan lápida; al volver a directas hay que apuntarlas otra vez. La versión antigua abre el archivo (avisa de «órdenes por cambiar») y si guarda, la nueva recupera las de la Común por su destino. Prueba: `test_ordenes_comun.js`. **Aviso de archivo más nuevo** (artifact): si el archivo que va dentro (`datos-iniciales`) tiene `guardadoEn` más nuevo que la copia del navegador, sale un aviso con «Juntar» (fusiona y sus ajustes mandan) o «Ahora no» (`sff4.inicialVisto`). Así, al publicar datos nuevos en el artifact, se ven sin perder lo local. En Netlify no sale (va sin datos). Ejemplos regenerados con niños y transferencias (`gen_ejemplo.js`, `gen_ejemplos.js`).

## Repositorio y avisos en el móvil (hecho el 27 nov 2026)

- **Repositorio git** (rama `main`) para subirlo a GitHub privado y conectarlo al sitio de Netlify del diseño sencillo (el mismo sitio, para no perder los datos de los móviles). Pasos en `PUBLICAR.md`. `data/real.json`, `dist*/`, `netlify*/index.html`, `node_modules/` y los secretos van en `.gitignore`. La versión original sigue siendo una copia que se sube con el zip de `netlify/`.
- **Solo en el diseño sencillo** y solo en la app instalada (no en el artifact). Decidido con Edu: avisos de cambios **al guardar la copia** (descargar o copiar), no con cada cambio; sin botón «Hecho» del día 4 (se da por hecho); los cambios del Anexo también avisan; el resto como se propuso (horas por persona, importes ocultables, recordatorio una vez, confirmación inversa).
- **Servidor**: `funciones/avisos.mjs` (`/api/avisos/*`: clave, alta, prefs, baja, prueba, agenda, envio, estado, confirmar) y `funciones/avisos-hora.mjs` (cada hora). La lógica está en `lib-avisos/logica.mjs` (se prueba sin Netlify: `node test_avisos_servidor.mjs`); `lib-avisos/netlify.mjs` la conecta con Netlify Blobs (almacén `avisos`) y `web-push`. Variables de entorno: `FAMILIA_CODIGO`, `VAPID_PUBLICA`, `VAPID_PRIVADA`, `VAPID_CONTACTO`. Autenticación: cabecera `x-familia` con el código de familia.
- **Almacén**: `disp/<id>` (móvil: persona A/B, suscripción, preferencias), `agenda` (recibos de los próximos ~62 días con y sin importe, pasos de los días 2/3/4 con detalle), `registrados` (meses con foto, unión de los dos), `envio/<id>` (resumen de los cambios de una copia, `visto` por persona, `recordado`), `hecho/<día>/<móvil>/<tipo>` (no repetir). Nunca el JSON de datos.
- **Avisos programados** (hora de Madrid, cada persona elige): pasos del mes, cada día por separado (`paso2`, `paso3`, `paso4`; el antiguo `pasos` vale para los tres; con «ocultar importes» se usa `detalleSin`) (`horaManana`, 9:00), foto de saldos días 5, 7 y 10 si el mes no está en `registrados`, recordatorio de cambios sin cargar (una vez por envío, a la mañana siguiente), recibos de mañana (`horaTarde`, 20:00).
- **App** (`app.js`, bloque «AVISOS EN EL MÓVIL», prefijo `av`): Ajustes › «Avisos en el móvil» (`cardAvisos`); configuración en `sff4.av` (id, persona, código, prefs), cola de envíos sin mandar `sff4.av.cola`, último estado `sff4.av.estado`, firma de la agenda `sff4.av.agenda`. Nada va al JSON.
  - **Qué ha cambiado** (`avDiferencias`): datos de ahora frente a la copia del último archivo abierto o guardado (`K.snap`), por colección e id (`nuevo`, `cambio`, `borrado` por lápida) y los ajustes clave a clave (con hash; solo el primero lleva texto). Así lo que llega al juntar el archivo del otro no cuenta como cambio propio. Se calcula en `marcarCopiado` antes de `recordarArchivo`.
  - **Pendiente de actualizar** (`avComprobar`): un envío del otro está cargado si cada cambio está en los datos (mismo id con `guardadoEn` igual o más nuevo, la lápida, o el mismo hash de ajustes). Se confirma solo al servidor; tarjeta en Hoy (`avHoyHTML`) con «Abrir el archivo de iCloud» y «Ya los tengo»; número en el icono (`setAppBadge`). Si faltan cambios, `descargar`/`copiar` frenan con «Te faltan cambios» (`avFrenar`, «Guardar igualmente» en dos pasos).
  - Tras cada `persistir` se sube la agenda (con 3 s de espera, solo si cambia o cada 12 h).
- **Ajustes › Avisos en el móvil**: cada interruptor lleva debajo su aviso de ejemplo con los datos de ahora (`avEjemplos`, mismos textos que `logica.mjs`: si se cambia uno, cambiar el otro). En el artifact es una vista previa (preferencias de prueba en `sff4.av.demo`) con «Cómo se ve en Hoy cuando te faltan cambios».
- `netlify-nuevo/sw.js`: eventos `push` (enseña siempre la notificación, pone la insignia y avisa a la app abierta) y `notificationclick`; `/api/` nunca va a la caché.
- Pruebas: `node test_avisos_servidor.mjs` y `node test_avisos_app.js` (dos móviles simulados contra un servidor local con la misma lógica; push simulado).

## Asistente de IA (hecho el 25 nov 2026)

- Ruta `asistente` (menú Ajustes en ordenador; botón de chat arriba en el móvil). Código en `app.js` (bloque «asistente»), estilos `.ia-*`.
- Llama directamente desde el navegador a la API de Gemini (`generativelanguage.googleapis.com/v1beta`, `streamGenerateContent?alt=sse`, cabecera `x-goog-api-key`). Sin servidor. **Solo funciona en Netlify**: el artifact bloquea las llamadas a otros dominios.
- Clave, modelo y conversación en localStorage (`sff4.ia.clave`, `sff4.ia.modelo`, `sff4.ia.chat`, `sff4.ia.datos`, `sff4.ia.modelos`), nunca en el JSON ni en el código. Modelo por defecto `gemini-flash-latest`; «Guardar y probar» lista los modelos de la cuenta.
- Instrucciones del sistema: reglas + guía. Sin «Consultar mis datos», la guía entera (~16k tokens). Con datos, solo `00`, `01`, `05`, `06` + `C.resumenAsistente(d, hoy)` (core.js: situación, Anexo, ahorro real y previsto, patrimonio a 36 meses y por años hasta 20, horquilla de la bolsa, metas, niños, plan frente a real) + el JSON serializado (~14k tokens con los datos reales). El historial enviado se limita a 12 mensajes.
- `sw.js`: solo `fonts.googleapis.com` y `fonts.gstatic.com` van a la caché (antes cacheaba todo `googleapis.com`, lo que habría congelado las respuestas).
- Modelo por defecto «auto». Cadena de intentos (`iaCadena`, máx. 8): el elegido (o el más listo en auto) dos veces y luego hasta 2 de cada nivel, ordenados con `iaRanking` (Pro > Flash > Flash-Lite; «latest» primero, luego estables del más nuevo al más viejo, preview/exp al final). 429, 404, 5xx y cortes pasan al siguiente (tras un 429 no se repite el mismo); 400/401/403 de clave cortan. Debajo de cada respuesta, el modelo que contestó. Las respuestas con error y su pregunta no van al historial; la última lleva «Reintentar».
- El asistente no está en el menú «Más» (en el móvil se abre con el botón de arriba); en ordenador sigue en el menú lateral porque allí no hay botón arriba.
- Pendiente de valorar: llamadas a funciones (que el modelo pida cálculos concretos a core.js) si el resumen no basta.

## Hecho el 25 nov 2026 (noche)

- Registrar: en el móvil salían duplicadas «Últimas mediciones» y el repaso del periodo (la columna lateral de ordenador también se veía en el móvil). Ahora: formulario y debajo (a la derecha desde 1200 px) «Apuntado en el periodo» y «Últimas mediciones» (5). «Repasar lo apuntado» solo queda en el cierre de mes.
- Este mes: en el modo «Todo por la Común» ya no sale «Al final, lo que llega a cada sitio».

## Hecho el 27 nov 2026

- **Bloqueo con Face ID (solo diseño sencillo):** Ajustes › «Bloquear con Face ID». WebAuthn con llave de acceso del dispositivo (`authenticatorAttachment: platform`, `userVerification: required`); se guarda solo el id de la llave en `sff4.bloqueo` (no va en el JSON). Cortina `#bloqueo` antes de pintar nada; se vuelve a bloquear al volver tras más de 1 minuto oculta (`BLOQ_MIN`). Si Face ID falla, iOS pide el código del iPhone (la app no lo ve). Quitarlo pide verificar. Necesita contexto seguro y no funciona dentro del artifact (marco). Es una cortina: los datos no se cifran. Prueba: `node test_nuevo_bloqueo.js` (autenticador simulado de Chrome).

- **Icono nuevo:** cinco barras que suben, una por hucha (colchones violeta, emergencia teja, metas azul, inversión oro). Original con fondo casi negro; sencillo con fondo verde oscuro para distinguirlas en la pantalla de inicio. Fuente: `iconos/icono.js` (genera los PNG de 1024 px; luego 180, 192 y 512 en `netlify/` y `netlify-nuevo/`). iOS guarda el icono al añadir el acceso: hay que borrarlo y volver a añadirlo.

- **Ejemplos por la Común:** las seis familias usan «Todo por la Común» (`ajustes.ordenesDesdeComun: true`); sus órdenes guardadas se pasan con `convertirOrdenesGuardadas` (`porComun` en `gen_ejemplos.js`, y en `gen_ejemplo.js`). Mismos totales; Marta sigue con su desajuste a propósito.
- **Diseño sencillo:** el botón «Copia» de arriba solo sale como «Copia pendiente» (cuando hay cambios); para descargar sin cambios, Ajustes › Copias y dispositivos. La original no cambia.
- **Guía del asistente para el diseño sencillo** en `docs-nuevo/`.

## Diseño sencillo (prueba, 26-27 nov 2026)

- Mismo código: `window.SFF_DISENO = "nuevo"` (lo pone `node build.js nuevo` → `dist-nuevo/index.html`; `node build.js netlify nuevo` → `netlify-nuevo/`). Sin el flag, la app es la de siempre.
- Artifact aparte con datos reales: slug `7eb5a9e6-208d-49f4-97d0-2ceb7e155d9d` («Sistema Financiero Familiar · diseño sencillo»), con la capacidad `downloads`. Propuesta visual (lienzo): `38e0d612-836a-4830-8cc0-62135b4dc090`.
- Navegación: Hoy (`hoy`), Mi mes (`mimes`), Apuntar (hoja «¿Qué ha pasado?»), Ahorros (`ahorros`: Huchas, Metas, Niños, Evolución, Movimientos) y Ajustes (`ajustes`, rueda arriba). Las rutas antiguas siguen y se agrupan en la pestaña que toca (`GRUPO_NAV`).
- Vista sencilla o completa (`S.ui.vista`, por navegador). Bienvenida de 5 pantallas (`sff4.bienvenida`). «¿Qué es esto?» (`QUE`). Cambiar una regla, guiado (`nv-regla`).
- Foto de saldos (= Registrar): siempre accesible desde Hoy, Mi mes, Apuntar y el menú lateral.
- `calendarioMes()` sale de `vMes()` y lo usan «Este mes» y «Mi mes». Pruebas: `test_nuevo.js` y `test_nuevo_foto.js` (usan `dist-nuevo/`); `node test_asistente.js netlify-nuevo`.

## Ideas pendientes (no hechas)

- **Mejoras de la rutina del mes (ideas del 27 nov 2026, sin hacer; pensadas para el diseño sencillo).** Se decidió mantener **una sola foto de saldos el día 5** (no dos mediciones: el día 5 ya está todo en su sitio, «lo que sobra» se mide de día 5 a día 5 y es menos trabajo). Mejoras propuestas:
  - **Día 4 marcado a mano:** la casilla «Repartir el ahorro» de Mi mes se marca hoy sola por la fecha; cambiarla por un botón «Hecho» que deje constancia (guardado en el progreso del mes, como los pasos del cierre).
  - **Comprobación rápida el día 1, sin foto:** en Hoy, «¿Ha llegado la nómina? Sí / No, llegó distinta» (si es distinta, pedir el importe y avisar antes del día 2-3 si alguna cuenta se va a quedar en descubierto).
  - **Foto de saldos más rápida:** si el reparto del día 4 está marcado como hecho, dar por buenas Revolut y Trade Republic (salvo Inversión) con un toque («Coinciden con lo esperado») y teclear solo las cuentas de Santander e Inversión.

- **Guardado y copias (aparcado el 25 nov 2026).** Riesgo: si un móvil tiene datos antiguos y descarga, al sustituir el archivo de iCloud se pierden los cambios del otro (casi le pasó a María). Al abrir sí hay protección (avisa y ofrece juntar); al descargar, no. Leer o escribir el archivo de iCloud directamente desde la web no es posible en iPhone (Safari no admite la API de acceso a archivos). Opciones habladas, ninguna elegida: (A) Guardar abre antes el archivo de iCloud y junta; (B) aviso si los datos locales son antiguos; (C) un archivo nuevo con fecha en cada guardado; (D) pedir el archivo de iCloud al abrir la app tras X horas y no dejar descargar sin juntar; (E) sincronización en Netlify con clave (cambiaría la regla de depender solo de iCloud). Mientras tanto, Edu tiene copias en Descargas del iPhone (cada descarga crea «Edu-y-Maria (n).json»). **Hecho:** el archivo descargado lleva fecha y hora en el nombre (año, mes, día, hora, minuto y segundo, p. ej. `Edu-y-Maria_2026-11-25_17-02-33.json`, sin «:» porque iOS no los admite) para que cada copia en Descargas diga de cuándo es; al abrir uno, la app debe quitar esa marca para recordar el nombre base. También: separar «Borrar todo» y «Descartar cambios» de la ventana de copia pendiente.
- ~~Transferencias entre cuentas~~ (hecho, ver arriba). Detalle de lo decidido: Colección nueva y opcional (`transferencias`: id, fecha, origen, destino, importe, concepto, guardadoEn), siempre puntuales. Se apuntan en una pestaña nueva «Transferencias» de Extraordinarios (Gastos, Ingresos, Transferencias) y desde «Mover dinero» del cierre de mes. Clasificación automática por origen y destino, sin cambiarla a mano:
  - Fondo → día a día (p. ej., 200 € de Emergencia a Santander porque vais justos y no se devuelven): **desvío del plan**. No cuenta como sobrante ni ahorro en Santander ni salta como importe raro; resta al ahorro y el plan frente a real muestra el desvío con su motivo. En Ahorro sale por debajo de cero, en otro color que los gastos extraordinarios.
  - Día a día → fondo (p. ej., 100 € que sobran a Emergencia): **ahorro extra**. Suma a «ahorrado» y no cuenta como gasto del día a día.
  - Fondo → fondo: neutro para el patrimonio; si toca Inversión, ajusta lo aportado.
  - Entre cuentas de Santander: neutro para la familia; corrige lo que sobra de cada cuenta.
  - Hacia la cuenta de un niño: aportación extra a esa cuenta.
  - Para un gasto concreto (avería) se sigue usando gasto extraordinario.
  - Lo esperado al registrar, lo que sobra, el plan frente a real y la pantalla de Ahorro deben tenerlas en cuenta.
- ~~Filtros en domiciliaciones~~ (hecho, ver arriba). Detalle de lo decidido: Para qué: ver cuándo caen los recibos no mensuales, cuáles son los más caros y desde qué cuenta se pagan (hay unas 12). Encima de «Todas las domiciliaciones», fila de filtros que en el móvil se pliega bajo «Filtrar»:
  - Periodicidad (todas, mensual, bimestral, trimestral, semestral, anual); importe con atajos (menos de 20 €, 20–100 €, más de 100 €); cuenta (Común, Edu, María); tipo (fijo o aproximado); estado (activas, terminadas, empiezan más adelante); buscador por nombre.
  - Ordenar por día, importe (de mayor a menor) o nombre.
  - Total de lo filtrado: número de recibos, media al mes y total al año.
  - Cada recibo no mensual muestra en qué meses cae (p. ej., «Anual · marzo», «Trimestral · ene, abr, jul, oct»).
  - Los filtros se aplican también a la gráfica de 12 meses. Se recuerdan en el navegador (no van al JSON).

- Que lo esperado al registrar use las transferencias reales apuntadas en «Transferencias periódicas del día 3».
- Opción de que el excedente de una cuenta personal vaya a su Revolut Personal.
- Inflación en las metas, revisión anual del Anexo, ayuda «¿Qué es esto?» en cada concepto y un Resumen más corto.
- **Nombres de bancos configurables en el Anexo (idea pendiente de hablar, 25 nov 2026).** Ahora los textos Santander, Revolut y Trade Republic son fijos en la app. Poder ponerlos como cada familia quiera (en el Anexo I).
- **Cosas por hacer por Edu (no son código).** Publicar el zip de Netlify `sff-v4-20`; cambiar las órdenes en Santander (día 2 a la Común: Edu 1.813 €, María 1.280 €; día 3 desde la Común: 1.134 € a Revolut y 311 € a Trade Republic; borrar las 8 antiguas); crear en sus datos reales las cuentas de Pablo y Álvaro en Trade Republic (la app no las ha creado). El artifact lleva su JSON de datos reales (hay que pulsar «Juntar» en el aviso).
- **Guardado/descarga seguro**: ver arriba, sigue aparcado.
- **Tema para hablar:** ejemplos con las transferencias por la Común y nombres de banco libres (ver arriba). Aviso a vigilar: el orden en que Santander ejecuta las órdenes del mismo día (por eso van separadas: día 2 a la Común, día 3 de la Común a los fondos).
