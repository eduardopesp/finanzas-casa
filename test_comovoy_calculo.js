// «¿Cómo voy?»: cálculo con los datos de prueba de data/ejemplo-comovoy.js (hoy = 19 dic 2026). Uso: node test_comovoy_calculo.js
const C = require('./src/core.js');
const { datos } = require('./data/ejemplo-comovoy.js');
let fallos = 0;
const ok = (c, t) => { console.log((c ? 'OK   ' : 'FALLO ') + t); if (!c) fallos++; };
const cerca = (a, b) => Math.abs(a - b) < 0.011;
const norm = (o) => C.normalizar(JSON.parse(JSON.stringify(datos(o)))).datos;
const G = C.cicloGasto(norm(), '2026-12-19');
const co = G.cuentas.comun.med, ed = G.cuentas.personalA.med, ma = G.cuentas.personalB.med;
ok(G.ultimo === '2027-01-04' && G.diasRestanHoy === 16, 'el ciclo acaba el día 4 (4 ene): quedan 16 días');
// Común: manda la caja
ok(co.saldo === 1409 && cerca(G.presupuesto.comun.tope, 1850) && cerca(co.gastado, 987), 'Común: saldo 1.409, tope 1.850, gastado 987');
ok(cerca(co.pendientesCiclo, 780) && co.domiciliasDias.join() === '20,30,2', 'Común: domiciliaciones 780 (días 20, 30 y 2)');
ok(cerca(co.quedaTope, 863) && cerca(co.libreCiclo, 629) && co.manda === 'caja' && cerca(co.puedeGastar, 629), 'Común: quedan 863 del tope, la caja deja 629 → 629 (manda la caja)');
ok(Math.floor(co.porDia) === 39, 'Común: 39 € al día');
// Edu: manda el tope
ok(cerca(G.presupuesto.personalA.tope, 330) && cerca(ed.gastado, 212) && cerca(ed.pendientesCiclo, 60), 'Edu: tope 330, gastado 212, domiciliaciones 60');
ok(cerca(ed.quedaTope, 118) && cerca(ed.libreCiclo, 320) && ed.manda === 'tope' && cerca(ed.puedeGastar, 118), 'Edu: 118 del tope frente a 320 de caja → 118 (manda el tope)');
// María: acabó el ciclo anterior en 338 (positivo): el tope NO baja
const pm = G.presupuesto.personalB;
ok(pm.anterior && pm.anterior.saldo === 338 && pm.anterior.rojo === 0 && pm.anterior.reduccion === 0 && cerca(pm.tope, 330), 'María: la foto del 5 dic es 338 (en positivo): tope 330, no baja');
ok(cerca(ma.gastado, 148) && cerca(ma.pendientesCiclo, 60) && cerca(ma.quedaTope, 182) && cerca(ma.libreCiclo, 130) && ma.manda === 'caja' && cerca(ma.puedeGastar, 130), 'María: quedan 182 del tope frente a 130 de caja → 130 (manda la caja)');
ok(!G.presupuesto.comun.anterior.reduccion && !G.presupuesto.personalA.anterior.reduccion, 'Común y Edu: el tope no baja');
// el número de Hoy: las tres juntas
ok(cerca(G.total.puedeGastar, 629 + 118 + 130) && cerca(G.total.puedeGastar, 877) && cerca(G.total.pendientes, 900), 'Hoy: 877 entre las tres, ya descontados 900 de recibos');
ok(cerca(G.total.porDia, 877 / 16), 'Hoy: el al día sale de la suma (877 entre 16 días)');
// cuenta en números rojos al acabar el ciclo anterior: baja exactamente lo que quedó a deber
const rojo = C.cicloGasto(norm({ mariaFoto: -40 }), '2026-12-19').presupuesto.personalB;
ok(rojo.anterior.rojo === 40 && cerca(rojo.anterior.reduccion, 40) && cerca(rojo.topeBase, 330) && cerca(rojo.tope, 290), 'María con la foto del 5 dic en −40: tope 290 (330 − 40)');
// sin foto de este ciclo no se inventa nada
ok(C.cicloGasto(norm(), '2026-12-19').sinAnterior === undefined, 'ya no hay «sinAnterior»');
// el tope nunca deja la cuenta en rojo: con un recibo grande, manda la caja
const g2 = norm(); g2.domiciliaciones.push({ id: 'a3', concepto: 'Seguro anual', importe: 300, dia: 25, cadaMeses: 1, primerMes: 1, importeTipo: 'fijo', cuenta: 'personalA', guardadoEn: '2026-10-01T09:00:00.000Z' });
const e2 = C.cicloGasto(g2, '2026-12-19').cuentas.personalA.med;
ok(e2.manda === 'caja' && cerca(e2.libreCiclo, 20) && cerca(e2.puedeGastar, 20) && e2.quedaTope > 100, 'Edu con un recibo de 300 más: 380 − 360 = 20, aunque del tope queden 118');
// un recibo que el banco todavía no ha pasado no cuenta como cobrado: el gastado no puede salir negativo
const g4 = norm();
g4.domiciliaciones.push({ id: 'a9', concepto: 'Seguro móvil', importe: 50, dia: 7, cuenta: 'personalA', cadaMeses: 1, primerMes: 1, importeTipo: 'fijo', guardadoEn: '2026-10-01T09:00:00.000Z' });
g4.controles = [{ id: 'c9', fecha: '2026-12-09', cuentas: { personalA: 582 }, nomina: {}, noCobrados: [], nota: '', guardadoEn: '2026-12-09T10:00:00.000Z' }];
const e9 = C.cicloGasto(g4, '2026-12-19').cuentas.personalA.med;
ok(cerca(e9.gastado, 10) && cerca(e9.cobrados, 0) && cerca(e9.pendientesCiclo, 110) && e9.recibosAtrasados.length === 1, 'Si el recibo de 50 del día 7 aún no ha salido (la cuenta solo bajó 10), no cuenta como cobrado: gastado 10, el recibo sigue pendiente');
ok(C.cicloGasto(norm(), '2026-12-02').cambio === true, 'del 1 al 4 no se mide');
ok(C.motivoCiclo(co) === 'caja' && C.motivoCiclo(ed) === 'tope' && C.motivoCiclo(ma) === 'caja', 'Motivo: en la Común y en María manda la caja; en Edu, el tope');
ok(C.motivoCiclo(null) === 'sinMedicion', 'Motivo: una cuenta sin apuntar no tiene motivo');
ok(C.motivoCiclo({ libreCiclo: -12, manda: 'caja', quedaTope: 100, puedeGastar: 0 }) === 'noLlega', 'Motivo: si no caben las domiciliaciones, «no llega»');
ok(C.motivoCiclo({ libreCiclo: 80, manda: 'tope', quedaTope: 0, puedeGastar: 0 }) === 'topeAgotado', 'Motivo: tope gastado del todo');
ok(C.motivoCiclo({ libreCiclo: 0, manda: 'tope', quedaTope: 40, puedeGastar: 0 }) === 'tope', 'Motivo: con la caja a cero pero tope de sobra, manda el tope');
console.log(fallos ? `${fallos} fallos` : 'Todo bien');
process.exit(fallos ? 1 : 0);
