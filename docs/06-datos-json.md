# 6. El archivo de datos (JSON)

Esta parte explica el archivo `.json` para poder leerlo cuando se consultan los datos. Formato `{"formato":"sff-datos","version":3,…}`. Importes en euros; fechas `AAAA-MM-DD`; meses `AAAA-MM`. Miembro A = `miembroA` / `personalA` / `fondoPersonalMiembroA`; miembro B igual con B. Los nombres están en `anexo[].params.familia`.

| Campo | Qué guarda |
|---|---|
| `guardadoEn`, `guardadoPor` | Cuándo y quién guardó la copia. |
| `estados` | Mediciones (saldos registrados). Cada una: `fecha`, `tipo` ("real"), `nota`, `saldos` (fondoPersonalMiembroA, fondoPersonalMiembroB, fondoEmergencia, fondoObjetivos, fondoInversion), `operativos` (comun, personalA, personalB), opcional `inversionAportado`, `nominas` {A, B} (nómina real recibida), `ninos` {idNiño: valor}, `pendientesDeMover`, `cierre` (fecha en que se cerró el mes), `proteccion`. |
| `anexo` | Versiones del Anexo I: `vigenteDesde`, `motivo`, `params` (familia, ingresos, gastoFamiliar, dineroPersonal, fondosPersonales, fondoEmergencia.mesesCobertura, limitesOperativos, porcentajesCapacidadAhorro por fase, pagasExtra). |
| `imprevistos` | Gastos extraordinarios: `tipo` ("real" = ocurrido, "simulado" = futuro), `fecha` (ocurridos) o `mes` (meses desde `mesReferencia`, simulados), `descripcion`, `importe`, `tipoGasto` (individual, familiarPequeno, familiarSerio, familiarPrevisto), `origen` [{cuenta, importe}] (cuentas: personalA, personalB, comun, emergencia, objetivos, inversion), `metaId`/`metaClave` si es el pago de una meta. |
| `ingresosExtra` | Ingresos extra puntuales: `tipo` ("real" o "previsto"), `concepto`, `importe`, `fecha` o `mes`, `cuenta` donde entra, `reparto` [{destino, importe}], `mejora` (true = cuenta como mejora; false = como nómina), `movido`. |
| `ingresosPeriodicos` | Ingresos periódicos: `concepto`, `importe`, `cadaMeses`, `dia`, `desde`, `hasta`, `cuenta`, `reparto`. |
| `transferencias` | Transferencias entre cuentas: `fecha`, `origen`, `destino`, `importe`, `concepto`. Cuentas: comun, personalA, personalB, los fondos, y `nino:<id>` como destino. |
| `controles` | Opcional. Mediciones «¿Cómo voy?» de las cuentas del día a día a mitad de ciclo: `id`, `fecha`, `cuentas` (`comun`, `personalA`, `personalB`; solo las apuntadas), `nomina` ({A: true} si ya había entrado la nómina siguiente), `noCobrados` (ids de recibos que el banco aún no había cobrado), `nota`, `guardadoEn`. No cuentan como foto de saldos. |
| `domiciliaciones` | Recibos: `concepto`, `importe`, `importeTipo` (fijo/aproximado), `dia`, `cadaMeses` (1 mensual, 2 bimestral, 3 trimestral, 6 semestral, 12 anual), `primerMes`, `cuenta`, `desde`, `hasta`. Opcional `personal: true` (solo en cuentas personales): recibo solo de esa persona, no de casa. |
| `ordenesPermanentes` | Órdenes apuntadas: `miembro` (A, B o C = la Común), `destino`, `importe`. |
| `metas` | Metas: `nombre`, `importe`, `fecha` (AAAA-MM), `recurrente` (cada año), `usaInversion`, `proteccion`, `aplicadas`. |
| `ninos` | Cuentas de los niños: `nombre`, `titular` (A/B), `entidad`, `inicio` (AAAA-MM), `horizonte` (años), `perfil`, `aportaciones` [{desde, importe}] (historial de la mensualidad), `extras` [{fecha, importe, concepto}] (aportaciones de fuera). |
| `ajustes` | `mesesAProyectar`, `ordenesDesdeComun` (modo «Todo por la Común»), `escenarioInversion` (perfil de la bolsa), `techoObjetivos`, `margenAproximados`, `ninosEnGasto`, `bancos` ({diario, colchones, metas}: nombres de banco; si falta, Santander, Revolut y Trade Republic), `intereses` ({fondoPersonalMiembroA, fondoPersonalMiembroB, fondoEmergencia, fondoObjetivos}: % bruto al año), `inversionTitular` (A, B o AB; si falta, A), etc. |
| `borrados` | Ids de lo borrado (lápidas) para que no reaparezca al juntar copias. |

Para cifras ya calculadas (proyecciones, medias, metas, niños), usar siempre el «Resumen calculado por la app», no recalcular desde el JSON.


Nota (28 nov 2026): `anexo[].params.gastoFamiliar.domiciliadoMiembroA/B` se conservan en el archivo, pero si hay recibos apuntados la app no los usa: los calcula con la lista de `domiciliaciones` (media al mes de los recibos de casa de cada cuenta personal, en el mes de que se trate).
