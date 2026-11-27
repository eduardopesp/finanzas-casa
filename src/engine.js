/**
 * MOTOR DE CÁLCULO — Sistema Financiero Familiar
 * ------------------------------------------------
 * Traduce a código las reglas de la Guía y del Anexo I.
 * Todo se calcula en euros enteros. Cuando hay que repartir un importe
 * entre los dos miembros, SIEMPRE se redondea uno de los dos y el otro
 * se calcula como "resto" (total - el redondeado), para garantizar que
 * la suma de las dos partes es exactamente igual al total. Así ninguna
 * tabla puede "perder" ni "ganar" euros por el camino.
 *
 * Decisiones tomadas junto con el usuario (ver README.md):
 *  1) El dinero personal del miembro que menos gana se calcula con la
 *     fórmula proporcional exacta (con el mínimo del Anexo I como suelo),
 *     en vez de forzar los importes que aparecían en el manual original.
 *  2) El objetivo en euros del Fondo de Emergencia = mesesCobertura x
 *     gastoFamiliar.total (Anexo I).
 *  3) Si en Fase 3 hay que reponer un Fondo Personal, se destina el 100%
 *     de la Capacidad Mensual de Ahorro a completarlo (repartido a
 *     prorrata de lo que le falte a cada uno) y, si sobra dinero ese
 *     mes, el resto va a Objetivos/Inversión con los % de Fase 3.
 *  4) Como el dinero personal, el gasto familiar y los fondos se
 *     reparten con ratios ligerísimamente distintos entre sí, puede
 *     quedar un resto de pocos euros al comparar "lo que aporta cada
 *     uno" con "lo que ingresa cada uno". Ese resto se absorbe siempre
 *     en la aportación individual a INVERSIÓN (el fondo más flexible),
 *     sin tocar el total del fondo. Así cada persona aporta EXACTAMENTE
 *     su nómina, mes a mes, sin excepción.
 */

const FASES = {
  FASE1: "fase1",
  FASE2: "fase2",
  FASE3: "fase3",
  REPOSICION_FASE3: "reposicionFase3",
};

function round(n) {
  return Math.round(n);
}

/** Reparte `total` entre A y B según pctA (0..1), garantizando que A+B===total */
function splitExact(total, pctA) {
  const a = round(total * pctA);
  const b = total - a;
  return { a, b };
}

function determinarQuienEsMayor(config) {
  const { miembroA, miembroB } = config.ingresos;
  return miembroA >= miembroB ? "A" : "B";
}

function calcularParticipacion(config) {
  const { miembroA, miembroB } = config.ingresos;
  const total = miembroA + miembroB;
  // Sin ingresos configurados (app recién abierta, sin nada guardado
  // todavía), se reparte a partes iguales en vez de fallar: así la
  // aplicación muestra un estado en cero, no un error.
  if (total <= 0) return { pctA: 0.5, pctB: 0.5, total: 0 };
  return { pctA: miembroA / total, pctB: miembroB / total, total };
}

/** Dinero personal de cada miembro, según el Anexo I */
function calcularDineroPersonal(config) {
  const mayor = determinarQuienEsMayor(config);
  const menor = mayor === "A" ? "B" : "A";
  const nominaMayor = config.ingresos[`miembro${mayor}`];
  const nominaMenor = config.ingresos[`miembro${menor}`];
  const limiteMax = config.dineroPersonal.limiteMaximoMayorAportante;
  const limiteMin = config.dineroPersonal.limiteMinimo;

  const personalMayor = limiteMax;
  // Si no hay nómina configurada todavía, no se puede calcular la
  // proporción (división por cero): se queda en el mínimo, sin fallar.
  const proporcional = nominaMayor > 0 ? round(limiteMax * (nominaMenor / nominaMayor)) : 0;
  const personalMenor = Math.max(limiteMin, proporcional);

  const resultado = {};
  resultado[mayor] = personalMayor;
  resultado[menor] = personalMenor;
  return { A: resultado.A, B: resultado.B, total: resultado.A + resultado.B, quienEsMayor: mayor };
}

/** Reparto del gasto familiar mensual (Cuenta Común), separando lo domiciliado */
function calcularGastoFamiliar(config, participacion) {
  const total = config.gastoFamiliar.total;
  const { a, b } = splitExact(total, participacion.pctA);
  const domA = config.gastoFamiliar.domiciliadoMiembroA || 0;
  const domB = config.gastoFamiliar.domiciliadoMiembroB || 0;
  return {
    total,
    aportacionA: a,
    aportacionB: b,
    domiciliadoA: domA,
    domiciliadoB: domB,
    transferenciaA: a - domA,
    transferenciaB: b - domB,
  };
}

/**
 * Objetivo en euros del Fondo de Emergencia (regla acordada con el usuario):
 * meses de cobertura x (gasto familiar + dinero personal total de ambos).
 * "Nivel de vida habitual" incluye tanto el gasto compartido como el
 * dinero personal de cada miembro.
 */
function calcularObjetivoEmergencia(config) {
  const dineroPersonal = calcularDineroPersonal(config);
  return config.fondoEmergencia.mesesCobertura * (config.gastoFamiliar.total + dineroPersonal.total);
}

/** Determina la fase activa a partir del estado real de los fondos */
function determinarFase(saldos, config) {
  const personalesCompletos =
    saldos.fondoPersonalMiembroA >= config.fondosPersonales.objetivoMiembroA &&
    saldos.fondoPersonalMiembroB >= config.fondosPersonales.objetivoMiembroB;
  const objetivoEmergencia = calcularObjetivoEmergencia(config);
  const emergenciaCompleta = saldos.fondoEmergencia >= objetivoEmergencia;

  if (!personalesCompletos && !emergenciaCompleta) return FASES.FASE1;
  if (!personalesCompletos && emergenciaCompleta) return FASES.REPOSICION_FASE3;
  if (personalesCompletos && !emergenciaCompleta) return FASES.FASE2;
  return FASES.FASE3;
}

/**
 * Calcula todas las aportaciones de un mes concreto, dado el estado
 * actual de los fondos (saldos). No modifica `saldos`.
 */
function calcularAportacionesMes(config, saldos) {
  const participacion = calcularParticipacion(config);
  const dineroPersonal = calcularDineroPersonal(config);
  const gasto = calcularGastoFamiliar(config, participacion);
  const fase = determinarFase(saldos, config);
  const objetivoEmergencia = calcularObjetivoEmergencia(config);

  const faltaPersonalA = Math.max(0, config.fondosPersonales.objetivoMiembroA - saldos.fondoPersonalMiembroA);
  const faltaPersonalB = Math.max(0, config.fondosPersonales.objetivoMiembroB - saldos.fondoPersonalMiembroB);

  let aportacionPersonalA = 0;
  let aportacionPersonalB = 0;
  let fondoEmergencia = { total: 0, a: 0, b: 0 };
  let fondoObjetivos = { total: 0, a: 0, b: 0 };
  let fondoInversion = { total: 0, a: 0, b: 0 };

  const ingresosTotal = participacion.total;

  if (fase === FASES.FASE1) {
    const cuota = config.fondosPersonales.cuotaMensual;
    aportacionPersonalA = Math.min(cuota, faltaPersonalA);
    aportacionPersonalB = Math.min(cuota, faltaPersonalB);

    const cma =
      ingresosTotal - gasto.total - dineroPersonal.total - (aportacionPersonalA + aportacionPersonalB);
    const pcts = config.porcentajesCapacidadAhorro.fase1;
    const emergenciaTotal = round((cma * pcts.emergencia) / 100);
    const objetivosTotal = round((cma * pcts.objetivos) / 100);
    const inversionTotal = cma - emergenciaTotal - objetivosTotal; // resto exacto

    fondoEmergencia.total = emergenciaTotal;
    fondoObjetivos.total = objetivosTotal;
    fondoInversion.total = inversionTotal;
  } else if (fase === FASES.FASE2) {
    const cma = ingresosTotal - gasto.total - dineroPersonal.total;
    const pcts = config.porcentajesCapacidadAhorro.fase2;
    const emergenciaTotal = round((cma * pcts.emergencia) / 100);
    const objetivosTotal = round((cma * pcts.objetivos) / 100);
    const inversionTotal = cma - emergenciaTotal - objetivosTotal;

    fondoEmergencia.total = emergenciaTotal;
    fondoObjetivos.total = objetivosTotal;
    fondoInversion.total = inversionTotal;
  } else if (fase === FASES.FASE3) {
    const cma = ingresosTotal - gasto.total - dineroPersonal.total;
    const pcts = config.porcentajesCapacidadAhorro.fase3;
    const objetivosTotal = round((cma * pcts.objetivos) / 100);
    const inversionTotal = cma - objetivosTotal;

    fondoObjetivos.total = objetivosTotal;
    fondoInversion.total = inversionTotal;
  } else if (fase === FASES.REPOSICION_FASE3) {
    // El Fondo de Emergencia ya está completo, pero falta reponer algún
    // Fondo Personal. Regla acordada con el usuario: se repone al MISMO
    // ritmo que en la Fase 1 (la cuota fija del Anexo I, ej. 100€/mes por
    // persona), nunca más rápido. Esa cuota se financia recortando a
    // partes iguales (50% / 50%) lo que le tocaría ese mes a Objetivos
    // y a Inversión. El Fondo de Emergencia no se toca.
    const cma = ingresosTotal - gasto.total - dineroPersonal.total;
    const cuota = config.fondosPersonales.cuotaMensual;
    aportacionPersonalA = Math.min(cuota, faltaPersonalA);
    aportacionPersonalB = Math.min(cuota, faltaPersonalB);
    const cuotaTotal = aportacionPersonalA + aportacionPersonalB;

    const pcts = config.porcentajesCapacidadAhorro.fase3;
    let objetivosTotal = round((cma * pcts.objetivos) / 100);
    let inversionTotal = cma - objetivosTotal;

    const recorteObjetivos = Math.min(objetivosTotal, round(cuotaTotal / 2));
    const recorteInversion = Math.min(inversionTotal, cuotaTotal - recorteObjetivos);

    fondoObjetivos.total = objetivosTotal - recorteObjetivos;
    fondoInversion.total = inversionTotal - recorteInversion;
  }

  // Reparto de cada fondo compartido entre A y B, a prorrata de ingresos
  const splitEmergencia = splitExact(fondoEmergencia.total, participacion.pctA);
  fondoEmergencia.a = splitEmergencia.a;
  fondoEmergencia.b = splitEmergencia.b;

  const splitObjetivos = splitExact(fondoObjetivos.total, participacion.pctA);
  fondoObjetivos.a = splitObjetivos.a;
  fondoObjetivos.b = splitObjetivos.b;

  const splitInversion = splitExact(fondoInversion.total, participacion.pctA);
  fondoInversion.a = splitInversion.a;
  fondoInversion.b = splitInversion.b;

  // --- Ajuste de redondeo: cada persona debe aportar EXACTAMENTE su nómina ---
  const totalAsignadoA =
    gasto.aportacionA + dineroPersonal.A + aportacionPersonalA + fondoEmergencia.a + fondoObjetivos.a + fondoInversion.a;
  const residuoA = config.ingresos.miembroA - totalAsignadoA;

  let ajusteRedondeoInversion = 0;
  if (fondoInversion.total > 0 || residuoA !== 0) {
    ajusteRedondeoInversion = residuoA;
    fondoInversion.a += residuoA;
    fondoInversion.b -= residuoA;
  }

  return {
    fase,
    objetivoEmergencia,
    participacion,
    dineroPersonal,
    gasto,
    aportacionPersonalA,
    aportacionPersonalB,
    fondoEmergencia,
    fondoObjetivos,
    fondoInversion,
    ajusteRedondeoInversion,
    totalTransferenciasA:
      gasto.transferenciaA + aportacionPersonalA + fondoEmergencia.a + fondoObjetivos.a + fondoInversion.a,
    totalTransferenciasB:
      gasto.transferenciaB + aportacionPersonalB + fondoEmergencia.b + fondoObjetivos.b + fondoInversion.b,
  };
}

/** Aplica las aportaciones de un mes a los saldos de los fondos (muta una copia) */
function aplicarAportaciones(saldos, aportaciones) {
  return {
    fondoPersonalMiembroA: saldos.fondoPersonalMiembroA + aportaciones.aportacionPersonalA,
    fondoPersonalMiembroB: saldos.fondoPersonalMiembroB + aportaciones.aportacionPersonalB,
    fondoEmergencia: saldos.fondoEmergencia + aportaciones.fondoEmergencia.total,
    fondoObjetivos: saldos.fondoObjetivos + aportaciones.fondoObjetivos.total,
    fondoInversion: saldos.fondoInversion + aportaciones.fondoInversion.total,
  };
}

const NOMBRE_FONDO_A_CLAVE = {
  emergencia: "fondoEmergencia",
  personalA: "fondoPersonalMiembroA",
  personalB: "fondoPersonalMiembroB",
  objetivos: "fondoObjetivos",
  inversion: "fondoInversion",
};

/** Aplica un evento manual (uso de un fondo) sobre los saldos */
function aplicarEvento(saldos, evento) {
  const clave = NOMBRE_FONDO_A_CLAVE[evento.fondo];
  if (!clave) return saldos;
  const nuevo = { ...saldos };
  nuevo[clave] = Math.max(0, nuevo[clave] - evento.importe);
  return nuevo;
}

/**
 * Proyecta el sistema mes a mes desde `saldosActuales`, aplicando los
 * eventos configurados (usos de fondos) en el mes que corresponda.
 * Devuelve un array de snapshots, uno por mes.
 */
function proyectar(config) {
  const meses = config.simulacion.mesesAProyectar;
  const eventosPorMes = {};
  (config.simulacion.eventos || []).forEach((ev) => {
    eventosPorMes[ev.mes] = eventosPorMes[ev.mes] || [];
    eventosPorMes[ev.mes].push(ev);
  });

  let saldos = { ...config.saldosActuales };
  const snapshots = [];

  for (let mes = 1; mes <= meses; mes++) {
    const aportaciones = calcularAportacionesMes(config, saldos);
    saldos = aplicarAportaciones(saldos, aportaciones);

    const eventosDelMes = eventosPorMes[mes] || [];
    eventosDelMes.forEach((ev) => {
      saldos = aplicarEvento(saldos, ev);
    });

    snapshots.push({
      mes,
      fase: aportaciones.fase,
      aportaciones,
      saldos: { ...saldos },
      eventos: eventosDelMes,
    });
  }

  return snapshots;
}

// Exponer en window (script clásico, sin módulos, para poder abrir el
// archivo directamente haciendo doble clic sin servidor)
if (typeof window !== "undefined") {
  window.SFFEngine = {
    FASES,
    calcularParticipacion,
    calcularDineroPersonal,
    calcularGastoFamiliar,
    calcularObjetivoEmergencia,
    determinarFase,
    calcularAportacionesMes,
    aplicarAportaciones,
    aplicarEvento,
    proyectar,
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    FASES,
    calcularParticipacion,
    calcularDineroPersonal,
    calcularGastoFamiliar,
    calcularObjetivoEmergencia,
    determinarFase,
    calcularAportacionesMes,
    aplicarAportaciones,
    aplicarEvento,
    proyectar,
  };
}

/* ============================================================
 * CAPA DE OPERACIÓN — qué hacer cada mes, en concreto
 * ============================================================ */

/**
 * Genera la lista literal de transferencias a ejecutar el día 3,
 * ordenadas por prioridad del sistema. Cada orden sale SIEMPRE de la
 * cuenta personal Santander del miembro que aporta.
 */
function generarOrdenesTransferencia(config, saldos) {
  const r = calcularAportacionesMes(config, saldos);
  const A = config.familia.nombreMiembroA;
  const B = config.familia.nombreMiembroB;
  const ordenes = [];

  const push = (miembro, desde, hacia, importe, tipo, nota) => {
    if (importe > 0) ordenes.push({ miembro, desde, hacia, importe, tipo, nota: nota || "" });
  };

  push(A, `Santander Personal ${A}`, "Santander Común", r.gasto.transferenciaA, "santander",
    r.gasto.domiciliadoA > 0 ? `Ya paga ${r.gasto.domiciliadoA} € en recibos domiciliados` : "");
  push(B, `Santander Personal ${B}`, "Santander Común", r.gasto.transferenciaB, "santander",
    r.gasto.domiciliadoB > 0 ? `Ya paga ${r.gasto.domiciliadoB} € en recibos domiciliados` : "");

  push(A, `Santander Personal ${A}`, `Revolut Personal ${A}`, r.aportacionPersonalA, "revolut", "Fondo de imprevistos");
  push(B, `Santander Personal ${B}`, `Revolut Personal ${B}`, r.aportacionPersonalB, "revolut", "Fondo de imprevistos");

  push(A, `Santander Personal ${A}`, "Revolut Común", r.fondoEmergencia.a, "revolut", "Fondo de emergencia");
  push(B, `Santander Personal ${B}`, "Revolut Común", r.fondoEmergencia.b, "revolut", "Fondo de emergencia");

  push(A, `Santander Personal ${A}`, "Trade Republic Objetivos", r.fondoObjetivos.a, "objetivos", "");
  push(B, `Santander Personal ${B}`, "Trade Republic Objetivos", r.fondoObjetivos.b, "objetivos", "");

  push(A, `Santander Personal ${A}`, "Trade Republic Inversión", r.fondoInversion.a, "inversion", "");
  push(B, `Santander Personal ${B}`, "Trade Republic Inversión", r.fondoInversion.b, "inversion", "");

  return {
    aportaciones: r,
    ordenes,
    totalA: r.totalTransferenciasA,
    totalB: r.totalTransferenciasB,
    quedaEnPersonalA: r.dineroPersonal.A,
    quedaEnPersonalB: r.dineroPersonal.B,
  };
}

/** Destino del excedente del día 5, según la fase activa */
function destinoExcedente(fase) {
  if (fase === FASES.FASE1) return { nombre: "Revolut Común · Fondo de Emergencia", tipo: "revolut" };
  if (fase === FASES.FASE2) return { nombre: "Trade Republic · Objetivos", tipo: "objetivos" };
  return { nombre: "Trade Republic · Inversión", tipo: "inversion" };
}

/**
 * Revisión del día 5: dado el saldo real de las cuentas operativas,
 * calcula cuánto sobra en cada una y a dónde debe ir.
 */
function calcularExcedentes(config, saldosOperativos, fase) {
  const destino = destinoExcedente(fase);
  const limComun = config.limitesOperativos.cuentaComun;
  const limPersonal = config.limitesOperativos.cuentaPersonal;
  const A = config.familia.nombreMiembroA;
  const B = config.familia.nombreMiembroB;

  const filas = [
    { cuenta: "Santander Común", saldo: saldosOperativos.comun || 0, limite: limComun },
    { cuenta: `Santander Personal ${A}`, saldo: saldosOperativos.personalA || 0, limite: limPersonal },
    { cuenta: `Santander Personal ${B}`, saldo: saldosOperativos.personalB || 0, limite: limPersonal },
  ].map((f) => ({ ...f, excedente: Math.max(0, Math.round(f.saldo - f.limite)) }));

  return { filas, destino, total: filas.reduce((acc, f) => acc + f.excedente, 0) };
}

/** Meses que faltan para el próximo cambio de fase, según la proyección */
function mesesHastaCambioDeFase(config) {
  const snapshots = proyectar(config);
  if (!snapshots.length) return null;
  const faseInicial = determinarFase(config.saldosActuales, config);
  const cambio = snapshots.find((s) => s.fase !== faseInicial);
  if (!cambio) return null;
  return { meses: cambio.mes, faseNueva: cambio.fase, faseAnterior: faseInicial };
}

if (typeof window !== "undefined") {
  window.SFFEngine.generarOrdenesTransferencia = generarOrdenesTransferencia;
  window.SFFEngine.calcularExcedentes = calcularExcedentes;
  window.SFFEngine.destinoExcedente = destinoExcedente;
  window.SFFEngine.mesesHastaCambioDeFase = mesesHastaCambioDeFase;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports.generarOrdenesTransferencia = generarOrdenesTransferencia;
  module.exports.calcularExcedentes = calcularExcedentes;
  module.exports.destinoExcedente = destinoExcedente;
  module.exports.mesesHastaCambioDeFase = mesesHastaCambioDeFase;
}
