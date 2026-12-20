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
// María: el tope baja 80
const pm = G.presupuesto.personalB;
ok(pm.anterior && cerca(pm.anterior.falto, 80) && pm.anterior.cubierto === 0 && cerca(pm.anterior.reduccion, 80), 'María: el ciclo anterior acabó a cero (faltó 80, los ahorros no pusieron nada)');
ok(cerca(pm.topeBase, 330) && cerca(pm.tope, 250), 'María: tope 250 (330 − 80)');
ok(cerca(ma.gastado, 148) && cerca(ma.pendientesCiclo, 60) && cerca(ma.quedaTope, 102) && cerca(ma.libreCiclo, 130) && ma.manda === 'tope' && cerca(ma.puedeGastar, 102), 'María: gastado 148, 102 del tope frente a 130 de caja → 102');
ok(!G.presupuesto.comun.anterior.reduccion && !G.presupuesto.personalA.anterior.reduccion, 'Común y Edu: el tope no baja');
// el número de Hoy: las tres juntas
ok(cerca(G.total.puedeGastar, 629 + 118 + 102) && cerca(G.total.pendientes, 780 + 60 + 60), 'Hoy: 849 entre las tres, ya descontados 900 de recibos');
ok(cerca(G.total.porDia, 849 / 16), 'Hoy: el al día sale de la suma (849 entre 16 días)');
// los ahorros sostuvieron a María: el tope NO baja
const cubierto = C.cicloGasto(norm({ mariaNov: 338, transferencias: [{ id: 't1', fecha: '2026-11-28', origen: 'fondoEmergencia', destino: 'personalB', importe: 80, concepto: 'Para llegar a fin de ciclo' }] }), '2026-12-19');
ok(cubierto.presupuesto.personalB.anterior.cubierto === 80 && cubierto.presupuesto.personalB.anterior.reduccion === 0 && cerca(cubierto.presupuesto.personalB.tope, 330), 'Si los ahorros cubrieron los 80, el tope se queda en 330');
// el tope nunca deja la cuenta en rojo: con un recibo grande, manda la caja
const g2 = norm(); g2.domiciliaciones.push({ id: 'a3', concepto: 'Seguro anual', importe: 300, dia: 25, cadaMeses: 1, primerMes: 1, importeTipo: 'fijo', cuenta: 'personalA', guardadoEn: '2026-10-01T09:00:00.000Z' });
const e2 = C.cicloGasto(g2, '2026-12-19').cuentas.personalA.med;
ok(e2.manda === 'caja' && cerca(e2.libreCiclo, 20) && cerca(e2.puedeGastar, 20) && e2.quedaTope > 100, 'Edu con un recibo de 300 más: 380 − 360 = 20, aunque del tope queden 118');
// una sola foto: no hay ciclo anterior
const d1 = norm(); d1.estados.shift();
const G1 = C.cicloGasto(d1, '2026-12-19');
ok(G1.sinAnterior === 'primera' && G1.presupuesto.personalB.anterior === null && cerca(G1.presupuesto.personalB.tope, 330), 'Con una sola foto no hay ciclo anterior ni se inventa: tope 330');
ok(C.cicloGasto(norm(), '2026-12-02').cambio === true, 'del 1 al 4 no se mide');
console.log(fallos ? `${fallos} fallos` : 'Todo bien');
process.exit(fallos ? 1 : 0);
