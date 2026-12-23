/* ============================================================
 * SFF CORE — datos, compatibilidad y cálculos sobre el motor.
 * No reescribe reglas: todo reparto sale de SFFEngine.
 * ============================================================ */
(function (root) {
  "use strict";
  const E = root.SFFEngine || (typeof require !== "undefined" ? require("./engine.js") : null);

  /* ---------- utilidades ---------- */
  const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
  const num = (v) => {
    if (typeof v === "number") return isFinite(v) ? v : 0;
    if (v == null || v === "") return 0;
    const s = String(v).trim().replace(/\s/g, "").replace(/€/g, "");
    // admite 1.234,56 · 1234,56 · 1.234 · 1234.56
    let norm;
    if (s.indexOf(",") >= 0) norm = s.replace(/\./g, "").replace(",", ".");
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) norm = s.replace(/\./g, "");
    else norm = s;
    const n = parseFloat(norm);
    return isFinite(n) ? n : 0;
  };
  /* ---------- nombres de los bancos (ajustes.bancos; por defecto los de siempre) ----------
   * diario: el de las cuentas del día a día (común y de cada uno); colchones: el de los colchones y la
   * emergencia; metas: el de Objetivos e Inversión. Los textos usan BN.d, BN.c y BN.m, que leen los
   * de los datos que se están viendo (fijarBancos lo llama analizar y la app antes de pintar).
   */
  const BANCOS_DEF = { diario: "Santander", colchones: "Revolut", metas: "Trade Republic" };
  function bancosDe(d) {
    const b = (d && d.ajustes && d.ajustes.bancos) || {};
    const t = (v, def) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, 30) || def;
    return { diario: t(b.diario, BANCOS_DEF.diario), colchones: t(b.colchones, BANCOS_DEF.colchones), metas: t(b.metas, BANCOS_DEF.metas) };
  }
  let bancosCtx = Object.assign({}, BANCOS_DEF);
  const fijarBancos = (d) => (bancosCtx = bancosDe(d));
  const BN = { get d() { return bancosCtx.diario; }, get c() { return bancosCtx.colchones; }, get m() { return bancosCtx.metas; } };
  const clone = (o) => JSON.parse(JSON.stringify(o));

  /* ---------- intereses de las cuentas remuneradas (ajustes.intereses: % bruto al año por hucha) ---------- */
  const FONDOS_INTERES = ["fondoPersonalMiembroA", "fondoPersonalMiembroB", "fondoEmergencia", "fondoObjetivos"];
  const IRPF_INTERESES = 19; // los intereses de una cuenta tributan desde el primer euro al 19 %
  function interesesDe(d) {
    const x = (d && d.ajustes && d.ajustes.intereses) || {};
    const out = {};
    FONDOS_INTERES.forEach((f) => { const v = Math.min(20, Math.max(0, num(x[f]))); if (v > 0) out[f] = v; });
    return out;
  }
  /** Interés neto de cada mes (tanto por uno) para cada hucha con interés; null si ninguna tiene */
  function tasasInteres(d) {
    const x = interesesDe(d);
    const ks = Object.keys(x);
    if (!ks.length) return null;
    const out = {};
    ks.forEach((f) => (out[f] = Math.pow(1 + (x[f] * (1 - IRPF_INTERESES / 100)) / 100, 1 / 12) - 1));
    return out;
  }

  /* ---------- impuestos al vender bolsa (base del ahorro del IRPF, territorio común, 2026) ---------- */
  const ESCALA_AHORRO = [[6000, 19], [44000, 21], [150000, 23], [100000, 27], [Infinity, 30]]; // [ancho del tramo, %]
  function irpfAhorro(base) {
    let t = 0, resto = Math.max(0, num(base));
    for (const [w, p] of ESCALA_AHORRO) { const x = Math.min(resto, w); t += (x * p) / 100; resto -= x; if (resto <= 0) break; }
    return r2(t);
  }
  /** De quién es la cuenta de Inversión: A, B o AB (a medias, cada uno con su escala). Por defecto A */
  const titularInversion = (d) => { const t = d && d.ajustes && d.ajustes.inversionTitular; return t === "B" || t === "AB" ? t : "A"; };
  /** IRPF de una ganancia de bolsa en un año (sin otras ganancias ni pérdidas que compensar) */
  function impuestoGanancia(d, g) {
    g = num(g);
    if (!(g > 0.5)) return 0;
    return titularInversion(d) === "AB" ? r2(2 * irpfAhorro(g / 2)) : irpfAhorro(g);
  }
  /** Lo que hay que vender para que, quitado el impuesto, queden `neto` euros (frac = parte de ganancia de lo vendido) */
  function brutoParaNeto(d, neto, frac) {
    if (!(frac > 0) || !(neto > 0)) return r2(Math.max(0, neto));
    let v = neto;
    for (let i = 0; i < 30; i++) { const nv = neto + impuestoGanancia(d, v * frac); if (Math.abs(nv - v) < 0.01) { v = nv; break; } v = nv; }
    return r2(v);
  }
  /** Parte de ganancia de cada euro de la cuenta: 1 − aportado / valor (0 si pierde o no se sabe lo aportado) */
  const fracGanancia = (valor, aportado) => (valor > 0 && aportado != null ? Math.max(0, Math.min(1, 1 - aportado / valor)) : 0);
  const nowISO = () => new Date().toISOString();
  const rnd4 = () => Math.random().toString(36).slice(2, 6).padEnd(4, "x");
  const genId = (p) => `${p}_${Date.now()}_${rnd4()}`;
  function hash(s) {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function deepMerge(base, extra) {
    const out = clone(base);
    if (!extra || typeof extra !== "object") return out;
    for (const k of Object.keys(extra)) {
      const v = extra[k];
      if (v && typeof v === "object" && !Array.isArray(v) && out[k] && typeof out[k] === "object") out[k] = deepMerge(out[k], v);
      else if (v !== undefined) out[k] = v;
    }
    return out;
  }

  /* ---------- fechas (mes = "YYYY-MM") ---------- */
  const MES_C = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const MES_L = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const pad = (n) => String(n).padStart(2, "0");
  function hoyISO(d) {
    d = d || new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  const ymDe = (fecha) => String(fecha || "").slice(0, 7);
  const diaDe = (fecha) => parseInt(String(fecha).slice(8, 10), 10) || 1;
  function addMonths(ym, n) {
    const [y, m] = ym.split("-").map(Number);
    const t = y * 12 + (m - 1) + n;
    return `${Math.floor(t / 12)}-${pad((t % 12) + 1)}`;
  }
  function diffMonths(a, b) {
    const [ya, ma] = a.split("-").map(Number);
    const [yb, mb] = b.split("-").map(Number);
    return (yb * 12 + mb) - (ya * 12 + ma);
  }
  function diasMes(ym) {
    const [y, m] = ym.split("-").map(Number);
    return new Date(y, m, 0).getDate();
  }
  const mesCorto = (ym) => `${MES_C[+ym.slice(5, 7) - 1]} ${ym.slice(0, 4)}`;
  const mesLargo = (ym) => `${MES_L[+ym.slice(5, 7) - 1]} de ${ym.slice(0, 4)}`;
  const mesSolo = (ym) => MES_C[+ym.slice(5, 7) - 1];
  const fechaCorta = (f) => `${diaDe(f)} ${MES_C[+f.slice(5, 7) - 1]}`;
  const fechaDiaMes = (f) => `${diaDe(f)} de ${MES_L[+f.slice(5, 7) - 1]}`;
  const fechaLarga = (f) => `${diaDe(f)} ${MES_C[+f.slice(5, 7) - 1]} ${f.slice(0, 4)}`;
  /** Mes cuyo ciclo (órdenes del día 3) ya está reflejado en una medición hecha en `fecha` */
  const mesBaseDeFecha = (fecha) => (diaDe(fecha) >= 3 ? ymDe(fecha) : addMonths(ymDe(fecha), -1));
  /** Próximo día 3 a partir de hoy */
  const cicloProximo = (hoy) => (diaDe(hoy) <= 3 ? ymDe(hoy) : addMonths(ymDe(hoy), 1));

  /* ---------- formato ---------- */
  function grupos(intStr) {
    return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  function eur(n, o) {
    o = o || {};
    n = Number(n) || 0;
    const dec = o.dec != null ? o.dec : 0;
    const neg = n < 0;
    const abs = Math.abs(n);
    let [i, d] = abs.toFixed(dec).split(".");
    let s = grupos(i) + (d ? "," + d : "");
    if (o.signo) s = (neg ? "−" : n > 0 ? "+" : "") + s;
    else if (neg) s = "−" + s;
    return o.sinUnidad ? s : s + " €";
  }
  const eur2 = (n) => eur(n, { dec: Math.round(n * 100) % 100 === 0 ? 0 : 2 });
  function compacto(n) {
    const a = Math.abs(n);
    if (a >= 1e6) return (n / 1e6).toFixed(1).replace(".", ",") + " M";
    if (a >= 1e4) return Math.round(n / 1e3) + " k";
    if (a >= 1e3) return (n / 1e3).toFixed(1).replace(".", ",").replace(",0", "") + " k";
    return String(Math.round(n));
  }
  const pct = (x, dec) => (x * 100).toFixed(dec || 0).replace(".", ",") + " %";

  /* ---------- modelo ---------- */
  const FONDOS = ["fondoPersonalMiembroA", "fondoPersonalMiembroB", "fondoEmergencia", "fondoObjetivos", "fondoInversion"];
  const OPERATIVOS = ["comun", "personalA", "personalB"];
  const CUENTAS = ["personalA", "personalB", "comun", "emergencia", "objetivos", "inversion"];
  const CUENTA_A_FONDO = { personalA: "fondoPersonalMiembroA", personalB: "fondoPersonalMiembroB", emergencia: "fondoEmergencia", objetivos: "fondoObjetivos", inversion: "fondoInversion" };
  // claves de evento del motor (NOMBRE_FONDO_A_CLAVE) coinciden con las cuentas
  const ES_FONDO = { personalA: 1, personalB: 1, emergencia: 1, objetivos: 1, inversion: 1 };
  const GRUPOS = ["personales", "emergencia", "objetivos", "inversion"];
  const TIPOS_GASTO = {
    individual: { nombre: "Individual", ayuda: "Lo paga quien lo gasta, de su colchón" },
    familiarPequeno: { nombre: "Familiar pequeño", ayuda: "Sale de la cuenta común" },
    familiarSerio: { nombre: "Familiar imprevisto serio", ayuda: "Sale de la hucha de emergencia" },
    familiarPrevisto: { nombre: "Familiar previsto", ayuda: "Sale de Objetivos" },
  };
  /** Cadena de cuentas: primero la que marca la regla; si no llega, las siguientes */
  function cadenaReparto(tipoGasto, persona) {
    switch (tipoGasto) {
      case "individual": return [persona === "B" ? "personalB" : "personalA", "emergencia", "inversion"];
      case "familiarPequeno": return ["comun", "emergencia"];
      case "familiarSerio": return ["emergencia", "objetivos", "inversion"];
      case "familiarPrevisto": return ["objetivos", "inversion", "emergencia"];
      default: return ["emergencia"];
    }
  }
  function tipoPorCuenta(c) {
    return c === "personalA" || c === "personalB" ? "individual" : c === "comun" ? "familiarPequeno" : c === "objetivos" ? "familiarPrevisto" : "familiarSerio";
  }

  const PCT_DEF = {
    fase1: { emergencia: 75, objetivos: 16.6667, inversion: 8.3333 },
    fase2: { emergencia: 64.2857, objetivos: 28.5714, inversion: 7.1429 },
    fase3: { objetivos: 57.1429, inversion: 42.8571 },
  };
  const PARAMS_VACIOS = {
    familia: { nombreMiembroA: "Miembro A", nombreMiembroB: "Miembro B" },
    ingresos: { miembroA: 0, miembroB: 0 },
    gastoFamiliar: { total: 0, domiciliadoMiembroA: 0, domiciliadoMiembroB: 0 },
    dineroPersonal: { limiteMaximoMayorAportante: 0, limiteMinimo: 0 },
    fondosPersonales: { objetivoMiembroA: 0, objetivoMiembroB: 0, cuotaMensual: 0 },
    fondoEmergencia: { mesesCobertura: 6 },
    limitesOperativos: { cuentaComun: 0, cuentaPersonal: 0 },
    porcentajesCapacidadAhorro: PCT_DEF,
    pagasExtra: { miembroA: [], miembroB: [], personalPct: 0, reparto: "fase" },
  };
  const PERIODOS = [1, 2, 3, 4, 6, 12];
  function normPagas(pe) {
    const o = Object.assign({ miembroA: [], miembroB: [], personalPct: 0, reparto: "fase" }, pe || {});
    const lista = (l) => (Array.isArray(l) ? l : [])
      .map((x) => ({ mes: Math.round(num(x && x.mes)), importe: r2(num(x && x.importe)) }))
      .filter((x) => x.mes >= 1 && x.mes <= 12 && x.importe > 0)
      .sort((a, b) => a.mes - b.mes);
    return { miembroA: lista(o.miembroA), miembroB: lista(o.miembroB), personalPct: Math.min(100, Math.max(0, num(o.personalPct))), reparto: o.reparto === "porcentajes" ? "porcentajes" : "fase" };
  }
  const COLECCIONES = ["estados", "anexo", "imprevistos", "domiciliaciones", "ordenesPermanentes", "metas", "ingresosExtra", "ingresosPeriodicos", "transferencias", "ninos", "controles"];
  const CLAVES_CONOCIDAS = ["formato", "version", "generadoPor", "guardadoEn", "guardadoPor", "estados", "anexo", "ajustes", "borrados", ...COLECCIONES];

  function vacio() {
    return { formato: "sff-datos", version: 3, guardadoEn: "", guardadoPor: "", estados: [], anexo: [], ajustes: { mesesAProyectar: 36 }, borrados: [], imprevistos: [], domiciliaciones: [], ordenesPermanentes: [], metas: [], ingresosExtra: [], ingresosPeriodicos: [], transferencias: [], ninos: [], controles: [], extra: {} };
  }

  function normSaldos(s) {
    const o = {};
    FONDOS.forEach((k) => (o[k] = r2(num(s && s[k]))));
    return o;
  }
  function normOper(s) {
    const o = {};
    OPERATIVOS.forEach((k) => (o[k] = r2(num(s && s[k]))));
    return o;
  }
  const totalFondos = (s) => r2(FONDOS.reduce((a, k) => a + (Number(s[k]) || 0), 0));
  const porGrupo = (s) => ({
    personales: r2(s.fondoPersonalMiembroA + s.fondoPersonalMiembroB),
    emergencia: r2(s.fondoEmergencia),
    objetivos: r2(s.fondoObjetivos),
    inversion: r2(s.fondoInversion),
  });

  function normIngreso(x) {
    const tipo = x.tipo === "previsto" ? "previsto" : "real";
    const out = Object.assign({}, x, {
      id: x.id || genId("ing"),
      tipo,
      concepto: String(x.concepto || "Ingreso extra"),
      importe: r2(num(x.importe)),
      cuenta: OPERATIVOS.includes(x.cuenta) ? x.cuenta : "comun",
      destino: x.destino === "personal" ? "personal" : "fase",
      // ¿cuenta como mejora frente al plan? (no: es como nómina, el plan también lo incluye)
      mejora: tipo === "real" ? x.mejora !== false : false,
      guardadoEn: x.guardadoEn || nowISO(),
    });
    // reparto elegido: a qué fondos y cuentas de Santander va (si falta, se decide según la fase)
    if (Array.isArray(x.reparto)) {
      const rep = x.reparto.map((l) => ({ destino: l.destino, importe: r2(num(l.importe)) })).filter((l) => DESTINOS_ING.includes(l.destino) && l.importe > 0);
      if (rep.length) { out.reparto = rep; out.destino = rep.some((l) => FONDOS.includes(l.destino)) ? "fase" : "personal"; } else delete out.reparto;
    }
    if (tipo === "real") { out.fecha = String(x.fecha || hoyISO()).slice(0, 10); out.movido = x.movido !== false; delete out.mes; delete out.mesReferencia; }
    else { out.mes = Math.max(1, Math.round(num(x.mes) || 1)); delete out.fecha; delete out.movido; }
    return out;
  }
  const DESTINOS_ING = ["fondoEmergencia", "fondoObjetivos", "fondoInversion", "fondoPersonalMiembroA", "fondoPersonalMiembroB", "comun", "personalA", "personalB"];
  /** Partes de un ingreso: lo que va a fondos (hay que moverlo) y lo que se queda en cuentas de Santander */
  function partesIngreso(i, fondoFase) {
    const aFondos = {}, aCuentas = {};
    if (i.reparto && i.reparto.length) i.reparto.forEach((l) => { const t = FONDOS.includes(l.destino) ? aFondos : aCuentas; t[l.destino] = r2((t[l.destino] || 0) + l.importe); });
    else if (i.destino === "personal") aCuentas[i.cuenta] = i.importe;
    else if (fondoFase) aFondos[fondoFase] = i.importe;
    const enFondos = r2(Object.keys(aFondos).reduce((a, k) => a + aFondos[k], 0));
    return { aFondos, aCuentas, enFondos, automatico: !(i.reparto && i.reparto.length) && i.destino !== "personal" };
  }
  /** Reparto que propone el plan para un ingreso extra: como las pagas extra del Anexo */
  function propuestaIngreso(params, importe, fase) {
    importe = r2(num(importe));
    if (!(importe > 0)) return [];
    const pe = params.pagasExtra || {};
    if (pe.reparto === "porcentajes") {
      const pc = params.porcentajesCapacidadAhorro[CLAVE_FASE_PCT(fase)];
      const out = [];
      if (CLAVE_FASE_PCT(fase) === "fase3") { const ob = Math.round((importe * pc.objetivos) / 100); out.push({ destino: "fondoObjetivos", importe: ob }, { destino: "fondoInversion", importe: r2(importe - ob) }); }
      else { const em = Math.round((importe * pc.emergencia) / 100), ob = Math.round((importe * pc.objetivos) / 100); out.push({ destino: "fondoEmergencia", importe: em }, { destino: "fondoObjetivos", importe: ob }, { destino: "fondoInversion", importe: r2(importe - em - ob) }); }
      return out.filter((l) => l.importe > 0);
    }
    return [{ destino: FONDO_DESTINO_EXC[E.destinoExcedente(fase).tipo], importe }];
  }
  function normImprevisto(i) {
    const tipo = i.tipo === "simulado" ? "simulado" : "real";
    const origen = (Array.isArray(i.origen) ? i.origen : [])
      .map((o) => ({ cuenta: o.cuenta, importe: r2(num(o.importe)) }))
      .filter((o) => CUENTAS.includes(o.cuenta) && o.importe > 0);
    const out = Object.assign({}, i, {
      id: i.id || genId("imp"),
      tipo,
      descripcion: String(i.descripcion || "Gasto extra"),
      importe: r2(num(i.importe)),
      origen,
      guardadoEn: i.guardadoEn || nowISO(),
    });
    if (tipo === "real") {
      out.fecha = String(i.fecha || hoyISO()).slice(0, 10);
      delete out.mes; delete out.mesReferencia;
    } else {
      out.mes = Math.max(1, Math.round(num(i.mes) || 1));
      delete out.fecha;
    }
    if (!TIPOS_GASTO[out.tipoGasto]) out.tipoGasto = tipoPorCuenta(origen[0] ? origen[0].cuenta : "emergencia");
    return out;
  }

  /* ---------- transferencias entre cuentas (puntuales) ---------- */
  // cuentas: las del día a día (comun, personalA, personalB), los fondos (FONDOS) y las de los niños ("nino:<id>")
  const esOper = (c) => OPERATIVOS.includes(c);
  const esFondo = (c) => FONDOS.includes(c);
  const esNino = (c) => /^nino:/.test(String(c || ""));
  const cuentaTOk = (c) => esOper(c) || esFondo(c) || esNino(c);
  const TIPOS_TRANSF = {
    ahorro: { nombre: "Ahorro extra", ayuda: "Del día a día a una hucha: suma al ahorro y no cuenta como gasto del mes" },
    desvio: { nombre: "Sacado de los ahorros", get ayuda() { return `De una hucha al día a día: es un desvío del plan, no ahorro en ${BN.d}`; } },
    recolocar: { nombre: "Entre huchas", ayuda: "No cambia el patrimonio; si toca Inversión, ajusta lo aportado" },
    entreCuentas: { nombre: "Entre cuentas del día a día", ayuda: "No cambia nada para la familia; corrige lo que sobra de cada cuenta" },
    ninos: { nombre: "Aportación extra a los niños", ayuda: "Suma a lo aportado en su cuenta; cuenta como ahorro" },
  };
  function tipoTransferencia(t) {
    if (esNino(t.destino)) return "ninos";
    if (esOper(t.origen) && esFondo(t.destino)) return "ahorro";
    if (esFondo(t.origen) && esOper(t.destino)) return "desvio";
    if (esFondo(t.origen) && esFondo(t.destino)) return "recolocar";
    return "entreCuentas";
  }
  function normTransferencia(x) {
    const out = Object.assign({}, x, {
      id: x.id || genId("trf"),
      fecha: /^\d{4}-\d{2}-\d{2}/.test(String(x.fecha || "")) ? String(x.fecha).slice(0, 10) : hoyISO(),
      origen: String(x.origen || ""),
      destino: String(x.destino || ""),
      importe: r2(num(x.importe)),
      concepto: String(x.concepto || "").slice(0, 80),
      guardadoEn: x.guardadoEn || nowISO(),
    });
    return out;
  }
  const transfValida = (t) => t.importe > 0 && t.origen !== t.destino && (esOper(t.origen) || esFondo(t.origen)) && cuentaTOk(t.destino);
  /** Transferencias con fecha en (desde, hasta] */
  const transferenciasEntre = (d, desde, hasta) => (d.transferencias || []).filter((t) => t.fecha > desde && (!hasta || t.fecha <= hasta));

  /* ---------- cuentas de los niños (fuera del patrimonio familiar) ---------- */
  function normNino(x) {
    const ymOk2 = (v) => /^\d{4}-\d{2}$/.test(String(v || ""));
    const inicio = ymOk2(x.inicio) ? String(x.inicio) : ymDe(hoyISO());
    let aps = (Array.isArray(x.aportaciones) ? x.aportaciones : []).filter((a) => a && ymOk2(a.desde)).map((a) => ({ desde: String(a.desde), importe: Math.max(0, r2(num(a.importe))) }));
    if (!aps.length) aps = [{ desde: inicio, importe: 30 }];
    aps.sort((a, b) => a.desde.localeCompare(b.desde));
    const unicos = [];
    aps.forEach((a) => { const i = unicos.findIndex((u) => u.desde === a.desde); if (i >= 0) unicos[i] = a; else unicos.push(a); });
    const perfil = ["global", "mixto", "conservador", "personal"].includes(x.perfil) ? x.perfil : "global";
    const out = Object.assign({}, x, {
      id: x.id || genId("nino"),
      nombre: String(x.nombre || "Niño").slice(0, 40),
      titular: x.titular === "B" ? "B" : "A",
      entidad: String(x.entidad == null ? `${BN.m}` : x.entidad).slice(0, 40),
      inicio,
      horizonte: Math.min(40, Math.max(1, Math.round(num(x.horizonte) || 20))),
      perfil,
      aportaciones: unicos,
      extras: (Array.isArray(x.extras) ? x.extras : []).filter((e) => e && num(e.importe) > 0).map((e) => ({ id: e.id || genId("nex"), fecha: /^\d{4}-\d{2}-\d{2}/.test(String(e.fecha || "")) ? String(e.fecha).slice(0, 10) : hoyISO(), importe: r2(num(e.importe)), concepto: String(e.concepto || "Aportación extra").slice(0, 80) })).sort((a, b) => a.fecha.localeCompare(b.fecha)),
      guardadoEn: x.guardadoEn || nowISO(),
    });
    if (perfil === "personal") { out.rentabilidad = r2(num(x.rentabilidad)); out.volatilidad = Math.max(0, r2(num(x.volatilidad))); }
    else { delete out.rentabilidad; delete out.volatilidad; }
    return out;
  }
  /** Lo que se transfiere ese mes (día de las órdenes) a la cuenta de un niño, según su historial */
  function aportacionNinoEn(n, ym) {
    if (ym < n.inicio) return 0;
    let v = 0;
    n.aportaciones.forEach((a) => { if (a.desde <= ym) v = a.importe; });
    return v;
  }
  /** Total que sale de la Cuenta común hacia los niños un mes */
  const ninosMes = (d, ym) => r2((d.ninos || []).reduce((a, n) => a + aportacionNinoEn(n, ym), 0));
  /** Aportado a la cuenta de un niño hasta una fecha: mensualidades + aportaciones extra + transferencias desde cuentas familiares */
  function aportadoNino(d, n, fecha) {
    const hasta = mesBaseDeFecha(fecha);
    let t = 0, men = 0, ext = 0, trf = 0;
    for (let m = n.inicio, k = 0; m <= hasta && k < 600; m = addMonths(m, 1), k++) men += aportacionNinoEn(n, m);
    n.extras.forEach((e) => { if (e.fecha <= fecha) ext += e.importe; });
    (d.transferencias || []).forEach((x) => { if (x.destino === "nino:" + n.id && x.fecha <= fecha) trf += x.importe; });
    t = men + ext + trf;
    return { total: r2(t), mensual: r2(men), extras: r2(ext), transferencias: r2(trf) };
  }
  /** Último valor apuntado de la cuenta de un niño (en una medición) */
  function valorNino(d, n, hastaFecha) {
    let out = null;
    d.estados.forEach((e) => { if (e.tipo !== "plan" && e.ninos && e.ninos[n.id] != null && e.ninos[n.id] !== "" && (!hastaFecha || e.fecha <= hastaFecha)) out = { fecha: e.fecha, valor: r2(num(e.ninos[n.id])) }; });
    return out;
  }
  function escenarioNino(n) {
    if (n.perfil === "personal") return { perfil: "personal", nombre: "Personalizado", rentabilidad: num(n.rentabilidad), volatilidad: num(n.volatilidad) };
    return Object.assign({ perfil: n.perfil }, PERFILES_INVERSION[n.perfil] || PERFILES_INVERSION.global);
  }
  /**
   * Horquilla de la cuenta de un niño: desde el último valor apuntado (o lo aportado si no hay),
   * con sus aportaciones mensuales hasta el final del horizonte. Caso malo (p10), normal (p50) y bueno (p90).
   */
  function horquillaNino(d, n, hoy, caminos) {
    hoy = hoy || hoyISO();
    const fin = addMonths(n.inicio, n.horizonte * 12);
    const val = valorNino(d, n);
    const mesHoy = mesBaseDeFecha(hoy);
    let m0, v0;
    if (val) { m0 = mesBaseDeFecha(val.fecha); v0 = val.valor; }
    else { m0 = mesHoy < n.inicio ? addMonths(n.inicio, -1) : mesHoy; v0 = aportadoNino(d, n, m0 + "-28").total; }
    const esc = escenarioNino(n);
    const T = Math.max(0, diffMonths(m0, fin));
    if (!T) return { escenario: esc, mes0: m0, inicio: r2(v0), fin, meses: [] };
    const N = caminos || 500;
    const mu = Math.log(1 + esc.rentabilidad / 100) / 12, sig = esc.volatilidad / 100 / Math.sqrt(12);
    const drift = mu - (sig * sig) / 2;
    let seed = 20261125 + (n.id.length * 7919);
    const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    const normal = () => { let u = 0, v = 0; while (u === 0) u = rnd(); while (v === 0) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const flujos = [];
    let ap = val ? aportadoNino(d, n, val.fecha).total : v0;
    const apS = [];
    for (let k = 1; k <= T; k++) { const m = addMonths(m0, k); const f = aportacionNinoEn(n, m); flujos.push(f); ap += f; apS.push(r2(ap)); }
    const vals = Array.from({ length: T }, () => new Float64Array(N));
    for (let c = 0; c < N; c++) {
      let v = v0;
      for (let k = 0; k < T; k++) { v = Math.max(0, v * Math.exp(drift + sig * normal()) + flujos[k]); vals[k][c] = v; }
    }
    const pct = (arr, q) => { const a = Array.from(arr).sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(q * a.length))]; };
    const meses = [];
    for (let k = 0; k < T; k++) meses.push({ mes: addMonths(m0, k + 1), aportado: apS[k], malo: r2(pct(vals[k], 0.1)), medio: r2(pct(vals[k], 0.5)), bueno: r2(pct(vals[k], 0.9)) });
    return { escenario: esc, mes0: m0, inicio: r2(v0), fin, meses };
  }
  /** Resumen de cada niño para las pantallas */
  function resumenNinos(d, hoy) {
    hoy = hoy || hoyISO();
    return (d.ninos || []).map((n) => {
      const ap = aportadoNino(d, n, hoy);
      const val = valorNino(d, n);
      const apVal = val ? aportadoNino(d, n, val.fecha).total : null;
      const mesHoy = mesBaseDeFecha(hoy);
      return { nino: n, aportado: ap, valor: val, aportadoAlValor: apVal, resultado: val ? r2(val.valor - apVal) : null, mensual: aportacionNinoEn(n, addMonths(mesHoy, 1) > n.inicio ? addMonths(mesHoy, 1) : n.inicio), empezado: n.inicio <= mesHoy, fin: addMonths(n.inicio, n.horizonte * 12) };
    });
  }

  /** Mes base (YYYY-MM) del último estado real; si no hay, el ciclo anterior a hoy */
  function mesBaseActual(d, hoy) {
    const est = d.estados.filter((e) => e.tipo !== "plan");
    if (!est.length) return mesBaseDeFecha(hoy || hoyISO());
    return mesBaseDeFecha(est[est.length - 1].fecha);
  }
  function ultimoEstado(d) {
    const est = d.estados.filter((e) => e.tipo !== "plan");
    return est.length ? est[est.length - 1] : null;
  }
  function mesObjetivo(imp, base) {
    return addMonths(imp.mesReferencia || base, imp.mes);
  }

  function ordenar(d) {
    d.estados.sort((a, b) => (a.fecha + (a.guardadoEn || "")).localeCompare(b.fecha + (b.guardadoEn || "")));
    d.anexo.sort((a, b) => (a.vigenteDesde + (a.guardadoEn || "")).localeCompare(b.vigenteDesde + (b.guardadoEn || "")));
    d.domiciliaciones.sort((a, b) => a.dia - b.dia);
    if (d.controles) d.controles.sort((a, b) => (a.fecha + a.guardadoEn).localeCompare(b.fecha + b.guardadoEn));
    if (d.transferencias) d.transferencias.sort((a, b) => (a.fecha + a.guardadoEn).localeCompare(b.fecha + b.guardadoEn));
    return d;
  }

  /** Migra ajustes.eventos (formato antiguo) a imprevistos simulados */
  function migrarEventos(d, eventos, guardadoEn) {
    if (!Array.isArray(eventos) || !eventos.length) return 0;
    const ids = new Set(d.imprevistos.map((i) => i.id));
    const borr = new Set(d.borrados);
    const base = mesBaseActual(d);
    const grupos = new Map();
    eventos.forEach((ev) => {
      if (!ev || !(num(ev.importe) > 0) || !ES_FONDO[ev.fondo]) return;
      const id = ev.imprevistoId || "imp_ev_" + hash(`${ev.mes}|${ev.fondo}|${num(ev.importe)}|${ev.descripcion || ""}`);
      if (ids.has(id) || borr.has(id)) return;
      if (!grupos.has(id)) grupos.set(id, { id, mes: ev.mes, descripcion: ev.descripcion, origen: [] });
      grupos.get(id).origen.push({ cuenta: ev.fondo, importe: r2(num(ev.importe)) });
    });
    grupos.forEach((g) => {
      const imp = normImprevisto({
        id: g.id,
        tipo: "simulado",
        mes: g.mes,
        mesReferencia: base,
        descripcion: g.descripcion || "Gasto extra",
        importe: r2(g.origen.reduce((a, o) => a + o.importe, 0)),
        origen: g.origen,
        tipoGasto: tipoPorCuenta(g.origen[0].cuenta),
        guardadoEn: guardadoEn || nowISO(),
        migradoDe: "ajustes.eventos",
      });
      if (imp.tipoGasto === "individual") imp.persona = g.origen[0].cuenta === "personalB" ? "B" : "A";
      d.imprevistos.push(imp);
    });
    return grupos.size;
  }

  /**
   * Lee un JSON (texto u objeto) en formato sff-datos (v1–v3) y lo deja
   * listo para la app. Conserva campos desconocidos para no perder nada.
   */
  function normalizar(raw) {
    let obj = raw;
    if (typeof raw === "string") {
      try { obj = JSON.parse(raw); } catch (e) { throw new Error("No es un JSON válido: " + e.message); }
    }
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) throw new Error("El archivo no contiene un objeto de datos.");
    if (obj.formato && obj.formato !== "sff-datos") throw new Error(`Formato desconocido: "${obj.formato}".`);
    if (!obj.formato && !Array.isArray(obj.estados) && !Array.isArray(obj.anexo)) throw new Error("No parece un archivo del Sistema Financiero Familiar.");
    const notas = [];
    if (obj.version > 3) notas.push(`El archivo es de una versión más nueva (${obj.version}); se ha leído lo que se reconoce.`);
    const d = vacio();
    d.guardadoEn = obj.guardadoEn || "";
    d.guardadoPor = obj.guardadoPor || "";
    d.generadoPor = obj.generadoPor || "";
    Object.keys(obj).forEach((k) => { if (!CLAVES_CONOCIDAS.includes(k)) d.extra[k] = obj[k]; });
    d.borrados = Array.from(new Set((obj.borrados || []).filter((x) => typeof x === "string")));
    const borr = new Set(d.borrados);
    d.estados = (obj.estados || []).filter((e) => e && e.fecha).map((e) => Object.assign({}, e, {
      id: e.id || genId("est"),
      fecha: String(e.fecha).slice(0, 10),
      tipo: e.tipo || "real",
      nota: e.nota || "",
      guardadoEn: e.guardadoEn || "",
      saldos: normSaldos(e.saldos),
      operativos: normOper(e.operativos),
      inversionAportado: e.inversionAportado == null || e.inversionAportado === "" ? undefined : r2(num(e.inversionAportado)),
      pendientesDeMover: (Array.isArray(e.pendientesDeMover) ? e.pendientesDeMover : []).filter((x) => x && x.ref && num(x.importe) > 0).map((x) => ({ ref: String(x.ref), tipo: x.tipo || "ingreso", concepto: String(x.concepto || "Dinero extra"), cuenta: OPERATIVOS.includes(x.cuenta) ? x.cuenta : "comun", importe: r2(num(x.importe)), aFondos: x.aFondos && typeof x.aFondos === "object" ? x.aFondos : {} })),
    }));
    d.anexo = (obj.anexo || []).filter((a) => a && a.params).map((a) => Object.assign({}, a, {
      id: a.id || genId("anx"),
      vigenteDesde: String(a.vigenteDesde || "1970-01-01").slice(0, 10),
      motivo: a.motivo || "",
      guardadoEn: a.guardadoEn || "",
      params: (() => { const pp = deepMerge(PARAMS_VACIOS, a.params); pp.pagasExtra = normPagas(pp.pagasExtra); return pp; })(),
    }));
    d.imprevistos = (obj.imprevistos || []).filter((i) => i && typeof i === "object").map(normImprevisto);
    d.domiciliaciones = (obj.domiciliaciones || []).filter((x) => x && typeof x === "object").map((x) => Object.assign({
      id: x.id || genId("dom"),
      concepto: String(x.concepto || "Recibo"),
      importe: r2(num(x.importe)),
      dia: Math.min(31, Math.max(1, Math.round(num(x.dia) || 1))),
      cuenta: OPERATIVOS.includes(x.cuenta) ? x.cuenta : "comun",
      cadaMeses: PERIODOS.includes(Math.round(num(x.cadaMeses))) ? Math.round(num(x.cadaMeses)) : 1,
      primerMes: Math.min(12, Math.max(1, Math.round(num(x.primerMes)) || +(String(x.guardadoEn || hoyISO()).slice(5, 7)) || 1)),
      importeTipo: x.importeTipo === "aproximado" ? "aproximado" : "fijo",
      guardadoEn: x.guardadoEn || "",
    }, x.personal && (x.cuenta === "personalA" || x.cuenta === "personalB") ? { personal: true } : {}, ymOk(x.desde) ? { desde: x.desde } : {}, ymOk(x.hasta) ? { hasta: x.hasta } : {}));
    d.ordenesPermanentes = (obj.ordenesPermanentes || []).filter((x) => x && x.miembro && x.destino).map((x) => ({
      id: x.id || `ord_${x.miembro}_${x.destino}`,
      // la versión antigua guarda las órdenes de la Común como del miembro A: el destino las delata
      miembro: x.miembro === "B" || x.miembro === "C" ? x.miembro : x.destino === "revolut" || x.destino === "tradeRepublic" ? "C" : "A",
      destino: x.destino,
      importe: r2(num(x.importe)),
      guardadoEn: x.guardadoEn || "",
    }));
    d.metas = (obj.metas || []).filter((m) => m && typeof m === "object").map((m) => Object.assign({}, m, {
      id: m.id || genId("meta"),
      nombre: String(m.nombre || "Meta"),
      importe: r2(num(m.importe)),
      fecha: /^\d{4}-\d{2}$/.test(String(m.fecha || "")) ? String(m.fecha) : ymDe(hoyISO()),
      recurrente: !!m.recurrente,
      usaInversion: !!m.usaInversion,
      proteccion: normProteccion(m.proteccion),
      ventanaProteccion: [12, 24, 36, 48, 60].includes(+m.ventanaProteccion) ? +m.ventanaProteccion : undefined,
      orden: num(m.orden) || 0,
      guardadoEn: m.guardadoEn || "",
    })).filter((m) => m.importe > 0);
    d.ingresosExtra = (obj.ingresosExtra || []).filter((x) => x && typeof x === "object").map(normIngreso).filter((x) => x.importe > 0);
    d.ingresosPeriodicos = (obj.ingresosPeriodicos || []).filter((x) => x && typeof x === "object").map(normPeriodico).filter((x) => x.importe > 0);
    d.transferencias = (obj.transferencias || []).filter((x) => x && typeof x === "object").map(normTransferencia).filter(transfValida);
    d.ninos = (obj.ninos || []).filter((x) => x && typeof x === "object").map(normNino);
    d.controles = (obj.controles || []).filter((x) => x && typeof x === "object").map(normControl).filter((x) => Object.keys(x.cuentas).length);
    const aj = Object.assign({}, obj.ajustes || {});
    const eventos = aj.eventos;
    delete aj.eventos;
    aj.mesesAProyectar = Math.min(120, Math.max(6, Math.round(num(aj.mesesAProyectar) || 36)));
    aj.margenAproximados = aj.margenAproximados == null ? 15 : Math.min(100, Math.max(0, num(aj.margenAproximados)));
    if (aj.escenarioInversion && typeof aj.escenarioInversion === "object") aj.escenarioInversion = { perfil: String(aj.escenarioInversion.perfil || "personal"), rentabilidad: num(aj.escenarioInversion.rentabilidad), volatilidad: Math.max(0, num(aj.escenarioInversion.volatilidad)) };
    else delete aj.escenarioInversion;
    aj.techoObjetivos = aj.techoObjetivos == null || aj.techoObjetivos === "" || num(aj.techoObjetivos) <= 0 ? null : r2(num(aj.techoObjetivos));
    d.ajustes = aj;
    COLECCIONES.forEach((k) => (d[k] = d[k].filter((x) => !borr.has(x.id))));
    ordenar(d);
    const migrados = migrarEventos(d, eventos, obj.guardadoEn);
    if (migrados) notas.push(`${migrados} evento${migrados > 1 ? "s" : ""} de la simulación antigua pasa${migrados > 1 ? "n" : ""} a gastos previstos.`);
    return { datos: d, notas };
  }

  /** Genera el JSON a guardar: mismo formato v3 + campos opcionales nuevos */
  function serializar(d, quien) {
    const base = mesBaseActual(d);
    const eventos = [];
    d.imprevistos.filter((i) => i.tipo === "simulado").forEach((i) => {
      const k = diffMonths(base, mesObjetivo(i, base));
      if (k < 1) return;
      i.origen.forEach((o) => {
        if (ES_FONDO[o.cuenta] && o.importe > 0) eventos.push({ mes: k, fondo: o.cuenta, importe: o.importe, descripcion: i.descripcion, imprevistoId: i.id });
      });
    });
    const out = {
      formato: "sff-datos",
      version: 3,
      generadoPor: "Sistema Financiero Familiar 4.0",
      guardadoEn: nowISO(),
      guardadoPor: quien || d.guardadoPor || "sin nombre",
      estados: d.estados,
      anexo: d.anexo,
      ajustes: Object.assign({}, d.ajustes, { eventos }),
      borrados: d.borrados,
      imprevistos: d.imprevistos,
      domiciliaciones: d.domiciliaciones,
      ordenesPermanentes: d.ordenesPermanentes,
      metas: d.metas,
      ingresosExtra: d.ingresosExtra,
      ingresosPeriodicos: d.ingresosPeriodicos,
    };
    if ((d.transferencias || []).length) out.transferencias = d.transferencias;
    if ((d.ninos || []).length) out.ninos = d.ninos;
    if ((d.controles || []).length) out.controles = d.controles;
    Object.keys(d.extra || {}).forEach((k) => { if (!(k in out)) out[k] = d.extra[k]; });
    return out;
  }

  /** Fusión por id: gana la copia guardada más tarde; las lápidas borran en ambos lados */
  function fusionar(local, entrante) {
    const borr = new Set([...(local.borrados || []), ...(entrante.borrados || [])]);
    const out = clone(local);
    const resumen = { nuevos: 0, actualizados: 0, borrados: 0 };
    COLECCIONES.forEach((k) => {
      const m = new Map();
      (local[k] || []).forEach((x) => m.set(x.id, x));
      (entrante[k] || []).forEach((x) => {
        const prev = m.get(x.id);
        if (!prev) { m.set(x.id, x); if (!borr.has(x.id)) resumen.nuevos++; }
        else if ((x.guardadoEn || "") > (prev.guardadoEn || "")) { m.set(x.id, x); resumen.actualizados++; }
      });
      const antes = m.size;
      out[k] = Array.from(m.values()).filter((x) => !borr.has(x.id));
      const quitados = (local[k] || []).filter((x) => borr.has(x.id)).length;
      resumen.borrados += quitados;
      void antes;
    });
    out.borrados = Array.from(borr);
    if ((entrante.guardadoEn || "") > (local.guardadoEn || "")) out.ajustes = Object.assign({}, local.ajustes, entrante.ajustes);
    out.extra = Object.assign({}, entrante.extra || {}, local.extra || {});
    ordenar(out);
    return { datos: out, resumen };
  }

  /**
   * Copia de los datos tal como estaban un día concreto: solo lo medido y
   * guardado hasta esa fecha (para "ver el ejemplo como en julio").
   */
  function vistaEnFecha(d, fecha) {
    const fin = fecha + "T23:59:59.999Z";
    const guardadoAntes = (x, alt) => (x.guardadoEn ? x.guardadoEn <= fin : (alt || "") <= fecha);
    const v = clone(d);
    v.estados = v.estados.filter((e) => e.fecha <= fecha);
    v.anexo = v.anexo.filter((a) => guardadoAntes(a, a.vigenteDesde));
    v.imprevistos = v.imprevistos.filter((i) => (i.tipo === "real" ? i.fecha <= fecha && guardadoAntes(i, i.fecha) : guardadoAntes(i)));
    v.domiciliaciones = v.domiciliaciones.filter((x) => guardadoAntes(x));
    v.ordenesPermanentes = v.ordenesPermanentes.filter((x) => guardadoAntes(x));
    v.metas = v.metas.filter((x) => guardadoAntes(x));
    v.ingresosExtra = v.ingresosExtra.filter((i) => (i.tipo === "real" ? i.fecha <= fecha && guardadoAntes(i, i.fecha) : guardadoAntes(i)));
    v.ingresosPeriodicos = v.ingresosPeriodicos.filter((x) => guardadoAntes(x));
    v.transferencias = (v.transferencias || []).filter((t) => t.fecha <= fecha && guardadoAntes(t, t.fecha));
    v.controles = (v.controles || []).filter((x) => x.fecha <= fecha);
    v.ninos = (v.ninos || []).filter((x) => guardadoAntes(x)).map((n) => Object.assign({}, n, { extras: n.extras.filter((e) => e.fecha <= fecha) }));
    return v;
  }

  /**
   * Copia de los datos "según el plan" en un mes futuro: añade una medición
   * proyectada por cada mes hasta `ym` y da por hechos los gastos
   * extraordinarios simulados de esos meses.
   */
  function vistaFutura(d, ym, hoyReal) {
    hoyCtx = hoyReal || hoyISO();
    const v = clone(d);
    const ini = inicioProyeccion(d);
    if (!ini) return v;
    const base = ini.base;
    const n = diffMonths(base, ym);
    if (n < 1) return v;
    const mesHoy = ymDe(hoyReal || hoyISO());
    const pc = proyeccionCompleta(d, ini, n, mesHoy);
    const ult = ini.ultimo;
    const mercado = r2(ult.saldos.fondoInversion - aportadoDe(ult));
    pc.proy.forEach((p) => {
      const P = paramsEnFecha(d, p.mes + "-05");
      const lim = P.limitesOperativos;
      const op = {
        comun: Math.min(ult.operativos.comun, lim.cuentaComun || ult.operativos.comun),
        personalA: Math.min(ult.operativos.personalA, lim.cuentaPersonal ? lim.cuentaPersonal + (P.gastoFamiliar.domiciliadoMiembroA || 0) : ult.operativos.personalA),
        personalB: Math.min(ult.operativos.personalB, lim.cuentaPersonal ? lim.cuentaPersonal + (P.gastoFamiliar.domiciliadoMiembroB || 0) : ult.operativos.personalB),
      };
      v.estados.push({ id: "proy_" + p.mes, fecha: p.mes + "-05", tipo: "real", nota: "Según el plan", proyectado: true, guardadoEn: p.mes + "-05T08:00:00.000Z", saldos: Object.assign({}, p.saldos), operativos: op, inversionAportado: r2(p.saldos.fondoInversion - mercado), pendientesDeMover: [] });
    });
    // gastos simulados
    const usados = new Set(pc.evSim.map((e) => e.imprevistoId));
    v.imprevistos = v.imprevistos.map((i) => {
      if (i.tipo !== "simulado" || !usados.has(i.id)) return i;
      let T = mesObjetivo(i, base);
      if (diffMonths(base, T) < 1) T = addMonths(base, 1);
      if (T > ym) return i;
      if (T === ym) return Object.assign({}, i, { aplicadoEnPlan: true });
      const r = Object.assign({}, i, { tipo: "real", fecha: T + "-04", proyectado: true });
      delete r.mes; delete r.mesReferencia;
      return r;
    });
    // metas: las de meses anteriores se dan por pagadas; la del propio mes ya va en la medición
    pc.metas.instancias.forEach((it) => {
      let T = it.mes;
      if (diffMonths(base, T) < 1) T = addMonths(base, 1);
      if (T > ym || (it.deObj + it.deInv) <= 0) return;
      if (T === ym) {
        const m = v.metas.find((x) => x.id === it.meta.id);
        m.aplicadas = (m.aplicadas || []).concat([it.clave]);
        m.aplicadasImportes = Object.assign({}, m.aplicadasImportes, { [it.clave]: { objetivos: it.deObj, inversion: it.deInv, mes: T } });
        return;
      }
      const origen = [];
      if (it.deObj > 0) origen.push({ cuenta: "objetivos", importe: it.deObj });
      if (it.deInv > 0) origen.push({ cuenta: "inversion", importe: it.deInv });
      v.imprevistos.push(normImprevisto({ id: `meta_${it.meta.id}_${it.clave}`, tipo: "real", fecha: T + "-04", descripcion: it.meta.nombre, importe: r2(it.deObj + it.deInv), tipoGasto: "familiarPrevisto", origen, metaId: it.meta.id, metaClave: it.clave, proyectado: true, guardadoEn: T + "-04T08:00:00.000Z" }));
    });
    // ingresos: los reales pendientes se dan por movidos; los previstos ya repartidos pasan a ocurridos
    const repartidos = new Set();
    pc.evIng.forEach((e) => { if (e.mes <= n) repartidos.add(e.ingresoId); });
    v.ingresosExtra = v.ingresosExtra.map((i) => {
      if (i.tipo === "real") return i.fecha > ult.fecha ? Object.assign({}, i, { movido: true }) : i;
      const T = mesIngreso(i, base);
      if (!repartidos.has(i.id) || addMonths(T, 1) > ym) return i;
      const r = Object.assign({}, i, { tipo: "real", fecha: (diffMonths(base, T) < 1 ? base : T) + "-28", movido: true, proyectado: true });
      delete r.mes; delete r.mesReferencia;
      return r;
    });
    v.ingresosPeriodicos = v.ingresosPeriodicos.map((t) => Object.assign({}, t, { movidoHasta: ym }));
    v.estados.forEach((e) => { if (e.id === ult.id) e.pendientesDeMover = []; });
    ordenar(v);
    return v;
  }

  function contar(d) {
    return { estados: d.estados.length, anexo: d.anexo.length, imprevistos: d.imprevistos.length, domiciliaciones: d.domiciliaciones.length, ordenes: d.ordenesPermanentes.length, metas: d.metas.length, ingresos: d.ingresosExtra.length + d.ingresosPeriodicos.length, transferencias: (d.transferencias || []).length, ninos: (d.ninos || []).length, borrados: d.borrados.length };
  }

  /* ---------- Anexo y configuración del motor ---------- */
  function versionEnFecha(d, fecha) {
    if (!d.anexo.length) return null;
    let v = null;
    d.anexo.forEach((a) => { if (a.vigenteDesde <= fecha) v = a; });
    return v || d.anexo[0];
  }
  /**
   * Recibos de casa que se pagan desde la cuenta de cada uno (media al mes): salen de la lista de recibos,
   * no del Anexo (decidido con Edu, 28 nov 2026). Un recibo de una cuenta personal marcado `personal`
   * (solo de esa persona, p. ej. su gimnasio) no cuenta: lo paga su dinero personal.
   */
  function domiciliadoCasa(d, ym) {
    const o = { personalA: 0, personalB: 0 };
    d.domiciliaciones.filter((x) => (x.cuenta === "personalA" || x.cuenta === "personalB") && !x.personal && activaEn(x, ym)).forEach((x) => (o[x.cuenta] = r2(o[x.cuenta] + x.importe / (x.cadaMeses || 1))));
    return o;
  }
  /** Reglas vigentes en `fecha`; los recibos de casa de cada cuenta personal salen de la lista de recibos (si hay lista) */
  const paramsEnFecha = (d, fecha) => {
    const v = versionEnFecha(d, fecha);
    if (!v) return clone(PARAMS_VACIOS);
    if (!d.domiciliaciones || !d.domiciliaciones.length) return v.params;
    const dc = domiciliadoCasa(d, ymDe(fecha));
    return Object.assign({}, v.params, { gastoFamiliar: Object.assign({}, v.params.gastoFamiliar, { domiciliadoMiembroA: dc.personalA, domiciliadoMiembroB: dc.personalB }) });
  };
  /** Parámetros que rigen el ciclo de un mes (las órdenes salen el día 3) */
  const paramsCiclo = (d, mes) => paramsEnFecha(d, mes + "-03");
  function configPara(params, saldos, meses, eventos) {
    return Object.assign(clone(params), { saldosActuales: Object.assign({}, saldos), simulacion: { mesesAProyectar: meses || 1, eventos: eventos || [] } });
  }

  /**
   * Proyección mes a mes con el motor (calcularAportacionesMes, aplicarAportaciones,
   * aplicarEvento), usando en cada ciclo la versión del Anexo vigente ese día 3.
   */
  /**
   * Suma dinero a fondos sin pasar de sus objetivos: si el fondo de emergencia o un
   * fondo personal ya está lleno, lo que sobra va al destino de la fase (como un excedente).
   */
  function repartirConTope(s0, aFondos, params) {
    const s = Object.assign({}, s0);
    const tope = { fondoEmergencia: E.calcularObjetivoEmergencia(params), fondoPersonalMiembroA: params.fondosPersonales.objetivoMiembroA, fondoPersonalMiembroB: params.fondosPersonales.objetivoMiembroB };
    let sobra = 0;
    Object.keys(aFondos).forEach((f) => {
      const v = aFondos[f];
      if (tope[f] > 0) { const cabe = Math.max(0, tope[f] - s[f]); const entra = Math.min(cabe, v); s[f] = s[f] + entra; sobra += v - entra; }
      else s[f] = s[f] + v;
    });
    if (sobra > 0.004) { const dst = FONDO_DESTINO_EXC[E.destinoExcedente(E.determinarFase(s, params)).tipo]; s[dst] = s[dst] + sobra; }
    return s;
  }
  function proyectarMeses(d, saldos0, base, n, eventos, ingresos) {
    const porMes = {};
    (eventos || []).forEach((ev) => { (porMes[ev.mes] = porMes[ev.mes] || []).push(ev); });
    const ingPorMes = {};
    (ingresos || []).forEach((x) => { (ingPorMes[x.mes] = ingPorMes[x.mes] || []).push(x); });
    let s = Object.assign({}, saldos0);
    const out = [];
    const tasas = tasasInteres(d);
    for (let k = 1; k <= n; k++) {
      const mes = addMonths(base, k);
      const params = paramsCiclo(d, mes);
      const cfg = configPara(params, s, n);
      const antes = Object.assign({}, s);
      const ap = E.calcularAportacionesMes(cfg, s);
      s = E.aplicarAportaciones(s, ap);
      // intereses del mes (netos del IRPF) sobre lo que había al empezar el ciclo
      const intereses = {};
      let intTotal = 0;
      if (tasas) Object.keys(tasas).forEach((f) => { const x = r2(Math.max(0, antes[f]) * tasas[f]); if (x > 0) { s[f] = s[f] + x; intereses[f] = x; intTotal += x; } });
      const pagas = pagasDelCiclo(params, mes, ap.fase);
      pagas.forEach((pg) => Object.keys(pg.aFondos).forEach((f) => (s[f] = s[f] + pg.aFondos[f])));
      const ings = (ingPorMes[k] || []).map((x) => {
        if (x.aFondos) { s = repartirConTope(s, x.aFondos, params); return Object.assign({}, x, { fondo: Object.keys(x.aFondos)[0] || null }); }
        const fondo = x.destino === "personal" ? null : FONDO_DESTINO_EXC[E.destinoExcedente(ap.fase).tipo];
        if (fondo) s[fondo] = s[fondo] + x.importe;
        return Object.assign({}, x, { fondo });
      });
      const evs = porMes[k] || [];
      evs.forEach((ev) => { s = E.aplicarEvento(s, ev); });
      FONDOS.forEach((f) => (s[f] = r2(s[f])));
      out.push({ k, mes, fase: ap.fase, aportaciones: ap, antes, saldos: Object.assign({}, s), eventos: evs, params, objetivoEmergencia: ap.objetivoEmergencia, pagas, ingresos: ings, intereses, interesesTotal: r2(intTotal) });
    }
    return out;
  }

  /* ---------- órdenes ---------- */
  const DESTINOS = [
    { key: "comun", get nombre() { return `${BN.d} Común`; }, corto: "Común" },
    { key: "revolutPersonal", get nombre() { return `${BN.c} Personal`; }, corto: "Colchón" },
    { key: "revolutComun", get nombre() { return `${BN.c} Común`; }, corto: "Emergencia" },
    { key: "trObjetivos", get nombre() { return `${BN.m} Objetivos`; }, corto: "Objetivos" },
    { key: "trInversion", get nombre() { return `${BN.m} Inversión`; }, corto: "Inversión" },
    { key: "otroMiembro", get nombre() { return `${BN.d} de tu pareja`; }, corto: "Para su dinero personal" },
  ];
  /*
   * Órdenes desde la Común (ajustes.ordenesDesdeComun): cada uno pasa todo a la Santander Común el día 2
   * (gasto familiar y ahorro); el día 3 la Común manda una transferencia a Revolut y dos a Trade Republic
   * (Objetivos e Inversión son dos cuentas distintas, desde el 28 nov 2026; antes era una sola, «tradeRepublic»),
   * y el día 4 se reparte dentro de Revolut. El dinero que llega a cada fondo es el mismo: solo cambia el camino.
   */
  const DESTINOS_COMUN = {
    miembro: [
      { key: "comun", get nombre() { return `${BN.d} Común`; }, corto: "Gasto familiar y ahorro" },
      { key: "otroMiembro", get nombre() { return `${BN.d} de tu pareja`; }, corto: "Para su dinero personal" },
    ],
    comun: [
      { key: "revolut", get nombre() { return `${BN.c}`; }, corto: "Colchones y emergencia" },
      { key: "trObjetivos", get nombre() { return `${BN.m} Objetivos`; }, corto: "Metas" },
      { key: "trInversion", get nombre() { return `${BN.m} Inversión`; }, corto: "Inversión" },
    ],
  };
  const ordenesDesdeComun = (d) => !!(d && d.ajustes && d.ajustes.ordenesDesdeComun);
  /** Destinos de las órdenes de un miembro (A, B o C = la Común) según el modo */
  function destinosDe(miembro, desdeComun) {
    if (!desdeComun) return miembro === "C" ? [] : DESTINOS;
    return miembro === "C" ? DESTINOS_COMUN.comun : DESTINOS_COMUN.miembro;
  }
  const MIEMBROS_ORDEN = (desdeComun) => (desdeComun ? ["A", "B", "C"] : ["A", "B"]);
  /** Convierte el mapa de órdenes directas (A.revolutComun…) al camino por la Común (A.comun, C.revolut…) */
  function mapaComun(mapa) {
    const out = {};
    const v = (k) => mapa[k] || 0;
    ["A", "B"].forEach((m) => {
      const t = r2(["comun", "revolutPersonal", "revolutComun", "trObjetivos", "trInversion"].reduce((a, k) => a + v(`${m}.${k}`), 0));
      if (t > 0.004) out[`${m}.comun`] = t;
      if (v(`${m}.otroMiembro`) > 0.004) out[`${m}.otroMiembro`] = v(`${m}.otroMiembro`);
    });
    const rev = r2(v("A.revolutPersonal") + v("B.revolutPersonal") + v("A.revolutComun") + v("B.revolutComun"));
    const obj = r2(v("A.trObjetivos") + v("B.trObjetivos")), inv = r2(v("A.trInversion") + v("B.trInversion"));
    if (rev > 0.004) out["C.revolut"] = rev;
    if (obj > 0.004) out["C.trObjetivos"] = obj;
    if (inv > 0.004) out["C.trInversion"] = inv;
    return out;
  }
  /** Reparto del día 4 dentro de Revolut y de Trade Republic (a partir del mapa directo) */
  function repartoInterno(mapa) {
    const v = (k) => mapa[k] || 0;
    return {
      revolut: { personalA: r2(v("A.revolutPersonal")), personalB: r2(v("B.revolutPersonal")), emergencia: r2(v("A.revolutComun") + v("B.revolutComun")) },
      tradeRepublic: { objetivos: r2(v("A.trObjetivos") + v("B.trObjetivos")), inversion: r2(v("A.trInversion") + v("B.trInversion")) },
    };
  }
  /** Las órdenes guardadas por un modo no valen para el otro: se pasan sumando (mismo dinero, otro camino) */
  function convertirOrdenesGuardadas(ordenes, aComun) {
    const mapa = {};
    ordenes.forEach((o) => (mapa[`${o.miembro}.${o.destino}`] = (mapa[`${o.miembro}.${o.destino}`] || 0) + o.importe));
    if (!ordenes.some((o) => o.importe > 0)) return null;
    const yaComun = ordenes.some((o) => o.miembro === "C");
    if (aComun && !yaComun) return mapaComun(mapa);
    return null;
  }
  /** Nombre de un destino; la transferencia a la pareja lleva el nombre del otro miembro */
  function nombreDestino(key, miembro, params) {
    if (miembro === "C") return ((DESTINOS_COMUN.comun.find((x) => x.key === key) || {}).nombre) || key;
    if (key === "otroMiembro") return `${BN.d} ` + (miembro === "A" ? params.familia.nombreMiembroB : params.familia.nombreMiembroA);
    return (DESTINOS.find((x) => x.key === key) || {}).nombre || key;
  }
  /** Órdenes del motor (generarOrdenesTransferencia) con claves estables */
  function ordenesDe(params, saldos) {
    const p = clone(params);
    p.familia = { nombreMiembroA: "\u0001A", nombreMiembroB: "\u0001B" };
    const g = E.generarOrdenesTransferencia(configPara(p, saldos, 1), saldos);
    const mapa = {};
    g.ordenes.forEach((o) => {
      const m = o.desde.endsWith("\u0001A") ? "A" : "B";
      let dest = "trInversion";
      if (o.hacia === "Santander Común") dest = "comun";
      else if (o.hacia.indexOf("Revolut Personal") === 0) dest = "revolutPersonal";
      else if (o.hacia === "Revolut Común") dest = "revolutComun";
      else if (o.hacia === "Trade Republic Objetivos") dest = "trObjetivos";
      mapa[`${m}.${dest}`] = (mapa[`${m}.${dest}`] || 0) + o.importe;
    });
    // Si alguien cobra menos de lo que necesita (su dinero personal y sus recibos), el motor le deja
    // la aportación a Inversión en negativo y se la carga al otro. Se convierte en una transferencia
    // del otro miembro a su cuenta de Santander: el total que llega a cada fondo no cambia.
    const ayuda = { A: 0, B: 0 };
    ["A", "B"].forEach((x) => {
      const y = x === "A" ? "B" : "A";
      const inv = g.aportaciones.fondoInversion[x.toLowerCase()];
      if (!(inv < -0.004)) return;
      const k = r2(-inv);
      const resto = r2((mapa[`${y}.trInversion`] || 0) - k);
      if (resto > 0) mapa[`${y}.trInversion`] = resto; else delete mapa[`${y}.trInversion`];
      // primero el otro asume parte de sus aportaciones compartidas; solo lo que no cabe es transferencia
      let falta = k;
      ["comun", "revolutComun", "trObjetivos", "trInversion"].forEach((dst) => {
        const disp = mapa[`${x}.${dst}`] || 0;
        const t = r2(Math.min(falta, disp));
        if (t <= 0) return;
        if (disp - t > 0.004) mapa[`${x}.${dst}`] = r2(disp - t); else delete mapa[`${x}.${dst}`];
        mapa[`${y}.${dst}`] = r2((mapa[`${y}.${dst}`] || 0) + t);
        falta = r2(falta - t);
      });
      if (falta > 0.004) { mapa[`${y}.otroMiembro`] = falta; ayuda[x] = falta; }
    });
    const suma = (m) => r2(Object.keys(mapa).filter((key) => key[0] === m).reduce((a, key) => a + mapa[key], 0));
    return { mapa, totalA: suma("A"), totalB: suma("B"), aportaciones: g.aportaciones, quedaA: g.quedaEnPersonalA, quedaB: g.quedaEnPersonalB, ayuda };
  }
  /**
   * Órdenes de un ciclo cualquiera sacadas de la previsión (calendario de «Mi mes»). Mismo cálculo que las del
   * próximo ciclo (`analizar`), con la protección de metas. null si el ciclo es el de la última foto o anterior
   * (ya no hay previsión de él) o si pasa del horizonte.
   */
  function ordenesCiclo(d, A, ym) {
    if (!A || A.vacio || !A.proy) return null;
    const k = diffMonths(A.base, ym);
    const snap = k >= 1 ? A.proy[k - 1] : null;
    if (!snap) return null;
    const o = desviarOrdenes(ordenesDe(snap.params, snap.antes), protCtx[ym] || 0);
    return { mapa: ordenesDesdeComun(d) ? mapaComun(o.mapa) : o.mapa, reparto: repartoInterno(o.mapa), aportaciones: o.aportaciones, totalA: o.totalA, totalB: o.totalB, pagas: desviarPagas(snap.pagas || [], protCtxPaga[ym] || 0) };
  }
  const claveOrden = (m, dest) => `${m}.${dest}`;
  /** Protección de metas: la parte de las pagas extra que iba a Inversión pasa a Objetivos */
  function desviarPagas(pagas, importe) {
    let q = importe || 0;
    if (!(q > 0.004) || !pagas || !pagas.length) return pagas || [];
    return pagas.map((x) => {
      const inv = x.aFondos.fondoInversion || 0;
      const t = r2(Math.min(inv, q));
      if (!(t > 0)) return x;
      q = r2(q - t);
      const aF = Object.assign({}, x.aFondos);
      const r = r2(inv - t);
      if (r > 0.004) aF.fondoInversion = r; else delete aF.fondoInversion;
      aF.fondoObjetivos = r2((aF.fondoObjetivos || 0) + t);
      return Object.assign({}, x, { aFondos: aF, protegido: t });
    });
  }
  /** Protección de metas: parte de lo que va a Inversión pasa a Objetivos, repartido según lo que pone cada uno */
  function desviarOrdenes(o, importe) {
    if (!(importe > 0.004)) return o;
    const mapa = Object.assign({}, o.mapa);
    const inv = { A: mapa["A.trInversion"] || 0, B: mapa["B.trInversion"] || 0 };
    const tot = inv.A + inv.B;
    if (tot <= 0.004) return o;
    const t = r2(Math.min(importe, tot));
    let tA = r2((t * inv.A) / tot), tB = r2(t - tA);
    if (tB > inv.B) { tA = r2(tA + tB - inv.B); tB = inv.B; }
    [["A", tA], ["B", tB]].forEach(([m, v]) => {
      if (!(v > 0)) return;
      const resto = r2(inv[m] - v);
      if (resto > 0.004) mapa[`${m}.trInversion`] = resto; else delete mapa[`${m}.trInversion`];
      mapa[`${m}.trObjetivos`] = r2((mapa[`${m}.trObjetivos`] || 0) + v);
    });
    return Object.assign({}, o, { mapa, proteccion: t });
  }

  /* ---------- excedentes (día 5) ---------- */
  /* ---------- domiciliaciones con periodicidad ---------- */
  const ymOk = (v) => /^\d{4}-\d{2}$/.test(String(v || ""));
  /** Fechas opcionales: sin inicio ni fin, el recibo o ingreso no caduca */
  const activaEn = (x, ym) => (!x.desde || ym >= x.desde) && (!x.hasta || ym <= x.hasta);
  function cobraEnMes(x, ym) {
    if (!activaEn(x, ym)) return false;
    const cada = x.cadaMeses || 1;
    if (cada === 1) return true;
    const m = +ym.slice(5, 7);
    return (((m - (x.primerMes || 1)) % cada) + cada) % cada === 0;
  }
  const margenAprox = (d) => (d.ajustes && d.ajustes.margenAproximados != null ? d.ajustes.margenAproximados : 15);
  /** Importe con el que se planifica: los aproximados llevan margen de prudencia */
  const importePrudente = (d, x) => r2(x.importeTipo === "aproximado" ? x.importe * (1 + margenAprox(d) / 100) : x.importe);
  function recibosMes(d, ym) {
    return d.domiciliaciones.filter((x) => cobraEnMes(x, ym)).map((x) => Object.assign({}, x, { dia: Math.min(x.dia, diasMes(ym)), prudente: importePrudente(d, x) }));
  }
  function equivalenteMensual(d, ym) {
    ym = ym || ymDe(hoyRef());
    const p = { comun: 0, personalA: 0, personalB: 0 };
    d.domiciliaciones.filter((x) => activaEn(x, ym)).forEach((x) => { p[x.cuenta] = r2(p[x.cuenta] + x.importe / (x.cadaMeses || 1)); });
    return p;
  }
  let hoyCtx = null;
  let protCtx = {}, protCtxPaga = {};
  const hoyRef = () => hoyCtx || hoyISO();

  /* ---------- ingresos periódicos (una ayuda, un alquiler que cobráis…) ---------- */
  function normPeriodico(x) {
    const out = Object.assign({}, x, {
      id: x.id || genId("ipe"),
      concepto: String(x.concepto || "Ingreso periódico"),
      importe: r2(num(x.importe)),
      cuenta: OPERATIVOS.includes(x.cuenta) ? x.cuenta : "comun",
      dia: Math.min(31, Math.max(1, Math.round(num(x.dia) || 1))),
      cadaMeses: PERIODOS.includes(Math.round(num(x.cadaMeses))) ? Math.round(num(x.cadaMeses)) : 1,
      primerMes: Math.min(12, Math.max(1, Math.round(num(x.primerMes)) || 1)),
      mejora: x.mejora === true,
      movidos: Array.isArray(x.movidos) ? x.movidos.filter(ymOk) : [],
      guardadoEn: x.guardadoEn || nowISO(),
    });
    if (!ymOk(x.desde)) delete out.desde;
    if (!ymOk(x.hasta)) delete out.hasta;
    if (Array.isArray(x.reparto)) {
      const rep = x.reparto.map((l) => ({ destino: l.destino, importe: r2(num(l.importe)) })).filter((l) => DESTINOS_ING.includes(l.destino) && l.importe > 0);
      if (rep.length) out.reparto = rep; else delete out.reparto;
    }
    if (!out.reparto) out.reparto = [{ destino: out.cuenta, importe: out.importe }];
    out.destino = out.reparto.some((l) => FONDOS.includes(l.destino)) ? "fase" : "personal";
    return out;
  }
  /** Cada cobro de un ingreso periódico como si fuera un ingreso extra: ocurrido hasta hoy, previsto después */
  function expandirPeriodico(t, hoy, hastaYm) {
    const out = [];
    const hoyYm = ymDe(hoy);
    let ym = t.desde || ymDe(t.guardadoEn || hoy);
    const fin = t.hasta && t.hasta < hastaYm ? t.hasta : hastaYm;
    const conFondos = t.reparto.some((l) => FONDOS.includes(l.destino));
    for (let n = 0; ym <= fin && n < 400; ym = addMonths(ym, 1), n++) {
      if (!cobraEnMes(t, ym)) continue;
      const fecha = `${ym}-${String(Math.min(t.dia, diasMes(ym))).padStart(2, "0")}`;
      const base = { id: `${t.id}@${ym}`, plantillaId: t.id, periodico: true, cadaMeses: t.cadaMeses, concepto: t.concepto, importe: t.importe, cuenta: t.cuenta, reparto: t.reparto, destino: t.destino, mejora: t.mejora, guardadoEn: t.guardadoEn };
      if (fecha <= hoy) out.push(Object.assign(base, { tipo: "real", fecha, movido: !conFondos || t.movidos.includes(ym) || (t.movidoHasta && ym <= t.movidoHasta) }));
      else if (ym >= hoyYm) out.push(Object.assign(base, { tipo: "previsto", mes: 0, mesReferencia: ym }));
    }
    return out;
  }
  /** Ingresos extra más los cobros de los periódicos */
  function listaIngresos(d) {
    const per = d.ingresosPeriodicos || [];
    if (!per.length) return d.ingresosExtra;
    const hoy = hoyRef();
    const hasta = addMonths(ymDe(hoy), 241);
    return d.ingresosExtra.concat(...per.map((t) => expandirPeriodico(t, hoy, hasta)));
  }
  /** Recibos del mes de `fecha` que aún no se han cargado (día posterior), con margen en los aproximados */
  function pendientesTrasDia(d, fecha) {
    const p = { comun: 0, personalA: 0, personalB: 0 };
    const dia = diaDe(fecha);
    recibosMes(d, ymDe(fecha)).forEach((x) => { if (x.dia > dia) p[x.cuenta] = r2(p[x.cuenta] + x.prudente); });
    return p;
  }

  /* ---------- pagas extra ---------- */
  const CLAVE_FASE_PCT = (fase) => (fase === E.FASES.FASE1 ? "fase1" : fase === E.FASES.FASE2 ? "fase2" : "fase3");
  /**
   * Pagas cobradas el mes anterior al ciclo: se reparten el día 3 del ciclo.
   * Por defecto, con la regla de excedentes del motor (destinoExcedente).
   */
  function pagasDelCiclo(params, cicloMes, fase) {
    const pe = params.pagasExtra || {};
    const mesCobro = +cicloMes.slice(5, 7);
    const out = [];
    [["A", pe.miembroA], ["B", pe.miembroB]].forEach(([m, lista]) => {
      (lista || []).filter((x) => x.mes === mesCobro).forEach((x) => {
        const personal = Math.round((x.importe * (pe.personalPct || 0)) / 100);
        const resto = r2(x.importe - personal);
        const aFondos = {};
        let destino;
        if (pe.reparto === "porcentajes") {
          const pc = params.porcentajesCapacidadAhorro[CLAVE_FASE_PCT(fase)];
          if (CLAVE_FASE_PCT(fase) === "fase3") {
            const ob = Math.round((resto * pc.objetivos) / 100);
            aFondos.fondoObjetivos = ob; aFondos.fondoInversion = r2(resto - ob);
          } else {
            const em = Math.round((resto * pc.emergencia) / 100), ob = Math.round((resto * pc.objetivos) / 100);
            aFondos.fondoEmergencia = em; aFondos.fondoObjetivos = ob; aFondos.fondoInversion = r2(resto - em - ob);
          }
          destino = "Repartida con los % de la etapa";
        } else {
          const dst = E.destinoExcedente(fase);
          aFondos[FONDO_DESTINO_EXC[dst.tipo]] = resto;
          destino = dst.nombre;
        }
        Object.keys(aFondos).forEach((k) => { if (!aFondos[k]) delete aFondos[k]; });
        out.push({ miembro: m, mesCobro, importe: x.importe, personal, resto, aFondos, destino });
      });
    });
    return out;
  }
  const repartoDeEstado = (e) => { const o = {}; (e && e.pagas || []).forEach((x) => (o[x.ref] = x.reparto)); return o; };
  /** Reparto que propone el plan para una paga: lo de los fondos según la fase y, si el Anexo lo dice, una parte para su cuenta */
  function propuestaPaga(x) {
    const out = Object.keys(x.aFondos).map((f) => ({ destino: f, importe: r2(x.aFondos[f]) })).filter((l) => l.importe > 0);
    if (x.personal > 0) out.push({ destino: x.miembro === "A" ? "personalA" : "personalB", importe: r2(x.personal) });
    return out;
  }
  /** Nómina que debería haber llegado antes de una medición: la del Anexo más la paga extra de ese mes */
  function nominaEsperada(d, fecha) {
    const M = mesBaseDeFecha(fecha);
    const P = paramsCiclo(d, M);
    const mesCobro = +M.slice(5, 7);
    const pe = P.pagasExtra || {};
    const paga = (l) => r2((l || []).filter((x) => x.mes === mesCobro).reduce((a, x) => a + x.importe, 0));
    const pA = paga(pe.miembroA), pB = paga(pe.miembroB);
    return { A: r2(P.ingresos.miembroA + pA), B: r2(P.ingresos.miembroB + pB), pagaA: pA, pagaB: pB, mesCobro: M };
  }
  /** Diferencia de la nómina real frente al Anexo en una medición (null si no se apuntó) */
  function difNomina(d, e) {
    if (!e.nominas) return null;
    const esp = nominaEsperada(d, e.fecha);
    const out = { A: 0, B: 0, esperada: esp, real: {} };
    ["A", "B"].forEach((m) => { const v = e.nominas[m]; if (v != null && v !== "") { out.real[m] = r2(num(v)); out[m] = r2(num(v) - esp[m]); } });
    out.total = r2(out.A + out.B);
    return out;
  }
  function pagasAnuales(params) {
    const pe = params.pagasExtra || {};
    const suma = (l) => (l || []).reduce((a, x) => a + x.importe, 0);
    return { A: r2(suma(pe.miembroA)), B: r2(suma(pe.miembroB)), total: r2(suma(pe.miembroA) + suma(pe.miembroB)) };
  }
  const FONDO_DESTINO_EXC = { revolut: "fondoEmergencia", objetivos: "fondoObjetivos", inversion: "fondoInversion" };
  function excedentesDe(d, estado) {
    const params = paramsEnFecha(d, estado.fecha);
    const fase = E.determinarFase(estado.saldos, params);
    const pend = pendientesTrasDia(d, estado.fecha);
    const porMover = { comun: 0, personalA: 0, personalB: 0 };
    (estado.pendientesDeMover || []).forEach((x) => (porMover[x.cuenta] = r2(porMover[x.cuenta] + x.importe)));
    const ajust = {};
    OPERATIVOS.forEach((k) => (ajust[k] = r2(estado.operativos[k] - pend[k] - porMover[k])));
    const r = E.calcularExcedentes(configPara(params, estado.saldos, 1), ajust, fase);
    const claves = ["comun", "personalA", "personalB"];
    // límite de cada cuenta personal = el del Anexo + los recibos de casa que se pagan desde ella
    // (ese dinero está ahí para los recibos, no sobra; decidido con Edu, 29 nov 2026)
    const extraLim = { comun: 0, personalA: r2(params.gastoFamiliar.domiciliadoMiembroA || 0), personalB: r2(params.gastoFamiliar.domiciliadoMiembroB || 0) };
    const filas = r.filas.map((f, i) => {
      const k = claves[i];
      const limite = r2(f.limite + extraLim[k]);
      return Object.assign({}, f, { clave: k, limite, limiteBase: f.limite, limiteRecibos: extraLim[k], excedente: Math.max(0, Math.round(f.saldo - limite)), saldoReal: estado.operativos[k], pendiente: pend[k], descubierto: f.saldo < 0 ? r2(-f.saldo) : 0 });
    });
    const total = filas.reduce((a, f) => a + f.excedente, 0);
    // el motor trae el nombre de serie de los bancos: aquí, el de las huchas y los bancos de la familia
    const destino = Object.assign({}, r.destino, { nombre: { revolut: `Hucha de emergencia (${BN.c})`, objetivos: `Objetivos (${BN.m})`, inversion: `Inversión (${BN.m})` }[r.destino.tipo] || r.destino.nombre });
    return { filas, destino, total, fondoDestino: FONDO_DESTINO_EXC[r.destino.tipo], fase, porMover, pendientesDeMover: estado.pendientesDeMover || [] };
  }

  /* ---------- saldo esperado para una medición en `fecha` ---------- */
  const aportadoDe = (e) => (e.inversionAportado != null ? e.inversionAportado : e.saldos.fondoInversion);
  const totalSinMercado = (e) => r2(totalFondos(e.saldos) - e.saldos.fondoInversion + aportadoDe(e));
  /**
   * Saldo esperado para una medición en `fecha`, desde la anterior.
   * `opts.noMovidos`: referencias del dinero extra que aún sigue en Santander.
   */
  function esperadoEn(d, fecha, excluirEstadoId, opts) {
    opts = opts || {};
    const noMov = new Set(opts.noMovidos || []);
    const prevs = d.estados.filter((e) => e.tipo !== "plan" && e.fecha < fecha && e.id !== excluirEstadoId);
    const prev = prevs[prevs.length - 1];
    if (!prev) return null;
    const P = paramsEnFecha(d, fecha);
    const nom = { A: P.familia.nombreMiembroA, B: P.familia.nombreMiembroB };
    const bPrev = mesBaseDeFecha(prev.fecha);
    const bNew = mesBaseDeFecha(fecha);
    const n = Math.max(0, diffMonths(bPrev, bNew));
    let s = Object.assign({}, prev.saldos);
    const pr = n > 0 ? proyectarMeses(d, s, bPrev, n, [], []) : [];
    if (n > 0) s = Object.assign({}, pr[n - 1].saldos);
    let aport = aportadoDe(prev);
    pr.forEach((p) => { aport += p.aportaciones.fondoInversion.total; (p.pagas || []).forEach((x) => (aport += x.aFondos.fondoInversion || 0)); });
    // protección de metas: lo que pasó de Inversión a Objetivos (órdenes cambiadas y ventas hechas)
    const estF = excluirEstadoId ? d.estados.find((e) => e.id === excluirEstadoId && e.fecha === fecha) : null;
    let protRed = 0, protVen = 0;
    if (estF && estF.proteccion) protRed = estF.proteccion.reduce((a, x) => a + num(x.importe), 0); // la parte de las pagas ya va en su reparto
    else pr.forEach((p) => (protRed += protCtx[p.mes] || 0));
    d.metas.filter(protActiva).forEach((m) => Object.keys(m.proteccion.ventas || {}).forEach((ym) => { if (ym > bPrev && ym <= bNew) protVen += m.proteccion.ventas[ym]; }));
    if (protRed + protVen > 0) {
      const valInv = Math.max(1, s.fondoInversion);
      s.fondoObjetivos = r2(s.fondoObjetivos + protRed + protVen);
      s.fondoInversion = r2(s.fondoInversion - protRed - protVen);
      aport -= protRed + protVen * Math.min(1, Math.max(0, aport - protRed) / valInv);
    }
    const oper = Object.assign({}, prev.operativos);
    // desglose de cada cuenta de Santander: de dónde sale lo esperado
    const desg = {};
    OPERATIVOS.forEach((k) => (desg[k] = { habia: prev.operativos[k], lineas: [] }));
    const linea = (k, t, v, nota) => { if (Math.abs(v) >= 0.005) desg[k].lineas.push({ t, v: r2(v), nota: nota || "" }); };
    const mov = (k, v, t, nota) => { oper[k] = r2(oper[k] + v); linea(k, t, v, nota); };
    if (n > 0) {
      const acc = { A: { nom: 0, paga: 0, ayuda: 0, ord: 0, dom: 0, pers: 0, pagaF: 0 }, B: { nom: 0, paga: 0, ayuda: 0, ord: 0, dom: 0, pers: 0, pagaF: 0 } };
      let ordComun = 0, gastoComun = 0;
      pr.forEach((p) => {
        const o = ordenesDe(p.params, p.antes);
        ["A", "B"].forEach((m) => {
          const a = acc[m];
          a.nom += p.params.ingresos["miembro" + m];
          a.ayuda += (o.ayuda && o.ayuda[m]) || 0;
          a.ord += m === "A" ? o.totalA : o.totalB;
          a.dom += p.params.gastoFamiliar["domiciliadoMiembro" + m] || 0;
          a.pers += m === "A" ? o.quedaA : o.quedaB;

        });
        ordComun += (o.mapa["A.comun"] || 0) + (o.mapa["B.comun"] || 0);
        gastoComun += p.params.gastoFamiliar.total - (p.params.gastoFamiliar.domiciliadoMiembroA || 0) - (p.params.gastoFamiliar.domiciliadoMiembroB || 0);
      });
      const ciclos = n > 1 ? ` (${n} ciclos)` : "";
      ["A", "B"].forEach((m) => {
        const k = m === "A" ? "personalA" : "personalB", a = acc[m], otro = m === "A" ? nom.B : nom.A;
        linea(k, "Nómina según vuestras reglas" + ciclos, a.nom);
        linea(k, `Transferencia de ${otro}`, a.ayuda);
        linea(k, ordenesDesdeComun(d) ? "Transferencias del día 2 (a la Común)" : "Transferencias del día 3", -a.ord);
        linea(k, "Recibos", -a.dom);
        linea(k, "Dinero personal para gastar", -a.pers);
      });
      // lo que va a las cuentas de los niños sale de la Común y forma parte del gasto familiar
      let kids = 0;
      pr.forEach((p) => (kids += ninosMes(d, p.mes)));
      if (ordenesDesdeComun(d)) {
        let paraFondos = 0;
        pr.forEach((p) => { const o = ordenesDe(p.params, p.antes); paraFondos += o.totalA + o.totalB - (o.mapa["A.comun"] || 0) - (o.mapa["B.comun"] || 0) - (o.mapa["A.otroMiembro"] || 0) - (o.mapa["B.otroMiembro"] || 0); });
        linea("comun", "Transferencias del día 2: gasto familiar" + ciclos, ordComun);
        linea("comun", "Transferencias del día 2: para las huchas" + ciclos, paraFondos, "Entra y sale el mismo ciclo");
        linea("comun", `Transferencias del día 3 a ${BN.c} y ${BN.m}` + ciclos, -paraFondos, "Lo de las huchas sigue su camino");
      } else linea("comun", "Transferencias del día 3" + ciclos, ordComun);
      linea("comun", "Gasto familiar del mes", -(gastoComun - kids), kids > 0 ? "Sin lo de los niños; incluye los recibos de la cuenta común" : "Incluye los recibos de la cuenta común");
      if (kids > 0) linea("comun", "Cuentas de los niños", -kids, "Sale del gasto familiar");
      // nómina real distinta de la del Anexo (solo la del último ciclo)
      if (opts.nominas) {
        const esp = nominaEsperada(d, fecha);
        ["A", "B"].forEach((m) => {
          const v = opts.nominas[m];
          if (v == null || v === "" || !isFinite(num(v))) return;
          const dif = r2(num(v) - esp[m]);
          if (Math.abs(dif) >= 0.5) mov(m === "A" ? "personalA" : "personalB", dif, "Nómina real distinta de la de vuestras reglas", `Llegaron ${eur2(num(v))}`);
        });
      }
    }
    const exc = excedentesDe(d, prev);
    let excMovido = 0;
    if (n > 0 && exc.total > 0) {
      exc.filas.forEach((f) => { if (f.excedente) mov(f.clave, -f.excedente, "Lo que sobraba, pasado a las huchas"); });
      s[exc.fondoDestino] = r2(s[exc.fondoDestino] + exc.total);
      if (exc.fondoDestino === "fondoInversion") aport += exc.total;
      excMovido = exc.total;
    }
    // dinero extra del periodo: pagas, ingresos y lo que quedó pendiente la vez anterior
    const extras = [];
    // pagas extra: llegan a la cuenta personal y se reparten (propuesta del plan o lo que hayáis elegido)
    const repPagas = opts.repartoPagas || {};
    pr.forEach((p) => { const pd = desviarPagas(p.pagas, protCtxPaga[p.mes] || 0); (p.pagas || []).forEach((x, ip) => {
      const ref = `paga:${p.mes}:${x.miembro}`;
      const xd = pd[ip] || x;
      const cuenta = x.miembro === "A" ? "personalA" : "personalB";
      // la proyección ya metió lo del plan en los fondos: se deshace y se aplica el reparto real
      Object.keys(x.aFondos).forEach((f) => { s[f] = r2(s[f] - x.aFondos[f]); if (f === "fondoInversion") aport -= x.aFondos[f]; });
      const reparto = repPagas[ref] || propuestaPaga(xd);
      const pt = partesIngreso({ reparto, cuenta, importe: x.importe }, null);
      mov(cuenta, x.importe, `Paga extra de ${nom[x.miembro]}`);
      Object.keys(pt.aCuentas).forEach((c) => { if (c !== cuenta) { mov(cuenta, -pt.aCuentas[c], `Paga extra a ${nombreOperativa(c, P)}`); mov(c, pt.aCuentas[c], `Paga extra de ${nom[x.miembro]}`); } });
      extras.push({ ref, tipo: "paga", miembro: x.miembro, concepto: `Paga extra de ${nom[x.miembro]}`, cuenta, importe: pt.enFondos, aFondos: pt.aFondos, total: x.importe, reparto, propuesta: propuestaPaga(xd), protegido: xd.protegido || 0, esPaga: true });
    }); });
    const fondoFase = FONDO_DESTINO_EXC[E.destinoExcedente(exc.fase).tipo];
    const ingresos = listaIngresos(d).filter((i) => i.tipo === "real" && i.fecha > prev.fecha && i.fecha <= fecha);
    ingresos.forEach((i) => {
      const pt = partesIngreso(i, fondoFase);
      Object.keys(pt.aCuentas).forEach((c) => mov(c, pt.aCuentas[c], `Ingreso extra: ${i.concepto}`));
      if (pt.enFondos > 0) extras.push({ ref: `ing:${i.id}`, tipo: "ingreso", concepto: i.concepto, cuenta: i.cuenta, importe: pt.enFondos, aFondos: pt.aFondos, movidoDefecto: i.movido, ingresoId: i.id });
    });
    (prev.pendientesDeMover || []).forEach((x) => extras.push({ ref: x.ref, tipo: "pendiente", concepto: x.concepto, cuenta: x.cuenta, importe: x.importe, aFondos: x.aFondos, desdeAntes: true }));
    extras.forEach((x) => {
      const movido = !noMov.has(x.ref);
      const entra = (signo) => Object.keys(x.aFondos).forEach((f) => { s[f] = r2(s[f] + signo * x.aFondos[f]); if (f === "fondoInversion") aport += signo * x.aFondos[f]; });
      if (x.esPaga) { if (movido && x.importe > 0) { entra(1); mov(x.cuenta, -x.importe, "Paga extra a las huchas"); } }
      else if (x.yaEnFondos) { if (!movido) { entra(-1); mov(x.cuenta, x.importe, `${x.concepto}: sin mover aún`); } }
      else if (x.desdeAntes) { if (movido) { entra(1); mov(x.cuenta, -x.importe, `${x.concepto}: pasado a las huchas`); } }
      else if (movido) { if (x.cuenta) { linea(x.cuenta, `Ingreso extra: ${x.concepto}`, x.importe); linea(x.cuenta, "…pasado a las huchas", -x.importe); } entra(1); }
      else mov(x.cuenta, x.importe, `Ingreso extra: ${x.concepto} (sin mover)`);
    });
    const reales = d.imprevistos.filter((i) => i.tipo === "real" && i.fecha > prev.fecha && i.fecha <= fecha);
    reales.forEach((i) => i.origen.forEach((o) => {
      if (ES_FONDO[o.cuenta]) s = E.aplicarEvento(s, { fondo: o.cuenta, importe: o.importe });
      else if (o.cuenta === "comun") mov("comun", -o.importe, `Gasto extra: ${i.descripcion}`);
      if (o.cuenta === "inversion") aport -= o.importe;
    }));
    // transferencias puntuales entre cuentas
    const transf = transferenciasEntre(d, prev.fecha, fecha);
    transf.forEach((t) => {
      const nO = nombreCuentaT(t.origen, P, d), nD = nombreCuentaT(t.destino, P, d);
      if (esOper(t.origen)) mov(t.origen, -t.importe, `Transferencia a ${nD}`, t.concepto);
      else if (esFondo(t.origen)) { s[t.origen] = r2(s[t.origen] - t.importe); if (t.origen === "fondoInversion") aport -= t.importe; }
      if (esOper(t.destino)) mov(t.destino, t.importe, `Transferencia de ${nO}`, t.concepto);
      else if (esFondo(t.destino)) { s[t.destino] = r2(s[t.destino] + t.importe); if (t.destino === "fondoInversion") aport += t.importe; }
    });
    // vista futura: gastos previstos del propio mes que ya van dentro de la medición proyectada
    d.imprevistos.filter((i) => i.aplicadoEnPlan && n > 0 && mesObjetivo(i, bPrev) === bNew).forEach((i) => i.origen.forEach((o) => {
      if (ES_FONDO[o.cuenta]) s = E.aplicarEvento(s, { fondo: o.cuenta, importe: o.importe });
    }));
    d.metas.forEach((m) => Object.keys(m.aplicadasImportes || {}).forEach((cl) => {
      const x = m.aplicadasImportes[cl];
      if (n > 0 && x.mes === bNew) {
        if (x.objetivos) s = E.aplicarEvento(s, { fondo: "objetivos", importe: x.objetivos });
        if (x.inversion) { s = E.aplicarEvento(s, { fondo: "inversion", importe: x.inversion }); aport -= x.inversion; }
      }
    }));
    FONDOS.forEach((f) => (s[f] = r2(s[f])));
    OPERATIVOS.forEach((k) => (desg[k].total = oper[k]));
    return { prev, ciclos: n, saldos: s, operativos: oper, reales, transferencias: transf, excMovido, destinoExc: exc.destino, aportado: r2(aport), extras, desglose: desg, proteccion: { redirige: r2(protRed), ventas: r2(protVen) } };
  }

  /* ---------- disponible por cuenta (para proponer reparto) ---------- */
  function disponibles(d, imp, analisis) {
    const ult = ultimoEstado(d);
    const out = { personalA: 0, personalB: 0, comun: 0, emergencia: 0, objetivos: 0, inversion: 0 };
    if (!ult) return out;
    const otros = d.imprevistos.filter((i) => i.id !== imp.id);
    let s, comun;
    if (imp.tipo === "simulado") {
      const base = mesBaseDeFecha(ult.fecha);
      const k = diffMonths(base, addMonths(imp.mesReferencia || base, imp.mes || 1));
      const ini = inicioProyeccion(Object.assign({}, d, { imprevistos: otros }));
      s = ini.saldos;
      comun = ini.comun;
      if (k >= 1) {
        const evs = eventosSimulados(Object.assign({}, d, { imprevistos: otros }), base, k);
        const pr = proyectarMeses(d, s, base, k, evs);
        s = pr[k - 1].saldos;
      }
    } else {
      const f = imp.fecha || hoyISO();
      const est = d.estados.filter((e) => e.fecha <= f);
      const e0 = est.length ? est[est.length - 1] : d.estados[0];
      s = Object.assign({}, e0.saldos);
      comun = e0.operativos.comun;
      otros.filter((i) => i.tipo === "real" && i.fecha > e0.fecha && i.fecha <= f).forEach((i) => i.origen.forEach((o) => {
        if (ES_FONDO[o.cuenta]) s = E.aplicarEvento(s, { fondo: o.cuenta, importe: o.importe });
        else if (o.cuenta === "comun") comun -= o.importe;
      }));
    }
    out.personalA = s.fondoPersonalMiembroA; out.personalB = s.fondoPersonalMiembroB;
    out.emergencia = s.fondoEmergencia; out.objetivos = s.fondoObjetivos; out.inversion = s.fondoInversion;
    out.comun = comun;
    Object.keys(out).forEach((k) => (out[k] = Math.max(0, r2(out[k]))));
    void analisis;
    return out;
  }

  function proponerReparto(importe, tipoGasto, persona, disp) {
    const cadena = cadenaReparto(tipoGasto, persona);
    let resto = r2(importe);
    const filas = [];
    for (const c of cadena) {
      if (resto <= 0) break;
      const usar = r2(Math.min(resto, Math.max(0, Math.floor((disp[c] || 0) * 100) / 100)));
      if (usar > 0) { filas.push({ cuenta: c, importe: usar }); resto = r2(resto - usar); }
    }
    let insuficiente = false;
    if (resto > 0) {
      insuficiente = true;
      const f = filas.find((x) => x.cuenta === cadena[0]);
      if (f) f.importe = r2(f.importe + resto);
      else filas.unshift({ cuenta: cadena[0], importe: resto });
    }
    return { filas, cadena, insuficiente };
  }

  /* ---------- proyección actual ---------- */
  function inicioProyeccion(d) {
    const ult = ultimoEstado(d);
    if (!ult) return null;
    let s = Object.assign({}, ult.saldos);
    let comun = ult.operativos.comun;
    const posteriores = d.imprevistos.filter((i) => i.tipo === "real" && i.fecha > ult.fecha);
    posteriores.forEach((i) => i.origen.forEach((o) => {
      if (ES_FONDO[o.cuenta]) s = E.aplicarEvento(s, { fondo: o.cuenta, importe: o.importe });
      else if (o.cuenta === "comun") comun -= o.importe;
    }));
    const transfPost = transferenciasEntre(d, ult.fecha);
    transfPost.forEach((t) => {
      if (esFondo(t.origen)) s[t.origen] = s[t.origen] - t.importe; else if (t.origen === "comun") comun -= t.importe;
      if (esFondo(t.destino)) s[t.destino] = s[t.destino] + t.importe; else if (t.destino === "comun") comun += t.importe;
    });
    // dinero extra que irá a los fondos: pendiente de mover y ingresos posteriores a la medición
    const faseHoy = E.determinarFase(s, paramsEnFecha(d, ult.fecha));
    const fondoFase = FONDO_DESTINO_EXC[E.destinoExcedente(faseHoy).tipo];
    const ingresosPost = listaIngresos(d).filter((i) => i.tipo === "real" && i.fecha > ult.fecha).map((i) => Object.assign({}, i, { partes: partesIngreso(i, fondoFase) })).filter((i) => i.partes.enFondos > 0);
    let extra = 0;
    (ult.pendientesDeMover || []).forEach((x) => Object.keys(x.aFondos || {}).forEach((f) => { s[f] = s[f] + x.aFondos[f]; extra += x.aFondos[f]; }));
    ingresosPost.forEach((i) => Object.keys(i.partes.aFondos).forEach((f) => { s[f] = s[f] + i.partes.aFondos[f]; extra += i.partes.aFondos[f]; }));
    FONDOS.forEach((f) => (s[f] = r2(s[f])));
    return { ultimo: ult, base: mesBaseDeFecha(ult.fecha), saldos: s, comun: r2(comun), posteriores, transfPost, ingresosPost, extraPorMover: r2(extra) };
  }
  /**
   * Eventos del motor para los gastos extraordinarios simulados. Si uno cae en el
   * mes en curso pero ese ciclo ya está medido, se aplica en el primer mes proyectado.
   */
  function eventosSimulados(d, base, horizonte, mesHoy) {
    const evs = [];
    d.imprevistos.filter((i) => i.tipo === "simulado" && !i.aplicadoEnPlan).forEach((i) => {
      let k = diffMonths(base, mesObjetivo(i, base));
      if (k < 1 && mesHoy && mesObjetivo(i, base) >= mesHoy) k = 1;
      if (k < 1 || k > horizonte) return;
      i.origen.forEach((o) => { if (ES_FONDO[o.cuenta]) evs.push({ mes: k, fondo: o.cuenta, importe: o.importe, descripcion: i.descripcion, imprevistoId: i.id }); });
    });
    return evs;
  }

  /* ---------- ingresos extra previstos ---------- */
  const mesIngreso = (i, base) => addMonths(i.mesReferencia || base, i.mes);
  function eventosIngresos(d, base, horizonte, mesHoy) {
    const out = [];
    listaIngresos(d).filter((i) => i.tipo === "previsto" && !i.aplicadoEnPlan).forEach((i) => {
      const T = mesIngreso(i, base);
      let k = diffMonths(base, addMonths(T, 1));
      if (k < 1 && mesHoy && T >= mesHoy) k = 1;
      if (k < 1 || k > horizonte) return;
      const pt = partesIngreso(i, null);
      out.push(Object.assign({ mes: k, importe: i.importe, destino: i.destino, concepto: i.concepto, ingresoId: i.id }, pt.automatico ? {} : { aFondos: pt.aFondos, importe: pt.enFondos }));
    });
    return out;
  }

  /* ---------- metas ---------- */
  function instanciasMeta(m, desde, hasta) {
    const out = [];
    if (!m.recurrente) { if (m.fecha >= desde && m.fecha <= hasta) out.push({ meta: m, mes: m.fecha, clave: m.fecha }); return out; }
    for (let y = +m.fecha.slice(0, 4); y < 2200; y++) {
      const mes = `${y}-${m.fecha.slice(5, 7)}`;
      if (mes > hasta) break;
      if (mes >= desde) out.push({ meta: m, mes, clave: String(y) });
    }
    return out;
  }
  const instanciaPagada = (d, metaId, clave) => d.imprevistos.some((i) => i.tipo === "real" && i.metaId === metaId && String(i.metaClave) === String(clave));
  /* ---------- protección de metas frente a la bolsa ---------- */
  function normProteccion(p) {
    if (!p || typeof p !== "object") return undefined;
    const ventas = {};
    Object.keys(p.ventas || {}).forEach((ym) => { if (/^\d{4}-\d{2}$/.test(ym) && num(p.ventas[ym]) > 0) ventas[ym] = r2(num(p.ventas[ym])); });
    return Object.assign({}, p, { estado: p.estado === "activa" ? "activa" : "no", ventas });
  }
  const protActiva = (m) => !!(m && m.usaInversion && m.proteccion && m.proteccion.estado === "activa");
  /**
   * Regla de la ventana: cuántos meses antes de la fecha deja de entrar dinero nuevo en bolsa para la meta.
   * 5 años si es grande, 1 año si es pequeña y 3 años en general; se alarga si en un mal año no llegaría.
   */
  function ventanaProteccion(meta, deInv, cap, invPlan, malo) {
    if (meta.ventanaProteccion) return { meses: meta.ventanaProteccion, motivo: "la habéis elegido vosotros", manual: true };
    let meses = 36, motivo = "regla general: lo que vais a necesitar en menos de 3 años no debería estar en bolsa";
    if (cap > 0 && deInv > 12 * cap) { meses = 60; motivo = "sale de la bolsa más de un año de vuestro ahorro"; }
    else if (invPlan > 0 && deInv > 0.5 * invPlan) { meses = 60; motivo = "es más de la mitad de lo que tendréis invertido"; }
    else if (cap > 0 && deInv < 3 * cap) { meses = 12; motivo = "es poco: menos de 3 meses de vuestro ahorro"; }
    if (meses < 60 && malo != null && malo < deInv - 0.5) { meses = Math.min(60, meses + 24); motivo = "en un mal año de bolsa no llegaría"; }
    return { meses, motivo };
  }
  /** Dinero ya apartado en Objetivos para la meta: lo desviado en cada medición y las ventas hechas */
  function reservaProteccion(d, meta, hastaYm) {
    const pagos = d.imprevistos.filter((i) => i.tipo === "real" && i.metaId === meta.id).map((i) => ymDe(i.fecha));
    const desde = pagos.length ? pagos.sort().pop() : "0000-00";
    let t = 0;
    d.estados.forEach((e) => {
      if (e.tipo === "plan" || e.proyectado) return;
      const b = mesBaseDeFecha(e.fecha);
      if (b <= desde || b > hastaYm) return;
      (e.proteccion || []).forEach((x) => { if (x.metaId === meta.id) t += num(x.importe) + num(x.paga); });
    });
    const v = (meta.proteccion && meta.proteccion.ventas) || {};
    Object.keys(v).forEach((ym) => { if (ym > desde && ym <= hastaYm) t += v[ym]; });
    return r2(t);
  }
  /** IRPF estimado de las ventas que propone la protección, si la bolsa va como en el caso medio */
  function impuestosVentasPlan(d, vent, banda) {
    const porAnio = {};
    Object.keys(vent || {}).forEach((ym) => {
      const bm = banda && banda.meses.find((x) => x.mes === ym);
      const frac = bm ? fracGanancia(bm.medio, bm.plan) : 0;
      const a = +ym.slice(0, 4);
      const x = (porAnio[a] = porAnio[a] || { anio: a, vendido: 0, ganancia: 0 });
      x.vendido = r2(x.vendido + vent[ym]); x.ganancia = r2(x.ganancia + vent[ym] * frac);
    });
    return Object.values(porAnio).sort((a, b) => a.anio - b.anio).map((x) => Object.assign(x, { impuesto: impuestoGanancia(d, x.ganancia), pago: `${x.anio + 1}-06` }));
  }
  /** Lleva a la proyección lo que pasa de Inversión a Objetivos (sin mercado: solo cambia de fondo) */
  function desplazar(proy, shifts) {
    if (!shifts || !Object.keys(shifts).length) return proy;
    let acum = 0;
    return proy.map((p) => {
      const antes = acum;
      acum = r2(acum + (shifts[p.mes] || 0));
      if (!antes && !acum) return p;
      const q = Object.assign({}, p, { saldos: Object.assign({}, p.saldos), antes: Object.assign({}, p.antes), proteccion: shifts[p.mes] || 0 });
      q.saldos.fondoObjetivos = r2(q.saldos.fondoObjetivos + acum); q.saldos.fondoInversion = r2(q.saldos.fondoInversion - acum);
      q.antes.fondoObjetivos = r2(q.antes.fondoObjetivos + antes); q.antes.fondoInversion = r2(q.antes.fondoInversion - antes);
      return q;
    });
  }
  /**
   * Para cada meta que se apoya en Inversión: ventana, cuánto de lo que el plan manda a Inversión
   * pasaría a Objetivos cada mes y, si no basta, cuánto vender en los últimos 12-18 meses.
   * Solo las metas con la protección aplicada cambian la proyección y las órdenes.
   */
  function planProteccion(d, largo, ini, mesHoy) {
    const metasInv = d.metas.filter((m) => m.usaInversion);
    if (!metasInv.length || !largo.length) return null;
    const P = paramsEnFecha(d, hoyCtx || hoyISO());
    const cap = P.ingresos.miembroA + P.ingresos.miembroB - P.gastoFamiliar.total - E.calcularDineroPersonal(P).total;
    const hasta = largo[largo.length - 1].mes;
    const proxima = (m) => instanciasMeta(m, mesHoy, hasta).find((it) => !instanciaPagada(d, m.id, it.clave) && !(m.aplicadas || []).includes(it.clave));
    const entradas = [];
    metasInv.filter(protActiva).forEach((m) => {
      const it = proxima(m);
      if (it) entradas.push({ id: m.id, mes: it.mes, hoy: r2(Math.min(m.importe, reservaProteccion(d, m, ini.base))), meses: [] });
    });
    const M0 = planMetas(d, largo, ini, mesHoy, { entradas });
    const banda = bandaInversion(d, { ini, vacio: false }, 300, largo);
    const sig = addMonths(ini.base, 1);
    const usado = {}, usadoP = {}, shifts = {}, info = {};
    M0.instancias.forEach((it) => {
      const m = it.meta;
      if (!m.usaInversion || info[m.id] || !(it.deInv > 0.5)) return;
      const activa = protActiva(m);
      const ent = entradas.find((e) => e.id === m.id);
      const pInv = largo.find((p) => p.mes === it.mes);
      const invPlan = (pInv ? pInv.saldos.fondoInversion : ini.saldos.fondoInversion) - it.usadoInvAntes;
      const bm = banda && banda.meses.find((x) => x.mes === it.mes);
      const v = ventanaProteccion(m, it.deInv, cap, invPlan, bm ? bm.malo - it.usadoInvAntes : null);
      const inicio = addMonths(it.mes, -v.meses + 1);
      const desde = inicio > sig ? inicio : sig;
      const ventas = (m.proteccion && m.proteccion.ventas) || {};
      const hechas = Object.keys(ventas).filter((ym) => ym > ini.base && ym <= it.mes);
      let falta = it.deInv - hechas.reduce((a, ym) => a + ventas[ym], 0);
      // primero las órdenes del día 3; después la parte de las pagas extra que iba a Inversión
      const red = {}, redO = {}, redP = {};
      largo.forEach((p) => {
        if (p.mes < desde || p.mes > it.mes || falta <= 0.5) return;
        const rO = r2(Math.min(Math.max(0, p.aportaciones.fondoInversion.total - (usado[p.mes] || 0)), falta));
        falta -= rO;
        const pagaInv = (p.pagas || []).reduce((a, x) => a + (x.aFondos.fondoInversion || 0), 0);
        const rP = falta > 0.5 ? r2(Math.min(Math.max(0, pagaInv - (usadoP[p.mes] || 0)), falta)) : 0;
        falta -= rP;
        if (rO > 0) redO[p.mes] = rO;
        if (rP > 0) redP[p.mes] = rP;
        if (rO + rP > 0) red[p.mes] = r2(rO + rP);
      });
      falta = r2(Math.max(0, falta));
      const nV = v.meses >= 48 ? 18 : 12;
      let vIni = addMonths(it.mes, -nV + 1);
      if (vIni < desde) vIni = desde;
      const mesesV = [];
      for (let ym = vIni; ym <= it.mes; ym = addMonths(ym, 1)) if (!ventas[ym]) mesesV.push(ym);
      const venta = falta > 0.5 && mesesV.length ? r2(falta / mesesV.length) : 0;
      const vent = {};
      if (venta) mesesV.forEach((ym) => (vent[ym] = venta));
      const totalRed = r2(Object.keys(red).reduce((a, k) => a + red[k], 0));
      info[m.id] = {
        metaId: m.id, nombre: m.nombre, mes: it.mes, deInv: it.deInv, ventana: v, inicio, desde, activa, decidida: !!m.proteccion,
        redirige: red, redirigeOrd: redO, redirigePaga: redP, totalRedirige: totalRed, totalPaga: r2(Object.keys(redP).reduce((a, k) => a + redP[k], 0)), falta, venta, ventaDesde: venta ? mesesV[0] : null, ventaMeses: venta ? mesesV.length : 0, ventasPlan: vent,
        reserva: ent ? ent.hoy : 0, cap,
        impuestosVentas: impuestosVentasPlan(d, vent, banda),
      };
      if (activa) {
        Object.keys(redO).forEach((ym) => (usado[ym] = r2((usado[ym] || 0) + redO[ym])));
        Object.keys(redP).forEach((ym) => (usadoP[ym] = r2((usadoP[ym] || 0) + redP[ym])));
        const mov = Object.assign({}, red);
        Object.keys(vent).forEach((ym) => (mov[ym] = r2((mov[ym] || 0) + vent[ym])));
        hechas.forEach((ym) => (mov[ym] = r2((mov[ym] || 0) + ventas[ym])));
        Object.keys(mov).forEach((ym) => (shifts[ym] = r2((shifts[ym] || 0) + mov[ym])));
        if (ent) ent.meses = Object.keys(mov).sort().map((ym) => [ym, mov[ym]]);
      }
    });
    // las metas protegidas que ya no necesitan Inversión siguen teniendo su reserva
    metasInv.filter(protActiva).forEach((m) => {
      if (info[m.id]) return;
      const ent = entradas.find((e) => e.id === m.id);
      if (ent) info[m.id] = { metaId: m.id, nombre: m.nombre, mes: ent.mes, deInv: 0, ventana: null, activa: true, decidida: true, redirige: {}, redirigeOrd: {}, redirigePaga: {}, totalRedirige: 0, totalPaga: 0, falta: 0, venta: 0, ventasPlan: {}, reserva: ent.hoy, cubierta: true };
    });
    return { info, shifts, entradas, porMes: usado, porMesPaga: usadoP };
  }
  /**
   * Reparte el dinero de Objetivos (y de Inversión si la meta lo permite) entre las
   * metas por orden de fecha, usando una proyección sin metas.
   */
  function planMetas(d, proyBase, ini, mesHoy, prot) {
    const entradas = (prot && prot.entradas) || [];
    const poolEn = (e, mes) => e.hoy + e.meses.reduce((a, x) => a + (x[0] <= mes ? x[1] : 0), 0);
    const hechas = new Set();
    const hasta = proyBase.length ? proyBase[proyBase.length - 1].mes : mesHoy;
    const saldoEn = (mes, f) => {
      const k = diffMonths(ini.base, mes);
      if (k < 1 || !proyBase.length) return ini.saldos[f];
      return proyBase[Math.min(k, proyBase.length) - 1].saldos[f];
    };
    const vencidas = [];
    let inst = [];
    d.metas.forEach((m) => {
      instanciasMeta(m, "1900-01", addMonths(mesHoy, -1)).forEach((it) => { if (!instanciaPagada(d, m.id, it.clave)) vencidas.push(it); });
      instanciasMeta(m, mesHoy, hasta).forEach((it) => { if (!instanciaPagada(d, m.id, it.clave) && !(m.aplicadas || []).includes(it.clave)) inst.push(it); });
    });
    inst.sort((a, b) => a.mes.localeCompare(b.mes) || (a.meta.orden - b.meta.orden));
    let usadoObj = 0, usadoInv = 0;
    const objHoy = ini.saldos.fondoObjetivos, invHoy = ini.saldos.fondoInversion;
    let asignadoHoyObj = 0, asignadoHoyInv = 0;
    const pagadasAntes = [];
    inst.forEach((it) => {
      const imp = it.meta.importe;
      it.usadoObjAntes = usadoObj; it.usadoInvAntes = usadoInv;
      it.previas = pagadasAntes.filter((x) => x.meta.id !== it.meta.id).slice(-3).map((x) => ({ nombre: x.meta.nombre, mes: x.mes }));
      // el dinero apartado para metas protegidas no lo pueden usar las demás
      const propia = entradas.find((e) => e.id === it.meta.id && e.mes === it.mes);
      const otras = entradas.filter((e) => e !== propia && !hechas.has(e));
      const resOtras = otras.reduce((a, e) => a + poolEn(e, it.mes), 0);
      const resOtrasHoy = otras.reduce((a, e) => a + e.hoy, 0);
      if (propia) hechas.add(propia);
      const availObj = Math.max(0, saldoEn(it.mes, "fondoObjetivos") - usadoObj - resOtras);
      const deObj = Math.min(imp, availObj);
      let deInv = 0;
      if (it.meta.usaInversion) deInv = Math.min(imp - deObj, Math.max(0, saldoEn(it.mes, "fondoInversion") - usadoInv));
      usadoObj += deObj; usadoInv += deInv;
      it.deObj = r2(deObj); it.deInv = r2(deInv); it.falta = r2(Math.max(0, imp - deObj - deInv)); it.llega = it.falta < 0.5;
      // apartado hoy (para la barra de progreso)
      const hoyObj = Math.min(imp, Math.max(0, objHoy - asignadoHoyObj - resOtrasHoy));
      asignadoHoyObj += hoyObj;
      let hoyInv = 0;
      if (it.meta.usaInversion) { hoyInv = Math.min(imp - hoyObj, Math.max(0, invHoy - asignadoHoyInv)); asignadoHoyInv += hoyInv; }
      it.apartadoObj = r2(hoyObj); it.apartadoInv = r2(hoyInv);
      it.meses = Math.max(0, diffMonths(mesHoy, it.mes));
      if (!it.llega) {
        it.cuotaExtra = r2(it.falta / Math.max(1, it.meses));
        it.fechaRealista = null;
        for (const p of proyBase) {
          if (p.mes <= it.mes) continue;
          const disp = Math.max(0, p.saldos.fondoObjetivos - it.usadoObjAntes) + (it.meta.usaInversion ? Math.max(0, p.saldos.fondoInversion - it.usadoInvAntes) : 0);
          if (disp >= imp) { it.fechaRealista = p.mes; break; }
        }
      }
      if (it.deObj + it.deInv > 0) pagadasAntes.push(it);
    });
    const comprometido = r2(asignadoHoyObj);
    const techo = d.ajustes.techoObjetivos || null;
    const exceso = techo ? r2(Math.max(0, objHoy - Math.max(techo, comprometido))) : 0;
    const porMeta = d.metas.map((m) => {
      const its = inst.filter((it) => it.meta.id === m.id);
      const prox = its[0] || null;
      return { meta: m, instancias: its, proxima: prox, vencidas: vencidas.filter((v) => v.meta.id === m.id) };
    });
    const proximas = porMeta.filter((x) => x.proxima);
    return {
      instancias: inst, vencidas, porMeta, comprometido, libre: r2(Math.max(0, objHoy - comprometido)), techo, exceso, saldoObjetivos: objHoy,
      aTiempo: proximas.filter((x) => x.proxima.llega).length, conFecha: proximas.length,
    };
  }
  /**
   * Primer mes en que se llega al importe de una meta con el plan actual, contando
   * con lo que se llevan antes las demás metas. También dice cuándo se llegaría sin
   * ellas, para indicar de qué metas depende la fecha.
   */
  function fechaPosibleMeta(d, hoy, meta) {
    const ini = inicioProyeccion(d);
    if (!ini || !(meta.importe > 0)) return null;
    const mesHoy = ymDe(hoy);
    const H = 240;
    const largo = proyectarMeses(d, ini.saldos, ini.base, H, eventosSimulados(d, ini.base, H, mesHoy), eventosIngresos(d, ini.base, H, mesHoy));
    const dSin = Object.assign({}, d, { metas: d.metas.filter((m) => m.id !== meta.id) });
    const otros = planMetas(dSin, largo, ini, mesHoy).instancias;
    const saldoEn = (mes, f) => { const k = diffMonths(ini.base, mes); return k < 1 ? ini.saldos[f] : largo[Math.min(k, largo.length) - 1].saldos[f]; };
    const buscar = (conOtras) => {
      for (let k = 0; k <= H; k++) {
        const mes = addMonths(mesHoy, k);
        if (diffMonths(ini.base, mes) > largo.length) break;
        let uo = 0, ui = 0;
        const previas = [];
        if (conOtras) otros.forEach((it) => { if (it.mes <= mes) { uo += it.deObj; ui += it.deInv; if (it.deObj + it.deInv > 0) previas.push(it); } });
        const disp = Math.max(0, saldoEn(mes, "fondoObjetivos") - uo) + (meta.usaInversion ? Math.max(0, saldoEn(mes, "fondoInversion") - ui) : 0);
        if (disp >= meta.importe - 0.5) return { mes, previas };
      }
      return null;
    };
    const con = buscar(true), solo = buscar(false);
    const depende = [];
    if (con && (!solo || solo.mes < con.mes)) con.previas.forEach((it) => {
      const x = depende.find((y) => y.id === it.meta.id);
      if (x) { x.veces++; x.mes = it.mes; } else depende.push({ id: it.meta.id, nombre: it.meta.nombre, mes: it.mes, veces: 1 });
    });
    return { mes: con ? con.mes : null, sinOtras: solo ? solo.mes : null, depende };
  }
  /* ---------- horquilla de la inversión (aparte del plan) ---------- */
  const PERFILES_INVERSION = {
    global: { nombre: "Bolsa global (indexado tipo FTSE All-World o MSCI World)", rentabilidad: 6, volatilidad: 15 },
    mixto: { nombre: "Mixto (mitad bolsa, mitad renta fija)", rentabilidad: 4, volatilidad: 9 },
    conservador: { nombre: "Conservador (sobre todo renta fija)", rentabilidad: 2.5, volatilidad: 4 },
  };
  function escenarioInversion(d) {
    const e = d.ajustes && d.ajustes.escenarioInversion;
    if (e && e.perfil !== "personal" && PERFILES_INVERSION[e.perfil]) return Object.assign({ perfil: e.perfil }, PERFILES_INVERSION[e.perfil]);
    if (e) return { perfil: "personal", nombre: "Personalizado", rentabilidad: e.rentabilidad, volatilidad: e.volatilidad };
    return Object.assign({ perfil: "global", porDefecto: true }, PERFILES_INVERSION.global);
  }
  /**
   * Simula muchos caminos de bolsa sobre el saldo de Inversión de la proyección (que va sin mercado):
   * mismas aportaciones y retiradas que el plan, y una rentabilidad mensual aleatoria con la media y
   * la volatilidad del perfil. Devuelve, mes a mes, el escenario malo (p10), el medio (p50) y el bueno (p90).
   */
  function bandaInversion(d, A, caminos, proyX) {
    const proy = proyX || (A && A.proy);
    if (!A || A.vacio || !proy || !proy.length) return null;
    const esc = escenarioInversion(d);
    const N = caminos || 600;
    const mu = Math.log(1 + esc.rentabilidad / 100) / 12, sig = esc.volatilidad / 100 / Math.sqrt(12);
    const drift = mu - (sig * sig) / 2;
    let seed = 20261124;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    const normal = () => { let u = 0, v = 0; while (u === 0) u = rnd(); while (v === 0) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    const plan0 = A.ini.saldos.fondoInversion;
    const flujos = proy.map((p, k) => p.saldos.fondoInversion - (k ? proy[k - 1].saldos.fondoInversion : plan0));
    const T = flujos.length;
    const vals = Array.from({ length: T }, () => new Float64Array(N));
    for (let c = 0; c < N; c++) {
      let v = plan0;
      for (let k = 0; k < T; k++) { v = Math.max(0, v * Math.exp(drift + sig * normal()) + flujos[k]); vals[k][c] = v; }
    }
    const pct = (arr, q) => { const a = Array.from(arr).sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(q * a.length))]; };
    const meses = proy.map((p, k) => ({ mes: p.mes, k: p.k, plan: r2(p.saldos.fondoInversion), malo: r2(pct(vals[k], 0.1)), medio: r2(pct(vals[k], 0.5)), bueno: r2(pct(vals[k], 0.9)) }));
    return { escenario: esc, inicio: r2(plan0), mes0: A.ini.base, meses };
  }
  /** Riesgo de bolsa para las metas que se apoyan en Inversión: cuánto podría faltar en el escenario malo */
  /** Lo que se desvió a Objetivos en los ciclos que cierra una medición nueva (se guarda con ella) */
  function proteccionParaMedicion(d, A, fecha) {
    if (!A || !A.proteccion) return [];
    const prevs = d.estados.filter((e) => e.tipo !== "plan" && e.fecha < fecha);
    const prev = prevs[prevs.length - 1];
    if (!prev) return [];
    const b0 = mesBaseDeFecha(prev.fecha), b1 = mesBaseDeFecha(fecha);
    const out = [];
    Object.values(A.proteccion).forEach((x) => {
      if (!x.activa) return;
      const en = (mapa) => r2(Object.keys(mapa).reduce((a, ym) => a + (ym > b0 && ym <= b1 ? mapa[ym] : 0), 0));
      const t = en(x.redirigeOrd), pg = en(x.redirigePaga);
      if (t + pg > 0.004) out.push(Object.assign({ metaId: x.metaId, importe: t }, pg > 0 ? { paga: pg } : {}));
    });
    return out;
  }
  /**
   * Ventas reales de Inversión: gastos pagados con ella, transferencias que salen de ella y ventas
   * hechas para proteger una meta. La ganancia se estima con el valor y lo aportado de la última foto
   * de saldos anterior a la venta (si no se apuntó lo aportado, no se puede saber).
   */
  function ventasInversion(d) {
    const est = d.estados.filter((e) => e.tipo !== "plan" && !e.proyectado);
    const antesDe = (f) => { let x = null; est.forEach((e) => { if (e.fecha <= f) x = e; }); return x; };
    const out = [];
    const add = (fecha, importe, concepto) => {
      importe = r2(num(importe));
      if (!(importe > 0) || !fecha) return;
      const e = antesDe(fecha);
      const conocido = !!(e && e.inversionAportado != null);
      const frac = conocido ? fracGanancia(e.saldos.fondoInversion, aportadoDe(e)) : 0;
      out.push({ fecha, anio: +fecha.slice(0, 4), importe, concepto, frac, ganancia: r2(importe * frac), conocido });
    };
    d.imprevistos.filter((i) => i.tipo === "real").forEach((i) => i.origen.forEach((o) => { if (o.cuenta === "inversion") add(i.fecha, o.importe, i.descripcion); }));
    (d.transferencias || []).forEach((t) => { if (t.origen === "fondoInversion") add(t.fecha, t.importe, t.concepto || "Transferencia desde Inversión"); });
    d.metas.forEach((m) => Object.keys((m.proteccion && m.proteccion.ventas) || {}).forEach((ym) => add(ym + "-04", m.proteccion.ventas[ym], `Venta para proteger «${m.nombre}»`)));
    return out.sort((a, b) => a.fecha.localeCompare(b.fecha));
  }
  /** Impuestos de lo vendido en bolsa, por año: se pagan en la renta de junio del año siguiente */
  function impuestosBolsa(d, hoy) {
    const mesHoy = ymDe(hoy || hoyCtx || hoyISO());
    const porAnio = {};
    ventasInversion(d).forEach((x) => {
      const a = (porAnio[x.anio] = porAnio[x.anio] || { anio: x.anio, vendido: 0, ganancia: 0, ventas: [], desconocido: false });
      a.vendido = r2(a.vendido + x.importe); a.ganancia = r2(a.ganancia + x.ganancia); a.ventas.push(x);
      if (!x.conocido) a.desconocido = true;
    });
    return Object.values(porAnio).sort((a, b) => a.anio - b.anio).map((a) => Object.assign(a, { impuesto: impuestoGanancia(d, a.ganancia), pago: `${a.anio + 1}-06`, pendiente: `${a.anio + 1}-06` >= mesHoy }));
  }
  /** El IRPF pendiente de lo ya vendido, como gasto de Objetivos en junio del año siguiente */
  function eventosImpuestos(d, base, horizonte, mesHoy) {
    const out = [];
    impuestosBolsa(d, mesHoy + "-15").forEach((a) => {
      if (!a.pendiente || !(a.impuesto > 0.5)) return;
      let k = diffMonths(base, a.pago);
      if (k < 1) k = 1;
      if (k > horizonte) return;
      out.push({ mes: k, fondo: "objetivos", importe: a.impuesto, descripcion: `IRPF de lo vendido en bolsa en ${a.anio}`, impuestoBolsa: a.anio });
    });
    return out;
  }
  /** Si vendierais hoy toda la Inversión: ganancia, impuesto y lo que quedaría */
  function fiscalHoy(d, inv) {
    const frac = inv.conocido ? fracGanancia(inv.valor, inv.aportado) : 0;
    const ganancia = r2(Math.max(0, inv.conocido ? inv.valor - inv.aportado : 0));
    const impuesto = impuestoGanancia(d, ganancia);
    return { frac, ganancia, impuesto, neto: r2(inv.valor - impuesto), titular: titularInversion(d), conocido: inv.conocido };
  }
  function riesgoMetas(d, A) {
    if (!A || A.vacio || !A.metas) return {};
    if (A._riesgo) return A._riesgo;
    const its = A.metas.instancias.filter((it) => it.deInv > 0.5);
    if (!its.length) return (A._riesgo = {});
    const b = bandaInversion(d, A, 400, A.proyLarga);
    const out = {};
    its.forEach((it) => {
      const m = b && b.meses.find((x) => x.mes === it.mes);
      if (!m || out[it.meta.id]) return;
      // lo que habría en Inversión para esta meta, después de las metas anteriores
      const disp = (v) => r2(Math.max(0, v - it.usadoInvAntes));
      const malo = disp(m.malo), medio = disp(m.medio), bueno = disp(m.bueno), plan = disp(m.plan);
      // al vender con ganancias hay que pagar IRPF: se vende de más para que quede lo que necesita la meta
      const fisc = (vTot, avail) => {
        const frac = fracGanancia(vTot, m.plan);
        const vende = Math.min(brutoParaNeto(d, it.deInv, frac), avail);
        const impuesto = impuestoGanancia(d, vende * frac);
        const neto = r2(vende - impuesto);
        return { frac, vende: r2(vende), ganancia: r2(vende * frac), impuesto, neto, falta: r2(Math.max(0, it.deInv - neto)) };
      };
      const fm = fisc(m.malo, malo), fmed = fisc(m.medio, medio), fb = fisc(m.bueno, bueno);
      out[it.meta.id] = { mes: it.mes, nombre: it.meta.nombre, deInv: it.deInv, falta: fm.falta, malo, medio, bueno, plan, fiscal: { malo: fm, medio: fmed, bueno: fb, anioPago: +it.mes.slice(0, 4) + 1 } };
    });
    return (A._riesgo = out);
  }
  function eventosMetas(plan, base, horizonte, mesHoy) {
    const out = [];
    plan.instancias.forEach((it) => {
      let k = diffMonths(base, it.mes);
      if (k < 1 && it.mes >= mesHoy) k = 1;
      if (k < 1 || k > horizonte) return;
      if (it.deObj > 0) out.push({ mes: k, fondo: "objetivos", importe: it.deObj, descripcion: it.meta.nombre, metaId: it.meta.id, metaClave: it.clave });
      if (it.deInv > 0) out.push({ mes: k, fondo: "inversion", importe: it.deInv, descripcion: it.meta.nombre, metaId: it.meta.id, metaClave: it.clave });
    });
    return out;
  }
  /** Proyección completa: gastos simulados, ingresos previstos y metas */
  function proyeccionCompleta(d, ini, horizonte, mesHoy) {
    const evSim = eventosSimulados(d, ini.base, horizonte, mesHoy);
    const evIng = eventosIngresos(d, ini.base, horizonte, mesHoy);
    // las metas a largo plazo (una casa) pueden caer más allá del horizonte: se planifican con una proyección más larga
    const hMetas = d.metas.reduce((mx, m) => Math.max(mx, diffMonths(ini.base, m.fecha) + 1), horizonte);
    const H = Math.min(Math.max(horizonte, hMetas), 240);
    const evImp = eventosImpuestos(d, ini.base, H, mesHoy);
    const evSimI = evImp.length ? evSim.concat(evImp) : evSim;
    const largo0 = proyectarMeses(d, ini.saldos, ini.base, H, evSimI, evIng);
    const prot = planProteccion(d, largo0, ini, mesHoy);
    const sh = prot ? prot.shifts : null;
    const largo = desplazar(largo0, sh);
    const base = H > horizonte ? largo.slice(0, horizonte) : largo;
    const metas = planMetas(d, largo, ini, mesHoy, prot ? { entradas: prot.entradas } : null);
    metas.proteccion = prot ? prot.info : {};
    const evMetas = eventosMetas(metas, ini.base, horizonte, mesHoy);
    const proy = evMetas.length ? desplazar(proyectarMeses(d, ini.saldos, ini.base, horizonte, evSimI.concat(evMetas), evIng), sh) : base;
    const proySin = evSim.length ? desplazar(proyectarMeses(d, ini.saldos, ini.base, horizonte, evMetas.concat(evImp), evIng), sh) : proy;
    return { proy, proySin, evSim, evIng, evMetas, evImp, metas, largo, prot };
  }

  /* ---------- ahorro real del día a día ---------- */
  function recibosEntre(d, desde, hasta) {
    const p = { comun: 0, personalA: 0, personalB: 0 };
    for (let m = ymDe(desde); m <= ymDe(hasta); m = addMonths(m, 1)) {
      recibosMes(d, m).forEach((x) => { const f = `${m}-${String(x.dia).padStart(2, "0")}`; if (f > desde && f <= hasta) p[x.cuenta] = r2(p[x.cuenta] + x.importe); });
    }
    return p;
  }
  /**
   * Lo que sobró (+) o se gastó de más (−) en cada cuenta de Santander entre dos
   * mediciones, descontando excedentes movidos, gastos extraordinarios, dinero
   * extra pendiente de mover y recibos que no son mensuales.
   */
  function sobranteEntre(d, prev, cur) {
    const n = diffMonths(mesBaseDeFecha(prev.fecha), mesBaseDeFecha(cur.fecha));
    if (n < 1) return null;
    const exc = excedentesDe(d, prev);
    const excMov = { comun: 0, personalA: 0, personalB: 0 };
    exc.filas.forEach((f) => (excMov[f.clave] = f.excedente));
    const pend = (e) => { const o = { comun: 0, personalA: 0, personalB: 0 }; (e.pendientesDeMover || []).forEach((x) => (o[x.cuenta] = r2(o[x.cuenta] + x.importe))); return o; };
    const pP = pend(prev), pC = pend(cur);
    const gastos = { comun: 0, personalA: 0, personalB: 0 };
    d.imprevistos.filter((i) => i.tipo === "real" && i.fecha > prev.fecha && i.fecha <= cur.fecha).forEach((i) => i.origen.forEach((o) => { if (o.cuenta === "comun") gastos.comun = r2(gastos.comun + o.importe); }));
    const personales = { comun: 0, personalA: 0, personalB: 0 };
    listaIngresos(d).filter((i) => i.tipo === "real" && i.fecha > prev.fecha && i.fecha <= cur.fecha).forEach((i) => { const pt = partesIngreso(i, null); Object.keys(pt.aCuentas).forEach((c) => (personales[c] = r2(personales[c] + pt.aCuentas[c]))); });
    // pagas extra del periodo: lo que se queda en Santander tampoco es ahorro del día a día
    const repCur = {};
    (cur.pagas || []).forEach((x) => (repCur[x.ref] = x.reparto));
    for (let j = 1; j <= n; j++) {
      const mes = addMonths(mesBaseDeFecha(prev.fecha), j);
      pagasDelCiclo(paramsCiclo(d, mes), mes, E.FASES.FASE1).forEach((x) => {
        const ref = `paga:${mes}:${x.miembro}`;
        const cuenta = x.miembro === "A" ? "personalA" : "personalB";
        const pt = partesIngreso({ reparto: repCur[ref] || propuestaPaga(x), cuenta, importe: x.importe }, null);
        Object.keys(pt.aCuentas).forEach((c) => (personales[c] = r2(personales[c] + pt.aCuentas[c])));
      });
    }
    const rec = recibosEntre(d, prev.fecha, cur.fecha);
    const eqv = { comun: 0, personalA: 0, personalB: 0 };
    for (let j = 0; j < n; j++) { const e = equivalenteMensual(d, addMonths(ymDe(prev.fecha), j)); OPERATIVOS.forEach((k) => (eqv[k] = r2(eqv[k] + e[k]))); }
    // transferencias: lo que sale hacia un fondo o los niños no es gasto; lo que llega desde un fondo no es ahorro
    const trf = { comun: 0, personalA: 0, personalB: 0 };
    let trfAhorro = 0, trfDesvio = 0;
    transferenciasEntre(d, prev.fecha, cur.fecha).forEach((t) => {
      if (esOper(t.origen)) trf[t.origen] = r2(trf[t.origen] + t.importe);
      if (esOper(t.destino)) trf[t.destino] = r2(trf[t.destino] - t.importe);
      const tp = tipoTransferencia(t);
      if (tp === "ahorro" || (tp === "ninos" && esOper(t.origen))) trfAhorro += t.importe;
      if (tp === "desvio") trfDesvio += t.importe;
    });
    const out = { meses: n, desde: prev.fecha, hasta: cur.fecha, cuentas: {}, transferencias: { ahorro: r2(trfAhorro), desvio: r2(trfDesvio) } };
    // la nómina real distinta de la del Anexo (IRPF, etc.) cae en la cuenta personal: no es ahorro ni gasto
    const dn = difNomina(d, cur);
    const nom = { comun: 0, personalA: dn ? dn.A : 0, personalB: dn ? dn.B : 0 };
    let tot = 0;
    OPERATIVOS.forEach((k) => {
      const v = (cur.operativos[k] - pC[k]) - (prev.operativos[k] - pP[k]) + excMov[k] + gastos[k] - personales[k] + (rec[k] - eqv[k]) - nom[k] + trf[k];
      out.cuentas[k] = r2(v / n);
      tot += v / n;
    });
    out.total = r2(tot);
    out.nomina = dn ? { A: dn.A, B: dn.B, total: dn.total } : null;
    // lo que había para gastar cada mes en cada cuenta y lo que se gastó de verdad
    const Pc = paramsCiclo(d, mesBaseDeFecha(cur.fecha));
    const dp = E.calcularDineroPersonal(Pc);
    const g = Pc.gastoFamiliar;
    const kidsMes = ninosMes(d, mesBaseDeFecha(cur.fecha));
    out.ninos = kidsMes;
    out.disponible = { comun: r2(g.total - (g.domiciliadoMiembroA || 0) - (g.domiciliadoMiembroB || 0) - kidsMes), personalA: r2(dp.A + (g.domiciliadoMiembroA || 0)), personalB: r2(dp.B + (g.domiciliadoMiembroB || 0)) };
    out.gastado = {};
    OPERATIVOS.forEach((k) => (out.gastado[k] = r2(out.disponible[k] - out.cuentas[k])));
    return out;
  }

  /* ---------- control del gasto a mitad de ciclo («¿Cómo voy?») ----------
   * Mediciones sueltas de las cuentas del día a día (colección opcional `controles`), aparte de la foto de
   * saldos: no tocan excedentes, lo esperado, lo que sobra ni el plan frente a real. El ciclo va de la foto
   * del día 5 al día 5 siguiente; se mide del día 5 al último del mes (del 1 al 4 se mezclan la nómina nueva
   * y las órdenes). Lo gastado = lo que ha bajado la cuenta desde la foto, sin recibos, sin lo que se pasa
   * a los fondos (excedente, dinero extra) y sin transferencias ni ingresos extra: así no cuenta lo que se
   * arrastra de meses anteriores. Los gastos extraordinarios pagados desde la Común sí cuentan (decidido con
   * Edu, 28 nov 2026). Reparto lineal por días, con margen de max(25 €, 5 % del presupuesto).
   */
  const MARGEN_CONTROL = { pct: 5, min: 25 };
  function normControl(x) {
    const cuentas = {};
    OPERATIVOS.forEach((k) => { const v = x.cuentas && x.cuentas[k]; if (v != null && v !== "" && isFinite(num(v))) cuentas[k] = r2(num(v)); });
    const nomina = {};
    ["A", "B"].forEach((m) => { if (x.nomina && x.nomina[m]) nomina[m] = true; });
    return Object.assign({}, x, {
      id: x.id || genId("ctl"),
      fecha: /^\d{4}-\d{2}-\d{2}/.test(String(x.fecha || "")) ? String(x.fecha).slice(0, 10) : hoyISO(),
      cuentas, nomina,
      noCobrados: Array.isArray(x.noCobrados) ? x.noCobrados.map(String) : [],
      nota: String(x.nota || "").slice(0, 80),
      guardadoEn: x.guardadoEn || nowISO(),
    });
  }
  const diasEntre = (a, b) => Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10))) / 864e5);
  /** Ciclo de gasto (día 5 → día 5) que contiene `fecha`: presupuesto, recibos y punto de partida de cada cuenta */
  function baseCiclo(d, fecha) {
    const dia = diaDe(fecha);
    const M = dia >= 5 ? ymDe(fecha) : addMonths(ymDe(fecha), -1);
    const out = { mes: M, cambio: dia < 5, inicio0: `${M}-05`, fin: `${addMonths(M, 1)}-05`, finMes: `${M}-${pad(diasMes(M))}`, diasCiclo: diasMes(M) };
    const reales = d.estados.filter((e) => e.tipo !== "plan");
    const foto = reales.filter((e) => mesBaseDeFecha(e.fecha) === M && e.fecha <= fecha)[0] || null;
    let ref = foto;
    if (!foto) {
      // sin foto de este ciclo: lo esperado para el día 5 (aproximado)
      const esp = esperadoEn(d, out.inicio0);
      if (!esp) return Object.assign(out, { sinDatos: true });
      ref = { fecha: out.inicio0, saldos: esp.saldos, operativos: esp.operativos, pendientesDeMover: [] };
      out.estimado = true;
    }
    out.foto = foto;
    out.ultimo = `${addMonths(M, 1)}-04`; // el ciclo va del día 5 al día 4 siguiente
    out.inicio = ref.fecha;
    out.diasVentana = Math.max(1, diasEntre(ref.fecha, out.fin));
    const frac = Math.min(1, out.diasVentana / out.diasCiclo);
    const exc = excedentesDe(d, ref);
    const excK = {};
    exc.filas.forEach((f) => (excK[f.clave] = f.excedente || 0));
    // las reglas vigentes ese día (si se corrigen a mitad de ciclo, cuenta la corrección)
    const P = paramsEnFecha(d, fecha < out.finMes ? fecha : out.finMes);
    const N = { A: P.familia.nombreMiembroA, B: P.familia.nombreMiembroB };
    const g = P.gastoFamiliar;
    const dp = E.calcularDineroPersonal(P);
    const pres = {};
    OPERATIVOS.forEach((k) => (pres[k] = { lineas: [] }));
    const porMover = { comun: 0, personalA: 0, personalB: 0 };
    (ref.pendientesDeMover || []).forEach((x) => (porMover[x.cuenta] = r2(porMover[x.cuenta] + x.importe)));
    // Ciclo anterior. Regla de Edu: el tope del ciclo es el del Anexo y SOLO baja si la cuenta acabó el ciclo anterior en números rojos
    // (el saldo de la foto del día 5 es negativo); entonces baja exactamente lo que quedó a deber. Si se gastó de más pero los ahorros
    // o su propio colchón la mantuvieron en positivo, el tope no se toca: lo que limita es el dinero de la cuenta.
    const anterior = {};
    if (foto) {
      OPERATIVOS.forEach((k) => {
        const saldo = r2(foto.operativos[k] || 0);
        anterior[k] = { saldo, rojo: saldo < 0 ? r2(-saldo) : 0 };
      });
    }
    // el tope de cada cuenta: la Común, el gasto familiar del Anexo; cada persona, su dinero personal del Anexo
    const topeBase = { comun: g.total, personalA: dp.A, personalB: dp.B };
    const nomTope = { comun: "Gasto familiar de vuestras reglas", personalA: "Dinero personal de vuestras reglas", personalB: "Dinero personal de vuestras reglas" };
    OPERATIVOS.forEach((k) => {
      const an = anterior[k];
      const red = an ? r2(Math.min(topeBase[k], an.rojo)) : 0;
      if (an) an.reduccion = red >= 0.5 ? red : 0;
      pres[k].lineas.push({ t: nomTope[k], v: r2(topeBase[k]), nota: "" });
      if (an && an.reduccion) pres[k].lineas.push({ t: "Menos lo que la cuenta acabó debiendo", v: -an.reduccion, nota: "Acabó el ciclo anterior en números rojos" });
    });
    OPERATIVOS.forEach((k) => {
      const p = pres[k];
      p.total = r2(Math.max(0, p.lineas.reduce((a, l) => a + l.v, 0)));
      p.tope = p.total;
      p.ventana = r2(p.total * frac);
      p.margen = r2(Math.max(MARGEN_CONTROL.min, (p.ventana * MARGEN_CONTROL.pct) / 100));
      p.saldoFoto = r2(ref.operativos[k] || 0);
      p.excedente = r2(excK[k] || 0);
      p.porMover = porMover[k];
      p.inicio = r2(p.saldoFoto - p.excedente - p.porMover);
      // lo que el plan marca por día (solo gasto: los recibos van aparte)
      p.ritmo = r2(p.ventana / out.diasVentana);
      p.topeBase = r2(topeBase[k]);
      p.anterior = anterior[k] || null;
    });
    out.presupuesto = pres;
    out.frac = frac;
    // recibos del ciclo (después del punto de partida y antes del día 5 siguiente)
    const rec = [];
    [M, addMonths(M, 1)].forEach((ym) => recibosMes(d, ym).forEach((x) => {
      const f = `${ym}-${pad(x.dia)}`;
      if (f > ref.fecha && f < out.fin) rec.push({ id: x.id, concepto: x.concepto, cuenta: x.cuenta, importe: x.importe, aproximado: x.importeTipo === "aproximado", fecha: f });
    }));
    out.recibos = rec.sort((a, b) => a.fecha.localeCompare(b.fecha));
    out.nominaSig = nominaEsperada(d, out.fin);
    out.nombres = N;
    return out;
  }
  /** Movimientos que no son gasto entre el punto de partida y `fecha`: ingresos extra, transferencias y gastos extraordinarios */
  function movimientosCiclo(d, B, fecha) {
    const ent = { comun: 0, personalA: 0, personalB: 0 }, extra = { comun: 0, personalA: 0, personalB: 0 };
    const det = { comun: [], personalA: [], personalB: [] };
    const P = paramsCiclo(d, B.mes);
    const add = (k, v, t) => { if (!OPERATIVOS.includes(k) || Math.abs(v) < 0.005) return; ent[k] = r2(ent[k] + v); det[k].push({ t, v: r2(v) }); };
    listaIngresos(d).filter((i) => i.tipo === "real" && i.fecha > B.inicio && i.fecha <= fecha).forEach((i) => {
      const pt = partesIngreso(i, null);
      Object.keys(pt.aCuentas).forEach((c) => add(c, pt.aCuentas[c], `Ingreso extra: ${i.concepto}`));
      const resto = r2(i.importe - Object.keys(pt.aCuentas).reduce((a, c) => a + pt.aCuentas[c], 0));
      // lo que va a los fondos y aún no se ha movido sigue en la cuenta
      if (resto > 0 && !i.movido) add(i.cuenta, resto, `Ingreso extra sin mover aún: ${i.concepto}`);
    });
    transferenciasEntre(d, B.inicio, fecha).forEach((t) => {
      add(t.origen, -t.importe, `Transferencia a ${nombreCuentaT(t.destino, P, d)}`);
      add(t.destino, t.importe, `Transferencia de ${nombreCuentaT(t.origen, P, d)}`);
    });
    d.imprevistos.filter((i) => i.tipo === "real" && i.fecha > B.inicio && i.fecha <= fecha).forEach((i) => i.origen.forEach((o) => { if (o.cuenta === "comun") extra.comun = r2(extra.comun + o.importe); }));
    return { ent, extra, det };
  }
  /** Cómo va una cuenta en `fecha`: con `saldo` (lo que hay) o, sin él, solo el mínimo que debería haber */
  function evaluarCuenta(d, B, k, fecha, saldo, ctrl) {
    const p = B.presupuesto[k];
    const noC = new Set((ctrl && ctrl.noCobrados) || []);
    const recC = B.recibos.filter((r) => r.cuenta === k && r.fecha <= fecha && !noC.has(r.id));
    // para el riesgo de descubierto: los recibos que pasan antes de que la cuenta reciba dinero otra vez
    // (la Común, el día de las órdenes; cada uno, con la nómina del día 31 o 1)
    const sig = addMonths(B.mes, 1);
    const limite = k === "comun" ? `${sig}-0${ordenesDesdeComun(d) ? 2 : 3}` : `${sig}-01`;
    const recP = B.recibos.filter((r) => r.cuenta === k && (r.fecha > fecha || noC.has(r.id)) && r.fecha <= limite && !(r.fecha > B.finMes && ctrl && ctrl.nomina && k !== "comun" && ctrl.nomina[k === "personalA" ? "A" : "B"]));
    // para «lo que queda libre este mes»: TODAS las domiciliaciones que faltan del ciclo (hasta el día 5 siguiente),
    // no solo hasta `limite`. Los ya cobrados (fecha <= medición y no desmarcados) no se restan: ya no están en el saldo
    const recPC = B.recibos.filter((r) => r.cuenta === k && (r.fecha > fecha || noC.has(r.id)) && !(r.fecha > B.finMes && ctrl && ctrl.nomina && k !== "comun" && ctrl.nomina[k === "personalA" ? "A" : "B"]));
    const cobradosTodos = r2(recC.reduce((a, r) => a + r.importe, 0));
    let pendientes = r2(recP.reduce((a, r) => a + r.importe, 0));
    let pendientesCiclo = r2(recPC.reduce((a, r) => a + r.importe, 0));
    const mv = movimientosCiclo(d, B, fecha);
    const m = k === "personalA" ? "A" : k === "personalB" ? "B" : null;
    const nomina = m && ctrl && ctrl.nomina && ctrl.nomina[m] ? r2(B.nominaSig[m]) : 0;
    const dias = Math.min(B.diasVentana, Math.max(0, diasEntre(B.inicio, fecha)));
    const previsto = r2(p.ventana * (dias / B.diasVentana));
    // Un recibo solo cuenta como cobrado si la cuenta ha bajado lo suficiente para cubrirlo. Si el banco todavía no lo
    // ha pasado, sigue pendiente: contarlo como cobrado dejaba un gastado negativo (regla 20 dic 2026).
    let cobrados = cobradosTodos;
    let recCob = recC;
    let recPend = recP;
    let recPendCiclo = recPC;
    let atrasados = [];
    if (saldo != null) {
      const caida = r2(p.inicio + mv.ent[k] + nomina - saldo);
      let acum = 0; const ef = [];
      recC.slice().sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach((r) => { if (acum + r.importe <= caida + 0.005) { acum = r2(acum + r.importe); ef.push(r); } });
      if (ef.length !== recC.length) {
        const fuera = recC.filter((r) => ef.indexOf(r) < 0);
        const imp = r2(fuera.reduce((a, r) => a + r.importe, 0));
        cobrados = acum;
        recCob = ef;
        recPend = recP.concat(fuera);
        recPendCiclo = recPC.concat(fuera);
        pendientes = r2(pendientes + imp);
        pendientesCiclo = r2(pendientesCiclo + imp);
        atrasados = fuera;
      }
    }
    const out = { cuenta: k, fecha, dias, diasRestan: Math.max(0, diasEntre(fecha, B.ultimo)), previsto, cobrados, cobradosTodos, pendientes, pendientesCiclo, recibosCobrados: recCob, recibosPendientes: recPend, recibosPendientesCiclo: recPendCiclo, recibosAtrasados: atrasados, entradas: mv.ent[k], movimientos: mv.det[k], extraordinarios: mv.extra[k], nomina };
    // lo mínimo que debería haber hoy en la cuenta para ir en plan
    out.minimo = r2(p.inicio - cobrados + mv.ent[k] + nomina - previsto);
    if (saldo == null) return out;
    const gastado = r2(Math.max(0, p.inicio - cobrados + mv.ent[k] + nomina - saldo));
    const dif = r2(previsto - gastado); // + vais por debajo del gasto previsto; − por encima
    out.saldo = r2(saldo);
    out.gastado = gastado;
    out.dif = dif;
    out.quedan = r2(p.ventana - gastado);
    // Lo que se puede gastar hasta el último día del ciclo (el 4). Es el MENOR de dos límites, así el tope nunca deja la cuenta en rojo:
    //  · lo que queda del tope (el tope de la cuenta menos lo gastado: solo gasto del día a día, ni recibos ni transferencias);
    //  · la caja: lo que hay, sin la nómina nueva y sin TODAS las domiciliaciones que faltan hasta el día 4.
    out.libreCiclo = r2(saldo - nomina - pendientesCiclo);
    out.quedaTope = r2(p.tope - gastado);
    out.quedaPlan = out.quedaTope;
    out.puedeGastar = r2(Math.max(0, Math.min(out.libreCiclo, out.quedaTope)));
    out.manda = out.libreCiclo <= out.quedaTope ? "caja" : "tope";
    out.porDia = out.diasRestan > 0 ? r2(out.puedeGastar / out.diasRestan) : null;
    out.ritmoPlan = p.ritmo;
    out.domiciliasDias = out.recibosPendientesCiclo.slice().sort((a, b) => a.fecha.localeCompare(b.fecha)).map((r) => diaDe(r.fecha));
    // el estado (punto del calendario) compara lo que se puede gastar al día con lo que marca el tope al día
    out.estado = out.libreCiclo < 0 || out.quedaTope < 0 ? "encima"
      : out.porDia == null ? (out.puedeGastar > 0 ? "plan" : "encima")
      : p.ritmo <= 0 ? (out.puedeGastar > 0 ? "debajo" : "encima")
      : out.porDia >= p.ritmo ? "debajo" : out.porDia >= 0.8 * p.ritmo ? "plan" : "encima";
    // pronóstico como en la factura de la luz: al ritmo de hoy, cómo acabaría el ciclo
    out.pronostico = dias >= 3 ? r2(p.ventana - (gastado / dias) * B.diasVentana) : null;
    // dinero de verdad en la cuenta (con lo que se arrastra) tras los recibos que faltan
    out.trasRecibos = r2(saldo - nomina - pendientes);
    out.descubierto = out.trasRecibos < 0;
    return out;
  }
  /**
   * Por qué una cuenta puede gastar lo que puede gastar: cuál de los dos límites manda.
   * «caja»: el dinero que hay tras las domiciliaciones; «tope»: el tope del ciclo;
   * «topeAgotado»: ya está gastado todo el tope; «noLlega»: ni las domiciliaciones caben;
   * «sinMedicion»: esa cuenta no se ha apuntado este ciclo.
   */
  function motivoCiclo(m) {
    if (!m || m.puedeGastar == null) return "sinMedicion";
    if (m.libreCiclo < 0) return "noLlega";
    if (m.manda === "tope") return m.quedaTope > 0 ? "tope" : "topeAgotado";
    return "caja";
  }
  /** Evalúa una medición «¿Cómo voy?» en su fecha */
  function evaluarControl(d, ctrl) {
    const B = baseCiclo(d, ctrl.fecha);
    if (B.sinDatos || B.cambio) return Object.assign({ control: ctrl }, B);
    const cuentas = {};
    OPERATIVOS.forEach((k) => { if (ctrl.cuentas[k] != null) cuentas[k] = evaluarCuenta(d, B, k, ctrl.fecha, ctrl.cuentas[k], ctrl); });
    return Object.assign({ control: ctrl, cuentas }, B);
  }
  /**
   * El ciclo de gasto de hoy: para cada cuenta del día a día, el presupuesto, lo mínimo que debería haber hoy
   * y, si hay una medición de este ciclo, cómo iba en su última medición.
   */
  function cicloGasto(d, hoy) {
    hoy = hoy || hoyRef();
    const B = baseCiclo(d, hoy);
    if (B.sinDatos || B.cambio) return B;
    const ctrls = (d.controles || []).filter((c) => c.fecha > B.inicio && c.fecha <= hoy && c.fecha <= B.finMes).sort((a, b) => (a.fecha + a.guardadoEn).localeCompare(b.fecha + b.guardadoEn));
    B.controles = ctrls;
    B.hoy = hoy;
    B.dias = Math.min(B.diasVentana, diasEntre(B.inicio, hoy));
    B.diasRestanHoy = Math.max(0, diasEntre(hoy, B.ultimo));
    B.cuentas = {};
    OPERATIVOS.forEach((k) => {
      const c = ctrls.filter((x) => x.cuentas[k] != null).slice(-1)[0];
      B.cuentas[k] = { hoy: evaluarCuenta(d, B, k, hoy, null, c && c.fecha === hoy ? c : null), med: c ? evaluarCuenta(d, B, k, c.fecha, c.cuentas[k], c) : null, serie: ctrls.filter((x) => x.cuentas[k] != null).map((x) => evaluarCuenta(d, B, k, x.fecha, x.cuentas[k], x)) };
    });
    const sum = (f) => r2(OPERATIVOS.reduce((a, k) => a + f(k), 0));
    B.total = { presupuesto: sum((k) => B.presupuesto[k].ventana), minimo: sum((k) => B.cuentas[k].hoy.minimo) };
    const conMed = OPERATIVOS.filter((k) => B.cuentas[k].med);
    if (conMed.length === 3) {
      B.total.gastado = sum((k) => B.cuentas[k].med.gastado);
      B.total.previsto = sum((k) => B.cuentas[k].med.previsto);
      B.total.quedan = r2(B.total.presupuesto - B.total.gastado);
      B.total.dif = r2(B.total.previsto - B.total.gastado);
      B.total.puedeGastar = sum((k) => B.cuentas[k].med.puedeGastar);
      B.total.pendientes = sum((k) => B.cuentas[k].med.pendientesCiclo);
      B.total.porDia = B.diasRestanHoy > 0 ? r2(B.total.puedeGastar / B.diasRestanHoy) : null;
    }
    return B;
  }
  function serieSobrante(d) {
    const est = d.estados.filter((e) => e.tipo !== "plan" && !e.proyectado);
    const out = [];
    for (let i = 1; i < est.length; i++) { const r = sobranteEntre(d, est[i - 1], est[i]); if (r) out.push(Object.assign({ mes: mesBaseDeFecha(est[i].fecha) }, r)); }
    return out;
  }

  function hitos(pr, saldos0, params0) {
    const objE0 = E.calcularObjetivoEmergencia(params0);
    const persOk = (s, p) => s.fondoPersonalMiembroA >= p.fondosPersonales.objetivoMiembroA && s.fondoPersonalMiembroB >= p.fondosPersonales.objetivoMiembroB;
    const h = { personales: null, emergencia: null };
    if (persOk(saldos0, params0)) h.personales = { k: 0, mes: null, ya: true };
    if (saldos0.fondoEmergencia >= objE0 && objE0 > 0) h.emergencia = { k: 0, mes: null, ya: true };
    for (const p of pr) {
      if (!h.personales && persOk(p.saldos, p.params)) h.personales = { k: p.k, mes: p.mes };
      if (!h.emergencia && p.saldos.fondoEmergencia >= p.objetivoEmergencia && p.objetivoEmergencia > 0) h.emergencia = { k: p.k, mes: p.mes };
    }
    return h;
  }

  /* ---------- plan frente a real ---------- */
  function planVsReal(d) {
    const est = d.estados.filter((e) => e.tipo !== "plan");
    if (!est.length) return { puntos: [], ultimo: null };
    const e0 = est[0];
    const b0 = mesBaseDeFecha(e0.fecha);
    const bU = mesBaseDeFecha(est[est.length - 1].fecha);
    const n = diffMonths(b0, bU);
    const s0 = Object.assign({}, e0.saldos, { fondoInversion: aportadoDe(e0) });
    // los ingresos extra que «son como nómina» también van en el plan: así no cuentan como ir por encima
    const evPlan = [];
    listaIngresos(d).filter((i) => i.tipo === "real" && i.destino !== "personal" && i.mejora === false && i.fecha > e0.fecha).forEach((i) => {
      const e = est.find((x) => x.fecha >= i.fecha);
      if (!e) return;
      const k = diffMonths(b0, mesBaseDeFecha(e.fecha));
      const pt = partesIngreso(i, null);
      if (k >= 1 && k <= n) evPlan.push(Object.assign({ mes: k, importe: i.importe, destino: "fase", concepto: i.concepto, ingresoId: i.id }, pt.automatico ? {} : { aFondos: pt.aFondos, importe: pt.enFondos }));
    });
    // pagar una meta no es salirse del plan: sus pagos también van en el plan
    const evMetas = [];
    const esMeta = (i) => !!i.metaId && d.metas.some((m) => m.id === i.metaId);
    d.imprevistos.filter((i) => i.tipo === "real" && esMeta(i) && i.fecha > e0.fecha).forEach((i) => {
      const e = est.find((x) => x.fecha >= i.fecha);
      if (!e) return;
      const k = diffMonths(b0, mesBaseDeFecha(e.fecha));
      if (k >= 1 && k <= n) i.origen.forEach((o) => { if (ES_FONDO[o.cuenta]) evMetas.push({ mes: k, fondo: o.cuenta, importe: o.importe, descripcion: i.descripcion }); });
    });
    const plan = n > 0 ? proyectarMeses(d, s0, b0, n, evMetas, evPlan) : [];
    const porMes = new Map();
    est.forEach((e) => porMes.set(mesBaseDeFecha(e.fecha), e));
    const puntos = [];
    let prev = null;
    porMes.forEach((e, mes) => {
      const k = diffMonths(b0, mes);
      const planS = k === 0 ? s0 : plan[k - 1].saldos;
      const reales = d.imprevistos.filter((i) => i.tipo === "real" && !esMeta(i) && i.fecha > (prev ? prev.fecha : e0.fecha) && i.fecha <= e.fecha && k > 0);
      const acum = d.imprevistos.filter((i) => i.tipo === "real" && !esMeta(i) && i.fecha > e0.fecha && i.fecha <= e.fecha);
      const plnT = totalFondos(planS), realT = totalSinMercado(e);
      puntos.push({ mes, fecha: e.fecha, plan: plnT, real: realT, valor: totalFondos(e.saldos), mercado: r2(e.saldos.fondoInversion - aportadoDe(e)), dif: r2(realT - plnT), planGrupos: porGrupo(planS), realGrupos: porGrupo(e.saldos), imprevistosMes: reales, imprevistosAcum: acum, sumaAcum: r2(acum.reduce((a, i) => a + i.importe, 0)) });
      prev = e;
    });
    const ultimo = puntos.length > 1 ? puntos[puntos.length - 1] : null;
    let cascada = null;
    if (ultimo) {
      const eU = porMes.get(ultimo.mes);
      const gastos = r2(d.imprevistos.filter((i) => i.tipo === "real" && !esMeta(i) && i.fecha > e0.fecha && i.fecha <= eU.fecha).reduce((a, i) => a + i.origen.filter((o) => ES_FONDO[o.cuenta]).reduce((b, o) => b + o.importe, 0), 0));
      const ingTodos = listaIngresos(d).filter((i) => i.tipo === "real" && i.destino !== "personal" && i.fecha > e0.fecha && i.fecha <= eU.fecha);
      const aF = (i) => (partesIngreso(i, "fondoEmergencia").enFondos);
      const ingresos = r2(ingTodos.filter((i) => i.mejora !== false).reduce((a, i) => a + aF(i), 0));
      const ingresosPlan = r2(ingTodos.filter((i) => i.mejora === false).reduce((a, i) => a + aF(i), 0));
      const pendiente = r2((eU.pendientesDeMover || []).reduce((a, x) => a + x.importe, 0));
      let barrido = 0;
      const lista = Array.from(porMes.values());
      for (let i = 1; i < lista.length; i++) barrido += excedentesDe(d, lista[i - 1]).total;
      barrido = r2(barrido);
      // pagas extra que se quedaron en Santander (más allá de lo que el Anexo deja para cada uno)
      let pagasSantander = 0;
      lista.forEach((e) => (e.pagas || []).forEach((x) => {
        const cuenta = x.miembro === "A" ? "personalA" : "personalB";
        const pt = partesIngreso({ reparto: x.reparto, cuenta, importe: x.importe }, null);
        const enCuentas = Object.keys(pt.aCuentas).reduce((a, c) => a + pt.aCuentas[c], 0);
        pagasSantander += enCuentas - (x.personalPlan || 0);
      }));
      pagasSantander = r2(pagasSantander);
      // transferencias: ahorro extra (del día a día a un fondo) y lo sacado de los ahorros (de un fondo al día a día o a los niños)
      let ahorroExtra = 0, desvios = 0;
      const listaDesvios = [];
      transferenciasEntre(d, e0.fecha, eU.fecha).forEach((t) => {
        if (esOper(t.origen) && esFondo(t.destino)) ahorroExtra += t.importe;
        if (esFondo(t.origen) && !esFondo(t.destino)) { desvios += t.importe; listaDesvios.push(t); }
      });
      ahorroExtra = r2(ahorroExtra); desvios = r2(desvios);
      const explicado = r2(ultimo.plan - gastos + ingresos - pendiente + barrido - pagasSantander + ahorroExtra - desvios);
      cascada = { plan: ultimo.plan, gastos, ingresos, ingresosPlan, pagasSantander, pendiente, barrido, ahorroExtra, desvios, listaDesvios, otros: r2(ultimo.real - explicado), real: ultimo.real, mercado: ultimo.mercado, valor: ultimo.valor, desde: e0.fecha };
    }
    return { puntos, ultimo, cascada };
  }

  /* ---------- avisos ---------- */
  const NOMBRE_FONDO = { fondoPersonalMiembroA: "Colchón A", fondoPersonalMiembroB: "Colchón B", fondoEmergencia: "Emergencia", fondoObjetivos: "Objetivos", fondoInversion: "Inversión" };
  function nombresFondo(params) {
    return Object.assign({}, NOMBRE_FONDO, { fondoPersonalMiembroA: "Colchón de " + params.familia.nombreMiembroA, fondoPersonalMiembroB: "Colchón de " + params.familia.nombreMiembroB });
  }
  function nombreCuenta(c, params) {
    const A = params.familia.nombreMiembroA, B = params.familia.nombreMiembroB;
    return { personalA: "Colchón de " + A, personalB: "Colchón de " + B, comun: "Cuenta común", emergencia: "Emergencia", objetivos: "Objetivos", inversion: "Inversión" }[c] || c;
  }
  /** Nombre de cualquier cuenta de una transferencia: día a día, fondo o cuenta de un niño */
  function nombreCuentaT(c, params, d) {
    if (esOper(c)) return nombreOperativa(c, params);
    if (esFondo(c)) return { fondoPersonalMiembroA: `${BN.c} Personal de ` + params.familia.nombreMiembroA, fondoPersonalMiembroB: `${BN.c} Personal de ` + params.familia.nombreMiembroB, fondoEmergencia: `Emergencia (${BN.c} Común)`, fondoObjetivos: `Objetivos (${BN.m})`, fondoInversion: `Inversión (${BN.m})` }[c];
    if (esNino(c)) { const n = ((d && d.ninos) || []).find((x) => "nino:" + x.id === c); return n ? "Cuenta de " + n.nombre : "Cuenta de un niño"; }
    return c;
  }
  function nombreOperativa(c, params) {
    return { comun: `${BN.d} Común`, personalA: `${BN.d} ` + params.familia.nombreMiembroA, personalB: `${BN.d} ` + params.familia.nombreMiembroB }[c];
  }

  /**
   * Analiza todo: proyección, KPIs, hitos, órdenes, avisos y series para gráficas.
   */
  /* ---------- «¿Y si…?»: probar cambios en una copia de los datos ----------
   * cambios (todo opcional): { desde: AAAA-MM, sueldoA, sueldoB, gastoCasa,
   *   ingreso: { importe, mes, concepto }, gasto: { importe, mes, hucha: objetivos|emergencia|inversion, concepto },
   *   meta: { importe, fecha: AAAA-MM, nombre, usaInversion } }
   * Los sueldos y el gasto de casa cambian desde «desde» (también en las versiones del Anexo posteriores).
   * No toca d: devuelve el resumen de antes y de después.
   */
  function aplicarSimulacion(d, cambios, hoy) {
    const c = cambios || {};
    const dS = clone(d);
    const mesHoy = ymDe(hoy);
    const ini = inicioProyeccion(d);
    const base = ini ? ini.base : mesHoy;
    const desde = /^\d{4}-\d{2}$/.test(c.desde || "") ? c.desde : addMonths(mesHoy, 1);
    const cambiaAnexo = ["sueldoA", "sueldoB", "gastoCasa"].some((k) => c[k] != null && c[k] !== "");
    if (cambiaAnexo && dS.anexo.length) {
      const fija = (P) => {
        if (c.sueldoA != null && c.sueldoA !== "") P.ingresos.miembroA = r2(Math.max(0, num(c.sueldoA)));
        if (c.sueldoB != null && c.sueldoB !== "") P.ingresos.miembroB = r2(Math.max(0, num(c.sueldoB)));
        if (c.gastoCasa != null && c.gastoCasa !== "") P.gastoFamiliar.total = r2(Math.max(0, num(c.gastoCasa)));
      };
      const fecha = desde + "-01";
      dS.anexo.forEach((a) => { if (a.vigenteDesde >= fecha) fija(a.params); });
      if (!dS.anexo.some((a) => a.vigenteDesde === fecha)) {
        const P = clone(paramsEnFecha(dS, desde + "-03"));
        fija(P);
        dS.anexo.push({ id: "anx_simulacion", vigenteDesde: fecha, motivo: "¿Y si…?", guardadoEn: nowISO(), params: P });
      }
      ordenar(dS);
    }
    const g = c.gasto;
    if (g && num(g.importe) > 0) {
      const mes = /^\d{4}-\d{2}$/.test(g.mes || "") ? g.mes : addMonths(mesHoy, 1);
      const hucha = ["objetivos", "emergencia", "inversion"].includes(g.hucha) ? g.hucha : "objetivos";
      dS.imprevistos.push(normImprevisto({ id: "imp_simulacion", tipo: "simulado", descripcion: g.concepto || "Gasto grande", importe: num(g.importe), origen: [{ cuenta: hucha, importe: num(g.importe) }], mesReferencia: base, mes: Math.max(1, diffMonths(base, mes)) }));
    }
    const i = c.ingreso;
    if (i && num(i.importe) > 0) {
      const mes = /^\d{4}-\d{2}$/.test(i.mes || "") ? i.mes : addMonths(mesHoy, 1);
      dS.ingresosExtra.push(normIngreso({ id: "ing_simulacion", tipo: "previsto", concepto: i.concepto || "Ingreso extra", importe: num(i.importe), destino: "fase", cuenta: "comun", mesReferencia: base, mes: Math.max(1, diffMonths(base, mes)) }));
    }
    const m = c.meta;
    if (m && num(m.importe) > 0 && /^\d{4}-\d{2}$/.test(m.fecha || "")) {
      dS.metas.push({ id: "meta_simulacion", nombre: m.nombre || "Meta nueva", importe: r2(num(m.importe)), fecha: m.fecha, recurrente: false, usaInversion: !!m.usaInversion, orden: 999, guardadoEn: nowISO() });
    }
    return dS;
  }
  function resumenSimulacion(d, A, desde) {
    if (!A || A.vacio) return null;
    const P = paramsEnFecha(d, (desde || ymDe(A.hoy)) + "-03");
    const dpD = E.calcularDineroPersonal(P);
    const capDesde = r2(P.ingresos.miembroA + P.ingresos.miembroB - P.gastoFamiliar.total - dpD.total);
    const tot = (p) => (p ? r2(totalFondos(p.saldos)) : null);
    const en = (n) => tot(A.proy[Math.min(n, A.proy.length) - 1]);
    const metas = [];
    (A.metas ? A.metas.porMeta : []).forEach((x) => {
      const it = x.proxima;
      if (!it) return;
      metas.push({ id: x.meta.id, nombre: x.meta.nombre, mes: it.mes, importe: x.meta.importe, llega: it.llega, falta: it.falta, fechaRealista: it.fechaRealista || null, nueva: x.meta.id === "meta_simulacion" });
    });
    const h = A.hitos || {};
    return {
      capacidad: capDesde, dineroPersonal: r2(dpD.total), ingresos: r2(P.ingresos.miembroA + P.ingresos.miembroB), gastoCasa: r2(P.gastoFamiliar.total), nivelVida: r2(A.nivelVida), objetivoEmergencia: r2(A.objetivoEmergencia),
      emergencia: h.emergencia ? (h.emergencia.ya ? "ya" : h.emergencia.mes) : null,
      personales: h.personales ? (h.personales.ya ? "ya" : h.personales.mes) : null,
      patrimonio12: en(12), patrimonio36: en(36), patrimonioFin: tot(A.proy[A.proy.length - 1]), mesFin: A.proy.length ? A.proy[A.proy.length - 1].mes : null,
      metas, aTiempo: A.metas ? A.metas.aTiempo : 0, conFecha: A.metas ? A.metas.conFecha : 0,
    };
  }
  function simular(d, hoy, cambios) {
    hoy = hoy || hoyISO();
    const guarda = { hoyCtx, protCtx, protCtxPaga };
    try {
      const c = cambios || {};
      const desde = /^\d{4}-\d{2}$/.test(c.desde || "") ? c.desde : addMonths(ymDe(hoy), 1);
      const antes = resumenSimulacion(d, analizar(d, hoy), desde);
      const dS = aplicarSimulacion(d, c, hoy);
      const despues = resumenSimulacion(dS, analizar(dS, hoy), desde);
      return { antes, despues, desde };
    } finally { hoyCtx = guarda.hoyCtx; protCtx = guarda.protCtx; protCtxPaga = guarda.protCtxPaga; fijarBancos(d); }
  }
  function analizar(d, hoy) {
    hoy = hoy || hoyISO();
    hoyCtx = hoy;
    fijarBancos(d);
    const A = { hoy, vacio: false };
    const ini = inicioProyeccion(d);
    const paramsHoy = paramsEnFecha(d, hoy);
    A.params = paramsHoy;
    A.nombres = { A: paramsHoy.familia.nombreMiembroA, B: paramsHoy.familia.nombreMiembroB, C: `${BN.d} Común` };
    A.bancos = Object.assign({}, bancosCtx);
    A.sinAnexo = d.anexo.length === 0;
    A.horizonte = d.ajustes.mesesAProyectar || 36;
    if (!ini) { A.vacio = true; A.avisos = avisosVacio(d); return A; }
    A.ini = ini;
    A.base = ini.base;
    const pc = proyeccionCompleta(d, ini, A.horizonte, ymDe(hoy));
    const evs = pc.evSim;
    A.metas = pc.metas;
    A.proteccion = pc.metas.proteccion || {};
    protCtx = pc.prot ? pc.prot.porMes : {};
    protCtxPaga = pc.prot ? pc.prot.porMesPaga : {};
    A.proyLarga = pc.largo;
    A.evIngresos = pc.evIng;
    A.gastosEsteMes = d.imprevistos.filter((i) => i.tipo === "simulado" && mesObjetivo(i, ini.base) === ymDe(hoy));
    A.gastosProximoMes = d.imprevistos.filter((i) => i.tipo === "simulado" && mesObjetivo(i, ini.base) === addMonths(ymDe(hoy), 1));
    A.eventos = evs;
    A.proy = pc.proy;
    A.proySin = pc.proySin;
    const mesH = ymDe(hoy), mesS = addMonths(mesH, 1);
    const ingPrev = listaIngresos(d).filter((i) => i.tipo === "previsto" && !(i.periodico && i.cadaMeses === 1));
    const pagasMes = (ym) => pagasDelCiclo(paramsCiclo(d, ym), ym, A.fase || E.FASES.FASE1);
    A.pagasEsteMes = pagasMes(mesH);
    A.pagasProximoMes = pagasMes(mesS);
    A.ingresosEsteMes = ingPrev.filter((i) => mesIngreso(i, ini.base) === mesH);
    A.ingresosProximoMes = ingPrev.filter((i) => mesIngreso(i, ini.base) === mesS);
    const instMes = (mes) => d.metas.reduce((acc, m) => acc.concat(instanciasMeta(m, mes, mes)), []).filter((it) => !instanciaPagada(d, it.meta.id, it.clave)).map((it) => pc.metas.instancias.find((x) => x.meta.id === it.meta.id && x.clave === it.clave) || it);
    A.metasEsteMes = instMes(mesH);
    A.metasProximoMes = instMes(mesS);
    // inversión: valor frente a aportado
    const ultE = ini.ultimo;
    A.inversion = { valor: ultE.saldos.fondoInversion, aportado: aportadoDe(ultE), conocido: ultE.inversionAportado != null };
    A.inversion.resultado = r2(A.inversion.valor - A.inversion.aportado);
    A.inversion.pct = A.inversion.aportado > 0 ? A.inversion.resultado / A.inversion.aportado : 0;
    A.inversion.fiscal = fiscalHoy(d, A.inversion);
    A.impuestosBolsa = impuestosBolsa(d, hoy);
    A.evImpuestos = pc.evImp || [];
    A.intereses = interesesDe(d);
    A.interesesMes = A.proy[0] ? A.proy[0].interesesTotal : 0;
    // ahorro real del día a día
    A.sobrantes = serieSobrante(d);
    A.sobrante = A.sobrantes.length ? A.sobrantes[A.sobrantes.length - 1] : null;
    const ult3 = A.sobrantes.slice(-3);
    A.sobranteMedia = ult3.length ? r2(ult3.reduce((a, x) => a + x.total, 0) / ult3.length) : null;
    const paramsBase = paramsCiclo(d, addMonths(ini.base, 1));
    A.fase = E.determinarFase(ini.saldos, paramsHoy);
    A.objetivoEmergencia = E.calcularObjetivoEmergencia(paramsHoy);
    const dp = E.calcularDineroPersonal(paramsHoy);
    const nivelVida = paramsHoy.gastoFamiliar.total + dp.total;
    A.dineroPersonal = dp;
    A.nivelVida = nivelVida;
    A.cobertura = nivelVida > 0 ? ini.saldos.fondoEmergencia / nivelVida : 0;
    A.coberturaObjetivo = paramsHoy.fondoEmergencia.mesesCobertura;
    const ing = paramsHoy.ingresos.miembroA + paramsHoy.ingresos.miembroB;
    A.capacidad = ing - paramsHoy.gastoFamiliar.total - dp.total;
    A.ingresos = ing;
    A.primerMes = A.proy[0] ? A.proy[0].aportaciones : null;
    A.patrimonio = totalFondos(ini.saldos);
    A.patrimonioMedido = totalFondos(ini.ultimo.saldos);
    A.operativasTotal = r2(OPERATIVOS.reduce((a, k) => a + ini.ultimo.operativos[k], 0));
    const est = d.estados.filter((e) => e.tipo !== "plan");
    A.previo = est.length > 1 ? est[est.length - 2] : null;
    A.deltaPrevio = A.previo ? r2(A.patrimonioMedido - totalFondos(A.previo.saldos)) : null;
    A.hitos = hitos(A.proy, ini.saldos, paramsHoy);
    A.hitosSin = hitos(A.proySin, ini.saldos, paramsHoy);
    const he = A.hitos.emergencia, hs = A.hitosSin.emergencia;
    A.retrasoEmergencia = he && hs && !he.ya ? he.k - hs.k : he == null && hs ? null : 0;
    A.retrasoSinAlcanzar = !he && !!hs;
    // fase y progreso
    const fp = paramsHoy.fondosPersonales;
    const persTot = ini.saldos.fondoPersonalMiembroA + ini.saldos.fondoPersonalMiembroB;
    const persObj = fp.objetivoMiembroA + fp.objetivoMiembroB;
    const F = E.FASES;
    if (A.fase === F.FASE1) A.faseInfo = { n: 1, nombre: "Llenar los colchones", progreso: persObj ? Math.min(1, persTot / persObj) : 1, actual: persTot, meta: persObj };
    else if (A.fase === F.FASE2) A.faseInfo = { n: 2, nombre: "Hucha de emergencia", progreso: A.objetivoEmergencia ? Math.min(1, ini.saldos.fondoEmergencia / A.objetivoEmergencia) : 1, actual: ini.saldos.fondoEmergencia, meta: A.objetivoEmergencia };
    else if (A.fase === F.REPOSICION_FASE3) A.faseInfo = { n: 3, nombre: "Reponer los colchones", progreso: persObj ? Math.min(1, persTot / persObj) : 1, actual: persTot, meta: persObj };
    else A.faseInfo = { n: 3, nombre: "Objetivos e inversión", progreso: 1, actual: null, meta: null };
    // próximo hito
    const cand = [];
    if (A.hitos.personales && !A.hitos.personales.ya) cand.push({ k: A.hitos.personales.k, mes: A.hitos.personales.mes, nombre: "Colchones llenos" });
    if (A.hitos.emergencia && !A.hitos.emergencia.ya) cand.push({ k: A.hitos.emergencia.k, mes: A.hitos.emergencia.mes, nombre: "Hucha de emergencia llena" });
    const cambioFase = A.proy.find((p) => p.fase !== A.fase);
    cand.sort((a, b) => a.k - b.k);
    A.proximoHito = cand[0] || null;
    A.cambioFase = cambioFase ? { k: cambioFase.k, mes: cambioFase.mes, fase: cambioFase.fase } : null;
    // plan vs real
    A.plan = planVsReal(d);
    // órdenes del próximo día 3
    const C = cicloProximo(hoy);
    let k = diffMonths(ini.base, C);
    A.ordenesProyectadas = k > 1;
    if (k < 1) k = 1;
    A.cicloOrdenes = addMonths(ini.base, k);
    const snap = A.proy[k - 1] || null;
    const sAntes = snap ? snap.antes : ini.saldos;
    const pOrd = snap ? snap.params : paramsBase;
    A.ordenes = desviarOrdenes(ordenesDe(pOrd, sAntes), protCtx[A.cicloOrdenes] || 0);
    A.ordenes.metasProtegidas = Object.values(A.proteccion).filter((x) => x.activa && x.redirigeOrd[A.cicloOrdenes]).map((x) => ({ nombre: x.nombre, importe: x.redirigeOrd[A.cicloOrdenes], hasta: x.mes }));
    Object.values(A.proteccion).forEach((x) => { x.empezada = !!x.inicio && x.inicio <= A.cicloOrdenes; const k0 = Object.keys(x.redirigeOrd).sort()[0]; x.primerMes = k0 ? x.redirigeOrd[k0] : 0; });
    A.comparacion = compararOrdenes(d, A.ordenes.mapa, pOrd);
    A.cambiosFuturos = cambiosFuturos(A.proy, k, ordenesDesdeComun(d));
    A.ordenesComun = ordenesDesdeComun(d);
    A.ordenes.reparto = repartoInterno(A.ordenes.mapa);
    A.ordenes.mapaVista = A.comparacion.mapa;
    // excedentes de la última medición
    A.excedentes = excedentesDe(d, ini.ultimo);
    A.pagasAnuales = pagasAnuales(paramsHoy);
    A.pagasCiclo = desviarPagas(snap ? snap.pagas : [], protCtxPaga[A.cicloOrdenes] || 0);
    A.recibosCiclo = recibosMes(d, A.cicloOrdenes);
    A.equivalenteRecibos = equivalenteMensual(d);
    A.esperadoUltimo = esperadoEn(d, ini.ultimo.fecha, ini.ultimo.id, { noMovidos: (ini.ultimo.pendientesDeMover || []).map((x) => x.ref), nominas: ini.ultimo.nominas, repartoPagas: repartoDeEstado(ini.ultimo) });
    // dinero extra que todavía hay que pasar a los fondos
    A.porMover = (ini.ultimo.pendientesDeMover || []).filter((x) => !x.movidoEl).map((x) => ({ ref: x.ref, concepto: x.concepto, cuenta: x.cuenta, importe: x.importe, aFondos: x.aFondos, desdeMedicion: true, estadoId: ini.ultimo.id }))
      .concat((ini.ingresosPost || []).filter((i) => !i.movido).map((i) => ({ ref: `ing:${i.id}`, ingresoId: i.id, concepto: i.concepto, cuenta: i.cuenta, importe: i.partes.enFondos, aFondos: i.partes.aFondos })));
    A.porMoverTotal = r2(A.porMover.reduce((a, x) => a + x.importe, 0));
    A.ninos = resumenNinos(d, hoy);
    A.ahorro = serieAhorro(d, A);
    const ahReal = A.ahorro.filter((m) => !m.proy);
    A.ahorro12 = sumaAhorro(ahReal.slice(-12));
    const anioHoy = hoy.slice(0, 4);
    A.ahorroAnio = sumaAhorro(ahReal.filter((m) => m.mes.slice(0, 4) === anioHoy));
    A.ahorroAnio.anio = anioHoy;
    A.gastoCiclo = cicloGasto(d, hoy);
    A.avisos = construirAvisos(d, A);
    return A;
  }

  function compararOrdenes(d, mapa, params) {
    params = params || (d.anexo.length ? d.anexo[d.anexo.length - 1].params : PARAMS_VACIOS);
    const dc = ordenesDesdeComun(d);
    if (dc) mapa = mapaComun(mapa);
    const conf = {};
    // solo cuentan las órdenes guardadas en el modo actual (las de la Común llevan miembro C)
    const validas = d.ordenesPermanentes.filter((o) => destinosDe(o.miembro, dc).some((x) => x.key === o.destino) && (!dc || d.ordenesPermanentes.some((y) => y.miembro === "C")));
    validas.forEach((o) => (conf[claveOrden(o.miembro, o.destino)] = o.importe));
    const hayConf = validas.length > 0;
    const filas = [];
    MIEMBROS_ORDEN(dc).forEach((m) => destinosDe(m, dc).forEach((dst) => {
      const key = claveOrden(m, dst.key);
      const toca = mapa[key] || 0;
      const c = conf[key] || 0;
      if (!toca && !c) return;
      filas.push({ miembro: m, destino: dst.key, nombre: nombreDestino(dst.key, m, params), corto: dst.corto, toca, configurada: hayConf ? c : null, cambia: hayConf && Math.round(c) !== Math.round(toca) });
    }));
    // la orden única a Trade Republic de antes (hasta el 28 nov 2026): ahora son dos, hay que quitarla
    if (dc) d.ordenesPermanentes.filter((o) => o.miembro === "C" && o.destino === "tradeRepublic" && o.importe > 0.004).forEach((o) => {
      filas.push({ miembro: "C", destino: "tradeRepublic", nombre: `${BN.m} (la orden única de antes)`, corto: "Quitarla: ahora son dos, Objetivos e Inversión", toca: 0, configurada: o.importe, cambia: true, quitar: true });
    });
    return { filas, hayConf, cambios: filas.filter((f) => f.cambia), desdeComun: dc, mapa };
  }

  function cambiosFuturos(proy, desdeK, dc) {
    const out = [];
    let prev = null;
    for (let i = desdeK - 1; i < proy.length && out.length < 4; i++) {
      const p = proy[i];
      const o0 = desviarOrdenes(ordenesDe(p.params, p.antes), protCtx[p.mes] || 0).mapa;
      const o = dc ? mapaComun(o0) : o0;
      if (prev) {
        const keys = new Set([...Object.keys(prev), ...Object.keys(o)]);
        const cambios = [];
        keys.forEach((key) => { if (Math.round(prev[key] || 0) !== Math.round(o[key] || 0)) cambios.push({ key, miembro: key[0], destino: key.slice(2), antes: prev[key] || 0, despues: o[key] || 0 }); });
        if (cambios.length) out.push({ mes: p.mes, k: p.k, fase: p.fase, cambios });
      }
      prev = o;
    }
    return out;
  }

  function avisosVacio(d) {
    const out = [];
    if (!d.anexo.length) out.push({ nivel: "accion", titulo: "Apunta vuestras reglas", texto: "Ingresos, gasto familiar y objetivos. Sin esto la app no puede calcular.", ruta: "configuracion" });
    out.push({ nivel: "accion", titulo: "Haced la primera foto de saldos", texto: "Apunta el saldo de cada hucha y cuenta para empezar.", ruta: "registrar" });
    return out;
  }

  function construirAvisos(d, A) {
    const out = [];
    const P = A.params;
    const nom = nombresFondo(P);
    const nm = (m) => (m === "A" ? A.nombres.A : m === "B" ? A.nombres.B : "Común");
    const diaOrd = ordenesDesdeComun(d) ? 2 : 3;
    const dName = (k, m) => nombreDestino(k, m, P);
    const hoy = A.hoy;
    // 1. falta registro
    const mesHoy = ymDe(hoy);
    if (diaDe(hoy) >= 5 && A.base < mesHoy) out.push({ nivel: "accion", titulo: "Toca la foto de saldos", texto: `La última foto de saldos es del ${fechaLarga(A.ini.ultimo.fecha)}.`, ruta: "registrar" });
    // 2. órdenes que cambiar
    if (A.comparacion.hayConf) {
      if (A.comparacion.cambios.length) out.push({
        nivel: "accion", clave: "ordenes",
        titulo: `Cambia ${A.comparacion.cambios.length} ${A.comparacion.cambios.length > 1 ? "transferencias" : "transferencia"} antes del día ${diaOrd}`,
        texto: `Para el ciclo de ${mesLargo(A.cicloOrdenes)}.`,
        lineas: A.comparacion.cambios.map((c) => ({ t: `${nm(c.miembro)} → ${c.nombre}`, v: `${eur(c.configurada)} → ${eur(c.toca)}`, d: r2(c.toca - c.configurada) })),
        ruta: "este-mes",
      });
    } else out.push({ nivel: "info", titulo: "Apunta tus transferencias automáticas", texto: `Así la app te avisará de cuáles cambiar antes del día ${diaOrd}.`, ruta: "configuracion" });
    // 3. cambios futuros
    if (A.cambiosFuturos.length) {
      const c = A.cambiosFuturos[0];
      out.push({
        nivel: "info", clave: "futuros",
        titulo: `En ${mesLargo(c.mes)} ${c.cambios.length > 1 ? "cambian " + c.cambios.length + " transferencias" : "cambia 1 orden"}`,
        texto: c.fase !== A.fase ? `Empieza la ${nombreFase(c.fase).toLowerCase()}.` : "Lo marca la previsión.",
        lineas: c.cambios.map((x) => ({ t: `${nm(x.miembro)} → ${dName(x.destino, x.miembro)}`, v: `${eur(x.antes)} → ${eur(x.despues)}`, d: r2(x.despues - x.antes) })),
      });
    }
    // 4. saldos distintos de lo previsto
    const esp = A.esperadoUltimo;
    if (esp) {
      const ult = A.ini.ultimo;
      const lineas = [];
      if (ult.inversionAportado != null) {
        const difA = r2(ult.inversionAportado - esp.aportado);
        if (Math.abs(difA) >= Math.max(5, Math.abs(esp.aportado) * 0.01)) lineas.push({ t: "Inversión (aportado)", v: `${eur(difA, { signo: true })} (esperado ${eur(esp.aportado)})` });
      }
      FONDOS.filter((f) => f !== "fondoInversion").forEach((f) => {
        const dif = r2(ult.saldos[f] - esp.saldos[f]);
        if (Math.abs(dif) >= Math.max(5, Math.abs(esp.saldos[f]) * 0.01)) lineas.push({ t: nom[f], v: `${eur(dif, { signo: true })} (esperado ${eur(esp.saldos[f])})` });
      });
      if (lineas.length) out.push({
        nivel: "atencion", clave: "saldos",
        titulo: `${lineas.length} saldo${lineas.length > 1 ? "s" : ""} distinto${lineas.length > 1 ? "s" : ""} de lo previsto`,
        texto: esp.reales.length ? `Ya descuenta ${esp.reales.map((i) => `${i.descripcion} (${eur2(i.importe)})`).join(", ")}.` : `Comparado con la foto de saldos del ${fechaCorta(esp.prev.fecha)}.`,
        lineas,
      });
    }
    // 5. excedentes y descubiertos
    const ex = A.excedentes;
    ex.filas.forEach((f) => {
      if (f.descubierto > 0) out.push({ nivel: "accion", titulo: `Faltan ${eur(f.descubierto)} en ${nombreOperativa(f.clave, P)}`, texto: `Quedan ${eur(f.pendiente)} en recibos este mes y el saldo era ${eur(f.saldoReal)}. Cúbrelo antes del próximo recibo.` });
    });
    const porMover = A.porMover || [];
    if (porMover.length) out.push({
      nivel: "accion", clave: "porMover",
      titulo: `Mueve ${eur2(porMover.reduce((a, x) => a + x.importe, 0))} de dinero extra a las huchas`,
      texto: `Destino según la etapa: ${ex.destino.nombre}. No cuenta como ahorro del mes. Cuando lo hagáis, confirmadlo.`,
      lineas: porMover.map((x) => ({ t: `${x.concepto}: de ${nombreOperativa(x.cuenta, P)} a ${x.aFondos ? Object.keys(x.aFondos).map((f) => nom[f]).join(" y ") : ex.destino.nombre}`, v: eur2(x.importe), act: "mov-hecho", ref: x.ref, btn: "Ya está movido" })),
    });
    if (ex.total > 0) out.push({
      nivel: "accion", clave: "excedente",
      titulo: `Os sobraron ${eur(ex.total)} del día a día: muévelos el mes que viene`,
      texto: `Destino: ${ex.destino.nombre}. Ya descuenta los recibos pendientes y el dinero extra.`,
      lineas: ex.filas.filter((f) => f.excedente > 0).map((f) => ({ t: nombreOperativa(f.clave, P), v: `${eur(f.excedente)} sobre ${eur(f.limite)}` })),
      ruta: "este-mes",
    });
    // 5b. nómina real distinta del Anexo varios meses seguidos
    const conNom = d.estados.filter((e) => e.tipo !== "plan" && !e.proyectado).slice(-3);
    if (conNom.length === 3 && conNom.every((e) => e.nominas)) ["A", "B"].forEach((m) => {
      const difs = conNom.map((e) => (difNomina(d, e) || {})[m] || 0);
      const media = r2(difs.reduce((a, x) => a + x, 0) / 3);
      if (Math.abs(media) >= 10 && difs.every((x) => Math.sign(x) === Math.sign(media) && Math.abs(x) >= 3)) out.push({
        nivel: "info", clave: "nomina",
        titulo: `La nómina de ${nm(m)} lleva 3 meses unos ${eur(Math.abs(media))} ${media < 0 ? "por debajo" : "por encima"} de vuestras reglas`,
        texto: "Si va a seguir así (IRPF, complementos…), actualiza vuestras reglas para que el plan y las transferencias cuadren.",
        lineas: conNom.map((e) => ({ t: mesLargo(addMonths(mesBaseDeFecha(e.fecha), -1)), v: eur(difNomina(d, e)[m], { signo: true }) })),
        ruta: "configuracion",
      });
    });
    // 6. desviación frente al plan
    const pu = A.plan.ultimo;
    if (pu && Math.abs(pu.dif) >= 50) {
      const imp = pu.imprevistosAcum;
      out.push({
        nivel: pu.dif < 0 ? "atencion" : "ok",
        titulo: `Vais ${eur(Math.abs(pu.dif))} ${pu.dif < 0 ? "por debajo" : "por encima"} del plan`,
        texto: (imp.length ? `Gastos extra desde el inicio: ${eur2(pu.sumaAcum)} (${imp.slice(0, 3).map((i) => i.descripcion).join(", ")}${imp.length > 3 ? "…" : ""}).` : "Sin gastos extra registrados en ese periodo.") + (A.plan.cascada && A.plan.cascada.desvios > 0 ? ` Sacado de los ahorros para el día a día: ${eur2(A.plan.cascada.desvios)}.` : ""),
        ruta: "ahorro",
      });
    }
    // 6a. metas
    const M = A.metas;
    if (M) {
      Object.values(A.proteccion || {}).forEach((x) => {
        const anios = x.ventana ? `${x.ventana.meses / 12} ${x.ventana.meses === 12 ? "año" : "años"}` : "";
        if (!x.decidida && x.ventana && x.empezada) out.push({
          nivel: "accion", clave: "proteccion",
          titulo: `Proteger «${x.nombre}» de la bolsa`,
          texto: `${eur(x.deInv)} de esta meta saldrían de Inversión en ${mesLargo(x.mes)}. Conviene empezar ${anios} antes: ${x.ventana.motivo}. ` +
            (x.totalRedirige > 0 ? `Propuesta: desde ${mesLargo(x.desde)}, lo que el plan manda a Inversión va a Objetivos: ${x.primerMes > 0 ? `${eur(x.primerMes)} el primer mes en las transferencias` : "las transferencias"}${x.totalPaga > 0 ? " y la parte de las pagas extra" : ""}, ${eur(x.totalRedirige)} en total. ` : "Ahora el plan apenas manda dinero a Inversión. ") +
            (x.venta > 0 ? `Aun así faltarán ${eur(x.falta)}: desde ${mesLargo(x.ventaDesde)}, vended unos ${eur(x.venta)} al mes de Inversión. ` : "") +
            "No cambia vuestras reglas y podéis quitarla cuando queráis.",
          botones: [{ act: "prot-aplicar", ref: x.metaId, t: "Aplicar", primary: true }, { act: "prot-no", ref: x.metaId, t: "Ahora no" }],
          ruta: "metas",
        });
        if (x.activa && x.venta > 0 && x.ventasPlan[A.cicloOrdenes]) {
          const quedan = Object.keys(x.ventasPlan).filter((ym) => ym >= A.cicloOrdenes).length;
          out.push({
            nivel: "accion", clave: "venta",
            titulo: `Meta «${x.nombre}»: vended ${eur(x.venta)} de Inversión`,
            texto: `Y pasadlo a Objetivos. ${quedan > 1 ? `Quedan ${quedan} meses de ventas hasta ${mesLargo(x.mes)}.` : "Es la última venta."} La ganancia de lo que vendáis tributa en la renta del ahorro.`,
            lineas: [{ t: `Venta de ${mesLargo(A.cicloOrdenes)}`, v: eur(x.venta), act: "venta-hecha", ref: `${x.metaId}|${A.cicloOrdenes}|${x.venta}`, btn: "Hecho" }],
            ruta: "metas",
          });
        }
      });
      // día 5: ¿se cambió la orden?
      const ultP = A.ini.ultimo.proteccion;
      const espP = A.esperadoUltimo;
      if (ultP && ultP.length && espP) {
        const T = ultP.reduce((a, x) => a + num(x.importe) + num(x.paga), 0);
        const difO = r2(A.ini.ultimo.saldos.fondoObjetivos - espP.saldos.fondoObjetivos);
        if (T > 0 && difO < -0.5 * T) out.push({
          nivel: "atencion", clave: "protOrden",
          titulo: "¿Habéis cambiado la orden de Inversión a Objetivos?",
          texto: `Este ciclo tocaba desviar ${eur(T)} a Objetivos para proteger ${ultP.map((x) => { const mm = d.metas.find((y) => y.id === x.metaId); return `«${mm ? mm.nombre : "una meta"}»`; }).join(" y ")}, pero Objetivos tiene ${eur(-difO)} menos de lo esperado. Revisad las transferencias de ${BN.m} en ${BN.d}.`,
          ruta: "este-mes",
        });
      }
      const noLlegan = M.porMeta.filter((x) => x.proxima && !x.proxima.llega);
      if (noLlegan.length) out.push({
        nivel: "atencion", clave: "metasNo",
        titulo: `${noLlegan.length === 1 ? `La meta «${noLlegan[0].meta.nombre}» no llega` : `${noLlegan.length} metas no llegan`} a tiempo`,
        texto: "Puedes aportar más, retrasar la fecha o bajar el importe.",
        lineas: noLlegan.map((x) => ({ t: `${x.meta.nombre} · ${mesCorto(x.proxima.mes)}`, v: `faltan ${eur(x.proxima.falta)}${x.proxima.fechaRealista ? ` · llega en ${mesCorto(x.proxima.fechaRealista)}` : ""}` })),
        ruta: "metas",
      });
      if (M.exceso > 0) out.push({ nivel: "info", clave: "techo", titulo: `Objetivos pasa del techo: podéis mover ${eur(M.exceso)} a Inversión`, texto: `Techo de ${eur(M.techo)} y ${eur(M.comprometido)} apartados para metas.`, ruta: "metas" });
      M.vencidas.forEach((it) => out.push({ nivel: "info", titulo: `La meta «${it.meta.nombre}» era para ${mesLargo(it.mes)}`, texto: "Si ya la pagasteis, márcala como pagada.", ruta: "metas" }));
    }
    // 6b. gasto extraordinario previsto para este mes
    if (A.gastosEsteMes.length) out.push({
      nivel: "accion", clave: "gastoMes",
      titulo: `Este mes toca ${A.gastosEsteMes.length > 1 ? `${A.gastosEsteMes.length} gastos extra` : "un gasto extra"}: ${eur2(A.gastosEsteMes.reduce((a, i) => a + i.importe, 0))}`,
      texto: "Cuando lo paguéis, márcalo como ocurrido con su fecha.",
      lineas: A.gastosEsteMes.map((i) => ({ t: i.descripcion, v: i.origen.map((o) => `${eur2(o.importe)} de ${nombreCuenta(o.cuenta, P)}`).join(" · ") })),
      ruta: "extraordinarios",
    });
    // 7. simulados vencidos
    d.imprevistos.filter((i) => i.tipo === "simulado").forEach((i) => {
      const t = mesObjetivo(i, A.base);
      if (t < ymDe(hoy)) out.push({ nivel: "info", titulo: `"${i.descripcion}" ya debería haber pasado`, texto: `Estaba previsto para ${mesLargo(t)}. Márcalo como ocurrido o bórralo.`, ruta: "extraordinarios" });
    });
    // 8. pagas extra del próximo ciclo
    if (A.pagasCiclo && A.pagasCiclo.length) {
      const tot = r2(A.pagasCiclo.reduce((a, x) => a + x.importe, 0));
      out.push({
        nivel: "accion", clave: "pagas",
        titulo: `Paga extra: el día 3 de ${mesLargo(A.cicloOrdenes).split(" de ")[0]} mueve ${eur(r2(A.pagasCiclo.reduce((a, x) => a + x.resto, 0)))}`,
        texto: `Llegan ${eur(tot)} en ${A.pagasCiclo.length > 1 ? "pagas" : "paga"} extra. ${A.pagasCiclo[0].destino}.`,
        lineas: A.pagasCiclo.map((x) => ({ t: `${nm(x.miembro)}${x.personal ? ` (se queda ${eur(x.personal)})` : ""}`, v: Object.keys(x.aFondos).map((f) => `${eur(x.aFondos[f])} a ${NOMBRE_FONDO[f]}`).join(" · ") })),
        ruta: "este-mes",
      });
    }
    // 9. recibos no mensuales del próximo ciclo
    const noMens = (A.recibosCiclo || []).filter((x) => x.cadaMeses > 1);
    if (noMens.length) out.push({
      nivel: "info", clave: "recibos",
      titulo: `En ${mesLargo(A.cicloOrdenes).split(" de ")[0]} hay ${noMens.length > 1 ? `${noMens.length} recibos` : "un recibo"} que no es mensual`,
      texto: "Deja saldo suficiente en la cuenta de cargo.",
      lineas: noMens.map((x) => ({ t: `${x.concepto} · día ${x.dia} · ${nombreOperativa(x.cuenta, P)}`, v: `${x.importeTipo === "aproximado" ? "≈ " : ""}${eur2(x.importe)}` })),
      ruta: "este-mes",
    });
    // 10. (quitado el 28 nov 2026: los recibos de casa de cada uno ya salen de la lista, no del Anexo)
    // 11. cuentas de los niños: si sube lo que se les transfiere y el gasto familiar del Anexo no
    const kids = avisoNinosGasto(d, A);
    if (kids) out.push(kids);
    // 12. IRPF de lo vendido en bolsa: avisar desde enero hasta la renta de junio
    (A.impuestosBolsa || []).forEach((x) => {
      if (!x.pendiente || mesHoy < `${x.anio + 1}-01`) return;
      if (x.desconocido) out.push({ nivel: "info", clave: "irpfBolsa", titulo: `Renta de ${x.anio}: falta saber lo aportado a Inversión`, texto: `En ${x.anio} se vendieron ${eur(x.vendido)} de la bolsa. Apuntad lo aportado en la foto de saldos para calcular el impuesto.`, ruta: "registrar" });
      else if (x.impuesto > 0.5) out.push({ nivel: "info", clave: "irpfBolsa", titulo: `Renta de junio: unos ${eur(x.impuesto)} por la bolsa`, texto: `Por lo vendido en ${x.anio} (${eur(x.vendido)}, con unos ${eur(x.ganancia)} de ganancia). El plan ya lo resta de Objetivos en junio de ${x.anio + 1}.`, ruta: "metas" });
    });
    const orden = { accion: 0, atencion: 1, info: 2, ok: 3 };
    out.sort((a, b) => orden[a.nivel] - orden[b.nivel]);
    return out;
  }

  /** ¿Ha subido lo que va a los niños desde el último cambio del gasto familiar en el Anexo? */
  function avisoNinosGasto(d, A) {
    if (!(d.ninos || []).length || !d.anexo.length) return null;
    const mes = A.cicloOrdenes || addMonths(ymDe(A.hoy), 1);
    const ahora = ninosMes(d, mes);
    if (ahora <= 0) return null;
    // última versión del Anexo en la que cambió el gasto familiar (o la primera)
    const vs = d.anexo.filter((a) => a.vigenteDesde <= mes + "-03");
    let ref = vs[0];
    for (let i = 1; i < vs.length; i++) if (Math.round(vs[i].params.gastoFamiliar.total) !== Math.round(vs[i - 1].params.gastoFamiliar.total)) ref = vs[i];
    if (!ref) return null;
    const antes = ninosMes(d, mesBaseDeFecha(ref.vigenteDesde.slice(0, 7) + "-28"));
    const ok = num(d.ajustes && d.ajustes.ninosEnGasto);
    const sube = r2(ahora - Math.max(antes, d.ajustes && d.ajustes.ninosEnGasto != null ? ok : antes));
    if (sube < 0.5) return null;
    return {
      nivel: "accion", clave: "ninosGasto",
      titulo: `Sube el gasto familiar ${eur(sube)} para las cuentas de los niños`,
      texto: `Desde ${mesLargo(mes)} salen ${eur(ahora)} al mes de la Cuenta común hacia los niños, y el gasto familiar de vuestras reglas (${eur(ref.params.gastoFamiliar.total)}) no ha cambiado desde el ${fechaLarga(ref.vigenteDesde)}. Si no lo subís, saldrá del dinero del día a día. Crea una versión nueva de vuestras reglas.`,
      botones: [{ act: "ninos-anexo-ok", ref: String(ahora), t: "Ya está incluido" }],
      ruta: "configuracion",
    };
  }
  function nombreFase(f) {
    const F = E.FASES;
    return { [F.FASE1]: "Etapa 1", [F.FASE2]: "Etapa 2", [F.FASE3]: "Etapa 3", [F.REPOSICION_FASE3]: "Etapa 3 (reponiendo)" }[f] || f;
  }

  /* ---------- series para gráficas ---------- */
  function seriePatrimonio(d, A) {
    const pts = [];
    const porMes = new Map();
    d.estados.filter((e) => e.tipo !== "plan").forEach((e) => porMes.set(mesBaseDeFecha(e.fecha), e));
    porMes.forEach((e, mes) => pts.push({ mes, proy: false, g: porGrupo(e.saldos), total: totalFondos(e.saldos), fecha: e.fecha }));
    const marcas = {};
    d.imprevistos.forEach((i) => {
      const mes = i.tipo === "real" ? mesBaseDeFecha(i.fecha) : mesObjetivo(i, A.base);
      (marcas[mes] = marcas[mes] || []).push(i);
    });
    (A.proy || []).forEach((p) => pts.push({ mes: p.mes, proy: true, g: porGrupo(p.saldos), total: totalFondos(p.saldos), fase: p.fase }));
    pts.forEach((p) => (p.imprevistos = marcas[p.mes] || []));
    return pts;
  }
  /**
   * Ingresos y ahorro mes a mes (meses de ciclo, como el resto de la app).
   * Pasado: entre cada par de mediciones, con las aportaciones del plan, las pagas, el excedente movido,
   * los ingresos extra, las transferencias y lo de los niños. Futuro: la proyección según el Anexo.
   * «Ahorrado» = lo que va a los fondos + lo que va a los niños. «Gastado» = lo que entra menos lo ahorrado.
   */
  function serieAhorro(d, A) {
    if (!A || A.vacio) return [];
    const out = [];
    const nuevo = (mes, proy) => ({ mes, proy, ing: { A: 0, B: 0, pagaA: 0, pagaB: 0, extra: 0 }, ah: { A: 0, B: 0, comun: 0, extra: 0, ninos: 0, ninosA: 0, ninosB: 0 }, extraord: 0, desvio: 0, gastos: [], desvios: [], ingresos: [], nominaReal: false });
    const aportesPorMiembro = (ap) => ({
      A: (ap.aportacionPersonalA || 0) + ap.fondoEmergencia.a + ap.fondoObjetivos.a + ap.fondoInversion.a,
      B: (ap.aportacionPersonalB || 0) + ap.fondoEmergencia.b + ap.fondoObjetivos.b + ap.fondoInversion.b,
    });
    const kidsDe = (m, mes, pctA) => { const k = ninosMes(d, mes); m.ah.ninos += k; const a = Math.round(k * pctA); m.ah.ninosA += a; m.ah.ninosB += k - a; };
    // pasado: un tramo por cada dos mediciones seguidas (la última de cada mes)
    const porMes = new Map();
    d.estados.filter((e) => e.tipo !== "plan" && !e.proyectado).forEach((e) => porMes.set(mesBaseDeFecha(e.fecha), e));
    const lista = Array.from(porMes.values());
    for (let i = 1; i < lista.length; i++) {
      const prev = lista[i - 1], cur = lista[i];
      const b0 = mesBaseDeFecha(prev.fecha), b1 = mesBaseDeFecha(cur.fecha);
      const n = diffMonths(b0, b1);
      if (n < 1) continue;
      const pr = proyectarMeses(d, prev.saldos, b0, n, [], []);
      const exc = excedentesDe(d, prev);
      const repCur = repartoDeEstado(cur);
      const tramo = pr.map((p, j) => {
        const m = nuevo(p.mes, false);
        const P = p.params;
        const mesCobro = +p.mes.slice(5, 7);
        const pe = P.pagasExtra || {};
        const paga = (l) => r2((l || []).filter((x) => x.mes === mesCobro).reduce((a, x) => a + x.importe, 0));
        m.ing.pagaA = paga(pe.miembroA); m.ing.pagaB = paga(pe.miembroB);
        m.ing.A = P.ingresos.miembroA; m.ing.B = P.ingresos.miembroB;
        // la nómina real apuntada en la medición corresponde al último ciclo del tramo
        if (j === n - 1 && cur.nominas) {
          if (cur.nominas.A != null) { m.ing.A = r2(num(cur.nominas.A) - m.ing.pagaA); m.nominaReal = true; }
          if (cur.nominas.B != null) { m.ing.B = r2(num(cur.nominas.B) - m.ing.pagaB); m.nominaReal = true; }
        }
        const am = aportesPorMiembro(p.aportaciones);
        m.ah.A += am.A; m.ah.B += am.B;
        (p.pagas || []).forEach((x) => {
          const reparto = repCur[`paga:${p.mes}:${x.miembro}`] || propuestaPaga(x);
          const pt = partesIngreso({ reparto, cuenta: x.miembro === "A" ? "personalA" : "personalB", importe: x.importe }, null);
          m.ah[x.miembro] += pt.enFondos;
        });
        kidsDe(m, p.mes, p.aportaciones.participacion ? p.aportaciones.participacion.pctA : 0.5);
        if (j === 0 && exc.total > 0) m.ah.extra += exc.total;
        return m;
      });
      const enTramo = (fecha) => { let mb = mesBaseDeFecha(fecha); if (mb <= b0) mb = addMonths(b0, 1); if (mb > b1) mb = b1; return tramo[diffMonths(b0, mb) - 1]; };
      listaIngresos(d).filter((x) => x.tipo === "real" && x.fecha > prev.fecha && x.fecha <= cur.fecha).forEach((x) => {
        const m = enTramo(x.fecha);
        const pt = partesIngreso(x, exc.fondoDestino);
        m.ing.extra += x.importe; m.ah.extra += pt.enFondos; m.ingresos.push(x);
      });
      d.imprevistos.filter((x) => x.tipo === "real" && x.fecha > prev.fecha && x.fecha <= cur.fecha).forEach((x) => {
        const v = x.origen.filter((o) => ES_FONDO[o.cuenta]).reduce((a, o) => a + o.importe, 0);
        if (v > 0) { const m = enTramo(x.fecha); m.extraord += v; m.gastos.push(x); }
      });
      transferenciasEntre(d, prev.fecha, cur.fecha).forEach((t) => {
        const m = enTramo(t.fecha);
        if (esOper(t.origen) && esFondo(t.destino)) m.ah.extra += t.importe;
        if (esNino(t.destino)) { m.ah.ninos += t.importe; m.ah.ninosA += t.importe / 2; m.ah.ninosB += t.importe / 2; }
        if (esFondo(t.origen) && !esFondo(t.destino)) { m.desvio += t.importe; m.desvios.push(t); }
      });
      tramo.forEach((m) => out.push(m));
    }
    // futuro: la proyección
    (A.proy || []).forEach((p) => {
      const m = nuevo(p.mes, true);
      const P = p.params;
      m.ing.A = P.ingresos.miembroA; m.ing.B = P.ingresos.miembroB;
      (p.pagas || []).forEach((x) => { m.ing["paga" + x.miembro] += x.importe; m.ah[x.miembro] += Object.values(x.aFondos).reduce((a, v) => a + v, 0); });
      const am = aportesPorMiembro(p.aportaciones);
      m.ah.A += am.A; m.ah.B += am.B;
      kidsDe(m, p.mes, p.aportaciones.participacion ? p.aportaciones.participacion.pctA : 0.5);
      (p.ingresos || []).forEach((x) => {
        m.ing.extra += x.importe;
        const enF = x.aFondos ? Object.values(x.aFondos).reduce((a, v) => a + v, 0) : x.fondo ? x.importe : 0;
        m.ah.extra += enF; m.ingresos.push(x);
      });
      (p.eventos || []).forEach((ev) => { m.extraord += ev.importe; m.gastos.push(ev); });
      out.push(m);
    });
    // totales
    out.forEach((m) => {
      Object.keys(m.ing).forEach((k) => (m.ing[k] = r2(m.ing[k])));
      Object.keys(m.ah).forEach((k) => (m.ah[k] = r2(m.ah[k])));
      m.ingTotal = r2(m.ing.A + m.ing.B + m.ing.pagaA + m.ing.pagaB + m.ing.extra);
      m.ingA = r2(m.ing.A + m.ing.pagaA); m.ingB = r2(m.ing.B + m.ing.pagaB);
      m.aPatrimonio = r2(m.ah.A + m.ah.B + m.ah.extra);
      m.ahorrado = r2(m.aPatrimonio + m.ah.ninos);
      m.gastado = r2(Math.max(0, m.ingTotal - m.ahorrado));
      m.extraord = r2(m.extraord); m.desvio = r2(m.desvio);
      m.pct = m.ingTotal > 0 ? m.ahorrado / m.ingTotal : 0;
    });
    return out;
  }
  /** Suma de un tramo de la serie de ahorro */
  function sumaAhorro(meses) {
    const t = { n: meses.length, ingTotal: 0, ingA: 0, ingB: 0, extra: 0, aPatrimonio: 0, ninos: 0, ahorrado: 0, gastado: 0, extraord: 0, desvio: 0, ahA: 0, ahB: 0 };
    meses.forEach((m) => {
      t.ingTotal += m.ingTotal; t.ingA += m.ingA; t.ingB += m.ingB; t.extra += m.ing.extra; t.aPatrimonio += m.aPatrimonio; t.ninos += m.ah.ninos;
      t.ahorrado += m.ahorrado; t.gastado += m.gastado; t.extraord += m.extraord; t.desvio += m.desvio; t.ahA += m.ah.A + m.ah.ninosA; t.ahB += m.ah.B + m.ah.ninosB;
    });
    Object.keys(t).forEach((k) => (t[k] = r2(t[k])));
    t.pct = t.ingTotal > 0 ? t.ahorrado / t.ingTotal : 0;
    t.pctPatrimonio = t.ingTotal > 0 ? t.aPatrimonio / t.ingTotal : 0;
    return t;
  }
  function serieAportaciones(A) {
    return (A.proy || []).map((p) => {
      const ap = p.aportaciones;
      const pg = { fondoEmergencia: 0, fondoObjetivos: 0, fondoInversion: 0 };
      (p.pagas || []).forEach((x) => Object.keys(x.aFondos).forEach((f) => (pg[f] = r2((pg[f] || 0) + x.aFondos[f]))));
      return { mes: p.mes, fase: p.fase, pagas: p.pagas || [], g: { personales: ap.aportacionPersonalA + ap.aportacionPersonalB, emergencia: r2(ap.fondoEmergencia.total + pg.fondoEmergencia), objetivos: r2(ap.fondoObjetivos.total + pg.fondoObjetivos), inversion: r2(ap.fondoInversion.total + pg.fondoInversion) } };
    });
  }
  const GRUPO_DE_CUENTA = { personalA: "personales", personalB: "personales", comun: "comun", emergencia: "emergencia", objetivos: "objetivos", inversion: "inversion" };
  function serieImprevistos(d, A, anio) {
    const meses = [];
    for (let m = 1; m <= 12; m++) meses.push({ mes: `${anio}-${pad(m)}`, real: {}, sim: {}, items: [] });
    const base = A.base || mesBaseDeFecha(A.hoy);
    d.imprevistos.forEach((i) => {
      const mes = i.tipo === "real" ? ymDe(i.fecha) : mesObjetivo(i, base);
      if (mes.slice(0, 4) !== String(anio)) return;
      const slot = meses[+mes.slice(5, 7) - 1];
      slot.items.push(i);
      const tgt = i.tipo === "real" ? slot.real : slot.sim;
      i.origen.forEach((o) => { const g = GRUPO_DE_CUENTA[o.cuenta]; tgt[g] = r2((tgt[g] || 0) + o.importe); });
    });
    return meses;
  }

  /* ---------- asistente: resumen ya calculado de los datos ---------- */
  /**
   * Texto (Markdown) con las cifras que el asistente necesita para contestar sin hacer cuentas:
   * situación actual, ahorro real y previsto, patrimonio mes a mes y año a año (con la horquilla
   * de la bolsa), metas y cuentas de los niños. Todo sale de las mismas funciones que las pantallas.
   */
  function resumenAsistente(d, hoy) {
    hoy = hoy || hoyISO();
    const A = analizar(d, hoy);
    const L = [];
    const e = (n) => eur(n);
    const tabla = (cab, filas) => { if (!filas.length) return; L.push("| " + cab.join(" | ") + " |", "|" + cab.map(() => "---").join("|") + "|"); filas.forEach((f) => L.push("| " + f.join(" | ") + " |")); L.push(""); };
    const seccion = (t, fn) => { L.push("## " + t, ""); try { fn(); } catch (err) { L.push("(No se ha podido calcular esta parte: " + err.message + ")", ""); } };
    const N = A.nombres;
    L.push("# Resumen calculado por la app", "", `Fecha de hoy: ${hoy}. Familia: ${N.A} (miembro A) y ${N.B} (miembro B). Importes en euros. Los meses son meses de ciclo (AAAA-MM).`, "");
    if (A.vacio) { L.push("Todavía no hay ninguna foto de saldos (saldos registrados), así que no hay previsión."); return L.join("\n"); }
    const ult = A.ini.ultimo;
    seccion("Situación actual", () => {
      L.push(`- Última foto de saldos: ${ult.fecha}${ult.tipo === "real" ? "" : " (" + ult.tipo + ")"}. Número de fotos de saldos: ${d.estados.filter((x) => x.tipo !== "plan").length}.`);
      L.push(`- Etapa del plan: ${nombreFase(A.fase)} — ${A.faseInfo.nombre}${A.faseInfo.meta ? ` (${e(A.faseInfo.actual)} de ${e(A.faseInfo.meta)}, ${Math.round(A.faseInfo.progreso * 100)} %)` : ""}.`);
      const s = ult.saldos;
      L.push(`- Huchas en la última foto de saldos: Colchón ${N.A} ${e(s.fondoPersonalMiembroA)}, Colchón ${N.B} ${e(s.fondoPersonalMiembroB)}, Emergencia ${e(s.fondoEmergencia)}, Objetivos ${e(s.fondoObjetivos)}, Inversión ${e(s.fondoInversion)}.`);
      L.push(`- Patrimonio (suma de las huchas, sin cuentas del día a día ni niños): ${e(A.patrimonioMedido)}.${A.deltaPrevio != null ? ` Cambio frente a la foto de saldos anterior: ${e(A.deltaPrevio)}.` : ""}`);
      const o = ult.operativos || {};
      L.push(`- Cuentas del día a día (${BN.d}): Común ${e(o.comun)}, ${N.A} ${e(o.personalA)}, ${N.B} ${e(o.personalB)}. Total ${e(A.operativasTotal)}.`);
      L.push(`- Inversión (bolsa): vale ${e(A.inversion.valor)}, aportado ${e(A.inversion.aportado)}, resultado ${e(A.inversion.resultado)} (${(A.inversion.pct * 100).toFixed(1)} %).`);
      const fz = A.inversion.fiscal;
      if (fz && fz.conocido && fz.ganancia > 0) L.push(`- Si vendieran hoy toda la Inversión: ganancia ${e(fz.ganancia)}, IRPF unos ${e(fz.impuesto)} (titular: ${fz.titular === "AB" ? "los dos a medias" : fz.titular === "B" ? A.nombres.B : A.nombres.A}), quedarían ${e(fz.neto)}.`);
      (A.impuestosBolsa || []).filter((x) => x.pendiente).forEach((x) => L.push(`- IRPF pendiente por lo vendido en bolsa en ${x.anio}: ${x.desconocido ? "no se puede calcular (falta lo aportado)" : `unos ${e(x.impuesto)} en la renta de junio de ${x.anio + 1} (ganancia ${e(x.ganancia)})`}.`));
      const ints = Object.keys(A.intereses || {});
      if (ints.length) L.push(`- Intereses de las huchas (bruto al año): ${ints.map((f) => `${{ fondoPersonalMiembroA: `colchón de ${A.nombres.A}`, fondoPersonalMiembroB: `colchón de ${A.nombres.B}`, fondoEmergencia: "Emergencia", fondoObjetivos: "Objetivos" }[f]} ${String(A.intereses[f]).replace(".", ",")} %`).join(", ")}. La previsión los suma netos del 19 % de IRPF (unos ${e(A.interesesMes)} el primer mes).`);
      L.push(`- Bancos: día a día ${BN.d}; colchones y emergencia ${BN.c}; Objetivos e Inversión ${BN.m}.`);
      L.push(`- Hucha de emergencia: objetivo ${e(A.objetivoEmergencia)} (${A.coberturaObjetivo} meses de nivel de vida de ${e(A.nivelVida)}); cubre ahora ${A.cobertura.toFixed(1)} meses.`);
      if (A.proximoHito) L.push(`- Próximo hito: ${A.proximoHito.nombre} en ${A.proximoHito.mes}.`);
      if (A.cambioFase) L.push(`- Próximo cambio de etapa: a ${nombreFase(A.cambioFase.fase)} en ${A.cambioFase.mes}.`);
      L.push("");
    });
    seccion("Para gastar este ciclo («¿Cómo voy?», control del gasto a mitad de mes)", () => {
      const G = A.gastoCiclo;
      if (!G || G.sinDatos) { L.push("Sin datos: hace falta una foto de saldos.", ""); return; }
      if (G.cambio) { L.push("Hoy es del día 1 al 4: se mezclan la nómina nueva y las transferencias, no se mide. El control vuelve tras la foto del día 5.", ""); return; }
      L.push(`Ciclo del ${G.inicio} al ${G.ultimo} (el ciclo va del día 5 al día 4 siguiente; día ${G.dias} de ${G.diasVentana})${G.estimado ? "; sin foto de saldos de este ciclo, se parte de lo esperado" : ""}. Cada cuenta tiene su TOPE: la Común, el gasto familiar de vuestras reglas; cada persona, su dinero personal de vuestras reglas. «Gastado» = solo gasto del día a día desde la foto (ni recibos ni transferencias); un recibo con fecha pasada solo cuenta como cobrado si la cuenta ha bajado lo suficiente para cubrirlo, y si no sigue pendiente, así el gastado nunca sale negativo. «Para gastar este ciclo» (puede gastar) = el MENOR de lo que queda del tope y de lo que hay en la cuenta menos los recibos que faltan hasta el día 4 (− la nómina nueva si ya ha entrado; el dinero que entra el 1–3 es del ciclo siguiente): el tope nunca deja la cuenta en rojo. «Al día» = eso entre los días que quedan hasta el día 4. El tope baja solo si la cuenta acabó el ciclo anterior en números rojos, y baja exactamente lo que quedó a deber; si se gastó de más pero los ahorros la mantuvieron en positivo, el tope no se toca. La tarjeta de Hoy enseña la suma de las tres cuentas.`, "");
      const nomK = { comun: "Común", personalA: N.A, personalB: N.B };
      tabla(["Cuenta", "Tope del ciclo", "Última foto de saldos", "Había", "Gastado desde la foto", "Queda del tope", "Recibos que faltan hasta el 4", "Libre (tras ellas)", "Para gastar este ciclo", "Al día", "Manda", "Tope bajado (cuenta en rojo al acabar el ciclo anterior)"],
        OPERATIVOS.map((k) => { const e = (n) => eur2(n); const p = G.presupuesto[k], c = G.cuentas[k], m = c.med; return [nomK[k], e(p.tope), m ? m.fecha : "—", m ? e(m.saldo) : "—", m ? e(m.gastado) : "—", m ? e(m.quedaTope) : "—", m ? e(m.pendientesCiclo) : "—", m ? e(m.libreCiclo) : "—", m ? e(m.puedeGastar) : "—", m && m.porDia != null ? e(m.porDia) : "—", m ? (m.manda === "caja" ? "la caja" : "el tope") : "—", p.anterior && p.anterior.reduccion ? e(p.anterior.reduccion) : "no"]; }));
      if (G.total.puedeGastar != null) L.push(`- Entre las tres (lo de la tarjeta de Hoy): ${eur2(G.total.puedeGastar)} para gastar hasta el ${G.ultimo}${G.total.porDia != null ? `, ${eur2(G.total.porDia)} al día` : ""}; ya descontados ${eur2(G.total.pendientes)} de recibos.`);
      OPERATIVOS.forEach((k) => { const p = G.presupuesto[k]; L.push(`- De dónde sale lo de ${nomK[k]}: ${p.lineas.map((l) => `${l.t} ${eur2(l.v)}`).join("; ") || "nada"}. Empezó el ciclo con ${eur2(p.inicio)}.`); });
      L.push("");
    });
    seccion("Plan vigente (Reglas de hoy)", () => {
      const P = A.params;
      L.push(`- Nóminas: ${N.A} ${e(P.ingresos.miembroA)}, ${N.B} ${e(P.ingresos.miembroB)} (total ${e(A.ingresos)}).`);
      L.push(`- Gasto familiar: ${e(P.gastoFamiliar.total)} al mes. Dinero personal: ${e(A.dineroPersonal.total)} al mes.`);
      L.push(`- Capacidad de ahorro según el plan: ${e(A.capacidad)} al mes.`);
      if (A.primerMes) { const ap = A.primerMes; L.push(`- Aportaciones del próximo ciclo: personales ${e(ap.aportacionPersonalA + ap.aportacionPersonalB)}, Emergencia ${e(ap.fondoEmergencia.total)}, Objetivos ${e(ap.fondoObjetivos.total)}, Inversión ${e(ap.fondoInversion.total)}.`); }
      const pe = P.pagasExtra || {};
      const pg = (l) => (l || []).map((x) => `mes ${x.mes}: ${e(x.importe)}`).join(", ") || "ninguna";
      L.push(`- Pagas extra: ${N.A} ${pg(pe.miembroA)}; ${N.B} ${pg(pe.miembroB)}.`);
      const eq = equivalenteMensual(d, ymDe(hoy));
      L.push(`- Recibos (media al mes): Común ${e(eq.comun)}, ${N.A} ${e(eq.personalA)}, ${N.B} ${e(eq.personalB)}.`);
      // lo que enseña la tarjeta de recibos de Hoy: este mes, el siguiente y la media de un año (rojo si el siguiente pasa de la media)
      if ((d.domiciliaciones || []).length) {
        const ymH = ymDe(hoy), tot = (ym) => r2(recibosMes(d, ym).reduce((a, x) => a + x.importe, 0));
        const media = r2(Array.from({ length: 12 }, (_, i) => tot(addMonths(ymH, i))).reduce((a, x) => a + x, 0) / 12);
        const sig = tot(addMonths(ymH, 1));
        L.push(`- Recibos por mes natural: ${ymH} ${e(tot(ymH))}; mes siguiente (${addMonths(ymH, 1)}) ${e(sig)}; media de los 12 meses desde este ${e(media)}${sig > media + 0.5 ? " → el mes siguiente pasa de la media (en Hoy sale en rojo)" : ""}.`);
      }
      L.push(`- Versiones de las reglas: ${d.anexo.map((x) => `${x.vigenteDesde} (${(x.motivo || "").trim() || "sin motivo"})`).join("; ")}.`, "");
    });
    seccion("Ahorro mes a mes", () => {
      const serie = serieAhorro(d, A);
      const pas = serie.filter((m) => !m.proy), fut = serie.filter((m) => m.proy);
      const fila = (m) => [m.mes + (m.proy ? " (plan)" : ""), e(m.ingTotal), e(m.ahorrado), e(m.aPatrimonio), e(m.ah.ninos), e(m.gastado), Math.round(m.pct * 100) + " %", e(m.extraord), e(m.desvio)];
      const cab = ["Mes", "Ingresos", "Ahorrado", "A patrimonio", "A niños", "Gastado", "% ahorro", "Gastos extra desde las huchas", "Sacado de ahorros"];
      if (pas.length) {
        const t = sumaAhorro(pas), t12 = sumaAhorro(pas.slice(-12));
        L.push(`Real (entre fotos de saldos): ${pas.length} meses. Total ahorrado ${e(t.ahorrado)}; media mensual de ahorro ${e(t.ahorrado / pas.length)}; ${Math.round(t.pct * 100)} % de lo ingresado. Últimos 12 meses (o los que haya): ahorrado ${e(t12.ahorrado)}, media ${e(t12.ahorrado / Math.max(1, t12.n))} al mes.`, "");
        tabla(cab, pas.map(fila));
      } else L.push("Real: aún no hay dos fotos de saldos seguidas, así que no hay ahorro real medido. La media de ahorro real todavía no se puede calcular; usa la del plan.", "");
      if (fut.length) {
        const t = sumaAhorro(fut.slice(0, 12));
        L.push(`Previsto por el plan (próximos ${Math.min(12, fut.length)} meses): ahorro medio ${e(t.ahorrado / Math.max(1, t.n))} al mes (${Math.round(t.pct * 100)} % de los ingresos).`, "");
        tabla(cab, fut.slice(0, 12).map(fila));
      }
    });
    seccion("Patrimonio: histórico y previsión", () => {
      L.push("La previsión sigue el plan (aportaciones, pagas, metas y gastos previstos). En la columna «Plan» la bolsa cuenta solo lo aportado, sin ganar ni perder. Las columnas «bolsa mala / media / buena» suman al resto de huchas el rango de la bolsa (cálculo con el perfil de inversión: 10 % peor, mitad, 10 % mejor).", "");
      const hist = seriePatrimonio(d, A).filter((p) => !p.proy);
      tabla(["Mes", "Patrimonio medido"], hist.map((p) => [p.mes, e(p.total)]));
      // proyección a 20 años con el mismo cálculo que la app (gastos previstos, ingresos previstos, metas y protección)
      let pr = A.proy || [];
      try { pr = proyeccionCompleta(d, A.ini, 240, ymDe(hoy)).proy; } catch (err) { /* se queda con la de la app */ }
      const banda = bandaInversion(d, A, 400, pr);
      const bm = {}; (banda ? banda.meses : []).forEach((x) => (bm[x.mes] = x));
      const fila = (p) => { const tot = totalFondos(p.saldos), b = bm[p.mes]; const sin = tot - p.saldos.fondoInversion; return [p.mes, e(tot), b ? e(sin + b.malo) : "", b ? e(sin + b.medio) : "", b ? e(sin + b.bueno) : "", e(p.saldos.fondoEmergencia), e(p.saldos.fondoObjetivos), e(p.saldos.fondoInversion), nombreFase(p.fase)]; };
      const cab = ["Mes", "Plan", "Con bolsa mala", "Con bolsa media", "Con bolsa buena", "Emergencia", "Objetivos", "Inversión (aportado)", "Etapa"];
      L.push(`Mes a mes (próximos ${Math.min(36, pr.length)} meses):`, "");
      tabla(cab, pr.slice(0, 36).map(fila));
      const anual = pr.filter((p, i) => i >= 36 && p.mes.endsWith("-12"));
      if (anual.length) { L.push("Después, a diciembre de cada año (hasta 20 años vista; los cambios de sueldo futuros que no estén en vuestras reglas no se conocen):", ""); tabla(cab, anual.map(fila)); }
      if (banda) L.push(`Perfil de la bolsa usado: ${banda.escenario.nombre || banda.escenario.perfil} (rentabilidad media ${banda.escenario.rentabilidad} % al año, volatilidad ${banda.escenario.volatilidad} %).`, "");
    });
    seccion("Metas", () => {
      if (!d.metas.length) { L.push("No hay metas apuntadas.", ""); return; }
      const M = A.metas;
      L.push(`Objetivos hoy: ${e(M.saldoObjetivos)}; comprometido para metas ${e(M.comprometido)}; libre ${e(M.libre)}.`, "");
      tabla(["Meta", "Mes", "Importe", "Sale de Objetivos", "Sale de Inversión", "Falta", "¿Llega?", "Fecha realista si no llega", "Apartado hoy"],
        M.instancias.map((it) => [it.meta.nombre + (it.meta.recurrente ? " (cada año)" : ""), it.mes, e(it.meta.importe), e(it.deObj), e(it.deInv), e(it.falta), it.llega ? "sí" : "no", it.fechaRealista || (it.llega ? "" : "más allá de la previsión"), e(it.apartadoObj + it.apartadoInv)]));
      if (M.vencidas.length) L.push(`Metas vencidas sin marcar como pagadas: ${M.vencidas.map((v) => v.meta.nombre + " (" + v.mes + ")").join(", ")}.`, "");
      // bolsa: riesgo, impuestos al vender y protección de cada meta que usa Inversión
      Object.values(riesgoMetas(d, A)).forEach((r) => {
        const f = r.fiscal || {};
        L.push(`- «${r.nombre}» (${r.mes}) espera ${e(r.deInv)} de Inversión. En ese mes habría ${e(r.malo)} (bolsa mala), ${e(r.medio)} (normal) o ${e(r.bueno)} (buena); en el caso malo faltarían ${e(r.falta)}.${f.medio && f.medio.impuesto > 0 ? ` Impuestos al vender (caso normal): vender unos ${e(f.medio.vende)} para sacar ${e(r.deInv)} limpios; ganancia ${e(f.medio.ganancia)} e IRPF unos ${e(f.medio.impuesto)} en la renta de junio de ${f.anioPago}.` : ""}`);
      });
      Object.values(A.proteccion || {}).forEach((x) => {
        if (!x.activa) return;
        const imps = (x.impuestosVentas || []).filter((y) => y.impuesto > 0.5);
        L.push(`- «${x.nombre}» está protegida de la bolsa: ${x.reserva > 0 ? `apartado hoy ${e(x.reserva)}; ` : ""}${x.totalRedirige > 0 ? `hasta ${x.mes} pasan a Objetivos ${e(x.totalRedirige)} de lo que iba a Inversión; ` : ""}${x.venta > 0 ? `ventas de unos ${e(x.venta)} al mes desde ${x.ventaDesde}; ` : ""}${imps.length ? `IRPF estimado de esas ventas (caso normal): ${imps.map((y) => `${e(y.impuesto)} en junio de ${y.anio + 1}`).join(", ")}.` : "sin impuestos previstos."}`);
      });
      L.push("Para «¿qué pasaría si…?» (cambiar un sueldo, comprar algo, un gasto o un ingreso grande) la app tiene la pantalla «¿Y si…?» (Ahorros → Metas → ¿Y si…?), que lo calcula con el mismo motor; puedes estimarlo con estos datos, pero recomiéndala para el número exacto.", "");
    });
    seccion("Cuentas de los niños", () => {
      const R = resumenNinos(d, hoy);
      if (!R.length) { L.push("No hay cuentas de niños creadas en la app.", ""); return; }
      R.forEach((r) => {
        const n = r.nino;
        L.push(`### ${n.nombre}`, `- Entidad ${n.entidad}; titular ${n.titular === "A" ? N.A : N.B}; empieza ${n.inicio}; horizonte ${n.horizonte} años (hasta ${r.fin}); aportación mensual actual ${e(r.mensual)}.`);
        L.push(`- Aportado hasta hoy: ${e(r.aportado.total)}${r.valor ? `; último valor apuntado ${e(r.valor.valor)} el ${r.valor.fecha} (resultado ${e(r.resultado)})` : "; aún sin valor apuntado"}.`, "");
        const h = horquillaNino(d, n, hoy, 400);
        L.push(`Previsión a diciembre de cada año (perfil ${h.escenario.nombre || h.escenario.perfil}: ${h.escenario.rentabilidad} % medio, volatilidad ${h.escenario.volatilidad} %):`, "");
        tabla(["Mes", "Aportado", "Caso malo", "Caso normal", "Caso bueno"], h.meses.filter((x, i) => x.mes.endsWith("-12") || i === h.meses.length - 1).map((x) => [x.mes, e(x.aportado), e(x.malo), e(x.medio), e(x.bueno)]));
      });
    });
    seccion("Plan frente a real (cada foto de saldos)", () => {
      const pts = (A.plan && A.plan.puntos) || [];
      if (!pts.length) { L.push("Sin fotos de saldos.", ""); return; }
      L.push("«Plan» es lo que se esperaba tener según el plan; «Real» lo medido (la bolsa cuenta por lo aportado); «Diferencia» = real − plan; «Mercado» = lo que la bolsa ha ganado o perdido.", "");
      tabla(["Mes", "Fecha", "Plan", "Real", "Diferencia", "Valor con bolsa", "Mercado", "Gastos extra acumulados"], pts.map((p) => [p.mes, p.fecha, e(p.plan), e(p.real), e(p.dif), e(p.valor), e(p.mercado), e(p.sumaAcum)]));
    });
    return L.join("\n");
  }

  const API = {
    BN, BANCOS_DEF, bancosDe, fijarBancos, aplicarSimulacion, resumenSimulacion, simular, FONDOS_INTERES, IRPF_INTERESES, interesesDe, tasasInteres,
    ESCALA_AHORRO, irpfAhorro, titularInversion, impuestoGanancia, brutoParaNeto, fracGanancia, ventasInversion, impuestosBolsa, fiscalHoy,
    r2, num, clone, genId, hash, nowISO, hoyISO, ymDe, diaDe, addMonths, diffMonths, diasMes, mesCorto, mesLargo, mesSolo, fechaCorta, fechaDiaMes, fechaLarga,
    mesBaseDeFecha, cicloProximo, eur, eur2, compacto, pct,
    FONDOS, OPERATIVOS, CUENTAS, GRUPOS, TIPOS_GASTO, DESTINOS, PARAMS_VACIOS, PCT_DEF, COLECCIONES, CUENTA_A_FONDO, GRUPO_DE_CUENTA,
    vacio, vistaEnFecha, vistaFutura, normalizar, normIngreso, aportadoDe, totalSinMercado, instanciasMeta, sobranteEntre, mesIngreso, serializar, fusionar, contar, normImprevisto, mesObjetivo, mesBaseActual, ultimoEstado,
    versionEnFecha, paramsEnFecha, paramsCiclo, configPara, proyectarMeses, ordenesDe, compararOrdenes, excedentesDe, pendientesTrasDia,
    esperadoEn, disponibles, bandaInversion, riesgoMetas, proteccionParaMedicion, desviarOrdenes, desviarPagas, escenarioInversion, PERFILES_INVERSION, propuestaPaga, repartoDeEstado, listaIngresos, normPeriodico, expandirPeriodico, partesIngreso, propuestaIngreso, DESTINOS_ING, nominaEsperada, difNomina, nombreDestino, planMetas, fechaPosibleMeta, PERIODOS, normPagas, cobraEnMes, recibosMes, equivalenteMensual, importePrudente, pagasDelCiclo, pagasAnuales, proponerReparto, cadenaReparto, inicioProyeccion, eventosSimulados, planVsReal, analizar, nombreFase,
    nombreCuenta, nombreOperativa, nombresFondo, totalFondos, porGrupo, seriePatrimonio, serieAportaciones, serieImprevistos, deepMerge,
    DESTINOS_COMUN, ordenesDesdeComun, destinosDe, MIEMBROS_ORDEN, mapaComun, repartoInterno, convertirOrdenesGuardadas, ordenesCiclo,
    TIPOS_TRANSF, tipoTransferencia, normTransferencia, transfValida, transferenciasEntre, nombreCuentaT, esOper, esFondo, esNino,
    normNino, aportacionNinoEn, ninosMes, aportadoNino, valorNino, escenarioNino, horquillaNino, resumenNinos, serieAhorro, sumaAhorro,
    resumenAsistente, normControl, domiciliadoCasa, cicloGasto, evaluarControl, motivoCiclo, baseCiclo, MARGEN_CONTROL, diasEntre,
  };
  root.SFFCore = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
