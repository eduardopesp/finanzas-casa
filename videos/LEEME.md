# Vídeos explicativos de la app (formato fijo)

Son vídeos **para casa** (Edu y María), no comerciales y no se publican. Por eso no hace falta mirar permisos comerciales de voces, fuentes o iconos. Si algún día se publicara uno, habría que revisarlo (la voz davefx es CC0; Manrope y Newsreader son libres; el icono es el de la app).

## Cómo es el formato (no cambiarlo sin que Edu lo pida)

- **Vertical 1080×1920, 30 imágenes por segundo**, pensado para verlo en el móvil o subirlo a Instagram.
- **Nada de capturas de la app.** Son escenas dibujadas y animadas que explican lo que se puede hacer, con datos de ejemplo de **Marta y Sergio** (cifras inventadas, nunca los datos reales de Edu y María).
- **Voz: la «voz 3», elegida por Edu el 28 nov 2026.** Sherpa-onnx **Supertonic 3, `sid=9`**, `speed=0.98`, `num_steps=16`, idioma `es`. Hombre, acento de España, natural. Tratamiento suave **sin efecto de radio** (cadena en `comun/voz.py`). No volver a Piper davefx (sonaba artificial; es la del vídeo 00) ni a Kokoro.
- **Ritmo:** frases cortas, una idea por frase. Pausas: 0,4 s al empezar la escena, 0,28 s entre frases, 0,4 s al final de la escena y 2 s tras la última. Los vídeos van de 2:30 a 4:00; uno de 12 escenas sale de unos 2:30 a 3:00; si se quiere más corto, se recortan frases, no se acelera la voz.
- **Subtítulos grandes** abajo (a 1500 px de arriba), con fondo oscuro, una frase cada vez, sincronizados con la voz.
- **Estilo:** fondo casi negro, acento menta `#5fd4b4`, colores de las huchas (personales violeta, emergencia naranja, metas azul, inversión dorado), letra Newsreader para titulares y Manrope para el resto, con cifras de ancho fijo. Cada escena: rótulo pequeño en menta arriba, titular grande, tarjetas que entran una a una, barra de avance arriba, fundido de 0,25 s entre escenas. La música es un fondo suave generado (`musica.py`), muy bajo, con entrada y salida suaves.
- **Estructura de cada vídeo:** gancho (un problema o pregunta cotidiana) → los temas, uno por escena (8-12 s) → cierre con eslogan. Eslogan actual: «Que el dinero no os maneje: manejadlo vosotros.»
- **Muy visual**: móviles, flechas, objetos y croquis que se mueven, mejor que listas de tarjetas.
- Última escena con el icono de la app, el nombre y el eslogan en cursiva menta.

## Carpetas

| Carpeta | Qué es |
|---|---|
| `CATALOGO.md` | **Leer primero.** Qué vídeos hay y todo lo que dice cada uno, para no repetir. |
| `comun/` | Voz, filmado, música, repaso de pronunciación, hoja de contacto, letras e icono. |
| `NN-nombre/` | Un vídeo: `guion.py` (lo que se dice) y `anim.html` (lo que se ve). |
| `_salida/` | Se crea al hacer un vídeo. No se guarda en el zip ni en git. |

## Cómo se hace uno nuevo

1. Leer `CATALOGO.md` para no repetir contenido.
2. Contar solo lo que existe: leer `docs/` y **comprobar en el código** lo que se vaya a afirmar. Si la app hace algo distinto de lo que pide Edu, decírselo.
3. Proponerle el guion si el tema está abierto.
4. Copiar la carpeta del vídeo más reciente (`04-los-dos-moviles`) como `05-tema/` y editar:
   - `guion.py`: `S=[("id",[("subtítulo","texto para la voz o None")]), ...]`. La última escena se llama `final`.
   - `anim.html`: entre `const UPD={};` y `const root=...`, una función por escena en `const SC={...}` con el mismo `id`. `m(i,extra)` = segundo en que empieza la frase `i`. Ayudas comunes: `el`, `head`, `row`, `tap`, `person`, `num`, `ic`. El vídeo 04 añade móviles, servidor, llave, paquetes que viajan y texto que se cifra; el 01, el coche averiado; el 02, gráficas.
5. `bash hacer_video.sh 05-tema tema.mp4 solo-fotogramas` y mirar las `hoja*.png`. Mirar también momentos intermedios de las animaciones (la hoja solo enseña el final de cada escena).
6. Repasar la voz: `cd _salida/05-tema && python3 asr.py` (transcribe y se compara con el guion).
7. `bash hacer_video.sh 05-tema tema.mp4`, **una sola vez**. Tarda varios minutos: si la herramienta corta a los 10, renderizar por tandas con `python3 film.py <números>` dentro de `_salida/05-tema`.
8. Comprobar duración, que decodifica entero, volumen y varios fotogramas. Entregar el `.mp4` y decir a Edu que revise la pronunciación (quien lo hace no oye el audio).
9. Añadir el vídeo a `CATALOGO.md`.

## Pronunciación de la voz 3

El subtítulo lleva el texto normal; el segundo texto, lo que debe decir la voz.

- Números en letra: «el día cinco», «novecientos euros».
- «la app os…» → «la ap, os…», o decir «la aplicación».
- «Trade Republic» → «Treid Ripáblic» · «iCloud» → «ai claud» · «Wallapop» → «Guala pop» · «JSON» → «yéison» · «QR» → «cu erre».
- «ilegible» suena como «elegible» (lo contrario): usar «que no se puede leer».

## Entorno

Python con `sherpa-onnx`, `soundfile`, `numpy`, `pillow` y `playwright` (con Chromium), y ffmpeg. `hacer_video.sh` descarga la voz de GitHub (huggingface.co suele estar bloqueado).
