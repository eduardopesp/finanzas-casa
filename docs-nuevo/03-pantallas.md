# 3. Las pantallas, una a una

## Hoy

- Saludo y titular («Esto es lo que toca hoy»).
- **Pendiente de actualizar** (solo con los avisos activados y si falta algo): «Te faltan N cambios de Edu», con la lista de esos cambios, el botón **Abrir el archivo de iCloud** y «Ya los tengo». Se quita sola en cuanto esos cambios están en los datos de este móvil. Si es al revés (el otro aún no ha cargado tus cambios), sale una nota pequeña.
- **Lo que toca ahora**: una sola tarea con su botón. Por orden: cerrar un mes que quedó sin cerrar; el cierre del día 5 si toca («Día 5: cerrar diciembre», botón Empezar/Seguir); si no, el siguiente paso del calendario (día 4: repartir el ahorro; días 2-3: transferencias automáticas, que no requieren nada; la nómina). Debajo, el botón pequeño «Anotar los saldos de hoy».
- **Ahorrado en las huchas** (patrimonio) y **Ahorráis cada mes** (capacidad de ahorro del plan).
- **Etapa N de 3** con su nombre (Llenar los colchones y la hucha de emergencia / Llenar la hucha de emergencia / Reponer un colchón / Ahorrar para metas e invertir), la barra de progreso, el próximo hito con su mes y cuántos meses de gastos cubre la hucha de emergencia. «¿Qué es esto?».
- **Avisos**: los 3 más importantes (6 en la vista completa), con botón para ir a resolverlos.
- **Próximas metas**: las 3 siguientes, con fecha, importe y si llegan a tiempo; «Ver todas las metas».
- Vista completa: tarjeta «Todo de un vistazo» → «Ver el resumen completo» (el Resumen de siempre: patrimonio, frente al plan, inversión, recibos, extraordinarios previstos, lo que sobró, fondos…).

## Mi mes

Ver «Qué hacer cada mes».

## Apuntar (+)

Hoja «¿Qué ha pasado?» con estas opciones:

| Opción | Abre |
|---|---|
| Anotar los saldos de hoy | La foto de saldos (Registrar). |
| He pagado algo que no es del día a día | Nuevo gasto extraordinario (ocurrido). |
| Ha entrado dinero que no es nómina | Nuevo ingreso extra. |
| He movido dinero entre nuestras cuentas | Nueva transferencia. |
| Hemos pagado una meta | Lista de metas pendientes: al elegir una se abre «Pagar meta». |
| Dinero para los niños | Aportación extra a un niño (si no hay cuentas de niños, lleva a Ahorros › Niños para crearlas). |
| Quiero prever algo que pasará | Elegir «Un gasto futuro» (gasto simulado) o «Un ingreso futuro» (ingreso previsto). |

## Ahorros

Pestañas arriba:

- **Huchas**: titular con el total; cada hucha con lo que tiene, su meta, barra y cuándo se llena (colchón de A, colchón de B, hucha de emergencia); Metas (Objetivos) con lo apartado y lo libre; Inversión con lo que vale y lo metido. Tarjeta «Cuentas para gastar» con el total de Santander. Enlaces «¿Por qué hay cinco huchas?» y «¿Qué pasa con lo que sobra?». En la vista completa, también la tarjeta de fondos de siempre.
- **Metas**: la pantalla de metas de siempre (añadir, plantillas, editar, marcar pagada, techo de Objetivos, protección frente a la bolsa, filtros).
- **Niños**: la pantalla de niños de siempre (añadir niño, aportación extra, editar, horquilla).
- **Evolución**: vista sencilla: gráfica del patrimonio (medido y previsto), tarjeta «Ingresos y ahorro» y botones «Patrimonio en detalle» y «Ahorro en detalle». Vista completa: las pantallas Patrimonio y Ahorro enteras, una debajo de la otra, y la barra «Ver como en» para mirar otro mes.
- **Movimientos**: la pantalla Extraordinarios de siempre, con sus pestañas Gastos, Ingresos y Transferencias (gráficas, listas, filtros y editar).

## Ajustes (rueda arriba)

- **¿Cuánto quieres ver?**: Sencilla o Completa.
- **Lo de la familia**:
  - Nuestras reglas → Configuración, tarjeta Anexo I (ver la vigente, nueva versión, versiones).
  - Ha cambiado algo (sueldo, gasto de casa…) → asistente guiado: se elige qué ha cambiado (sueldo de A, sueldo de B, lo que gastamos en casa, el dinero que se queda cada uno, las pagas extra, otra cosa) y se abre la nueva versión de las reglas con el motivo escrito y el campo señalado.
  - Recibos → Configuración, Domiciliaciones.
  - Transferencias automáticas → Configuración, Órdenes permanentes y «Camino del dinero».
  - Copias y dispositivos → Datos y copias (descargar, copiar, abrir, juntar, últimos cambios para deshacer, ejemplos, empezar vacío, historial de mediciones).
- **Avisos en el móvil**: sin activar, «¿Quién eres en este móvil?» (los dos nombres), «Código de familia» y **Activar avisos** (el iPhone pide permiso). Activados: interruptores para Recibos de mañana, Pasos del mes, Foto de saldos, Cambios del otro, Recordar cambios sin cargar y Ocultar importes; la hora de los avisos de la mañana y la de los recibos; tu último envío y si el otro ya lo tiene; **Enviar aviso de prueba** y **Desactivar en este móvil**. Solo en la app instalada desde Netlify y abierta desde el icono de inicio.
- **Bloquear con Face ID**: «Activar» crea una llave de acceso en ese móvil. Desde entonces, al abrir la app (o al volver a ella tras más de un minuto fuera) sale una pantalla «Bloqueado con Face ID» con el botón «Desbloquear con Face ID». Si Face ID no reconoce a la persona, el iPhone ofrece su propio código de desbloqueo (el del móvil, no uno de la app). «Quitar el bloqueo» pide Face ID antes. Se activa en cada móvil por separado y solo en la app instalada desde Netlify (en el artifact no se puede). Es una cortina de privacidad: los datos no se cifran.
- **Ayuda y avanzado**: Repetir la bienvenida; Asistente; Avanzado → Configuración (supuestos de la bolsa, meses a proyectar, quién guarda las copias, margen de recibos aproximados, tema).

## Asistente

Chat con Google Gemini. Se abre con el bocadillo de arriba (en ordenador, en el menú). Contesta dudas con esta guía; con «Consultar mis datos» activado también usa vuestras cifras. «Ajustes» del asistente guarda la clave de Google AI Studio y el modelo («Automático», por defecto). Solo funciona en la versión publicada en Netlify, no en el artifact privado.
