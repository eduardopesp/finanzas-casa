// Ejemplos ficticios: varias familias con historias distintas. Todos terminan con la medición del 5 de noviembre de 2026.
// Las rentabilidades de bolsa son inventadas (parecidas en forma a las de esos años), no datos reales.
const fs = require('fs');
const C = require('./src/core.js');
const E = require('./src/engine.js');
const r2 = C.r2;

/** Pasa las órdenes guardadas al modo «Todo por la Común» (mismos totales, otro camino) */
function porComun(ordenes, prefijo) {
  const m = C.convertirOrdenesGuardadas(ordenes, true);
  if (!m) return ordenes;
  const g = (ordenes[0] && ordenes[0].guardadoEn) || '2026-10-30T21:00:00.000Z';
  return Object.entries(m).map(([k, v]) => ({ id: prefijo + k.replace('.', '_'), miembro: k[0], destino: k.slice(2), importe: r2(v), guardadoEn: g }));
}

function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const MEDIA = { 2019: 0.012, 2020: 0.006, 2021: 0.02, 2022: -0.011, 2023: 0.014, 2024: 0.017, 2025: 0.006, 2026: 0.004 };
const SALTOS = { '2020-02': -0.07, '2020-03': -0.12, '2020-04': 0.09, '2020-05': 0.04, '2022-06': -0.07, '2022-09': -0.05, '2022-10': 0.06, '2025-04': -0.07, '2025-05': 0.05, '2026-11': -0.03 };
const FACTOR = { global: 1, mixto: 0.55, conservador: 0.25 };

function params(o) {
  const base = {
    familia: o.familia,
    ingresos: o.ingresos,
    gastoFamiliar: { total: o.gasto, domiciliadoMiembroA: 0, domiciliadoMiembroB: 0 },
    dineroPersonal: { limiteMaximoMayorAportante: o.dp[0], limiteMinimo: o.dp[1] },
    fondosPersonales: { objetivoMiembroA: o.fp[0], objetivoMiembroB: o.fp[1], cuotaMensual: o.fp[2] },
    fondoEmergencia: { mesesCobertura: o.meses || 6 },
    limitesOperativos: { cuentaComun: o.lim[0], cuentaPersonal: o.lim[1] },
    porcentajesCapacidadAhorro: o.pct || C.PCT_DEF,
    pagasExtra: { miembroA: o.pagasA || [], miembroB: o.pagasB || [], personalPct: o.pagaPct || 0, reparto: o.pagaReparto || 'fase' },
  };
  return JSON.parse(JSON.stringify(base));
}
const mesesEntre = (a, b) => { const out = []; for (let m = a; m <= b; m = C.addMonths(m, 1)) out.push(m); return out; };

function simular(sp) {
  const rnd = rng(sp.seed);
  const d = C.vacio();
  // los intereses de las huchas entran en la historia simulada (proyectarMeses los lee de los ajustes)
  if (sp.ajustes && sp.ajustes.intereses) d.ajustes.intereses = sp.ajustes.intereses;
  d.guardadoPor = 'Ejemplo';
  d.extra = { ejemplo: true, ejemploId: sp.id };
  const G0 = sp.inicio + '-01T09:00:00.000Z';
  d.domiciliaciones = sp.doms.map((x, i) => Object.assign({ id: `dom_${sp.id}_${i + 1}`, cadaMeses: 1, primerMes: 1, importeTipo: 'fijo', guardadoEn: (x.desde || sp.inicio) + '-01T09:00:00.000Z' }, x));
  // lo domiciliado en las cuentas personales sale de las domiciliaciones activas en cada versión del Anexo
  const domEn = (cuenta, ym) => r2(d.domiciliaciones.filter((x) => x.cuenta === cuenta && (!x.desde || ym >= x.desde) && (!x.hasta || ym <= x.hasta)).reduce((a, x) => a + x.importe / x.cadaMeses, 0));
  d.anexo = sp.anexos.map((a, i) => {
    const p = params(a.p);
    const ym = a.desde.slice(0, 7);
    p.gastoFamiliar.domiciliadoMiembroA = domEn('personalA', ym);
    p.gastoFamiliar.domiciliadoMiembroB = domEn('personalB', ym);
    return { id: `anx_${sp.id}_${i + 1}`, vigenteDesde: a.desde, motivo: a.motivo, guardadoEn: a.desde + 'T09:00:00.000Z', params: p };
  });
  d.metas = sp.metas.map((m, i) => { const x = Object.assign({ orden: i, recurrente: false, usaInversion: false }, m); x.guardadoEn = (m.creada || sp.inicio) + '-01T20:00:00.000Z'; delete x.creada; return x; });
  d.ingresosExtra = (sp.ingresos || []).map((x, i) => Object.assign({ id: `ing_${sp.id}_${i + 1}`, destino: 'fase', movido: true, guardadoEn: (x.fecha || '2026-11-01') + 'T19:00:00.000Z' }, x));
  d.ingresosPeriodicos = (sp.periodicos || []).map((x, i) => Object.assign({ id: `ipe_${sp.id}_${i + 1}`, cadaMeses: 1, primerMes: 1, mejora: false, movidoHasta: '2026-11', guardadoEn: x.desde + '-01T10:00:00.000Z' }, x));
  // cuentas de los niños (Trade Republic) y transferencias puntuales entre cuentas
  const kids = (sp.ninos || []).map((k) => C.normNino(Object.assign({ entidad: (sp.ajustes && sp.ajustes.bancos && sp.ajustes.bancos.metas) || 'Trade Republic' }, k)));
  const trfs = (sp.transf || []).map((x, i) => C.normTransferencia(Object.assign({ id: `trf_${sp.id}_${i + 1}`, guardadoEn: x.fecha + 'T20:00:00.000Z' }, x)));
  const kv = {};
  const reales = (sp.reales || []).map((x, i) => Object.assign({ id: `imp_${sp.id}_r${i + 1}`, tipo: 'real' }, x));
  const pagosMeta = sp.pagosMeta || [];
  const meses = mesesEntre(sp.inicio, '2026-11');
  const perfil = (sp.ajustes && sp.ajustes.escenarioInversion && sp.ajustes.escenarioInversion.perfil) || 'global';
  let s = Object.assign({ fondoPersonalMiembroA: 0, fondoPersonalMiembroB: 0, fondoEmergencia: 0, fondoObjetivos: 0, fondoInversion: 0 }, sp.saldos0);
  let aport = sp.aport0 != null ? sp.aport0 : s.fondoInversion;
  let prev = null;
  const prot = sp.proteccion || null;
  const metaProt = prot ? d.metas.find((m) => m.id === prot.metaId) : null;
  const ruido = (base, amp) => Math.round(base + (rnd() - 0.5) * 2 * amp);
  const periodicos = d.ingresosPeriodicos.map((t) => C.expandirPeriodico(C.normPeriodico(t), '2026-11-05', '2026-11')).flat();
  meses.forEach((m, i) => {
    const fecha = m + '-05';
    let pend = null, protEst = null, rb = 0;
    const adjOp = { comun: 0, personalA: 0, personalB: 0 };
    if (i > 0) {
      const pr = C.proyectarMeses(d, s, C.addMonths(m, -1), 1, [])[0];
      s = Object.assign({}, pr.saldos);
      const apInv = pr.aportaciones.fondoInversion.total;
      const pagaInv = (pr.pagas || []).reduce((a, x) => a + (x.aFondos.fondoInversion || 0), 0);
      aport += apInv + pagaInv;
      // meta protegida: lo que iba a Inversión (órdenes y pagas) va a Objetivos
      if (metaProt && m >= prot.desde && m <= metaProt.fecha) {
        const t = r2(apInv + pagaInv);
        if (t > 0) { s.fondoInversion -= t; s.fondoObjetivos += t; aport -= t; protEst = [Object.assign({ metaId: metaProt.id, importe: r2(apInv) }, pagaInv > 0 ? { paga: r2(pagaInv) } : {})]; }
        const v = (prot.ventas || {})[m];
        if (v) { const parte = aport * (v / Math.max(1, s.fondoInversion)); s.fondoInversion -= v; s.fondoObjetivos += v; aport -= parte; }
      }
      const exc = C.excedentesDe(d, prev);
      if (exc.total > 0) { s[exc.fondoDestino] += exc.total; if (exc.fondoDestino === 'fondoInversion') aport += exc.total; }
      const entre = (f) => f > prev.fecha && f <= fecha;
      d.ingresosExtra.filter((x) => x.tipo === 'real' && entre(x.fecha)).concat(periodicos.filter((x) => x.tipo === 'real' && entre(x.fecha))).forEach((x) => {
        const pt = C.partesIngreso(x.periodico ? x : C.normIngreso(x), exc.fondoDestino);
        if (x.movido !== false) Object.keys(pt.aFondos).forEach((f) => { s[f] += pt.aFondos[f]; if (f === 'fondoInversion') aport += pt.aFondos[f]; });
        else if (pt.enFondos > 0) pend = [{ ref: 'ing:' + x.id, tipo: 'ingreso', concepto: x.concepto, cuenta: x.cuenta, importe: pt.enFondos, aFondos: pt.aFondos }];
      });
      // transferencias entre cuentas ocurridas entre las dos mediciones
      trfs.filter((t) => entre(t.fecha)).forEach((t) => {
        if (C.esFondo(t.origen)) { s[t.origen] -= t.importe; if (t.origen === 'fondoInversion') aport -= t.importe; } else if (C.esOper(t.origen)) adjOp[t.origen] -= t.importe;
        if (C.esFondo(t.destino)) { s[t.destino] += t.importe; if (t.destino === 'fondoInversion') aport += t.importe; } else if (C.esOper(t.destino)) adjOp[t.destino] += t.importe;
      });
      // pagos de metas: primero Objetivos, después Inversión si la meta lo permite, y lo que falte de la Común
      pagosMeta.filter((p) => entre(p.fecha)).forEach((p) => {
        const meta = d.metas.find((x) => x.id === p.metaId);
        let resto = p.importe;
        const origen = [];
        const deObj = r2(Math.min(resto, Math.max(0, s.fondoObjetivos)));
        if (deObj > 0) { origen.push({ cuenta: 'objetivos', importe: deObj }); resto = r2(resto - deObj); }
        if (resto > 0 && meta.usaInversion) { const deInv = r2(Math.min(resto, Math.max(0, s.fondoInversion))); if (deInv > 0) { origen.push({ cuenta: 'inversion', importe: deInv }); resto = r2(resto - deInv); } }
        if (resto > 0) origen.push({ cuenta: 'comun', importe: resto });
        reales.push({ id: `imp_${sp.id}_m${reales.length + 1}`, tipo: 'real', fecha: p.fecha, descripcion: p.descripcion || meta.nombre, importe: p.importe, tipoGasto: 'familiarPrevisto', metaId: meta.id, metaClave: meta.recurrente ? p.fecha.slice(0, 4) : meta.fecha, origen, aplicadoMeta: true });
      });
      reales.filter((r) => entre(r.fecha)).forEach((r) => r.origen.forEach((o) => {
        if (o.cuenta !== 'comun') s = E.aplicarEvento(s, { fondo: o.cuenta, importe: o.importe });
        if (o.cuenta === 'inversion') aport -= o.importe * Math.min(1, aport / Math.max(1, s.fondoInversion + o.importe));
      }));
      rb = SALTOS[m] != null ? SALTOS[m] : (MEDIA[+m.slice(0, 4)] || 0.005) + (rnd() - 0.5) * 0.04;
      s.fondoInversion = s.fondoInversion * (1 + rb * (FACTOR[perfil] || 1));
      s.fondoObjetivos = s.fondoObjetivos * 1.0015;
    }
    C.FONDOS.forEach((f) => (s[f] = r2(Math.max(0, s[f]))));
    aport = r2(Math.max(0, aport));
    const op = sp.op(m, i, ruido);
    const est = { id: `est_${sp.id}_${m.replace('-', '_')}`, fecha, tipo: 'real', nota: (sp.notas || {})[m] || (i === 0 ? 'Primera medición' : ''), guardadoEn: fecha + 'T08:30:00.000Z', saldos: Object.assign({}, s), operativos: { comun: r2(op[0] + adjOp.comun), personalA: r2(op[1] + adjOp.personalA), personalB: r2(op[2] + adjOp.personalB) } };
    // valor de la cuenta de cada niño: lo que tenía, con su rentabilidad, más lo aportado ese mes
    kids.forEach((k) => {
      if (m < k.inicio) return;
      const antes = fecha > '0' && prev ? prev.fecha : '0000-00-00';
      const extra = k.extras.filter((e) => e.fecha > antes && e.fecha <= fecha).reduce((a, e) => a + e.importe, 0)
        + trfs.filter((t) => t.destino === 'nino:' + k.id && t.fecha > antes && t.fecha <= fecha).reduce((a, t) => a + t.importe, 0);
      kv[k.id] = (kv[k.id] || 0) * (1 + rb * (FACTOR[k.perfil] || 1)) + C.aportacionNinoEn(k, m) + extra;
      (est.ninos = est.ninos || {})[k.id] = r2(kv[k.id]);
    });
    if (aport > 0 || s.fondoInversion > 0) est.inversionAportado = aport;
    const nom = sp.nominas ? sp.nominas(m, rnd) : null;
    if (nom) est.nominas = nom;
    if (pend) est.pendientesDeMover = pend;
    if (protEst) est.proteccion = protEst;
    d.estados.push(est);
    prev = est;
  });
  d.imprevistos = reales.map((x) => { const y = Object.assign({ guardadoEn: x.fecha + 'T20:00:00.000Z' }, x); delete y.aplicadoMeta; return y; })
    .concat((sp.simulados || []).map((x, i) => Object.assign({ id: `imp_${sp.id}_s${i + 1}`, tipo: 'simulado', mesReferencia: '2026-11', guardadoEn: '2026-11-06T20:00:00.000Z' }, x)))
    .map((x) => C.normImprevisto(x));
  // órdenes que tienen puestas en el banco (las del ciclo de noviembre)
  const oct = d.estados[d.estados.length - 2] || d.estados[0];
  let o = C.ordenesDe(C.paramsCiclo(d, '2026-11'), oct.saldos);
  if (metaProt && '2026-11' >= prot.desde) o = C.desviarOrdenes(o, o.aportaciones.fondoInversion.total);
  d.ordenesPermanentes = Object.entries(o.mapa).map(([k, v]) => ({ id: `ord_${sp.id}_${k.replace('.', '_')}`, miembro: k[0], destino: k.slice(2), importe: r2(v + ((sp.desajusteOrden || {})[k] || 0)), guardadoEn: '2026-10-30T21:00:00.000Z' }));
  d.ajustes = Object.assign({ mesesAProyectar: 36, margenAproximados: 15, ordenesDesdeComun: true }, sp.ajustes || {});
  // todo por la Común (25-27 nov 2026): cada uno pasa todo a la Común y la Común manda una transferencia a Revolut y otra a Trade Republic
  if (d.ajustes.ordenesDesdeComun) d.ordenesPermanentes = porComun(d.ordenesPermanentes, `ord_${sp.id}_`);
  if (kids.length) d.ninos = kids;
  if (trfs.length) d.transferencias = trfs;
  if (sp.finalizar) sp.finalizar(d);
  const out = C.serializar(d, 'Ejemplo');
  out.guardadoEn = '2026-11-16T10:00:00.000Z';
  return out;
}

/* ===================== Las familias ===================== */
const ESPECS = [];

// 1. Empezando: 6 meses, sueldos modestos, todavía sin invertir
ESPECS.push({
  id: 'empezando', nombre: 'Lucía y Dani', etiqueta: 'Empezando · 6 meses',
  desc: 'Pareja joven de alquiler. Enfermera (14 pagas) y dependiente (12 pagas). Llenando los fondos personales, sin invertir todavía y con una boda que no llega a tiempo.',
  seed: 11, inicio: '2026-06',
  anexos: [{ desde: '2026-06-01', motivo: 'Configuración inicial', p: { familia: { nombreMiembroA: 'Lucía', nombreMiembroB: 'Dani' }, ingresos: { miembroA: 1780, miembroB: 1320 }, gasto: 1900, dp: [250, 180], fp: [1000, 1000, 100], meses: 4, lim: [2400, 450], pct: { fase1: { emergencia: 80, objetivos: 20, inversion: 0 }, fase2: { emergencia: 70, objetivos: 30, inversion: 0 }, fase3: { objetivos: 60, inversion: 40 } }, pagasA: [{ mes: 6, importe: 1780 }, { mes: 12, importe: 1780 }], pagaPct: 20 } }],
  doms: [
    { concepto: 'Alquiler', importe: 850, dia: 1, cuenta: 'comun' },
    { concepto: 'Luz', importe: 50, dia: 10, cuenta: 'comun', importeTipo: 'aproximado' },
    { concepto: 'Agua', importe: 30, dia: 15, cuenta: 'comun', cadaMeses: 2, importeTipo: 'aproximado' },
    { concepto: 'Internet y móvil', importe: 45, dia: 12, cuenta: 'personalB' },
    { concepto: 'Gimnasio', importe: 32, dia: 3, cuenta: 'personalA' },
    { concepto: 'Seguro del coche', importe: 280, dia: 20, cuenta: 'comun', cadaMeses: 12, primerMes: 3 },
  ],
  saldos0: { fondoPersonalMiembroA: 150, fondoPersonalMiembroB: 80, fondoEmergencia: 600 },
  metas: [
    { id: 'meta_emp_vac', nombre: 'Vacaciones en Asturias', importe: 900, fecha: '2027-08', recurrente: true, creada: '2026-06' },
    { id: 'meta_emp_boda', nombre: 'Boda', importe: 12000, fecha: '2028-06', creada: '2026-07' },
  ],
  reales: [
    { fecha: '2026-07-14', descripcion: 'Mudanza al piso nuevo', importe: 300, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 300 }] },
    { fecha: '2026-09-02', descripcion: 'Curso de inglés de Dani', importe: 60, tipoGasto: 'individual', persona: 'B', origen: [{ cuenta: 'personalB', importe: 60 }] },
    { fecha: '2026-10-11', descripcion: 'Rueda pinchada', importe: 90, tipoGasto: 'familiarPequeno', origen: [{ cuenta: 'comun', importe: 90 }] },
  ],
  simulados: [
    { mes: 1, descripcion: 'Regalos de Navidad', importe: 250, tipoGasto: 'familiarPrevisto', origen: [{ cuenta: 'objetivos', importe: 250 }] },
    { mes: 3, descripcion: 'Revisión del coche', importe: 220, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 220 }] },
  ],
  ingresos: [
    { tipo: 'real', fecha: '2026-08-20', concepto: 'Regalo de los padres de Lucía', importe: 600, cuenta: 'personalA', reparto: [{ destino: 'fondoEmergencia', importe: 600 }], mejora: true },
    { tipo: 'previsto', mes: 8, mesReferencia: '2026-11', concepto: 'Devolución de la renta', importe: 350, cuenta: 'personalB', guardadoEn: '2026-11-06T20:10:00.000Z' },
  ],
  op: (m, i, z) => [z(1750, 140), z(300, 80), z(240, 70)],
  transf: [
    { fecha: '2026-09-22', origen: 'fondoEmergencia', destino: 'comun', importe: 120, concepto: 'Mes justo tras la mudanza' },
    { fecha: '2026-10-20', origen: 'comun', destino: 'fondoEmergencia', importe: 80, concepto: 'Lo que sobraba en la Común' },
    { fecha: '2026-10-26', origen: 'personalA', destino: 'personalB', importe: 40, concepto: 'Para la cena con amigos' },
    { fecha: '2026-11-12', origen: 'comun', destino: 'fondoObjetivos', importe: 100, concepto: 'Ahorro extra para la boda' },
  ],
  notas: { '2026-08': 'Ya estamos en el piso nuevo' },
  ajustes: { bancos: { diario: 'BBVA', colchones: 'N26', metas: 'MyInvestor' }, intereses: { fondoEmergencia: 2, fondoObjetivos: 2 } },
});

// 3. Tres años, a punto de comprar casa: meta protegida y ventas hechas
const ventasIrene = {};
mesesEntre('2025-12', '2026-11').forEach((m) => (ventasIrene[m] = 350));
ESPECS.push({
  id: 'casi-casa', nombre: 'Irene y Jorge', etiqueta: '3 años · a punto de la casa',
  desc: 'Ingeniera (12 pagas) y profesor (14 pagas). Ahorran para la entrada de un piso en mayo de 2027: la meta está protegida de la bolsa y ya están vendiendo poco a poco.',
  seed: 23, inicio: '2023-12',
  anexos: [
    { desde: '2023-12-01', motivo: 'Configuración inicial', p: { familia: { nombreMiembroA: 'Irene', nombreMiembroB: 'Jorge' }, ingresos: { miembroA: 2450, miembroB: 1900 }, gasto: 2300, dp: [300, 200], fp: [1500, 1500, 150], lim: [3000, 600], pagasB: [{ mes: 6, importe: 1900 }, { mes: 12, importe: 1900 }] } },
    { desde: '2025-01-01', motivo: 'Subida de sueldo de Irene', p: { familia: { nombreMiembroA: 'Irene', nombreMiembroB: 'Jorge' }, ingresos: { miembroA: 2650, miembroB: 1950 }, gasto: 2300, dp: [300, 200], fp: [1500, 1500, 150], lim: [3000, 600], pagasB: [{ mes: 6, importe: 1950 }, { mes: 12, importe: 1950 }] } },
    { desde: '2026-03-01', motivo: 'Sube el alquiler', p: { familia: { nombreMiembroA: 'Irene', nombreMiembroB: 'Jorge' }, ingresos: { miembroA: 2650, miembroB: 1950 }, gasto: 2350, dp: [300, 200], fp: [1500, 1500, 150], lim: [3000, 600], pagasB: [{ mes: 6, importe: 1950 }, { mes: 12, importe: 1950 }] } },
  ],
  doms: [
    { concepto: 'Alquiler', importe: 950, dia: 1, cuenta: 'comun', hasta: '2026-02' },
    { concepto: 'Alquiler', importe: 995, dia: 1, cuenta: 'comun', desde: '2026-03' },
    { concepto: 'Luz', importe: 70, dia: 8, cuenta: 'comun', importeTipo: 'aproximado' },
    { concepto: 'Gas', importe: 60, dia: 22, cuenta: 'comun', cadaMeses: 2, importeTipo: 'aproximado' },
    { concepto: 'Internet y móvil', importe: 45, dia: 12, cuenta: 'personalA' },
    { concepto: 'Seguro de vida', importe: 25, dia: 2, cuenta: 'personalB' },
    { concepto: 'Seguro del coche', importe: 360, dia: 5, cuenta: 'comun', cadaMeses: 12, primerMes: 4 },
  ],
  saldos0: { fondoPersonalMiembroA: 1500, fondoPersonalMiembroB: 1500, fondoEmergencia: 9000, fondoObjetivos: 8000, fondoInversion: 12000 }, aport0: 11000,
  metas: [
    { id: 'meta_cc_vac', nombre: 'Vacaciones de verano', importe: 1800, fecha: '2024-08', recurrente: true, creada: '2023-12' },
    { id: 'meta_cc_piso', nombre: 'Entrada e impuestos del piso', importe: 80000, fecha: '2027-05', usaInversion: true, creada: '2023-12', proteccion: { estado: 'activa', decididoEn: '2024-05-20', ventas: ventasIrene } },
    { id: 'meta_cc_mueb', nombre: 'Muebles y mudanza', importe: 6000, fecha: '2027-09', creada: '2025-02' },
  ],
  proteccion: { metaId: 'meta_cc_piso', desde: '2024-06', ventas: ventasIrene },
  pagosMeta: [
    { metaId: 'meta_cc_vac', fecha: '2024-08-20', importe: 1750, descripcion: 'Vacaciones en Menorca' },
    { metaId: 'meta_cc_vac', fecha: '2025-08-18', importe: 1920, descripcion: 'Vacaciones en Portugal' },
    { metaId: 'meta_cc_vac', fecha: '2026-08-25', importe: 1800, descripcion: 'Vacaciones en Galicia' },
  ],
  reales: [
    { fecha: '2024-03-15', descripcion: 'Multa de tráfico', importe: 200, tipoGasto: 'individual', persona: 'A', origen: [{ cuenta: 'personalA', importe: 200 }] },
    { fecha: '2024-11-02', descripcion: 'Dentista de Jorge', importe: 380, tipoGasto: 'individual', persona: 'B', origen: [{ cuenta: 'personalB', importe: 380 }] },
    { fecha: '2025-06-20', descripcion: 'Golpe con el coche', importe: 450, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 450 }] },
    { fecha: '2026-02-10', descripcion: 'Lavadora', importe: 520, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 520 }] },
  ],
  simulados: [
    { mes: 1, descripcion: 'Regalos de Navidad', importe: 400, tipoGasto: 'familiarPrevisto', origen: [{ cuenta: 'objetivos', importe: 400 }] },
    { mes: 6, descripcion: 'Notaría y tasación', importe: 1500, tipoGasto: 'familiarPrevisto', origen: [{ cuenta: 'objetivos', importe: 1500 }] },
  ],
  ingresos: [
    { tipo: 'real', fecha: '2024-07-02', concepto: 'Devolución de la renta', importe: 520, cuenta: 'personalB', reparto: [{ destino: 'fondoObjetivos', importe: 520 }], mejora: false },
    { tipo: 'real', fecha: '2025-03-28', concepto: 'Bonus de Irene', importe: 1800, cuenta: 'personalA', reparto: [{ destino: 'fondoObjetivos', importe: 1500 }, { destino: 'personalA', importe: 300 }], mejora: true },
  ],
  op: (m, i, z) => [z(2550, 180), z(420, 90), z(380, 90)],
  transf: [
    { fecha: '2026-05-12', origen: 'fondoEmergencia', destino: 'fondoObjetivos', importe: 500, concepto: 'Para la notaría' },
    { fecha: '2026-09-30', origen: 'fondoObjetivos', destino: 'comun', importe: 250, concepto: 'Seguro del coche y gastos de la mudanza' },
    { fecha: '2026-11-10', origen: 'comun', destino: 'fondoEmergencia', importe: 150, concepto: 'Sobraba en la Común' },
  ],
  ajustes: { techoObjetivos: 15000, escenarioInversion: { perfil: 'global', rentabilidad: 6, volatilidad: 15 }, bancos: { diario: 'ING', colchones: 'Revolut', metas: 'MyInvestor' }, intereses: { fondoEmergencia: 2, fondoObjetivos: 2 }, inversionTitular: 'AB' },
  notas: { '2024-06': 'Protegemos la entrada del piso: lo de Inversión va a Objetivos', '2025-12': 'Empezamos a vender 350 € al mes del fondo' },
});

// 4. Tres años con un solo sueldo: el otro miembro no cobra; plan de inversión pequeño
ESPECS.push({
  id: 'un-sueldo', nombre: 'Nuria y Pablo', etiqueta: '3 años · un solo sueldo',
  desc: 'Médica (14 pagas) y Pablo sin nómina, al cuidado de los niños. Nuria le pasa su dinero personal cada mes. Hipoteca, un plan de inversión pequeño (15 % en fondo mixto) y una cuenta de fondos para cada hijo (Vega y Leo).',
  seed: 37, inicio: '2023-12',
  anexos: [
    { desde: '2023-12-01', motivo: 'Configuración inicial', p: { familia: { nombreMiembroA: 'Nuria', nombreMiembroB: 'Pablo' }, ingresos: { miembroA: 3300, miembroB: 0 }, gasto: 2150, dp: [300, 200], fp: [1500, 1000, 150], lim: [2800, 500], pct: { fase1: { emergencia: 75, objetivos: 25, inversion: 0 }, fase2: { emergencia: 65, objetivos: 35, inversion: 0 }, fase3: { objetivos: 85, inversion: 15 } }, pagasA: [{ mes: 6, importe: 3300 }, { mes: 12, importe: 3300 }], pagaPct: 15, pagaReparto: 'porcentajes' } },
    { desde: '2025-01-01', motivo: 'Trienio de Nuria y cuentas de Vega y Leo (+70 € al gasto)', p: { familia: { nombreMiembroA: 'Nuria', nombreMiembroB: 'Pablo' }, ingresos: { miembroA: 3420, miembroB: 0 }, gasto: 2320, dp: [300, 200], fp: [1500, 1000, 150], lim: [2800, 500], pct: { fase1: { emergencia: 75, objetivos: 25, inversion: 0 }, fase2: { emergencia: 65, objetivos: 35, inversion: 0 }, fase3: { objetivos: 85, inversion: 15 } }, pagasA: [{ mes: 6, importe: 3420 }, { mes: 12, importe: 3420 }], pagaPct: 15, pagaReparto: 'porcentajes' } },
  ],
  doms: [
    { concepto: 'Hipoteca', importe: 690, dia: 1, cuenta: 'comun' },
    { concepto: 'Luz', importe: 85, dia: 9, cuenta: 'comun', importeTipo: 'aproximado' },
    { concepto: 'Agua', importe: 40, dia: 14, cuenta: 'comun', cadaMeses: 2, importeTipo: 'aproximado' },
    { concepto: 'Comedor escolar', importe: 120, dia: 5, cuenta: 'comun', desde: '2024-09' },
    { concepto: 'Seguro de salud', importe: 110, dia: 5, cuenta: 'personalA' },
    { concepto: 'Móvil de Pablo', importe: 15, dia: 20, cuenta: 'personalB' },
    { concepto: 'IBI', importe: 380, dia: 10, cuenta: 'comun', cadaMeses: 12, primerMes: 10 },
  ],
  saldos0: { fondoPersonalMiembroA: 900, fondoPersonalMiembroB: 300, fondoEmergencia: 6000, fondoObjetivos: 1500, fondoInversion: 3000 },
  periodicos: [{ concepto: 'Ayuda por crianza', importe: 100, cuenta: 'comun', dia: 10, desde: '2024-01', reparto: [{ destino: 'fondoObjetivos', importe: 100 }] }],
  metas: [
    { id: 'meta_us_vac', nombre: 'Vacaciones en la playa', importe: 1200, fecha: '2024-07', recurrente: true, creada: '2023-12' },
    { id: 'meta_us_orto', nombre: 'Ortodoncia de Vega', importe: 3200, fecha: '2027-02', creada: '2025-10' },
    { id: 'meta_us_coche', nombre: 'Coche de 7 plazas', importe: 14000, fecha: '2027-10', creada: '2024-05' },
  ],
  pagosMeta: [
    { metaId: 'meta_us_vac', fecha: '2024-07-25', importe: 1150, descripcion: 'Vacaciones en Peñíscola' },
    { metaId: 'meta_us_vac', fecha: '2025-07-20', importe: 1300, descripcion: 'Vacaciones en Cádiz' },
    { metaId: 'meta_us_vac', fecha: '2026-07-22', importe: 1200, descripcion: 'Vacaciones en Benicàssim' },
  ],
  reales: [
    { fecha: '2024-02-12', descripcion: 'Lavadora', importe: 420, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 420 }] },
    { fecha: '2024-10-05', descripcion: 'Material escolar', importe: 180, tipoGasto: 'familiarPequeno', origen: [{ cuenta: 'comun', importe: 180 }] },
    { fecha: '2025-03-09', descripcion: 'Urgencias del veterinario', importe: 260, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 260 }] },
    { fecha: '2025-11-20', descripcion: 'Gafas de Pablo', importe: 190, tipoGasto: 'individual', persona: 'B', origen: [{ cuenta: 'personalB', importe: 190 }] },
    { fecha: '2026-05-14', descripcion: 'Ruedas del coche', importe: 340, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 340 }] },
  ],
  simulados: [
    { mes: 1, descripcion: 'Reyes de los niños', importe: 350, tipoGasto: 'familiarPrevisto', origen: [{ cuenta: 'objetivos', importe: 350 }] },
    { mes: 4, descripcion: 'Campamento de verano', importe: 600, tipoGasto: 'familiarPrevisto', origen: [{ cuenta: 'objetivos', importe: 600 }] },
  ],
  ingresos: [
    { tipo: 'real', fecha: '2025-06-25', concepto: 'Devolución de la renta', importe: 640, cuenta: 'personalA', reparto: [{ destino: 'fondoEmergencia', importe: 640 }], mejora: false },
    { tipo: 'real', fecha: '2026-09-15', concepto: 'Clases particulares de Pablo', importe: 300, cuenta: 'personalB', reparto: [{ destino: 'personalB', importe: 300 }], mejora: true },
  ],
  op: (m, i, z) => [z(2300, 160), z(380, 80), z(140, 40)],
  ninos: [
    { id: 'nino_us_vega', nombre: 'Vega', titular: 'A', inicio: '2025-01', horizonte: 18, perfil: 'mixto', aportaciones: [{ desde: '2025-01', importe: 40 }], extras: [{ id: 'nex_us_1', fecha: '2025-12-24', importe: 150, concepto: 'Regalo de los abuelos' }] },
    { id: 'nino_us_leo', nombre: 'Leo', titular: 'B', inicio: '2025-01', horizonte: 18, perfil: 'personal', rentabilidad: 5, volatilidad: 12, aportaciones: [{ desde: '2025-01', importe: 30 }] },
  ],
  transf: [
    { fecha: '2025-02-20', origen: 'comun', destino: 'fondoEmergencia', importe: 150, concepto: 'Ahorro extra de un mes tranquilo' },
    { fecha: '2025-06-10', origen: 'comun', destino: 'nino:nino_us_leo', importe: 100, concepto: 'Cumpleaños de Leo' },
    { fecha: '2026-03-12', origen: 'fondoEmergencia', destino: 'comun', importe: 250, concepto: 'Revisión del coche y seguro' },
    { fecha: '2026-10-14', origen: 'personalA', destino: 'personalB', importe: 80, concepto: 'Nuria le pasa para sus gastos' },
  ],
  ajustes: { techoObjetivos: 20000, escenarioInversion: { perfil: 'mixto', rentabilidad: 4, volatilidad: 9 }, bancos: { diario: 'Ibercaja', colchones: 'Revolut', metas: 'Indexa Capital' }, intereses: { fondoEmergencia: 1.75 }, inversionTitular: 'A' },
  notas: { '2024-09': 'Empieza el comedor escolar' },
});

// 5. Siete años: alquiler → casa comprada, coche, reforma y bebé; inversión grande
const vacCA = { 2020: [900, 'Vacaciones en el pueblo'], 2021: [1500, 'Vacaciones en Asturias'], 2022: [1650, 'Vacaciones en Italia'], 2023: [700, 'Escapada a la sierra (año de la casa)'], 2024: [1600, 'Vacaciones en Mallorca'], 2025: [1200, 'Vacaciones cerca de casa con Martina'], 2026: [1750, 'Vacaciones en la Costa Brava'] };
const pCA = (desde, motivo, x) => ({ desde, motivo, p: Object.assign({ familia: { nombreMiembroA: 'Carmen', nombreMiembroB: 'Álex' }, dp: [280, 200], fp: [1000, 1000, 100], lim: [2800, 500], pagaPct: 10 }, x) });
ESPECS.push({
  id: 'siete-anios', nombre: 'Carmen y Álex', etiqueta: '7 años · casa comprada',
  desc: 'Empezaron de alquiler en 2019. Con la app pagaron el coche, la entrada de su casa (2023), una reforma y la llegada de Martina. Siete versiones del Anexo, una cartera de inversión que pasó 2020 y 2022 y la cuenta de fondos de Martina.',
  seed: 59, inicio: '2019-11',
  anexos: [
    pCA('2019-11-01', 'Configuración inicial', { ingresos: { miembroA: 1900, miembroB: 1700 }, gasto: 2050, pagasB: [{ mes: 6, importe: 1700 }, { mes: 12, importe: 1700 }] }),
    pCA('2021-02-01', 'Nuevo trabajo de Carmen', { ingresos: { miembroA: 2250, miembroB: 1700 }, gasto: 2100, pagasB: [{ mes: 6, importe: 1700 }, { mes: 12, importe: 1700 }] }),
    pCA('2022-04-01', 'Subida de Álex', { ingresos: { miembroA: 2250, miembroB: 1850 }, gasto: 2150, pagasB: [{ mes: 6, importe: 1850 }, { mes: 12, importe: 1850 }] }),
    pCA('2023-06-01', 'Casa nueva: hipoteca en vez de alquiler', { ingresos: { miembroA: 2250, miembroB: 1850 }, gasto: 2300, fp: [1500, 1500, 150], pagasB: [{ mes: 6, importe: 1850 }, { mes: 12, importe: 1850 }] }),
    pCA('2024-03-01', 'Carmen asciende', { ingresos: { miembroA: 2600, miembroB: 1850 }, gasto: 2350, fp: [1500, 1500, 150], pagasB: [{ mes: 6, importe: 1850 }, { mes: 12, importe: 1850 }] }),
    pCA('2025-05-01', 'Nace Martina: reducción de jornada de Álex y 30 € al mes a su cuenta', { ingresos: { miembroA: 2600, miembroB: 1480 }, gasto: 2580, fp: [1500, 1500, 150], pagasB: [{ mes: 6, importe: 1480 }, { mes: 12, importe: 1480 }] }),
    pCA('2026-01-01', 'Empieza la guardería', { ingresos: { miembroA: 2650, miembroB: 1480 }, gasto: 2880, fp: [1500, 1500, 150], lim: [3100, 500], pagasB: [{ mes: 6, importe: 1480 }, { mes: 12, importe: 1480 }] }),
  ],
  doms: [
    { concepto: 'Alquiler', importe: 780, dia: 1, cuenta: 'comun', hasta: '2023-05' },
    { concepto: 'Hipoteca', importe: 840, dia: 1, cuenta: 'comun', desde: '2023-06' },
    { concepto: 'Comunidad', importe: 70, dia: 3, cuenta: 'comun', desde: '2023-06' },
    { concepto: 'IBI', importe: 420, dia: 10, cuenta: 'comun', cadaMeses: 12, primerMes: 9, desde: '2023-09' },
    { concepto: 'Luz', importe: 65, dia: 8, cuenta: 'comun', importeTipo: 'aproximado' },
    { concepto: 'Gas', importe: 70, dia: 22, cuenta: 'comun', cadaMeses: 2, importeTipo: 'aproximado' },
    { concepto: 'Internet y móvil', importe: 50, dia: 12, cuenta: 'personalA' },
    { concepto: 'Seguro de vida de la hipoteca', importe: 30, dia: 2, cuenta: 'personalB', desde: '2023-06' },
    { concepto: 'Seguro del coche', importe: 410, dia: 5, cuenta: 'comun', cadaMeses: 12, primerMes: 3 },
    { concepto: 'Guardería', importe: 390, dia: 5, cuenta: 'comun', desde: '2026-01' },
  ],
  saldos0: { fondoPersonalMiembroA: 400, fondoPersonalMiembroB: 300, fondoEmergencia: 7000, fondoObjetivos: 9000, fondoInversion: 3000 },
  periodicos: [{ concepto: 'Alquiler del trastero', importe: 40, cuenta: 'comun', dia: 1, desde: '2024-01', reparto: [{ destino: 'fondoObjetivos', importe: 40 }] }],
  metas: [
    { id: 'meta_sa_vac', nombre: 'Vacaciones de verano', importe: 1600, fecha: '2020-08', recurrente: true, creada: '2019-11' },
    { id: 'meta_sa_coche', nombre: 'Coche de segunda mano', importe: 8000, fecha: '2021-04', creada: '2019-11' },
    { id: 'meta_sa_casa', nombre: 'Entrada de la casa', importe: 36000, fecha: '2023-05', usaInversion: true, creada: '2020-09', proteccion: { estado: 'activa', decididoEn: '2021-06-01', ventas: {} } },
    { id: 'meta_sa_bano', nombre: 'Reforma del baño', importe: 5500, fecha: '2024-10', creada: '2023-09' },
    { id: 'meta_sa_bebe', nombre: 'Llegada de Martina', importe: 2500, fecha: '2025-04', creada: '2024-09' },
    { id: 'meta_sa_coche2', nombre: 'Cambio de coche', importe: 16000, fecha: '2028-06', creada: '2025-11' },
    { id: 'meta_sa_cole', nombre: 'Colchón para los estudios de Martina', importe: 20000, fecha: '2040-09', usaInversion: true, creada: '2026-01' },
  ],
  pagosMeta: Object.keys(vacCA).map((y) => ({ metaId: 'meta_sa_vac', fecha: `${y}-08-1${y % 9}`, importe: vacCA[y][0], descripcion: vacCA[y][1] })).concat([
    { metaId: 'meta_sa_coche', fecha: '2021-04-15', importe: 7800, descripcion: 'Coche de segunda mano' },
    { metaId: 'meta_sa_casa', fecha: '2023-05-20', importe: 36000, descripcion: 'Entrada, notaría e impuestos de la casa' },
    { metaId: 'meta_sa_bano', fecha: '2024-10-12', importe: 5900, descripcion: 'Reforma del baño' },
    { metaId: 'meta_sa_bebe', fecha: '2025-04-08', importe: 2300, descripcion: 'Cuna, carrito y silla del coche' },
  ]),
  reales: [
    { fecha: '2020-03-20', descripcion: 'Portátil para teletrabajar', importe: 650, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 650 }] },
    { fecha: '2020-11-03', descripcion: 'Avería del coche', importe: 720, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 720 }] },
    { fecha: '2021-12-10', descripcion: 'Dentista de Carmen', importe: 300, tipoGasto: 'individual', persona: 'A', origen: [{ cuenta: 'personalA', importe: 300 }] },
    { fecha: '2022-07-05', descripcion: 'Boda de unos amigos', importe: 250, tipoGasto: 'familiarPequeno', origen: [{ cuenta: 'comun', importe: 250 }] },
    { fecha: '2023-06-12', descripcion: 'Mudanza', importe: 900, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 900 }] },
    { fecha: '2023-07-20', descripcion: 'Electrodomésticos de la casa', importe: 1800, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 1800 }] },
    { fecha: '2024-02-08', descripcion: 'Caldera', importe: 1100, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 1100 }] },
    { fecha: '2025-01-15', descripcion: 'Multa de aparcamiento', importe: 100, tipoGasto: 'individual', persona: 'B', origen: [{ cuenta: 'personalB', importe: 100 }] },
    { fecha: '2025-09-30', descripcion: 'Pediatra privado', importe: 160, tipoGasto: 'familiarPequeno', origen: [{ cuenta: 'comun', importe: 160 }] },
    { fecha: '2026-06-18', descripcion: 'Ruedas del coche', importe: 380, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 380 }] },
  ],
  simulados: [
    { mes: 1, descripcion: 'Regalos de Navidad y Reyes', importe: 500, tipoGasto: 'familiarPrevisto', origen: [{ cuenta: 'objetivos', importe: 500 }] },
    { mes: 7, descripcion: 'Seguro del hogar (sube)', importe: 300, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 300 }] },
  ],
  ingresos: [
    { tipo: 'real', fecha: '2021-06-20', concepto: 'Devolución de la renta', importe: 480, cuenta: 'personalA', reparto: [{ destino: 'fondoObjetivos', importe: 480 }], mejora: false },
    { tipo: 'real', fecha: '2023-03-10', concepto: 'Ayuda de los padres para la casa', importe: 8000, cuenta: 'comun', reparto: [{ destino: 'fondoObjetivos', importe: 8000 }], mejora: true },
    { tipo: 'real', fecha: '2024-12-22', concepto: 'Lotería de Navidad (pedrea)', importe: 200, cuenta: 'personalB', reparto: [{ destino: 'personalB', importe: 200 }], mejora: true },
    { tipo: 'real', fecha: '2026-10-28', concepto: 'Venta de la trona y el carrito', importe: 220, cuenta: 'comun', reparto: [{ destino: 'fondoEmergencia', importe: 220 }], movido: false, mejora: true },
  ],
  nominas: (m) => (m >= '2026-01' && m <= '2026-03' ? { A: 2610 } : null),
  op: (m, i, z) => [z(m >= '2026-01' ? 2500 : 2300, 180), z(380, 80), z(320, 80)],
  ninos: [
    { id: 'nino_sa_martina', nombre: 'Martina', titular: 'A', inicio: '2025-06', horizonte: 20, perfil: 'global', aportaciones: [{ desde: '2025-06', importe: 30 }, { desde: '2026-06', importe: 50 }], extras: [{ id: 'nex_sa_1', fecha: '2025-12-25', importe: 200, concepto: 'Regalo de los abuelos' }] },
  ],
  transf: [
    { fecha: '2022-03-14', origen: 'fondoEmergencia', destino: 'comun', importe: 300, concepto: 'Mes de gastos imprevistos' },
    { fecha: '2024-12-10', origen: 'comun', destino: 'fondoObjetivos', importe: 400, concepto: 'Ahorro extra: sobró de la paga' },
    { fecha: '2026-05-20', origen: 'comun', destino: 'nino:nino_sa_martina', importe: 100, concepto: 'Primer cumpleaños de Martina' },
    { fecha: '2026-09-18', origen: 'fondoObjetivos', destino: 'comun', importe: 400, concepto: 'Guardería: matrícula y material' },
    { fecha: '2026-11-14', origen: 'personalB', destino: 'comun', importe: 60, concepto: 'Para la compra del mes' },
  ],
  ajustes: { techoObjetivos: 15000, escenarioInversion: { perfil: 'global', rentabilidad: 6, volatilidad: 15 }, bancos: { diario: 'Sabadell', colchones: 'Trade Republic', metas: 'Trade Republic' }, intereses: { fondoPersonalMiembroA: 2, fondoPersonalMiembroB: 2, fondoEmergencia: 2, fondoObjetivos: 2 }, inversionTitular: 'AB' },
  notas: { '2020-04': 'Confinamiento: la bolsa ha caído', '2023-06': 'Ya vivimos en la casa nueva', '2025-05': 'Ha nacido Martina', '2026-11': 'Lo de la trona sigue en la Común' },
});

// 6. Sueldos altos, autónomo con ingresos variables y sin bolsa: todo a Objetivos
ESPECS.push({
  id: 'sin-bolsa', nombre: 'Rosa y Luis', etiqueta: '2 años · sin invertir',
  desc: 'Abogada (12 pagas) y arquitecto autónomo con ingresos que cambian cada mes. No quieren bolsa: todo su ahorro va a Objetivos para reforma, viaje y coche.',
  seed: 71, inicio: '2024-11',
  anexos: [{ desde: '2024-11-01', motivo: 'Configuración inicial', p: { familia: { nombreMiembroA: 'Rosa', nombreMiembroB: 'Luis' }, ingresos: { miembroA: 3900, miembroB: 2800 }, gasto: 3200, dp: [400, 300], fp: [3000, 3000, 300], lim: [4000, 900], pct: { fase1: { emergencia: 75, objetivos: 25, inversion: 0 }, fase2: { emergencia: 60, objetivos: 40, inversion: 0 }, fase3: { objetivos: 100, inversion: 0 } } } }],
  doms: [
    { concepto: 'Hipoteca', importe: 1150, dia: 1, cuenta: 'comun' },
    { concepto: 'Comunidad', importe: 95, dia: 4, cuenta: 'comun' },
    { concepto: 'Luz', importe: 90, dia: 8, cuenta: 'comun', importeTipo: 'aproximado' },
    { concepto: 'Gas', importe: 80, dia: 20, cuenta: 'comun', cadaMeses: 2, importeTipo: 'aproximado' },
    { concepto: 'Seguro del hogar', importe: 320, dia: 15, cuenta: 'comun', cadaMeses: 12, primerMes: 2 },
    { concepto: 'Seguro de salud', importe: 140, dia: 5, cuenta: 'personalA' },
    { concepto: 'Colegio de arquitectos', importe: 60, dia: 10, cuenta: 'personalB', cadaMeses: 3, primerMes: 1 },
    { concepto: 'Gimnasio', importe: 45, dia: 3, cuenta: 'personalB' },
  ],
  saldos0: { fondoPersonalMiembroA: 2500, fondoPersonalMiembroB: 1800, fondoEmergencia: 14000, fondoObjetivos: 6000 },
  metas: [
    { id: 'meta_sb_vac', nombre: 'Vacaciones de verano', importe: 2500, fecha: '2025-08', recurrente: true, creada: '2024-11' },
    { id: 'meta_sb_cocina', nombre: 'Reforma de la cocina', importe: 22000, fecha: '2027-03', creada: '2024-11' },
    { id: 'meta_sb_japon', nombre: 'Viaje a Japón', importe: 8000, fecha: '2027-10', creada: '2025-06' },
    { id: 'meta_sb_coche', nombre: 'Coche eléctrico', importe: 34000, fecha: '2028-09', creada: '2025-01' },
  ],
  pagosMeta: [
    { metaId: 'meta_sb_vac', fecha: '2025-08-12', importe: 2650, descripcion: 'Vacaciones en Grecia' },
    { metaId: 'meta_sb_vac', fecha: '2026-08-09', importe: 2400, descripcion: 'Vacaciones en Escocia' },
  ],
  reales: [
    { fecha: '2025-02-10', descripcion: 'Lavavajillas', importe: 520, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 520 }] },
    { fecha: '2025-05-22', descripcion: 'Ordenador de trabajo de Luis', importe: 1400, tipoGasto: 'individual', persona: 'B', origen: [{ cuenta: 'personalB', importe: 1400 }] },
    { fecha: '2025-12-15', descripcion: 'Regalos de Navidad', importe: 600, tipoGasto: 'familiarPrevisto', origen: [{ cuenta: 'objetivos', importe: 600 }] },
    { fecha: '2026-04-03', descripcion: 'Fuga de agua', importe: 950, tipoGasto: 'familiarSerio', origen: [{ cuenta: 'emergencia', importe: 950 }] },
  ],
  simulados: [
    { mes: 1, descripcion: 'Regalos de Navidad', importe: 650, tipoGasto: 'familiarPrevisto', origen: [{ cuenta: 'objetivos', importe: 650 }] },
    { mes: 2, descripcion: 'Pago de IRPF trimestral de Luis', importe: 900, tipoGasto: 'individual', persona: 'B', origen: [{ cuenta: 'personalB', importe: 900 }] },
  ],
  ingresos: [
    { tipo: 'real', fecha: '2025-06-30', concepto: 'Proyecto extra de Luis', importe: 2400, cuenta: 'personalB', reparto: [{ destino: 'fondoObjetivos', importe: 2000 }, { destino: 'personalB', importe: 400 }], mejora: true },
    { tipo: 'real', fecha: '2026-04-15', concepto: 'Devolución de la renta', importe: 900, cuenta: 'personalA', reparto: [{ destino: 'fondoObjetivos', importe: 900 }], mejora: false },
  ],
  // Luis es autónomo: cada mes cobra distinto de lo que pone el Anexo
  nominas: (m, rnd) => (m > '2024-11' ? { B: Math.round(2800 + (rnd() - 0.45) * 1200) } : null),
  op: (m, i, z) => [z(3500, 220), z(700, 120), z(620, 150)],
  transf: [
    { fecha: '2026-02-18', origen: 'comun', destino: 'fondoObjetivos', importe: 600, concepto: 'Mes flojo de gastos: a la cocina' },
    { fecha: '2026-09-14', origen: 'fondoEmergencia', destino: 'fondoObjetivos', importe: 1000, concepto: 'Emergencia ya sobrada: a la reforma' },
    { fecha: '2026-10-08', origen: 'fondoObjetivos', destino: 'comun', importe: 300, concepto: 'Luis cobró tarde este mes' },
  ],
  ajustes: { techoObjetivos: null, bancos: { diario: 'CaixaBank', colchones: 'Openbank', metas: 'Openbank' }, intereses: { fondoEmergencia: 1.5, fondoObjetivos: 1.5 } },
});

/* ===================== Generar ===================== */
const marta = JSON.parse(fs.readFileSync('./data/ejemplo.json', 'utf8'));
if (!(marta.ajustes || {}).ordenesDesdeComun) { marta.ajustes = Object.assign({}, marta.ajustes, { ordenesDesdeComun: true }); marta.ordenesPermanentes = porComun(marta.ordenesPermanentes, 'ord_'); }
const lista = [{ id: 'marta', nombre: 'Marta y Sergio', etiqueta: '9 meses · el de siempre', desc: 'Programadora (12 pagas) y administrativo (14 pagas). Gastos extraordinarios ocurridos y simulados, una meta de piso que se apoya en Inversión y la nómina con más IRPF.', datos: marta }];
// orden: de menos a más historia
const orden = ['empezando', 'marta', 'sin-bolsa', 'casi-casa', 'un-sueldo', 'siete-anios'];
ESPECS.forEach((sp) => {
  const datos = simular(sp);
  lista.push({ id: sp.id, nombre: sp.nombre, etiqueta: sp.etiqueta, desc: sp.desc, datos });
});
lista.sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));

/* «¿Cómo voy?» (calendario de Mi mes, dic 2026): anotaciones del día a día en octubre y noviembre, con cuentas
   que van bien, otras que se pasan y alguna sin anotar, para que el calendario enseñe los tres puntos de colores.
   El importe se busca para que dé el estado pedido: v = vais bien, r = os pasáis, - = sin anotar. */
const CG_PLAN = [
  ['2026-10-13', 'vvv'], ['2026-10-23', 'rvv'], ['2026-11-10', 'vv-'], ['2026-11-17', 'vrv'], ['2026-11-24', 'rvr'], ['2026-11-30', 'vv-'],
];
lista.forEach((x, n) => {
  const d = x.datos;
  // los meses pasados, cerrados (si no, «Mi mes» pide cerrar noviembre en todos los ejemplos)
  d.estados.forEach((e) => { if (e.tipo !== 'plan' && !e.cierre) e.cierre = e.fecha; });
  const N0 = C.normalizar(JSON.stringify(d)).datos;
  d.controles = [];
  CG_PLAN.forEach(([fecha, pat], j) => {
    // cada familia, un poco distinta: se gira el patrón
    const pt = pat.split('').map((c, i) => pat[(i + n + j) % 3]);
    const cuentas = {};
    C.OPERATIVOS.forEach((k, i) => { if (pt[i] !== '-') cuentas[k] = 1000; });
    const ctl = C.normControl({ id: `ctl_${x.id}_${j + 1}`, fecha, cuentas, guardadoEn: `${fecha}T21:00:00.000Z` });
    const R = C.evaluarControl(Object.assign({}, N0, { controles: [] }), ctl);
    if (!R || !R.cuentas) return;
    const evalua = () => C.evaluarControl(Object.assign({}, N0, { controles: [] }), ctl);
    C.OPERATIVOS.forEach((k, i) => {
      if (!R.cuentas[k] || pt[i] === '-') return;
      const quiere = pt[i] === 'v' ? 'debajo' : 'encima';
      let mag = 40 + ((n * 37 + j * 23 + i * 11) % 50);
      for (let t = 0; t < 8; t++) {
        const m = evalua().cuentas[k];
        if (t > 0 && m.estado === quiere) break;
        ctl.cuentas[k] = Math.max(5, Math.round(ctl.cuentas[k] + ((quiere === 'debajo' ? mag : -mag) - m.dif)));
        mag = Math.round(mag * 1.5);
      }
    });
    const R2 = evalua();
    const est = C.OPERATIVOS.map((k) => (R2.cuentas[k] ? R2.cuentas[k].estado : '-')).join(',');
    if (process.argv[2] !== 'q') console.log(x.id, fecha, pt.join(''), '→', est, JSON.stringify(ctl.cuentas));
    d.controles.push({ id: ctl.id, fecha, cuentas: ctl.cuentas, guardadoEn: ctl.guardadoEn });
  });
});
fs.writeFileSync('./data/ejemplos.json', JSON.stringify(lista));
// resumen para revisar
if (process.argv[2] !== 'q') lista.forEach((x) => {
  const n = C.normalizar(JSON.stringify(x.datos)).datos;
  const A = C.analizar(n, '2026-11-24');
  const ult = n.estados[n.estados.length - 1];
  console.log(`\n== ${x.nombre} (${x.etiqueta}) · ${n.estados.length} mediciones`);
  console.log('saldos', JSON.stringify(ult.saldos), 'aportado', ult.inversionAportado, 'fase', A.fase, 'capacidad', Math.round(A.capacidad));
  console.log('metas', A.metas.porMeta.map((p) => `${p.meta.nombre}: ${p.proxima ? `${p.proxima.mes} ${p.proxima.llega ? 'llega' : 'falta ' + p.proxima.falta}` : 'cumplida'}${p.vencidas.length ? ' VENCIDAS ' + p.vencidas.length : ''}`).join(' | '));
  console.log('protección', JSON.stringify(Object.values(A.proteccion).map((p) => ({ n: p.nombre, act: p.activa, red: p.totalRedirige, venta: p.venta, falta: p.falta, res: p.reserva }))));
  console.log('avisos', A.avisos.map((a) => a.titulo).join(' || '));
  console.log('ordenes', JSON.stringify(A.ordenes.mapa), 'ayuda', JSON.stringify(A.ordenes.ayuda));
});
