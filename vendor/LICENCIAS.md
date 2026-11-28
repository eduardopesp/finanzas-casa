# Librerías de terceros que van dentro de la app (solo diseño sencillo)

Se usan para el guardado automático: dibujar el QR de la llave y leerlo con la cámara. Van minimizadas con esbuild, sin cambios.

| Archivo | Librería | Licencia |
|---|---|---|
| `qrcode.min.js` | qrcode-generator 2.0.4, de Kazuhiko Arase (https://github.com/kazuhikoarase/qrcode-generator) | MIT |
| `jsqr.min.js` | jsQR 1.4.0, de Cosmo Wolfe (https://github.com/cozmo/jsQR) | Apache 2.0 |

Para actualizarlas: `npm i jsqr qrcode-generator esbuild` en una carpeta aparte y
`npx esbuild node_modules/jsqr/dist/jsQR.js --minify` / `npx esbuild node_modules/qrcode-generator/dist/qrcode.js --minify`,
y poner otra vez la línea de cabecera con la versión y la licencia.
