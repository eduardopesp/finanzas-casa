# Mapa antes / después del rediseño (23 dic 2026)

Hecho pulsando de verdad todos los botones de la versión anterior y de la nueva, con la familia de ejemplo «Marta y Sergio», a 390 y 1440 px y en las vistas sencilla y completa.

| | Antes | Ahora |
|---|---|---|
| Acciones distintas (botones, enlaces, opciones) | 277 | **282** (las 277 y los cinco estilos) |
| Campos para rellenar o elegir | 163 | **163** |
| Acciones que han desaparecido | — | **0** |
| Acciones que ya no están en alguna pantalla donde estaban | — | **0** |

Lo que depende de tener otro móvil, la llave o permisos del teléfono (guardado cifrado, avisos, Face ID, cámara) no se recorre así: lo cubren `test_sync_app.js`, `test_avisos_app.js` y `test_nuevo_bloqueo.js`.

## Lo que ha cambiado de sitio

| Qué | Antes | Ahora |
|---|---|---|
| Ajustes (móvil) | Rueda pequeña, arriba a la derecha | Quinta pestaña, abajo |
| Claro / oscuro / según el móvil | Ajustes → Avanzado | Ajustes → **Aspecto** (y sigue en Avanzado). «Sistema» se llama «Automático» |
| Sencilla / completa | Tarjeta «¿Cuánto quieres ver?» en Ajustes | Ajustes → Aspecto, «¿Cuánto queréis ver?» |
| Estilo | No existía | Ajustes → Aspecto |
| Avisos en Hoy | Al final de la pantalla, desplegados; 3 (6 en completa) | Después de «Frente al plan», uno por línea; se tocan para ver el detalle y sus botones; 4 (8 en completa) y «Ver los otros N» |
| Hoy en el ordenador | Una columna | Dos: lo que hay que hacer · los números |
| «Anotar los saldos de hoy» en Mi mes | Botón verde, competía con «Hoy toca» | Mismo sitio, botón secundario |
| Nombre de la app en la cabecera del móvil | Debajo del nombre de la familia (se cortaba) | Solo la familia. El nombre de la app sigue en el menú del ordenador |

## Lo que sigue en su sitio

| Pantalla | Cómo se llega | Contenido |
|---|---|---|
| Hoy | 1.ª pestaña | Lo que toca, para gastar este ciclo, frente al plan, avisos, gasto por cuenta, huchas, ahorro al mes, recibos, etapa y «Todo de un vistazo» |
| Mi mes | 2.ª pestaña | Hoy toca, calendario (tocar un día: ver, cambiar, añadir), foto de saldos, transferencias |
| Apuntar | Botón + | Las mismas ocho opciones |
| Ahorros | 4.ª pestaña | Huchas, Metas, Niños, Evolución, Movimientos (gastos, ingresos, transferencias) |
| Lo de la familia | Ajustes | Nuestras reglas, Ha cambiado algo, Recibos, Transferencias automáticas, Bancos, ¿Y si…?, Copias y dispositivos |
| Este móvil | Ajustes | Guardado automático, Avisos, Face ID |
| Ayuda y avanzado | Ajustes | Asistente, Repetir la bienvenida, Avanzado |
| Asistente, «?», Guardar cambios | Cabecera (en ordenador, menú) | Igual |
| Resumen completo, Este mes, Cierre, Patrimonio y Ahorro en detalle | Los mismos botones de antes | Igual |

## Nombres que han cambiado

La app ya usaba las palabras de la derecha en las pantallas principales; ahora son las mismas en todas. En el código y en el archivo de datos siguen los nombres de antes.

| Antes (según la pantalla) | Ahora, en todas |
|---|---|
| Fondos | Huchas |
| Fondo personal | Colchón |
| Fondo de emergencia | Hucha de emergencia |
| Anexo I | Nuestras reglas |
| Fase | Etapa |
| Medición, registrar saldos | Foto de saldos |
| Excedente | Lo que sobra |
| Órdenes permanentes | Transferencias automáticas |
| Domiciliaciones | Recibos |
| Extraordinarios | Gastos extra / Movimientos |
| Simulado | Previsto |
| Proyección | Previsión |
| Horquilla | Rango |
| Fusionar por id | Juntarlos con los míos |

| Hoja antes | Hoja ahora |
|---|---|
| Añadir extraordinario | Añadir un movimiento |
| Nuevo / Editar gasto extraordinario | Nuevo / Editar gasto extra |
| Nueva / Editar domiciliación | Nuevo / Editar recibo |
| Nueva versión del Anexo I | Nueva versión de las reglas |
| Corregir versión del Anexo I | Corregir estas reglas |
| Medición del (fecha) | Foto de saldos del (fecha) |
| Corregir medición | Corregir foto |

## Anexo: cada acción, una a una

La primera columna es el nombre interno (`data-act`). El texto puede variar según los datos.

| Acción | Texto antes | Dónde estaba | Texto ahora | Dónde está |
|---|---|---|---|---|
| `ejemplo-elegir` | Cambiar | en 26 sitios: Hoy, Mi mes, Ahorros › Huchas… | Cambiar | en 26 sitios: Hoy, Mi mes, Ahorros › Huchas… |
| `ejemplo-off` | Volver a mis datos | en 26 sitios: Hoy, Mi mes, Ahorros › Huchas… | Volver a mis datos | en 26 sitios: Hoy, Mi mes, Ahorros › Huchas… |
| `cierre-mes` | Empezar | Hoy, Resumen completo, Este mes | Empezar | Hoy, Resumen completo, Este mes |
| `cg-nuevo` | Para gastar este cicloApunta lo que hay en las tres cuentas  | Hoy | Para gastar este cicloApunta lo que hay en las tres cuentas  | Hoy |
| `ir-plan` | Frente al plan−1.264 €Por debajo de lo previstoSin contar la | Hoy, Resumen completo | Frente al plan−1.264 €Por debajo de lo previstoSin contar la | Hoy, Resumen completo |
| `ir[r=este-mes]` | Cambia 3 órdenes antes del día 2Para el ciclo de enero de 20 | Hoy, Resumen completo | Ver las transferencias | Hoy, Resumen completo |
| `mov-hecho` | Ya está movido | Hoy, Resumen completo, Extraordinarios › Ingresos | Ya está movido | Hoy, Resumen completo, Movimientos › Ingresos |
| `prot-aplicar` | Aplicar | Hoy, Ahorros › Metas, Resumen completo, Metas | Aplicar | Hoy, Ahorros › Metas, Resumen completo, Metas |
| `prot-no` | Ahora no | Hoy, Ahorros › Metas, Resumen completo, Metas | Ahora no | Hoy, Ahorros › Metas, Resumen completo, Metas |
| `ir[r=metas]` | Metas a tiempo3de 3Próxima: Vacaciones de verano, jul 2027To | Resumen completo | Ver las metas | Hoy, Resumen completo |
| `ir[r=extraordinarios]` | Este mes toca un gasto extraordinario: 350 €Cuando lo paguéi | Hoy, Resumen completo | Ver los movimientos | Hoy, Resumen completo |
| `ir[r=ahorro]` | Vais 1.264 € por debajo del planGastos extraordinarios desde | Hoy, Resumen completo, Ahorros › Evolución | Ver el plan | Hoy, Ahorros › Evolución, Resumen completo |
| `ir[r=configuracion]` | La nómina de Marta lleva 3 meses unos 36 € por debajo del An | Resumen completo | Ir a nuestras reglas | Hoy, Resumen completo |
| `per` | 1M | Hoy, Ahorros › Evolución, Resumen completo, Patrimonio, Ahorro | 1M | Hoy, Ahorros › Evolución, Resumen completo, Patrimonio, Ahorro |
| `per[v=todo]` | Todo | Hoy, Ahorros › Evolución, Resumen completo, Patrimonio, Ahorro | Todo | Hoy, Ahorros › Evolución, Resumen completo, Patrimonio, Ahorro |
| `per-mov[d=-1]` | Periodo anterior | Hoy, Ahorros › Evolución, Resumen completo, Ahorro | Periodo anterior | Hoy, Ahorros › Evolución, Resumen completo, Ahorro |
| `per-mov[d=1]` | Periodo siguiente | Hoy, Ahorros › Evolución, Resumen completo, Ahorro | Periodo siguiente | Hoy, Ahorros › Evolución, Resumen completo, Ahorro |
| `hoy-recibos` | Recibos domiciliados · diciembre≈ 1.292 €quedan ≈ 55 €En ene | Hoy | Recibos · diciembre≈ 1.292 €quedan ≈ 55 €En enero: 1.030 € · | Hoy |
| `nv-que[k=etapas]` | ¿Qué es esto? | Hoy | ¿Qué es esto? | Hoy |
| `ir[r=hoy]` | Marta y SergioSistema financiero | menú o cabecera | Marta y Sergio | menú o cabecera |
| `ia-alternar` | Asistente | menú o cabecera | Asistente | menú o cabecera |
| `guia` | ? | menú o cabecera | ? | menú o cabecera |
| `ir[r=datos]` | Ejemplo | menú o cabecera, Registrar | Ejemplo | menú o cabecera, Foto de saldos |
| `ir[r=mimes]` | Mi mes | menú o cabecera | Mi mes | menú o cabecera |
| `apuntar` | Apuntar | menú o cabecera | Apuntar | menú o cabecera |
| `ir[r=ahorros]` | Ahorros | menú o cabecera | Ahorros | menú o cabecera |
| `ir[r=ajustes]` | Ajustes | menú o cabecera, Ajustes › Guardado automático, Ajustes › Avisos en el móvil, Ajustes › Bloquear con Face ID | Ajustes | menú o cabecera, Ajustes › Guardado automático, Ajustes › Avisos en el móvil, Ajustes › Bloquear con Face ID |
| `ir[r=registrar]` | Foto de saldos | menú o cabecera, Mi mes, Resumen completo, Este mes | Foto de saldos | menú o cabecera, Mi mes, Resumen completo, Este mes |
| `ir[r=asistente]` | Asistente | menú o cabecera | Asistente | menú o cabecera |
| `cal-add-op[v=comovoy]` | Anotar | Mi mes | Anotar | Mi mes |
| `cal-mes[d=-1]` | Mes anterior | Mi mes | Mes anterior | Mi mes |
| `cal-mes[d=1]` | Mes siguiente | Mi mes | Mes siguiente | Mi mes |
| `imp-edit` | Regalos de Navidad−350 € | Mi mes, Ahorros › Movimientos, Registrar, Cierre de mes, Extraordinarios › Gastos | Regalos de Navidad−350 € | Mi mes, Ahorros › Movimientos, Foto de saldos, Cierre de mes, Movimientos › Gastos |
| `cal-dia` | 1€780 | Mi mes | 1€780 | Mi mes |
| `ord-marcar` | Ya las he puesto así en Santander | Mi mes, Este mes | Ya las he puesto así en Santander | Mi mes, Este mes |
| `nv-que[k=mes]` | ¿Por qué este orden? | Mi mes | ¿Por qué este orden? | Mi mes |
| `nv-ah[v=huchas]` | Huchas | Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños, Ahorros › Evolución, Ahorros › Movimientos | Huchas | Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños, Ahorros › Evolución, Ahorros › Movimientos |
| `nv-ah[v=metas]` | Metas | Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños, Ahorros › Evolución, Ahorros › Movimientos | Metas | Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños, Ahorros › Evolución, Ahorros › Movimientos |
| `nv-ah[v=ninos]` | Niños | Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños, Ahorros › Evolución, Ahorros › Movimientos | Niños | Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños, Ahorros › Evolución, Ahorros › Movimientos |
| `nv-ah[v=evolucion]` | Evolución | Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños, Ahorros › Evolución, Ahorros › Movimientos | Evolución | Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños, Ahorros › Evolución, Ahorros › Movimientos |
| `nv-ah[v=movimientos]` | Movimientos | Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños, Ahorros › Evolución, Ahorros › Movimientos | Movimientos | Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños, Ahorros › Evolución, Ahorros › Movimientos |
| `nv-que[k=huchas]` | ¿Por qué hay cinco huchas? | Ahorros › Huchas | ¿Por qué hay cinco huchas? | Ahorros › Huchas |
| `nv-que[k=sobra]` | ¿Qué pasa con lo que sobra? | Ahorros › Huchas | ¿Qué pasa con lo que sobra? | Ahorros › Huchas |
| `meta-nueva` | Añadir meta | Ahorros › Metas, Metas | Añadir meta | Ahorros › Metas, Metas |
| `ir[r=ysi]` | ¿Y si…? | Ahorros › Metas, Metas | ¿Y si…? | Ahorros › Metas, Metas |
| `f-set[v=todos]` | Todos | en 6 sitios: Ahorros › Metas, Ahorros › Movimientos, Configuración… | Todos | en 6 sitios: Ahorros › Metas, Ahorros › Movimientos, Ajustes en detalle… |
| `f-set` | 2027 | Ahorros › Metas, Metas, Extraordinarios › Ingresos | 2027 | Ahorros › Metas, Metas, Movimientos › Ingresos |
| `f-tog[v=llega]` | A tiempo | Ahorros › Metas, Metas | A tiempo | Ahorros › Metas, Metas |
| `f-tog[v=nollega]` | No llega | Ahorros › Metas, Metas | No llega | Ahorros › Metas, Metas |
| `f-tog[v=vencida]` | Sin marcar como pagada | Ahorros › Metas, Metas | Sin marcar como pagada | Ahorros › Metas, Metas |
| `f-tog[v=cumplida]` | Cumplida | Ahorros › Metas, Metas | Cumplida | Ahorros › Metas, Metas |
| `f-set[v=obj]` | Solo Objetivos | Ahorros › Metas, Metas | Solo Objetivos | Ahorros › Metas, Metas |
| `f-set[v=inv]` | También Inversión | Ahorros › Metas, Metas | También Inversión | Ahorros › Metas, Metas |
| `f-set[v=una]` | Una vez | Ahorros › Metas, Metas | Una vez | Ahorros › Metas, Metas |
| `f-set[v=anual]` | Cada año | Ahorros › Metas, Metas | Cada año | Ahorros › Metas, Metas |
| `meta-edit` | Editar | Ahorros › Metas, Metas | Editar | Ahorros › Metas, Metas |
| `meta-pagar` | Marcar pagada | Ahorros › Metas, Metas | Marcar pagada | Ahorros › Metas, Metas |
| `nino-nuevo` | Añadir niño | Ahorros › Niños, Niños | Añadir niño | Ahorros › Niños, Niños |
| `ah-vista[v=meses]` | Mes a mes | Ahorros › Evolución, Ahorro | Mes a mes | Ahorros › Evolución, Ahorro |
| `ah-vista[v=anios]` | Por años | Ahorros › Evolución, Ahorro | Por años | Ahorros › Evolución, Ahorro |
| `ah-quien[v=fam]` | Familia | Ahorros › Evolución, Ahorro | Familia | Ahorros › Evolución, Ahorro |
| `ah-quien[v=A]` | Marta | Ahorros › Evolución, Ahorro | Marta | Ahorros › Evolución, Ahorro |
| `ah-quien[v=B]` | Sergio | Ahorros › Evolución, Ahorro | Sergio | Ahorros › Evolución, Ahorro |
| `ir[r=patrimonio]` | Patrimonio en detalle | Ahorros › Evolución | Patrimonio en detalle | Ahorros › Evolución |
| `extra-tab[v=gastos]` | Gastos | Ahorros › Movimientos, Extraordinarios › Gastos, Extraordinarios › Ingresos, Extraordinarios › Transferencias | Gastos | Ahorros › Movimientos, Movimientos › Gastos, Movimientos › Ingresos, Movimientos › Transferencias |
| `extra-tab[v=ingresos]` | Ingresos | Ahorros › Movimientos, Extraordinarios › Gastos, Extraordinarios › Ingresos, Extraordinarios › Transferencias | Ingresos | Ahorros › Movimientos, Movimientos › Gastos, Movimientos › Ingresos, Movimientos › Transferencias |
| `extra-tab[v=transferencias]` | TransferenciasTransf. | Ahorros › Movimientos, Extraordinarios › Gastos, Extraordinarios › Ingresos, Extraordinarios › Transferencias | TransferenciasTransf. | Ahorros › Movimientos, Movimientos › Gastos, Movimientos › Ingresos, Movimientos › Transferencias |
| `imp-nuevo` | Añadir gasto extraordinario | Ahorros › Movimientos, Extraordinarios › Gastos | Añadir gasto extra | Ahorros › Movimientos, Movimientos › Gastos |
| `anio` | Año anterior | Ahorros › Movimientos, Extraordinarios › Gastos | Año anterior | Ahorros › Movimientos, Movimientos › Gastos |
| `f-set[v=nav]` | 2026 | Ahorros › Movimientos, Extraordinarios › Gastos | 2026 | Ahorros › Movimientos, Movimientos › Gastos |
| `f-tog[v=personales]` | Personales | Ahorros › Movimientos, Extraordinarios › Gastos | Personales | Ahorros › Movimientos, Movimientos › Gastos |
| `f-tog[v=comun]` | Cuenta común | Ahorros › Movimientos, Configuración, Extraordinarios › Gastos | Cuenta común | Ahorros › Movimientos, Ajustes en detalle, Movimientos › Gastos |
| `f-tog[v=emergencia]` | Emergencia | Ahorros › Movimientos, Extraordinarios › Gastos | Emergencia | Ahorros › Movimientos, Movimientos › Gastos |
| `f-tog[v=objetivos]` | Objetivos | Ahorros › Movimientos, Extraordinarios › Gastos | Objetivos | Ahorros › Movimientos, Movimientos › Gastos |
| `f-tog[v=inversion]` | Inversión | Ahorros › Movimientos, Extraordinarios › Gastos | Inversión | Ahorros › Movimientos, Movimientos › Gastos |
| `f-tog[v=real]` | Ocurrido | Ahorros › Movimientos, Extraordinarios › Gastos | Ocurrido | Ahorros › Movimientos, Movimientos › Gastos |
| `f-tog[v=simulado]` | Simulado | Ahorros › Movimientos, Extraordinarios › Gastos | Previsto | Ahorros › Movimientos, Movimientos › Gastos |
| `f-set[v=si]` | Pago de meta | Ahorros › Movimientos, Extraordinarios › Gastos | Pago de meta | Ahorros › Movimientos, Movimientos › Gastos |
| `f-set[v=no]` | Sin meta | Ahorros › Movimientos, Extraordinarios › Gastos | Sin meta | Ahorros › Movimientos, Movimientos › Gastos |
| `aj-ir[r=sec-anexo,cfg=1]` | Nuestras reglasSueldos, gasto de casa, dinero de cada uno, m | Ajustes | Nuestras reglasSueldos, gasto de casa, dinero de cada uno, l | Ajustes |
| `nv-regla` | Ha cambiado algo (sueldo, gasto de casa…)Te guía para crear  | Ajustes | Ha cambiado algo (sueldo, gasto de casa…)Os guía para apunta | Ajustes |
| `aj-ir[r=sec-dom,cfg=1]` | RecibosLo que se cobra en cada cuenta | Ajustes | RecibosLo que se cobra solo en cada cuenta | Ajustes |
| `aj-ir[r=sec-ordenes,cfg=1]` | Transferencias automáticasLas que hace Santander cada mes y  | Ajustes | Transferencias automáticasLas que hace Santander cada mes y  | Ajustes |
| `aj-ir[r=sec-bancos,cfg=1]` | Bancos, intereses e impuestosNombres de vuestros bancos, int | Ajustes | Bancos, intereses e impuestosCómo se llaman vuestros bancos, | Ajustes |
| `aj-ir[r=ysi]` | ¿Y si…?Probad un cambio (sueldo, coche, avería) sin tocar vu | Ajustes | ¿Y si…?Probad un cambio (sueldo, coche, avería) sin tocar vu | Ajustes |
| `aj-ir[r=datos]` | Copias y dispositivosGuardar en iCloud, abrir en otro móvil, | Ajustes | Copias y dispositivosGuardar en iCloud, abrir en otro móvil, | Ajustes |
| `aj-ir[r=aj-guardado]` | Guardado automáticoSin activar · los dos móviles al día, cif | Ajustes | Guardado automáticoSin activar · los dos móviles al día, cif | Ajustes |
| `aj-ir[r=aj-avisos]` | Avisos en el móvilSin activar · recibos, pasos del mes, camb | Ajustes | Avisos en el móvilSin activar · recibos, pasos del mes, camb | Ajustes |
| `aj-ir[r=aj-bloqueo]` | Bloquear con Face IDSin activar | Ajustes | Bloquear con Face IDSin activar | Ajustes |
| `nv-vista[v=sencilla]` | Sencilla | Ajustes | Sencilla | Ajustes |
| `nv-vista[v=completa]` | Completa | Ajustes | Completa | Ajustes |
| `tema[v=claro]` | Claro | Configuración | Claro | Ajustes, Ajustes en detalle |
| `tema[v=oscuro]` | Oscuro | Configuración | Oscuro | Ajustes, Ajustes en detalle |
| `tema[v=sistema]` | Sistema | Configuración | Automático | Ajustes, Ajustes en detalle |
| `estilo[v=menta]` | — | **nuevo** | 1.250 €MentaEl de siempre: verde, tranquilo, títulos con let | Ajustes |
| `estilo[v=papel]` | — | **nuevo** | 1.250 €PapelUn cuaderno de cuentas: crema, tinta azul y esqu | Ajustes |
| `estilo[v=mar]` | — | **nuevo** | 1.250 €MarAzul y redondeado, con títulos gruesos y sin borde | Ajustes |
| `estilo[v=barro]` | — | **nuevo** | 1.250 €BarroCálido, en tonos teja y arena | Ajustes |
| `estilo[v=nitido]` | — | **nuevo** | 1.250 €NítidoLetra más grande y el máximo contraste | Ajustes |
| `aj-ir[r=asistente]` | AsistentePregúntale cómo se hace algo o por vuestras cifras | Ajustes | AsistentePregúntale cómo se hace algo o por vuestras cifras | Ajustes |
| `nv-bienvenida` | Repetir la bienvenidaCinco pantallas para entender la app | Ajustes | Repetir la bienvenidaCinco pantallas para entender la app | Ajustes |
| `aj-ir[r=sec-escenario,cfg=1]` | AvanzadoSupuestos de la bolsa, meses de previsión, margen de | Ajustes | AvanzadoCómo se calcula la bolsa, meses de previsión y marge | Ajustes |
| `paga-repartir` | ¿Lo repartisteis de otra forma? | Registrar, Cierre de mes | ¿Lo repartisteis de otra forma? | Foto de saldos, Cierre de mes |
| `reg-mov[v=1]` | Movido | Registrar, Cierre de mes | Movido | Foto de saldos, Cierre de mes |
| `reg-mov` | Pendiente | Registrar, Cierre de mes | Pendiente | Foto de saldos, Cierre de mes |
| `reg-extra` | Añadir extraordinario | Registrar, Cierre de mes | Añadir un movimiento | Foto de saldos, Cierre de mes |
| `reg-esp[k=fondoPersonalMiembroA]` | Esperado 500 € | Registrar, Cierre de mes | Esperado 500 € | Foto de saldos, Cierre de mes |
| `reg-esp[k=fondoPersonalMiembroB]` | Esperado 880 € | Registrar, Cierre de mes | Esperado 880 € | Foto de saldos, Cierre de mes |
| `reg-esp[k=fondoEmergencia]` | Esperado 9.342 € | Registrar, Cierre de mes | Esperado 9.342 € | Foto de saldos, Cierre de mes |
| `reg-esp[k=fondoObjetivos]` | Esperado 851,98 € | Registrar, Cierre de mes | Esperado 851,98 € | Foto de saldos, Cierre de mes |
| `reg-esp[k=fondoInversion]` | Esperado 6.958,33 € | Registrar, Cierre de mes | Esperado 6.958,33 € | Foto de saldos, Cierre de mes |
| `reg-esp[k=inversionAportado]` | Esperado 6.612 € | Registrar, Cierre de mes | Esperado 6.612 € | Foto de saldos, Cierre de mes |
| `reg-esp[k=comun]` | Esperado 2.410 € | Registrar, Cierre de mes | Esperado 2.410 € | Foto de saldos, Cierre de mes |
| `reg-esp[k=personalA]` | Esperado 256 € | Registrar, Cierre de mes | Esperado 256 € | Foto de saldos, Cierre de mes |
| `reg-esp[k=personalB]` | Esperado 355 € | Registrar, Cierre de mes | Esperado 355 € | Foto de saldos, Cierre de mes |
| `reg-rellenar` | Rellenar vacíos con lo esperado | Registrar, Cierre de mes | Rellenar vacíos con lo esperado | Foto de saldos, Cierre de mes |
| `ing-edit` | 20 novAlquiler de la plaza de garajeSantander Común · periód | Registrar, Cierre de mes, Extraordinarios › Ingresos | 20 novAlquiler de la plaza de garajeSantander Común · periód | Foto de saldos, Cierre de mes, Movimientos › Ingresos |
| `est-ver` | 5 nov 2026La bici vendida sigue en la cuenta común16.342 € | Registrar, Datos, hoja «Corregir medición» | 5 nov 2026La bici vendida sigue en la cuenta común16.342 € | Foto de saldos, Copias y dispositivos, hoja «Corregir foto» |
| `cierre-paso` | 1Saldos | Cierre de mes | 1Saldos | Cierre de mes |
| `cierre-paso[i=1]` | 2Mover dinero | Cierre de mes | 2Mover dinero | Cierre de mes |
| `ia-ajustes` | Ajustes | Asistente | Ajustes | Asistente |
| `ia-guardar-clave` | Guardar y probar | Asistente | Guardar y probar | Asistente |
| `ia-modelos` | Buscar modelos | Asistente | Buscar modelos | Asistente |
| `ia-ej` | ¿Qué tengo que hacer cada mes y en qué orden? | Asistente | ¿Qué tengo que hacer cada mes y en qué orden? | Asistente |
| `ysi-atajo[v=redA]` | Reducción de jornada de Marta | ¿Y si…? | Reducción de jornada de Marta | ¿Y si…? |
| `ysi-atajo[v=redB]` | Reducción de jornada de Sergio | ¿Y si…? | Reducción de jornada de Sergio | ¿Y si…? |
| `ysi-atajo[v=coche]` | Un coche de 15.000 € | ¿Y si…? | Un coche de 15.000 € | ¿Y si…? |
| `ysi-atajo[v=averia]` | Una avería de 3.000 € | ¿Y si…? | Una avería de 3.000 € | ¿Y si…? |
| `ysi-borrar` | Empezar de cero | ¿Y si…? | Empezar de cero | ¿Y si…? |
| `ysi-ver` | Ver qué cambiaría | ¿Y si…? | Ver qué cambiaría | ¿Y si…? |
| `ir-ahorro` | De los 28.211 € que han entrado en 2026, 9.720 € (34 %) han  | Ahorros › Evolución, Resumen completo, Patrimonio | Capacidad de ahorro1.030 €/mes200 € a colchones y 830 € al r | Resumen completo, Patrimonio, Ahorros › Evolución |
| `ir-banda` | Inversión rinde+346 €+5,3 %Vale 6.889 € · aportado 6.543 €Pa | Resumen completo | Inversión rinde+346 €+5,3 %Vale 6.889 € · aportado 6.543 €Pa | Resumen completo |
| `ir-recibos` | diciembre≈ 1.292 €289 € sobre la media · quedan ≈ 55 € | Resumen completo | diciembre≈ 1.292 €289 € sobre la media · quedan ≈ 55 € | Resumen completo |
| `ir[r=este-mes,i=1]` | Cambia 3 órdenes antes del día 2Para el ciclo de enero de 20 | Resumen completo | Cambia 3 transferencias antes del día 2Para el ciclo de ener | Resumen completo |
| `ir[r=extraordinarios,i=1]` | Este mes toca un gasto extraordinario: 350 €Cuando lo paguéi | Resumen completo | Este mes toca un gasto extra: 350 €Cuando lo paguéis, márcal | Resumen completo |
| `anexo-ver` | Ver la vigente | Configuración | Ver las de ahora | Ajustes en detalle |
| `anexo-nueva` | Nueva versión | Configuración | Nueva versión | Ajustes en detalle |
| `rec-mes[d=-1]` | Mes anterior | Configuración | Mes anterior | Ajustes en detalle |
| `rec-mes[d=1]` | Mes siguiente | Configuración | Mes siguiente | Ajustes en detalle |
| `f-tog[v=1]` | Mensual | Configuración | Mensual | Ajustes en detalle |
| `f-tog` | Cada 2 meses | Configuración | Cada 2 meses | Ajustes en detalle |
| `f-set[v=bajo]` | Menos de 20 € | Configuración | Menos de 20 € | Ajustes en detalle |
| `f-set[v=medio]` | De 20 a 100 € | Configuración | De 20 a 100 € | Ajustes en detalle |
| `f-set[v=alto]` | Más de 100 € | Configuración | Más de 100 € | Ajustes en detalle |
| `f-tog[v=personalA]` | Santander Marta | Configuración | Santander Marta | Ajustes en detalle |
| `f-tog[v=personalB]` | Santander Sergio | Configuración | Santander Sergio | Ajustes en detalle |
| `f-tog[v=fijo]` | Importe fijo | Configuración | Importe fijo | Ajustes en detalle |
| `f-tog[v=aproximado]` | Aproximado | Configuración | Aproximado | Ajustes en detalle |
| `f-tog[v=activa]` | Activas | Configuración | Activas | Ajustes en detalle |
| `f-tog[v=terminada]` | Terminadas | Configuración | Terminadas | Ajustes en detalle |
| `f-tog[v=futura]` | Empiezan más adelante | Configuración | Empiezan más adelante | Ajustes en detalle |
| `f-set[v=dia]` | Día | Configuración | Día | Ajustes en detalle |
| `f-set[v=importe]` | Importe (mayor primero) | Configuración | Importe (mayor primero) | Ajustes en detalle |
| `f-set[v=nombre]` | Nombre | Configuración | Nombre | Ajustes en detalle |
| `dom-edit` | Alquiler En eneroDía 1 · Mensual · Santander Común780 € | Configuración, hoja «Martes, 1 de diciembre» | Alquiler En eneroDía 1 · Mensual · Santander Común780 € | Ajustes en detalle, hoja «Martes, 1 de diciembre» |
| `dom-nueva` | Añadir domiciliación | Configuración | Añadir recibo | Ajustes en detalle |
| `ord-modo[v=directo]` | Cada uno a cada fondo | Configuración | Cada uno a cada hucha | Ajustes en detalle |
| `ord-modo[v=comun]` | Todo por la Común | Configuración | Todo por la Común | Ajustes en detalle |
| `ord-copiar` | Copiar las que tocan | Configuración | Copiar las que tocan | Ajustes en detalle |
| `ord-guardar` | Guardar órdenes | Configuración | Guardar transferencias | Ajustes en detalle |
| `inv-titular[v=A]` | Marta | Configuración | Marta | Ajustes en detalle |
| `inv-titular[v=B]` | Sergio | Configuración | Sergio | Ajustes en detalle |
| `inv-titular[v=AB]` | De los dos | Configuración | De los dos | Ajustes en detalle |
| `esc-perfil[v=global]` | Bolsa global6 % al año · volatilidad 15 % | Configuración | Bolsa global6 % al año · sube y baja un 15 % | Ajustes en detalle |
| `esc-perfil[v=mixto]` | Mixto4 % al año · volatilidad 9 % | Configuración | Mixto4 % al año · sube y baja un 9 % | Ajustes en detalle |
| `esc-perfil[v=conservador]` | Conservador2,5 % al año · volatilidad 4 % | Configuración | Conservador2,5 % al año · sube y baja un 4 % | Ajustes en detalle |
| `esc-perfil[v=personal]` | PersonalizadoTus propios supuestos | Configuración | PersonalizadoTus propios supuestos | Ajustes en detalle |
| `descargar` | Descargar .json | Datos | Descargar .json | Copias y dispositivos |
| `copiar` | Copiar contenido | Datos | Copiar contenido | Copias y dispositivos |
| `ejemplo-on` | Ver | Datos | Ver | Copias y dispositivos |
| `ejemplo-reset` | Reiniciar | Datos | Reiniciar | Copias y dispositivos |
| `revisar` | Revisar lo pegado | Datos | Revisar lo pegado | Copias y dispositivos |
| `ing-nuevo` | Añadir ingreso extra | Extraordinarios › Ingresos | Añadir ingreso extra | Movimientos › Ingresos |
| `f-tog[v=ocurrido]` | Ocurrido | Extraordinarios › Ingresos | Ocurrido | Movimientos › Ingresos |
| `f-tog[v=pormover]` | Por mover | Extraordinarios › Ingresos | Por mover | Movimientos › Ingresos |
| `f-tog[v=previsto]` | Previsto | Extraordinarios › Ingresos | Previsto | Movimientos › Ingresos |
| `trf-nueva` | Añadir transferencia | Extraordinarios › Transferencias | Añadir transferencia | Movimientos › Transferencias |
| `trf-edit` | Ahorro extra para las vacaciones10 nov 2026 · Santander Comú | Extraordinarios › Transferencias | Ahorro extra para las vacaciones10 nov 2026 · Santander Comú | Movimientos › Transferencias |
| `sy-empezar` | Empezar en este móvil | Ajustes › Guardado automático | Empezar en este móvil | Ajustes › Guardado automático |
| `sy-unirse` | Unirme con la llave del otro | Ajustes › Guardado automático | Unirme con la llave del otro | Ajustes › Guardado automático |
| `av-persona[v=A]` | Marta | Ajustes › Avisos en el móvil | Marta | Ajustes › Avisos en el móvil |
| `av-persona[v=B]` | Sergio | Ajustes › Avisos en el móvil | Sergio | Ajustes › Avisos en el móvil |
| `av-activar` | Activar avisos | Ajustes › Avisos en el móvil | Activar avisos | Ajustes › Avisos en el móvil |
| `cerrar-sheet` | Cerrar | en 30 sitios: hoja «¿Cómo voy?», hoja «Las etapas», hoja «Editar gasto extraordinario»… | Cerrar | en 30 sitios: hoja «¿Cómo voy?», hoja «Las etapas», hoja «Editar gasto extra»… |
| `cg-guardar` | Guardar | hoja «¿Cómo voy?» | Guardar | hoja «¿Cómo voy?» |
| `imp-tipo[v=real]` | Ocurrido | hoja «Editar gasto extraordinario», hoja «Pagar meta», hoja «Nuevo gasto extraordinario» | Ocurrido | hoja «Editar gasto extra», hoja «Pagar meta», hoja «Nuevo gasto extra» |
| `imp-tipo[v=simulado]` | Simulado (futuro) | hoja «Editar gasto extraordinario», hoja «Pagar meta», hoja «Nuevo gasto extraordinario» | Previsto (futuro) | hoja «Editar gasto extra», hoja «Pagar meta», hoja «Nuevo gasto extra» |
| `imp-mes[d=-1]` | Un mes menos | hoja «Editar gasto extraordinario», hoja «Pagar meta», hoja «Nuevo gasto extraordinario» | Un mes menos | hoja «Editar gasto extra», hoja «Pagar meta», hoja «Nuevo gasto extra» |
| `imp-mes[d=1]` | Un mes más | hoja «Editar gasto extraordinario», hoja «Pagar meta», hoja «Nuevo gasto extraordinario» | Un mes más | hoja «Editar gasto extra», hoja «Pagar meta», hoja «Nuevo gasto extra» |
| `imp-tg[v=individual]` | IndividualLo paga quien lo gasta, de su fondo personal | hoja «Editar gasto extraordinario», hoja «Pagar meta», hoja «Nuevo gasto extraordinario» | IndividualLo paga quien lo gasta, de su colchón | hoja «Editar gasto extra», hoja «Pagar meta», hoja «Nuevo gasto extra» |
| `imp-tg[v=familiarPequeno]` | Familiar pequeñoSale de la cuenta común | hoja «Editar gasto extraordinario», hoja «Pagar meta», hoja «Nuevo gasto extraordinario» | Familiar pequeñoSale de la cuenta común | hoja «Editar gasto extra», hoja «Pagar meta», hoja «Nuevo gasto extra» |
| `imp-tg[v=familiarSerio]` | Familiar imprevisto serioSale del fondo de emergencia | hoja «Editar gasto extraordinario», hoja «Pagar meta», hoja «Nuevo gasto extraordinario» | Familiar imprevisto serioSale de la hucha de emergencia | hoja «Editar gasto extra», hoja «Pagar meta», hoja «Nuevo gasto extra» |
| `imp-tg[v=familiarPrevisto]` | Familiar previstoSale de Objetivos | hoja «Editar gasto extraordinario», hoja «Pagar meta», hoja «Nuevo gasto extraordinario» | Familiar previstoSale de Objetivos | hoja «Editar gasto extra», hoja «Pagar meta», hoja «Nuevo gasto extra» |
| `imp-persona[v=A]` | Marta | hoja «Editar gasto extraordinario», hoja «Pagar meta», hoja «Nuevo gasto extraordinario» | Marta | hoja «Editar gasto extra», hoja «Pagar meta», hoja «Nuevo gasto extra» |
| `imp-persona[v=B]` | Sergio | hoja «Editar gasto extraordinario», hoja «Pagar meta», hoja «Nuevo gasto extraordinario» | Sergio | hoja «Editar gasto extra», hoja «Pagar meta», hoja «Nuevo gasto extra» |
| `org-del` | Quitar cuenta | hoja «Editar gasto extraordinario», hoja «Pagar meta» | Quitar cuenta | hoja «Editar gasto extra», hoja «Pagar meta» |
| `imp-borrar` | Borrar | hoja «Editar gasto extraordinario» | Borrar | hoja «Editar gasto extra» |
| `imp-guardar` | Guardar | hoja «Editar gasto extraordinario», hoja «Pagar meta», hoja «Nuevo gasto extraordinario» | Guardar | hoja «Editar gasto extra», hoja «Pagar meta», hoja «Nuevo gasto extra» |
| `cal-add` | Añadir algo este día | hoja «Martes, 1 de diciembre» | Añadir algo este día | hoja «Martes, 1 de diciembre» |
| `meta-plant` | Vacaciones3.000 € cada verano | hoja «Nueva meta» | Vacaciones3.000 € cada verano | hoja «Nueva meta» |
| `meta-rec` | Una vez | hoja «Nueva meta», hoja «Editar meta» | Una vez | hoja «Nueva meta», hoja «Editar meta» |
| `meta-rec[v=1]` | Cada año | hoja «Nueva meta», hoja «Editar meta» | Cada año | hoja «Nueva meta», hoja «Editar meta» |
| `meta-inv` | Solo Objetivos | hoja «Nueva meta», hoja «Editar meta» | Solo Objetivos | hoja «Nueva meta», hoja «Editar meta» |
| `meta-inv[v=1]` | Objetivos e Inversión | hoja «Nueva meta», hoja «Editar meta» | Objetivos e Inversión | hoja «Nueva meta», hoja «Editar meta» |
| `meta-guardar` | Guardar | hoja «Nueva meta», hoja «Editar meta» | Guardar | hoja «Nueva meta», hoja «Editar meta» |
| `meta-borrar` | Borrar | hoja «Editar meta» | Borrar | hoja «Editar meta» |
| `org-del[i=1]` | Quitar cuenta | hoja «Pagar meta» | Quitar cuenta | hoja «Pagar meta» |
| `nino-titular[v=A]` | Marta | hoja «Nueva cuenta para un niño» | Marta | hoja «Nueva cuenta para un niño» |
| `nino-titular[v=B]` | Sergio | hoja «Nueva cuenta para un niño» | Sergio | hoja «Nueva cuenta para un niño» |
| `nino-perfil[v=global]` | Bolsa global6 % al año · altibajos 15 % | hoja «Nueva cuenta para un niño» | Bolsa global6 % al año · altibajos 15 % | hoja «Nueva cuenta para un niño» |
| `nino-perfil[v=mixto]` | Mixto4 % al año · altibajos 9 % | hoja «Nueva cuenta para un niño» | Mixto4 % al año · altibajos 9 % | hoja «Nueva cuenta para un niño» |
| `nino-perfil[v=conservador]` | Conservador2,5 % al año · altibajos 4 % | hoja «Nueva cuenta para un niño» | Conservador2,5 % al año · altibajos 4 % | hoja «Nueva cuenta para un niño» |
| `nino-perfil[v=personal]` | PersonalizadoTus propios supuestos | hoja «Nueva cuenta para un niño» | PersonalizadoTus propios supuestos | hoja «Nueva cuenta para un niño» |
| `nino-guardar` | Guardar | hoja «Nueva cuenta para un niño» | Guardar | hoja «Nueva cuenta para un niño» |
| `nv-regla-op[v=sueldoA]` | El sueldo de Marta | hoja «¿Qué ha cambiado?» | El sueldo de Marta | hoja «¿Qué ha cambiado?» |
| `nv-regla-op[v=sueldoB]` | El sueldo de Sergio | hoja «¿Qué ha cambiado?» | El sueldo de Sergio | hoja «¿Qué ha cambiado?» |
| `nv-regla-op[v=casa]` | Lo que gastamos en casa | hoja «¿Qué ha cambiado?» | Lo que gastamos en casa | hoja «¿Qué ha cambiado?» |
| `nv-regla-op[v=personal]` | El dinero que se queda cada uno | hoja «¿Qué ha cambiado?» | El dinero que se queda cada uno | hoja «¿Qué ha cambiado?» |
| `nv-regla-op[v=pagas]` | Las pagas extra | hoja «¿Qué ha cambiado?» | Las pagas extra | hoja «¿Qué ha cambiado?» |
| `nv-regla-op[v=otra]` | Otra cosa | hoja «¿Qué ha cambiado?» | Otra cosa | hoja «¿Qué ha cambiado?» |
| `nv-bv-fin` | Saltar | hoja «Bienvenida · 1 de 5» | Saltar | hoja «Bienvenida · 1 de 5» |
| `nv-bv[i=1]` | Siguiente | hoja «Bienvenida · 1 de 5» | Siguiente | hoja «Bienvenida · 1 de 5» |
| `pr-del` | Quitar | hoja «Reparto de la paga extra de sergio» | Quitar | hoja «Reparto de la paga extra de sergio» |
| `pr-prop` | Volver a la propuesta | hoja «Reparto de la paga extra de sergio» | Volver a la propuesta | hoja «Reparto de la paga extra de sergio» |
| `paga-guardar` | Guardar | hoja «Reparto de la paga extra de sergio» | Guardar | hoja «Reparto de la paga extra de sergio» |
| `reg-extra-gasto` | Gasto extraordinarioUna avería, un viaje, el dentista… pagad | hoja «Añadir extraordinario» | Gasto extraUna avería, un viaje, el dentista… pagado desde u | hoja «Añadir un movimiento» |
| `reg-extra-ingreso` | Ingreso extraUna devolución, una venta, un regalo, un bonus… | hoja «Añadir extraordinario» | Ingreso extraUna devolución, una venta, un regalo, un bonus… | hoja «Añadir un movimiento» |
| `reg-extra-trf` | Transferencia entre cuentasDinero que pasáis de una cuenta a | hoja «Añadir extraordinario» | Transferencia entre cuentasDinero que pasáis de una cuenta a | hoja «Añadir un movimiento» |
| `ing-tipo[v=real]` | Ya ha entrado | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» | Ya ha entrado | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» |
| `ing-tipo[v=previsto]` | Previsto | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» | Previsto | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» |
| `ing-tipo[v=periodico]` | Periódico | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» | Periódico | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» |
| `ing-mes[d=-1]` | Un mes menos | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» | Un mes menos | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» |
| `ing-mes[d=1]` | Un mes más | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» | Un mes más | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» |
| `ing-cuenta[v=comun]` | Santander Común | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» | Santander Común | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» |
| `ing-cuenta[v=personalA]` | Santander Marta | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» | Santander Marta | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» |
| `ing-cuenta[v=personalB]` | Santander Sergio | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» | Santander Sergio | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» |
| `ing-rdel` | Quitar | hoja «Editar ingreso periódico» | Quitar | hoja «Editar ingreso periódico» |
| `ing-rprop` | Volver a la propuesta | hoja «Editar ingreso periódico» | Volver a la propuesta | hoja «Editar ingreso periódico» |
| `ing-mejora[v=1]` | Sí, es una mejoraUna venta, algo hecho a propósito. Suma com | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» | Sí, es una mejoraUna venta, algo hecho a propósito. Suma com | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» |
| `ing-mejora` | No, es como nóminaPaga o bonus que ya contabais. El plan tam | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» | No, es como nóminaPaga o bonus que ya contabais. El plan tam | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» |
| `ing-movido[v=1]` | Sí, ya lo he movido | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» | Sí, ya lo he movido | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» |
| `ing-movido` | Todavía no | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» | Todavía no | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» |
| `ing-borrar` | Borrar | hoja «Editar ingreso periódico» | Borrar | hoja «Editar ingreso periódico» |
| `ing-guardar` | Guardar | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» | Guardar | hoja «Editar ingreso periódico», hoja «Nuevo ingreso extra» |
| `est-borrar` | Borrar | hoja «Medición del 5 nov 2026» | Borrar | hoja «Foto de saldos del 5 nov 2026» |
| `est-editar` | Editar | hoja «Medición del 5 nov 2026» | Editar | hoja «Foto de saldos del 5 nov 2026» |
| `anexo-borrar` | Borrar | hoja «Reglas desde el 1 sep 2026» | Borrar | hoja «Reglas desde el 1 sep 2026» |
| `anexo-duplicar` | Usar como base | hoja «Reglas desde el 1 sep 2026» | Usar como base | hoja «Reglas desde el 1 sep 2026» |
| `anexo-editar` | Editar | hoja «Reglas desde el 1 sep 2026» | Editar | hoja «Reglas desde el 1 sep 2026» |
| `anx-modo[v=p]` | % | hoja «Nueva versión del Anexo I», hoja «Corregir versión del Anexo I» | % | hoja «Nueva versión de las reglas», hoja «Corregir estas reglas» |
| `anx-modo[v=e]` | € | hoja «Nueva versión del Anexo I», hoja «Corregir versión del Anexo I» | € | hoja «Nueva versión de las reglas», hoja «Corregir estas reglas» |
| `pg-add` | Añadir paga | hoja «Nueva versión del Anexo I», hoja «Corregir versión del Anexo I» | Añadir paga | hoja «Nueva versión de las reglas», hoja «Corregir estas reglas» |
| `pg-preset` | Junio y diciembre | hoja «Nueva versión del Anexo I», hoja «Corregir versión del Anexo I» | Junio y diciembre | hoja «Nueva versión de las reglas», hoja «Corregir estas reglas» |
| `pg-del` | Quitar paga | hoja «Nueva versión del Anexo I», hoja «Corregir versión del Anexo I» | Quitar paga | hoja «Nueva versión de las reglas», hoja «Corregir estas reglas» |
| `pg-del[i=1]` | Quitar paga | hoja «Nueva versión del Anexo I», hoja «Corregir versión del Anexo I» | Quitar paga | hoja «Nueva versión de las reglas», hoja «Corregir estas reglas» |
| `pg-reparto[v=fase]` | Destino de la fase | hoja «Nueva versión del Anexo I», hoja «Corregir versión del Anexo I» | Destino de la etapa | hoja «Nueva versión de las reglas», hoja «Corregir estas reglas» |
| `pg-reparto[v=porcentajes]` | % de la fase | hoja «Nueva versión del Anexo I», hoja «Corregir versión del Anexo I» | % de la etapa | hoja «Nueva versión de las reglas», hoja «Corregir estas reglas» |
| `anexo-guardar` | Guardar versión | hoja «Nueva versión del Anexo I», hoja «Corregir versión del Anexo I» | Guardar versión | hoja «Nueva versión de las reglas», hoja «Corregir estas reglas» |
| `dom-tipo[v=fijo]` | Fijo | hoja «Editar domiciliación», hoja «Nueva domiciliación» | Fijo | hoja «Editar recibo», hoja «Nuevo recibo» |
| `dom-tipo[v=aproximado]` | Aproximado (luz, gas…) | hoja «Editar domiciliación», hoja «Nueva domiciliación» | Aproximado (luz, gas…) | hoja «Editar recibo», hoja «Nuevo recibo» |
| `dom-cuenta[v=comun]` | Santander Común | hoja «Editar domiciliación», hoja «Nueva domiciliación» | Santander Común | hoja «Editar recibo», hoja «Nuevo recibo» |
| `dom-cuenta[v=personalA]` | Santander Marta | hoja «Editar domiciliación», hoja «Nueva domiciliación» | Santander Marta | hoja «Editar recibo», hoja «Nuevo recibo» |
| `dom-cuenta[v=personalB]` | Santander Sergio | hoja «Editar domiciliación», hoja «Nueva domiciliación» | Santander Sergio | hoja «Editar recibo», hoja «Nuevo recibo» |
| `dom-personal` | De casa | hoja «Editar domiciliación», hoja «Nueva domiciliación» | De casa | hoja «Editar recibo», hoja «Nuevo recibo» |
| `dom-personal[v=1]` | Solo de esta persona | hoja «Editar domiciliación», hoja «Nueva domiciliación» | Solo de esta persona | hoja «Editar recibo», hoja «Nuevo recibo» |
| `dom-borrar` | Borrar | hoja «Editar domiciliación» | Borrar | hoja «Editar recibo» |
| `dom-guardar` | Guardar | hoja «Editar domiciliación», hoja «Nueva domiciliación» | Guardar | hoja «Editar recibo», hoja «Nuevo recibo» |
| `trf-girar` | Intercambiar origen y destino | hoja «Nueva transferencia», hoja «Editar transferencia» | Intercambiar origen y destino | hoja «Nueva transferencia», hoja «Editar transferencia» |
| `trf-guardar` | Guardar | hoja «Nueva transferencia», hoja «Editar transferencia» | Guardar | hoja «Nueva transferencia», hoja «Editar transferencia» |
| `trf-borrar` | Borrar | hoja «Editar transferencia» | Borrar | hoja «Editar transferencia» |
| `sy-camara` | Usar la cámara | hoja «Unirme con la llave» | Usar la cámara | hoja «Unirme con la llave» |
| `sy-unirse-texto` | Unirme | hoja «Unirme con la llave» | Unirme | hoja «Unirme con la llave» |
| `cal-add-op[v=recibo]` | Un recibo domiciliadoSe cobra el día 1, cada mes o cada vari | hoja «¿Qué añadís el 1 de diciembre?» | Un recibo domiciliadoSe cobra el día 1, cada mes o cada vari | hoja «¿Qué añadís el 1 de diciembre?» |
| `cal-add-op[v=gasto]` | Un gasto que no es del día a díaUna avería, un regalo caro,  | hoja «¿Qué añadís el 1 de diciembre?» | Un gasto que no es del día a díaUna avería, un regalo caro,  | hoja «¿Qué añadís el 1 de diciembre?» |
| `cal-add-op[v=ingreso]` | Un ingreso que no es nóminaHacienda, una venta, un regalo | hoja «¿Qué añadís el 1 de diciembre?» | Un ingreso que no es nóminaHacienda, una venta, un regalo | hoja «¿Qué añadís el 1 de diciembre?» |
| `cal-add-op[v=periodico]` | Un ingreso que se repiteUna prestación o un alquiler que ent | hoja «¿Qué añadís el 1 de diciembre?» | Un ingreso que se repiteUna prestación o un alquiler que ent | hoja «¿Qué añadís el 1 de diciembre?» |
| `cal-add-op[v=trf]` | Una transferencia entre vuestras cuentasPor ejemplo, de Emer | hoja «¿Qué añadís el 1 de diciembre?» | Una transferencia entre vuestras cuentasPor ejemplo, de Emer | hoja «¿Qué añadís el 1 de diciembre?» |
| `nv-bv` | Anterior | hoja «Bienvenida · 2 de 5» | Anterior | hoja «Bienvenida · 2 de 5» |
| `est-guardar` | Guardar cambios | hoja «Corregir medición» | Guardar cambios | hoja «Corregir foto» |
| `ir[r=resumen]` | Ver el resumen completo | Hoy | Ver el resumen completo | Hoy |
| `viaje-paso[d=-1]` | Mes anterior | en 8 sitios: Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños… | Mes anterior | en 8 sitios: Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños… |
| `viaje-paso[d=1]` | Mes siguiente | en 8 sitios: Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños… | Mes siguiente | en 8 sitios: Ahorros › Huchas, Ahorros › Metas, Ahorros › Niños… |
