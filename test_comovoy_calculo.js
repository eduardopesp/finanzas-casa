// «¿Cómo voy?»: cálculo con los datos reales de Edu (19 dic 2026) y con dos fotos (ciclo anterior). Uso: node test_comovoy_calculo.js
const C = require('./src/core.js');
let fallos = 0;
const ok = (c, t) => { console.log((c ? 'OK   ' : 'FALLO ') + t); if (!c) fallos++; };
const cerca = (a, b) => Math.abs(a - b) < 0.011;
const dom = (id, concepto, importe, dia, cuenta) => ({ id, concepto, importe, dia, cuenta, cadaMeses: 1, primerMes: 1, importeTipo: 'fijo', guardadoEn: '2026-11-01T09:00:00.000Z' });
const ctl = (id, fecha, cuentas) => ({ id, fecha, cuentas, nomina: {}, noCobrados: [], nota: '', guardadoEn: fecha + 'T10:00:00.000Z' });
const foto = (id, fecha, o) => ({ id, fecha, tipo: 'real', nota: '', guardadoEn: fecha + 'T09:00:00.000Z', saldos: { fondoPersonalMiembroA: 0, fondoPersonalMiembroB: 0, fondoEmergencia: 0, fondoObjetivos: 0, fondoInversion: 0 }, inversionAportado: 0, operativos: o });
const base = (estados, controles) => C.normalizar({
  formato: 'sff-datos', version: 3, estados,
  anexo: [{ id: 'anx1', vigenteDesde: '2026-10-01', motivo: 'Vigente', guardadoEn: '2026-10-01T09:00:00.000Z', params: {
    familia: { nombreMiembroA: 'A', nombreMiembroB: 'B' }, ingresos: { miembroA: 2295, miembroB: 1500 },
    gastoFamiliar: { total: 1850, domiciliadoMiembroA: 152, domiciliadoMiembroB: 0 }, dineroPersonal: { limiteMaximoMayorAportante: 330, limiteMinimo: 220 },
    fondosPersonales: { objetivoMiembroA: 1000, objetivoMiembroB: 1000, cuotaMensual: 100 }, fondoEmergencia: { mesesCobertura: 6 }, limitesOperativos: { cuentaComun: 3000, cuentaPersonal: 700 },
    porcentajesCapacidadAhorro: { fase1: { emergencia: 75, objetivos: 16.6667, inversion: 8.3333 }, fase2: { emergencia: 64.2857, objetivos: 28.5714, inversion: 7.1429 }, fase3: { objetivos: 57.1429, inversion: 42.8571 } },
    pagasExtra: { miembroA: [], miembroB: [], personalPct: 0, reparto: 'fase' } } }],
  ajustes: { mesesAProyectar: 36 }, borrados: [], imprevistos: [],
  domiciliaciones: [dom('d1', 'Comedor Pablo', 147.5, 10, 'comun'), dom('d2', 'Material escolar', 19.01, 10, 'comun'), dom('d3', 'SEVIBE', 66.25, 20, 'comun'), dom('d4', 'Famicord', 67, 30, 'comun'), dom('d5', 'Luz', 55, 10, 'personalA'), dom('d6', 'Teléfono', 22, 29, 'personalA'), dom('d7', 'Comunidad', 75, 1, 'personalA')],
  ordenesPermanentes: [{ id: 'o1', miembro: 'A', destino: 'comun', importe: 1813 }, { id: 'o2', miembro: 'B', destino: 'comun', importe: 1280 }, { id: 'o3', miembro: 'C', destino: 'revolut', importe: 1096 }, { id: 'o4', miembro: 'C', destino: 'objetivos', importe: 299 }],
  metas: [], ingresosExtra: [], ingresosPeriodicos: [], transferencias: [], ninos: [], controles }).datos;

// 1) Datos reales de Edu: una sola foto (6 dic), controles del 8, 14 y 19 dic (y el del 29 nov, huérfano)
const d1 = base([foto('e1', '2026-12-06', { comun: 1409.12, personalA: 229.08, personalB: 186.63 })],
  [ctl('c0', '2026-11-29', { personalB: 4 }), ctl('c1', '2026-12-08', { comun: 1274, personalA: 229 }), ctl('c2', '2026-12-14', { comun: 729, personalA: 212 }), ctl('c3', '2026-12-19', { comun: 167, personalA: 102 })]);
const G = C.cicloGasto(d1, '2026-12-19');
const cm = G.cuentas.comun.med, a = G.cuentas.personalA.med;
ok(G.diasVentana === 30 && G.dias === 13, 'ciclo del 6 dic al 5 ene, día 13 de 30');
ok(cerca(G.presupuesto.comun.ventana, 1353.14) && cerca(G.presupuesto.comun.ritmo, 45.10), 'Común: presupuesto 1.353,14 y plan 45,10 €/día');
ok(cerca(cm.pendientesCiclo, 133.25) && cerca(cm.libreCiclo, 33.75), 'Común: 167 − 133,25 de domiciliaciones (SEVIBE y Famicord) = 33,75 libres');
ok(cm.tope === 'caja' && cerca(cm.puedeGastar, 33.75) && cerca(cm.porDia, 1.99) && cm.diasRestan === 17, 'Común: manda la caja; 33,75 entre 17 días = 1,99 €/día');
ok(cerca(cm.quedaPlan, 277.53), 'Común: del plan quedan 277,53 (no manda)');
ok(cm.estado === 'encima', 'Común: 1,99 frente a 45,10 → hay que frenar');
ok(cerca(a.pendientesCiclo, 97) && cerca(a.libreCiclo, 5) && cerca(a.porDia, 0.29), 'A: 102 − 97 (teléfono y comunidad) = 5 libres; 0,29 €/día');
ok(G.cuentas.personalB.med == null && G.cuentas.personalB.hoy.minimo > 0, 'B: sin medición en este ciclo (la del 29 nov es de otro ciclo): solo el mínimo de hoy');
ok(G.sinAnterior === 'primera' && G.presupuesto.comun.anterior === null, 'Una sola foto: no hay ciclo anterior y NO se inventa');
ok(G.cuentas.comun.hoy.cierrePlan === undefined && G.presupuesto.comun.arrastre === undefined, 'Ya no hay «cierre del plan» ni «arrastre» contra el límite operativo');
// la medición del 8 dic: aún quedaba mucho
const m8 = G.cuentas.comun.serie[0];
ok(m8.fecha === '2026-12-08' && cerca(m8.libreCiclo, 1274 - 299.76) && m8.diasRestan === 28, 'la medición del 8 dic se evalúa: libre 974,24 entre 28 días');

// 2) Dos fotos (5 nov y 6 dic): el ciclo anterior se nota. Mismo ciclo, distinto pasado.
const mkDos = (comunNov) => base([foto('e0', '2026-11-05', { comun: comunNov, personalA: 400, personalB: 220 }), foto('e1', '2026-12-06', { comun: 1409.12, personalA: 229.08, personalB: 186.63 })],
  [ctl('c3', '2026-12-19', { comun: 700, personalA: 102 })]);
const dA = mkDos(1500), dB = mkDos(3000);
const A1 = C.cicloGasto(dA, '2026-12-19'), B1 = C.cicloGasto(dB, '2026-12-19');
const sA = A1.presupuesto.comun.anterior, sB = B1.presupuesto.comun.anterior;
ok(sA && sB && A1.sinAnterior === null, 'con dos fotos seguidas hay dato del ciclo anterior');
ok(sA.sobra > sB.sobra, `si el ciclo anterior se gastó de más, sale peor (${sA.sobra} frente a ${sB.sobra})`);
const mA = A1.cuentas.comun.med, mB = B1.cuentas.comun.med;
ok(cerca(mA.quedaPlan - mB.quedaPlan, sA.sobra - sB.sobra), 'la diferencia del ciclo anterior entra en lo que queda del plan');
ok(mA.libreCiclo === mB.libreCiclo, 'la caja no depende del pasado (es lo que hay)');
// 3) Hoy sin medición: no revienta
const G0 = C.cicloGasto(d1, '2026-12-07');
ok(G0.cuentas.comun.med === null && G0.cuentas.comun.hoy.minimo > 0, 'día 7: aún sin medición, solo el mínimo');
// 4) Cambio de ciclo (1 a 4)
ok(C.cicloGasto(d1, '2026-12-02').cambio === true, 'del 1 al 4 no se mide');
console.log(fallos ? `${fallos} fallos` : 'Todo bien');
process.exit(fallos ? 1 : 0);
