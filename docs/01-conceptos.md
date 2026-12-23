# 1. Conceptos

La app usa palabras de casa en todas las pantallas (desde el 23 dic 2026). Por si alguien pregunta con los nombres de antes, son lo mismo:

| Cómo se llama en la app | Cómo se llamaba antes |
|---|---|
| Huchas | Fondos |
| Colchón de A / de B | Fondo personal de A / de B |
| Hucha de emergencia | Fondo de emergencia (Revolut Común) |
| Metas (Objetivos) | Objetivos |
| Cuentas para gastar | Cuentas del día a día, operativas (Santander) |
| Nuestras reglas | Anexo I |
| Etapa 1, 2, 3 | Fase 1, 2, 3 |
| Foto de saldos | Registrar saldos, medición |
| Lo que sobra | Excedente |
| Transferencias automáticas | Órdenes permanentes |
| Gasto previsto | Gasto extraordinario simulado |
| Movimientos | Extraordinarios (gastos, ingresos y transferencias) |

## Las cuentas

La app trabaja con dos tipos de cuentas.

Los nombres de banco de esta guía (Santander para el día a día, Revolut para los colchones y la emergencia, Trade Republic para Objetivos e Inversión) son los que trae la app. Cada familia puede poner los suyos en Ajustes → «Bancos, intereses e impuestos», y la app los usa en todas las pantallas.

### Cuentas del día a día (Santander)

Se llaman «operativas» o «cuentas del día a día». Son tres:
- **Santander Común** (o «Cuenta común»): para el gasto familiar. Aquí se cargan los recibos comunes.
- **Santander personal del miembro A** y **Santander personal del miembro B**: donde cobra cada uno su nómina y de donde sale su dinero personal. También pueden tener recibos.

El dinero de estas cuentas **no cuenta como patrimonio**: es para gastar. Cada una tiene un **límite** (en vuestras reglas, «Límite de las cuentas del día a día»: por ejemplo 2.600 € la común y 500 € cada personal). Al límite de cada cuenta personal se le suman los recibos de casa que se pagan desde ella (media al mes, de la lista de recibos): si el límite es 500 € y Edu paga 100 € de recibos de casa desde su cuenta, su límite es 600 €, porque ese dinero está para los recibos y no sobra (desde el 29 nov 2026). Lo que pase de ese límite al hacer la foto de saldos es **lo que sobra** y hay que moverlo a las huchas.

### Huchas (el patrimonio)

Son cinco y su suma es el **patrimonio**:

| Hucha | Dónde está | Para qué |
|---|---|---|
| Colchón del miembro A | Revolut Personal de A | Colchón propio de cada uno para sus gastos personales imprevistos (un móvil roto, un regalo caro). |
| Colchón del miembro B | Revolut Personal de B | Igual, para el miembro B. |
| Hucha de emergencia | Revolut Común | Para imprevistos serios de la familia (una avería grande, quedarse sin trabajo). |
| Objetivos | Trade Republic (cuenta remunerada) | Para las metas con fecha: vacaciones, coche, entrada de un piso. |
| Inversión | Trade Republic (fondo indexado VWCE, FTSE All-World) | Ahorro a largo plazo en bolsa. Su valor sube y baja con el mercado. |

En la app, «Revolut Personal» son los dos colchones, «Revolut Común» es la hucha de emergencia y «Trade Republic» guarda Objetivos e Inversión.

### Cuentas de los niños

Aparte, cada hijo puede tener su cuenta de inversión (por defecto en Trade Republic). **No cuentan en el patrimonio de la familia** ni en el plan frente a real, pero **sí cuentan como ahorro** en la pantalla de Ahorro. Ver la sección de Niños.

## Nuestras reglas

«Nuestras reglas» guarda las reglas del plan. Tiene **versiones**: cada versión tiene una fecha «Vigente desde» y un «Motivo». La app usa en cada mes la versión vigente en ese momento, así el histórico no cambia cuando subís un sueldo.

Campos de las reglas:
- **Nóminas netas al mes**: nómina de A y nómina de B (lo que llega cada mes, sin pagas extra si no van prorrateadas).
- **Gasto familiar**: gasto familiar mensual total (con todos los recibos de casa). Los recibos de casa que se pagan desde la cuenta personal de cada uno **ya no se escriben en vuestras reglas** (desde el 28 nov 2026): la app los saca de la lista de recibos (media al mes de los recibos de esa cuenta que son «de casa»). Con ellos, esa persona pone menos en la Común. Un recibo de una cuenta personal marcado «Solo de esta persona» (su gimnasio) no cuenta: lo paga su dinero personal. Si no hay ningún recibo apuntado, se usa lo que dijeran las reglas antiguas.
- **Dinero personal**: máximo (para quien más gana) y mínimo.
- **Colchones**: objetivo de A, objetivo de B y cuota al mes por persona.
- **Hucha de emergencia**: meses de cobertura.
- **Límite de las cuentas del día a día**: cuenta común y cada cuenta personal (a la personal de cada uno, la app le suma sus recibos de casa).
- **Reparto de la capacidad de ahorro** por etapa (porcentajes para Emergencia, Objetivos e Inversión). Se pueden escribir en % o en euros; el último campo se queda con el resto para que sume 100 %.
- **Pagas extra**: para cada miembro, en qué mes llega cada paga y de cuánto es; qué % se queda cada uno para sí; y adónde va el resto («Destino de la etapa» o «% de la etapa»).

## Cálculos básicos

### Participación de cada uno

Cada miembro pone según lo que gana. Si A gana 2.295 € y B 1.500 €, A pone el 60,5 % y B el 39,5 % del gasto familiar y de las huchas comunes.

### Dinero personal

- Quien más gana se queda el **máximo** de vuestras reglas (por ejemplo, 330 €).
- Quien menos gana se queda una cantidad **proporcional**: máximo × (su nómina ÷ nómina mayor), pero nunca menos que el **mínimo** de vuestras reglas.
- Ejemplo: máximo 330 €, mínimo 220 €, nóminas 2.295 € y 1.500 € → A 330 €, B max(220, 330 × 1.500 ÷ 2.295 = 216) = 220 €. Total 550 €.

### Nivel de vida y hucha de emergencia

- **Nivel de vida** = gasto familiar + dinero personal de los dos. Ejemplo: 1.800 + 550 = 2.350 € al mes.
- **Objetivo de la hucha de emergencia** = meses de cobertura × nivel de vida. Ejemplo: 6 × 2.350 = 14.100 €.
- La cobertura que muestra Hoy (tarjeta de la etapa) es cuántos meses de nivel de vida cubre hoy la hucha de emergencia.

### Capacidad de ahorro

**Capacidad de ahorro** = nóminas de los dos − gasto familiar − dinero personal de los dos. Ejemplo: 3.795 − 1.800 − 550 = 1.445 € al mes. Es lo que se reparte cada mes entre las huchas según la etapa. Las pagas extra van aparte.

## Las fases del plan

La app decide sola la etapa según los saldos:

| Etapa | Cuándo | Qué se hace con la capacidad de ahorro |
|---|---|---|
| **Etapa 1** · Llenar los colchones | Ni los colchones ni la hucha de emergencia están llenos. | Primero la **cuota mensual** de cada colchón (por ejemplo 100 € cada uno). El resto se reparte con los % de la etapa 1 (por defecto 75 % Emergencia, 16,67 % Objetivos, 8,33 % Inversión). |
| **Etapa 2** · Hucha de emergencia | Los colchones están llenos, pero la hucha de emergencia no. | Todo con los % de la etapa 2 (por defecto 64,29 % Emergencia, 28,57 % Objetivos, 7,14 % Inversión). |
| **Etapa 3** · Objetivos e inversión | Todo completo. | Con los % de la etapa 3 (por defecto 57,14 % Objetivos y 42,86 % Inversión). Emergencia ya no recibe. |
| **Etapa 3 (reponiendo)** | La hucha de emergencia está llena pero falta algo en un colchón (por ejemplo, porque se gastó). | Se repone el colchón a la cuota mensual, quitando la mitad a Objetivos y la mitad a Inversión. |

El reparto de cada hucha entre A y B se hace según la participación (lo que gana cada uno). Los redondeos se ajustan siempre en Inversión para que cada uno aporte exactamente su nómina.

Hitos que muestra la app: «Colchones llenos», «Hucha de emergencia llena» y el próximo cambio de etapa, con el mes previsto.

## El ciclo del mes

Las fechas del mes son siempre las mismas:
- **Final del mes anterior (o día 1)**: llega la nómina. La nómina del mes M llega a finales de M−1.
- **Día 2** (solo en el modo «Todo por la Común»): cada uno pasa a la Santander Común todo lo que le toca poner (gasto familiar y su parte de las huchas).
- **Día 3**: salen las **transferencias automáticas** (transferencias periódicas de Santander). En el modo normal, cada uno manda desde su cuenta personal a la Común, a Revolut y a Trade Republic. En el modo «Todo por la Común», la Común manda una transferencia a Revolut y dos a Trade Republic: una a Objetivos y otra a Inversión, que son dos cuentas distintas (desde el 28 nov 2026; antes era una sola, y la app avisa de quitar esa orden vieja: «la orden única de antes»).
- **Día 4**: dentro de Revolut y de Trade Republic se reparte el dinero recibido a cada hucha (colchones, emergencia, Objetivos, Inversión).
- **Día 5**: se **registran los saldos** y se hace el **cierre de mes**.

Un «mes de ciclo» va del día 3 de un mes al día 2 del siguiente: lo que se registra a partir del día 3 cuenta como ese mes.

## Lo esperado en la foto de saldos

Al hacer la foto de saldos, la app calcula cuánto **debería** haber en cada cuenta: saldo de la foto de saldos anterior + nómina − transferencias − recibos − dinero personal + ajustes (nómina real distinta, pagas extra, ingresos extra, gastos extra, lo que sobra movidos, transferencias). Si hay más de lo esperado, habéis gastado menos de lo previsto; si hay menos, más. En cada campo hay un desglose «Cómo se calcula».

## Lo que sobra del día a día

Entre dos fotos de saldos, la app calcula cuánto os sobró (o gastasteis de más) en cada cuenta de Santander, sin contar ingresos extra, gastos extra ni recibos que no son mensuales. Si una cuenta pasa de su límite, **lo que sobra** se mueve a una hucha según la etapa: Etapa 1 → Emergencia, Etapa 2 → Objetivos, Etapa 3 → Inversión.

## Para gastar este ciclo («¿Cómo voy?»)

Control del gasto a mitad de mes, aparte de la foto de saldos. El **ciclo** va del **día 5 al día 4 siguiente** (la nómina entra el 31 o el 1 y las transferencias salen el 2 y el 3, así que el mes natural no sirve).
- **Tope** de cada cuenta de Santander (`presupuesto[k].tope`): la **Común**, el gasto familiar de vuestras reglas; **cada persona**, su dinero personal de vuestras reglas.
- **Gastado** (`gastado`) es solo gasto del día a día desde la foto: lo que ha bajado la cuenta sin contar recibos cobrados, transferencias, ingresos extra, lo que sobra ni, del 25 en adelante, la nómina nueva si ya ha entrado. Los gastos extra pagados desde la Común sí cuentan. Un recibo con fecha pasada solo cuenta como cobrado si la cuenta ha bajado lo suficiente para cubrirlo (`caida` = inicio + entradas + nómina − saldo); si no cabe, el banco todavía no lo ha pasado, el recibo sigue pendiente (`recibosAtrasados`, entra en `pendientesCiclo` y en `domiciliasDias`) y la nota de la cuenta lo dice. Así el gastado nunca sale negativo (regla 20 dic 2026).
- **Recibos que faltan** (`pendientesCiclo`, con sus días en `domiciliasDias`): lo que falta por cobrar hasta el día 4. Los ya cobrados no se restan porque ya no están en el saldo; los desmarcados como «aún no cobrado» sí, y también los que la cuenta no ha bajado lo suficiente para cubrir (ver «Gastado»).
- **Para gastar este ciclo** (`puedeGastar`) es el **menor** de lo que queda del tope (`quedaTope` = tope − gastado, que ya no se enseña como línea) y de lo que hay en la cuenta menos esos recibos (`libreCiclo`). Así el tope **nunca deja la cuenta en rojo**. `manda` dice cuál de los dos límites decide («caja» o «tope»). El dinero que entra los días 1 a 3 es del ciclo siguiente y no se cuenta.
- **Al día** (`porDia`) = `puedeGastar` entre los días que quedan hasta el día 4; si es menos de 1 € la pantalla dice «menos de 1 € al día».
- **Ciclo anterior** (`anterior`): el tope del ciclo es el de vuestras reglas. El tope baja solo si la cuenta acabó el ciclo anterior en números rojos (el saldo de la foto del día 5 es negativo, `anterior.rojo`), y baja exactamente lo que quedó a deber (`reduccion`, nunca más que el tope); si se gastó de más pero los ahorros la mantuvieron en positivo, el tope no se toca: lo que limita ese mes es el dinero de la cuenta, que ya es el «para gastar este ciclo».
- Con una foto de saldos, la **tarjeta de Hoy** enseña solo la suma de las tres cuentas (`total.puedeGastar`), el al día de esa suma y, si hay recibos pendientes, «ya descontados X € de recibos». Al tocarla se abre una hoja explicativa, cuenta por cuenta: lo que hay en la cuenta, lo gastado hasta ahora (el gasto del día a día) y, debajo en gris y alineado con la cifra, lo ya pagado en recibos (que no se cuenta en el gastado), con una aclaración debajo, los recibos que faltan (con sus días), lo que queda después de ellos, lo que queda del tope y cuánto se puede gastar en esa cuenta, con una frase de **por qué** (manda la caja o manda el tope; si el tope ya está gastado; si no llega ni para los recibos). Desde esa hoja se apunta o se corrige lo de hoy. El detalle completo para apuntar (barra del tope, gastado, al día, «libre entre las tres») sigue en la hoja «¿Cómo voy?».
- `estado` (punto del calendario): compara el al día con lo que marca el tope al día (≥ 100 % margen, ≥ 80 % en plan, menos hay que frenar; «No llega» si ni los recibos caben).
- Se mide del día 5 al último día del mes; del 1 al 4 no, porque se mezclan la nómina nueva y las transferencias. Se puede apuntar una sola cuenta o varias. Hay una foto de saldos por día: si ya hay una de hoy, «¿Cómo voy?» la abre con lo apuntado para corregirla. Recibos de los 2 últimos días: casilla «ya cobrado» por si el banco va con retraso.
- No toca la foto de saldos, lo que sobra, lo esperado, lo que sobra ni el plan frente a real. Si no hay foto de saldos del ciclo, se parte de lo esperado para el día 5 (aproximado).

## Plan frente a real

Compara lo que deberíais tener según el plan con lo que tenéis de verdad, **sin contar la bolsa** (Inversión cuenta por lo aportado, no por lo que vale). Se ve en Ahorros › Evolución → «Ahorro en detalle» («Real frente al plan»), en la tarjeta «Frente al plan» de Hoy (con la diferencia y un toque para abrir esa gráfica) y, en la vista completa, en el resumen completo de Hoy. La diferencia se explica en una cascada: gastos extra, ingresos extra que cuentan como mejora, pagas que se quedaron en Santander, lo que sobró del día a día, ahorro extra, sacado de los ahorros y otras diferencias. Necesita al menos dos fotos de saldos en meses distintos.

## La bolsa y el rango

Inversión está en bolsa, así que su valor cambia. El plan y la previsión cuentan Inversión **por lo aportado** (sin ganar ni perder). Aparte, la app dibuja un **rango** (antes, «horquilla»): calcula muchos caminos posibles de la bolsa y muestra un caso malo (1 de cada 10 sale peor), uno medio y uno bueno (1 de cada 10 sale mejor). No es una previsión, es un rango orientativo. Los supuestos (rentabilidad media y cuánto sube y baja en un año, la volatilidad) se cambian en Ajustes → Avanzado → «Inversión: supuestos para calcular el rango». Por defecto: bolsa global, 6 % al año y 15 % de volatilidad.

Perfiles disponibles: Bolsa global (6 % y 15 %), Mixto (4 % y 9 %), Conservador (2,5 % y 4 %) y Personalizado.

## Intereses de las huchas

Si el banco paga interés por el dinero de un colchón, de la hucha de emergencia o de Objetivos, se apunta el % bruto al año en Ajustes → «Bancos, intereses e impuestos». La app le quita el 19 % de IRPF (los intereses tributan desde el primer euro) y suma cada mes el interés neto sobre lo que había al empezar el ciclo: en la previsión, en las fechas de las metas y en lo esperado de la foto de saldos. No cuenta como ahorro del mes (no sale de las nóminas). Inversión no lleva interés: es bolsa.

## Impuestos al vender bolsa

Vender Inversión con ganancias paga IRPF de la base del ahorro, en la renta de junio del año siguiente. Tramos (2026, toda España salvo País Vasco y Navarra): 19 % hasta 6.000 € de ganancia, 21 % de 6.000 a 50.000 €, 23 % de 50.000 a 200.000 €, 27 % de 200.000 a 300.000 € y 30 % por encima. Es por persona: si la cuenta es de los dos, cada uno declara la mitad y se paga algo menos. El titular se elige en Ajustes → «Bancos, intereses e impuestos» (por defecto, A).
- La ganancia de cada venta se estima con el valor y lo aportado de la última foto de saldos anterior (si no se apuntó lo aportado, no se puede calcular).
- El plan no cuenta lo que gana la bolsa, así que en el plan no hay impuesto: el impuesto siempre es menor que la ganancia que lo provoca.
- Sí cuenta: (1) en las metas que salen de Inversión, si la bolsa va como en el caso normal: para sacar el importe limpio hay que vender algo más y apartar el IRPF hasta junio; (2) en las ventas que propone la protección; (3) en lo ya vendido (gastos pagados con Inversión, transferencias desde Inversión y ventas de la protección): la app lo resta de Objetivos en junio del año siguiente y avisa desde enero.
- No se tienen en cuenta otras ganancias o pérdidas del año ni los intereses.

## Metas

Una meta es un gasto futuro con fecha e importe (vacaciones cada verano, la entrada de un piso). Se paga primero desde **Objetivos** y, si la meta lo permite («Objetivos e Inversión»), después desde **Inversión**. La previsión ya las descuenta. Ver la pantalla de Metas.

## Gastos extra

Gastos que no son del día a día. Pueden estar **ocurridos** (ya pagados) o **previstos** (futuros, para ver cómo afectan al plan). Tipos:

| Tipo | De dónde sale (en este orden, si no llega) |
|---|---|
| Individual | Colchón de quien lo gasta → Emergencia → Inversión |
| Familiar pequeño | Cuenta común → Emergencia |
| Familiar imprevisto serio | Emergencia → Objetivos → Inversión |
| Familiar previsto | Objetivos → Inversión → Emergencia |

La app propone de qué cuentas sale y cada importe se puede cambiar.

## Ingresos extra

Dinero que no es nómina: devoluciones, ventas, regalos, bonus. Pueden ser **ocurridos**, **previstos** (la previsión los suma) o **periódicos** (una ayuda o un cobro fijo cada mes, trimestre…). La app propone a qué hucha va según el plan. Lo que va a huchas hay que moverlo y confirmarlo; lo que se queda en Santander es dinero para gastar y no cuenta como ahorro. Además, se elige si cuenta como **mejora** frente al plan (una venta) o **como nómina** (una paga o bonus que ya contabais).

## Transferencias entre cuentas

Movimientos de dinero entre vuestras cuentas fuera de las automáticas del día 3. La app los clasifica sola según el origen y el destino:

| Tipo | Ejemplo | Cómo cuenta |
|---|---|---|
| Ahorro extra | 100 € que sobran de Santander a Emergencia | Suma al ahorro; no es gasto del mes. |
| Sacado de los ahorros | 200 € de Emergencia a Santander porque vais justos | Desvío del plan: resta al ahorro. |
| Entre huchas | De Objetivos a Inversión | No cambia el patrimonio; si toca Inversión, ajusta lo aportado. |
| Entre cuentas del día a día | De la Común a la personal de A | No cambia nada para la familia; corrige lo que sobra de cada cuenta. |
| Aportación extra a los niños | De la Común a la cuenta de un hijo | Suma a lo aportado en su cuenta; cuenta como ahorro. |

Para pagar algo concreto (una avería) no se usa una transferencia, sino un gasto extra.

## Recibos y transferencias automáticas

- **Recibos**: los recibos que se cargan en las cuentas de Santander (luz, seguro, gimnasio). Cada uno tiene importe (fijo o aproximado), día, periodicidad (mensual, bimestral, trimestral, semestral, anual), cuenta y, opcionalmente, fechas de inicio y fin. Sirven para calcular lo esperado, si sobra o falta dinero en cada cuenta.
- **Transferencias automáticas**: las transferencias periódicas programadas en Santander para el día 2/3. Se apuntan las que tenéis puestas y la app avisa cuando hay que cambiarlas (por ejemplo, al cambiar de etapa o de sueldo).

## Ahorro (definiciones de Ahorros › Evolución)

- **Ahorrado** = lo que va a las huchas (aportaciones del plan, pagas a huchas, lo que sobra movidos, ingresos extra a las huchas, transferencias de ahorro) + lo que va a las cuentas de los niños.
- **A patrimonio** = lo ahorrado sin los niños.
- **Gastado** = lo que entra − lo ahorrado.
- **Capacidad de ahorro (%)** = ahorrado ÷ lo que entra.
- Los gastos extra pagados desde las huchas y lo sacado de los ahorros se muestran por debajo de cero.

## Guardado automático (cifrado)

Opcional, solo en la app instalada desde Netlify (no en la vista previa privada). Los dos móviles comparten una **llave** secreta: un móvil la crea («Empezar en este móvil») y el otro la recibe con su QR, con la foto de la hoja de recuperación o escribiendo sus letras (14 grupos de 4). Con ella, los datos se cifran en el móvil antes de salir; en Netlify solo hay texto cifrado (la copia actual y las 30 anteriores) que nadie puede leer sin la llave, ni Netlify. Para guardar hace falta también el código de familia (el de los avisos).
- **Bajar es automático; subir, a mano.** Al abrir la app, al volver a ella y cada minuto, el móvil baja lo que haya guardado el otro y lo junta con lo suyo (como «Juntar»). Lo propio solo se sube al pulsar **«Guardar cambios»** (arriba): sale la lista de cambios desde lo último guardado, se puede descartar cada uno (o todos) y «Guardar N cambios» los cifra y los sube. Lo que no se guarda se queda solo en ese móvil: sirve para simular. Si los dos guardan a la vez, el servidor acepta al primero y el otro vuelve a juntar. Sin conexión, se guarda al volver la cobertura.
- Con el guardado automático no salen la flecha de abrir archivo ni la tarjeta «Te faltan cambios»; arriba solo sale «Guardar cambios» si hay algo sin guardar (o «Revisar guardado» si la llave ya no vale). Al guardar, al otro le llega «X ha guardado N cambios… Ya están guardados: los tendrás al abrir la app».
- El archivo de iCloud queda como copia de seguridad: guardadla una vez al mes, al cerrar el mes.
- **Versiones anteriores**: se puede volver a cualquiera de las 30 últimas copias; lo apuntado después se quita en los dos móviles (se puede deshacer).
- **Cambiar la llave** (si se pierde o roban un móvil): la llave vieja y la hoja antigua dejan de servir; el otro móvil tiene que unirse con la nueva. Se borran las versiones anteriores.
- Si se pierde la llave en los dos móviles y en la hoja, lo guardado en Netlify no se puede leer: queda la copia de iCloud.

## Deshacer

La app guarda los 15 últimos cambios en el navegador. Tras un cambio solo sale un «Guardado» pequeño durante 1 segundo (se quita antes si lo tocáis). La lista de «Guardar cambios» enseña cada cambio con el antes y el ahora («Importe: 100 € → 120 €»); «Ver detalle» abre todos los campos; las transferencias automáticas salen agrupadas en una sola fila y solo cuentan las que han cambiado de verdad. El otro móvil ve lo mismo al recibirlos: aviso «Ha llegado N cambios» → «Ver» → «Cambios del otro móvil». Si el aviso se va antes de verlo, no se pierde: en Hoy sale la tarjeta «Cambios del otro móvil» (hasta pulsar «Ya los he visto») y siempre se puede abrir desde Ajustes → Guardado automático → «Últimos cambios del otro móvil». Para quitar cambios sin guardar: arriba, **«Guardar cambios»** → «Descartar» en cada uno (o «Descartar todos»). Además, en Ajustes → Copias y dispositivos → «Últimos cambios» se puede deshacer cualquiera (deja los datos como estaban justo antes de ese cambio y quita los posteriores).
