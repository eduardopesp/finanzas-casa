const C = require('./src/core.js');
const E = require('./src/engine.js');
const fs = require('fs');
const raw = fs.readFileSync('./data/real.json','utf8');
const {datos, notas} = C.normalizar(raw);
console.log('notas', notas);
console.log('imprevistos', JSON.stringify(datos.imprevistos));
const A = C.analizar(datos, '2026-11-22');
console.log('fase', A.fase, A.faseInfo, 'base', A.base);
console.log('patrimonio', A.patrimonio, 'cobertura', A.cobertura.toFixed(2), '/', A.coberturaObjetivo, 'capacidad', A.capacidad);
console.log('objetivoEmergencia', A.objetivoEmergencia);
console.log('hitos', JSON.stringify(A.hitos), 'sin', JSON.stringify(A.hitosSin), 'retraso', A.retrasoEmergencia);
console.log('proximoHito', A.proximoHito, 'cambioFase', A.cambioFase);
console.log('cicloOrdenes', A.cicloOrdenes, A.ordenes.mapa, A.ordenes.totalA, A.ordenes.totalB);
console.log('excedentes', JSON.stringify(A.excedentes));
console.log('cambiosFuturos', JSON.stringify(A.cambiosFuturos, null, 0));
console.log('avisos', A.avisos.map(a=>a.nivel+': '+a.titulo));
// cross-check against engine.proyectar with a single config (version 2 rules for all months)
const p2 = datos.anexo[1].params;
const cfg = Object.assign(JSON.parse(JSON.stringify(p2)), {saldosActuales: datos.estados[0].saldos, simulacion:{mesesAProyectar:36, eventos:[{mes:9,fondo:'emergencia',importe:1500}]}});
const ref = E.proyectar(cfg);
let maxd=0; ref.forEach((s,i)=>{ C.FONDOS.forEach(f=>{ maxd=Math.max(maxd, Math.abs(s.saldos[f]-A.proy[i].saldos[f])); }); });
console.log('max diff vs engine.proyectar', maxd);
// sums: each member contributes exactly nómina
A.proy.forEach(p=>{ const ap=p.aportaciones; const a=ap.gasto.aportacionA+ap.dineroPersonal.A+ap.aportacionPersonalA+ap.fondoEmergencia.a+ap.fondoObjetivos.a+ap.fondoInversion.a; if (a!==p.params.ingresos.miembroA) console.log('MISMATCH', p.mes); });
// serialize & re-normalize round trip
const ser = C.serializar(datos);
console.log('ser eventos', JSON.stringify(ser.ajustes.eventos));
const again = C.normalizar(JSON.stringify(ser)).datos;
console.log('roundtrip imprevistos', again.imprevistos.length, 'estados', again.estados.length, 'anexo', again.anexo.length, 'borrados', again.borrados.length);
// merge with itself -> no changes
const m = C.fusionar(datos, again);
console.log('merge', m.resumen, C.contar(m.datos));
// ---- pagas y domiciliaciones ----
const d2 = C.clone(datos);
d2.anexo[1].params.pagasExtra = C.normPagas({ miembroA: [{ mes: 6, importe: 2295 }, { mes: 12, importe: 2295 }], miembroB: [{ mes: 12, importe: 1500 }] });
const A2 = C.analizar(d2, '2026-11-22');
const ene = A2.proy.find(p => p.mes === '2027-01'), jul = A2.proy.find(p => p.mes === '2027-07');
console.log('PAGAS ene27', JSON.stringify(ene.pagas), 'jul27', JSON.stringify(jul.pagas));
const sinP = A.proy.find(p => p.mes === '2027-01');
console.log('emergencia ene27 sin/con pagas', sinP.saldos.fondoEmergencia, ene.saldos.fondoEmergencia, 'dif', ene.saldos.fondoEmergencia - sinP.saldos.fondoEmergencia);
console.log('hitos con pagas', JSON.stringify(A2.hitos), 'avisos', A2.avisos.map(a => a.titulo));
d2.anexo[1].params.pagasExtra.reparto = 'porcentajes'; d2.anexo[1].params.pagasExtra.personalPct = 10;
const A3 = C.analizar(d2, '2026-11-22');
const e3 = A3.proy.find(p => p.mes === '2027-01').pagas;
console.log('PAGAS % y 10 % personal', JSON.stringify(e3), 'cuadra', e3.every(x => Math.abs(x.personal + Object.values(x.aFondos).reduce((a,b)=>a+b,0) - x.importe) < 0.001));
d2.domiciliaciones = C.normalizar(JSON.stringify(Object.assign(C.serializar(d2), { domiciliaciones: [
  { id: 'd1', concepto: 'Gas', importe: 90, dia: 20, cuenta: 'comun', cadaMeses: 2, primerMes: 1, importeTipo: 'aproximado' },
  { id: 'd2', concepto: 'Seguro hogar', importe: 420, dia: 10, cuenta: 'personalA', cadaMeses: 12, primerMes: 12 },
  { id: 'd3', concepto: 'Luz', importe: 70, dia: 8, cuenta: 'comun', importeTipo: 'aproximado' } ] }))).datos.domiciliaciones;
console.log('recibos ene/feb/dic', C.recibosMes(d2, '2027-01').map(x => x.concepto + ' ' + x.prudente), C.recibosMes(d2, '2027-02').map(x => x.concepto), C.recibosMes(d2, '2026-12').map(x => x.concepto));
console.log('equivalente', C.equivalenteMensual(d2), 'pendientes 5 ene', JSON.stringify(require('./src/core.js').pendientesTrasDia ? 'n/a' : ''));
const A4 = C.analizar(d2, '2026-11-22');
console.log('avisos dom', A4.avisos.filter(a => a.clave === 'recibos' || /Domiciliaciones/.test(a.titulo)).map(a => a.titulo + ' | ' + a.texto + ' ' + JSON.stringify(a.lineas || [])));
