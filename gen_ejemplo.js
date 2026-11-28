// Ejemplo ficticio: Marta (programadora, 12 pagas prorrateadas) y Sergio (administrativo, 14 pagas)
// Sueldos netos de referencia 2026: programador ~32.500 € brutos → ~2.090 €/mes netos en 12 pagas;
// administrativo ~20.000 € brutos → ~1.190 €/mes netos en 14 pagas (pagas en junio y diciembre).
const C = require('./src/core.js');
const p1 = {
  familia: { nombreMiembroA: 'Marta', nombreMiembroB: 'Sergio' },
  ingresos: { miembroA: 2090, miembroB: 1190 },
  gastoFamiliar: { total: 1850, domiciliadoMiembroA: 69, domiciliadoMiembroB: 0 },
  dineroPersonal: { limiteMaximoMayorAportante: 280, limiteMinimo: 180 },
  fondosPersonales: { objetivoMiembroA: 1000, objetivoMiembroB: 1000, cuotaMensual: 100 },
  fondoEmergencia: { mesesCobertura: 6 },
  limitesOperativos: { cuentaComun: 2600, cuentaPersonal: 500 },
  porcentajesCapacidadAhorro: C.PCT_DEF,
  pagasExtra: { miembroA: [], miembroB: [{ mes: 6, importe: 1190 }, { mes: 12, importe: 1190 }], personalPct: 0, reparto: 'fase' },
};
const p2 = C.deepMerge(p1, { ingresos: { miembroA: 2150 } });
p2.pagasExtra = p1.pagasExtra;
const d = C.vacio();
d.guardadoPor = 'Ejemplo'; d.extra = { ejemplo: true };
d.anexo = [
  { id: 'anx_ej_1', vigenteDesde: '2026-03-01', motivo: 'Configuración inicial', guardadoEn: '2026-03-01T09:00:00.000Z', params: p1 },
  { id: 'anx_ej_2', vigenteDesde: '2026-09-01', motivo: 'Revisión salarial de Marta', guardadoEn: '2026-08-25T19:12:00.000Z', params: p2 },
];
const G = '2026-03-01T09:00:00.000Z';
d.domiciliaciones = [
  { id: 'dom_ej_1', concepto: 'Alquiler', importe: 780, dia: 1, cuenta: 'comun', cadaMeses: 1, primerMes: 1, importeTipo: 'fijo', guardadoEn: G },
  { id: 'dom_ej_2', concepto: 'Luz', importe: 62, dia: 8, cuenta: 'comun', cadaMeses: 1, primerMes: 1, importeTipo: 'aproximado', guardadoEn: G },
  { id: 'dom_ej_3', concepto: 'Seguro de hogar', importe: 168, dia: 10, cuenta: 'personalA', cadaMeses: 12, primerMes: 5, importeTipo: 'fijo', guardadoEn: G },
  { id: 'dom_ej_4', concepto: 'Internet y móvil', importe: 55, dia: 12, cuenta: 'personalA', cadaMeses: 1, primerMes: 1, importeTipo: 'fijo', guardadoEn: G },
  { id: 'dom_ej_5', concepto: 'Agua', importe: 45, dia: 15, cuenta: 'comun', cadaMeses: 3, primerMes: 1, importeTipo: 'aproximado', guardadoEn: G },
  { id: 'dom_ej_6', concepto: 'Gas', importe: 88, dia: 22, cuenta: 'comun', cadaMeses: 2, primerMes: 1, importeTipo: 'aproximado', guardadoEn: G },
  { id: 'dom_ej_8', concepto: 'Préstamo del sofá', importe: 60, dia: 18, cuenta: 'comun', cadaMeses: 1, primerMes: 1, importeTipo: 'fijo', desde: '2026-01', hasta: '2026-08', guardadoEn: G },
  { id: 'dom_ej_7', concepto: 'Seguro del coche', importe: 395, dia: 5, cuenta: 'comun', cadaMeses: 12, primerMes: 12, importeTipo: 'fijo', guardadoEn: G },
];
const reales = [
  { id: 'imp_ej_r1', tipo: 'real', fecha: '2026-04-09', descripcion: 'Dentista de Sergio', importe: 140, tipoGasto: 'individual', persona: 'B', origen: [{ cuenta: 'personalB', importe: 140 }] },
  { id: 'imp_ej_r2', tipo: 'real', fecha: '2026-05-23', descripcion: 'Avería del frigorífico', importe: 480, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 480 }] },
  { id: 'imp_ej_r3', tipo: 'real', fecha: '2026-07-28', descripcion: 'Vacaciones en Cantabria', importe: 1050, tipoGasto: 'familiarPrevisto', metaId: 'meta_ej_vac', metaClave: '2026', origen: [{ cuenta: 'objetivos', importe: 750 }, { cuenta: 'comun', importe: 300 }] },
  { id: 'imp_ej_r4', tipo: 'real', fecha: '2026-09-14', descripcion: 'Regalo de boda', importe: 150, tipoGasto: 'familiarPequeno', origen: [{ cuenta: 'comun', importe: 150 }] },
  { id: 'imp_ej_r5', tipo: 'real', fecha: '2026-10-18', descripcion: 'Portátil nuevo de Marta', importe: 600, tipoGasto: 'individual', persona: 'A', origen: [{ cuenta: 'personalA', importe: 600 }] },
  { id: 'imp_ej_r6', tipo: 'real', fecha: '2026-11-12', descripcion: 'ITV y ruedas', importe: 330, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 330 }] },
];
const sims = [
  { id: 'imp_ej_s2', tipo: 'simulado', mes: 2, mesReferencia: '2026-10', guardadoEn: '2026-10-10T21:00:00.000Z', descripcion: 'Regalos de Navidad', importe: 350, tipoGasto: 'familiarPrevisto', origen: [{ cuenta: 'objetivos', importe: 350 }] },
  { id: 'imp_ej_s3', tipo: 'simulado', mes: 4, mesReferencia: '2026-11', guardadoEn: '2026-11-06T20:00:00.000Z', descripcion: 'Gafas de Sergio', importe: 240, tipoGasto: 'individual', persona: 'B', origen: [{ cuenta: 'personalB', importe: 240 }] },
  { id: 'imp_ej_s4', tipo: 'simulado', mes: 5, mesReferencia: '2026-11', guardadoEn: '2026-11-06T20:00:00.000Z', descripcion: 'Embrague del coche', importe: 850, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 850 }] },
];
const meses = ['2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
const ret = [0, 0.025, -0.01, 0.022, 0.015, -0.02, 0.035, 0.02, -0.03];
const comunV = [2150, 2240, 2190, 2310, 2900, 2330, 2380, 2290, 2350];
const pAV = [380, 420, 455, 410, 470, 440, 395, 430, 415];
const pBV = [260, 310, 285, 330, 400, 345, 290, 320, 305];
// ingresos extra: uno ya movido, otro que sigue en la cuenta común y uno previsto
d.ingresosExtra = [
  { id: 'ing_ej_1', tipo: 'real', fecha: '2026-06-28', concepto: 'Devolución de la renta', importe: 410, cuenta: 'personalB', destino: 'fase', reparto: [{ destino: 'fondoEmergencia', importe: 310 }, { destino: 'personalB', importe: 100 }], movido: true, mejora: false, guardadoEn: '2026-06-28T19:00:00.000Z' },
  { id: 'ing_ej_2', tipo: 'real', fecha: '2026-10-24', concepto: 'Venta de la bici', importe: 180, cuenta: 'comun', destino: 'fase', reparto: [{ destino: 'fondoEmergencia', importe: 180 }], movido: false, mejora: true, guardadoEn: '2026-10-24T18:30:00.000Z' },
  { id: 'ing_ej_3', tipo: 'previsto', mes: 7, mesReferencia: '2026-11', concepto: 'Devolución de la renta 2026', importe: 420, cuenta: 'personalB', destino: 'fase', guardadoEn: '2026-11-06T20:10:00.000Z' },
];
d.metas = [
  { id: 'meta_ej_vac', nombre: 'Vacaciones de verano', importe: 1500, fecha: '2026-07', recurrente: true, usaInversion: false, orden: 0, guardadoEn: '2026-03-01T09:30:00.000Z' },
  { id: 'meta_ej_coche', nombre: 'Cambiar de coche', importe: 9000, fecha: '2029-09', recurrente: false, usaInversion: false, orden: 1, guardadoEn: '2026-05-10T20:00:00.000Z' },
  { id: 'meta_ej_piso', nombre: 'Entrada de un piso', importe: 24000, fecha: '2029-09', recurrente: false, usaInversion: true, orden: 2, guardadoEn: '2026-09-21T21:00:00.000Z' },
];
const ESPERA_BICI = 180;
// transferencias puntuales entre cuentas (la última es posterior a la medición de noviembre: queda por apuntar en la siguiente)
const trfs = [
  { id: 'trf_ej_1', fecha: '2026-06-12', origen: 'comun', destino: 'fondoEmergencia', importe: 100, concepto: 'Sobraba en la Común' },
  { id: 'trf_ej_2', fecha: '2026-09-25', origen: 'fondoEmergencia', destino: 'comun', importe: 150, concepto: 'Mes justo: seguro y gasolina' },
  { id: 'trf_ej_3', fecha: '2026-10-27', origen: 'personalA', destino: 'personalB', importe: 50, concepto: 'Marta le pasa a Sergio para el regalo' },
  { id: 'trf_ej_4', fecha: '2026-11-10', origen: 'comun', destino: 'fondoObjetivos', importe: 120, concepto: 'Ahorro extra para las vacaciones' },
].map((x) => C.normTransferencia(Object.assign({ guardadoEn: x.fecha + 'T20:00:00.000Z' }, x)));
// la plaza de garaje que alquilan: 60 € al mes en la cuenta común, que se queda ahí
d.ingresosPeriodicos = [{ id: 'ipe_ej_1', concepto: 'Alquiler de la plaza de garaje', importe: 60, cuenta: 'comun', dia: 20, cadaMeses: 1, primerMes: 9, desde: '2026-09', mejora: false, reparto: [{ destino: 'comun', importe: 60 }], guardadoEn: '2026-09-01T10:00:00.000Z' }];
const garaje = (fecha) => ['2026-09-20', '2026-10-20', '2026-11-20'].filter((f) => f <= fecha).length * 60;
// la gestoría sube el IRPF de Marta desde septiembre: llegan unos 36 € menos que en el Anexo
const NOMINA_MARTA = { 6: 2115, 7: 2112, 8: 2114 };
let menosMarta = 0;
let s = { fondoPersonalMiembroA: 400, fondoPersonalMiembroB: 120, fondoEmergencia: 1800, fondoObjetivos: 250, fondoInversion: 6000 };
let aport = 6000;
let prev = null;
const E = require('./src/engine.js');
meses.forEach((m, i) => {
  const fecha = m + '-05';
  let pend = null;
  const adj = { comun: 0, personalA: 0, personalB: 0 };
  if (i > 0) {
    const pr = C.proyectarMeses(d, s, C.addMonths(m, -1), 1, [])[0];
    s = pr.saldos;
    aport += pr.aportaciones.fondoInversion.total + (pr.pagas || []).reduce((a, x) => a + (x.aFondos.fondoInversion || 0), 0);
    const exc = C.excedentesDe(d, prev);
    if (exc.total > 0) { s[exc.fondoDestino] += exc.total; if (exc.fondoDestino === 'fondoInversion') aport += exc.total; }
    d.ingresosExtra.filter((x) => x.tipo === 'real' && x.fecha > prev.fecha && x.fecha <= fecha).forEach((x) => {
      const pt = C.partesIngreso(C.normIngreso(x), exc.fondoDestino);
      if (x.movido) Object.keys(pt.aFondos).forEach((f) => { s[f] += pt.aFondos[f]; if (f === 'fondoInversion') aport += pt.aFondos[f]; });
      else pend = [{ ref: 'ing:' + x.id, tipo: 'ingreso', concepto: x.concepto, cuenta: x.cuenta, importe: pt.enFondos, aFondos: pt.aFondos }];
    });
    trfs.filter((t) => t.fecha > prev.fecha && t.fecha <= fecha).forEach((t) => {
      if (C.esFondo(t.origen)) s[t.origen] -= t.importe; else adj[t.origen] -= t.importe;
      if (C.esFondo(t.destino)) s[t.destino] += t.importe; else adj[t.destino] += t.importe;
    });
    reales.filter((r) => r.fecha > prev.fecha && r.fecha <= fecha).forEach((r) => r.origen.forEach((o) => { if (o.cuenta !== 'comun') s = E.aplicarEvento(s, { fondo: o.cuenta, importe: o.importe }); if (o.cuenta === 'inversion') aport -= o.importe; }));
    s.fondoInversion = s.fondoInversion * (1 + ret[i]);
    s.fondoObjetivos = s.fondoObjetivos * 1.0016;
  }
  C.FONDOS.forEach((f) => (s[f] = C.r2(s[f])));
  aport = C.r2(aport);
  if (NOMINA_MARTA[i]) menosMarta += 2150 - NOMINA_MARTA[i];
  const est = { id: 'est_ej_' + m.replace('-', '_'), fecha, tipo: 'real', nota: i === 0 ? 'Primera medición' : i === 4 ? 'Con la paga de junio de Sergio ya repartida' : i === 8 ? 'La bici vendida sigue en la cuenta común' : '', guardadoEn: fecha + 'T08:30:00.000Z', saldos: { ...s }, inversionAportado: aport, operativos: { comun: C.r2(comunV[i] + (pend ? ESPERA_BICI : 0) + garaje(fecha) + adj.comun), personalA: C.r2(pAV[i] - menosMarta + adj.personalA), personalB: C.r2(pBV[i] + adj.personalB) } };
  if (NOMINA_MARTA[i]) est.nominas = { A: NOMINA_MARTA[i] };
  if (pend) est.pendientesDeMover = pend;
  d.estados.push(est); prev = est;
});
d.transferencias = trfs;
d.imprevistos = [...reales.map((x) => ({ ...x, guardadoEn: x.fecha + 'T20:00:00.000Z' })), ...sims].map((x) => C.normImprevisto(x));
const oct = d.estados[7];
const nov = C.ordenesDe(C.paramsCiclo(d, '2026-11'), oct.saldos).mapa;
d.ordenesPermanentes = Object.entries(nov).map(([k, v]) => ({ id: 'ord_' + k.replace('.', '_'), miembro: k[0], destino: k.slice(2), importe: k === 'B.trInversion' ? v + 5 : v, guardadoEn: '2026-10-30T21:00:00.000Z' }));
d.ajustes = { mesesAProyectar: 36, margenAproximados: 15, techoObjetivos: 12000, escenarioInversion: { perfil: 'global', rentabilidad: 6, volatilidad: 15 }, ordenesDesdeComun: true, bancos: { diario: 'Santander', colchones: 'Revolut', metas: 'Trade Republic' } };
// todo por la Común: mismos totales, otro camino
{ const m = C.convertirOrdenesGuardadas(d.ordenesPermanentes, true); if (m) d.ordenesPermanentes = Object.entries(m).map(([k, v]) => ({ id: 'ord_' + k.replace('.', '_'), miembro: k[0], destino: k.slice(2), importe: C.r2(v), guardadoEn: '2026-10-30T21:00:00.000Z' })); }
const out = C.serializar(d, 'Ejemplo');
out.guardadoEn = '2026-11-16T10:00:00.000Z';
require('fs').writeFileSync('./data/ejemplo.json', JSON.stringify(out, null, 1));
const n = C.normalizar(JSON.stringify(out)).datos;
const A = C.analizar(n, '2026-11-22');
console.log(d.estados.map((e) => e.fecha + ' ' + C.totalFondos(e.saldos) + ' ' + JSON.stringify(e.saldos)).join('\n'));
console.log('fase', A.fase, 'capacidad', A.capacidad, 'objE', A.objetivoEmergencia, 'hitos', JSON.stringify(A.hitos), 'sin', JSON.stringify(A.hitosSin), 'retraso', A.retrasoEmergencia);
console.log('plan', A.plan.puntos.map((p) => p.mes.slice(5) + ':' + Math.round(p.dif)).join(' '));
console.log('avisos', A.avisos.map((a) => a.titulo));
console.log('gastos mes/prox', A.gastosEsteMes.map((i) => i.descripcion), A.gastosProximoMes.map((i) => i.descripcion));
console.log('inversion', JSON.stringify(A.inversion));
console.log('sobrantes', A.sobrantes.map((x) => x.mes.slice(5) + ':' + Math.round(x.total) + '(' + Object.values(x.cuentas).map(Math.round).join('/') + ')').join(' '), 'media', A.sobranteMedia);
console.log('porMover', JSON.stringify(A.porMover));
console.log('metas', A.metas.porMeta.map((x) => x.meta.nombre + ' ' + (x.proxima ? `${x.proxima.mes} obj ${x.proxima.deObj} inv ${x.proxima.deInv} falta ${x.proxima.falta} llega ${x.proxima.llega} realista ${x.proxima.fechaRealista} cuota ${x.proxima.cuotaExtra} tras ${x.proxima.traspasoMes} apart ${x.proxima.apartadoObj}/${x.proxima.apartadoInv}` : 'sin próxima') + ' venc ' + x.vencidas.length).join('\n  '), 'comprometido', A.metas.comprometido, 'libre', A.metas.libre, 'exceso', A.metas.exceso);
console.log('cascada', JSON.stringify(A.plan.cascada));
console.log('nomina sob', JSON.stringify(A.sobrante.nomina), 'avisos', A.avisos.filter((a) => a.clave === 'nomina').map((a) => a.titulo));
console.log('ordenes', JSON.stringify(A.ordenes.mapa), JSON.stringify(A.ordenes.ayuda));
['2026-07-20', '2026-10-20'].forEach((f) => { const v = C.vistaEnFecha(n, f); const Av = C.analizar(v, f); console.log('VISTA', f, 'estados', v.estados.length, 'imp', v.imprevistos.map((i) => i.descripcion), 'anexo', v.anexo.length, 'pat', Av.patrimonio, 'hito', JSON.stringify(Av.proximoHito), 'avisos', Av.avisos.map((a) => a.titulo)); });
