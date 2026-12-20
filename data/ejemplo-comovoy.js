// Datos de prueba INVENTADOS de «¿Cómo voy?» (no son los de Edu). Se usan en test_comovoy_calculo.js y para las capturas.
// Hoy = 19 dic 2026. Ciclo del 5 dic al 4 ene.
//   Común: saldo 1.409 · tope 1.850 · gastado 987 · domiciliaciones 780 → 629 (manda la caja)
//   Edu:   saldo 380   · tope 330   · gastado 212 · domiciliaciones 60  → 118 (manda el tope)
//   María: saldo 190   · tope 330 (su cuenta acabó el ciclo anterior en 338, en positivo: el tope no baja) · gastado 148 · domiciliaciones 60 → 130 (manda la caja)
// Con la foto del 5 dic de María en −40 (números rojos), su tope baja a 290.
const dom = (id, concepto, importe, dia, cuenta) => ({ id, concepto, importe, dia, cuenta, cadaMeses: 1, primerMes: 1, importeTipo: 'fijo', guardadoEn: '2026-10-01T09:00:00.000Z' });
const foto = (id, fecha, o) => ({ id, fecha, tipo: 'real', nota: '', guardadoEn: fecha + 'T09:00:00.000Z', saldos: { fondoPersonalMiembroA: 0, fondoPersonalMiembroB: 0, fondoEmergencia: 0, fondoObjetivos: 0, fondoInversion: 0 }, inversionAportado: 0, operativos: o });
function datos(op) {
  op = op || {};
  return {
    formato: 'sff-datos', version: 3,
    estados: [
      foto('e0', '2026-11-05', { comun: 2396, personalA: 592, personalB: 418 }),
      foto('e1', '2026-12-05', { comun: 2396, personalA: 592, personalB: op.mariaFoto != null ? op.mariaFoto : 338 }),
    ],
    anexo: [{ id: 'anx1', vigenteDesde: '2026-10-01', motivo: 'Vigente', guardadoEn: '2026-10-01T09:00:00.000Z', params: {
      familia: { nombreMiembroA: 'Edu', nombreMiembroB: 'María' }, ingresos: { miembroA: 2000, miembroB: 2000 },
      gastoFamiliar: { total: 1850, domiciliadoMiembroA: 0, domiciliadoMiembroB: 0 }, dineroPersonal: { limiteMaximoMayorAportante: 330, limiteMinimo: 220 },
      fondosPersonales: { objetivoMiembroA: 1000, objetivoMiembroB: 1000, cuotaMensual: 100 }, fondoEmergencia: { mesesCobertura: 6 }, limitesOperativos: { cuentaComun: 3000, cuentaPersonal: 700 },
      porcentajesCapacidadAhorro: { fase1: { emergencia: 75, objetivos: 16.6667, inversion: 8.3333 }, fase2: { emergencia: 64.2857, objetivos: 28.5714, inversion: 7.1429 }, fase3: { objetivos: 57.1429, inversion: 42.8571 } },
      pagasExtra: { miembroA: [], miembroB: [], personalPct: 0, reparto: 'fase' } } }],
    ajustes: { mesesAProyectar: 36 }, borrados: [], imprevistos: [],
    domiciliaciones: [
      dom('c1', 'Alquiler', 300, 20, 'comun'), dom('c2', 'Seguro', 280, 30, 'comun'), dom('c3', 'Colegio', 200, 2, 'comun'),
      dom('a1', 'Teléfono', 35, 29, 'personalA'), dom('a2', 'Gimnasio', 25, 1, 'personalA'),
      dom('b1', 'Móvil', 35, 22, 'personalB'), dom('b2', 'Revista', 25, 3, 'personalB')],
    ordenesPermanentes: [], metas: [], ingresosExtra: [], ingresosPeriodicos: [], transferencias: op.transferencias || [], ninos: [],
    controles: [{ id: 'c19', fecha: '2026-12-19', cuentas: { comun: 1409, personalA: 380, personalB: 190 }, nomina: {}, noCobrados: [], nota: '', guardadoEn: '2026-12-19T10:00:00.000Z' }],
  };
}
module.exports = { datos };
