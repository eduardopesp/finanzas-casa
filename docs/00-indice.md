# Guía del Sistema Financiero Familiar

Esta guía explica toda la aplicación: qué es cada concepto, qué hay que hacer cada mes, qué hay en cada pantalla y cómo se hace cada cosa paso a paso. La usa el asistente de la propia app para contestar dudas.

## Qué es la aplicación

El Sistema Financiero Familiar es una aplicación web casera para que una pareja (dos miembros, A y B) organice el dinero de la familia con un plan fijo:

- Cada uno cobra su nómina en su cuenta personal de Santander.
- Una parte va a la **Cuenta común** de Santander para el gasto familiar (casa, comida, recibos comunes).
- Cada uno se queda un **dinero personal** al mes para sus cosas.
- Lo que sobra es la **capacidad de ahorro**, que se reparte entre varios **fondos**: fondos personales, fondo de emergencia, Objetivos e Inversión.
- Las reglas (sueldos, gasto familiar, objetivos, porcentajes) están en el **Anexo I**, que tiene versiones con fecha.
- Una vez al mes (el día 5) se **registran los saldos** de todas las cuentas. La app compara lo real con lo esperado, avisa de lo que toca hacer y proyecta el futuro.

Los nombres de los miembros (por ejemplo, Edu y María) salen del Anexo I. En esta guía se habla de «miembro A» y «miembro B»; el miembro A es el primero del Anexo.

## Dónde funciona y dónde están los datos

- La app es una página web que funciona en el móvil (se puede instalar en la pantalla de inicio del iPhone) y en el ordenador.
- Los datos se guardan en el navegador del dispositivo y, de forma segura, en un **archivo .json** (copia) que la familia guarda en iCloud. Ese archivo es la copia buena: lo que no esté descargado en el archivo puede perderse si se borra el navegador.
- Cada dispositivo (el móvil de cada uno, el ordenador) tiene su propia copia en el navegador. Para pasar los cambios de un dispositivo a otro se descarga la copia en uno y se abre en el otro (Datos y copias).
- Hay una versión privada (artifact) que ya lleva dentro los datos reales y una versión instalable (Netlify) que va vacía: allí se abre el archivo de iCloud. El asistente solo funciona en la versión de Netlify.

## Mapa de pantallas

En el **móvil**, abajo hay una barra con: **Resumen**, **Este mes**, **Registrar**, **Extras** (Extraordinarios) y **Más**. «Más» abre una lista con: Metas, Niños, Patrimonio, Ahorro, Configuración y Datos y copias. Arriba a la derecha hay botones pequeños: el del **Asistente** (bocadillo de chat; es la única forma de abrirlo en el móvil), **Abrir** (abrir un archivo .json) y **Copia** (descargar la copia; si hay cambios sin guardar, se pone en amarillo y dice «Copia pendiente»).

En el **ordenador**, todo está en el menú de la izquierda, en tres grupos:
- **Hoy**: Resumen, Este mes, Registrar saldos.
- **Dinero**: Metas, Extraordinarios, Patrimonio, Ahorro, Niños.
- **Ajustes**: Asistente, Configuración, Datos y copias.
- Abajo del menú están «Abrir» y «Copia».

| Pantalla | Para qué sirve |
|---|---|
| Resumen | Foto general: fase del plan, patrimonio, fondo de emergencia, capacidad de ahorro, inversión, metas, niños, recibos y avisos («Lo que toca»). |
| Este mes | Calendario del ciclo (nómina, órdenes, reparto, registro, recibos), órdenes permanentes que hay que tener puestas, reparto del día 4 y el **cierre de mes**. |
| Registrar saldos | Apuntar el día 5 el saldo de cada fondo y cuenta. Muestra lo esperado al lado de cada campo. |
| Cierre de mes | Asistente paso a paso del día 5: saldos → mover dinero → órdenes → metas y gastos → cerrar. Se abre desde Este mes o el Resumen. |
| Extraordinarios | Tres pestañas: **Gastos** extraordinarios (ocurridos o simulados), **Ingresos** extra (puntuales, previstos o periódicos) y **Transferencias** entre cuentas. |
| Metas | Vacaciones, coche, entrada de un piso… con fecha e importe. Dice si llegan a tiempo, cuánto hay apartado y permite protegerlas de la bolsa. |
| Niños | Cuentas de inversión de los hijos: aportación mensual, aportaciones extra, valor y horquilla de futuro. |
| Patrimonio | Gráfica del dinero en fondos (medido y proyectado), horquilla de la bolsa y tabla de la proyección mes a mes. |
| Ahorro | Ingresos y ahorro mes a mes o por años, real frente al plan, lo que sobra del día a día, si os llega el dinero de Santander y las aportaciones a fondos. |
| Configuración | Anexo I (versiones), domiciliaciones (recibos), órdenes permanentes, supuestos de la bolsa y ajustes (meses a proyectar, tema…). |
| Datos y copias | Descargar o copiar la copia, abrir o pegar un archivo, ejemplos, últimos cambios (deshacer), historial de mediciones y empezar de cero. |
| Asistente | Este chat: dudas de uso y, con «Consultar mis datos», preguntas sobre vuestras cifras. |

## Barra «Ver como en» (viajar en el tiempo)

Encima de casi todas las pantallas hay una barra con flechas y un selector de mes («Ver como en · Hoy (nov 2026)»). Sirve para ver la app como estaba en un mes pasado o como estará en un mes futuro:
- **Pasado**: solo lo medido y guardado hasta el día 20 de ese mes. Solo lectura.
- **Futuro**: lo que no está medido sale de la proyección del plan y los gastos previstos se dan por hechos. Solo lectura.
- El botón **«Volver a hoy»** vuelve al presente. Mientras se viaja en el tiempo no se puede cambiar nada.

## Archivos de esta guía

1. Conceptos: cuentas, fondos, fases, Anexo I, cálculos.
2. El ciclo de cada mes y el cierre de mes, paso a paso.
3. Cada pantalla en detalle.
4. Cómo se hace cada cosa (recetas paso a paso).
5. Preguntas frecuentes y avisos.
6. Cómo es el archivo de datos (JSON).
