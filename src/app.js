{
  "use strict";
  const C = window.SFFCore;
  const E = window.SFFEngine;
  const INICIO = "hoy";
  const doc = document;
  const root = doc.documentElement;
  const $ = (s, r) => (r || doc).querySelector(s);
  const $$ = (s, r) => Array.from((r || doc).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const eur = C.eur;
  const BN = C.BN; // nombres de los bancos de los datos que se ven (C.fijarBancos)
  const eur2 = C.eur2;
  const NS = "http://www.w3.org/2000/svg";
  const pctEnt = (x) => `${Math.round((x || 0) * 100)} %`;
  const pctTxt = (x) => (x > 0.0005 ? "+" : x < -0.0005 ? "−" : "") + Math.abs(x * 100).toFixed(1).replace(".", ",") + " %";
  const fmt1 = (x) => (Math.round(x * 10) / 10).toFixed(1).replace(".", ",");
  const fmtIn = (n) => (n == null || n === "" ? "" : Math.round(n * 100) % 100 ? Number(n).toFixed(2).replace(".", ",") : String(Math.round(n)));
  const meses = (n) => (n === 1 ? "1 mes" : `${n} meses`);
  const plazo = (n) => (n < 24 ? meses(n) : `${Math.floor(n / 12)} años${n % 12 ? ` y ${meses(n % 12)}` : ""}`);
  const plural = (n, s, p) => (n === 1 ? s : p);

  /* ---------------- iconos ---------------- */
  const ICON = {
    resumen: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
    mes: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    registrar: '<path d="M4 20h4.5L19.5 9 15 4.5 4 15.5V20Z"/><path d="m13 6.5 4.5 4.5"/>',
    imprevistos: '<path d="M13 2.8 5 13.2h6l-1 8 8-10.4h-6l1-8Z"/>',
    mas: '<circle cx="5.5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    evolucion: '<path d="M4 4v16h16"/><path d="m7.5 15 4-4.5 3 3L20 7"/>',
    configuracion: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
    datos: '<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6"/><path d="M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    alert: '<path d="M12 4 2.8 19.5h18.4L12 4Z"/><path d="M12 10v4.2M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-3"/>',
    left: '<path d="m15 6-6 6 6 6"/>',
    minus: '<path d="M5 12h14"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M4 17v2a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-2"/>',
    leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19 13 11"/>',
    metas: '<path d="M5.5 21V3.8"/><path d="M5.5 4.5h11.8l-2.6 4.3 2.6 4.3H5.5"/>',
    extra: '<path d="M7.5 4v15.5M4 16l3.5 3.5L11 16"/><path d="M16.5 20V4.5M13 8l3.5-3.5L20 8"/>',
    patrimonio: '<path d="M4 4v16h16"/><path d="m7.5 15 4-4.5 3 3L20 7"/>',
    ahorro: '<circle cx="12" cy="12" r="8.5"/><path d="m9 15 6-6"/><circle cx="9.3" cy="9.3" r="1.1"/><circle cx="14.7" cy="14.7" r="1.1"/>',
    ninos: '<circle cx="9" cy="7.8" r="2.6"/><circle cx="16.5" cy="9.8" r="2"/><path d="M4.5 19c0-2.8 2-4.8 4.5-4.8s4.5 2 4.5 4.8"/><path d="M14 19c0-2.2 1.1-3.8 2.5-3.8S19.5 16.8 19.5 19"/>',
    transf: '<path d="M4 8h13M14 5l3 3-3 3"/><path d="M20 16H7M10 13l-3 3 3 3"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    reparto: '<path d="M12 21v-7.5"/><path d="M12 13.5 6 7.5M12 13.5l6-6"/><path d="M6 11.5v-4h4M18 11.5v-4h-4"/><circle cx="12" cy="4.5" r="1.6"/>',
    nomina: '<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5M17.5 9.5v5"/>',
    euro: '<path d="M17.5 6.6A6.5 6.5 0 1 0 17.5 17.4"/><path d="M4.5 10.3h8.5M4.5 13.7h8.5"/>',
    foto: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.7l1.3-2h5l1.3 2h2.7A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z"/><circle cx="12" cy="12.8" r="3.2"/>',
    ritmo: '<path d="M4.5 17.5a8.5 8.5 0 1 1 15 0"/><path d="m12 14.5 3.6-4.8"/><circle cx="12" cy="14.5" r="1.2"/>',
    sale: '<path d="M7 17 17 7M9 7h8v8"/>',
    entra: '<path d="M17 7 7 17M15 17H7V9"/>',
    luego: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    reglas: '<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
    recibo: '<path d="M6 3.5h12v17l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5v-17Z"/><path d="M9 8h6M9 11.5h6"/>',
    banco: '<path d="M4 9.5 12 4.5l8 5H4Z"/><path d="M6.5 12v5M12 12v5M17.5 12v5M4 20h16"/>',
    idea: '<path d="M9 17.5c0-2-3-3.5-3-7a6 6 0 0 1 12 0c0 3.5-3 5-3 7H9Z"/><path d="M10 20.5h4"/>',
    copia: '<rect x="4" y="4.5" width="16" height="5" rx="1.5"/><path d="M5.5 9.5v8.5a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5V9.5M10 13h4"/>',
    nube: '<path d="M7 18.5a4.2 4.2 0 0 1-.4-8.4 5.6 5.6 0 0 1 10.8-1A4.7 4.7 0 0 1 17 18.5H7Z"/>',
    campana: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15l1.5-2Z"/><path d="M10 21h4"/>',
    mano: '<path d="M12 20.5S4 15.8 4 9.8A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 8 2.2c0 6-8 10.7-8 10.7Z"/>',
    ia: '<path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-6l-4.5 4v-4H7a2.5 2.5 0 0 1-2.5-2.5v-7Z"/><path d="M8.5 9.2h7M8.5 12.2h4.5"/>',
  };
  const ico = (n) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ""}</svg>`;
  /** Una opción de menú: icono, qué es, para qué sirve y flecha. `attrs`: data-act y lo que necesite */
  const opcion = (icono, attrs, t, s) => `<button type="button" class="more-item" ${attrs}><span class="mi-ico">${ico(icono)}</span><span>${t}${s ? `<small>${s}</small>` : ""}</span>${ico("chev")}</button>`;

  const GR = {
    personales: { n: "Personales", c: "var(--f-personales)" },
    emergencia: { n: "Emergencia", c: "var(--f-emergencia)" },
    objetivos: { n: "Objetivos", c: "var(--f-objetivos)" },
    inversion: { n: "Inversión", c: "var(--f-inversion)" },
    comun: { n: "Cuenta común", c: "var(--f-comun)" },
    ninos: { n: "Niños", c: "var(--f-ninos)" },
  };
  const COLOR_CUENTA = { personalA: GR.personales.c, personalB: GR.personales.c, comun: GR.comun.c, emergencia: GR.emergencia.c, objetivos: GR.objetivos.c, inversion: GR.inversion.c };
  const COLOR_FONDO = { fondoPersonalMiembroA: GR.personales.c, fondoPersonalMiembroB: GR.personales.c, fondoEmergencia: GR.emergencia.c, fondoObjetivos: GR.objetivos.c, fondoInversion: GR.inversion.c };

  /* ---------------- almacenamiento ---------------- */
  const LS = {
    ok() { try { const k = "sff4.__t"; localStorage.setItem(k, "1"); localStorage.removeItem(k); return true; } catch (e) { return false; } },
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* sin almacenamiento */ } },
  };
  const K = { real: "sff4.datos", ej: "sff4.ejemplo", ejId: "sff4.ejemploId", modo: "sff4.modo", ui: "sff4.ui", pend: "sff4.pendiente", copia: "sff4.ultimaCopia", firma: "sff4.firmaArchivo", archivo: "sff4.archivo", snap: "sff4.copiaArchivo" };
  const leerJSON = (id) => { const el = doc.getElementById(id); return el ? el.textContent : "{}"; };
  const DATA_INICIAL = leerJSON("datos-iniciales");
  // ejemplos ficticios: una lista de familias (o uno solo en archivos antiguos)
  const EJEMPLOS = (() => { try { const x = JSON.parse(leerJSON("datos-ejemplo")); return Array.isArray(x) ? x : [{ id: "marta", nombre: "Ejemplo", etiqueta: "", desc: "", datos: x }]; } catch (e) { return []; } })();
  const ejemploActual = () => EJEMPLOS.find((x) => x.id === S.ejId) || EJEMPLOS.find((x) => x.id === "marta") || EJEMPLOS[0] || { id: "marta", nombre: "Ejemplo", datos: {} };
  const claveEj = (id) => (id === "marta" ? K.ej : `${K.ej}.${id}`);
  const HAY_INICIAL = DATA_INICIAL.trim() !== "null" && DATA_INICIAL.trim() !== "";
  const GUARDADO_INICIAL = (() => { try { return HAY_INICIAL ? String(JSON.parse(DATA_INICIAL).guardadoEn || "") : ""; } catch (e) { return ""; } })();
  /**
   * El archivo que va dentro de la app es más nuevo que la copia de este navegador:
   * pasa al actualizar el artifact con un archivo nuevo. Se ofrece juntarlo (no se sustituye nada sin preguntar).
   */
  function inicialMasNuevo() {
    if (S.modo !== "real" || !HAY_INICIAL || !GUARDADO_INICIAL) return false;
    if (LS.get("sff4.inicialVisto") === GUARDADO_INICIAL) return false;
    const txt = LS.get(K.real);
    if (!txt) return false;
    let gl = "";
    try { gl = String(JSON.parse(txt).guardadoEn || ""); } catch (e) { return false; }
    return GUARDADO_INICIAL > gl;
  }

  const S = {
    modo: "real", datos: null, A: null, ruta: "resumen",
    ui: { tema: "oscuro", rango: "3a", anio: null, quien: "", vista: "sencilla" },
    reg: null, regRes: null, imp: null, anx: null, dom: null, ordDraft: null,
    importar: null, sinCopiar: false, almacen: true, notasCarga: [], mounts: [], obs: [], dl: null, estEdit: null,
  };

  function leerSlot(modo) {
    const d = leerSlot0(modo);
    S.ultimoSerial = JSON.stringify(C.serializar(d));
    return d;
  }
  function leerSlot0(modo) {
    const txt = LS.get(modo === "ejemplo" ? claveEj(ejemploActual().id) : K.real);
    if (txt) { try { return C.normalizar(txt).datos; } catch (e) { /* copia local dañada: se usa la inicial */ } }
    if (modo !== "ejemplo" && !HAY_INICIAL) return C.vacio();
    const r = C.normalizar(modo === "ejemplo" ? JSON.stringify(ejemploActual().datos) : DATA_INICIAL);
    if (modo === "real") S.notasCarga = r.notas;
    return r.datos;
  }
  /* ---------- deshacer: antes de cada cambio se guarda cómo estaban los datos (los 15 últimos) ---------- */
  const claveDeshacer = () => `sff4.deshacer.${S.modo === "ejemplo" ? "ej." + ejemploActual().id : "real"}`;
  function pilaDeshacer() { try { const x = JSON.parse(LS.get(claveDeshacer()) || "[]"); return Array.isArray(x) ? x : []; } catch (e) { return []; } }
  function guardarPila(p) {
    while (p.length > 15) p.shift();
    while (p.length) { if (LS.set(claveDeshacer(), JSON.stringify(p))) return; p.shift(); }
    LS.del(claveDeshacer());
  }
  function apuntarDeshacer(antes, desc) {
    if (!antes) return;
    const p = pilaDeshacer();
    p.push({ t: Date.now(), desc: desc || "Cambio", datos: antes });
    guardarPila(p);
  }
  function deshacer(i) {
    if (bloqueadoPorViaje()) return;
    const p = pilaDeshacer();
    if (!p.length) { toast("No hay nada que deshacer"); return; }
    const idx = i != null && i >= 0 && i < p.length ? i : p.length - 1;
    const x = p[idx];
    let d;
    try { d = C.normalizar(x.datos).datos; } catch (e) { toast("No se ha podido deshacer"); return; }
    guardarPila(p.slice(0, idx));
    S.datos = d;
    S.reg = null; S.regRes = null;
    persistir(true);
    recalcular();
    pintarShell();
    render();
    toast(`Deshecho: ${x.desc}`);
  }
  /* Viaje en el tiempo (solo ejemplo): S.datos pasa a ser una vista de solo lectura */
  const enViaje = () => !!S.viaje;
  const datosCompletos = () => (S.viaje ? S.datosGuard : S.datos);
  const hoyVista = () => (S.viaje ? `${S.viaje}-20` : C.hoyISO());
  const viajeFuturo = () => !!S.viaje && S.viaje > C.ymDe(C.hoyISO());
  function viajar(ym) {
    const full = datosCompletos();
    const hoyMes = C.ymDe(C.hoyISO());
    if (!ym || ym === hoyMes) { S.viaje = null; S.datos = full; S.datosGuard = null; }
    else if (ym < hoyMes) { S.viaje = ym; S.datosGuard = full; S.datos = C.vistaEnFecha(full, `${ym}-20`); }
    else { S.viaje = ym; S.datosGuard = full; S.datos = C.vistaFutura(full, ym, C.hoyISO()); }
    S.reg = null; S.regRes = null; S.ordDraft = null; S.ui.mesRecibos = null; S.ui.anio = null;
    recalcular();
    pintarShell();
    render(true);
  }
  function bloqueadoPorViaje() {
    if (!enViaje()) return false;
    toast(viajeFuturo() ? "Estás viendo el futuro: vuelve a hoy para cambiar datos" : "Estás viendo el pasado: vuelve a hoy para cambiar datos");
    return true;
  }
  function persistir(sinHistorial) {
    if (enViaje()) return;
    const ser = C.serializar(S.datos, S.ui.quien || undefined);
    const txt = JSON.stringify(ser);
    if (!sinHistorial && S.ultimoSerial && S.ultimoSerial !== txt) apuntarDeshacer(S.ultimoSerial, S.descCambio);
    S.descCambio = null;
    S.ultimoSerial = txt;
    LS.set(S.modo === "ejemplo" ? claveEj(ejemploActual().id) : K.real, txt);
    if (S.modo === "real") actualizarPendiente();
    if (S.modo === "real") avTrasGuardar();
  }
  /* Copia pendiente = lo que hay en la app es distinto de lo que tiene tu archivo (el último cargado o descargado) */
  function firmaDatos(d) { const o = C.serializar(d); delete o.guardadoEn; delete o.guardadoPor; delete o.generadoPor; return C.hash(JSON.stringify(o)); }
  function actualizarPendiente() {
    // con el guardado automático, lo pendiente es lo que difiere de la última copia subida
    if (syActivo()) { const b = syBase(); S.sinCopiar = !b || syFirma(datosCompletos()) !== syFirma(b); if (S.sinCopiar) LS.set(K.pend, "1"); else LS.del(K.pend); return; }
    const f = LS.get(K.firma);
    S.sinCopiar = f == null ? true : firmaDatos(datosCompletos()) !== f;
    // diseño sencillo: si ya no queda ningún cambio en la lista, no hay nada que guardar
    if (S.sinCopiar) { const l = cambiosSinGuardar(); if (l && !l.length) S.sinCopiar = false; }
    if (S.sinCopiar) LS.set(K.pend, "1"); else LS.del(K.pend);
  }
  function recordarArchivo(datos, nombre) {
    LS.set(K.firma, firmaDatos(datos));
    LS.set(K.snap, JSON.stringify(C.serializar(datos)));
    if (nombre && /\.json$/i.test(nombre)) LS.set(K.archivo, nombreBase(nombre));
  }
  /* Nombre del archivo sin la marca de fecha y hora ni el «(3)» que añade el iPhone al repetir descargas */
  function nombreBase(nombre) {
    return String(nombre || "").replace(/\s*\(\d+\)(?=\.json$)/i, "").replace(/_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}(?=\.json$)/i, "");
  }
  /* Marca de fecha y hora para el nombre del archivo: 2026-11-25_17-02-33 (sin «:», que el iPhone no admite) */
  function marcaHora(d) {
    d = d || new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}`;
  }
  const guardarUI = () => LS.set(K.ui, JSON.stringify(S.ui));
  function recalcular() { S.A = C.analizar(S.datos, hoyVista()); }
  function cambiar(fn, msg) {
    if (bloqueadoPorViaje()) { render(); return; }
    S.descCambio = msg || "Cambio";
    fn(S.datos);
    S.datos.guardadoEn = C.nowISO();
    persistir();
    recalcular();
    pintarShell();
    render();
    // diseño sencillo: solo un «Guardado» pequeño de 1 segundo (se revisa y se descarta en «Guardar cambios», arriba)
    if (msg) toast("Guardado", null, 1000);
  }

  /* ---------------- tema ---------------- */
  function aplicarTema() {
    const t = S.ui.tema;
    let m = t === "claro" ? "light" : t === "oscuro" ? "dark" : null;
    if (!m) {
      const host = root.getAttribute("data-theme");
      m = host === "light" || host === "dark" ? host : (window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
    }
    root.setAttribute("data-sff", m);
    root.setAttribute("data-estilo", estiloActual());
    const barra = $('meta[name="theme-color"]');
    if (barra) barra.setAttribute("content", getComputedStyle(root).getPropertyValue("--bg").trim() || "#0b0e13");
  }
  /** Estilos de la app (Ajustes › Aspecto). Los colores, la letra y las formas de cada uno están en styles.css */
  const ESTILOS = [
    ["menta", "Menta", "El de siempre: verde, tranquilo, títulos con letra de libro"],
    ["papel", "Papel", "Un cuaderno de cuentas: crema, tinta azul y esquinas rectas"],
    ["mar", "Mar", "Azul y redondeado, con títulos gruesos y sin bordes"],
    ["barro", "Barro", "Cálido, en tonos teja y arena"],
    ["nitido", "Nítido", "Letra más grande y el máximo contraste"],
  ];
  const estiloActual = () => (ESTILOS.some((e) => e[0] === S.ui.estilo) ? S.ui.estilo : "menta");
  const temaObs = new MutationObserver(() => { if (S.ui.tema === "sistema") aplicarTema(); });
  temaObs.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  // en «Automático», si el móvil pasa de claro a oscuro con la app abierta, cambia al momento
  if (window.matchMedia) { const mq = matchMedia("(prefers-color-scheme: light)"); if (mq.addEventListener) mq.addEventListener("change", () => { if (S.ui.tema === "sistema") aplicarTema(); }); }

  /* ---------------- rutas ---------------- */
  const RUTAS = {
    resumen: { t: "Resumen", f: () => vResumen() },
    "este-mes": { t: "Este mes", f: () => vMes() },
    registrar: { t: "Foto de saldos", f: () => vRegistrar() },
    metas: { t: "Metas", f: () => vMetas() },
    extraordinarios: { t: "Movimientos", f: () => vExtra() },
    patrimonio: { t: "Patrimonio", f: () => vPatrimonio() },
    ahorro: { t: "Ahorro", f: () => vAhorro() },
    ninos: { t: "Niños", f: () => vNinos() },
    configuracion: { t: "Configuración", f: () => vConfig() },
    datos: { t: "Datos y copias", f: () => vDatos() },
    cierre: { t: "Cierre de mes", f: () => vCierre() },
    asistente: { t: "Asistente", f: () => vAsistente() },
    ysi: { t: "¿Y si…?", f: () => vYsi() },
  };
  const MAS = ["metas", "ninos", "patrimonio", "ahorro", "configuracion", "datos"];
  const ALIAS = { imprevistos: "extraordinarios", "gastos-extra": "extraordinarios", ingresos: "extraordinarios", transferencias: "extraordinarios", evolucion: "patrimonio" };
  const rutaHash = () => { let h = (location.hash || "").replace(/^#\/?/, ""); if (h === "ingresos" || h === "transferencias") S.ui.extraTab = h; h = ALIAS[h] || h; return RUTAS[h] ? h : INICIO; };
  function ir(r) {
    const tab = r === "ingresos" ? "ingresos" : r === "transferencias" ? "transferencias" : r === "imprevistos" || r === "gastos-extra" ? "gastos" : null;
    if (tab) S.ui.extraTab = tab;
    r = ALIAS[r] || r;
    if (!RUTAS[r]) r = INICIO;
    const alVolverAj = S.volverAjustes && r === "ajustes" && S.ajY != null;
    const yAj = S.ajY;
    if (r !== "ajustes") { if (!S.volverSig) S.ajY = null; } else S.ajY = null;
    S.volverAjustes = !!S.volverSig && r !== "ajustes"; S.volverSig = false;
    if (!S.cfgSig) S.cfgSolo = null; S.cfgSig = false;
    cerrarSheet(true);
    if (GU.el) guiaCerrar();
    // al entrar en «Mi mes» (o tocar otra vez su pestaña), el calendario vuelve al mes en curso
    if (r === "mimes" && (S.ruta !== r || S.calMes)) { S.calMes = null; if (S.ruta === r) { render(); window.scrollTo(0, 0); return; } }
    if (S.ruta === r) { if (tab) render(); window.scrollTo(0, 0); return; }
    S.ruta = r;
    try { if (location.hash !== "#" + r) history.replaceState(null, "", "#" + r); } catch (e) { /* hash no disponible */ }
    pintarShell();
    render(true);
    window.scrollTo(0, alVolverAj ? yAj : 0);
    if (alVolverAj) [60, 200].forEach((ms) => setTimeout(() => { if (S.ruta === "ajustes") window.scrollTo(0, yAj); }, ms));
    irAncla();
  }
  function irAncla() {
    if (!S.irA) return;
    const t = doc.getElementById(S.irA);
    S.irA = null;
    if (t) requestAnimationFrame(() => t.scrollIntoView({ block: "start" }));
  }

  /* ---------------- shell ---------------- */
  function pintarShell() {
    $$("[data-nav]").forEach((a) => {
      const r = a.getAttribute("data-nav");
      const on = r === grupoDe(S.ruta);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    const N = S.A.nombres;
    $$("[data-familia]").forEach((el) => (el.textContent = `${N.A} y ${N.B}`));
    // la pestaña «Más» muestra la sección en la que estás
    const CORTO = { metas: ["metas", "Metas"], ninos: ["ninos", "Niños"], patrimonio: ["patrimonio", "Patrim."], ahorro: ["ahorro", "Ahorro"], configuracion: ["configuracion", "Ajustes"], datos: ["datos", "Datos"] };
    $$(".tab[data-nav=mas]").forEach((b) => { const c = CORTO[S.ruta]; b.innerHTML = `<span class="ico-wrap">${ico(c ? c[0] : "mas")}</span>${c ? c[1] : "Más"}`; });
    const pills = [];
    if (S.modo === "ejemplo") pills.push(`<a class="pill accent" href="#datos" data-act="ir" data-r="datos"><span class="dot"></span>Ejemplo</a>`);
    if (S.modo === "real" && S.sinCopiar) pills.push(`<button type="button" class="pill warn" data-act="guardar-cambios" title="Ver lo que has cambiado y guardarlo"><span class="dot"></span><span>Guardar<span class="pill-t"> cambios</span></span></button>`);
    { const sp = syPildora(); if (sp) pills.push(sp); }
    pills.unshift(`<button type="button" class="pill pill-guia" data-act="guia" aria-label="Guía de esta pantalla" title="Guía de esta pantalla">?</button>`);
    pills.unshift(`<a class="pill pill-ia${S.ruta === "asistente" ? " accent" : ""}" href="#asistente" data-act="ia-alternar" aria-label="${S.ruta === "asistente" ? "Cerrar el asistente y volver" : "Asistente"}" title="Asistente"${S.ruta === "asistente" ? ' aria-current="page"' : ""}>${ico("ia")}</a>`);
    $$("[data-pills]").forEach((el) => (el.innerHTML = pills.join("")));
  }

  function limpiarGraficas() {
    S.obs.forEach((o) => o.disconnect());
    S.obs = [];
    S.mounts = [];
    ocultarHtip();
  }
  function render(anim) {
    C.fijarBancos(S.datos);
    doc.body.setAttribute("data-ruta", S.ruta);
    limpiarGraficas();
    const v = $("#view");
    let html;
    try { html = RUTAS[S.ruta].f(); if (S.volverAjustes && !/^aj-/.test(S.ruta) && S.ruta !== "ajustes") html = `<div class="nv-col aj-volver"><button type="button" class="btn small ghost" data-act="ir" data-r="ajustes">${ico("left")}Ajustes</button></div>` + html; }
    catch (e) { console.error(e); html = `<div class="card"><p class="err">Algo ha fallado al pintar esta pantalla: ${esc(e.message)}</p></div>`; }
    v.innerHTML = banners() + html;
    verPestana();
    if (anim) { v.classList.remove("enter"); void v.offsetWidth; v.classList.add("enter"); }
    S.mounts.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
  }
  function banners() {
    const out = [];
    if (S.modo === "ejemplo") { const ej = ejemploActual(); out.push(`<div class="banner">${ico("info")}<span>Estáis viendo un ejemplo: <b>${esc(ej.nombre)}</b>. Vuestros datos no se tocan.</span><span class="sp"></span>${EJEMPLOS.length > 1 ? `<button class="btn small" data-act="ejemplo-elegir">Cambiar</button>` : ""}<button class="btn small" data-act="ejemplo-off">Volver a mis datos</button></div>`); }
    if (S.ruta !== "asistente" && (enViaje() || (completa() && ["resumen", "patrimonio", "ahorro", "ahorros"].includes(S.ruta)))) out.push(barraTiempo());
    if (inicialMasNuevo()) { const f = new Date(GUARDADO_INICIAL); out.push(`<div class="banner">${ico("info")}<span>Dentro de la app hay un archivo más nuevo que lo guardado en este navegador (del ${esc(f.toLocaleString("es-ES", { dateStyle: "medium", timeStyle: "short" }))}). Júntalo para ver lo último; no se pierde nada de lo vuestro.</span><span class="sp"></span><button class="btn small primary" data-act="inicial-juntar">Juntar</button><button class="btn small" data-act="inicial-ignorar">Ahora no</button></div>`); }
    if (!S.almacen) out.push(`<div class="banner" style="background:color-mix(in srgb,var(--warn) 14%,transparent)">${ico("alert")}<span>Este navegador no guarda datos entre visitas. Copia tus datos antes de cerrar.</span></div>`);
    return out.join("");
  }

  /* ---------------- barra de tiempo ---------------- */
  function opcionesTiempo() {
    const full = datosCompletos();
    const hoyMes = C.ymDe(C.hoyISO());
    const primero = full.estados.length ? C.ymDe(full.estados[0].fecha) : hoyMes;
    const ult = C.ultimoEstado(full);
    const horizonte = (full.ajustes && full.ajustes.mesesAProyectar) || 36;
    const fin = ult ? C.addMonths(C.mesBaseDeFecha(ult.fecha), Math.min(horizonte, 60)) : hoyMes;
    const out = [];
    for (let m = primero; m <= fin; m = C.addMonths(m, 1)) out.push(m);
    if (!out.includes(hoyMes)) out.push(hoyMes);
    return out.sort();
  }
  function barraTiempo() {
    const ops = opcionesTiempo();
    const hoyMes = C.ymDe(C.hoyISO());
    const actual = S.viaje || hoyMes;
    const i = ops.indexOf(actual);
    const futuro = viajeFuturo();
    const etq = (m) => (m === hoyMes ? `Hoy (${C.mesCorto(m)})` : `${C.mesLargo(m)}${m > hoyMes ? " · plan" : ""}`);
    const estado = !S.viaje ? "" : futuro ? `<span class="tiempo-n">Futuro según el plan: lo que aún no ha pasado sale de la previsión y los gastos previstos se dan por hechos. Solo lectura.</span>` : `<span class="tiempo-n">Pasado: solo lo medido y guardado hasta el 20 de ${C.mesLargo(S.viaje)}. Solo lectura.</span>`;
    return `<div class="tiempo ${S.viaje ? (futuro ? "futuro" : "pasado") : ""}" role="group" aria-label="Viajar en el tiempo">
      <div class="tiempo-fila"><button type="button" class="icon-btn" data-act="viaje-paso" data-d="-1" ${i > 0 ? "" : "disabled"} aria-label="Mes anterior">${ico("left")}</button>
      <label class="tiempo-sel"><span class="tiempo-l">${S.viaje ? (futuro ? "Viendo el futuro" : "Viendo el pasado") : "Ver como en"}</span><select class="input" data-viaje aria-label="Mes que quieres ver">${ops.map((m) => `<option value="${m === hoyMes ? "" : m}" ${m === actual ? "selected" : ""}>${etq(m)}</option>`).join("")}</select></label>
      <button type="button" class="icon-btn" data-act="viaje-paso" data-d="1" ${i < ops.length - 1 ? "" : "disabled"} aria-label="Mes siguiente" style="transform:scaleX(-1)">${ico("left")}</button>
      ${S.viaje ? `<button type="button" class="btn small primary" data-act="viaje-hoy">Volver a hoy</button>` : ""}</div>${estado}</div>`;
  }

  /* ---------------- piezas comunes ---------------- */
  const head = (kicker, titular, lede) => `<header class="page-head">${kicker ? `<p class="kicker">${kicker}</p>` : ""}<h1 class="headline">${titular}</h1>${lede ? `<p class="lede">${lede}</p>` : ""}</header>`;
  const cardHead = (t, s, extra) => `<div class="card-head"><div><h2 class="h2">${t}</h2>${s ? `<p class="sub">${s}</p>` : ""}</div>${extra || ""}</div>`;
  const meter = (p, c) => `<div class="meter" style="--c:${c}"><i style="width:${Math.max(0, Math.min(100, p * 100)).toFixed(1)}%"></i></div>`;
  const fold = (t, body, open) => `<details class="fold"${open ? " open" : ""}><summary>${ico("chev")}${t}</summary><div class="fold-b">${body}</div></details>`;
  const legend = (items) => `<ul class="legend">${items.map((i) => `<li><span class="sw ${i.cls || ""}" style="--c:${i.c}"></span>${esc(i.n)}</li>`).join("")}</ul>`;
  function avisoHTML(a, i, max) {
    const icn = a.nivel === "accion" ? "arrow" : a.nivel === "atencion" ? "alert" : a.nivel === "ok" ? "check" : "info";
    const ls = a.lineas || [];
    const corte = typeof max === "number" && ls.length > max + 1 ? max : ls.length;
    const conBtn = (ls.some((l) => l.act) || (a.botones || []).length) && !enViaje();
    const lin = ls.length ? `<ul class="lineas">${ls.slice(0, corte).map((l) => `<li><span>${esc(l.t)}</span><span>${esc(l.v)}${l.d != null && Math.round(l.d) !== 0 ? ` · ${deltaHTML(l.d)}` : ""}</span>${conBtn && l.act ? `<button type="button" class="btn small li-btn" data-act="${l.act}" data-ref="${esc(l.ref || "")}">${ico("check")}${esc(l.btn || "Hecho")}</button>` : ""}</li>`).join("")}${corte < ls.length ? `<li><span>y ${ls.length - corte} más</span><span></span></li>` : ""}</ul>` : "";
    const bts = conBtn && (a.botones || []).length ? `<div class="btn-row" style="margin-top:10px">${a.botones.map((b) => `<button type="button" class="btn small${b.primary ? " primary" : ""}" data-act="${b.act}" data-ref="${esc(b.ref || "")}">${b.primary ? ico("check") : ""}${esc(b.t)}</button>`).join("")}</div>` : "";
    const inner = `<span class="ic">${ico(icn)}</span><div><div class="aviso-t">${esc(a.titulo)}</div><div class="aviso-x">${esc(a.texto || "")}</div>${lin}${bts}</div>`;
    if (a.ruta && a.ruta !== S.ruta && !conBtn) return `<a class="aviso ${a.nivel}" href="#${a.ruta}" data-act="ir" data-r="${a.ruta}" data-i="${i}">${inner}<span class="chev">${ico("chev")}</span></a>`;
    return `<div class="aviso ${a.nivel}">${inner}<span></span></div>`;
  }
  /** El mismo aviso, plegado: el título siempre a la vista; al tocarlo, qué pasa y qué hacer */
  function avisoPlegado(a, i) {
    const icn = a.nivel === "accion" ? "arrow" : a.nivel === "atencion" ? "alert" : a.nivel === "ok" ? "check" : "info";
    const ls = a.lineas || [];
    const conBtn = (ls.some((l) => l.act) || (a.botones || []).length) && !enViaje();
    const lin = ls.length ? `<ul class="lineas">${ls.map((l) => `<li><span>${esc(l.t)}</span><span>${esc(l.v)}${l.d != null && Math.round(l.d) !== 0 ? ` · ${deltaHTML(l.d)}` : ""}</span>${conBtn && l.act ? `<button type="button" class="btn small li-btn" data-act="${l.act}" data-ref="${esc(l.ref || "")}">${ico("check")}${esc(l.btn || "Hecho")}</button>` : ""}</li>`).join("")}</ul>` : "";
    const bts = conBtn ? (a.botones || []).map((b) => `<button type="button" class="btn small${b.primary ? " primary" : ""}" data-act="${b.act}" data-ref="${esc(b.ref || "")}">${b.primary ? ico("check") : ""}${esc(b.t)}</button>`).join("") : "";
    const irA = a.ruta && a.ruta !== S.ruta ? `<button type="button" class="btn small" data-act="ir" data-r="${a.ruta}">${AV_IR[a.ruta] || "Ver"}</button>` : "";
    return `<details class="aviso avp ${a.nivel}" data-i="${i}"><summary><span class="ic">${ico(icn)}</span><span class="aviso-t">${esc(a.titulo)}</span>${ico("chev")}</summary><div class="avp-b"><p class="aviso-x">${esc(a.texto || "")}</p>${lin}${bts || irA ? `<div class="btn-row">${bts}${irA}</div>` : ""}</div></details>`;
  }
  const AV_IR = { "este-mes": "Ver las transferencias", metas: "Ver las metas", ahorro: "Ver el plan", configuracion: "Ir a nuestras reglas", registrar: "Hacer la foto de saldos", extraordinarios: "Ver los movimientos" };
  const nombreGrupo = (k) => GR[k].n;
  const MESES_L = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const MESES_C = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const PERIODO_TXT = { 1: "Mensual", 2: "Cada 2 meses", 3: "Trimestral", 4: "Cada 4 meses", 6: "Semestral", 12: "Anual" };
  function mesesDeCargo(cada, primer) {
    const out = [];
    for (let m = 1; m <= 12; m++) if ((((m - primer) % cada) + cada) % cada === 0) out.push(m);
    return out;
  }
  function periodoTxt(x) {
    const cada = x.cadaMeses || 1;
    if (cada === 1) return "Mensual";
    if (cada === 12) return `Anual, en ${MESES_L[(x.primerMes || 1) - 1]}`;
    return `${PERIODO_TXT[cada]} (${mesesDeCargo(cada, x.primerMes || 1).map((m) => MESES_C[m - 1]).join(", ")})`;
  }
  const deltaHTML = (d) => (Math.round(d) === 0 ? "" : `<b class="${d > 0 ? "delta-pos" : "delta-neg"}">${d > 0 ? "+" : "−"}${eur(Math.abs(d))}</b>`);
  const impDom = (x) => `${x.importeTipo === "aproximado" ? "≈ " : ""}${eur2(x.importe)}`;
  const pagasTxt = (l) => (l && l.length ? l.map((x) => `${MESES_C[x.mes - 1]} ${eur(x.importe)}`).join(" · ") : "Ninguna (o prorrateadas)");
  const pagasDeMes = (P, mesNum) => {
    const pe = P.pagasExtra || {};
    const out = [];
    [["A", pe.miembroA], ["B", pe.miembroB]].forEach(([m, l]) => (l || []).forEach((x) => { if (x.mes === mesNum) out.push({ miembro: m, importe: x.importe }); }));
    return out;
  };

  /** Lista de familias de ejemplo: cada una con su historia */
  function cardEjemplos() {
    if (!EJEMPLOS.length) return "";
    const act = S.modo === "ejemplo" ? ejemploActual().id : null;
    const filas = EJEMPLOS.map((x) => {
      const n = (x.datos.estados || []).length;
      return `<div class="row ejemplo-row${x.id === act ? " actual" : ""}"><div><div class="row-t">${esc(x.nombre)} <span class="tag">${esc(x.etiqueta || "")}</span></div><div class="row-s">${esc(x.desc || "")} ${n} fotos de saldos.</div></div>${x.id === act ? `<span class="tag ok-t">Viendo</span>` : `<button class="btn small" data-act="ejemplo-on" data-id="${esc(x.id)}">Ver</button>`}</div>`;
    }).join("");
    return `<section class="card" id="sec-ejemplos">${cardHead("Familias de ejemplo", "Datos ficticios para ver la app con distintas historias. Cada uno se guarda aparte y no mezcla nada con vuestros datos.")}<div class="rows">${filas}</div></section>`;
  }
  function vVacio() {
    const sinAnexo = S.datos.anexo.length === 0;
    return head("Empezar", sinAnexo ? "Primero, vuestras reglas" : "Haced la primera foto de saldos", "La app necesita vuestras reglas (sueldos y gastos) y una primera foto de los saldos. También puedes cargar una copia o ver el ejemplo.") +
      `<div class="card stack-l"><div class="rows">
        <button class="row" data-act="${sinAnexo ? "anexo-nueva" : "ir"}" data-r="configuracion"><div><div class="row-t">1 · Apuntar vuestras reglas</div><div class="row-s">${sinAnexo ? "Nóminas, gasto familiar, objetivos" : "Hecho"}</div></div><span class="row-v">${ico("chev")}</span></button>
        <button class="row" data-act="ir" data-r="registrar"><div><div class="row-t">2 · Hacer la foto de saldos</div><div class="row-s">Huchas y cuentas del día a día</div></div><span class="row-v">${ico("chev")}</span></button>
        <button class="row" data-act="ir" data-r="datos"><div><div class="row-t">O carga una copia</div><div class="row-s">Pega o abre tu archivo .json</div></div><span class="row-v">${ico("chev")}</span></button>
      </div></div>${cardEjemplos()}`;
  }

  /* ================= RESUMEN ================= */
  function vResumen() {
    const A = S.A;
    if (A.vacio) return vVacio();
    const N = A.nombres;
    const ult = A.ini.ultimo;
    const F = E.FASES;
    const hito = A.proximoHito;
    let titular;
    if (hito) titular = `${hito.nombre} en ${C.mesLargo(hito.mes)}`;
    else if (A.fase === F.FASE3) titular = `Todo cubierto: ${eur(A.capacidad)} al mes para objetivos e inversión`;
    else titular = `Etapa ${A.faseInfo.n}: ${A.faseInfo.nombre.toLowerCase()}`;
    const lede = `Etapa ${A.faseInfo.n} de 3: ${A.faseInfo.nombre.toLowerCase()}. Última foto de saldos el ${C.fechaLarga(ult.fecha)}.`;

    // KPI patrimonio (con el efecto de la bolsa aparte)
    const posteriores = A.ini.posteriores;
    const restaPost = C.r2(A.patrimonioMedido - A.patrimonio);
    const inv = A.inversion;
    let s1 = A.deltaPrevio != null ? `<b class="${A.deltaPrevio >= 0 ? "delta-pos" : "delta-neg"}">${eur(A.deltaPrevio, { signo: true })}</b> desde el ${C.fechaCorta(A.previo.fecha)}` : `En huchas, medido el ${C.fechaCorta(ult.fecha)}`;
    if (posteriores.length && restaPost > 0) s1 += ` · −${eur(restaPost)} de gastos extra posteriores`;
    if (inv.conocido && Math.abs(inv.resultado) >= 1) s1 += `<br>De ello, <b>${eur(inv.resultado, { signo: true })}</b> por la bolsa`;
    s1 += `<br>Además, ${eur(A.operativasTotal)} en cuentas del día a día`;
    const k1 = kpi("Patrimonio en huchas", eur(A.patrimonio), s1, "", "hero");
    // KPI fase + próximo hito
    const fi = A.faseInfo;
    const mismaFase = hito && ((fi.n === 1 && /^Colchones/.test(hito.nombre)) || (fi.n === 2 && /^Hucha de emergencia/.test(hito.nombre)));
    const hitoTxt = hito ? `<br>${mismaFase ? "Completa" : esc(hito.nombre)} en <b>${C.mesCorto(hito.mes)}</b> (${meses(hito.k)})` : A.fase === F.FASE3 ? "" : `<br>No se completa en ${A.horizonte} meses`;
    const k2 = kpi("Etapa actual", `Etapa ${fi.n}<small>de 3</small>`, (fi.meta ? `${fi.nombre}: <b>${eur(fi.actual)}</b> de ${eur(fi.meta)}` : fi.nombre) + hitoTxt, meter(fi.progreso, "var(--accent)"));
    // KPI cobertura
    const k3 = kpi("Emergencia cubre", `${fmt1(A.cobertura)}<small>meses</small>`, `Objetivo ${A.coberturaObjetivo} meses · ${eur(A.objetivoEmergencia)}`, meter(A.coberturaObjetivo ? A.cobertura / A.coberturaObjetivo : 0, GR.emergencia.c));
    // KPI capacidad
    const pm = A.primerMes;
    const persMes = pm ? pm.aportacionPersonalA + pm.aportacionPersonalB : 0;
    const pagasTxtKpi = A.pagasAnuales && A.pagasAnuales.total > 0 ? `<br>Más <b>${eur(A.pagasAnuales.total)}</b> al año en pagas extra` : "";
    const a12 = A.ahorro12;
    const realTxt = a12 && a12.n ? `<br>De verdad: <b>${pctEnt(a12.pct)}</b> de lo que entra (${a12.n === 1 ? "último mes" : `últimos ${a12.n} meses`})` : "";
    const k4 = kpiLink("Capacidad de ahorro", `${eur(A.capacidad)}<small>/mes</small>`, (persMes > 0 ? `<b>${eur(persMes)}</b> a colchones y <b>${eur(A.capacidad - persMes)}</b> al resto` : `Nóminas ${eur(A.ingresos)} menos gasto y dinero personal`) + pagasTxtKpi + realTxt, `data-act="ir-ahorro"`);
    let kNin = "";
    if ((A.ninos || []).length) {
      const filaN = (r) => `<button type="button" class="kpi-fila" data-act="ir" data-r="ninos"><span class="kpi-fila-m">${esc(r.nino.nombre)}</span><span class="kpi-fila-v num">${eur(r.valor ? r.valor.valor : r.aportado.total)}</span><span class="kpi-fila-s">${r.valor ? `Vale · aportado ${eur(r.aportadoAlValor)}${r.resultado ? ` · <span class="${r.resultado >= 0 ? "delta-pos" : "delta-neg"}">${eur(r.resultado, { signo: true })}</span>` : ""}` : r.empezado ? "Aportado (aún sin valor apuntado)" : `Empieza en ${C.mesCorto(r.nino.inicio)}`}</span>${ico("chev")}</button>`;
      const mens = C.r2(A.ninos.reduce((a, r) => a + r.mensual, 0));
      kNin = `<div class="kpi kpi-dos kpi-ninos"><div class="kpi-l">Cuentas de los niños</div>${A.ninos.map(filaN).join("")}<div class="kpi-s">${eur(mens)} al mes desde la Cuenta común. No cuenta en vuestro patrimonio.</div></div>`;
    }
    // KPI frente al plan, sin la bolsa
    const pu = A.plan.ultimo;
    const p0 = A.plan.puntos[0];
    const cas = A.plan.cascada;
    let s5 = `Sin contar la bolsa, desde el ${p0 ? C.fechaCorta(p0.fecha) : "inicio"}`;
    if (cas) {
      const factores = [["Gastos extra", -cas.gastos], ["Ingresos extra", cas.ingresos], ["Sobró del día a día", cas.barrido], ["Pendiente de mover", -cas.pendiente], ["Sacado de los ahorros", -(cas.desvios || 0)], ["Ahorro extra", cas.ahorroExtra || 0]].filter((x) => Math.abs(x[1]) >= 1).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
      if (factores.length) s5 = `Sin contar la bolsa<br>${factores[0][0]}: <b>${eur(factores[0][1], { signo: true })}</b>`;
    }
    const k5 = pu
      ? kpiLink("Frente al plan", `<span class="${pu.dif >= 0 ? "delta-pos" : "delta-neg"}">${eur(pu.dif, { signo: true })}</span>`, s5, `data-act="ir-plan"`)
      : kpi("Frente al plan", "—", "Con la segunda foto de saldos verás si vais según el plan");
    // KPI inversión: rentabilidad
    let kInv;
    // horquilla: para la primera meta que tira de Inversión; si no hay, al final de la proyección
    const horq = () => {
      const prim = Object.values(C.riesgoMetas(S.datos, A)).sort((a, b) => a.mes.localeCompare(b.mes))[0];
      if (prim) return `<br>Para «${esc(prim.nombre)}» (${C.mesCorto(prim.mes)}): entre ${C.compacto(prim.malo)} y ${C.compacto(prim.bueno)} €; hacen falta ${C.compacto(prim.deInv)}`;
      const bk = C.bandaInversion(S.datos, A, 300);
      const fk = bk && bk.meses[bk.meses.length - 1];
      return fk ? `<br>En ${C.mesCorto(fk.mes)}: entre ${C.compacto(fk.malo)} y ${C.compacto(fk.bueno)} €` : "";
    };
    if (inv.valor <= 0 && inv.aportado <= 0) {
      const cf = A.cambioFase && A.cambioFase.fase === F.FASE3 ? ` Empieza en ${C.mesCorto(A.cambioFase.mes)}.` : "";
      kInv = kpi("Inversión", "—", `Aún sin dinero invertido.${cf}`);
    } else if (!inv.conocido) {
      kInv = kpiLink("Inversión", eur(inv.valor), `Apunta lo aportado en la foto de saldos para ver cómo va${horq()}`, `data-act="ir-banda"`);
    } else {
      const cls = inv.resultado > 0.5 ? "delta-pos" : inv.resultado < -0.5 ? "delta-neg" : "";
      kInv = kpiLink("Inversión rinde", `<span class="${cls}">${eur(inv.resultado, { signo: true })}</span><small class="${cls}">${pctTxt(inv.pct)}</small>`, `Vale <b>${eur(inv.valor)}</b> · aportado ${eur(inv.aportado)}${horq()}`, `data-act="ir-banda"`);
    }
    // KPI metas
    const M = A.metas;
    let kMet;
    if (!S.datos.metas.length) kMet = kpiLink("Metas", "—", "Vacaciones, coche, casa…", `data-act="ir" data-r="metas"`);
    else {
      const prox = M.porMeta.filter((x) => x.proxima).sort((a, b) => a.proxima.mes.localeCompare(b.proxima.mes))[0];
      const no = M.conFecha - M.aTiempo;
      const sub = (prox ? `Próxima: <b>${esc(prox.meta.nombre)}</b>, ${C.mesCorto(prox.proxima.mes)}` : "Sin metas pendientes") + (no ? `<br><span class="delta-neg">${no} no ${plural(no, "llega", "llegan")} a tiempo</span>` : M.conFecha ? "<br>Todas llegan a tiempo" : "");
      kMet = kpiLink("Metas a tiempo", M.conFecha ? `${M.aTiempo}<small>de ${M.conFecha}</small>` : "—", sub, `data-act="ir" data-r="metas"`, no ? "mal" : "");
    }
    // KPI: lo que sobró o se gastó de más el mes pasado, por cuenta
    const sb = A.sobrante;
    let kSob;
    if (sb) {
      const P0 = A.params;
      const mesSb = C.mesLargo(C.mesBaseDeFecha(sb.desde)).split(" de ")[0];
      const cls = (v) => (v > 0.5 ? "delta-pos" : v < -0.5 ? "delta-neg" : "");
      const filaC = (k) => `<div class="kpi-fila sin-ir"><span class="kpi-fila-m">${esc(C.nombreOperativa(k, P0))}</span><span class="kpi-fila-v num ${cls(sb.cuentas[k])}">${eur(sb.cuentas[k], { signo: true })}</span></div>`;
      const media = A.sobranteMedia != null && A.sobrantes.length > 1 ? `Media de los últimos ${Math.min(3, A.sobrantes.length)} meses: <b class="${cls(A.sobranteMedia)}">${eur(A.sobranteMedia, { signo: true })}</b>. ` : "";
      kSob = `<div class="kpi kpi-dos kpi-sob"><div class="kpi-l">${sb.total >= 0 ? "Os sobró" : "Gastasteis de más"} · ${sb.meses > 1 ? `media de ${sb.meses} meses` : mesSb}</div>
        <div class="kpi-v num ${cls(sb.total)}">${eur(sb.total, { signo: true })}<small>${sb.meses > 1 ? "/mes" : ""}</small></div>
        ${C.OPERATIVOS.map(filaC).join("")}
        ${sb.nomina && Math.abs(sb.nomina.total) + Math.abs(sb.nomina.A) >= 0.5 ? `<div class="kpi-s kpi-nom">Aparte, nóminas frente a vuestras reglas: ${["A", "B"].filter((m) => Math.abs(sb.nomina[m]) >= 0.5).map((m) => `${esc(A.nombres[m])} <b class="${cls(sb.nomina[m])}">${eur(sb.nomina[m], { signo: true })}</b>`).join(" · ")}. No cuenta como ahorro ni gasto.</div>` : ""}
        <div class="kpi-s">${media}Del ${C.fechaCorta(sb.desde)} al ${C.fechaCorta(sb.hasta)}, en ${BN.d}. Sin ingresos extra, gastos extra ni recibos que no son mensuales.</div></div>`;
    } else kSob = kpi("El mes pasado", "—", `Con la próxima foto de saldos verás cuánto os sobró o gastasteis de más en cada cuenta de ${BN.d}.`, "", "kpi-dos");

    // recibos del mes en curso y del siguiente, en la misma tarjeta
    const mesA = C.ymDe(A.hoy), mesB = C.addMonths(mesA, 1);
    const eqv = A.equivalenteRecibos;
    const media = C.r2(eqv.comun + eqv.personalA + eqv.personalB);
    const filaRec = (ym, actual) => {
      const rs = C.recibosMes(S.datos, ym);
      const tot = C.r2(rs.reduce((a, x) => a + x.importe, 0));
      const alto = tot > media + 0.5;
      const aprox = rs.some((x) => x.importeTipo === "aproximado");
      const pend = actual ? C.r2(rs.filter((x) => x.dia > C.diaDe(A.hoy)).reduce((a, x) => a + x.importe, 0)) : null;
      const det = alto ? `<span class="delta-neg">${eur(tot - media)} sobre la media</span>` : `${rs.length} ${plural(rs.length, "recibo", "recibos")}`;
      const extra = actual ? (pend > 0 ? ` · quedan ${aprox ? "≈ " : ""}${eur(pend)}` : " · ya cobrados") : "";
      return `<button type="button" class="kpi-fila" data-act="ir-recibos" data-mes="${ym}"><span class="kpi-fila-m">${C.mesLargo(ym).split(" de ")[0]}</span><span class="kpi-fila-v num ${alto ? "delta-neg" : ""}">${aprox ? "≈ " : ""}${eur(tot)}</span><span class="kpi-fila-s">${det}${extra}</span>${ico("chev")}</button>`;
    };
    const k7 = S.datos.domiciliaciones.length
      ? `<div class="kpi kpi-dos"><div class="kpi-l">Recibos</div>${filaRec(mesA, true)}${filaRec(mesB, false)}<div class="kpi-s">Media ${eur(media)}/mes. En rojo, si se pasa.</div></div>`
      : kpiLink("Recibos", "—", "Añade vuestros recibos", `data-act="ir-recibos" data-mes="${mesA}"`, "kpi-dos");
    // Extraordinarios previstos: gastos, ingresos y metas de este mes y el siguiente, en la misma tarjeta
    let kAlerta = "";
    const P0 = A.params;
    const itemsMes = (gastos, ingresos, metasM, pagas) => []
      .concat((pagas || []).map((x) => ({ tipo: "paga", id: "", v: x.importe, t: `Paga extra de ${esc(A.nombres[x.miembro])}` })))
      .concat(gastos.map((i) => ({ tipo: "gasto", id: i.id, v: -i.importe, t: `${esc(i.descripcion)} (${i.origen.map((o) => esc(C.nombreCuenta(o.cuenta, P0))).join(" + ")})` })))
      .concat(metasM.map((it) => ({ tipo: "meta", id: it.meta.id, v: -it.meta.importe, t: `Meta ${esc(it.meta.nombre)}${it.llega === false ? ` <span class="delta-neg">· faltan ${eur(it.falta)}</span>` : ""}` })))
      .concat(ingresos.map((i) => ({ tipo: "ingreso", id: i.plantillaId || i.id, v: i.importe, t: `${esc(i.concepto)} (ingreso)` })));
    const xA = itemsMes(A.gastosEsteMes || [], A.ingresosEsteMes || [], A.metasEsteMes || [], A.pagasEsteMes);
    const xB = itemsMes(A.gastosProximoMes || [], A.ingresosProximoMes || [], A.metasProximoMes || [], A.pagasProximoMes);
    if (xA.length || xB.length) {
      const filaX = (lista, ym) => {
        const nom = C.mesLargo(ym).split(" de ")[0];
        if (!lista.length) return `<div class="kpi-fila vacia"><span class="kpi-fila-m">${nom}</span><span class="kpi-fila-v">—</span><span class="kpi-fila-s">Nada previsto</span></div>`;
        const tot = C.r2(lista.reduce((a, x) => a + x.v, 0));
        const tipos = new Set(lista.map((x) => x.tipo));
        let attrs = `data-act="ir" data-r="extraordinarios"`;
        if (lista.length === 1 && lista[0].tipo === "gasto") attrs = `data-act="imp-edit" data-id="${esc(lista[0].id)}"`;
        else if (lista.length === 1 && lista[0].tipo === "ingreso") attrs = `data-act="ing-edit" data-id="${esc(lista[0].id)}"`;
        else if (tipos.size === 1 && tipos.has("meta")) attrs = `data-act="ir" data-r="metas"`;
        else if (tipos.size === 1 && tipos.has("ingreso")) attrs = `data-act="ir" data-r="ingresos"`;
        else if (tipos.size === 1 && tipos.has("paga")) attrs = `data-act="ir" data-r="este-mes"`;
        return `<button type="button" class="kpi-fila" ${attrs}><span class="kpi-fila-m">${nom}</span><span class="kpi-fila-v num ${tot > 0 ? "delta-pos" : ""}">${eur(tot, { signo: true, dec: Math.round(tot * 100) % 100 ? 2 : 0 })}</span><span class="kpi-fila-s">${lista.map((x) => `${x.t} ${eur(x.v, { signo: true })}`).join(" · ")}</span>${ico("chev")}</button>`;
      };
      const hayGastoA = xA.some((x) => x.v < 0);
      const mensuales = C.r2((S.datos.ingresosPeriodicos || []).filter((t) => t.cadaMeses === 1 && C.expandirPeriodico(t, `${mesB}-01`, mesB).some((x) => x.mesReferencia === mesB || (x.fecha || "").startsWith(mesB))).reduce((a, t) => a + t.importe, 0));
      kAlerta = `<div class="kpi kpi-dos alerta ${hayGastoA ? "" : "suave"}"><div class="kpi-l">Movimientos previstos</div>${filaX(xA, mesA)}${filaX(xB, mesB)}<div class="kpi-s">${S.viaje ? "Vista de solo lectura." : hayGastoA ? "Cuando paguéis lo de este mes, marcadlo como ocurrido (o la meta como pagada)." : "Gastos, metas e ingresos que ya cuenta el plan."}${mensuales > 0 ? ` No incluye ${eur2(mensuales)}/mes de ingresos mensuales: son fijos y ya van en la previsión.` : ""}</div></div>`;
    }
    const avisos = A.avisos;
    const top = avisos.slice(0, 3);
    const resto = avisos.slice(3);
    const avisosCard = `<section class="card">${cardHead(avisos.filter((a) => a.nivel === "accion").length ? "Lo que toca" : "Todo en orden", avisos.length ? `${avisos.length} ${plural(avisos.length, "aviso", "avisos")}` : "Sin avisos")}
      <div class="avisos cols">${top.map((a, i) => avisoHTML(a, i, 3)).join("") || `<div class="empty">No hay nada pendiente.</div>`}</div>
      ${resto.length ? fold(`Ver ${resto.length} más`, `<div class="avisos">${resto.map((a, i) => avisoHTML(a, i, 3)).join("")}</div>`) : ""}</section>`;

    return head("Resumen", esc(titular), lede) +
      `<div class="stack-l">
        ${cardCierre()}
        <section class="kpis" aria-label="Indicadores">${kAlerta}${k1}${k2}${k3}${k4}${k5}${kInv}${kMet}${kSob}${k7}${kNin}</section>
        ${cardGastoCuentas()}
        <div class="grid-2 grid-21 res-lay">
          ${cardPatrimonio("g-pat", "todo")}
          <div class="stack-l">${cardFondos()}${avisosCard}</div>
        </div>
      </div>`;
  }
  function kpiLink(l, v, s, attrs, cls) {
    return `<button type="button" class="kpi kpi-link ${cls || ""}" ${attrs}><div class="kpi-l">${l}<span class="kpi-go">${ico("chev")}</span></div><div class="kpi-v num">${v}</div><div class="kpi-s">${s}</div></button>`;
  }
  function kpi(l, v, s, extra, cls) {
    return `<div class="kpi ${cls || ""}"><div class="kpi-l">${l}</div><div class="kpi-v num">${v}</div>${extra || ""}<div class="kpi-s">${s}</div></div>`;
  }

  /* ---------- periodo de las gráficas: 1M…Todo y flechas para ir hacia atrás o adelante ---------- */
  const PERIODOS_G = [["1m", 1, "1M"], ["3m", 3, "3M"], ["6m", 6, "6M"], ["1a", 12, "1A"], ["2a", 24, "2A"], ["todo", 0, "Todo"]];
  /**
   * Ventana de meses para una gráfica. `meses`: lista ordenada. En líneas, 1M son dos puntos (el cambio
   * de un mes); en barras, un mes. `ancla`: último mes de la ventana por defecto.
   */
  function ventanaMeses(id, meses, opt) {
    opt = opt || {};
    S.ui.per = S.ui.per || {};
    S.perFin = S.perFin || {};
    const r = S.ui.per[id] || opt.defecto || "todo";
    const N = (PERIODOS_G.find((p) => p[0] === r) || PERIODOS_G[5])[1];
    const first = meses[0], last = meses[meses.length - 1];
    if (!N || !meses.length) return { id, r, desde: first, hasta: last, atras: false, adelante: false, en: () => true };
    const span = opt.barras ? N - 1 : N;
    const tope = (m) => (m > last ? last : m);
    let fin = S.perFin[id] || tope(opt.ancla || last);
    if (fin > last) fin = last;
    const minFin = tope(C.addMonths(first, span));
    if (fin < minFin) fin = minFin;
    const desde = C.addMonths(fin, -span);
    return { id, r, N, desde, hasta: fin, atras: desde > first, adelante: fin < last, en: (m) => m >= desde && m <= fin };
  }
  function controlPeriodo(v) {
    const etq = v.r === "todo" ? "" : v.desde === v.hasta ? C.mesCorto(v.hasta) : `${C.mesCorto(v.desde)} – ${C.mesCorto(v.hasta)}`;
    return `<div class="per"><div class="seg seg-per" role="group" aria-label="Periodo">${PERIODOS_G.map(([k, , t]) => `<button type="button" data-act="per" data-id="${v.id}" data-v="${k}" aria-pressed="${v.r === k}">${t}</button>`).join("")}</div>${v.r === "todo" ? "" : `<div class="per-nav"><button type="button" class="icon-btn" data-act="per-mov" data-id="${v.id}" data-d="-1" data-fin="${v.hasta}" data-n="${v.N}" ${v.atras ? "" : "disabled"} aria-label="Periodo anterior">${ico("left")}</button><span class="per-l num">${etq}</span><button type="button" class="icon-btn" data-act="per-mov" data-id="${v.id}" data-d="1" data-fin="${v.hasta}" data-n="${v.N}" ${v.adelante ? "" : "disabled"} aria-label="Periodo siguiente" style="transform:scaleX(-1)">${ico("left")}</button></div>`}</div>`;
  }
  function puntosPatrimonio(rango) {
    const A = S.A;
    let pts = C.seriePatrimonio(S.datos, A);
    if (rango === "1a") {
      const desde = C.addMonths(A.base, -6), hasta = C.addMonths(A.base, 12);
      pts = pts.filter((p) => p.mes >= desde && p.mes <= hasta);
    } else if (rango === "3a") {
      const hasta = C.addMonths(A.base, 36);
      pts = pts.filter((p) => p.mes <= hasta);
    }
    return pts;
  }
  function cardPatrimonio(id, rango, tall) {
    const A = S.A;
    const todos = puntosPatrimonio(rango);
    // por defecto, la ventana empieza hoy y mira hacia delante; con las flechas se va al histórico
    const v = ventanaMeses(id, todos.map((p) => p.mes), { defecto: "todo", ancla: null });
    if (v.r !== "todo" && !(S.perFin || {})[id]) { const v2 = ventanaMeses(id, todos.map((p) => p.mes), { defecto: "todo", ancla: C.addMonths(A.base, v.N) }); Object.assign(v, v2); }
    const pts = todos.filter((p) => v.en(p.mes));
    const last = pts[pts.length - 1];
    const sims = S.datos.imprevistos.filter((i) => i.tipo === "simulado");
    const tit = !last ? `${eur(A.patrimonio)} en huchas` : last.proy ? `Llegaréis a ${eur(last.total)} en ${C.mesLargo(last.mes)}` : last.mes === A.base ? `${eur(last.total)} en huchas hoy` : `En ${C.mesLargo(last.mes)} teníais ${eur(last.total)}`;
    const sub = `Hoy ${eur(A.patrimonio)}. Lo que ha habido y la previsión${sims.length ? `, con ${sims.length} ${plural(sims.length, "gasto previsto", "gastos previstos")}` : ""}.`;
    S.mounts.push(() => grafica(id, (fig, svg, W, H) => dibujarPatrimonio(fig, svg, W, H, pts)));
    const leg = C.GRUPOS.map((k) => ({ n: GR[k].n, c: GR[k].c })).concat(sims.length ? [{ n: "Gasto previsto", c: "var(--ink)", cls: "tri" }] : []);
    return `<section class="card">${cardHead(esc(tit), sub)}${controlPeriodo(v)}<div class="fig ${tall ? "tall" : ""}" id="${id}" aria-label="Patrimonio por hucha, histórico y previsión"></div>${legend(leg)}
      ${fold("Ver los datos", tablaPatrimonio(pts))}</section>`;
  }
  function tablaPatrimonio(pts) {
    const step = pts.length > 40 ? 3 : 1;
    const rows = pts.filter((p, i) => !p.proy || i % step === 0 || i === pts.length - 1).map((p) => `<tr><td>${C.mesCorto(p.mes)}${p.proy ? "" : " · medido"}</td>${C.GRUPOS.map((k) => `<td class="n">${eur(p.g[k])}</td>`).join("")}<td class="n"><b>${eur(p.total)}</b></td></tr>`).join("");
    return `<div class="scroll"><table class="tbl"><thead><tr><th>Mes</th>${C.GRUPOS.map((k) => `<th class="n">${GR[k].n}</th>`).join("")}<th class="n">Total</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function cardFondos() {
    const A = S.A;
    const P = A.params;
    const N = A.nombres;
    const s = A.ini.saldos;
    const fp = P.fondosPersonales;
    const cuando = (fn) => { if (fn(s)) return "ya"; const p = A.proy.find((x) => fn(x.saldos)); return p ? p.mes : null; };
    const filas = [
      { n: `Colchón de ${N.A}`, v: s.fondoPersonalMiembroA, m: fp.objetivoMiembroA, c: GR.personales.c, cu: cuando((x) => x.fondoPersonalMiembroA >= fp.objetivoMiembroA) },
      { n: `Colchón de ${N.B}`, v: s.fondoPersonalMiembroB, m: fp.objetivoMiembroB, c: GR.personales.c, cu: cuando((x) => x.fondoPersonalMiembroB >= fp.objetivoMiembroB) },
      { n: "Hucha de emergencia", v: s.fondoEmergencia, m: A.objetivoEmergencia, c: GR.emergencia.c, cu: A.hitos.emergencia ? (A.hitos.emergencia.ya ? "ya" : A.hitos.emergencia.mes) : null },
    ].filter((f) => f.m > 0);
    const he = A.hitos.emergencia;
    let tit = "Metas";
    if (he && he.ya) tit = "Hucha de emergencia llena";
    else if (he) tit = `Emergencia completa en ${C.mesLargo(he.mes)}`;
    else tit = `La emergencia no se completa en ${A.horizonte} meses`;
    let sub = "Al ritmo que marca el plan.";
    if (A.retrasoEmergencia > 0) sub = `Los gastos previstos la retrasan ${meses(A.retrasoEmergencia)}.`;
    else if (A.retrasoSinAlcanzar) sub = "Sin los gastos previstos sí se llenaría.";
    const html = filas.map((f) => {
      const falta = Math.max(0, f.m - f.v);
      const cuandoTxt = f.cu === "ya" ? "Completo" : f.cu ? `Completo en ${C.mesCorto(f.cu)}` : `No se completa en ${A.horizonte} meses`;
      const tip = `${f.n}|${eur(f.v)} de ${eur(f.m)} (${Math.round((f.v / f.m) * 100)} %)|${falta > 0 ? `Faltan ${eur(falta)}` : "Objetivo cumplido"}|${cuandoTxt}`;
      return `<div class="meta-row" data-tip="${esc(tip)}" tabindex="0"><div class="meta-top"><span class="meta-n"><span class="dot-c" style="--c:${f.c}"></span>${esc(f.n)}</span><span class="meta-v">${eur(f.v)} / ${eur(f.m)}</span></div>${meter(f.v / f.m, f.c)}<div class="meta-f">${cuandoTxt}</div></div>`;
    }).join("");
    return `<section class="card">${cardHead(esc(tit), sub)}<div class="metas">${html || `<div class="empty">Apuntad cuánto debe tener cada hucha en Nuestras reglas.</div>`}</div></section>`;
  }

  /** Día en que salen las órdenes de cada uno: 2 si todo pasa por la Común, 3 si no */
  const diaOrd = () => (S.A && S.A.ordenesComun ? 2 : 3);
  /**
   * Guarda las órdenes del modo actual. Las que ya existían conservan su id; las que sobran
   * (del otro modo) se borran con lápida para que una copia antigua no las devuelva.
   */
  function guardarOrdenes(d, valor, vacias) {
    const dc = C.ordenesDesdeComun(d);
    const now = C.nowISO();
    const nuevas = [];
    if (!vacias) C.MIEMBROS_ORDEN(dc).forEach((m) => C.destinosDe(m, dc).forEach((dst) => {
      const prev = d.ordenesPermanentes.find((o) => o.miembro === m && o.destino === dst.key);
      const imp = valor(`${m}.${dst.key}`);
      // si el importe no cambia, la orden se queda tal cual (no aparece como cambiada al guardar)
      nuevas.push(prev && Math.abs(C.num(prev.importe) - C.num(imp)) < 0.005 ? prev : { id: prev ? prev.id : C.genId("ord"), miembro: m, destino: dst.key, importe: imp, guardadoEn: now });
    }));
    const quedan = new Set(nuevas.map((o) => o.id));
    d.ordenesPermanentes.forEach((o) => { if (!quedan.has(o.id) && !d.borrados.includes(o.id)) d.borrados.push(o.id); });
    d.ordenesPermanentes = nuevas;
  }

  /* ================= ESTE MES ================= */
  /** Calendario del ciclo (nómina, órdenes, reparto, registro y recibos): lo usan «Este mes» y «Mi mes» */
  function calendarioMes() {
    const A = S.A;
    const N = A.nombres;
    const hoy = A.hoy;
    const dHoy = C.diaDe(hoy);
    const mesHoy = C.ymDe(hoy);
    const CM = dHoy <= 5 ? mesHoy : C.addMonths(mesHoy, 1);
    const actual = CM === mesHoy;
    const P = C.paramsCiclo(S.datos, CM);
    const ord = CM === A.cicloOrdenes ? A.ordenes : null;
    const cmp = A.comparacion;
    const prevMes = C.addMonths(CM, -1);
    const ultPrev = `${prevMes}-${String(C.diasMes(prevMes)).padStart(2, "0")}`;
    const registrado = S.datos.estados.some((e) => C.mesBaseDeFecha(e.fecha) === CM);
    const nCamb = cmp.cambios.length;
    const ap = ord ? ord.aportaciones : null;
    const kCM = C.diffMonths(A.base, CM);
    const pagasCM = kCM >= 1 && A.proy[kCM - 1] ? A.proy[kCM - 1].pagas || [] : [];
    const pagasPrev = pagasDeMes(P, +CM.slice(5, 7));
    const restoPagas = pagasCM.reduce((a, x) => a + x.resto, 0);
    const items = [
      { k: 0, d: String(C.diasMes(prevMes)), d2: "o día 1", f: ultPrev, t: pagasPrev.length ? "Nómina y paga extra" : "Nómina", s: `${N.A} ${eur(P.ingresos.miembroA)} · ${N.B} ${eur(P.ingresos.miembroB)}${pagasPrev.length ? ` · paga extra: ${pagasPrev.map((x) => `${N[x.miembro]} ${eur(x.importe)}`).join(", ")}` : ""}`, clave: 1 },
      ...(A.ordenesComun ? (() => {
        const mv = ord ? ord.mapaVista : {};
        const ri = ord ? ord.reparto : null;
        return [
          { k: 2, d: "2", f: `${CM}-02`, t: "Transferencias a la Común", s: (ord ? `${N.A} pasa ${eur(mv["A.comun"] || 0)} y ${N.B} ${eur(mv["B.comun"] || 0)} a la ${BN.d} Común` : `Cada uno, desde su cuenta personal de ${BN.d}`) + (restoPagas ? `. Además, mueve ${eur(restoPagas)} de la paga extra` : ""), v: ord && cmp.hayConf && nCamb ? `${nCamb} ${plural(nCamb, "cambia", "cambian")}` : "", clave: 1 },
          { k: 3, d: "3", f: `${CM}-03`, t: "De la Común a las huchas", s: ord ? `${eur(mv["C.revolut"] || 0)} a ${BN.c} · ${eur(mv["C.trObjetivos"] || 0)} a ${BN.m} Objetivos · ${eur(mv["C.trInversion"] || 0)} a ${BN.m} Inversión` : `Una transferencia a ${BN.c} y dos a ${BN.m} (Objetivos e Inversión)`, clave: 1 },
          { k: 4, d: "4", f: `${CM}-04`, t: `Reparto en ${BN.c}`, s: ri ? `${eur(ri.revolut.personalA + ri.revolut.personalB)} a colchones · ${eur(ri.revolut.emergencia)} a emergencia` : "Repartir lo recibido en cada hucha", clave: 1 },
        ];
      })() : [
        { k: 3, d: "3", f: `${CM}-03`, t: "Transferencias automáticas", s: (ord ? `Salen ${eur(ord.totalA)} de ${N.A} y ${eur(ord.totalB)} de ${N.B}` : `Desde las cuentas personales de ${BN.d}`) + (restoPagas ? `. Además, mueve ${eur(restoPagas)} de la paga extra` : ""), v: ord && cmp.hayConf && nCamb ? `${nCamb} ${plural(nCamb, "cambia", "cambian")}` : "", clave: 1 },
        { k: 4, d: "4", f: `${CM}-04`, t: `Reparto en ${BN.c}`, s: ap ? `${eur(ap.aportacionPersonalA + ap.aportacionPersonalB)} a colchones · ${eur(ap.fondoEmergencia.total)} a emergencia` : "Repartir lo recibido en cada hucha", clave: 1 },
      ]),
      { k: 5, d: "5", f: `${CM}-05`, t: "Hacer la foto de saldos", s: registrado ? "Ya registrado" : "Huchas y cuentas del día a día", ruta: "registrar", clave: 1, hecho: registrado },
    ];
    C.recibosMes(S.datos, CM).forEach((x) => {
      items.push({ k: x.dia + 0.1, d: String(x.dia), f: `${CM}-${String(x.dia).padStart(2, "0")}`, t: x.concepto, s: `${x.cadaMeses > 1 ? periodoTxt(x) : "Recibo mensual"} · ${C.nombreOperativa(x.cuenta, P)}`, v: impDom(x) });
    });
    items.sort((a, b) => a.k - b.k);
    items.forEach((it) => {
      if (it.hecho == null) it.hecho = it.f < hoy;
      it.hoy = it.f === hoy;
    });
    return { items, CM, actual, cmp, nCamb, hoy, dHoy, mesHoy, N, P };
  }
  function vMes() {
    const A = S.A;
    if (A.vacio) return vVacio();
    const { items, CM, actual, cmp, nCamb, hoy, dHoy, mesHoy, N, P } = calendarioMes();
    const sig = items.find((it) => !it.hecho);
    let titular = "Ciclo completado";
    if (sig) {
      const [y, m, d] = sig.f.split("-");
      const mesN = (ym) => C.mesLargo(ym).split(" de ")[0];
      const fechaTxt = sig.k === 0 ? `el ${+d} de ${mesN(`${y}-${m}`)} o el 1 de ${mesN(CM)}` : `el ${+d} de ${mesN(`${y}-${m}`)}`;
      titular = `Lo siguiente: ${sig.k === 0 ? "la nómina" : sig.t.toLowerCase()}, ${fechaTxt}`;
    }
    const lede = cmp.hayConf && nCamb ? `Antes del día ${diaOrd()}, cambia ${nCamb} ${plural(nCamb, "transferencia", "transferencias")} en ${BN.d}.` : `Ciclo de ${C.mesLargo(CM)}. Hoy es ${C.fechaLarga(hoy)}.`;

    const tl = `<ol class="tl">${items.map((it) => `<li class="${it.hecho ? "hecho" : ""} ${it.hoy ? "hoy" : ""} ${it.clave ? "clave" : ""}"><div class="tl-d">${it.d}${it.d2 ? `<small>${it.d2}</small>` : ""}</div><div><div class="tl-t">${esc(it.t)}</div><div class="tl-s">${esc(it.s)}</div></div><div class="tl-v">${it.ruta && !it.hecho ? `<a class="btn small" href="#${it.ruta}" data-act="ir" data-r="${it.ruta}">Ir</a>` : esc(it.v || "")}</div></li>`).join("")}</ol>`;
    // domiciliaciones pendientes del mes en curso (si el calendario muestra el próximo)
    let pendHoy = "";
    if (!actual) {
      const rest = C.recibosMes(S.datos, mesHoy).filter((x) => x.dia > dHoy);
      const aprox = rest.some((x) => x.importeTipo === "aproximado");
      if (rest.length) pendHoy = fold(`Quedan ${aprox ? "≈ " : ""}${eur2(rest.reduce((a, x) => a + x.importe, 0))} en recibos este mes`, `<div class="rows">${rest.map((x) => `<div class="row"><div><div class="row-t">${esc(x.concepto)}</div><div class="row-s">Día ${x.dia} · ${C.nombreOperativa(x.cuenta, P)}</div></div><div class="row-v">${impDom(x)}</div></div>`).join("")}</div>`);
    }
    const calCard = `<section class="card">${cardHead(`Calendario de ${C.mesLargo(CM)}`, `Nómina, transferencias, ${BN.c}, foto de saldos y recibos`)}${tl}${pendHoy}</section>`;
    return head("Este mes", esc(titular), lede) + cardCierre() + `<div class="grid-2 mes-lay">${calCard}<div class="stack-l">${cardOrdenes()}${cardRevolut()}</div></div>`;
  }

  function cardOrdenes() {
    const A = S.A;
    const N = A.nombres;
    const cmp = A.comparacion;
    const mesTxt = C.mesLargo(A.cicloOrdenes).split(" de ")[0];
    const nC = cmp.cambios.length;
    const dO = diaOrd();
    const tit = cmp.hayConf ? (nC ? `Cambia ${nC} ${plural(nC, "transferencia", "transferencias")} antes del ${dO} de ${mesTxt}` : `Tus transferencias ya sirven para el ${dO} de ${mesTxt}`) : `Transferencias para el ${dO} de ${mesTxt}`;
    const sub = A.ordenesProyectadas ? "Calculadas con la previsión: falta la foto de saldos." : A.ordenesComun ? `Día 2: cada uno a la Común. Día 3: la Común a ${BN.c} y a ${BN.m} Objetivos e Inversión. Día 4: reparto dentro de ${BN.c}.` : cmp.hayConf ? `Transferencias automáticas de ${BN.d}: lo que tenéis puesto frente a lo que toca.` : `Las transferencias automáticas que salen de vuestras cuentas de ${BN.d} el día 3. Marca cuáles tenéis puestas para que la app compare cada mes.`;
    const P = A.params;
    const grupo = (m) => {
      const fs = cmp.filas.filter((f) => f.miembro === m);
      if (m === "C") {
        const ri = A.ordenes.reparto;
        const totC = fs.reduce((a, f) => a + f.toca, 0);
        return `<div class="ord-g"><div class="ord-h"><b>${BN.d} Común · día 3</b><span class="muted num">${eur(totC)} en total</span></div>
        ${fs.map((f) => `<div class="ord ${f.cambia ? "cambia" : ""}"><div><div class="ord-d">${esc(f.nombre)}</div><div class="ord-m">${f.corto}${f.cambia ? ` · ${deltaHTML(f.toca - f.configurada)}` : cmp.hayConf ? " · bien" : ""}</div></div><div class="ord-v">${f.cambia ? `<s>${eur(f.configurada)}</s>` : ""}${eur(f.toca)}</div></div>`).join("")}
        <p class="note">Día 4, dentro de ${BN.c}: ${esc(N.A)} ${eur(ri.revolut.personalA)} · ${esc(N.B)} ${eur(ri.revolut.personalB)} · Emergencia ${eur(ri.revolut.emergencia)}. A ${BN.m} llega ya separado en Objetivos e Inversión.</p></div>`;
      }
      const tot = m === "A" ? A.ordenes.totalA : A.ordenes.totalB;
      const queda = m === "A" ? A.ordenes.quedaA : A.ordenes.quedaB;
      const dom = m === "A" ? A.ordenes.aportaciones.gasto.domiciliadoA : A.ordenes.aportaciones.gasto.domiciliadoB;
      return `<div class="ord-g"><div class="ord-h"><b>${esc(N[m])}</b><span class="muted num">${eur(tot)} en total</span></div>
        ${fs.map((f) => `<div class="ord ${f.cambia ? "cambia" : ""}"><div><div class="ord-d">${esc(f.nombre)}</div><div class="ord-m">${f.corto}${f.cambia ? ` · ${deltaHTML(f.toca - f.configurada)}` : cmp.hayConf ? " · bien" : ""}</div></div><div class="ord-v">${f.cambia ? `<s>${eur(f.configurada)}</s>` : ""}${eur(f.toca)}</div></div>`).join("")}
        <p class="note">${A.ordenes.ayuda && A.ordenes.ayuda[m] ? `Su nómina no llega para su dinero personal${dom ? " y sus recibos" : ""}: recibe ${eur(A.ordenes.ayuda[m])} de ${esc(N[m === "A" ? "B" : "A"])} el día ${dO}. ` : ""}${A.ordenesComun ? (() => { const mp = A.ordenes.mapa; const g = mp[`${m}.comun`] || 0; const fo = C.r2(["revolutPersonal", "revolutComun", "trObjetivos", "trInversion"].reduce((a, k) => a + (mp[`${m}.${k}`] || 0), 0)); return `Día 2, a la Común: ${eur(g)} de gasto familiar + ${eur(fo)} para las huchas. `; })() : ""}Quedan en su cuenta ${eur(queda)} de dinero personal${dom ? ` y ${eur(dom)} para recibos` : ""}.</p></div>`;
    };
    void P;
    const btn = !cmp.hayConf || nC ? `<button class="btn ${cmp.hayConf ? "" : "primary"} block" data-act="ord-marcar">${ico("check")}Ya las he puesto así en ${BN.d}</button>` : "";
    const NF = { fondoEmergencia: `Emergencia (${BN.c} Común)`, fondoObjetivos: `Objetivos (${BN.m})`, fondoInversion: `Inversión (${BN.m})` };
    const pagaProt = (A.pagasCiclo || []).reduce((a, x) => a + (x.protegido || 0), 0);
    const pagas = (A.pagasCiclo || []).length ? `<div class="callout accent" style="margin-top:14px"><b>Este mes, además, la paga extra</b> (una transferencia puntual, no cambies las periódicas)${pagaProt > 0 ? `<span class="note" style="display:block">${eur(pagaProt)} van a Objetivos en vez de a Inversión por la protección de la meta.</span>` : ""}<ul class="lineas">${A.pagasCiclo.map((x) => Object.keys(x.aFondos).map((f) => `<li><span>${esc(N[x.miembro])} → ${NF[f]}</span><span>${eur(x.aFondos[f])}</span></li>`).join("") + (x.personal ? `<li><span>${esc(N[x.miembro])} se queda para sí</span><span>${eur(x.personal)}</span></li>` : "")).join("")}</ul></div>` : "";
    const mapa = A.ordenes.mapa;
    const porDest = C.DESTINOS.filter((dst) => dst.key !== "otroMiembro").map((dst) => ({ n: dst.key === "revolutPersonal" ? `${BN.c} Personal (cada uno el suyo)` : dst.nombre, v: C.r2((mapa[`A.${dst.key}`] || 0) + (mapa[`B.${dst.key}`] || 0)) })).filter((x) => x.v > 0);
    const ayudas = ["A", "B"].filter((m) => mapa[`${m}.otroMiembro`]).map((m) => ({ n: C.nombreDestino("otroMiembro", m, A.params), v: mapa[`${m}.otroMiembro`] }));
    const totalGen = C.r2(A.ordenes.totalA + A.ordenes.totalB);
    if (A.ordenesComun) {
      const ri = A.ordenes.reparto;
      porDest.length = 0;
      [[`${BN.d} Común (gasto familiar)`, C.r2((mapa["A.comun"] || 0) + (mapa["B.comun"] || 0))], [`${BN.c} Personal (cada uno el suyo)`, ri.revolut.personalA + ri.revolut.personalB], [`${BN.c} Común (emergencia)`, ri.revolut.emergencia], [`${BN.m} Objetivos`, ri.tradeRepublic.objetivos], [`${BN.m} Inversión`, ri.tradeRepublic.inversion]].forEach(([n, v]) => { if (v > 0) porDest.push({ n, v: C.r2(v) }); });
    }
    const totales = `<div class="callout" style="margin-top:14px"><b>${A.ordenesComun ? "Al final, lo que llega a cada sitio" : "Total que llega a cada cuenta"}</b><ul class="lineas">${porDest.concat(ayudas).map((x) => `<li><span>${esc(x.n)}</span><span>${eur(x.v)}</span></li>`).join("")}<li class="tot"><span>Total de las transferencias</span><span>${eur(totalGen)}</span></li></ul><span class="note">${esc(N.A)} ${eur(A.ordenes.totalA)} + ${esc(N.B)} ${eur(A.ordenes.totalB)}.</span></div>`;
    const mp = A.ordenes.metasProtegidas || [];
    const protNota = mp.length ? `<div class="callout accent" style="margin-top:14px"><b>Protección de ${mp.length === 1 ? "la meta" : "metas"}:</b> ${eur(A.ordenes.proteccion)} van a Objetivos en vez de a Inversión (${mp.map((x) => `«${esc(x.nombre)}», hasta ${C.mesCorto(x.hasta)}`).join("; ")}). Así no entra en bolsa dinero que necesitaréis pronto. Vuestras reglas no cambian.</div>` : "";
    return `<section class="card">${cardHead(esc(tit), sub)}${grupo("A")}${grupo("B")}${A.ordenesComun ? grupo("C") : ""}${A.ordenesComun ? "" : totales}${protNota}${pagas}${btn ? `<div style="margin-top:14px">${btn}</div>` : ""}</section>`;
  }

  function cardRevolut() {
    const A = S.A;
    const N = A.nombres;
    const ap = A.ordenes.aportaciones;
    const filas = [];
    if (ap.aportacionPersonalA) filas.push({ t: `${BN.c} Personal ${N.A}`, s: "Al colchón", v: ap.aportacionPersonalA, c: GR.personales.c });
    if (ap.aportacionPersonalB) filas.push({ t: `${BN.c} Personal ${N.B}`, s: "Al colchón", v: ap.aportacionPersonalB, c: GR.personales.c });
    if (ap.fondoEmergencia.total) filas.push({ t: `${BN.c} Común`, s: `A la hucha de emergencia (${N.A} ${eur(ap.fondoEmergencia.a)} + ${N.B} ${eur(ap.fondoEmergencia.b)})`, v: ap.fondoEmergencia.total, c: GR.emergencia.c });
    const pagaEm = (A.pagasCiclo || []).reduce((a, x) => a + (x.aFondos.fondoEmergencia || 0), 0);
    if (pagaEm) filas.push({ t: `${BN.c} Común · paga extra`, s: "A la hucha de emergencia (llega en una transferencia aparte)", v: pagaEm, c: GR.emergencia.c });
    const ex = A.excedentes;
    const tocaExc = ex.total > 0 && A.cicloOrdenes === C.addMonths(A.base, 1);
    const tot = filas.reduce((a, f) => a + f.v, 0);
    const mesTxt = C.mesLargo(A.cicloOrdenes).split(" de ")[0];
    const dondeR = A.ordenesComun ? `${BN.c} y ${BN.m}` : `${BN.c}`;
    const tit = filas.length ? `Día 4: reparte ${eur(tot)} en ${dondeR}` : `Día 4: nada que repartir en ${dondeR}`;
    const body = filas.length ? `<div class="rows">${filas.map((f) => `<div class="row"><div><div class="row-t" style="display:flex;gap:8px;align-items:center"><span class="dot-c" style="--c:${f.c}"></span>${esc(f.t)}</div><div class="row-s">${esc(f.s)}</div></div><div class="row-v">${eur(f.v)}</div></div>`).join("")}</div>` : `<p class="note">En esta etapa no hay aportaciones a ${BN.c}.</p>`;
    const exc = tocaExc ? `<div class="callout accent" style="margin-top:12px"><b>Mueve también lo que sobra: ${eur(ex.total)}</b><br>${ex.filas.filter((f) => f.excedente > 0).map((f) => `${esc(C.nombreOperativa(f.clave, A.params))}: ${eur(f.excedente)}`).join(" · ")} → ${esc(ex.destino.nombre)}</div>` : "";
    // movimientos puntuales: dinero extra por mover, ventas por metas protegidas y exceso de Objetivos
    const NF = C.nombresFondo(A.params);
    const punt = [];
    (A.porMover || []).forEach((x) => { const dest = x.aFondos ? Object.keys(x.aFondos).map((f) => NF[f]).join(" y ") : ex.destino.nombre; punt.push(`<li><span>${esc(x.concepto)}: de ${esc(C.nombreOperativa(x.cuenta, A.params))} a ${esc(dest)}</span><span>${eur2(x.importe)}</span></li>`); });
    Object.values(A.proteccion || {}).forEach((x) => { if (x.activa && x.venta > 0 && x.ventasPlan[A.cicloOrdenes] && !(S.datos.metas.find((m) => m.id === x.metaId).proteccion.ventas || {})[A.cicloOrdenes]) punt.push(`<li><span>Meta «${esc(x.nombre)}»: vender de Inversión y pasar a Objetivos</span><span>${eur(x.venta)}</span></li>`); });
    if (A.metas && A.metas.exceso > 0) punt.push(`<li><span>Objetivos pasa del techo: a Inversión</span><span>${eur(A.metas.exceso)}</span></li>`);
    const puntual = punt.length ? `<div class="callout" style="margin-top:12px"><b>Movimientos puntuales</b><span class="note" style="display:block">A mano, aparte de las automáticas. El dinero extra no cuenta como ahorro del mes.</span><ul class="lineas">${punt.join("")}</ul></div>` : "";
    return `<section class="card">${cardHead(tit, `Ciclo de ${mesTxt}. ${A.ordenesComun ? "El dinero llega de la Común el día 3." : "El dinero llega con las transferencias del día 3."}`)}${body}${exc}${puntual}</section>`;
  }

  /* ================= REGISTRAR ================= */
  function camposRegistro(P) {
    const A = P.familia.nombreMiembroA, B = P.familia.nombreMiembroB;
    return {
      fondos: [
        { k: "fondoPersonalMiembroA", n: `Colchón de ${A}`, c: GR.personales.c },
        { k: "fondoPersonalMiembroB", n: `Colchón de ${B}`, c: GR.personales.c },
        { k: "fondoEmergencia", n: "Hucha de emergencia", c: GR.emergencia.c },
        { k: "fondoObjetivos", n: "Objetivos", c: GR.objetivos.c },
        { k: "fondoInversion", n: "Inversión", c: GR.inversion.c },
      ],
      oper: [
        { k: "comun", n: `${BN.d} Común`, c: GR.comun.c },
        { k: "personalA", n: `${BN.d} ${A}`, c: "var(--ink-3)" },
        { k: "personalB", n: `${BN.d} ${B}`, c: "var(--ink-3)" },
      ],
    };
  }
  function vRegistrar() {
    const { formHTML, lede, res } = formRegistro();
    const ultimas = S.datos.estados.slice(-5).reverse().map(filaMedicion).join("");
    // en el ordenador, las últimas mediciones van a la derecha del formulario
    const rp = S.regRes ? null : repasoPeriodo(espRegistro());
    const repasoPC = rp ? `<section class="card repaso-pc">${cardHead("Apuntado desde la última foto", rp.resumen)}${rp.cuerpo}</section>` : "";
    const asidePC = S.datos.estados.length ? `<aside class="reg-aside">${repasoPC}<section class="card">${cardHead("Últimas fotos de saldos", `${S.datos.estados.length} en total. Toca una para verla o corregirla.`)}<div class="rows">${ultimas}</div><div class="btn-row" style="margin-top:12px"><button type="button" class="btn small" data-act="ir" data-r="datos">Ver el historial</button></div></section></aside>` : "";
    return head("Foto de saldos · día 5", res ? "Foto de saldos guardada" : "Apuntad los saldos de hoy", res ? "" : lede) + `<div class="reg-lay"><div class="reg-main">${res}` +
      (res ? `<section class="card"><details class="fold card-fold" style="border:0;margin:0"><summary>${ico("chev")}Corregir o hacer otra foto</summary><div class="fold-b"><p class="note">${lede}</p>${formHTML}</div></details></section>` : `<section class="card">${formHTML}</section>`) + `</div>${asidePC}</div>`;
  }
  function formRegistro() {
    if (!S.reg) S.reg = { fecha: hoyVista(), v: {}, nota: "", noMovidos: null };
    const R = S.reg;
    const P = C.paramsEnFecha(S.datos, R.fecha);
    const esp = espRegistro();
    const misma = S.datos.estados.find((e) => e.fecha === R.fecha);
    const F = camposRegistro(P);
    const espV = (k, grupo) => (esp ? (grupo === "o" ? esp.operativos[k] : grupo === "a" ? esp.aportado : esp.saldos[k]) : null);
    const fila = (f, g) => {
      const e = espV(f.k, g);
      return `<div class="reg-row ${g === "a" ? "reg-sub" : ""}"><div class="reg-n"><span class="dot-c" style="--c:${f.c}"></span>${esc(f.n)}${g === "a" ? `<small>Sin ganancias ni pérdidas · opcional</small>` : ""}</div>
        <div class="reg-e">${e != null ? `<button type="button" class="esp" data-act="reg-esp" data-k="${f.k}" data-v="${e}" aria-label="Usar el esperado, ${eur2(e)}">Esperado ${eur2(e)}</button>` : `<span>Sin esperado</span>`}<span class="dif" data-dif="${f.k}"></span></div>
        <input class="input num-in" inputmode="decimal" autocomplete="off" data-reg="${f.k}" data-g="${g}" value="${esc(R.v[f.k] != null ? R.v[f.k] : "")}" placeholder="${e != null ? esc(fmtIn(e)) : "0"}" aria-label="${esc(f.n)}"><div class="reg-aviso" data-aviso="${f.k}" aria-live="polite">${avisoCampoHTML(f.k)}</div>${g === "o" && esp && esp.desglose ? `<details class="desg"><summary>Cómo se calcula</summary><div data-desg="${f.k}">${desgloseHTML(esp.desglose[f.k], esp.prev.fecha)}</div></details>` : ""}</div>`;
    };
    let lede;
    if (esp) {
      lede = `Junto a cada campo, lo esperado desde la foto de saldos del ${C.fechaCorta(esp.prev.fecha)}`;
      const partes = [];
      if (esp.ciclos) partes.push(`${esp.ciclos} ${plural(esp.ciclos, "ciclo", "ciclos")} de aportaciones`);
      if (esp.reales.length) partes.push(`${esp.reales.length} ${plural(esp.reales.length, "gasto extra", "gastos extra")}`);
      if ((esp.transferencias || []).length) partes.push(`${esp.transferencias.length} ${plural(esp.transferencias.length, "transferencia", "transferencias")}`);
      if (esp.excMovido) partes.push(`${eur(esp.excMovido)} de lo que sobraba, ya movido`);
      lede += partes.length ? `, con ${partes.join(", ")}.` : ".";
    } else lede = "Es la primera foto de saldos: todavía no hay saldo esperado.";
    const res = S.regRes ? resultadoRegistro() : "";
    const formHTML = `<form data-form="reg" novalidate>
        <div class="form-grid two" style="margin-bottom:6px">
          <div class="field"><label for="reg-fecha">Fecha</label><input id="reg-fecha" class="input" type="date" data-reg-fecha value="${esc(R.fecha)}" required></div>
          <div class="field"><label for="reg-nota">Nota (opcional)</label><input id="reg-nota" class="input" data-reg-nota value="${esc(R.nota)}" placeholder="Ej.: después de la nómina"></div>
        </div>
        ${misma ? `<p class="note warn">Ya hay una foto de saldos el ${C.fechaLarga(R.fecha)}: se sustituirá.</p>` : ""}
        ${seccionExtraRegistro(esp, P)}
        <div class="reg-sec"><h3 class="h3" style="margin:14px 0 4px">Huchas</h3>${F.fondos.map((f) => fila(f, "s")).join("")}${fila({ k: "inversionAportado", n: "Inversión: lo aportado", c: GR.inversion.c }, "a")}</div>
        ${seccionNominas(P)}
        <div class="reg-sec"><h3 class="h3" style="margin:14px 0 4px">Cuentas del día a día</h3>${F.oper.map((f) => fila(f, "o")).join("")}</div>
        ${seccionNinosRegistro(R)}
        <p class="err hidden" data-reg-err></p>
        <div class="btn-row" style="margin-top:16px">${esp ? `<button type="button" class="btn" data-act="reg-rellenar">Rellenar vacíos con lo esperado</button>` : ""}<button type="submit" class="btn primary">${ico("check")}Guardar foto</button></div>
      </form>`;
    return { formHTML, lede, res };
  }
  function desgloseHTML(g, fechaPrev) {
    if (!g) return "";
    const fila = (t, v, cls, nota) => `<li class="${cls || ""}"><span>${esc(t)}${nota ? `<small>${esc(nota)}</small>` : ""}</span><span class="num">${cls === "tot" || cls === "ini" ? eur2(v) : eur2(v).replace(/^(?!−)/, "+")}</span></li>`;
    return `<ul class="desg-l">${fila(`Había el ${C.fechaCorta(fechaPrev)}`, g.habia, "ini")}${g.lineas.map((l) => fila(l.t, l.v, "", l.nota)).join("")}${fila("Esperado", g.total, "tot")}</ul><p class="note">Si tenéis más, habéis gastado menos de lo previsto; si tenéis menos, más.</p>`;
  }
  /* Al cambiar la nómina real, se recalcula lo esperado de las cuentas sin repintar el formulario */
  function refrescarEsperados() {
    const esp = espRegistro();
    if (!esp) return;
    ["comun", "personalA", "personalB"].forEach((k) => {
      const v = esp.operativos[k];
      const b = $(`[data-act=reg-esp][data-k="${k}"]`);
      if (b) { b.setAttribute("data-v", v); b.textContent = `Esperado ${eur2(v)}`; b.setAttribute("aria-label", `Usar el esperado, ${eur2(v)}`); }
      const i = $(`[data-reg="${k}"]`);
      if (i) i.placeholder = fmtIn(v);
      const g = $(`[data-desg="${k}"]`);
      if (g) g.innerHTML = desgloseHTML(esp.desglose[k], esp.prev.fecha);
      actualizarDif(k);
    });
  }
  function espRegistro() {
    const R = S.reg;
    if (!R) return null;
    const nominas = R.nom ? { A: R.nom.A === "" ? null : C.num(R.nom.A), B: R.nom.B === "" ? null : C.num(R.nom.B) } : null;
    const repartoPagas = R.pagas || {};
    const esp0 = C.esperadoEn(S.datos, R.fecha, null, { nominas, repartoPagas });
    if (R.noMovidos == null) R.noMovidos = esp0 ? esp0.extras.filter((x) => x.tipo === "ingreso" && !x.movidoDefecto).map((x) => x.ref) : [];
    return R.noMovidos.length ? C.esperadoEn(S.datos, R.fecha, null, { noMovidos: R.noMovidos, nominas, repartoPagas }) : esp0;
  }
  function seccionNominas(P) {
    const R = S.reg;
    const esp = C.nominaEsperada(S.datos, R.fecha);
    if (R.nom == null) R.nom = { A: fmtIn(esp.A), B: fmtIn(esp.B) };
    const N = { A: P.familia.nombreMiembroA, B: P.familia.nombreMiembroB };
    const fila = (m) => `<div class="reg-row reg-sub"><div class="reg-n"><span class="dot-c" style="--c:var(--ink-3)"></span>Nómina de ${esc(N[m])}<small>Según vuestras reglas: ${eur2(esp[m])}${esp["paga" + m] ? ` (con paga extra de ${eur(esp["paga" + m])})` : ""}</small></div><div class="reg-e"><span class="dif" data-nom-dif="${m}">${difNomTxt(m, esp)}</span></div><input class="input num-in" inputmode="decimal" autocomplete="off" data-reg-nom="${m}" value="${esc(R.nom[m])}" aria-label="Nómina de ${esc(N[m])}"></div>`;
    return `<div class="reg-sec"><h3 class="h3" style="margin:14px 0 2px">Nóminas recibidas</h3><p class="note" style="margin:0 0 4px">Informativo. Si la gestoría cambia el IRPF, apunta lo que llegó: la diferencia no contará como ahorro ni como gasto. Las transferencias no cambian.</p>${fila("A")}${fila("B")}</div>`;
  }
  function difNomTxt(m, esp) {
    const v = S.reg.nom[m];
    if (v == null || String(v).trim() === "") return "";
    const d = C.r2(C.num(v) - esp[m]);
    return Math.abs(d) < 0.5 ? "Como vuestras reglas" : `${eur2(d).replace(/^(?!−)/, "+")} frente a vuestras reglas`;
  }
  /* ----- reparto de una paga extra al registrar ----- */
  function abrirRepartoPaga(ref) {
    const esp = espRegistro();
    const x = esp && esp.extras.find((e) => e.ref === ref);
    if (!x) return;
    S.pagaRep = { ref, total: x.total, cuenta: x.cuenta, propuesta: x.propuesta, reparto: x.reparto.map((l) => ({ destino: l.destino, importe: fmtIn(l.importe) })) };
    abrirSheet({
      titulo: `Reparto de la ${x.concepto.toLowerCase()}`,
      cuerpo: `<p class="note">Llegaron ${eur2(x.total)} a ${esc(C.nombreOperativa(x.cuenta, S.A.params))}. Lo que va a huchas cuenta según el plan; lo que se queda en ${BN.d} no cuenta como ahorro del día a día.</p><div class="card" style="padding:6px 14px;background:var(--card-2)"><div data-pr-rep></div></div><p class="note" data-pr-nota></p>`,
      pie: `<button class="btn primary" data-act="paga-guardar">Guardar</button>`,
      onClose: () => (S.pagaRep = null),
    });
    pintarRepPaga();
  }
  function pintarRepPaga() {
    const X = S.pagaRep;
    const box = $("[data-pr-rep]");
    if (!X || !box) return;
    const P = S.A.params;
    const usadas = X.reparto.map((l) => l.destino);
    const libres = C.DESTINOS_ING.filter((k) => !usadas.includes(k));
    box.innerHTML = X.reparto.map((l, i) => `<div class="org-row"><span class="dot-c" style="--c:${DEST_ING_COLOR[l.destino]}"></span><div><div class="org-n">${esc(nombreDestIng(l.destino, P))}</div><div class="org-d">${esFondoIng(l.destino) ? "Hucha" : `Se queda en ${BN.d}`}</div></div><input class="input num-in" inputmode="decimal" data-pr-rl="${i}" value="${esc(l.importe)}" aria-label="Importe a ${esc(nombreDestIng(l.destino, P))}"><button type="button" class="x-btn" data-act="pr-del" data-i="${i}" aria-label="Quitar">${ico("close")}</button></div>`).join("") +
      (libres.length ? `<div style="padding:8px 0 6px"><select class="input" data-pr-add aria-label="Añadir destino"><option value="">+ Añadir otro destino</option><optgroup label="Huchas">${libres.filter(esFondoIng).map((k) => `<option value="${k}">${esc(nombreDestIng(k, P))}</option>`).join("")}</optgroup><optgroup label="Cuentas de ${BN.d}">${libres.filter((k) => !esFondoIng(k)).map((k) => `<option value="${k}">${esc(nombreDestIng(k, P))}</option>`).join("")}</optgroup></select></div>` : "");
    notaRepPaga();
  }
  function notaRepPaga() {
    const X = S.pagaRep;
    if (!X) return;
    const P = S.A.params;
    const suma = C.r2(X.reparto.reduce((a, l) => a + C.num(l.importe), 0));
    const ok = Math.abs(suma - X.total) < 0.005;
    const prop = X.propuesta.map((l) => `${nombreDestIng(l.destino, P).split(" · ")[0]} ${eur2(l.importe)}`).join(", ");
    const n = $("[data-pr-nota]");
    if (n) n.innerHTML = `<span class="reparto ${ok ? "ok" : "mal"}" style="display:inline-flex">${ok ? ico("check") : ""}<span class="num">Reparto: ${eur2(suma)} de ${eur2(X.total)}</span></span> Propuesta del plan: ${esc(prop)}. <button type="button" class="link-btn" data-act="pr-prop">Volver a la propuesta</button>`;
    const g = $("[data-act=paga-guardar]");
    if (g) g.disabled = !ok;
  }
  /** Gastos e ingresos apuntados en el periodo de la medición: para repasar si falta alguno */
  function repasoPeriodo(esp) {
    const R = S.reg;
    if (!esp || !R) return null;
    const A = S.A;
    const P = A.params;
    const desde = esp.prev.fecha, hasta = R.fecha;
    const mesR = C.mesBaseDeFecha(hasta);
    const base = A.base || mesR;
    const en = (f) => f > desde && f <= hasta;
    const gastos = S.datos.imprevistos.filter((i) => i.tipo === "real" && en(i.fecha)).sort((a, b) => a.fecha.localeCompare(b.fecha));
    const gPrev = S.datos.imprevistos.filter((i) => i.tipo === "simulado" && C.mesObjetivo(i, base) === mesR);
    const ingresos = C.listaIngresos(S.datos).filter((i) => i.tipo === "real" && en(i.fecha)).sort((a, b) => a.fecha.localeCompare(b.fecha));
    const iPrev = C.listaIngresos(S.datos).filter((i) => i.tipo === "previsto" && !i.periodico && C.mesIngreso(i, base) === mesR);
    const tG = C.r2(gastos.reduce((a, i) => a + i.importe, 0)), tI = C.r2(ingresos.reduce((a, i) => a + i.importe, 0));
    const fila = (x, tipo) => {
      const prev = x.tipo === "simulado" || x.tipo === "previsto";
      const act = tipo === "g" ? `data-act="imp-edit" data-id="${esc(x.id)}"` : `data-act="ing-edit" data-id="${esc(x.plantillaId || x.id)}"`;
      const donde = tipo === "g" ? x.origen.map((o) => C.nombreCuenta(o.cuenta, P)).join(" y ") : C.nombreOperativa(x.cuenta, P);
      return `<li><button type="button" class="rep-it" ${act}><span class="rep-f">${prev ? "Previsto" : C.fechaCorta(x.fecha)}</span><span class="rep-d">${esc(x.descripcion || x.concepto)}<small>${esc(donde)}${x.periodico ? " · periódico" : ""}</small></span><span class="num ${tipo === "g" ? "delta-neg" : "delta-pos"}">${tipo === "g" ? "−" : "+"}${eur2(x.importe)}</span></button></li>`;
    };
    const grupo = (t, lista, tipo, prevs) => `<div class="rep-g"><div class="rep-h"><b>${t}</b></div>${lista.length || prevs.length ? `<ul class="rep-l">${lista.map((x) => fila(x, tipo)).join("")}${prevs.map((x) => fila(x, tipo)).join("")}</ul>` : `<p class="note" style="margin:2px 0 6px">Ninguno apuntado.</p>`}</div>`;
    const resumen = `${gastos.length} ${plural(gastos.length, "gasto", "gastos")}${gastos.length ? ` · −${eur2(tG)}` : ""} · ${ingresos.length} ${plural(ingresos.length, "ingreso", "ingresos")}${ingresos.length ? ` · +${eur2(tI)}` : ""}`;
    const cuerpo = `<p class="note" style="margin:0 0 8px">Del ${C.fechaCorta(desde)} al ${C.fechaCorta(hasta)}. Si un saldo no cuadra, mirad si falta alguno. Toca uno para corregirlo.</p>
      ${grupo("Gastos extra", gastos, "g", gPrev)}${grupo("Ingresos extra", ingresos, "i", iPrev)}
      ${gPrev.length || iPrev.length ? `<p class="note" style="margin:4px 0 0">«Previsto»: estaba previsto para este mes y aún no se ha marcado como ocurrido.</p>` : ""}`;
    return { resumen, cuerpo, n: gastos.length + ingresos.length + gPrev.length + iPrev.length };
  }
  function seccionExtraRegistro(esp, P) {
    const R = S.reg;
    const extras = esp ? esp.extras : [];
    const NF = C.nombresFondo(P);
    const filaX = (x) => {
      const mov = !R.noMovidos.includes(x.ref);
      if (x.esPaga) {
        const rep = x.reparto.map((l) => `${nombreDestIng(l.destino, P).split(" · ")[0]} ${eur2(l.importe)}`).join(" · ");
        const cambiado = R.pagas && R.pagas[x.ref];
        return `<div class="x-row"><div><div class="row-t">${esc(x.concepto)} <span class="num muted">${eur2(x.total)}</span></div><div class="row-s">→ ${esc(rep)}${cambiado ? "" : " · propuesta del plan"}</div><button type="button" class="link-btn" data-act="paga-repartir" data-ref="${esc(x.ref)}">${cambiado ? "Cambiar el reparto" : "¿Lo repartisteis de otra forma?"}</button></div>${x.importe > 0 ? `<div class="seg" role="group" aria-label="${esc(x.concepto)}"><button type="button" data-act="reg-mov" data-ref="${esc(x.ref)}" data-v="1" aria-pressed="${mov}">Movido</button><button type="button" data-act="reg-mov" data-ref="${esc(x.ref)}" data-v="0" aria-pressed="${!mov}">Pendiente</button></div>` : ""}</div>`;
      }
      const dest = Object.keys(x.aFondos || {}).map((f) => NF[f]).join(" y ");
      const cta = C.nombreOperativa(x.cuenta, P);
      const sub = x.tipo === "paga" ? `El plan la reparte el día 3 · ${cta}` : x.desdeAntes ? `Pendiente de la vez anterior · ${cta}` : `Entró en ${cta}`;
      return `<div class="x-row"><div><div class="row-t">${esc(x.concepto)} <span class="num muted">${eur2(x.importe)}</span></div><div class="row-s">${esc(sub)} → ${esc(dest)}</div></div><div class="seg" role="group" aria-label="${esc(x.concepto)}"><button type="button" data-act="reg-mov" data-ref="${esc(x.ref)}" data-v="1" aria-pressed="${mov}">Movido</button><button type="button" data-act="reg-mov" data-ref="${esc(x.ref)}" data-v="0" aria-pressed="${!mov}">Pendiente</button></div></div>`;
    };
    return `<div class="reg-sec reg-extra"><h3 class="h3" style="margin:14px 0 2px">Dinero extra del periodo</h3>
      <p class="note" style="margin:0 0 6px">${extras.length ? "No cuenta como ahorro del día a día. Indica si ya está en su destino y lo esperado se ajusta." : "¿Ha entrado dinero que no es nómina o habéis tenido un gasto extra? Apuntadlo antes para que no se confunda con el ahorro del día a día."}</p>
      ${extras.map(filaX).join("")}
      <button type="button" class="btn small ghost" data-act="reg-extra" ${enViaje() ? "disabled" : ""}>${ico("plus")}Añadir un movimiento</button>
      ${(() => { const r = S.ruta === "registrar" ? null : repasoPeriodo(esp); return r ? `<details class="fold repaso repaso-movil"><summary>${ico("chev")}<span>Repasar lo apuntado<small>${esc(r.resumen)}</small></span></summary><div class="fold-b">${r.cuerpo}</div></details>` : ""; })()}</div>`;
  }
  /* ================= CIERRE DE MES GUIADO ================= */
  const mesActualCierre = () => { const h = hoyVista(); return C.diaDe(h) >= 3 ? C.ymDe(h) : C.addMonths(C.ymDe(h), -1); };
  const mesCierre = () => (S.cierreMes && S.cierreMes < mesActualCierre() ? S.cierreMes : mesActualCierre());
  const cerradoMes = (m) => { const e = S.datos.estados.filter((x) => x.tipo !== "plan" && C.mesBaseDeFecha(x.fecha) === m).slice(-1)[0]; return !!(e && e.cierre); };
  /** Meses anteriores sin cerrar: desde el último cerrado (o solo el mes pasado, si aún no se ha cerrado ninguno) */
  function mesesSinCerrar() {
    const act = mesActualCierre();
    const est = S.datos.estados.filter((e) => e.tipo !== "plan");
    if (!est.length) return [];
    const cerrados = est.filter((e) => e.cierre).map((e) => C.mesBaseDeFecha(e.fecha)).sort();
    const primero = C.mesBaseDeFecha(est[0].fecha);
    let m = cerrados.length ? C.addMonths(cerrados[cerrados.length - 1], 1) : C.addMonths(act, -1);
    if (m < primero) m = primero;
    const out = [];
    for (; m < act; m = C.addMonths(m, 1)) if (!cerradoMes(m)) out.push(m);
    return out.slice(-6);
  }
  const nombreMes = (m) => C.mesLargo(m).split(" de ")[0];
  const capital = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const medicionDelMes = (mes) => S.datos.estados.filter((e) => e.tipo !== "plan" && C.mesBaseDeFecha(e.fecha) === mes).slice(-1)[0] || null;
  const claveCierre = () => `sff4.cierre.${S.modo === "ejemplo" ? "ej." + ejemploActual().id : "real"}`;
  const todosProgresos = () => { try { const x = JSON.parse(LS.get(claveCierre()) || "{}"); return x && typeof x === "object" && !x.mes ? x : {}; } catch (e) { return {}; } };
  function progresoCierre(mes) {
    const p = todosProgresos()[mes] || {};
    return Object.assign({ mes, paso: 0 }, p, { hechos: p.hechos || {}, movidos: p.movidos || {} });
  }
  const guardarProgreso = (p) => { const t = todosProgresos(); t[p.mes] = p; Object.keys(t).sort().slice(0, -6).forEach((k) => delete t[k]); LS.set(claveCierre(), JSON.stringify(t)); };
  /** Los pasos del cierre, con lo que queda por hacer en cada uno */
  function pasosCierre(mes) {
    const A = S.A;
    const est = medicionDelMes(mes);
    const pr = progresoCierre(mes);
    const P = A.params;
    const N = A.nombres;
    const esUlt = est && A.ini && A.ini.ultimo.id === est.id;
    const pasado = mes < mesActualCierre();
    // 2. lo que hay que mover (cada «Hecho» se puede deshacer)
    const mover = [];
    if (esUlt && !pasado) {
      const ex = A.excedentes;
      ex.filas.filter((f) => f.excedente > 0).forEach((f) => mover.push({ id: `exc:${f.clave}`, t: `Lo que sobra de ${C.nombreOperativa(f.clave, P)}`, s: `A ${ex.destino.nombre}`, v: f.excedente, hecho: !!pr.hechos[`exc:${f.clave}`], act: "cierre-check", undo: "cierre-check" }));
      (A.porMover || []).forEach((x) => mover.push({ id: x.ref, t: x.concepto, s: `De ${C.nombreOperativa(x.cuenta, P)} a las huchas`, v: x.importe, hecho: false, act: "cierre-mover" }));
      Object.keys(pr.movidos).forEach((ref) => { if (!(A.porMover || []).some((x) => x.ref === ref)) { const x = pr.movidos[ref]; mover.push({ id: ref, t: x.t, s: x.s, v: x.v, hecho: true, undo: "cierre-desmover" }); } });
    }
    // 3. órdenes del día 3
    const cmp = A.comparacion;
    const ordenesPend = !cmp.hayConf || cmp.cambios.length > 0;
    // 4. metas, ventas y gastos previstos
    const metas = [];
    Object.values(A.proteccion || {}).forEach((x) => {
      const m = S.datos.metas.find((y) => y.id === x.metaId);
      if (x.activa && x.venta > 0 && x.ventasPlan[A.cicloOrdenes] && !((m.proteccion || {}).ventas || {})[A.cicloOrdenes]) metas.push({ t: `Vender ${eur(x.venta)} de Inversión para «${x.nombre}»`, s: "Y pasarlo a Objetivos. La ganancia tributa en la renta del ahorro.", btn: `<button type="button" class="btn small" data-act="venta-hecha" data-ref="${esc(`${x.metaId}|${A.cicloOrdenes}|${x.venta}`)}">${ico("check")}Hecho</button>` });
    });
    (A.metasEsteMes || []).forEach((it) => metas.push({ t: `Meta «${it.meta.nombre}»`, s: `Toca en ${C.mesLargo(it.mes)}. Cuando la paguéis, marcadla.`, btn: `<button type="button" class="btn small" data-act="meta-pagar" data-id="${esc(it.meta.id)}" data-clave="${esc(it.clave)}" data-mes="${esc(it.mes)}">${ico("check")}Marcar pagada</button>` }));
    (A.gastosEsteMes || []).forEach((i) => metas.push({ t: `Gasto previsto: ${i.descripcion}`, s: `${eur2(i.importe)} · ¿ya ha ocurrido? Ábrelo y márcalo como ocurrido.`, btn: `<button type="button" class="btn small" data-act="imp-edit" data-id="${esc(i.id)}">Abrir</button>` }));
    const cerrar = { id: "hecho", t: "Cerrar", hecho: !!(est && est.cierre) };
    return {
      mes, est, pr, N, esUlt, mover, metas, ordenesPend, pasado,
      // un mes ya pasado solo necesita su medición y cerrarlo: lo demás sale en el cierre del mes en curso
      pasos: pasado ? [{ id: "saldos", t: "Saldos", hecho: !!est }, cerrar] : [
        { id: "saldos", t: "Saldos", hecho: !!est },
        { id: "mover", t: "Mover dinero", hecho: !!est && mover.every((x) => x.hecho), vacio: !!est && !mover.length },
        { id: "ordenes", t: "Transferencias", hecho: !!est && !ordenesPend },
        { id: "metas", t: "Metas y gastos", hecho: !!est && !metas.length, vacio: !metas.length },
        cerrar,
      ],
    };
  }
  /** Tarjeta para Resumen y Este mes */
  function cardCierre() {
    const A = S.A;
    if (A.vacio || enViaje()) return "";
    const mes = mesActualCierre();
    const X = pasosCierre(mes);
    const nombre = nombreMes(mes);
    const pend = mesesSinCerrar();
    const lineaPend = pend.length ? `<p class="note cierre-pend">${ico("alert")}<span>${pend.length === 1 ? `${capital(nombreMes(pend[0]))} sigue sin cerrar.` : `${pend.length} meses sin cerrar (${pend.map((m) => C.mesCorto(m)).join(", ")}).`}</span><button type="button" class="link-btn" data-act="cierre-mes" data-m="${pend[pend.length === 1 ? 0 : 0]}">Cerrar ${esc(nombreMes(pend[0]))}</button></p>` : "";
    if (X.est && X.est.cierre) return `<p class="note cierre-ok">${ico("check")}${capital(nombre)} cerrado el ${C.fechaCorta(X.est.cierre)}.</p>${lineaPend}`;
    if (!X.est && C.diaDe(hoyVista()) < 5 && mes === C.ymDe(hoyVista())) return lineaPend;
    const hechos = X.pasos.filter((p) => p.hecho).length;
    return `<section class="card cierre-card"><div class="cierre-c"><div><p class="kicker">Día 5</p><h2 class="h2">Cierre de ${esc(nombre)}</h2><p class="sub">${X.est ? `Saldos apuntados. ${hechos} de ${X.pasos.length} pasos hechos.` : "Saldos → mover dinero → transferencias → metas → cerrar. En unos minutos."}</p>
      <div class="cierre-pr" role="img" aria-label="${hechos} de ${X.pasos.length} pasos">${X.pasos.map((p) => `<i class="${p.hecho ? "on" : ""}"></i>`).join("")}</div></div>
      <button type="button" class="btn primary" data-act="cierre-mes" data-m="">${hechos ? "Seguir" : "Empezar"}${ico("chev")}</button></div>${lineaPend}</section>`;
  }
  function vCierre() {
    const A = S.A;
    if (A.vacio) return vVacio();
    const mes = mesCierre();
    const X = pasosCierre(mes);
    const pr = X.pr;
    let paso = Math.min(Math.max(0, pr.paso || 0), X.pasos.length - 1);
    if (!X.est) paso = 0;
    const nombre = nombreMes(mes);
    // un mes pasado sin medición: el formulario propone una fecha de ese mes
    if (!X.est && X.pasado && (!S.reg || C.mesBaseDeFecha(S.reg.fecha) !== mes)) S.reg = { fecha: `${mes}-05`, v: {}, nota: "", noMovidos: null };
    const act = mesActualCierre();
    const pend = mesesSinCerrar();
    const opciones = Array.from(new Set(pend.concat(X.pasado ? [mes] : []).concat([act]))).sort();
    const selMes = opciones.length > 1 ? `<div class="seg seg-per cierre-meses" role="group" aria-label="Mes que cerráis">${opciones.map((m) => `<button type="button" data-act="cierre-mes" data-m="${m === act ? "" : m}" aria-pressed="${m === mes}">${esc(capital(C.mesCorto(m)))}${cerradoMes(m) ? " ✓" : ""}</button>`).join("")}</div>` : "";
    const P = A.params;
    const N = X.N;
    const p = X.pasos[paso];
    const nada = (t) => `<div class="cierre-nada">${ico("check")}<div><b>Nada que hacer</b><p class="note">${t}</p></div></div>`;
    let cuerpo = "";
    if (p.id === "saldos") {
      if (X.est && !pr.corregir) {
        cuerpo = `<div class="cierre-nada">${ico("check")}<div><b>Foto de saldos del ${C.fechaLarga(X.est.fecha)} guardada</b><p class="note">${eur(C.totalFondos(X.est.saldos))} en huchas. Si algo no cuadra, puedes corregirla.</p></div></div>
          <div class="btn-row"><button type="button" class="btn" data-act="est-editar" data-id="${esc(X.est.id)}">Corregir la foto</button></div>`;
      } else {
        const { formHTML, lede } = formRegistro();
        cuerpo = `<p class="note">${esc(lede)} Revisa la nómina real y el dinero extra, y apunta lo que marca cada cuenta.</p>${formHTML}`;
      }
    } else if (p.id === "mover") {
      cuerpo = !X.mover.length ? nada("No sobra dinero ni hay dinero extra por mover.")
        : `<p class="note">Movedlo a mano y marcad cada cosa al hacerla. Si os equivocáis, «Deshacer» la vuelve a dejar pendiente.</p><ul class="cierre-l">${X.mover.map((x) => `<li class="${x.hecho ? "hecho" : ""}"><div><b>${esc(x.t)}</b><small>${esc(x.s)}</small></div><span class="num">${eur2(x.v)}</span>${x.hecho ? `<span class="tag ok-t">${ico("check")}Hecho</span><button type="button" class="btn small" data-act="${x.undo}" data-ref="${esc(x.id)}">Deshacer</button>` : `<button type="button" class="btn small" data-act="${x.act}" data-ref="${esc(x.id)}" data-t="${esc(x.t)}" data-s="${esc(x.s)}" data-v="${x.v}">${ico("check")}Hecho</button>`}</li>`).join("")}</ul>`;
      cuerpo += bloqueTransfCierre(X);
    } else if (p.id === "ordenes") {
      const cmp = A.comparacion;
      const mesO = C.mesLargo(A.cicloOrdenes).split(" de ")[0];
      const filas = (cmp.hayConf ? cmp.cambios : cmp.filas).map((f) => `<li><div><b>${esc(N[f.miembro])} → ${esc(f.nombre)}</b><small>${f.cambia ? `Cámbiala en ${BN.d}` : `Ponla en ${BN.d}`}</small></div><span class="num">${f.cambia ? `<s class="muted">${eur(f.configurada)}</s> ` : ""}${eur(f.toca)}</span></li>`).join("");
      const mp = A.ordenes.metasProtegidas || [];
      const pagas = (A.pagasCiclo || []).length ? `<p class="note">Además, el día 3 llega la paga extra: ${A.pagasCiclo.map((x) => `${esc(N[x.miembro])} mueve ${eur(x.resto)}`).join(" y ")} (una transferencia puntual).</p>` : "";
      cuerpo = X.ordenesPend
        ? `<p class="note">Para el ${diaOrd()} de ${esc(mesO)}. ${cmp.hayConf ? `Cambian ${cmp.cambios.length} ${plural(cmp.cambios.length, "transferencia", "transferencias")}:` : "Aún no tenéis apuntadas vuestras transferencias. Las que tocan:"}</p><ul class="cierre-l">${filas}</ul>${mp.length ? `<p class="note">Incluye ${eur(A.ordenes.proteccion)} a Objetivos en vez de a Inversión por la protección de ${mp.map((x) => `«${esc(x.nombre)}»`).join(" y ")}.</p>` : ""}${pagas}
          <div class="btn-row"><button type="button" class="btn primary" data-act="ord-marcar">${ico("check")}${cmp.hayConf ? "Ya las he cambiado" : "Ya las he puesto así"}</button><button type="button" class="btn" data-act="ir" data-r="este-mes">Ver Este mes</button></div>`
        : nada(`Vuestras transferencias ya sirven para el ${diaOrd()} de ${mesO}.`) + pagas;
    } else if (p.id === "metas") {
      cuerpo = !X.metas.length ? nada("Ni ventas, ni metas que pagar, ni gastos previstos este mes.")
        : `<ul class="cierre-l">${X.metas.map((x) => `<li><div><b>${esc(x.t)}</b><small>${esc(x.s)}</small></div>${x.btn}</li>`).join("")}</ul>`;
    } else {
      // lo del mes que se cierra (no siempre el último)
      const sob = X.est ? (A.sobrantes || []).filter((x) => x.mes === mes).slice(-1)[0] || null : A.sobrante;
      const pu = X.est ? (A.plan.puntos || []).find((q) => q.mes === mes && q !== A.plan.puntos[0]) || null : A.plan.ultimo;
      const pend = X.pasos.slice(0, -1).filter((q) => !q.hecho);
      const cerrado = X.est && X.est.cierre;
      const sig = mesesSinCerrar().filter((m) => m !== mes)[0] || (mes !== act ? act : null);
      cuerpo = `<div class="mini-kpis"><div><span class="lbl">${!sob ? "Lo que sobró" : sob.total >= 0 ? "Os sobró" : "Gastasteis de más"}</span><b class="num ${sob ? (sob.total >= 0 ? "delta-pos" : "delta-neg") : ""}">${sob ? eur(Math.abs(sob.total)) : "—"}</b><small>${sob ? `En ${BN.d}, ${esc(nombre)}` : "Con dos fotos de saldos seguidas"}</small></div><div><span class="lbl">Frente al plan</span><b class="num ${pu ? (pu.dif >= 0 ? "delta-pos" : "delta-neg") : ""}">${pu ? eur(pu.dif, { signo: true }) : "—"}</b><small>Sin contar la bolsa</small></div></div>
        ${pend.length ? `<p class="note warn">Quedan pasos sin terminar: ${pend.map((q) => q.t.toLowerCase()).join(", ")}. Podéis cerrar igualmente.</p>` : ""}
        <div class="btn-row" style="margin-top:12px">${cerrado ? `<span class="tag ok-t">${ico("check")}${nombre[0].toUpperCase() + nombre.slice(1)} cerrado</span>` : `<button type="button" class="btn primary" data-act="cierre-cerrar">${ico("check")}Cerrar ${esc(nombre)}</button>`}${S.modo === "real" ? `<button type="button" class="btn" data-act="${puedeDescargar() ? "descargar" : "copiar"}">${ico(puedeDescargar() ? "download" : "copy")}Guardar copia</button>` : ""}</div>
        ${X.pasado ? `<p class="note">Es un mes ya pasado: lo que quedara por mover, las transferencias y las metas salen en el cierre de ${esc(nombreMes(act))}.</p>` : ""}
        ${cerrado && sig ? `<div class="btn-row" style="margin-top:10px"><button type="button" class="btn primary" data-act="cierre-mes" data-m="${sig === act ? "" : sig}">Ir al cierre de ${esc(nombreMes(sig))}${ico("chev")}</button></div>` : ""}
        ${S.modo === "real" ? `<p class="note">${syActivo() ? "Pulsad «Guardar cambios» (arriba) para que el cierre llegue al otro móvil. Una vez al mes, guardad también la copia en iCloud: es vuestra copia de seguridad." : "Guardad la copia en iCloud al terminar: es el archivo con todo."}</p>` : ""}`;
    }
    const nav = `<ol class="cierre-pasos" style="grid-template-columns:repeat(${X.pasos.length}, minmax(0, 1fr))">${X.pasos.map((q, i) => `<li><button type="button" class="${i === paso ? "act" : ""} ${q.hecho ? "hecho" : ""}" data-act="cierre-paso" data-i="${i}" ${!X.est && i > 0 ? "disabled" : ""}><span>${q.hecho ? ico("check") : i + 1}</span>${esc(q.t).replace("Transferencias", "Transfe&shy;rencias")}</button></li>`).join("")}</ol>`;
    const pie = `<div class="btn-row cierre-pie">${paso > 0 ? `<button type="button" class="btn" data-act="cierre-paso" data-i="${paso - 1}">${ico("left")}Anterior</button>` : ""}<span style="flex:1"></span>${paso < X.pasos.length - 1 ? `<button type="button" class="btn ${p.hecho || p.vacio ? "primary" : ""}" data-act="cierre-paso" data-i="${paso + 1}" ${!X.est ? "disabled" : ""}>${p.hecho || p.vacio ? "Siguiente" : "Saltar este paso"}</button>` : `<button type="button" class="btn" data-act="ir" data-r="resumen">Volver al Resumen</button>`}</div>`;
    return head(`Cierre de mes · paso ${paso + 1} de ${X.pasos.length}`, `Cierre de ${esc(nombre)}${mes.slice(0, 4) !== act.slice(0, 4) ? ` de ${mes.slice(0, 4)}` : ""}`, X.pasado ? "Mes ya pasado: solo hace falta su foto de saldos para cerrarlo." : "") + selMes + nav + `<section class="card cierre-paso">${cardHead(esc(`${paso + 1}. ${p.t}`), "")}${cuerpo}${pie}</section>`;
  }
  function irPasoCierre(i) {
    const mes = mesCierre();
    const pr = progresoCierre(mes);
    pr.paso = i;
    pr.corregir = false;
    guardarProgreso(pr);
    render();
    window.scrollTo(0, 0);
  }
  /* ---------- importes raros al registrar: errores al teclear y saltos grandes ---------- */
  const NOMBRE_CAMPO = (k) => {
    const P = S.A.params;
    const m = { fondoPersonalMiembroA: `Colchón de ${P.familia.nombreMiembroA}`, fondoPersonalMiembroB: `Colchón de ${P.familia.nombreMiembroB}`, fondoEmergencia: "Hucha de emergencia", fondoObjetivos: "Objetivos", fondoInversion: "Inversión", inversionAportado: "Inversión: lo aportado" };
    return m[k] || C.nombreOperativa(k, P);
  };
  const ENTRA_INGRESO = (k) => ["comun", "personalA", "personalB", "fondoEmergencia", "fondoObjetivos", "fondoPersonalMiembroA", "fondoPersonalMiembroB"].includes(k);
  const CUENTA_GASTO = { fondoEmergencia: "emergencia", fondoObjetivos: "objetivos", fondoInversion: "inversion", fondoPersonalMiembroA: "personalA", fondoPersonalMiembroB: "personalB", comun: "comun" };
  function cifrasCambiadas(a, b) {
    const x = String(Math.round(a)), y = String(Math.round(b));
    if (x.length !== y.length || x === y) return false;
    const dif = [];
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) dif.push(i);
    return dif.length === 2 && dif[1] === dif[0] + 1 && x[dif[0]] === y[dif[1]] && x[dif[1]] === y[dif[0]];
  }
  /** Revisa un importe frente a lo esperado. Devuelve null si parece normal */
  function revisarImporte(k, v, e) {
    if (e == null || !isFinite(v)) return null;
    const d = C.r2(v - e), ad = Math.abs(d), ae = Math.abs(e);
    let tipo = null;
    if (ae >= 50 && v > 0) {
      const r = v / e;
      if (Math.abs(r - 10) <= 1) tipo = "ceroMas";
      else if (Math.abs(r - 0.1) <= 0.01) tipo = "ceroMenos";
      else if (v < 100 && Math.abs(v * 1000 - e) <= 0.15 * ae) tipo = "coma";
      else if (ad >= 9 && cifrasCambiadas(v, e)) tipo = "cifras";
    }
    const inv = k === "fondoInversion";
    if (!tipo && ad <= Math.max(300, (inv ? 0.08 : 0.15) * ae)) return null;
    return { tipo: tipo || "salto", d, v, e, inv };
  }
  function avisoCampo(k) {
    const R = S.reg;
    if (!R) return null;
    const raw = R.v[k];
    if (raw == null || String(raw).trim() === "") return null;
    if ((R.ok || {})[k] === String(raw)) return null;
    const esp = espRegistro();
    if (!esp) return null;
    const e = ["comun", "personalA", "personalB"].includes(k) ? esp.operativos[k] : k === "inversionAportado" ? esp.aportado : esp.saldos[k];
    return revisarImporte(k, C.num(raw), e);
  }
  function avisoCampoHTML(k) {
    const a = avisoCampo(k);
    if (!a) return "";
    const n = NOMBRE_CAMPO(k);
    const txt = {
      ceroMas: `¿Un cero de más? Has puesto ${eur2(a.v)} y se esperaban unos ${eur2(a.e)}.`,
      ceroMenos: `¿Falta un cero? Has puesto ${eur2(a.v)} y se esperaban unos ${eur2(a.e)}.`,
      coma: `¿Querías escribir ${eur2(a.v * 1000)}? Para los miles no hace falta coma: escribe ${Math.round(a.v * 1000)}.`,
      cifras: `¿Dos cifras cambiadas de orden? Has puesto ${eur2(a.v)} y se esperaban ${eur2(a.e)}.`,
      salto: `${n}: ${eur2(a.v)}, se esperaban ${eur2(a.e)} (${eur2(a.d).replace(/^(?!−)/, "+")}). ¿Seguro?${a.inv ? " La bolsa lo mueve, pero más de un 8 % en un mes es raro." : a.d < 0 && CUENTA_GASTO[k] ? " Si pagasteis algo desde aquí, apuntadlo como gasto extra." : a.d > 0 && ENTRA_INGRESO(k) ? " Si os ha llegado dinero que no es nómina, apuntadlo como ingreso extra." : ""}`,
    }[a.tipo];
    const gasto = a.tipo === "salto" && a.d < 0 && !a.inv && CUENTA_GASTO[k] ? `<button type="button" class="btn small" data-act="reg-gasto" data-k="${k}" data-v="${-a.d}">Apuntar gasto</button>`
      : a.tipo === "salto" && a.d > 0 && !a.inv && ENTRA_INGRESO(k) ? `<button type="button" class="btn small" data-act="reg-ingreso" data-k="${k}" data-v="${a.d}">Apuntar ingreso</button>` : "";
    const trf = a.tipo === "salto" && !a.inv && (C.esOper(k) || C.esFondo(k)) ? `<button type="button" class="btn small" data-act="reg-trf" data-k="${k}" data-v="${a.d}">Apuntar transferencia</button>` : "";
    return `<div class="reg-aviso-in">${ico("alert")}<div><p>${esc(txt)}</p><div class="btn-row"><button type="button" class="btn small" data-act="reg-ok" data-k="${k}">Es correcto</button><button type="button" class="btn small" data-act="reg-esp" data-k="${k}" data-v="${a.e}">Usar lo esperado</button>${gasto}${trf}</div></div></div>`;
  }
  function pintarAviso(k) { const el = $(`[data-aviso="${k}"]`); if (el) el.innerHTML = avisoCampoHTML(k); }
  function actualizarDif(k) {
    pintarAviso(k);
    const R = S.reg;
    const el = $(`[data-dif="${k}"]`);
    if (!el || !R) return;
    const esp = espRegistro();
    const raw = R.v[k];
    if (!esp || raw == null || String(raw).trim() === "") { el.textContent = ""; return; }
    const inp = $(`[data-reg="${k}"]`);
    const g = inp ? inp.getAttribute("data-g") : "s";
    const e = g === "o" ? esp.operativos[k] : g === "a" ? esp.aportado : esp.saldos[k];
    const d = C.r2(C.num(raw) - e);
    el.textContent = Math.abs(d) < 0.5 ? "= esperado" : g === "o" ? `${eur2(d).replace(/^(?!−)/, "+")} · ${d > 0 ? "gastado de menos" : "gastado de más"}` : eur2(d).replace(/^(?!−)/, "+");
    el.className = "dif " + (Math.abs(d) < 0.5 ? "ok-t" : g !== "o" && Math.abs(d) >= Math.max(5, Math.abs(e) * 0.01) ? "ch-t" : "");
  }
  function guardarMedicion(forzar) {
    if (bloqueadoPorViaje()) return;
    const R = S.reg;
    const P = C.paramsEnFecha(S.datos, R.fecha);
    const F = camposRegistro(P);
    const todos = F.fondos.map((f) => f.k).concat(F.oper.map((f) => f.k));
    const falta = todos.filter((k) => R.v[k] == null || String(R.v[k]).trim() === "");
    if (R.v.inversionAportado != null && String(R.v.inversionAportado).trim() !== "" && !(C.num(R.v.inversionAportado) >= 0)) falta.push("inversionAportado");
    const err = $("[data-reg-err]");
    $$("[data-reg]").forEach((i) => i.classList.toggle("bad", falta.includes(i.getAttribute("data-reg"))));
    if (!R.fecha) { err.textContent = "Falta la fecha."; err.classList.remove("hidden"); return; }
    if (falta.length) { err.textContent = `Faltan ${falta.length} ${plural(falta.length, "saldo", "saldos")}. Puedes rellenarlos con lo esperado.`; err.classList.remove("hidden"); return; }
    // importes raros sin revisar: se confirman todos juntos antes de guardar
    const raros = todos.concat(["inversionAportado"]).map((k) => ({ k, a: avisoCampo(k) })).filter((x) => x.a);
    if (raros.length && !forzar) {
      err.innerHTML = `<b>Revisa ${raros.length === 1 ? "este importe" : `estos ${raros.length} importes`} antes de guardar:</b><ul class="lineas">${raros.map((x) => `<li><span>${esc(NOMBRE_CAMPO(x.k))}</span><span>${eur2(x.a.v)} · se esperaban ${eur2(x.a.e)}</span></li>`).join("")}</ul><div class="btn-row" style="margin-top:8px"><button type="button" class="btn small primary" data-act="reg-forzar">Están bien, guardar</button></div>`;
      err.classList.remove("hidden");
      $$("[data-reg]").forEach((i) => i.classList.toggle("warn-in", raros.some((x) => x.k === i.getAttribute("data-reg"))));
      err.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    const saldos = {}, operativos = {};
    F.fondos.forEach((f) => (saldos[f.k] = C.r2(C.num(R.v[f.k]))));
    F.oper.forEach((f) => (operativos[f.k] = C.r2(C.num(R.v[f.k]))));
    const previa = S.datos.estados.find((e) => e.fecha === R.fecha);
    const est = { id: previa ? previa.id : C.genId("est"), fecha: R.fecha, tipo: "real", nota: R.nota.trim(), guardadoEn: C.nowISO(), saldos, operativos };
    const ap = R.v.inversionAportado;
    if (ap != null && String(ap).trim() !== "") est.inversionAportado = C.r2(C.num(ap));
    // dinero extra: lo que no se ha movido queda pendiente en esta medición
    const noMov = R.noMovidos || [];
    const espG = C.esperadoEn(S.datos, R.fecha, null, { noMovidos: noMov, repartoPagas: R.pagas || {} });
    const pend = espG ? espG.extras.filter((x) => noMov.includes(x.ref)).map((x) => ({ ref: x.ref, tipo: x.desdeAntes ? ((espG.prev.pendientesDeMover || []).find((p) => p.ref === x.ref) || {}).tipo || "ingreso" : x.tipo, concepto: x.concepto, cuenta: x.cuenta, importe: x.importe, aFondos: x.aFondos })) : [];
    if (espG) espG.extras.forEach((x) => {
      if (!x.ref.startsWith("ing:")) return;
      ponerMovido(S.datos, x.ref, !noMov.includes(x.ref));
    });
    const nuevaEst = previa ? Object.assign({}, previa, est) : est;
    // cuentas de los niños: solo lo que vale cada una (opcional)
    const valNin = {};
    Object.keys(R.ninos || {}).forEach((id) => { const v = R.ninos[id]; if (v != null && String(v).trim() !== "" && C.num(v) >= 0) valNin[id] = C.r2(C.num(v)); });
    if (Object.keys(valNin).length) nuevaEst.ninos = Object.assign({}, (previa && previa.ninos) || {}, valNin);
    if (pend.length) nuevaEst.pendientesDeMover = pend; else delete nuevaEst.pendientesDeMover;
    const pagas = espG ? espG.extras.filter((x) => x.esPaga).map((x) => ({ ref: x.ref, miembro: x.miembro, importe: x.total, reparto: x.reparto.map((l) => ({ destino: l.destino, importe: C.r2(l.importe) })), personalPlan: C.r2(x.propuesta.filter((l) => !C.FONDOS.includes(l.destino)).reduce((a, l) => a + l.importe, 0)) })) : [];
    if (pagas.length) nuevaEst.pagas = pagas; else delete nuevaEst.pagas;
    // nóminas: solo se guardan si difieren del Anexo
    const espN = C.nominaEsperada(S.datos, R.fecha);
    const nom = {};
    ["A", "B"].forEach((m) => { const v = R.nom && R.nom[m]; if (v != null && String(v).trim() !== "" && Math.abs(C.num(v) - espN[m]) >= 0.5) nom[m] = C.r2(C.num(v)); });
    if (Object.keys(nom).length) nuevaEst.nominas = nom; else delete nuevaEst.nominas;
    // protección de metas: lo que este ciclo pasó de Inversión a Objetivos (solo en mediciones nuevas)
    if (!previa) {
      const pr = C.proteccionParaMedicion(S.datos, S.A, R.fecha);
      // la parte de las pagas solo cuenta si el reparto real la llevó a Objetivos
      const plan = pr.reduce((a, x) => a + (x.paga || 0), 0);
      if (plan > 0 && espG) {
        const obj = (l) => l.filter((y) => y.destino === "fondoObjetivos").reduce((a, y) => a + C.num(y.importe), 0);
        const real = espG.extras.filter((x) => x.esPaga && x.protegido > 0).reduce((a, x) => a + Math.min(x.protegido, Math.max(0, obj(x.reparto) - (obj(x.propuesta) - x.protegido))), 0);
        const f = Math.min(1, real / plan);
        pr.forEach((x) => { if (x.paga) { x.paga = C.r2(x.paga * f); if (!x.paga) delete x.paga; } });
      }
      const prOk = pr.filter((x) => x.importe > 0 || x.paga > 0);
      if (prOk.length) nuevaEst.proteccion = prOk;
    }
    S.datos.estados = S.datos.estados.filter((e) => e.fecha !== R.fecha).concat([nuevaEst]);
    S.datos.estados.sort((a, b) => (a.fecha + a.guardadoEn).localeCompare(b.fecha + b.guardadoEn));
    S.datos.guardadoEn = C.nowISO();
    S.descCambio = `Foto de saldos del ${C.fechaCorta(est.fecha)}`;
    persistir();
    recalcular();
    S.regRes = { id: est.id, fecha: est.fecha, esUltima: S.A.ini && S.A.ini.ultimo.id === est.id };
    S.reg = null;
    if (S.ruta === "cierre") { S.regRes = null; const pr = progresoCierre(mesCierre()); pr.paso = 1; guardarProgreso(pr); }
    pintarShell();
    render();
    window.scrollTo(0, 0);
  }
  function resultadoRegistro() {
    const A = S.A;
    const r = S.regRes;
    const claves = ["ordenes", "futuros", "saldos", "excedente"];
    const lista = A.avisos.filter((a) => claves.includes(a.clave) || /^Faltan /.test(a.titulo) || (!a.clave && a.nivel !== "info"));
    let ordenesSinConf = "";
    if (!A.comparacion.hayConf) {
      ordenesSinConf = `<div class="aviso accion"><span class="ic">${ico("arrow")}</span><div><div class="aviso-t">Transferencias para el ${diaOrd()} de ${C.mesLargo(A.cicloOrdenes).split(" de ")[0]}</div><div class="aviso-x">Aún no has apuntado las que tienes puestas. Estas son las que tocan:</div><ul class="lineas">${A.comparacion.filas.map((f) => `<li><span>${esc(A.nombres[f.miembro])} → ${esc(f.nombre)}</span><span>${eur(f.toca)}</span></li>`).join("")}</ul></div><span></span></div>`;
    }
    const nota = r.esUltima ? "" : `<p class="note">Esta foto de saldos no es la más reciente: los avisos se calculan con la del ${C.fechaLarga(A.ini.ultimo.fecha)}.</p>`;
    return `<section class="card" style="margin-bottom:14px;border-color:color-mix(in srgb,var(--accent) 40%,transparent)">${cardHead(`Guardado el ${C.fechaLarga(r.fecha)}`, lista.length || ordenesSinConf ? "Esto es lo que hay que hacer ahora:" : "Todo cuadra con lo previsto.", `<button class="icon-btn" data-act="reg-cerrar-res" aria-label="Cerrar">${ico("close")}</button>`)}${nota}<div class="avisos">${ordenesSinConf}${lista.map(avisoHTML).join("")}</div><div class="btn-row" style="margin-top:12px">${!A.comparacion.hayConf ? `<button class="btn" data-act="ord-marcar">${ico("check")}Ya las he puesto así en ${BN.d}</button>` : ""}${S.modo === "real" ? `<button class="btn primary" data-act="${puedeDescargar() ? "descargar" : "copiar"}">${ico(puedeDescargar() ? "download" : "copy")}${puedeDescargar() ? "Descargar copia" : "Copiar contenido"}</button>` : ""}</div></section>`;
  }

  function filaMedicion(e) {
    return `<button class="row" data-act="est-ver" data-id="${esc(e.id)}"><div><div class="row-t">${C.fechaLarga(e.fecha)}</div><div class="row-s">${esc(e.nota || "Sin nota")}</div></div><span class="row-v" style="display:flex;align-items:center;gap:6px">${eur(C.totalFondos(e.saldos))}<span class="muted">${ico("chev")}</span></span></button>`;
  }
  function verMedicion(id) {
    const e = S.datos.estados.find((x) => x.id === id);
    if (!e) return;
    const P = C.paramsEnFecha(S.datos, e.fecha);
    const F = camposRegistro(P);
    const esp = C.esperadoEn(S.datos, e.fecha, e.id, { noMovidos: (e.pendientesDeMover || []).map((x) => x.ref), nominas: e.nominas, repartoPagas: C.repartoDeEstado(e) });
    const fila = (f, g) => {
      const v = g === "o" ? e.operativos[f.k] : g === "a" ? e.inversionAportado : e.saldos[f.k];
      const ev = esp ? (g === "o" ? esp.operativos[f.k] : g === "a" ? esp.aportado : esp.saldos[f.k]) : null;
      const dd = ev != null ? C.r2(v - ev) : null;
      const sub = ev == null ? "" : Math.abs(dd) < 0.5 ? `<div class="row-s">Como se esperaba</div>` : `<div class="row-s">Esperado ${eur2(ev)} · <span class="${g !== "o" ? "ch-t" : ""}">${eur2(dd).replace(/^(?!−)/, "+")}</span></div>`;
      return `<div class="row"><div><div class="row-t" style="display:flex;gap:8px;align-items:center"><span class="dot-c" style="--c:${f.c}"></span>${esc(f.n)}</div>${sub}</div><div class="row-v">${eur2(v)}</div></div>`;
    };
    const totO = C.r2(C.OPERATIVOS.reduce((a, k) => a + e.operativos[k], 0));
    const guardada = e.guardadoEn ? ` Guardada el ${new Date(e.guardadoEn).toLocaleString("es-ES", { dateStyle: "medium", timeStyle: "short" })}.` : "";
    abrirSheet({
      titulo: `Foto de saldos del ${C.fechaLarga(e.fecha)}`,
      cuerpo: `${e.nota ? `<p class="callout">${esc(e.nota)}</p>` : ""}
        <div><h3 class="h3">Huchas · ${eur2(C.totalFondos(e.saldos))}</h3><div class="rows">${F.fondos.map((f) => fila(f, "s")).join("")}${e.inversionAportado != null ? fila({ k: "inversionAportado", n: "Inversión: lo aportado", c: GR.inversion.c }, "a") + `<div class="row"><div><div class="row-t">Efecto de la bolsa</div><div class="row-s">Valor menos lo aportado</div></div><div class="row-v">${eur2(C.r2(e.saldos.fondoInversion - e.inversionAportado)).replace(/^(?!−)/, "+")}</div></div>` : ""}</div></div>
        <div><h3 class="h3">Cuentas del día a día · ${eur2(totO)}</h3><div class="rows">${F.oper.map((f) => fila(f, "o")).join("")}</div></div>
        ${e.nominas ? `<div><h3 class="h3">Nóminas recibidas</h3><div class="rows">${["A", "B"].map((m) => { const dn = C.difNomina(S.datos, e); return `<div class="row"><div><div class="row-t">${esc(P.familia["nombreMiembro" + m])}</div><div class="row-s">Reglas ${eur2(dn.esperada[m])}${Math.abs(dn[m]) >= 0.5 ? ` · <span class="ch-t">${eur2(dn[m]).replace(/^(?!−)/, "+")}</span>` : ""}</div></div><div class="row-v">${eur2(e.nominas[m] != null ? e.nominas[m] : dn.esperada[m])}</div></div>`; }).join("")}</div></div>` : ""}
        ${e.ninos && Object.keys(e.ninos).length ? `<div><h3 class="h3">Cuentas de los niños</h3><div class="rows">${Object.keys(e.ninos).map((id) => { const n = (S.datos.ninos || []).find((x) => x.id === id); return `<div class="row"><div><div class="row-t" style="display:flex;gap:8px;align-items:center"><span class="dot-c" style="--c:var(--f-ninos)"></span>${esc(n ? n.nombre : "Cuenta borrada")}</div>${n ? `<div class="row-s">Aportado hasta entonces ${eur2(C.aportadoNino(S.datos, n, e.fecha).total)}</div>` : ""}</div><div class="row-v">${eur2(e.ninos[id])}</div></div>`; }).join("")}</div></div>` : ""}
        ${(e.pendientesDeMover || []).length ? `<div><h3 class="h3">Dinero extra pendiente de mover</h3><div class="rows">${e.pendientesDeMover.map((x) => `<div class="row"><div><div class="row-t">${esc(x.concepto)}</div><div class="row-s">${esc(C.nombreOperativa(x.cuenta, P))}</div></div><div class="row-v">${eur2(x.importe)}</div></div>`).join("")}</div></div>` : ""}
        <p class="note">${esp ? `Lo esperado se calcula desde la foto de saldos del ${C.fechaCorta(esp.prev.fecha)}${esp.reales.length ? `, descontando ${esp.reales.map((i) => esc(i.descripcion)).join(", ")}` : ""}.` : "Primera foto de saldos: no hay saldo esperado."}${guardada}</p>`,
      pie: `<button class="btn danger" data-act="est-borrar" data-id="${esc(e.id)}" data-2step="Borrar de verdad">Borrar</button><span style="flex:1"></span><button class="btn primary" data-act="est-editar" data-id="${esc(e.id)}">Editar</button>`,
    });
  }
  function editarMedicion(id) {
    const e = S.datos.estados.find((x) => x.id === id);
    if (!e) return;
    const P = C.paramsEnFecha(S.datos, e.fecha);
    const F = camposRegistro(P);
    const esp = C.esperadoEn(S.datos, e.fecha, e.id, { noMovidos: (e.pendientesDeMover || []).map((x) => x.ref), nominas: e.nominas, repartoPagas: C.repartoDeEstado(e) });
    const X = (S.estEdit = { id, fecha: e.fecha, nota: e.nota || "", v: {} });
    F.fondos.forEach((f) => (X.v[f.k] = fmtIn(e.saldos[f.k])));
    F.oper.forEach((f) => (X.v[f.k] = fmtIn(e.operativos[f.k])));
    X.v.inversionAportado = e.inversionAportado != null ? fmtIn(e.inversionAportado) : "";
    X.ninos = {};
    (S.datos.ninos || []).forEach((n) => (X.ninos[n.id] = e.ninos && e.ninos[n.id] != null ? fmtIn(e.ninos[n.id]) : ""));
    const espN = C.nominaEsperada(S.datos, e.fecha);
    X.nom = { A: fmtIn(e.nominas && e.nominas.A != null ? e.nominas.A : espN.A), B: fmtIn(e.nominas && e.nominas.B != null ? e.nominas.B : espN.B) };
    const fila = (f, g) => {
      const ev = esp ? (g === "o" ? esp.operativos[f.k] : g === "a" ? esp.aportado : esp.saldos[f.k]) : null;
      return `<div class="reg-row ${g === "a" ? "reg-sub" : ""}"><div class="reg-n"><span class="dot-c" style="--c:${f.c}"></span>${esc(f.n)}${g === "a" ? "<small>Opcional</small>" : ""}</div><div class="reg-e">${ev != null ? `Esperado ${eur2(ev)}` : ""}</div><input class="input num-in" inputmode="decimal" autocomplete="off" data-est="${f.k}" value="${esc(X.v[f.k])}" aria-label="${esc(f.n)}"></div>`;
    };
    abrirSheet({
      titulo: "Corregir foto",
      cuerpo: `<div class="form-grid two"><div class="field"><label for="est-f">Fecha</label><input id="est-f" class="input" type="date" data-est-fecha value="${esc(X.fecha)}"></div><div class="field"><label for="est-n">Nota</label><input id="est-n" class="input" data-est-nota value="${esc(X.nota)}" maxlength="120"></div></div>
        <div><h3 class="h3" style="margin-bottom:2px">Huchas</h3>${F.fondos.map((f) => fila(f, "s")).join("")}${fila({ k: "inversionAportado", n: "Inversión: lo aportado", c: GR.inversion.c }, "a")}</div>
        <div><h3 class="h3" style="margin-bottom:2px">Cuentas del día a día</h3>${F.oper.map((f) => fila(f, "o")).join("")}</div>
        <div><h3 class="h3" style="margin-bottom:2px">Nóminas recibidas</h3>${["A", "B"].map((m) => `<div class="reg-row reg-sub"><div class="reg-n">Nómina de ${esc(P.familia["nombreMiembro" + m])}<small>Según vuestras reglas: ${eur2(espN[m])}</small></div><div class="reg-e"></div><input class="input num-in" inputmode="decimal" autocomplete="off" data-est-nom="${m}" value="${esc(X.nom[m])}" aria-label="Nómina de ${esc(P.familia["nombreMiembro" + m])}"></div>`).join("")}</div>
        ${(S.datos.ninos || []).length ? `<div><h3 class="h3" style="margin-bottom:2px">Cuentas de los niños</h3>${S.datos.ninos.map((n) => `<div class="reg-row reg-sub"><div class="reg-n"><span class="dot-c" style="--c:var(--f-ninos)"></span>${esc(n.nombre)}<small>Opcional · lo que vale</small></div><div class="reg-e">Aportado ${eur2(C.aportadoNino(S.datos, n, X.fecha).total)}</div><input class="input num-in" inputmode="decimal" autocomplete="off" data-est-nino="${esc(n.id)}" value="${esc(X.ninos[n.id])}" aria-label="Cuenta de ${esc(n.nombre)}"></div>`).join("")}</div>` : ""}`,
      pie: `<span class="err" data-est-err style="flex:1 1 160px"></span><button class="btn" data-act="est-ver" data-id="${esc(id)}">Cancelar</button><button class="btn primary" data-act="est-guardar">Guardar cambios</button>`,
      onClose: () => (S.estEdit = null),
    });
  }
  function guardarEdicionMedicion() {
    const X = S.estEdit;
    if (!X) return;
    const err = $("[data-est-err]");
    const vacios = Object.keys(X.v).filter((k) => k !== "inversionAportado" && String(X.v[k] == null ? "" : X.v[k]).trim() === "");
    if (!X.fecha) { err.textContent = "Falta la fecha."; return; }
    if (vacios.length) { err.textContent = `Faltan ${vacios.length} ${plural(vacios.length, "saldo", "saldos")}.`; return; }
    if (S.datos.estados.some((e) => e.fecha === X.fecha && e.id !== X.id)) { err.textContent = "Ya hay otra foto ese día."; return; }
    const saldos = {}, operativos = {};
    C.FONDOS.forEach((k) => (saldos[k] = C.r2(C.num(X.v[k]))));
    C.OPERATIVOS.forEach((k) => (operativos[k] = C.r2(C.num(X.v[k]))));
    const cambio = { fecha: X.fecha, nota: X.nota.trim(), saldos, operativos, guardadoEn: C.nowISO() };
    const apV = String(X.v.inversionAportado == null ? "" : X.v.inversionAportado).trim();
    const nomE = Object.assign({}, X.nom || {});
    const ninE = Object.assign({}, X.ninos || {});
    const id = X.id;
    cerrarSheet(true);
    cambiar((d) => {
      const i = d.estados.findIndex((e) => e.id === id);
      if (i >= 0) {
        d.estados[i] = Object.assign({}, d.estados[i], cambio);
        if (apV) d.estados[i].inversionAportado = C.r2(C.num(apV)); else delete d.estados[i].inversionAportado;
        const espN = C.nominaEsperada(d, d.estados[i].fecha);
        const nom = {};
        ["A", "B"].forEach((m) => { const v = nomE[m]; if (v != null && String(v).trim() !== "" && Math.abs(C.num(v) - espN[m]) >= 0.5) nom[m] = C.r2(C.num(v)); });
        if (Object.keys(nom).length) d.estados[i].nominas = nom; else delete d.estados[i].nominas;
        const nin = {};
        Object.keys(ninE).forEach((id) => { const v = ninE[id]; if (v != null && String(v).trim() !== "") nin[id] = C.r2(C.num(v)); });
        if (Object.keys(nin).length) d.estados[i].ninos = nin; else delete d.estados[i].ninos;
      }
      d.estados.sort((a, b) => (a.fecha + a.guardadoEn).localeCompare(b.fecha + b.guardadoEn));
    }, "Foto de saldos corregida");
  }

  /* ================= IMPREVISTOS ================= */
  /* ---------- filtros de listas ---------- */
  const FILTROS_DEF = {
    imp: { anio: "nav", mes: "", cuentas: [], estados: [], meta: "todos", min: "", max: "" },
    ing: { anio: "todos", mes: "", estados: [], min: "", max: "" },
    met: { anio: "todos", estados: [], origen: "todos", rep: "todos", min: "", max: "" },
    dom: { per: [], imp: "todos", cuentas: [], tipo: [], estado: [], q: "", orden: "dia" },
  };
  function filtro(k) {
    S.ui.f = S.ui.f || {};
    S.ui.f[k] = Object.assign({}, FILTROS_DEF[k] || {}, S.ui.f[k] || {});
    return S.ui.f[k];
  }
  const fChip = (k, campo, v, t, multi) => {
    const F = filtro(k);
    const on = multi ? F[campo].includes(v) : F[campo] === v;
    return `<button type="button" class="chip chip-f" data-act="${multi ? "f-tog" : "f-set"}" data-f="${k}.${campo}" data-v="${esc(v)}" aria-pressed="${on}">${t}</button>`;
  };
  const fImporte = (k) => {
    const F = filtro(k);
    return `<div class="f-imp"><input class="input num-in" inputmode="decimal" data-f-in="${k}.min" value="${esc(F.min)}" placeholder="Desde €" aria-label="Importe mínimo"><span>–</span><input class="input num-in" inputmode="decimal" data-f-in="${k}.max" value="${esc(F.max)}" placeholder="Hasta €" aria-label="Importe máximo"></div>`;
  };
  const enImporte = (F, v) => (F.min === "" || v >= C.num(F.min)) && (F.max === "" || v <= C.num(F.max));
  function cajaFiltros(k, filas, activos, n, total, der) {
    return `<details class="filtros"${activos ? " open" : ""}><summary>${ico("chev")}Filtrar${activos ? ` · ${activos} ${plural(activos, "filtro", "filtros")}` : ""}<span class="sp"></span><span class="muted">${der != null ? der : `${n} · ${eur2(total)}`}</span></summary><div class="filtros-b">${filas.map(([l, h]) => `<div class="f-fila"><span class="lbl">${l}</span><div class="f-ops">${h}</div></div>`).join("")}${activos ? `<button type="button" class="btn small" data-act="f-limpiar" data-f="${k}">Quitar filtros</button>` : ""}</div></details>`;
  }
  function vImprevistos(tabs) {
    const A = S.A;
    const anio = S.ui.anio || +A.hoy.slice(0, 4);
    const base = A.base || C.mesBaseDeFecha(A.hoy);
    const todos = S.datos.imprevistos;
    const serie = C.serieImprevistos(S.datos, A, anio);
    const delAnio = serie.reduce((acc, m) => acc.concat(m.items), []);
    const reales = delAnio.filter((i) => i.tipo === "real");
    const sims = delAnio.filter((i) => i.tipo === "simulado");
    const tReal = C.r2(reales.reduce((a, i) => a + i.importe, 0));
    const tSim = C.r2(sims.reduce((a, i) => a + i.importe, 0));
    const anios = new Set([+A.hoy.slice(0, 4)]);
    todos.forEach((i) => anios.add(+(i.tipo === "real" ? i.fecha : C.mesObjetivo(i, base)).slice(0, 4)));
    const ys = Array.from(anios).sort();
    const iy = ys.indexOf(anio);
    const nav = `<div class="seg" role="group" aria-label="Año"><button data-act="anio" data-y="${ys[iy - 1] || ""}" ${iy > 0 ? "" : "disabled"} aria-label="Año anterior">${ico("left")}</button><button aria-pressed="true">${anio}</button><button data-act="anio" data-y="${ys[iy + 1] || ""}" ${iy < ys.length - 1 ? "" : "disabled"} aria-label="Año siguiente" style="transform:scaleX(-1)">${ico("left")}</button></div>`;
    const titular = `${eur2(tReal)} en gastos extra en ${anio}`;
    const lede = `${reales.length} ${plural(reales.length, "ocurrido", "ocurridos")}${sims.length ? ` y ${sims.length} ${plural(sims.length, "previsto", "previstos")} (${eur2(tSim)})` : ""}.`;
    // impacto
    const totSims = todos.filter((i) => i.tipo === "simulado");
    let impacto = "";
    if (!A.vacio && totSims.length) {
      const he = A.hitos.emergencia, hs = A.hitosSin.emergencia;
      let t;
      if (he && he.ya) t = "La hucha de emergencia ya está llena";
      else if (A.retrasoSinAlcanzar) t = `Con los gastos previstos, la hucha de emergencia no se llena en ${A.horizonte} meses`;
      else if (A.retrasoEmergencia > 0) t = `Los gastos previstos retrasan ${meses(A.retrasoEmergencia)} el día en que se llena la hucha de emergencia`;
      else t = "Los gastos previstos no retrasan la hucha de emergencia";
      const s = hs && he && !he.ya ? `Sin ellos: ${C.mesLargo(hs.mes)}. Con ellos: ${C.mesLargo(he.mes)}.` : "Solo afectan a la previsión.";
      impacto = `<div class="callout ${A.retrasoEmergencia > 0 || A.retrasoSinAlcanzar ? "warn" : "accent"}"><b>${t}.</b> ${s}</div>`;
    }
    const post = !A.vacio && A.ini.posteriores.length ? `<p class="note">${A.ini.posteriores.length} ${plural(A.ini.posteriores.length, "ocurrido después", "ocurridos después")} de la foto de saldos del ${C.fechaCorta(A.ini.ultimo.fecha)}: ya ${plural(A.ini.posteriores.length, "resta", "restan")} ${eur2(A.ini.posteriores.reduce((a, i) => a + i.importe, 0))} al punto de partida de la previsión.</p>` : "";
    const fImp0 = filtro("imp");
    if (fImp0.mes && +fImp0.mes.slice(0, 4) !== anio) fImp0.mes = "";
    const selImp = fImp0.mes ? serie.findIndex((m) => m.mes === fImp0.mes) : -1;
    S.mounts.push(() => grafica("g-imp", (fig, svg, W, H) => dibujarImprevistos(fig, svg, W, H, serie, selImp, (i) => { const m = serie[i].mes; const f = filtro("imp"); f.mes = f.mes === m ? "" : m; guardarUI(); const y = window.scrollY; render(); window.scrollTo(0, y); })));
    const keys = ["personales", "emergencia", "objetivos", "inversion", "comun"];
    const chart = delAnio.length ? `<div class="fig short" id="g-imp" aria-label="Gastos extra por mes y cuenta de origen"></div>${legend(keys.map((k) => ({ n: GR[k].n, c: GR[k].c })).concat(sims.length ? [{ n: "Previsto", c: "var(--ink-3)", cls: "hatch" }] : []))}` : `<div class="empty"><div class="h3">Sin gastos extra en ${anio}</div>Añade uno ocurrido o simula uno futuro.</div>`;
    const F = filtro("imp");
    const grupoCuenta = (c) => (c === "personalA" || c === "personalB" ? "personales" : c);
    if (F.mes && +F.mes.slice(0, 4) !== anio) F.mes = "";
    const filtrados = todos.filter((i) => {
      const y = +claveOrdenImp(i, base).slice(0, 4);
      if (F.mes) { if (claveOrdenImp(i, base).slice(0, 7) !== F.mes) return false; }
      else if (F.anio === "nav" && y !== anio) return false;
      if (F.cuentas.length && !i.origen.some((o) => F.cuentas.includes(grupoCuenta(o.cuenta)))) return false;
      if (F.estados.length && !F.estados.includes(i.tipo === "simulado" ? "simulado" : "real")) return false;
      if (F.meta === "si" && !i.metaId) return false;
      if (F.meta === "no" && i.metaId) return false;
      return enImporte(F, i.importe);
    });
    const actImp = (F.mes ? 1 : 0) + (F.anio !== "nav" && !F.mes ? 1 : 0) + (F.cuentas.length ? 1 : 0) + (F.estados.length ? 1 : 0) + (F.meta !== "todos" ? 1 : 0) + (F.min !== "" || F.max !== "" ? 1 : 0);
    const filtrosImp = todos.length ? cajaFiltros("imp", [
      [F.mes ? "Mes" : "Año", F.mes ? `<button type="button" class="chip chip-f" data-act="f-set" data-f="imp.mes" data-v="" aria-pressed="true">${esc(capital(C.mesLargo(F.mes)))} ✕</button>` : fChip("imp", "anio", "nav", String(anio)) + fChip("imp", "anio", "todos", "Todos")],
      ["Pagado desde", ["personales", "comun", "emergencia", "objetivos", "inversion"].map((c) => fChip("imp", "cuentas", c, GR[c].n, true)).join("")],
      ["Estado", fChip("imp", "estados", "real", "Ocurrido", true) + fChip("imp", "estados", "simulado", "Previsto", true)],
      ["Meta", fChip("imp", "meta", "todos", "Todos") + fChip("imp", "meta", "si", "Pago de meta") + fChip("imp", "meta", "no", "Sin meta")],
      ["Importe", fImporte("imp")],
    ], actImp, filtrados.length, filtrados.reduce((a, i) => a + i.importe, 0)) : "";
    const ordenados = filtrados.slice().sort((a, b) => claveOrdenImp(b, base).localeCompare(claveOrdenImp(a, base)));
    const lista = ordenados.length ? `<div class="rows">${ordenados.map((i) => filaImp(i, base)).join("")}</div>` : todos.length ? `<div class="empty">Ninguno con estos filtros.</div>` : `<div class="empty">Todavía no hay gastos extra.</div>`;
    return head("Movimientos", esc(titular), lede) + (tabs || "") +
      `<div class="fab-row" style="margin:0 0 16px"><button class="btn primary" data-act="imp-nuevo">${ico("plus")}Añadir gasto extra</button>${nav}</div>
      <div class="grid-2 lay-aside-izq"><section class="card">${cardHead(`Por mes y cuenta de origen`, `Total del año: ${eur2(tReal)} ocurridos${tSim ? ` + ${eur2(tSim)} previstos` : ""}. Toca un mes para ver solo sus gastos; tócalo otra vez para verlos todos.`)}${chart}${impacto ? `<div style="margin-top:14px">${impacto}</div>` : ""}${post}</section>
      <section class="card">${cardHead(F.mes ? `Los de ${C.mesLargo(F.mes)}` : F.anio === "nav" ? `Los de ${anio}, por fecha` : "Todos, por fecha", `${todos.length} en total. Toca uno para editarlo.`)}${filtrosImp}${lista}</section></div>`;
  }
  function claveOrdenImp(i, base) { return i.tipo === "real" ? i.fecha : C.mesObjetivo(i, base) + "-15"; }
  function filaImp(i, base) {
    const P = S.A.params;
    const cuando = i.tipo === "real" ? C.fechaLarga(i.fecha) : `${C.mesCorto(C.mesObjetivo(i, base))} · dentro de ${meses(Math.max(0, C.diffMonths(base, C.mesObjetivo(i, base))))}`;
    const tg = i.metaId ? "Pago de una meta" : C.TIPOS_GASTO[i.tipoGasto] ? C.TIPOS_GASTO[i.tipoGasto].nombre : "";
    const org = i.origen.map((o) => `<span class="tag"><span class="sw" style="--c:${COLOR_CUENTA[o.cuenta]}"></span>${esc(C.nombreCuenta(o.cuenta, P))} ${eur2(o.importe)}</span>`).join("");
    return `<button class="row" data-act="imp-edit" data-id="${esc(i.id)}"><div><div class="row-t">${esc(i.descripcion)}</div><div class="row-s">${cuando} · ${tg}</div><div class="origen">${org}</div></div><div style="display:grid;justify-items:end;gap:6px"><span class="row-v">${eur2(i.importe)}</span><span class="tag ${i.tipo === "simulado" || i.proyectado ? "sim" : ""}">${i.proyectado ? "Según el plan" : i.tipo === "simulado" ? "Previsto" : "Ocurrido"}</span></div></button>`;
  }

  /* ----- hoja de imprevisto ----- */
  function abrirImprevisto(id, pre) {
    const A = S.A;
    const base = A.base || C.mesBaseDeFecha(A.hoy);
    const ex = id ? S.datos.imprevistos.find((i) => i.id === id) : null;
    if (ex) {
      const objetivo = ex.tipo === "simulado" ? C.mesObjetivo(ex, base) : null;
      S.imp = {
        id: ex.id, nuevo: false, tipo: ex.tipo, fecha: ex.fecha || A.hoy,
        mes: ex.tipo === "simulado" ? Math.max(1, C.diffMonths(base, objetivo)) : 3, vencido: ex.tipo === "simulado" && C.diffMonths(base, objetivo) < 1,
        descripcion: ex.descripcion, importe: fmtIn(ex.importe), tipoGasto: ex.tipoGasto, persona: ex.persona || "A",
        origen: ex.origen.map((o) => ({ cuenta: o.cuenta, importe: fmtIn(o.importe) })), insuf: false,
        metaId: ex.metaId || null, metaClave: ex.metaClave != null ? String(ex.metaClave) : null,
      };
    } else {
      S.imp = { id: C.genId("imp"), nuevo: true, tipo: "real", fecha: A.hoy, mes: 3, descripcion: "", importe: "", tipoGasto: "familiarPequeno", persona: "A", origen: [], insuf: false, metaId: null, metaClave: null };
      if (pre) Object.assign(S.imp, pre);
    }
    abrirSheet({ titulo: S.imp.metaId && S.imp.nuevo ? "Pagar meta" : ex ? "Editar gasto extra" : "Nuevo gasto extra", cuerpo: htmlImp(), pie: pieImp(), onClose: () => (S.imp = null) });
    if (pre) proponer();
    pintarOrigen();
  }
  function htmlImp() {
    const I = S.imp;
    const N = S.A.nombres;
    const base = S.A.base || C.mesBaseDeFecha(S.A.hoy);
    const tgs = Object.keys(C.TIPOS_GASTO).map((k) => `<button type="button" class="chip" data-act="imp-tg" data-v="${k}" aria-pressed="${I.tipoGasto === k}">${C.TIPOS_GASTO[k].nombre}<small>${C.TIPOS_GASTO[k].ayuda}</small></button>`).join("");
    const meta = I.metaId ? S.datos.metas.find((m) => m.id === I.metaId) : null;
    const notaMeta = I.metaId ? `<p class="callout accent">${ico("metas")} Pago de la meta <b>${esc(meta ? meta.nombre : "borrada")}</b>${I.metaMes ? ` de ${C.mesLargo(I.metaMes)}` : ""}. Sale primero de Objetivos${meta && meta.usaInversion ? " y después de Inversión" : ""}; ajusta el importe real.</p>` : "";
    return `${notaMeta}<div class="seg block ${I.metaId ? "hidden" : ""}" role="group" aria-label="Tipo"><button type="button" data-act="imp-tipo" data-v="real" aria-pressed="${I.tipo === "real"}">Ocurrido</button><button type="button" data-act="imp-tipo" data-v="simulado" aria-pressed="${I.tipo === "simulado"}">Previsto (futuro)</button></div>
      ${I.vencido ? `<p class="note warn">Este previsto ya debería haber pasado. Márcalo como ocurrido o muévelo.</p>` : ""}
      <div class="form-grid two">
        <div class="field ${I.tipo === "real" ? "" : "hidden"}" data-imp-wrap="fecha"><label for="imp-fecha">Fecha</label><input id="imp-fecha" class="input" type="date" data-imp="fecha" value="${esc(I.fecha)}"></div>
        <div class="field ${I.tipo === "simulado" ? "" : "hidden"}" data-imp-wrap="mes"><label for="imp-mes">Dentro de</label><div style="display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:6px"><button type="button" class="icon-btn" data-act="imp-mes" data-d="-1" aria-label="Un mes menos">${ico("minus")}</button><input id="imp-mes" class="input num-in" style="text-align:center" inputmode="numeric" data-imp="mes" value="${I.mes}"><button type="button" class="icon-btn" data-act="imp-mes" data-d="1" aria-label="Un mes más">${ico("plus")}</button></div><span class="note" data-imp-mesl>${meses(I.mes)} · ${C.mesLargo(C.addMonths(base, I.mes))}</span></div>
        <div class="field"><label for="imp-importe">Importe</label><input id="imp-importe" class="input num-in" inputmode="decimal" data-imp="importe" value="${esc(I.importe)}" placeholder="0" autocomplete="off"></div>
      </div>
      <div class="field"><label for="imp-desc">Descripción</label><input id="imp-desc" class="input" data-imp="descripcion" value="${esc(I.descripcion)}" placeholder="Ej.: avería de la lavadora" maxlength="80"></div>
      <div class="field"><span class="lbl">Tipo de gasto</span><div class="chips">${tgs}</div></div>
      <div class="field ${I.tipoGasto === "individual" ? "" : "hidden"}" data-imp-wrap="persona"><span class="lbl">¿Quién lo gasta?</span><div class="seg block" role="group"><button type="button" data-act="imp-persona" data-v="A" aria-pressed="${I.persona === "A"}">${esc(N.A)}</button><button type="button" data-act="imp-persona" data-v="B" aria-pressed="${I.persona === "B"}">${esc(N.B)}</button></div></div>
      <div class="field"><span class="lbl">De dónde sale el dinero</span><div class="card" style="padding:6px 14px;background:var(--card-2)"><div data-imp-origen></div></div><p class="note" data-imp-cadena></p></div>`;
  }
  function pieImp() {
    const I = S.imp;
    return `<span class="reparto" data-reparto></span>${I.nuevo ? "" : `<button class="btn danger" data-act="imp-borrar" data-2step="Borrar de verdad">Borrar</button>`}<button class="btn primary" data-act="imp-guardar">Guardar</button>`;
  }
  function impComoObjeto() {
    const I = S.imp;
    const base = S.A.base || C.mesBaseDeFecha(S.A.hoy);
    return { id: I.id, tipo: I.tipo, fecha: I.fecha, mes: I.mes, mesReferencia: base };
  }
  function proponer() {
    const I = S.imp;
    const imp = C.r2(C.num(I.importe));
    if (!(imp > 0)) { I.origen = []; I.insuf = false; return; }
    const disp = C.disponibles(S.datos, impComoObjeto());
    const r = C.proponerReparto(imp, I.tipoGasto, I.persona, disp);
    I.origen = r.filas.map((f) => ({ cuenta: f.cuenta, importe: fmtIn(f.importe) }));
    I.insuf = r.insuficiente;
  }
  function pintarOrigen() {
    const I = S.imp;
    const box = $("[data-imp-origen]");
    if (!box || !I) return;
    const P = S.A.params;
    const disp = S.A.vacio ? {} : C.disponibles(S.datos, impComoObjeto());
    const usadas = I.origen.map((o) => o.cuenta);
    const libres = C.CUENTAS.filter((c) => !usadas.includes(c));
    const filas = I.origen.map((o, i) => `<div class="org-row"><span class="dot-c" style="--c:${COLOR_CUENTA[o.cuenta]}"></span><div><div class="org-n">${esc(C.nombreCuenta(o.cuenta, P))}</div><div class="org-d">Disponible ${eur2(disp[o.cuenta] || 0)}</div></div><input class="input num-in" inputmode="decimal" data-org="${i}" value="${esc(o.importe)}" aria-label="Importe desde ${esc(C.nombreCuenta(o.cuenta, P))}"><button type="button" class="x-btn" data-act="org-del" data-i="${i}" aria-label="Quitar cuenta">${ico("close")}</button></div>`).join("");
    const add = libres.length ? `<div style="padding:8px 0 6px"><select class="input" data-org-add aria-label="Añadir cuenta"><option value="">+ Añadir otra cuenta</option>${libres.map((c) => `<option value="${c}">${esc(C.nombreCuenta(c, P))} · ${eur2(disp[c] || 0)}</option>`).join("")}</select></div>` : "";
    box.innerHTML = (filas || `<p class="note" style="padding:10px 0">Escribe el importe y el tipo de gasto: la app propone de qué cuentas sale.</p>`) + add;
    const cad = C.cadenaReparto(I.tipoGasto, I.persona).map((c) => C.nombreCuenta(c, P));
    const cadEl = $("[data-imp-cadena]");
    if (cadEl) cadEl.innerHTML = `${I.insuf ? `<span class="note warn">No hay saldo suficiente: el resto queda en la primera cuenta. </span>` : ""}Orden de reparto: ${esc(cad.join(" → "))}. Cada importe se puede cambiar.`;
    actualizarReparto();
  }
  function actualizarReparto() {
    const I = S.imp;
    const el = $("[data-reparto]");
    if (!el || !I) return;
    const tot = C.r2(C.num(I.importe));
    const suma = C.r2(I.origen.reduce((a, o) => a + C.num(o.importe), 0));
    const ok = tot > 0 && Math.abs(suma - tot) < 0.005;
    el.className = "reparto " + (ok ? "ok" : "mal");
    el.innerHTML = `${ok ? ico("check") : ""}<span class="num">Reparto: ${eur2(suma)} de ${eur2(tot)}</span>`;
    const g = $("[data-act=imp-guardar]");
    if (g) g.disabled = !ok || !I.descripcion.trim();
  }
  function guardarImp() {
    const I = S.imp;
    const base = S.A.base || C.mesBaseDeFecha(S.A.hoy);
    const obj = {
      id: I.id, tipo: I.tipo, descripcion: I.descripcion.trim(), importe: C.r2(C.num(I.importe)), tipoGasto: I.tipoGasto,
      origen: I.origen.map((o) => ({ cuenta: o.cuenta, importe: C.r2(C.num(o.importe)) })).filter((o) => o.importe > 0),
      guardadoEn: C.nowISO(),
    };
    if (I.tipoGasto === "individual") obj.persona = I.persona;
    if (I.metaId) { obj.metaId = I.metaId; obj.metaClave = String(I.metaClave); }
    if (I.tipo === "real") obj.fecha = I.fecha || S.A.hoy;
    else { obj.mes = Math.max(1, Math.round(C.num(I.mes) || 1)); obj.mesReferencia = base; }
    const nuevo = I.nuevo;
    cerrarSheet(true);
    cambiar((d) => {
      const i = d.imprevistos.findIndex((x) => x.id === obj.id);
      const prev = i >= 0 ? Object.assign({}, d.imprevistos[i]) : {};
      if (obj.tipoGasto !== "individual") delete prev.persona;
      const full = C.normImprevisto(Object.assign(prev, obj));
      if (i >= 0) d.imprevistos[i] = full; else d.imprevistos.push(full);
    }, I.metaId && nuevo ? "Meta marcada como pagada" : nuevo ? "Gasto extra añadido" : "Gasto extra actualizado");
  }

  /* ================= EXTRAORDINARIOS ================= */
  function vExtra() {
    const tab = ["ingresos", "transferencias"].includes(S.ui.extraTab) ? S.ui.extraTab : "gastos";
    const tabs = `<div class="seg block tabs-x" role="group" aria-label="Gastos, ingresos o transferencias"><button type="button" data-act="extra-tab" data-v="gastos" aria-pressed="${tab === "gastos"}">${ico("imprevistos")}Gastos</button><button type="button" data-act="extra-tab" data-v="ingresos" aria-pressed="${tab === "ingresos"}">${ico("extra")}Ingresos</button><button type="button" data-act="extra-tab" data-v="transferencias" aria-pressed="${tab === "transferencias"}">${ico("transf")}<span class="solo-pc-in">Transferencias</span><span class="solo-movil-in">Transf.</span></button></div>`;
    return tab === "ingresos" ? vIngresos(tabs) : tab === "transferencias" ? vTransferencias(tabs) : vImprevistos(tabs);
  }
  const refsPorMover = () => new Set((S.A.porMover || []).map((x) => x.ref));
  function vIngresos(tabs) {
    const A = S.A;
    const base = A.base || C.mesBaseDeFecha(A.hoy);
    const todos = S.datos.ingresosExtra;
    const pers = S.datos.ingresosPeriodicos;
    const anio = +A.hoy.slice(0, 4);
    const delAnio = C.listaIngresos(S.datos).filter((i) => i.tipo === "real" && +i.fecha.slice(0, 4) === anio);
    const tAnio = C.r2(delAnio.reduce((a, i) => a + i.importe, 0));
    const previstos = todos.filter((i) => i.tipo === "previsto");
    const tPrev = C.r2(previstos.reduce((a, i) => a + i.importe, 0));
    const titular = todos.length || pers.length ? `${eur2(tAnio)} de ingresos extra en ${anio}` : "Apunta el dinero que no es nómina";
    const lede = "Devoluciones, ventas, regalos o bonus. Apuntados no se confunden con lo que os sobra del día a día. La app propone a qué cuentas va cada uno según el plan y vosotros lo ajustáis.";
    const destino = A.vacio ? "las huchas" : A.excedentes.destino.nombre;
    const pm = A.porMover || [];
    const callout = pm.length
      ? `<div class="callout warn" style="margin-bottom:14px"><b>Pendiente de mover: ${eur2(A.porMoverTotal)}</b> a ${esc(destino)}. Cuando lo hagáis, confirmadlo aquí.<ul class="lineas">${pm.map((x) => `<li><span>${esc(x.concepto)} · de ${esc(C.nombreOperativa(x.cuenta, A.params))}</span><span>${eur2(x.importe)}</span>${enViaje() ? "" : `<button type="button" class="btn small li-btn" data-act="mov-hecho" data-ref="${esc(x.ref)}">${ico("check")}Ya está movido</button>`}</li>`).join("")}</ul></div>`
      : "";
    const FI = filtro("ing");
    const pmRefs = refsPorMover();
    const estadoIng = (i) => (i.tipo === "previsto" ? "previsto" : pmRefs.has(`ing:${i.id}`) ? "pormover" : "ocurrido");
    const aniosIng = Array.from(new Set(todos.map((i) => +claveOrdenIng(i, base).slice(0, 4)))).sort((a, b) => b - a);
    const mesIng = (i) => claveOrdenIng(i, base).slice(0, 7);
    const filtI = todos.filter((i) => (FI.mes ? mesIng(i) === FI.mes : FI.anio === "todos" || +mesIng(i).slice(0, 4) === +FI.anio) && (!FI.estados.length || FI.estados.includes(estadoIng(i))) && enImporte(FI, i.importe));
    // gráfica por mes del año elegido: tocar un mes filtra la lista
    const yI = FI.mes ? +FI.mes.slice(0, 4) : FI.anio !== "todos" ? +FI.anio : +A.hoy.slice(0, 4);
    const fondoFase = A.vacio ? "fondoEmergencia" : A.excedentes.fondoDestino;
    const GRUPO_ING = { fondoEmergencia: "emergencia", fondoObjetivos: "objetivos", fondoInversion: "inversion", fondoPersonalMiembroA: "personales", fondoPersonalMiembroB: "personales", comun: "comun", personalA: "personales", personalB: "personales" };
    const serieIng = Array.from({ length: 12 }, (_, k) => ({ mes: `${yI}-${String(k + 1).padStart(2, "0")}`, real: {}, sim: {}, items: [] }));
    todos.forEach((i) => {
      const m = serieIng.find((x) => x.mes === mesIng(i));
      if (!m) return;
      const pt = C.partesIngreso(i, fondoFase);
      const dst = i.tipo === "previsto" ? m.sim : m.real;
      Object.entries(Object.assign({}, pt.aFondos, pt.aCuentas)).forEach(([k, v]) => { const g = GRUPO_ING[k] || "comun"; dst[g] = C.r2((dst[g] || 0) + v); });
      m.items.push(i);
    });
    const hayIngY = serieIng.some((m) => m.items.length);
    const selIng = FI.mes ? serieIng.findIndex((m) => m.mes === FI.mes) : -1;
    if (hayIngY) S.mounts.push(() => grafica("g-ing", (fig, svg, W, H) => barras(fig, svg, W, H, serieIng.map((m) => ({ mes: m.mes, vals: m.real, sim: m.sim, items: m.items })), ["personales", "emergencia", "objetivos", "inversion", "comun"], {
      todos: true, sel: selIng,
      onPick: (k) => { const mm = serieIng[k].mes; const f = filtro("ing"); f.mes = f.mes === mm ? "" : mm; guardarUI(); const y = window.scrollY; render(); window.scrollTo(0, y); },
      label: (c, k, nar) => (nar ? C.mesSolo(c.mes).slice(0, 1).toUpperCase() : C.mesSolo(c.mes)),
      tip: (c) => ({ cab: C.mesLargo(c.mes), filas: c.items.length ? c.items.map((x) => ({ n: `${x.concepto}${x.tipo === "previsto" ? " (previsto)" : ""}`, v: `+${C.eur2(x.importe)}`, c: "var(--good)" })) : [{ n: "Sin ingresos extra", v: "", c: "var(--line-2)" }], total: c.items.length ? ["Total", C.eur2(c.items.reduce((a, x) => a + x.importe, 0))] : null, notas: [] }),
    })));
    const tIngY = C.r2(serieIng.reduce((a, m) => a + m.items.filter((x) => x.tipo !== "previsto").reduce((b, x) => b + x.importe, 0), 0));
    const cardGrafIng = todos.length ? `<section class="card">${cardHead(`Por mes en ${yI}`, `${eur2(tIngY)} ocurridos. Toca un mes para ver solo sus ingresos; tócalo otra vez para verlos todos.`)}${hayIngY ? `<div class="fig short" id="g-ing" aria-label="Ingresos extra por mes y destino"></div>${legend([["personales", "Cuentas y colchones"], ["emergencia", GR.emergencia.n], ["objetivos", GR.objetivos.n], ["inversion", GR.inversion.n], ["comun", GR.comun.n]].map(([k, n]) => ({ n, c: GR[k].c })).concat([{ n: "Previsto", c: "var(--ink-3)", cls: "hatch" }]))}` : `<div class="empty">Sin ingresos extra en ${yI}.</div>`}</section>` : "";
    const actIng = (FI.mes ? 1 : 0) + (FI.anio !== "todos" && !FI.mes ? 1 : 0) + (FI.estados.length ? 1 : 0) + (FI.min !== "" || FI.max !== "" ? 1 : 0);
    const filtrosIng = todos.length ? cajaFiltros("ing", [
      [FI.mes ? "Mes" : "Año", FI.mes ? `<button type="button" class="chip chip-f" data-act="f-set" data-f="ing.mes" data-v="" aria-pressed="true">${esc(capital(C.mesLargo(FI.mes)))} ✕</button>` : fChip("ing", "anio", "todos", "Todos") + aniosIng.map((y) => fChip("ing", "anio", String(y), String(y))).join("")],
      ["Estado", fChip("ing", "estados", "ocurrido", "Ocurrido", true) + fChip("ing", "estados", "pormover", "Por mover", true) + fChip("ing", "estados", "previsto", "Previsto", true)],
      ["Importe", fImporte("ing")],
    ], actIng, filtI.length, filtI.reduce((a, i) => a + i.importe, 0)) : "";
    const ord = filtI.slice().sort((a, b) => claveOrdenIng(b, base).localeCompare(claveOrdenIng(a, base)));
    const lista = ord.length ? `<div class="rows">${ord.map((i) => filaIng(i, base)).join("")}</div>` : todos.length ? `<div class="empty">Ninguno con estos filtros.</div>` : `<div class="empty"><div class="h3">Todavía no hay ingresos extra</div>Apunta uno ocurrido o uno previsto, como la devolución de la renta.</div>`;
    const P0 = A.params;
    const filaPer = (t) => {
      const cobros = C.expandirPeriodico(t, A.hoy, C.ymDe(A.hoy)).filter((x) => x.tipo === "real").length;
      const dest = t.reparto.map((l) => `${nombreDestIng(l.destino, P0).split(" · ")[0]} ${eur2(l.importe)}`).join(" · ");
      const ft = textoFechas(t);
      return `<button class="row" data-act="ing-edit" data-id="${esc(t.id)}"><div><div class="row-t">${esc(t.concepto)}</div><div class="row-s">${esc(PERIODO_TXT[t.cadaMeses])} · día ${t.dia} · ${esc(C.nombreOperativa(t.cuenta, P0))}${t.desde ? ` · desde ${C.mesCorto(t.desde)}` : ""}${t.hasta ? ` · hasta ${C.mesCorto(t.hasta)}` : ""}</div><div class="row-s">→ ${esc(dest)}${cobros ? ` · ${cobros} ${plural(cobros, "cobro", "cobros")} hasta hoy` : ""}</div></div><div style="display:grid;justify-items:end;gap:6px"><span class="row-v delta-pos">+${eur2(t.importe)}</span><span class="tag ${ft.startsWith("terminó") ? "" : "ok-t"}">${ft.startsWith("terminó") ? "Terminado" : t.cadaMeses === 1 ? "Mensual" : "Periódico"}</span></div></button>`;
    };
    const cardPer = pers.length ? `<section class="card">${cardHead("Periódicos", "Ayudas, alquileres que cobráis… Cuentan en la previsión y en el ahorro real cada vez que llegan.")}<div class="rows">${pers.map(filaPer).join("")}</div></section>` : "";
    const resumen = `<div class="mini-kpis"><div><span class="lbl">Ocurridos en ${anio}</span><b class="num">${eur2(tAnio)}</b><small>${delAnio.length} ${plural(delAnio.length, "ingreso", "ingresos")}</small></div><div><span class="lbl">Previstos</span><b class="num">${eur2(tPrev)}</b><small>${previstos.length ? "Ya cuentan en la previsión" : "Ninguno"}</small></div></div>`;
    return head("Movimientos", esc(titular), lede) + tabs +
      `<div class="fab-row" style="margin:0 0 16px"><button class="btn primary" data-act="ing-nuevo">${ico("plus")}Añadir ingreso extra</button></div>${callout}
      <div class="grid-2 lay-aside"><div class="stack-m">${cardPer}${cardGrafIng}<section class="card">${cardHead(FI.mes ? `Puntuales de ${C.mesLargo(FI.mes)}` : "Puntuales, por fecha", `${todos.length} en total. Toca uno para editarlo.`)}${filtrosIng}${lista}</section></div>
      <section class="card">${cardHead("Cómo cuentan", "Para que el plan y el ahorro real cuadren")}${resumen}
        <ul class="puntos"><li><b>A huchas</b>: la propuesta sigue el plan (ahora, ${esc(destino)}). Hay que moverlo y confirmarlo. No suma como ahorro del día a día.</li><li><b>A cuentas de ${BN.d}</b>: dinero para gastar. No va a las huchas ni cuenta como ahorro.</li><li><b>Mejora o como nómina</b>: decide si os pone por encima del plan.</li><li><b>Periódicos</b>: una ayuda o un cobro fijo que no es nómina. Cada cobro cuenta como un ingreso, con sus fechas de inicio y fin.</li><li><b>Previstos</b>: la previsión los suma el mes siguiente. Cuando lleguen, márcalos como ocurridos.</li></ul></section></div>`;
  }
  function claveOrdenIng(i, base) { return i.tipo === "real" ? i.fecha : C.mesIngreso(i, base) + "-15"; }
  function filaIng(i, base) {
    const P = S.A.params;
    const pend = refsPorMover().has(`ing:${i.id}`);
    const mesP = i.tipo === "previsto" ? C.mesIngreso(i, base) : null;
    const cuando = i.tipo === "real" ? C.fechaLarga(i.fecha) : `${C.mesCorto(mesP)} · dentro de ${meses(Math.max(0, C.diffMonths(C.ymDe(S.A.hoy), mesP)))}`;
    const pt = C.partesIngreso(i, null);
    const P0 = S.A.params;
    const lineas = i.reparto && i.reparto.length ? i.reparto.map((l) => `${nombreDestIng(l.destino, P0).split(" · ")[0]} ${eur2(l.importe)}`).join(" · ") : i.destino === "personal" ? "Se queda en la cuenta" : "A las huchas según la etapa";
    const dest = `→ ${lineas}${pt.enFondos > 0 || pt.automatico ? (i.tipo === "previsto" ? " · ya en la previsión" : ` · ${i.mejora !== false ? "cuenta como mejora" : "como nómina"}`) : ""}`;
    const tag = i.tipo === "previsto" ? `<span class="tag sim">Previsto</span>` : pend ? `<span class="tag warn-t">Por mover</span>` : `<span class="tag">Ocurrido</span>`;
    return `<button class="row" data-act="ing-edit" data-id="${esc(i.id)}"><div><div class="row-t">${esc(i.concepto)}</div><div class="row-s">${cuando} · ${esc(C.nombreOperativa(i.cuenta, P))}</div><div class="row-s">${dest}</div></div><div style="display:grid;justify-items:end;gap:6px"><span class="row-v delta-pos">+${eur2(i.importe)}</span>${tag}</div></button>`;
  }

  /* ----- hoja de ingreso extra ----- */
  function abrirIngreso(id, opt) {
    opt = opt || {};
    const A = S.A;
    const base = A.base || C.mesBaseDeFecha(A.hoy);
    const per = id ? S.datos.ingresosPeriodicos.find((i) => i.id === id) : null;
    const ex = per || (id ? S.datos.ingresosExtra.find((i) => i.id === id) : null);
    if (per) {
      S.ing = { id: per.id, nuevo: false, tipo: "periodico", fecha: A.hoy, mes: 1, concepto: per.concepto, importe: fmtIn(per.importe), cuenta: per.cuenta, movido: false, mejora: per.mejora === true, cadaMeses: per.cadaMeses || 1, primerMes: per.primerMes || 1, dia: String(per.dia || 1), desde: per.desde || "", hasta: per.hasta || "" };
    } else if (ex) {
      const mesP = ex.tipo === "previsto" ? C.mesIngreso(ex, base) : null;
      S.ing = { id: ex.id, nuevo: false, tipo: ex.tipo, fecha: ex.fecha || A.hoy, mes: mesP ? Math.max(1, C.diffMonths(C.ymDe(A.hoy), mesP)) : 1, concepto: ex.concepto, importe: fmtIn(ex.importe), cuenta: ex.cuenta, destino: ex.destino, movido: ex.movido !== false, mejora: ex.mejora !== false };
    } else {
      S.ing = { id: C.genId("ing"), nuevo: true, tipo: opt.tipo || "real", fecha: opt.fecha || A.hoy, mes: opt.mes || 1, concepto: "", importe: opt.importe || "", cuenta: opt.cuenta || "comun", destino: "fase", movido: !!opt.movido, mejora: true };
    }
    if (S.ing.cadaMeses == null) Object.assign(S.ing, { cadaMeses: 1, primerMes: +C.ymDe(A.hoy).slice(5, 7), dia: String(C.diaDe(A.hoy)), desde: "", hasta: "" });
    if (!ex && opt.per) Object.assign(S.ing, opt.per);
    S.ing.desdeRegistro = !!opt.desdeRegistro;
    if (ex && ex.reparto) { S.ing.reparto = ex.reparto.map((l) => ({ destino: l.destino, importe: fmtIn(l.importe) })); S.ing.repManual = true; }
    else if (ex && ex.destino === "personal") { S.ing.reparto = [{ destino: ex.cuenta, importe: fmtIn(ex.importe) }]; S.ing.repManual = true; }
    else if (opt.reparto) { S.ing.reparto = opt.reparto; S.ing.repManual = true; }
    else { S.ing.repManual = false; proponerIng(); }
    abrirSheet({ titulo: per ? "Editar ingreso periódico" : ex ? "Editar ingreso extra" : "Nuevo ingreso extra", cuerpo: htmlIng(), pie: pieIng(), onClose: () => (S.ing = null) });
    validarIng();
  }
  function htmlIng() {
    const I = S.ing;
    const A = S.A;
    const P = A.params;
    const destino = A.vacio ? "las huchas" : A.excedentes.destino.nombre;
    const seg = (act, v, t) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${I[act.split("-")[1]] === v}">${t}</button>`;
    const mesL = C.mesLargo(C.addMonths(C.ymDe(A.hoy), Math.max(1, Math.round(C.num(I.mes)) || 1)));
    const perHTML = I.tipo === "periodico" ? `<div class="form-grid two"><div class="field"><label for="ing-cada">Cada cuánto</label><select id="ing-cada" class="input" data-ing="cadaMeses">${C.PERIODOS.map((n) => `<option value="${n}" ${Number(I.cadaMeses) === n ? "selected" : ""}>${PERIODO_TXT[n]}</option>`).join("")}</select></div>
        <div class="field"><label for="ing-dia">Día del mes</label><input id="ing-dia" class="input num-in" inputmode="numeric" data-ing="dia" value="${esc(I.dia)}"></div></div>
        <div class="field ${Number(I.cadaMeses) > 1 ? "" : "hidden"}"><label for="ing-pm">Primer mes de cobro</label><select id="ing-pm" class="input" data-ing="primerMes">${MESES_L.map((n, i) => `<option value="${i + 1}" ${Number(I.primerMes) === i + 1 ? "selected" : ""}>${n}</option>`).join("")}</select></div>
        ${camposFechas("ing", I, "Sin fecha de inicio, cuenta desde este mes. Sin fecha de fin, no caduca. Si ya lo cobrabais, pon desde cuándo.")}` : "";
    return `<div class="seg block wrap3" role="group" aria-label="Tipo">${seg("ing-tipo", "real", "Ya ha entrado")}${seg("ing-tipo", "previsto", "Previsto")}${seg("ing-tipo", "periodico", "Periódico")}</div>${perHTML}
      <div class="form-grid two">
        <div class="field ${I.tipo === "real" ? "" : "hidden"}" data-ing-wrap="fecha"><label for="ing-fecha">Fecha</label><input id="ing-fecha" class="input" type="date" data-ing="fecha" value="${esc(I.fecha)}"></div>
        <div class="field ${I.tipo === "previsto" ? "" : "hidden"}" data-ing-wrap="mes"><label for="ing-mes">Dentro de</label><div style="display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:6px"><button type="button" class="icon-btn" data-act="ing-mes" data-d="-1" aria-label="Un mes menos">${ico("minus")}</button><input id="ing-mes" class="input num-in" style="text-align:center" inputmode="numeric" data-ing="mes" value="${esc(I.mes)}"><button type="button" class="icon-btn" data-act="ing-mes" data-d="1" aria-label="Un mes más">${ico("plus")}</button></div><span class="note" data-ing-mesl>${meses(Math.max(1, Math.round(C.num(I.mes)) || 1))} · ${mesL}</span></div>
        <div class="field"><label for="ing-importe">Importe</label><input id="ing-importe" class="input num-in" inputmode="decimal" data-ing="importe" value="${esc(I.importe)}" placeholder="0" autocomplete="off"></div>
      </div>
      <div class="field"><label for="ing-concepto">Concepto</label><input id="ing-concepto" class="input" data-ing="concepto" value="${esc(I.concepto)}" placeholder="Ej.: devolución de la renta" maxlength="80"></div>
      <div class="field"><span class="lbl">Cuenta donde entra</span><div class="seg block wrap3" role="group">${C.OPERATIVOS.map((k) => seg("ing-cuenta", k, esc(C.nombreOperativa(k, P)))).join("")}</div></div>
      <div class="field"><span class="lbl">A dónde va el dinero</span><div class="card" style="padding:6px 14px;background:var(--card-2)"><div data-ing-rep></div></div><p class="note" data-ing-repnota></p></div>
      <div class="field ${I.tipo !== "previsto" ? "" : "hidden"}" data-ing-wrap="mejora"><span class="lbl">¿Cuenta como mejora frente al plan?</span><div class="chips">
        <button type="button" class="chip" data-act="ing-mejora" data-v="1" aria-pressed="${!!I.mejora}">Sí, es una mejora<small>Una venta, algo hecho a propósito. Suma como ir por encima del plan</small></button>
        <button type="button" class="chip" data-act="ing-mejora" data-v="0" aria-pressed="${!I.mejora}">No, es como nómina<small>Paga o bonus que ya contabais. El plan también lo incluye</small></button></div></div>
      <div class="field ${I.tipo === "real" ? "" : "hidden"}" data-ing-wrap="movido"><span class="lbl">¿Ya está en su destino?</span><div class="seg block" role="group"><button type="button" data-act="ing-movido" data-v="1" aria-pressed="${!!I.movido}">Sí, ya lo he movido</button><button type="button" data-act="ing-movido" data-v="0" aria-pressed="${!I.movido}">Todavía no</button></div><p class="note">Si todavía no, la app os lo recordará y no lo contará como ahorro.</p></div>`;
  }
  const DEST_ING_COLOR = { fondoEmergencia: GR.emergencia.c, fondoObjetivos: GR.objetivos.c, fondoInversion: GR.inversion.c, fondoPersonalMiembroA: GR.personales.c, fondoPersonalMiembroB: GR.personales.c, comun: GR.comun.c, personalA: "var(--ink-3)", personalB: "var(--ink-3)" };
  function nombreDestIng(k, P) {
    const NF = C.nombresFondo(P);
    return { fondoEmergencia: `Emergencia · ${BN.c} Común`, fondoObjetivos: `Objetivos · ${BN.m}`, fondoInversion: `Inversión · ${BN.m}` }[k] || NF[k] || C.nombreOperativa(k, P);
  }
  const esFondoIng = (k) => C.FONDOS.includes(k);
  function proponerIng() {
    const I = S.ing;
    const A = S.A;
    I.reparto = C.propuestaIngreso(A.params, I.importe, A.fase || "fase1").map((l) => ({ destino: l.destino, importe: fmtIn(l.importe) }));
  }
  function pintarRepIng() {
    const I = S.ing;
    const box = $("[data-ing-rep]");
    if (!box || !I) return;
    const P = S.A.params;
    const usadas = I.reparto.map((l) => l.destino);
    const libres = C.DESTINOS_ING.filter((k) => !usadas.includes(k));
    const filas = I.reparto.map((l, i) => `<div class="org-row"><span class="dot-c" style="--c:${DEST_ING_COLOR[l.destino]}"></span><div><div class="org-n">${esc(nombreDestIng(l.destino, P))}</div><div class="org-d">${esFondoIng(l.destino) ? "Hucha: hay que moverlo" : `Se queda en ${BN.d}`}</div></div><input class="input num-in" inputmode="decimal" data-ing-rl="${i}" value="${esc(l.importe)}" aria-label="Importe a ${esc(nombreDestIng(l.destino, P))}"><button type="button" class="x-btn" data-act="ing-rdel" data-i="${i}" aria-label="Quitar">${ico("close")}</button></div>`).join("");
    const add = libres.length ? `<div style="padding:8px 0 6px"><select class="input" data-ing-radd aria-label="Añadir destino"><option value="">+ Añadir otro destino</option><optgroup label="Huchas">${libres.filter(esFondoIng).map((k) => `<option value="${k}">${esc(nombreDestIng(k, P))}</option>`).join("")}</optgroup><optgroup label="Cuentas de ${BN.d}">${libres.filter((k) => !esFondoIng(k)).map((k) => `<option value="${k}">${esc(nombreDestIng(k, P))}</option>`).join("")}</optgroup></select></div>` : "";
    box.innerHTML = (filas || `<p class="note" style="padding:10px 0">Escribe el importe: la app propone el reparto del plan.</p>`) + add;
    actualizarIngUI();
  }
  function actualizarIngUI() {
    const I = S.ing;
    if (!I) return;
    const tot = C.r2(C.num(I.importe));
    const suma = C.r2(I.reparto.reduce((a, l) => a + C.num(l.importe), 0));
    const ok = tot > 0 && Math.abs(suma - tot) < 0.005;
    const fondos = I.reparto.some((l) => esFondoIng(l.destino) && C.num(l.importe) > 0);
    const nota = $("[data-ing-repnota]");
    const P = S.A.params;
    const propuesta = C.propuestaIngreso(P, I.importe, S.A.fase || "fase1").map((l) => `${nombreDestIng(l.destino, P).split(" · ")[0]} ${eur2(l.importe)}`).join(", ");
    if (nota) nota.innerHTML = `<span class="reparto ${ok ? "ok" : "mal"}">${ok ? ico("check") : ""}<span class="num">Reparto: ${eur2(suma)} de ${eur2(tot)}</span></span> ${propuesta ? `Propuesta del plan: ${esc(propuesta)}.${I.repManual ? ` <button type="button" class="link-btn" data-act="ing-rprop">Volver a la propuesta</button>` : ""}` : ""} Lo que va a otra cuenta de ${BN.d} se da por movido.`;
    $$("[data-ing-wrap=movido]").forEach((w) => w.classList.toggle("hidden", !(I.tipo === "real" && fondos)));
    $$("[data-ing-wrap=mejora]").forEach((w) => w.classList.toggle("hidden", !(I.tipo !== "previsto" && fondos)));
    const g = $("[data-act=ing-guardar]");
    if (g) g.disabled = !ok || !String(I.concepto).trim() || (I.tipo === "real" && !I.fecha);
  }
  function pieIng() {
    const I = S.ing;
    return `<span class="err" data-ing-err style="flex:1 1 140px"></span>${I.nuevo ? "" : `<button class="btn danger" data-act="ing-borrar" data-2step="Borrar de verdad">Borrar</button>`}<button class="btn primary" data-act="ing-guardar">Guardar</button>`;
  }
  function validarIng() { pintarRepIng(); }
  function refrescarIng() {
    const b = $(".sheet-b");
    if (!b || !S.ing) return;
    b.innerHTML = htmlIng();
    validarIng();
  }
  /** Marca como movido (o no) un ingreso extra o un cobro de un ingreso periódico */
  function ponerMovido(d, ref, valor) {
    const m = /^ing:(.+)@(\d{4}-\d{2})$/.exec(ref);
    if (m) {
      const t = d.ingresosPeriodicos.find((z) => z.id === m[1]);
      if (!t) return;
      const set = new Set(t.movidos || []);
      if (valor) set.add(m[2]); else set.delete(m[2]);
      t.movidos = Array.from(set).sort();
      return;
    }
    const i = d.ingresosExtra.find((z) => `ing:${z.id}` === ref);
    if (i && i.destino !== "personal") i.movido = valor;
  }
  function marcarMovido(ref) {
    const x = (S.A.porMover || []).find((p) => p.ref === ref);
    if (!x) return;
    cambiar((d) => {
      if (x.desdeMedicion) {
        const e = d.estados.find((z) => z.id === x.estadoId);
        const p = e && (e.pendientesDeMover || []).find((z) => z.ref === ref);
        if (p) p.movidoEl = C.hoyISO();
      }
      if (x.ingresoId || ref.startsWith("ing:")) ponerMovido(d, ref, true);
    }, `${x.concepto}: pasado a las huchas`);
  }
  function ponerProteccion(id, estado) {
    if (bloqueadoPorViaje()) return;
    cambiar((d) => {
      const m = d.metas.find((x) => x.id === id);
      if (!m) return;
      m.proteccion = Object.assign({}, m.proteccion || {}, { estado, decididoEn: C.hoyISO() });
      if (!m.proteccion.ventas) m.proteccion.ventas = {};
    }, estado === "activa" ? "Protección aplicada: revisad las transferencias de Este mes" : "Sin proteger. Podéis cambiarlo en la meta");
  }
  function guardarIng() {
    const I = S.ing;
    if (!I) return;
    const reparto = I.reparto.map((l) => ({ destino: l.destino, importe: C.r2(C.num(l.importe)) })).filter((l) => l.importe > 0);
    const fondos = reparto.some((l) => esFondoIng(l.destino));
    if (I.tipo === "periodico") {
      const t = { id: I.id, concepto: I.concepto.trim(), importe: C.r2(C.num(I.importe)), cuenta: I.cuenta, reparto, dia: Math.min(31, Math.max(1, Math.round(C.num(I.dia)) || 1)), cadaMeses: Number(I.cadaMeses) || 1, primerMes: Number(I.primerMes) || 1, mejora: !!I.mejora, guardadoEn: C.nowISO() };
      if (ymValido(I.desde)) t.desde = I.desde.trim();
      if (ymValido(I.hasta)) t.hasta = I.hasta.trim();
      if (t.desde && t.hasta && t.hasta < t.desde) { toast("La fecha de fin es anterior al inicio"); return; }
      const nuevoP = I.nuevo;
      cerrarSheet(true);
      if (S.reg) S.reg.noMovidos = null;
      cambiar((d) => {
        d.ingresosExtra = d.ingresosExtra.filter((x) => x.id !== t.id);
        const i = d.ingresosPeriodicos.findIndex((x) => x.id === t.id);
        const full = C.normPeriodico(Object.assign(i >= 0 ? { movidos: d.ingresosPeriodicos[i].movidos } : {}, t));
        if (i >= 0) d.ingresosPeriodicos[i] = full; else d.ingresosPeriodicos.push(full);
      }, nuevoP ? "Ingreso periódico añadido" : "Ingreso periódico actualizado");
      return;
    }
    const obj = { id: I.id, tipo: I.tipo, concepto: I.concepto.trim(), importe: C.r2(C.num(I.importe)), cuenta: I.cuenta, reparto, destino: fondos ? "fase" : "personal", guardadoEn: C.nowISO() };
    if (I.tipo === "real") { obj.fecha = I.fecha; obj.movido = fondos ? !!I.movido : true; obj.mejora = !!I.mejora; }
    else { obj.mes = Math.max(1, Math.round(C.num(I.mes)) || 1); obj.mesReferencia = C.ymDe(S.A.hoy); }
    const nuevo = I.nuevo;
    cerrarSheet(true);
    if (S.reg) S.reg.noMovidos = null;
    cambiar((d) => {
      d.ingresosPeriodicos = d.ingresosPeriodicos.filter((x) => x.id !== obj.id);
      const i = d.ingresosExtra.findIndex((x) => x.id === obj.id);
      const prev = i >= 0 ? Object.assign({}, d.ingresosExtra[i]) : {};
      if (obj.tipo === "real") { delete prev.mes; delete prev.mesReferencia; } else { delete prev.fecha; delete prev.movido; }
      const full = C.normIngreso(Object.assign(prev, obj));
      if (i >= 0) d.ingresosExtra[i] = full; else d.ingresosExtra.push(full);
    }, nuevo ? "Ingreso extra añadido" : "Ingreso extra actualizado");
    if (obj.tipo === "real" && fondos && !obj.movido && !enViaje()) {
      const P = S.A.params;
      S.ultIng = obj.id;
      const aF = reparto.filter((l) => esFondoIng(l.destino));
      toast(`Pasa ${eur2(aF.reduce((a, l) => a + l.importe, 0))} de ${C.nombreOperativa(obj.cuenta, P)} a ${aF.map((l) => nombreDestIng(l.destino, P).split(" · ")[0]).join(" y ")}`, { t: "Ya está", act: "ing-hecho" });
    }
  }

  /* ================= METAS ================= */
  const PLANTILLAS = {
    vacaciones: { t: "Vacaciones", s: "3.000 € cada verano", nombre: "Vacaciones de verano", importe: 3000, mes: 7, recurrente: true },
    coche: { t: "Coche", s: "15.000 € en 4 años", nombre: "Cambiar de coche", importe: 15000, anios: 4 },
    reforma: { t: "Reforma", s: "12.000 € en 3 años", nombre: "Reforma de casa", importe: 12000, anios: 3 },
    piso: { t: "Casa", s: "Entrada y gastos", nombre: "Entrada de un piso", precio: 250000, anios: 6, usaInversion: true },
    otra: { t: "Otra", s: "Lo que queráis", nombre: "", importe: "", anios: 1 },
  };
  const PCT_PISO = 0.3;
  function vMetas() {
    const A = S.A;
    if (A.vacio) return vVacio();
    const M = A.metas;
    const lista = S.datos.metas.map((m) => ({ m, pm: M.porMeta.find((x) => x.meta.id === m.id) || { instancias: [], vencidas: [] } }));
    S.riesgoMetas = C.riesgoMetas(S.datos, A);
    lista.sort((a, b) => ((a.pm.vencidas[0] || a.pm.proxima || {}).mes || "9999").localeCompare((b.pm.vencidas[0] || b.pm.proxima || {}).mes || "9999") || a.m.orden - b.m.orden);
    let titular;
    if (!lista.length) titular = "Poned fecha y precio a lo que queréis";
    else if (!M.conFecha) titular = "Metas al día";
    else if (M.aTiempo === M.conFecha) titular = M.conFecha === 1 ? "Vuestra meta llega a tiempo" : `Las ${M.conFecha} metas llegan a tiempo`;
    else titular = `${M.aTiempo} de ${M.conFecha} metas llegan a tiempo`;
    const lede = "De unas vacaciones a la entrada de una casa. Se pagan desde Objetivos y, si lo permitís, también desde Inversión. La previsión ya las descuenta.";
    const plant = Object.keys(PLANTILLAS).map((k) => `<button type="button" class="chip" data-act="meta-nueva" data-p="${k}">${PLANTILLAS[k].t}<small>${PLANTILLAS[k].s}</small></button>`).join("");
    // filtros: año, estado, de dónde sale, si se repite e importe
    const FM = filtro("met");
    const estadoMeta = (x) => (x.pm.vencidas.length ? "vencida" : !x.pm.proxima ? "cumplida" : x.pm.proxima.llega ? "llega" : "nollega");
    const anioMeta = (x) => +((x.pm.vencidas[0] || x.pm.proxima || {}).mes || x.m.fecha).slice(0, 4);
    const filtM = lista.filter((x) => (FM.anio === "todos" || anioMeta(x) === +FM.anio)
      && (!FM.estados.length || FM.estados.includes(estadoMeta(x)))
      && (FM.origen === "todos" || (FM.origen === "inv") === !!x.m.usaInversion)
      && (FM.rep === "todos" || (FM.rep === "anual") === !!x.m.recurrente)
      && enImporte(FM, x.m.importe));
    const actMet = (FM.anio !== "todos" ? 1 : 0) + (FM.estados.length ? 1 : 0) + (FM.origen !== "todos" ? 1 : 0) + (FM.rep !== "todos" ? 1 : 0) + (FM.min !== "" || FM.max !== "" ? 1 : 0);
    const aniosMet = Array.from(new Set(lista.map(anioMeta))).sort((a, b) => a - b);
    const filtrosMet = lista.length > 1 ? cajaFiltros("met", [
      ["Año", fChip("met", "anio", "todos", "Todos") + aniosMet.map((y) => fChip("met", "anio", String(y), String(y))).join("")],
      ["Estado", fChip("met", "estados", "llega", "A tiempo", true) + fChip("met", "estados", "nollega", "No llega", true) + fChip("met", "estados", "vencida", "Sin marcar como pagada", true) + fChip("met", "estados", "cumplida", "Cumplida", true)],
      ["De dónde sale", fChip("met", "origen", "todos", "Todas") + fChip("met", "origen", "obj", "Solo Objetivos") + fChip("met", "origen", "inv", "También Inversión")],
      ["Se repite", fChip("met", "rep", "todos", "Todas") + fChip("met", "rep", "una", "Una vez") + fChip("met", "rep", "anual", "Cada año")],
      ["Importe", fImporte("met")],
    ], actMet, filtM.length, filtM.reduce((a, x) => a + x.m.importe, 0)) : "";
    const cards = lista.length ? `${filtrosMet}${filtM.length ? `<div class="meta-cards">${filtM.map((x) => tarjetaMeta(x.m, x.pm)).join("")}</div>` : `<div class="empty">Ninguna meta con estos filtros.</div>`}` : `<section class="card"><div class="empty" style="padding-top:4px"><div class="h3">Todavía no hay metas</div>Empezad con una plantilla:</div><div class="chips chips-3" style="margin-top:12px">${plant}</div></section>`;
    return head("Metas", esc(titular), lede) +
      `<div class="fab-row" style="margin:-6px 0 16px"><button class="btn primary" data-act="meta-nueva" data-p="">${ico("plus")}Añadir meta</button><button class="btn" data-act="ir" data-r="ysi">¿Y si…?</button></div>
      <div class="grid-2 grid-21 lay-aside"><div class="stack-m">${cards}</div><div class="stack-m">${cardObjetivos()}${cardImpuestosBolsa()}</div></div>`;
  }
  /** Protección frente a la bolsa: estado de la decisión y qué hace */
  function proteccionMetaHTML(m) {
    if (!m.usaInversion) return "";
    const x = (S.A.proteccion || {})[m.id];
    const bloq = enViaje();
    const btn = (act, t, primary, extra) => (bloq ? "" : `<button type="button" class="btn small${primary ? " primary" : ""}" data-act="${act}" data-ref="${esc(m.id)}"${extra || ""}>${t}</button>`);
    const anios = (v) => `${v.meses / 12} ${v.meses === 12 ? "año" : "años"}`;
    const p = m.proteccion;
    if (p && p.estado === "activa") {
      if (!x) return `<div class="meta-est info">${ico("check")}<span>Protegida de la bolsa.</span></div>`;
      const partes = [];
      if (x.reserva > 0) partes.push(`Ya hay ${eur(x.reserva)} apartados en Objetivos.`);
      if (x.cubierta) partes.push("Ya no necesita dinero de Inversión.");
      else {
        if (!x.empezada) partes.push(`Empieza en ${C.mesLargo(x.inicio)} (${anios(x.ventana)} antes).`);
        if (x.totalRedirige > 0) partes.push(`Hasta ${C.mesCorto(x.mes)} pasarán a Objetivos ${eur(x.totalRedirige)} de lo que iba a Inversión${x.totalPaga > 0 ? ` (${eur(x.totalPaga)} de las pagas extra)` : ""}.`);
        if (x.venta > 0) partes.push(`Para el resto, vended unos ${eur(x.venta)} al mes de Inversión desde ${C.mesCorto(x.ventaDesde)}.`);
        const imps = (x.impuestosVentas || []).filter((y) => y.impuesto > 0.5);
        if (imps.length) partes.push(`Si la bolsa va como en el caso normal, esas ventas tendrán ganancias: unos ${imps.map((y) => `${eur(y.impuesto)} de IRPF en la renta de junio de ${y.anio + 1}`).join(" y ")}.`);
      }
      return `<div class="meta-est ok">${ico("check")}<span><b>Protegida de la bolsa.</b> ${partes.join(" ")}</span></div><div class="btn-row" style="margin-top:-4px">${btn("prot-quitar", "Quitar protección", false, ' data-2step="Quitar de verdad"')}</div>`;
    }
    if (!x || !x.ventana) return "";
    const regla = `Conviene empezar ${anios(x.ventana)} antes: ${esc(x.ventana.motivo)}.`;
    if (p && p.estado === "no") return `<div class="meta-est warn">${ico("info")}<span><b>Sin proteger:</b> hasta ${C.mesCorto(x.mes)} depende de la bolsa. ${regla}</span></div><div class="btn-row" style="margin-top:-4px">${btn("prot-aplicar", "Proteger", true)}</div>`;
    if (x.empezada) return `<div class="meta-est info">${ico("arrow")}<span><b>Propuesta: protegerla ya.</b> ${regla} Lo que el plan manda a Inversión${x.totalPaga > 0 ? ", también de las pagas extra," : ""} iría a Objetivos${x.totalRedirige > 0 ? ` (${eur(x.totalRedirige)} hasta ${C.mesCorto(x.mes)})` : ""}${x.venta > 0 ? ` y faltarían ${eur(x.falta)} por vender poco a poco desde ${C.mesCorto(x.ventaDesde)}` : ""}.</span></div><div class="btn-row" style="margin-top:-4px">${btn("prot-aplicar", "Aplicar", true)}${btn("prot-no", "Ahora no")}</div>`;
    return `<div class="meta-est info">${ico("info")}<span><b>Protección:</b> empezará en ${C.mesLargo(x.inicio)}. ${regla}</span></div>`;
  }
  function tarjetaMeta(m, pm) {
    const A = S.A;
    const it = pm.proxima;
    const venc = pm.vencidas || [];
    const ciclo = m.recurrente ? ` · cada ${C.mesLargo(m.fecha).split(" de ")[0]}` : "";
    let cuerpo = "", estado = "", tagEstado = "";
    if (it) {
      const pObj = it.apartadoObj / m.importe, pInv = it.apartadoInv / m.importe;
      const pct = Math.round((pObj + pInv) * 100);
      const bar = `<div class="meter2" role="img" aria-label="Apartado ${pct} %"><i style="--c:var(--f-objetivos);width:${(Math.min(1, pObj) * 100).toFixed(1)}%"></i><i style="--c:var(--f-inversion);width:${(Math.min(1 - Math.min(1, pObj), pInv) * 100).toFixed(1)}%"></i></div>`;
      const apart = `Apartado hoy: <b>${eur(it.apartadoObj)}</b> en Objetivos${m.usaInversion ? ` y <b>${eur(it.apartadoInv)}</b> en Inversión` : ""} (${pct}&nbsp;%)`;
      if (it.llega) {
        estado = `<div class="meta-est ok">${ico("check")}<span>Llega a tiempo: en ${C.mesCorto(it.mes)} habrá ${eur(it.deObj)} en Objetivos${it.deInv > 0 ? ` y ${eur(it.deInv)} en Inversión` : ""}.</span></div>`;
        tagEstado = `<span class="tag ok-t">A tiempo</span>`;
      } else {
        const prev = (it.previas || []).reduce((acc, x) => (acc.some((y) => y.nombre === x.nombre) ? acc : acc.concat([x])), []);
        estado = `<div class="meta-est mal">${ico("alert")}<span>Faltarán ${eur(it.falta)}. ${it.meses > 0 ? `Aportad ${eur(it.cuotaExtra)}/mes más` : "Hay que cubrirlo"}${it.fechaRealista ? ` o pasadla a ${C.mesCorto(it.fechaRealista)}` : ""}${!m.usaInversion && it.meses >= 24 ? ", o dejad que se apoye en Inversión" : ""}.${prev.length ? ` Antes se pagan ${prev.map((x) => `«${esc(x.nombre)}»`).join(" y ")}.` : ""}</span></div>`;
        tagEstado = `<span class="tag mal-t">No llega</span>`;
      }
      cuerpo = `${bar}<div class="row-s">${apart}</div>${estado}`;
    } else if (!venc.length) {
      cuerpo = `<div class="meta-est ok">${ico("check")}<span>Pagada. ¡Hecho!</span></div>`;
      tagEstado = `<span class="tag ok-t">Cumplida</span>`;
    }
    // riesgo de bolsa si la meta se apoya en Inversión
    const rg = (S.riesgoMetas || {})[m.id];
    const fz = rg && rg.fiscal ? rg.fiscal.medio : null;
    const irpfHTML = fz && fz.impuesto >= 1 ? `<div class="meta-est info">${ico("info")}<span><b>Impuestos al vender:</b> si la bolsa va como en el caso normal, para sacar ${eur(rg.deInv)} limpios hay que vender unos ${eur(fz.vende)}: hay ${eur(fz.ganancia)} de ganancia y Hacienda pedirá unos <b>${eur(fz.impuesto)}</b> en la renta de junio de ${rg.fiscal.anioPago}. Guardad ese dinero hasta entonces.</span></div>` : "";
    const riesgoHTML = !rg ? "" : rg.falta >= 50
      ? `<div class="meta-est warn">${ico("alert")}<span>Si la bolsa va mal (1 de cada 10 casos), en ${C.mesCorto(rg.mes)} faltarían unos <b>${eur(rg.falta)}</b> de los ${eur(rg.deInv)} que esperáis de Inversión.</span></div>`
      : `<div class="meta-est info">${ico("info")}<span>De Inversión esperáis ${eur(rg.deInv)}. En ${C.mesCorto(rg.mes)} tendríais entre ${eur(rg.malo)} y ${eur(rg.bueno)}: incluso en un mal año de bolsa (1 de cada 10) llegaría, pero quedaría poco margen.</span></div>`;
    const riesgoTodo = riesgoHTML + irpfHTML;
    const protHTML = proteccionMetaHTML(m);
    // con el plan actual, ¿cuándo se llega? (contando con las demás metas)
    let llegaHTML = "";
    if (!m.recurrente && it) {
      const fp = C.fechaPosibleMeta(S.datos, hoyVista(), m);
      if (fp) {
        const dl = fp.depende.slice(-2);
        const dep = dl.length ? ` Depende de ${dl.map((x) => `«${esc(x.nombre)}»`).join(" y ")}, que se ${dl.length > 1 || dl.some((x) => x.veces > 1) ? "pagan" : "paga"} antes.` : "";
        llegaHTML = fp.mes ? `<div class="meta-fechas"><div><span class="lbl">Vuestra fecha</span><b>${C.mesCorto(it.mes)}</b></div><div><span class="lbl">Con el plan actual</span><b class="${fp.mes <= it.mes ? "delta-pos" : "delta-neg"}">${C.mesCorto(fp.mes)}</b></div></div>${dep ? `<p class="note" style="margin:0">${dep}</p>` : ""}` : `<p class="note warn" style="margin:0">Con el plan actual no se llega en 20 años.</p>`;
      }
    }
    const vencHTML = venc.length ? `<div class="meta-est warn">${ico("info")}<span>${venc.length === 1 ? `La de ${C.mesLargo(venc[0].mes)} está sin marcar como pagada.` : `${venc.length} sin marcar como pagadas (${venc.map((v) => C.mesCorto(v.mes)).join(", ")}).`}</span></div>` : "";
    const aPagar = venc[0] || it;
    const cuando = it ? `${C.mesLargo(it.mes)} · ${it.meses ? `en ${plazo(it.meses)}` : "este mes"}${ciclo}` : `${C.mesLargo(m.fecha)}${ciclo}`;
    const puedePagar = aPagar && !enViaje() && (venc.length || (it && it.meses <= 12));
    return `<article class="card meta-card">
      <div class="meta-top"><div><h3 class="h3">${esc(m.nombre)}</h3><div class="row-s">${cuando}</div></div><div class="meta-imp"><span class="num">${eur(m.importe)}</span>${tagEstado}</div></div>
      ${cuerpo}${llegaHTML}${protHTML}${riesgoTodo}${vencHTML}
      <div class="btn-row meta-acc">${m.usaInversion ? `<span class="tag"><span class="sw" style="--c:var(--f-inversion)"></span>Se apoya en Inversión</span>` : ""}<span style="flex:1"></span><button class="btn small" data-act="meta-edit" data-id="${esc(m.id)}">Editar</button>${puedePagar ? `<button class="btn small" data-act="meta-pagar" data-id="${esc(m.id)}" data-clave="${esc(aPagar.clave)}" data-mes="${esc(aPagar.mes)}">${ico("check")}Marcar pagada</button>` : ""}</div>
    </article>`;
  }
  /* ---------- Impuestos de la bolsa ---------- */
  function cardImpuestosBolsa() {
    const A = S.A;
    if (A.vacio) return "";
    const f = A.inversion.fiscal;
    const T = { A: A.nombres.A, B: A.nombres.B, AB: `${A.nombres.A} y ${A.nombres.B} a medias` }[f.titular];
    const anios = (A.impuestosBolsa || []).slice(-4).reverse();
    const filas = anios.map((x) => `<div class="row"><div><div class="row-t">Vendido en ${x.anio}: ${eur(x.vendido)}</div><div class="row-s">${x.desconocido ? "Falta lo aportado en alguna foto de saldos: no se puede calcular la ganancia" : `Ganancia estimada ${eur(x.ganancia)} · renta de junio de ${x.anio + 1}`}${x.pendiente ? "" : " · ya pasó"}</div></div><div class="row-v num">${x.desconocido ? "—" : eur(x.impuesto)}</div></div>`).join("");
    const hoy = A.inversion.valor > 0 ? (f.conocido ? `<p class="note" style="margin-top:10px">Si vendierais hoy toda la Inversión (${eur(A.inversion.valor)}), la ganancia sería de ${eur(f.ganancia)} y el IRPF, unos <b>${eur(f.impuesto)}</b>. Os quedarían ${eur(f.neto)}.</p>` : `<p class="note" style="margin-top:10px">Para saber cuánto pagaríais al vender, apuntad lo aportado a Inversión en la foto de saldos.</p>`) : "";
    if (!filas && !hoy) return "";
    return `<section class="card" id="sec-irpf">${cardHead("Impuestos de la bolsa", `Al vender con ganancias se paga IRPF en la renta del año siguiente. Titular: ${esc(T)}.`)}
      ${filas ? `<div class="rows">${filas}</div><p class="note">El plan ya resta de Objetivos, en junio, lo que falte por pagar.</p>` : ""}${hoy}</section>`;
  }

  function cardObjetivos() {
    const A = S.A;
    const M = A.metas;
    const saldo = M.saldoObjetivos;
    const pA = saldo > 0 ? Math.min(1, M.comprometido / saldo) : 0;
    const techo = S.datos.ajustes.techoObjetivos;
    const bar = `<div class="meter2 grande"><i style="--c:var(--f-objetivos);width:${(pA * 100).toFixed(1)}%"></i><i style="--c:color-mix(in srgb,var(--f-objetivos) 35%,transparent);width:${((1 - pA) * 100).toFixed(1)}%"></i></div>`;
    const exceso = M.exceso > 0 ? `<div class="callout accent" style="margin-top:12px"><b>Podéis mover ${eur(M.exceso)} a Inversión.</b> Objetivos pasa del techo y de lo apartado para metas.</div>` : "";
    const prot = Object.values(A.proteccion || {}).filter((x) => x.activa && x.reserva > 0);
    const tras = prot.length ? `<div class="callout" style="margin-top:12px"><b>Apartado por protección</b><ul class="lineas">${prot.map((x) => `<li><span>${esc(x.nombre)}</span><span>${eur(x.reserva)}</span></li>`).join("")}</ul><span class="note">Dinero que dejó de ir a Inversión para estas metas. No cuenta para el techo.</span></div>` : "";
    return `<section class="card">${cardHead("Cuenta de Objetivos", `${eur(saldo)} hoy`)}
      ${bar}${legend([{ n: `Apartado para metas · ${eur(M.comprometido)}`, c: "var(--f-objetivos)" }, { n: `Libre · ${eur(M.libre)}`, c: "color-mix(in srgb,var(--f-objetivos) 35%,transparent)" }])}
      <div class="field" style="margin-top:14px"><label for="techo-obj">Techo de Objetivos</label><input id="techo-obj" class="input num-in" inputmode="decimal" data-ajuste="techo" value="${techo ? esc(fmtIn(techo)) : ""}" placeholder="Sin techo" autocomplete="off" ${enViaje() ? "disabled" : ""}>
      <p class="note">Objetivos puede tener dinero aunque no haya metas cerca. Solo si pasa de este techo (y de lo apartado), la app propone llevar el exceso a Inversión. Vacío: sin techo.</p></div>
      ${exceso}${tras}</section>`;
  }

  /* ----- hoja de meta ----- */
  function abrirMeta(id, plantilla) {
    const A = S.A;
    const hoyM = C.ymDe(A.hoy);
    const ex = id ? S.datos.metas.find((m) => m.id === id) : null;
    if (ex) {
      S.meta = { id: ex.id, nuevo: false, plantilla: "", nombre: ex.nombre, importe: fmtIn(ex.importe), mes: +ex.fecha.slice(5, 7), anio: +ex.fecha.slice(0, 4), recurrente: ex.recurrente, usaInversion: ex.usaInversion, ventana: ex.ventanaProteccion || "", precio: "" };
    } else {
      S.meta = { id: C.genId("meta"), nuevo: true, plantilla: "", nombre: "", importe: "", mes: +hoyM.slice(5, 7), anio: +hoyM.slice(0, 4) + 1, recurrente: false, usaInversion: false, precio: "" };
      if (plantilla) aplicarPlantilla(plantilla);
    }
    abrirSheet({ titulo: ex ? "Editar meta" : "Nueva meta", cuerpo: htmlMeta(), pie: pieMeta(), onClose: () => (S.meta = null) });
    previsualizarMeta();
  }
  function aplicarPlantilla(k) {
    const T = PLANTILLAS[k];
    const X = S.meta;
    const hoyM = C.ymDe(S.A.hoy);
    X.plantilla = k;
    X.nombre = T.nombre;
    X.recurrente = !!T.recurrente;
    X.usaInversion = !!T.usaInversion;
    if (T.mes) { X.mes = T.mes; X.anio = +hoyM.slice(0, 4) + (+hoyM.slice(5, 7) >= T.mes ? 1 : 0); }
    else { X.mes = +hoyM.slice(5, 7); X.anio = +hoyM.slice(0, 4) + (T.anios || 1); }
    if (T.precio) { X.precio = fmtIn(T.precio); X.importe = fmtIn(Math.round(T.precio * PCT_PISO)); }
    else { X.precio = ""; X.importe = T.importe === "" ? "" : fmtIn(T.importe); }
  }
  function htmlMeta() {
    const X = S.meta;
    const anioHoy = +C.ymDe(S.A.hoy).slice(0, 4);
    const plant = X.nuevo ? `<div class="field"><span class="lbl">Plantilla</span><div class="chips chips-3">${Object.keys(PLANTILLAS).map((k) => `<button type="button" class="chip" data-act="meta-plant" data-p="${k}" aria-pressed="${X.plantilla === k}">${PLANTILLAS[k].t}<small>${PLANTILLAS[k].s}</small></button>`).join("")}</div></div>` : "";
    const piso = X.plantilla === "piso" ? `<div class="field"><label for="meta-precio">Precio de la vivienda</label><input id="meta-precio" class="input num-in" inputmode="decimal" data-meta="precio" value="${esc(X.precio)}" autocomplete="off"><p class="note">La meta es el 30 %: 20 % de entrada y 10 % de impuestos, notaría y gestoría. La hipoteca cubre el resto.</p></div>` : "";
    const anios = [];
    for (let y = anioHoy; y <= anioHoy + 30; y++) anios.push(y);
    const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return `${plant}
      <div class="field"><label for="meta-nombre">Nombre</label><input id="meta-nombre" class="input" data-meta="nombre" value="${esc(X.nombre)}" placeholder="Ej.: viaje a Japón" maxlength="60"></div>
      ${piso}
      <div class="form-grid two">
        <div class="field"><label for="meta-importe">Importe</label><input id="meta-importe" class="input num-in" inputmode="decimal" data-meta="importe" value="${esc(X.importe)}" placeholder="0" autocomplete="off"></div>
        <div class="field"><span class="lbl">Para cuándo</span><div style="display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:6px"><select class="input" data-meta="mes" aria-label="Mes">${MES.map((n, i) => `<option value="${i + 1}" ${X.mes === i + 1 ? "selected" : ""}>${n}</option>`).join("")}</select><select class="input" data-meta="anio" aria-label="Año">${anios.map((y) => `<option value="${y}" ${X.anio === y ? "selected" : ""}>${y}</option>`).join("")}</select></div></div>
      </div>
      <div class="field"><span class="lbl">¿Se repite?</span><div class="seg block" role="group"><button type="button" data-act="meta-rec" data-v="0" aria-pressed="${!X.recurrente}">Una vez</button><button type="button" data-act="meta-rec" data-v="1" aria-pressed="${!!X.recurrente}">Cada año</button></div></div>
      <div class="field"><span class="lbl">De dónde sale</span><div class="seg block" role="group"><button type="button" data-act="meta-inv" data-v="0" aria-pressed="${!X.usaInversion}">Solo Objetivos</button><button type="button" data-act="meta-inv" data-v="1" aria-pressed="${!!X.usaInversion}">Objetivos e Inversión</button></div>
      <p class="note">Para metas a varios años. Mientras falte mucho, el dinero sigue invertido; al acercarse la fecha, la app propone protegerla: lo nuevo deja de ir a bolsa y va a Objetivos.</p></div>
      ${`<div class="field${X.usaInversion ? "" : " hidden"}" data-meta-ventana><label for="meta-ventana">Protegerla de la bolsa</label><select id="meta-ventana" class="input" data-meta="ventana">${[["", "Según la regla (1, 3 o 5 años)"], ["12", "1 año antes"], ["24", "2 años antes"], ["36", "3 años antes"], ["48", "4 años antes"], ["60", "5 años antes"]].map(([v, t]) => `<option value="${v}" ${String(X.ventana || "") === v ? "selected" : ""}>${t}</option>`).join("")}</select>
      <p class="note">La regla: 5 años si de la bolsa sale más de un año de vuestro ahorro o más de la mitad de lo invertido; 1 año si es menos de 3 meses de ahorro; 3 años en los demás casos. Se alarga si en un mal año de bolsa no llegaría.</p></div>`}
      <div class="callout" data-meta-prev aria-live="polite">Calculando…</div>`;
  }
  function pieMeta() {
    const X = S.meta;
    return `${X.nuevo ? "" : `<button class="btn danger" data-act="meta-borrar" data-2step="Borrar de verdad">Borrar</button>`}<span style="flex:1"></span><button class="btn primary" data-act="meta-guardar">Guardar</button>`;
  }
  function metaDeBorrador() {
    const X = S.meta;
    const prev = S.datos.metas.find((m) => m.id === X.id);
    return {
      id: X.id, nombre: String(X.nombre).trim() || "Meta", importe: C.r2(C.num(X.importe)), fecha: `${X.anio}-${String(X.mes).padStart(2, "0")}`,
      recurrente: !!X.recurrente, usaInversion: !!X.usaInversion, ventanaProteccion: X.usaInversion && +X.ventana ? +X.ventana : undefined, orden: prev ? prev.orden : S.datos.metas.length, guardadoEn: C.nowISO(),
    };
  }
  let prevMetaT = 0;
  function previsualizarMeta() {
    clearTimeout(prevMetaT);
    prevMetaT = setTimeout(() => {
      const X = S.meta;
      const el = $("[data-meta-prev]");
      const g = $("[data-act=meta-guardar]");
      if (!X || !el) return;
      const m = metaDeBorrador();
      const ok = m.importe > 0 && String(X.nombre).trim();
      if (g) g.disabled = !ok;
      if (!(m.importe > 0)) { el.className = "callout"; el.textContent = "Escribe el importe para ver si llega a tiempo."; return; }
      if (!m.recurrente && m.fecha < C.ymDe(S.A.hoy)) { el.className = "callout warn"; el.textContent = "Esa fecha ya ha pasado."; return; }
      const d2 = C.clone(S.datos);
      const i = d2.metas.findIndex((x) => x.id === m.id);
      if (i >= 0) d2.metas[i] = m; else d2.metas.push(m);
      let A2;
      try { A2 = C.analizar(d2, hoyVista()); } catch (e) { el.textContent = ""; return; }
      const pm = A2.metas && A2.metas.porMeta.find((x) => x.meta.id === m.id);
      const it = pm && pm.proxima;
      // primera fecha posible con el plan actual, contando con las demás metas
      const fp = C.fechaPosibleMeta(S.datos, hoyVista(), m);
      const usar = fp && fp.mes && fp.mes !== m.fecha ? ` <button type="button" class="btn small" data-act="meta-usar-fecha" data-mes="${fp.mes}">Usar ${C.mesCorto(fp.mes)}</button>` : "";
      const dl = fp ? fp.depende.slice(-3) : [];
      const varias = dl.length > 1 || dl.some((x) => x.veces > 1);
      const dep = dl.length ? `<br><span class="note">Esa fecha depende de ${dl.map((x) => `«${esc(x.nombre)}» (${x.veces > 1 ? "cada año" : C.mesCorto(x.mes)})`).join(" y ")}, que se ${varias ? "pagan" : "paga"} antes${fp.sinOtras ? `. Sin ${varias ? "ellas" : "ella"}, ${C.mesCorto(fp.sinOtras)}` : ""}.</span>` : "";
      const posible = fp ? (fp.mes ? `Con el plan actual se llega en <b>${C.mesLargo(fp.mes)}</b>.` : "Con el plan actual no se llega en 20 años.") : "";
      // ¿deja a otras metas sin llegar?
      const antes = new Set(S.A.metas.porMeta.filter((x) => x.proxima && !x.proxima.llega).map((x) => x.meta.id));
      const rompe = A2.metas.porMeta.filter((x) => x.meta.id !== m.id && x.proxima && !x.proxima.llega && !antes.has(x.meta.id)).map((x) => `«${esc(x.meta.nombre)}»`);
      const aviso = rompe.length ? `<br><span class="note warn">Ojo: con esta, ${rompe.join(" y ")} ${rompe.length > 1 ? "dejan" : "deja"} de llegar a tiempo.</span>` : "";
      if (!it) { el.className = "callout"; el.innerHTML = `Queda más allá de lo que alcanza la previsión. ${posible}${usar}${dep}`; return; }
      if (it.llega) { el.className = "callout accent"; el.innerHTML = `<b>Llega a tiempo.</b> En ${C.mesLargo(it.mes)} habrá ${eur(it.deObj)} en Objetivos${it.deInv > 0 ? ` y ${eur(it.deInv)} en Inversión` : ""} para ella.${!m.recurrente && fp && fp.mes && fp.mes < m.fecha ? ` Podríais adelantarla: ${posible}${usar}` : ""}${m.recurrente ? "" : dep}${aviso}`; }
      else { el.className = "callout warn"; el.innerHTML = `<b>Faltarían ${eur(it.falta)}.</b> Para mantener la fecha, ${it.meses > 0 ? `aportad ${eur(it.cuotaExtra)}/mes más` : "hay que cubrirlo"}. Si no tocáis el importe: ${posible}${usar}${dep}${aviso}`; }
    }, 180);
  }
  function guardarMeta() {
    const X = S.meta;
    if (!X) return;
    const m = metaDeBorrador();
    const nuevo = X.nuevo;
    cerrarSheet(true);
    cambiar((d) => {
      const i = d.metas.findIndex((x) => x.id === m.id);
      if (i >= 0) d.metas[i] = Object.assign({}, d.metas[i], m); else d.metas.push(m);
    }, nuevo ? "Meta añadida" : "Meta actualizada");
  }
  function pagarMeta(id, clave, mes) {
    const m = S.datos.metas.find((x) => x.id === id);
    if (!m) return;
    abrirImprevisto(null, { descripcion: m.recurrente ? `${m.nombre} ${String(clave)}` : m.nombre, importe: fmtIn(m.importe), tipoGasto: "familiarPrevisto", metaId: m.id, metaClave: String(clave), metaMes: mes });
  }

  /* ================= EVOLUCIÓN ================= */
  /* ================= PATRIMONIO ================= */
  function vPatrimonio() {
    const A = S.A;
    if (A.vacio) return vVacio();
    const pts = puntosPatrimonio("todo");
    const last = pts[pts.length - 1];
    const titular = last && last.proy ? `${eur(last.total)} en ${C.mesLargo(last.mes)} si seguís el plan` : `${eur(A.patrimonio)} en huchas`;
    return head("Patrimonio", esc(titular), `Desde ${eur(A.patrimonio)} hoy. La previsión usa las reglas en vigor cada mes y los gastos previstos. Las cuentas de los niños van aparte.`) +
      `<div class="stack-l">${lineaIngresosPatrimonio()}${cardPatrimonio("g-pat2", "todo", true)}
      ${cardBanda()}
      <section class="card">${cardHead("Previsión mes a mes", "Etapa, aportación y saldo de cada hucha")}${fold("Ver tabla", tablaProyeccion("todo"))}</section></div>`;
  }
  /** «De lo que ha entrado este año, X € (Y %) han ido a patrimonio» */
  function lineaIngresosPatrimonio() {
    const A = S.A;
    const enAnio = A.ahorroAnio && A.ahorroAnio.n > 0;
    const t = enAnio ? A.ahorroAnio : A.ahorro12;
    if (!t || !t.n) {
      const fut = C.sumaAhorro((A.ahorro || []).filter((m) => m.proy).slice(0, 12));
      if (!fut.n) return "";
      return `<button type="button" class="callout accent linea-ing" data-act="ir-ahorro"><span>Según el plan, de los <b>${eur(fut.ingTotal)}</b> que entrarán en los próximos 12 meses, <b>${eur(fut.aPatrimonio)}</b> (${pctEnt(fut.pctPatrimonio)}) irán a patrimonio.${fut.ninos > 0 ? ` Además, ${eur(fut.ninos)} a las cuentas de los niños.` : ""} Con dos fotos de saldos verás lo real.</span><span class="linea-go">Ahorro${ico("chev")}</span></button>`;
    }
    const cuando = enAnio ? `en ${t.anio}` : t.n === 1 ? "el último mes" : `en los últimos ${t.n} meses`;
    return `<button type="button" class="callout accent linea-ing" data-act="ir-ahorro"><span>De los <b>${eur(t.ingTotal)}</b> que han entrado ${cuando}, <b>${eur(t.aPatrimonio)}</b> (${pctEnt(t.pctPatrimonio)}) han ido a patrimonio.${t.ninos > 0 ? ` Además, ${eur(t.ninos)} a las cuentas de los niños.` : ""}</span><span class="linea-go">Ahorro${ico("chev")}</span></button>`;
  }

  /* ================= AHORRO ================= */
  function vAhorro() {
    const A = S.A;
    if (A.vacio) return vVacio();
    const t = A.ahorro12;
    const fut = C.sumaAhorro((A.ahorro || []).filter((m) => m.proy).slice(0, 12));
    const titular = t && t.n ? `Ahorráis el ${pctEnt(t.pct)} de lo que entra` : `Según el plan, ahorraréis el ${pctEnt(fut.pct)} de lo que entra`;
    const lede = t && t.n ? `${t.n === 1 ? "El último mes" : `Los últimos ${t.n} meses`}: ${eur(t.ahorrado)} de ${eur(t.ingTotal)}. Cuenta lo que va a las huchas y a las cuentas de los niños.` : "Aún no hay dos fotos de saldos: de momento, lo que marca el plan. Cuenta lo que va a las huchas y a las cuentas de los niños.";
    return head("Ahorro", esc(titular), lede) +
      `<div class="stack-l">${cardIngresosAhorro()}
      <div class="grid-2">${cardPlan()}${cardSobrante()}</div>
      ${cardAportaciones("3a")}</div>`;
  }
  /** Agrupa meses de la serie de ahorro en una barra, para la familia o para uno de los dos */
  function barraAhorro(ms, quien, etq, clave) {
    const t = C.sumaAhorro(ms);
    const proy = ms.length > 0 && ms.every((m) => m.proy);
    const mixto = !proy && ms.some((m) => m.proy);
    const sum = (f) => C.r2(ms.reduce((a, m) => a + f(m), 0));
    let ing, fondos, ninos, extraord = 0, desvio = 0;
    if (quien === "A" || quien === "B") {
      ing = quien === "A" ? t.ingA : t.ingB;
      fondos = sum((m) => m.ah[quien]);
      ninos = sum((m) => m.ah["ninos" + quien]);
    } else {
      ing = t.ingTotal; fondos = t.aPatrimonio; ninos = t.ninos; extraord = t.extraord; desvio = t.desvio;
    }
    const ahorrado = C.r2(fondos + ninos);
    return { clave, etq, ms, proy, mixto, ing, fondos, ninos, ahorrado, gastado: C.r2(Math.max(0, ing - ahorrado)), extraord, desvio, pct: ing > 0 ? ahorrado / ing : 0, t };
  }
  function cardIngresosAhorro() {
    const A = S.A;
    const serie = A.ahorro || [];
    if (!serie.length) return `<section class="card" id="sec-ahorro">${cardHead("Ingresos y ahorro", "Lo que entra, lo que se ahorra y lo que se gasta")}<div class="empty">Apuntad vuestras reglas y una foto de saldos para ver lo que entra y lo que ahorráis.</div></section>`;
    const N = A.nombres;
    const U = S.ui.ah || {};
    const vista = U.vista === "anios" ? "anios" : "meses";
    const quien = U.quien === "A" || U.quien === "B" ? U.quien : "fam";
    let barras = [], v = null;
    // desde y hasta elegidos a mano (meses: mes y año; años: solo el año). Un periodo de los botones los quita
    const mesesTodos = serie.map((m) => m.mes);
    const aniosTodos = Array.from(new Set(mesesTodos.map((m) => m.slice(0, 4))));
    const okMes = (m) => /^\d{4}-\d{2}$/.test(m || "");
    let rango = null;
    if (vista === "meses") {
      v = ventanaMeses("g-ah", mesesTodos, { defecto: "1a", barras: true, ancla: C.addMonths(A.base, 6) });
      if (okMes(U.desde) || okMes(U.hasta)) {
        let d0 = okMes(U.desde) ? U.desde : mesesTodos[0], d1 = okMes(U.hasta) ? U.hasta : mesesTodos[mesesTodos.length - 1];
        if (d0 > d1) [d0, d1] = [d1, d0];
        rango = { desde: d0, hasta: d1 };
        barras = serie.filter((m) => m.mes >= d0 && m.mes <= d1).map((m) => barraAhorro([m], quien, m.mes, m.mes));
      } else barras = serie.filter((m) => v.en(m.mes)).map((m) => barraAhorro([m], quien, m.mes, m.mes));
    } else {
      let y0 = aniosTodos.includes(U.aDesde) ? U.aDesde : aniosTodos[0];
      let y1 = aniosTodos.includes(U.aHasta) ? U.aHasta : aniosTodos[Math.min(aniosTodos.length, 6) - 1];
      if (y0 > y1) [y0, y1] = [y1, y0];
      rango = { desde: y0, hasta: y1 };
      barras = aniosTodos.filter((y) => y >= y0 && y <= y1).map((y) => barraAhorro(serie.filter((m) => m.mes.slice(0, 4) === y), quien, y, y));
    }
    if (!barras.length) barras = [barraAhorro([serie[serie.length - 1]], quien, vista === "meses" ? serie[serie.length - 1].mes : serie[serie.length - 1].mes.slice(0, 4), "")];
    const tot = barraAhorro(barras.reduce((a, b) => a.concat(b.ms), []), quien, "", "");
    const nPrev = tot.ms.filter((m) => m.proy).length;
    const periodo = vista === "meses" ? (rango ? `${C.mesCorto(rango.desde)} – ${C.mesCorto(rango.hasta)}` : v.r === "todo" ? "Todo el periodo" : `${C.mesCorto(v.desde)} – ${C.mesCorto(v.hasta)}`) : `${barras[0].etq} – ${barras[barras.length - 1].etq}`;
    const selAnio = (k, val) => `<select class="input" data-ah-rango="${k}" aria-label="${k === "aDesde" ? "Desde el año" : "Hasta el año"}">${aniosTodos.map((y) => `<option value="${y}" ${y === val ? "selected" : ""}>${y}</option>`).join("")}</select>`;
    const desdeHasta = vista === "meses"
      ? `<div class="ah-rango"><label><span class="lbl">Desde</span><input type="month" class="input" data-ah-rango="desde" min="${mesesTodos[0]}" max="${mesesTodos[mesesTodos.length - 1]}" value="${rango ? rango.desde : v.desde}"></label><label><span class="lbl">Hasta</span><input type="month" class="input" data-ah-rango="hasta" min="${mesesTodos[0]}" max="${mesesTodos[mesesTodos.length - 1]}" value="${rango ? rango.hasta : v.hasta}"></label>${rango ? `<button type="button" class="btn small ghost" data-act="ah-rango-quitar">Quitar</button>` : ""}</div>`
      : `<div class="ah-rango"><label><span class="lbl">Desde</span>${selAnio("aDesde", rango.desde)}</label><label><span class="lbl">Hasta</span>${selAnio("aHasta", rango.hasta)}</label></div>`;
    const nota = nPrev === tot.ms.length ? "todo previsto según vuestras reglas" : nPrev ? `${nPrev} ${plural(nPrev, "mes previsto", "meses previstos")} según vuestras reglas` : "todo real";
    const mk = (l, val, sub, cls) => `<div><span class="lbl">${l}</span><b class="num ${cls || ""}">${val}</b><small>${sub}</small></div>`;
    const kpis = `<div class="mini-kpis ah-kpis">${mk("Ingresos", eur(tot.ing), quien === "fam" ? `Nóminas, pagas${tot.t.extra > 0 ? " e ingresos extra" : " y extras"}` : "Nómina y pagas")}${mk(quien === "fam" ? "A patrimonio" : "Aporta al ahorro", eur(tot.fondos), tot.ninos > 0 ? `Y ${eur(tot.ninos)} a los niños` : "A las huchas")}${mk("Capacidad de ahorro", pctEnt(tot.pct), `${eur(tot.ahorrado)} ahorrados`, "delta-pos")}${quien === "fam" ? mk("Gastos extra", tot.extraord > 0 ? `−${eur(tot.extraord)}` : "0 €", tot.desvio > 0 ? `Y −${eur(tot.desvio)} sacados de los ahorros` : "Pagado desde las huchas", tot.extraord > 0 ? "delta-neg" : "") : mk("Gastado", eur(tot.gastado), "Lo que no va al ahorro")}</div>`;
    const ctrls = `<div class="ah-ctrl"><div class="seg seg-per" role="group" aria-label="Vista"><button type="button" data-act="ah-vista" data-v="meses" aria-pressed="${vista === "meses"}">Mes a mes</button><button type="button" data-act="ah-vista" data-v="anios" aria-pressed="${vista === "anios"}">Por años</button></div><div class="seg seg-per" role="group" aria-label="De quién"><button type="button" data-act="ah-quien" data-v="fam" aria-pressed="${quien === "fam"}">Familia</button><button type="button" data-act="ah-quien" data-v="A" aria-pressed="${quien === "A"}">${esc(N.A)}</button><button type="button" data-act="ah-quien" data-v="B" aria-pressed="${quien === "B"}">${esc(N.B)}</button></div></div>`;
    S.mounts.push(() => grafica("g-ah", (fig, svg, W, H) => dibujarAhorro(fig, svg, W, H, barras, quien, vista)));
    S.mounts.push(() => grafica("g-ahp", (fig, svg, W, H) => dibujarPctAhorro(fig, svg, W, H, barras, vista)));
    const hayNinos = barras.some((b) => b.ninos > 0), hayExt = barras.some((b) => b.extraord > 0), hayDesv = barras.some((b) => b.desvio > 0);
    const leg = [{ n: quien === "fam" ? "Ahorrado a las huchas" : "Su parte del ahorro", c: "var(--accent)" }].concat(hayNinos ? [{ n: "A los niños", c: "var(--f-ninos)" }] : []).concat([{ n: "Gastado del día a día", c: "var(--f-comun)" }]).concat(hayExt ? [{ n: "Gastos extra", c: "var(--f-emergencia)" }] : []).concat(hayDesv ? [{ n: "Sacado de los ahorros", c: "var(--warn)" }] : []).concat(barras.some((b) => b.proy || b.mixto) ? [{ n: "Previsto (más claro)", c: "color-mix(in srgb, var(--accent) 40%, transparent)" }] : []);
    const filas = barras.map((b) => `<tr><td>${vista === "meses" ? C.mesCorto(b.etq) : b.etq}${b.proy ? " · previsto" : b.mixto ? " · en parte previsto" : ""}</td><td class="n">${eur(b.ing)}</td><td class="n">${eur(b.fondos)}</td><td class="n">${eur(b.ninos)}</td><td class="n">${eur(b.gastado)}</td>${quien === "fam" ? `<td class="n">${b.extraord ? "−" + eur(b.extraord) : "—"}</td>` : ""}<td class="n"><b>${pctEnt(b.pct)}</b></td></tr>`).join("");
    const tabla = `<div class="scroll"><table class="tbl"><thead><tr><th>${vista === "meses" ? "Mes" : "Año"}</th><th class="n">Ingresos</th><th class="n">A huchas</th><th class="n">Niños</th><th class="n">Gastado</th>${quien === "fam" ? `<th class="n">Extraord.</th>` : ""}<th class="n">% ahorro</th></tr></thead><tbody>${filas}</tbody></table></div>`;
    const sub = `${periodo} · ${nota}. ${quien === "fam" ? "Cada barra es lo que entra: lo ahorrado abajo y lo gastado del día a día encima. Los gastos extra van por debajo de cero." : `Lo que ingresa ${esc(N[quien])} y su parte del ahorro. Los gastos extra y los ingresos extra solo se ven en Familia.`}`;
    return `<section class="card" id="sec-ahorro">${cardHead("Ingresos y ahorro", sub)}${ctrls}${kpis}${vista === "meses" && !rango ? controlPeriodo(v) : ""}${desdeHasta}<div class="fig tall" id="g-ah" aria-label="Ingresos de cada periodo: ahorrado, gastado y gastos extra"></div>${legend(leg)}
      <h3 class="h3" style="margin:16px 0 2px">Capacidad de ahorro</h3><p class="sub">Qué parte de lo que entra se ahorra${quien === "fam" ? ", huchas y niños juntos" : ""}.</p><div class="fig short" id="g-ahp" aria-label="Porcentaje de ahorro de cada periodo"></div>
      ${fold("Ver los datos", tabla)}</section>`;
  }
  function dibujarAhorro(fig, svg, W, H, cats, quien, vista) {
    const n = cats.length;
    const narrow = W < 520;
    const m = { l: narrow ? 40 : 50, r: 6, t: 14, b: 26 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const slot = iw / Math.max(1, n);
    const bw = Math.max(4, Math.min(26, slot * 0.62));
    const xOf = (i) => m.l + slot * (i + 0.5);
    const nt = narrow ? 3 : 4;
    const maxP = Math.max(1, ...cats.map((c) => Math.max(c.ing, c.ahorrado)));
    const maxN = Math.max(0, ...cats.map((c) => c.extraord + c.desvio));
    let top = escala(maxP, nt);
    const paso = top / nt;
    const ntNeg = maxN > 0 ? Math.max(1, Math.ceil(maxN / paso)) : 0;
    const bottom = -ntNeg * paso;
    const yOf = (v) => m.t + ((top - v) / (top - bottom)) * ih;
    let s = "";
    for (let i = -ntNeg; i <= nt; i++) {
      const v = paso * i, y = yOf(v);
      s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" style="stroke:var(${i === 0 ? "--axis" : "--grid"})" stroke-width="1"/><text class="axis-t" x="${m.l - 7}" y="${y + 4}" text-anchor="end">${v < 0 ? "−" : ""}${C.compacto(Math.abs(v))}</text>`;
    }
    const rect = (x, y0, y1, fill, op, redondeo) => {
      const yT = Math.min(y0, y1), h = Math.max(1, Math.abs(y1 - y0));
      if (redondeo === "arriba" && h > 4) { const r = 4; return `<path d="M${x},${yT + h} V${yT + r} Q${x},${yT} ${x + r},${yT} H${x + bw - r} Q${x + bw},${yT} ${x + bw},${yT + r} V${yT + h} Z" style="fill:${fill};fill-opacity:${op}"/>`; }
      if (redondeo === "abajo" && h > 4) { const r = 4; return `<path d="M${x},${yT} V${yT + h - r} Q${x},${yT + h} ${x + r},${yT + h} H${x + bw - r} Q${x + bw},${yT + h} ${x + bw},${yT + h - r} V${yT} Z" style="fill:${fill};fill-opacity:${op}"/>`; }
      return `<rect x="${x}" y="${yT}" width="${bw}" height="${h}" style="fill:${fill};fill-opacity:${op}"/>`;
    };
    cats.forEach((c, i) => {
      const x = xOf(i) - bw / 2;
      const op = c.proy ? 0.4 : c.mixto ? 0.7 : 1;
      const segs = [["var(--accent)", c.fondos], ["var(--f-ninos)", c.ninos], ["var(--f-comun)", c.gastado]].filter((g) => g[1] > 0);
      let acc = 0;
      segs.forEach((g, j) => { const y0 = yOf(acc) - (j ? 1 : 0), y1 = yOf(acc + g[1]); acc += g[1]; s += rect(x, y0, y1, g[0], op, j === segs.length - 1 ? "arriba" : ""); });
      const neg = [["var(--f-emergencia)", c.extraord], ["var(--warn)", c.desvio]].filter((g) => g[1] > 0);
      let accN = 0;
      neg.forEach((g, j) => { const y0 = yOf(-accN) + (j ? 1 : 0), y1 = yOf(-accN - g[1]); accN += g[1]; s += rect(x, y0, y1, g[0], op, j === neg.length - 1 ? "abajo" : ""); });
    });
    // hoy: entre lo real y lo previsto
    const iP = cats.findIndex((c) => c.proy);
    if (iP > 0) {
      const xh = m.l + slot * iP;
      s += `<line x1="${xh}" x2="${xh}" y1="${m.t - 4}" y2="${m.t + ih}" style="stroke:var(--ink-2)" stroke-width="1" stroke-dasharray="3 3"/><text class="axis-t" x="${xh + 4}" y="${m.t + 6}" style="fill:var(--ink-2)">Previsto</text>`;
    }
    const etq = (c) => (vista === "anios" ? c.etq : narrow && n > 8 ? C.mesSolo(c.etq).slice(0, 1).toUpperCase() : `${C.mesSolo(c.etq)}${n <= 8 ? " " + c.etq.slice(2, 4) : ""}`);
    cats.forEach((c, i) => (s += `<text class="axis-t" x="${xOf(i)}" y="${H - 6}" text-anchor="middle">${esc(etq(c))}</text>`));
    s += `<g data-band></g><rect x="${m.l}" y="0" width="${iw}" height="${H}" fill="transparent"/>`;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = s;
    const band = svg.querySelector("[data-band]");
    const t = tip(fig);
    const N = S.A.nombres;
    fig._geo = {
      n, xOf,
      show(i, y) {
        if (i < 0) { band.innerHTML = ""; t.classList.remove("on"); return; }
        const c = cats[i];
        band.innerHTML = `<rect x="${xOf(i) - slot / 2 + 1}" y="${m.t}" width="${slot - 2}" height="${ih}" rx="6" style="fill:var(--card-2);fill-opacity:.6"/>`;
        const filas = [{ n: quien === "fam" ? "Ahorrado a las huchas" : "Su parte del ahorro", v: eur(c.fondos), c: "var(--accent)" }];
        if (c.ninos > 0) filas.push({ n: "A los niños", v: eur(c.ninos), c: "var(--f-ninos)" });
        filas.push({ n: "Gastado del día a día", v: eur(c.gastado), c: "var(--f-comun)" });
        if (c.extraord > 0) filas.push({ n: "Gastos extra", v: "−" + eur(c.extraord), c: "var(--f-emergencia)" });
        if (c.desvio > 0) filas.push({ n: "Sacado de los ahorros", v: "−" + eur(c.desvio), c: "var(--warn)" });
        const notas = [];
        const tt = c.t;
        if (quien === "fam") {
          const nom = C.r2(c.ms.reduce((a, x) => a + x.ing.A + x.ing.B, 0)), pg = C.r2(c.ms.reduce((a, x) => a + x.ing.pagaA + x.ing.pagaB, 0));
          notas.push(`Entra: nóminas ${eur(nom)}${pg ? ` · pagas ${eur(pg)}` : ""}${tt.extra ? ` · extra ${eur(tt.extra)}` : ""}`);
          notas.push(`Al ahorro: ${esc(N.A)} ${eur(tt.ahA)} · ${esc(N.B)} ${eur(tt.ahB)}${C.r2(c.fondos + c.ninos - tt.ahA - tt.ahB) > 0.5 ? ` · extra ${eur(C.r2(c.fondos + c.ninos - tt.ahA - tt.ahB))}` : ""}`);
          if (vista === "meses") {
            const mm = c.ms[0];
            mm.gastos.slice(0, 3).forEach((g) => notas.push(`Gasto: ${g.descripcion || "gasto extra"} (${eur2(g.importe || 0)})`));
            mm.desvios.slice(0, 2).forEach((d) => notas.push(`Sacado: ${d.concepto || "de " + C.nombreCuentaT(d.origen, S.A.params, S.datos)} (${eur2(d.importe)})`));
            if (mm.nominaReal) notas.push("Con la nómina real apuntada");
          }
        }
        if (c.proy) notas.push("Previsto según vuestras reglas"); else if (c.mixto) notas.push("En parte previsto");
        llenarTip(t, `${vista === "meses" ? C.mesLargo(c.etq) : c.etq} · entran ${eur(c.ing)}`, filas, ["Capacidad de ahorro", pctEnt(c.pct)], notas);
        ponerTip(fig, t, xOf(i), y);
      },
    };
  }
  function dibujarPctAhorro(fig, svg, W, H, cats, vista) {
    const n = cats.length;
    const narrow = W < 520;
    const m = { l: narrow ? 40 : 50, r: 6, t: 12, b: 24 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const slot = iw / Math.max(1, n);
    const xOf = (i) => m.l + slot * (i + 0.5);
    const maxP = Math.max(0.5, Math.ceil(Math.max(...cats.map((c) => c.pct)) * 4) / 4);
    const yOf = (v) => m.t + ih - (Math.max(0, v) / maxP) * ih;
    let s = "";
    const nt = Math.round(maxP / 0.25);
    for (let i = 0; i <= nt; i++) { const v = i * 0.25, y = yOf(v); s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" style="stroke:var(${i === 0 ? "--axis" : "--grid"})" stroke-width="1"/><text class="axis-t" x="${m.l - 7}" y="${y + 4}" text-anchor="end">${Math.round(v * 100)} %</text>`; }
    const iP = cats.findIndex((c) => c.proy);
    const tramo = (a, b, dash) => { if (b - a < 1) return ""; const d = cats.slice(a, b + 1).map((c, j) => `${j ? "L" : "M"}${xOf(a + j).toFixed(1)},${yOf(c.pct).toFixed(1)}`).join(""); return `<path d="${d}" fill="none" style="stroke:var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" ${dash ? 'stroke-dasharray="4 4" stroke-opacity=".7"' : ""}/>`; };
    if (iP === -1) s += tramo(0, n - 1, false);
    else if (iP === 0) s += tramo(0, n - 1, true);
    else { s += tramo(0, iP - 1, false); s += tramo(iP - 1, n - 1, true); }
    cats.forEach((c, i) => (s += `<circle cx="${xOf(i)}" cy="${yOf(c.pct)}" r="${c.proy ? 2.5 : 3.5}" style="fill:${c.proy ? "var(--card)" : "var(--accent)"};stroke:var(--accent)" stroke-width="1.5"/>`));
    const etq = (c) => (vista === "anios" ? c.etq : narrow && n > 8 ? C.mesSolo(c.etq).slice(0, 1).toUpperCase() : C.mesSolo(c.etq));
    cats.forEach((c, i) => (s += `<text class="axis-t" x="${xOf(i)}" y="${H - 5}" text-anchor="middle">${esc(etq(c))}</text>`));
    s += `<g data-hov></g><rect x="${m.l}" y="0" width="${iw}" height="${H}" fill="transparent"/>`;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = s;
    const hov = svg.querySelector("[data-hov]");
    const t = tip(fig);
    fig._geo = {
      n, xOf,
      show(i, y) {
        if (i < 0) { hov.innerHTML = ""; t.classList.remove("on"); return; }
        const c = cats[i];
        hov.innerHTML = `<circle cx="${xOf(i)}" cy="${yOf(c.pct)}" r="5" style="fill:var(--accent);stroke:var(--card)" stroke-width="2"/>`;
        llenarTip(t, vista === "meses" ? C.mesLargo(c.etq) : c.etq, [{ n: "Ahorrado", v: eur(c.ahorrado), c: "var(--accent)" }, { n: "De lo que entra", v: eur(c.ing), c: "var(--f-comun)" }], ["Capacidad de ahorro", pctEnt(c.pct)], c.proy ? ["Previsto según vuestras reglas"] : []);
        ponerTip(fig, t, xOf(i), y);
      },
    };
  }

  /* ================= NIÑOS ================= */
  const NOMBRE_PERFIL = { global: "Bolsa global", mixto: "Mixto", conservador: "Conservador", personal: "Personalizado" };
  function vNinos() {
    const A = S.A;
    const lista = A.ninos || C.resumenNinos(S.datos, hoyVista());
    const explica = `<section class="card">${cardHead("Cómo funcionan", "Aparte del patrimonio de la familia")}<ul class="puntos">
        <li><b>Cada mes</b>, una transferencia desde la Cuenta común a la cuenta de cada niño, el mismo día que las demás transferencias. Lo esperado en la foto de saldos ya la descuenta.</li>
        <li><b>Sale del gasto familiar</b>: subid el gasto familiar de vuestras reglas lo mismo que aportáis a los niños. Así cada uno pone su parte según su sueldo. Si sube la aportación y vuestras reglas no, la app os avisa.</li>
        <li><b>El día 5</b> solo hay que apuntar lo que vale cada cuenta. Lo aportado lo calcula la app, con su historial de importes y las aportaciones extra.</li>
        <li><b>No cuenta</b> en vuestro patrimonio ni en el plan frente a real. En Ahorro sí cuenta como ahorro.</li>
        <li><b>El rango</b> no es una previsión: calcula muchos caminos posibles de la bolsa y muestra uno malo, uno normal y uno bueno. Cada mes se recalcula desde lo que vale de verdad.</li></ul></section>`;
    if (!lista.length) {
      return head("Niños", "Cuentas de inversión para los niños", "Un fondo a nombre de cada niño, aparte del patrimonio de la familia. Cada mes, una transferencia desde la Cuenta común.") +
        `<div class="stack-l"><section class="card"><div class="empty"><div class="h3">Todavía no hay cuentas</div>Añade una por niño. Por defecto, 30 € al mes durante 20 años, en ${BN.m}.</div><div class="btn-row" style="justify-content:center;margin-top:12px"><button class="btn primary" data-act="nino-nuevo" ${enViaje() ? "disabled" : ""}>${ico("plus")}Añadir niño</button></div></section>${explica}</div>`;
    }
    const total = C.r2(lista.reduce((a, r) => a + (r.valor ? r.valor.valor : r.aportado.total), 0));
    const mens = C.r2(lista.reduce((a, r) => a + r.mensual, 0));
    const titular = `${eur(total)} en las cuentas de los niños`;
    const lede = `${eur(mens)} al mes desde la Cuenta común (${lista.map((r) => `${esc(r.nino.nombre)} ${eur(r.mensual)}`).join(" · ")}). No cuenta en vuestro patrimonio.`;
    const acciones = `<div class="fab-row" style="margin:0 0 16px"><button class="btn primary" data-act="nino-extra" ${enViaje() ? "disabled" : ""}>${ico("plus")}Aportación extra</button><button class="btn" data-act="nino-nuevo" ${enViaje() ? "disabled" : ""}>${ico("plus")}Añadir niño</button></div>`;
    return head("Niños", esc(titular), lede) + acciones + `<div class="stack-l">${lista.map(cardNino).join("")}${explica}</div>`;
  }
  function cardNino(r) {
    const n = r.nino;
    const P = S.A.params || C.PARAMS_VACIOS;
    const titular = n.titular === "B" ? P.familia.nombreMiembroB : P.familia.nombreMiembroA;
    const h = C.horquillaNino(S.datos, n, hoyVista());
    const id = "g-nino-" + n.id.replace(/[^A-Za-z0-9_-]/g, "");
    const fin = h.meses[h.meses.length - 1];
    const e = h.escenario;
    const cls = (v) => (v > 0.5 ? "delta-pos" : v < -0.5 ? "delta-neg" : "");
    const mk = (l, val, sub, c) => `<div><span class="lbl">${l}</span><b class="num ${c || ""}">${val}</b><small>${sub}</small></div>`;
    const kpis = `<div class="mini-kpis">${mk("Aportado", eur(r.aportado.total), r.aportado.extras + r.aportado.transferencias > 0 ? `${eur(r.aportado.mensual)} mensual · ${eur(C.r2(r.aportado.extras + r.aportado.transferencias))} extra` : r.empezado ? `Desde ${C.mesCorto(n.inicio)}` : `Empieza en ${C.mesCorto(n.inicio)}`)}${mk("Vale", r.valor ? eur(r.valor.valor) : "—", r.valor ? `El ${C.fechaCorta(r.valor.fecha)}${r.resultado != null ? ` · <span class="${cls(r.resultado)}">${eur(r.resultado, { signo: true })}${r.aportadoAlValor > 0 ? ` (${pctTxt(r.resultado / r.aportadoAlValor)})` : ""}</span>` : ""}` : "Apúntalo en la foto del día 5")}${fin ? mk(`En ${C.mesCorto(fin.mes)}`, `${C.compacto(fin.malo)}–${C.compacto(fin.bueno)} €`, `Normal ${eur(fin.medio)} · aportado ${eur(fin.aportado)}`) : ""}</div>`;
    if (h.meses.length) S.mounts.push(() => grafica(id, (fig, svg, W, H) => dibujarBanda(fig, svg, W, H, { mes0: h.mes0, inicio: h.inicio, meses: h.meses.map((x) => Object.assign({ plan: x.aportado }, x)) }, { color: "var(--f-ninos)", aportado: "Lo aportado", hoy: r.valor ? "Hoy: lo que vale según la última foto de saldos." : "Hoy: lo aportado (aún sin valor apuntado)." })));
    const hist = n.aportaciones.map((a, i) => `<li><span>${i === 0 ? "Desde" : "Desde"} ${esc(C.mesLargo(a.desde))}</span><span class="num">${eur2(a.importe)}/mes</span></li>`).join("");
    const extrasN = n.extras.map((x) => ({ fecha: x.fecha, t: x.concepto, v: x.importe, act: "nino-extra", attrs: `data-id="${esc(n.id)}" data-x="${esc(x.id)}"`, s: "De fuera (regalo…)" }))
      .concat((S.datos.transferencias || []).filter((t) => t.destino === "nino:" + n.id).map((t) => ({ fecha: t.fecha, t: t.concepto || "Transferencia", v: t.importe, act: "trf-edit", attrs: `data-id="${esc(t.id)}"`, s: `Desde ${C.nombreCuentaT(t.origen, P, S.datos)}` })))
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
    const extrasHTML = extrasN.length ? `<div class="rows">${extrasN.map((x) => `<button class="row" data-act="${x.act}" ${x.attrs}><div><div class="row-t">${esc(x.t)}</div><div class="row-s">${C.fechaLarga(x.fecha)} · ${esc(x.s)}</div></div><span class="row-v delta-pos">+${eur2(x.v)}</span></button>`).join("")}</div>` : `<p class="note">Sin aportaciones extra todavía.</p>`;
    const sub = `${esc(n.entidad || "Cuenta")} · a nombre de ${esc(titular)} · ${eur(r.mensual)} al mes · ${n.horizonte} años, hasta ${C.mesCorto(r.fin)}`;
    return `<section class="card nino-card">${cardHead(esc(n.nombre), sub, `<button class="btn small" data-act="nino-edit" data-id="${esc(n.id)}" ${enViaje() ? "disabled" : ""}>Editar</button>`)}${kpis}
      ${h.meses.length ? `<div class="fig" id="${id}" aria-label="Rango de la cuenta de ${esc(n.nombre)}"></div>${legend([{ n: "Caso normal", c: "var(--f-ninos)", cls: "line" }, { n: "Entre malo y bueno", c: "color-mix(in srgb, var(--f-ninos) 30%, transparent)" }, { n: "Lo aportado", c: "var(--ink-3)", cls: "dash" }])}<p class="note">${esc(NOMBRE_PERFIL[e.perfil] || "Bolsa global")}: ${String(e.rentabilidad).replace(".", ",")} % al año de media y ${String(e.volatilidad).replace(".", ",")} % de altibajos. Orientativo, no es una previsión.</p>` : ""}
      ${fold(`Aportación mensual (${n.aportaciones.length === 1 ? "sin cambios" : `${n.aportaciones.length} importes`})`, `<ul class="lineas">${hist}</ul><p class="note">Si cambias el importe, se guarda desde qué mes: lo aportado sale bien aunque un mes fueran 30 € y el siguiente 50 €.</p>`)}
      ${fold(`Aportaciones extra (${extrasN.length})`, extrasHTML + `<div class="btn-row" style="margin-top:10px"><button class="btn small" data-act="nino-extra" data-id="${esc(n.id)}" ${enViaje() ? "disabled" : ""}>${ico("plus")}Añadir aportación extra</button></div>`)}</section>`;
  }
  /* ----- hoja: cuenta de un niño ----- */
  function abrirNino(id) {
    if (bloqueadoPorViaje()) return;
    const ex = id ? (S.datos.ninos || []).find((x) => x.id === id) : null;
    const hoy = hoyVista();
    const prox = C.cicloProximo(hoy);
    if (ex) {
      const act = C.aportacionNinoEn(ex, prox > ex.inicio ? prox : ex.inicio);
      S.nino = { id: ex.id, nuevo: false, nombre: ex.nombre, titular: ex.titular, entidad: ex.entidad, inicio: ex.inicio, importe: fmtIn(act), importe0: act, desde: prox > ex.inicio ? prox : ex.inicio, horizonte: String(ex.horizonte), perfil: ex.perfil, rentabilidad: ex.rentabilidad != null ? String(ex.rentabilidad).replace(".", ",") : "6", volatilidad: ex.volatilidad != null ? String(ex.volatilidad).replace(".", ",") : "15" };
    } else {
      // por defecto, como el primero: mismo importe y misma fecha
      const otro = (S.datos.ninos || [])[0];
      const inicio = otro ? otro.inicio : prox;
      const imp = otro ? C.aportacionNinoEn(otro, prox > otro.inicio ? prox : otro.inicio) : 30;
      S.nino = { id: C.genId("nino"), nuevo: true, nombre: "", titular: otro ? (otro.titular === "A" ? "B" : "A") : "A", entidad: otro ? otro.entidad : `${BN.m}`, inicio, importe: fmtIn(imp), importe0: imp, desde: inicio, horizonte: otro ? String(otro.horizonte) : "20", perfil: otro ? otro.perfil : "global", rentabilidad: "6", volatilidad: "15" };
    }
    abrirSheet({ titulo: ex ? `Cuenta de ${ex.nombre}` : "Nueva cuenta para un niño", cuerpo: htmlNino(), pie: `<span class="err" data-nino-err style="flex:1 1 140px"></span>${ex ? `<button class="btn danger" data-act="nino-borrar" data-2step="Borrar de verdad">Borrar</button>` : ""}<button class="btn primary" data-act="nino-guardar">Guardar</button>`, onClose: () => (S.nino = null) });
    notaNino();
  }
  function htmlNino() {
    const X = S.nino;
    const N = S.A.nombres || { A: "A", B: "B" };
    const perfiles = ["global", "mixto", "conservador", "personal"].map((k) => { const p = C.PERFILES_INVERSION[k]; return `<button type="button" class="chip" data-act="nino-perfil" data-v="${k}" aria-pressed="${X.perfil === k}">${NOMBRE_PERFIL[k]}<small>${p ? `${String(p.rentabilidad).replace(".", ",")} % al año · altibajos ${p.volatilidad} %` : "Tus propios supuestos"}</small></button>`; }).join("");
    const ex = X.nuevo ? null : (S.datos.ninos || []).find((x) => x.id === X.id);
    return `<div class="form-grid two">
        <div class="field"><label for="nino-nom">Nombre</label><input id="nino-nom" class="input" data-nino="nombre" value="${esc(X.nombre)}" placeholder="Ej.: Pablo" maxlength="40"></div>
        <div class="field"><label for="nino-ent">Dónde está</label><input id="nino-ent" class="input" data-nino="entidad" value="${esc(X.entidad)}" maxlength="40"></div>
      </div>
      <div class="field"><span class="lbl">A nombre de</span><div class="seg block" role="group"><button type="button" data-act="nino-titular" data-v="A" aria-pressed="${X.titular === "A"}">${esc(N.A)}</button><button type="button" data-act="nino-titular" data-v="B" aria-pressed="${X.titular === "B"}">${esc(N.B)}</button></div></div>
      <div class="form-grid two">
        <div class="field"><label for="nino-imp">Aportación mensual</label><input id="nino-imp" class="input num-in" inputmode="decimal" data-nino="importe" value="${esc(X.importe)}" placeholder="30"></div>
        <div class="field"><label for="nino-ini">Primer mes</label><input id="nino-ini" class="input" type="month" data-nino="inicio" value="${esc(X.inicio)}"></div>
      </div>
      <div class="field ${X.nuevo ? "hidden" : ""}" data-nino-desde-w><label for="nino-desde">El nuevo importe, desde</label><input id="nino-desde" class="input" type="month" data-nino="desde" value="${esc(X.desde)}"><p class="note">Los meses de antes se quedan con el importe que tenían.</p></div>
      <p class="note" data-nino-nota></p>
      <div class="field"><label for="nino-hor">Horizonte (años)</label><input id="nino-hor" class="input num-in" inputmode="numeric" data-nino="horizonte" value="${esc(X.horizonte)}" style="max-width:120px"><p class="note">Hasta cuándo se dibuja la gráfica. No para las aportaciones.</p></div>
      <div class="field"><span class="lbl">Tipo de inversión (para calcular el rango)</span><div class="chips">${perfiles}</div></div>
      <div class="form-grid two ${X.perfil === "personal" ? "" : "hidden"}" data-nino-personal><div class="field"><label for="nino-ren">Rentabilidad media al año (%)</label><input id="nino-ren" class="input num-in" inputmode="decimal" data-nino="rentabilidad" value="${esc(X.rentabilidad)}"></div><div class="field"><label for="nino-vol">Altibajos al año (%)</label><input id="nino-vol" class="input num-in" inputmode="decimal" data-nino="volatilidad" value="${esc(X.volatilidad)}"></div></div>
      ${ex && ex.aportaciones.length > 1 ? `<div class="field"><span class="lbl">Historial de la aportación</span><ul class="lineas">${ex.aportaciones.map((a) => `<li><span>Desde ${esc(C.mesLargo(a.desde))}</span><span class="num">${eur2(a.importe)}/mes</span></li>`).join("")}</ul></div>` : ""}`;
  }
  function notaNino() {
    const X = S.nino, el = $("[data-nino-nota]");
    if (!X || !el) return;
    const imp = C.r2(C.num(X.importe));
    const cambia = !X.nuevo && Math.abs(imp - X.importe0) >= 0.005;
    const w = $("[data-nino-desde-w]");
    if (w) w.classList.toggle("hidden", !cambia);
    el.textContent = X.nuevo ? `Cada mes, ${eur2(imp)} desde la Cuenta común. Recuerda subir el gasto familiar de vuestras reglas lo mismo.` : cambia ? `Pasa de ${eur2(X.importe0)} a ${eur2(imp)} al mes. Recuerda ajustar el gasto familiar de vuestras reglas.` : "";
  }
  function guardarNino() {
    const X = S.nino;
    const err = $("[data-nino-err]");
    const ymOk = (v) => /^\d{4}-\d{2}$/.test(String(v || "").trim());
    const nombre = String(X.nombre || "").trim();
    const imp = C.r2(C.num(X.importe));
    if (!nombre) { err.textContent = "Falta el nombre."; return; }
    if (!ymOk(X.inicio)) { err.textContent = "Falta el primer mes."; return; }
    if (!(imp >= 0)) { err.textContent = "Revisa el importe."; return; }
    const ex = X.nuevo ? null : (S.datos.ninos || []).find((x) => x.id === X.id);
    let aps;
    if (!ex) aps = [{ desde: X.inicio.trim(), importe: imp }];
    else {
      aps = ex.aportaciones.map((a) => Object.assign({}, a));
      // si se mueve el primer mes, el primer importe empieza ahí
      if (aps.length) aps[0].desde = X.inicio.trim();
      aps = aps.filter((a, i) => i === 0 || a.desde > X.inicio.trim());
      if (Math.abs(imp - X.importe0) >= 0.005) {
        const desde = ymOk(X.desde) && X.desde.trim() >= X.inicio.trim() ? X.desde.trim() : X.inicio.trim();
        aps = aps.filter((a) => a.desde < desde);
        aps.push({ desde, importe: imp });
      }
    }
    const obj = C.normNino({ id: X.id, nombre, titular: X.titular, entidad: X.entidad, inicio: X.inicio.trim(), horizonte: C.num(X.horizonte) || 20, perfil: X.perfil, rentabilidad: C.num(X.rentabilidad), volatilidad: C.num(X.volatilidad), aportaciones: aps, extras: ex ? ex.extras : [], guardadoEn: C.nowISO() });
    cerrarSheet(true);
    cambiar((d) => { d.ninos = d.ninos || []; const i = d.ninos.findIndex((x) => x.id === obj.id); if (i >= 0) d.ninos[i] = obj; else d.ninos.push(obj); }, ex ? `Cuenta de ${obj.nombre} actualizada` : `Cuenta de ${obj.nombre} añadida`);
  }
  /* ----- hoja: aportación extra a un niño (regalo o desde vuestras cuentas) ----- */
  function abrirExtraNino(ninoId, extraId) {
    if (bloqueadoPorViaje()) return;
    const ns = S.datos.ninos || [];
    if (!ns.length) { toast("Primero añade la cuenta de un niño"); return; }
    const n = ns.find((x) => x.id === ninoId) || ns[0];
    const ex = extraId ? n.extras.find((x) => x.id === extraId) : null;
    S.nex = ex ? { id: ex.id, nuevo: false, ninoId: n.id, fecha: ex.fecha, importe: fmtIn(ex.importe), concepto: ex.concepto, origen: "fuera", cuenta: "comun" } : { id: C.genId("nex"), nuevo: true, ninoId: n.id, fecha: hoyVista(), importe: "", concepto: "", origen: "fuera", cuenta: "comun" };
    const P = S.A.params;
    const X = S.nex;
    const cuerpo = `${ns.length > 1 ? `<div class="field"><label for="nex-n">Para</label><select id="nex-n" class="input" data-nex-sel="ninoId">${ns.map((x) => `<option value="${esc(x.id)}" ${x.id === X.ninoId ? "selected" : ""}>${esc(x.nombre)}</option>`).join("")}</select></div>` : ""}
      <div class="form-grid two"><div class="field"><label for="nex-f">Fecha</label><input id="nex-f" class="input" type="date" data-nex="fecha" value="${esc(X.fecha)}"></div><div class="field"><label for="nex-i">Importe</label><input id="nex-i" class="input num-in" inputmode="decimal" data-nex="importe" value="${esc(X.importe)}" placeholder="0"></div></div>
      <div class="field"><label for="nex-c">Concepto</label><input id="nex-c" class="input" data-nex="concepto" value="${esc(X.concepto)}" placeholder="Ej.: regalo de los abuelos" maxlength="80"></div>
      ${ex ? "" : `<div class="field"><span class="lbl">¿De dónde sale?</span><div class="chips"><button type="button" class="chip" data-act="nex-origen" data-v="fuera" aria-pressed="true">De fuera<small>Un regalo, los abuelos… No toca vuestras cuentas</small></button><button type="button" class="chip" data-act="nex-origen" data-v="familia" aria-pressed="false">De vuestras cuentas<small>Se apunta como transferencia y cuenta como ahorro</small></button></div></div>
      <div class="field hidden" data-nex-cuenta><label for="nex-cta">Desde</label><select id="nex-cta" class="input" data-nex-sel="cuenta">${C.OPERATIVOS.concat(C.FONDOS).map((k) => `<option value="${k}">${esc(C.nombreCuentaT(k, P, S.datos))}</option>`).join("")}</select></div>`}`;
    abrirSheet({ titulo: ex ? "Editar aportación extra" : "Aportación extra", cuerpo, pie: `${ex ? `<button class="btn danger" data-act="nex-borrar" data-2step="Borrar de verdad">Borrar</button>` : ""}<button class="btn primary" data-act="nex-guardar">Guardar</button>`, onClose: () => (S.nex = null) });
    validarExtraNino();
  }
  function validarExtraNino() {
    const X = S.nex;
    const b = $("[data-act=nex-guardar]");
    if (b && X) b.disabled = !(C.num(X.importe) > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(String(X.fecha || ""));
  }
  function guardarExtraNino() {
    const X = S.nex;
    if (!X) return;
    const imp = C.r2(C.num(X.importe));
    if (!(imp > 0)) return;
    const concepto = String(X.concepto || "").trim() || (X.origen === "familia" ? "Aportación extra" : "Regalo");
    cerrarSheet(true);
    if (X.origen === "familia") {
      cambiar((d) => { d.transferencias = d.transferencias || []; d.transferencias.push(C.normTransferencia({ id: C.genId("trf"), fecha: X.fecha, origen: X.cuenta, destino: "nino:" + X.ninoId, importe: imp, concepto, guardadoEn: C.nowISO() })); }, "Aportación extra apuntada como transferencia");
      return;
    }
    cambiar((d) => {
      const n = (d.ninos || []).find((x) => x.id === X.ninoId);
      if (!n) return;
      const e = { id: X.id, fecha: X.fecha, importe: imp, concepto };
      const i = n.extras.findIndex((x) => x.id === X.id);
      if (i >= 0) n.extras[i] = e; else n.extras.push(e);
      n.extras.sort((a, b) => a.fecha.localeCompare(b.fecha));
      n.guardadoEn = C.nowISO();
    }, X.nuevo ? "Aportación extra apuntada" : "Aportación extra actualizada");
  }
  /** Registro del día 5: lo que vale cada cuenta de los niños (opcional) */
  function seccionNinosRegistro(R) {
    const ns = (S.datos.ninos || []).filter((n) => n.inicio <= C.mesBaseDeFecha(R.fecha) || C.aportadoNino(S.datos, n, R.fecha).total > 0);
    if (!ns.length) return "";
    R.ninos = R.ninos || {};
    const filas = ns.map((n) => {
      const ap = C.aportadoNino(S.datos, n, R.fecha).total;
      const val = C.valorNino(S.datos, n, R.fecha);
      const est = val ? C.r2(val.valor + ap - C.aportadoNino(S.datos, n, val.fecha).total) : ap;
      return `<div class="reg-row reg-sub"><div class="reg-n"><span class="dot-c" style="--c:var(--f-ninos)"></span>${esc(n.nombre)}<small>Opcional · lo que vale hoy</small></div><div class="reg-e"><span>Aportado ${eur2(ap)}${val ? ` · valía ${eur2(val.valor)} el ${C.fechaCorta(val.fecha)}` : ""}</span></div><input class="input num-in" inputmode="decimal" autocomplete="off" data-reg-nino="${esc(n.id)}" value="${esc(R.ninos[n.id] != null ? R.ninos[n.id] : "")}" placeholder="${esc(fmtIn(est))}" aria-label="Cuenta de ${esc(n.nombre)}"></div>`;
    }).join("");
    return `<div class="reg-sec"><h3 class="h3" style="margin:14px 0 4px">Cuentas de los niños</h3><p class="note" style="margin:0 0 4px">No cuentan en vuestro patrimonio. Solo lo que vale cada una; lo aportado lo calcula la app.</p>${filas}</div>`;
  }

  /* ================= TRANSFERENCIAS ================= */
  const CLASE_TRF = { ahorro: "ok-t", desvio: "warn-t", recolocar: "", entreCuentas: "", ninos: "ok-t" };
  function vTransferencias(tabs) {
    const A = S.A;
    const P = A.params;
    const todas = (S.datos.transferencias || []).slice().sort((a, b) => (b.fecha + b.guardadoEn).localeCompare(a.fecha + a.guardadoEn));
    const anio = +A.hoy.slice(0, 4);
    const delAnio = todas.filter((t) => +t.fecha.slice(0, 4) === anio);
    const suma = (tp) => C.r2(delAnio.filter((t) => C.tipoTransferencia(t) === tp).reduce((a, t) => a + t.importe, 0));
    const titular = todas.length ? `${delAnio.length} ${plural(delAnio.length, "transferencia", "transferencias")} en ${anio}` : "Apunta el dinero que movéis entre cuentas";
    const lede = "Cuando pasáis dinero de una cuenta a otra fuera de las automáticas del día 3. Apuntadas, la app no las confunde con gasto ni con ahorro del día a día, y lo esperado en la foto de saldos cuadra.";
    const lista = todas.length ? `<div class="rows">${todas.map(filaTransferencia).join("")}</div>` : `<div class="empty"><div class="h3">Todavía no hay transferencias</div>Por ejemplo, si un mes vais justos y pasáis 200 € de Emergencia a ${BN.d}.</div>`;
    const resumen = `<div class="mini-kpis"><div><span class="lbl">Ahorro extra en ${anio}</span><b class="num delta-pos">${eur2(C.r2(suma("ahorro") + delAnio.filter((t) => C.tipoTransferencia(t) === "ninos" && C.esOper(t.origen)).reduce((a, t) => a + t.importe, 0)))}</b><small>Del día a día a huchas o niños</small></div><div><span class="lbl">Sacado de los ahorros</span><b class="num ${suma("desvio") > 0 ? "delta-neg" : ""}">${eur2(suma("desvio"))}</b><small>De huchas al día a día</small></div></div>`;
    const puntos = Object.keys(C.TIPOS_TRANSF).map((k) => `<li><b>${C.TIPOS_TRANSF[k].nombre}</b>: ${C.TIPOS_TRANSF[k].ayuda.charAt(0).toLowerCase() + C.TIPOS_TRANSF[k].ayuda.slice(1)}.</li>`).join("");
    return head("Movimientos", esc(titular), lede) + tabs +
      `<div class="fab-row" style="margin:0 0 16px"><button class="btn primary" data-act="trf-nueva" ${enViaje() ? "disabled" : ""}>${ico("plus")}Añadir transferencia</button></div>
      <div class="grid-2 lay-aside"><section class="card">${cardHead("Por fecha", `${todas.length} en total. Toca una para editarla.`)}${lista}</section>
      <section class="card">${cardHead("Cómo cuentan", "La app lo decide según la cuenta de origen y la de destino")}${resumen}<ul class="puntos">${puntos}<li>Para pagar algo concreto (una avería) usad un gasto extra.</li></ul></section></div>`;
  }
  function filaTransferencia(t) {
    const P = S.A.params;
    const tp = C.tipoTransferencia(t);
    const signo = tp === "desvio" ? "delta-neg" : tp === "ahorro" || tp === "ninos" ? "delta-pos" : "";
    return `<button class="row" data-act="trf-edit" data-id="${esc(t.id)}"><div><div class="row-t">${esc(t.concepto || C.TIPOS_TRANSF[tp].nombre)}</div><div class="row-s">${C.fechaLarga(t.fecha)} · ${esc(C.nombreCuentaT(t.origen, P, S.datos))} → ${esc(C.nombreCuentaT(t.destino, P, S.datos))}</div></div><div style="display:grid;justify-items:end;gap:6px"><span class="row-v ${signo}">${eur2(t.importe)}</span><span class="tag ${CLASE_TRF[tp]}">${C.TIPOS_TRANSF[tp].nombre}</span></div></button>`;
  }
  function bloqueTransfCierre(X) {
    if (!X.est) return "";
    const P = S.A.params;
    const prev = S.datos.estados.filter((e) => e.tipo !== "plan" && e.fecha < X.est.fecha).slice(-1)[0];
    const lista = C.transferenciasEntre(S.datos, prev ? prev.fecha : "0000", null);
    return `<div class="cierre-trf"><h3 class="h3" style="margin:14px 0 2px">${ico("transf")}Transferencias entre cuentas</h3><p class="note">¿Habéis movido dinero entre cuentas fuera de las automáticas? Por ejemplo, de Emergencia a ${BN.d} porque ibais justos. Apuntadlo para que no cuente como gasto ni como ahorro del día a día.</p>${lista.length ? `<div class="rows">${lista.map(filaTransferencia).join("")}</div>` : ""}<div class="btn-row" style="margin-top:8px"><button type="button" class="btn small" data-act="trf-nueva">${ico("plus")}Apuntar transferencia</button></div></div>`;
  }
  /* ----- hoja de transferencia ----- */
  function abrirTransferencia(id, pre) {
    if (bloqueadoPorViaje()) return;
    const ex = id ? (S.datos.transferencias || []).find((x) => x.id === id) : null;
    S.trf = ex ? { id: ex.id, nuevo: false, fecha: ex.fecha, importe: fmtIn(ex.importe), origen: ex.origen, destino: ex.destino, concepto: ex.concepto } : Object.assign({ id: C.genId("trf"), nuevo: true, fecha: hoyVista(), importe: "", origen: "fondoEmergencia", destino: "comun", concepto: "" }, pre || {});
    abrirSheet({ titulo: ex ? "Editar transferencia" : "Nueva transferencia", cuerpo: htmlTransferencia(), pie: `<span class="err" data-trf-err style="flex:1 1 140px"></span>${ex ? `<button class="btn danger" data-act="trf-borrar" data-2step="Borrar de verdad">Borrar</button>` : ""}<button class="btn primary" data-act="trf-guardar">Guardar</button>`, onClose: () => (S.trf = null) });
    notaTransferencia();
  }
  function opcionesCuentaT(sel, conNinos) {
    const P = S.A.params;
    const op = (k) => `<option value="${esc(k)}" ${k === sel ? "selected" : ""}>${esc(C.nombreCuentaT(k, P, S.datos))}</option>`;
    return `<optgroup label="Día a día (${BN.d})">${C.OPERATIVOS.map(op).join("")}</optgroup><optgroup label="Huchas">${C.FONDOS.map(op).join("")}</optgroup>${conNinos && (S.datos.ninos || []).length ? `<optgroup label="Niños">${S.datos.ninos.map((n) => op("nino:" + n.id)).join("")}</optgroup>` : ""}`;
  }
  function htmlTransferencia() {
    const X = S.trf;
    return `<div class="form-grid two"><div class="field"><label for="trf-f">Fecha</label><input id="trf-f" class="input" type="date" data-trf="fecha" value="${esc(X.fecha)}"></div><div class="field"><label for="trf-i">Importe</label><input id="trf-i" class="input num-in" inputmode="decimal" data-trf="importe" value="${esc(X.importe)}" placeholder="0" autocomplete="off"></div></div>
      <div class="trf-cuentas"><div class="field"><label for="trf-o">De</label><select id="trf-o" class="input" data-trf-sel="origen">${opcionesCuentaT(X.origen, false)}</select></div><button type="button" class="icon-btn trf-girar" data-act="trf-girar" aria-label="Intercambiar origen y destino">${ico("transf")}</button><div class="field"><label for="trf-d">A</label><select id="trf-d" class="input" data-trf-sel="destino">${opcionesCuentaT(X.destino, true)}</select></div></div>
      <div class="field"><label for="trf-c">Concepto (opcional)</label><input id="trf-c" class="input" data-trf="concepto" value="${esc(X.concepto)}" placeholder="Ej.: íbamos justos este mes" maxlength="80"></div>
      <div class="callout" data-trf-tipo></div>`;
  }
  function notaTransferencia() {
    const X = S.trf;
    if (!X) return;
    const el = $("[data-trf-tipo]");
    const b = $("[data-act=trf-guardar]");
    const err = $("[data-trf-err]");
    const imp = C.r2(C.num(X.importe));
    const igual = X.origen === X.destino;
    if (el) {
      if (igual) { el.className = "callout warn"; el.innerHTML = "La cuenta de origen y la de destino son la misma."; }
      else {
        const tp = C.tipoTransferencia(X);
        el.className = "callout " + (tp === "desvio" ? "warn" : tp === "ahorro" || tp === "ninos" ? "accent" : "");
        el.innerHTML = `<b>Cuenta como: ${esc(C.TIPOS_TRANSF[tp].nombre.toLowerCase())}.</b> ${esc(C.TIPOS_TRANSF[tp].ayuda)}.`;
      }
    }
    if (err) err.textContent = "";
    if (b) b.disabled = igual || !(imp > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(String(X.fecha || ""));
  }
  function guardarTransferencia() {
    const X = S.trf;
    if (!X) return;
    const obj = C.normTransferencia({ id: X.id, fecha: X.fecha, origen: X.origen, destino: X.destino, importe: C.r2(C.num(X.importe)), concepto: String(X.concepto || "").trim(), guardadoEn: C.nowISO() });
    if (!C.transfValida(obj)) { const err = $("[data-trf-err]"); if (err) err.textContent = "Revisa el importe y las cuentas."; return; }
    const nuevo = X.nuevo;
    cerrarSheet(true);
    cambiar((d) => { d.transferencias = d.transferencias || []; const i = d.transferencias.findIndex((x) => x.id === obj.id); if (i >= 0) d.transferencias[i] = obj; else d.transferencias.push(obj); d.transferencias.sort((a, b) => (a.fecha + a.guardadoEn).localeCompare(b.fecha + b.guardadoEn)); }, nuevo ? `Transferencia apuntada: ${C.TIPOS_TRANSF[C.tipoTransferencia(obj)].nombre.toLowerCase()}` : "Transferencia actualizada");
  }

  /* ================= CONTROL DEL GASTO («¿Cómo voy?») =================
   * Mediciones sueltas de las cuentas del día a día a mitad de ciclo (colección `controles`). El cálculo está
   * en core.js (cicloGasto, evaluarControl). Tarjeta «Para gastar este ciclo» en Hoy;
   * hoja para apuntar; hoja de detalle por cuenta con la gráfica del ciclo.
   */
  const CG_EST = { encima: ["Hay que frenar", "mal-t"], plan: ["En plan", ""], debajo: ["Con margen", "ok-t"] };
  function cgNombre(k) { const N = S.A.nombres; return k === "comun" ? "Común" : k === "personalA" ? N.A : N.B; }
  /** Etiqueta del estado: si ni las domiciliaciones caben, «No llega» */
  const cgEtiqueta = (m) => (m.libreCiclo < 0 ? ["No llega", "mal-t"] : CG_EST[m.estado]);
  /** «el 20, el 30 y el 2» */
  const cgDiasTxt = (dias) => { const l = dias.map((d) => `el ${d}`); return l.length > 1 ? `${l.slice(0, -1).join(", ")} y ${l[l.length - 1]}` : l[0] || ""; };
  /** «39 € al día hasta el 4 de enero» (menos de 1 €: «Menos de 1 € al día…») */
  function cgAlDia(porDia, puede, dias, G) {
    const fin = C.fechaDiaMes(G.ultimo);
    if (dias <= 0) return `Hoy es el último día del ciclo`;
    if (puede <= 0) return `No queda nada para gastar hasta el ${fin}`;
    const v = porDia < 1 ? "Menos de 1 €" : porDia >= 10 ? eur2(Math.floor(porDia)) : eur2(porDia);
    return `${v} al día hasta el ${fin}`;
  }
  /** Notas cortas: cuál de los dos límites manda en esa cuenta */
  function cgNotas(m, p) {
    const out = [];
    if (m.libreCiclo < 0) out.push(`No llega para los recibos que faltan: faltan ${eur2(-m.libreCiclo)}.`);
    else if (m.manda === "caja") out.push(m.pendientesCiclo > 0 ? `De los ${eur2(m.saldo)} de la cuenta, ${eur2(m.pendientesCiclo)} ya son de recibos: quedan ${eur2(m.puedeGastar)} para gastar.` : `En la cuenta hay ${eur2(m.saldo)}: eso es lo que manda.`);
    else out.push(`En la cuenta hay de sobra (${eur2(m.saldo)}). Lo que manda es el tope: te quedan ${eur2(Math.max(0, m.quedaTope))}.`);
    if (p.anterior && p.anterior.reduccion) out.push("El tope baja solo si la cuenta acabó el ciclo anterior en números rojos, y baja exactamente lo que quedó a deber.");
    if (m.recibosAtrasados && m.recibosAtrasados.length) {
      const uno = m.recibosAtrasados.length === 1;
      const ds = m.recibosAtrasados.map((r) => C.diaDe(r.fecha));
      out.push(`${uno ? "El recibo" : "Los recibos"} ${ds.map((d) => `del ${d}`).join(" y ")} todavía no ${uno ? "ha" : "han"} salido de la cuenta: ${uno ? "sigue" : "siguen"} contando.`);
    }
    return out;
  }
  /** Una cuenta, por dentro: el número, el al día, la barra del tope, las tres líneas y las notas */
  function cgBloque(m, p, G) {
    const pct = p.tope > 0 ? Math.max(0, Math.min(100, (m.gastado / p.tope) * 100)) : 100;
    const fila = (t, v, sub) => `<div class="nv-fila"><span>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ""}</span><span class="num">${eur2(v)}</span></div>`;
    return `<div class="cg-hero"><span class="cg-hero-t">Para gastar este ciclo</span><span class="cg-hero-n num">${eur2(m.puedeGastar)}</span><small>${esc(cgAlDia(m.porDia, m.puedeGastar, m.diasRestan, G))}</small></div>
      <div class="cg-bar" style="--c:${pct >= 100 ? "var(--bad)" : "var(--accent)"}" aria-hidden="true"><i style="width:${pct.toFixed(1)}%"></i></div>
      <div class="cg-lin">${fila("Gastado desde el 5", m.gastado, `de un tope de ${eur2(p.tope)}`)}${fila("Recibos que faltan", m.pendientesCiclo, m.domiciliasDias.length ? `salen ${cgDiasTxt(m.domiciliasDias)}` : "no falta ninguno")}</div>
      ${cgNotas(m, p).map((t) => `<p class="cg-nota">${esc(t)}</p>`).join("")}`;
  }
  /** La frase del motivo: por qué esa cuenta puede gastar lo que puede gastar */
  function cgMotivo(m, p) {
    const libre = eur2(m.libreCiclo), tope = eur2(p.tope), queda = eur2(Math.max(0, m.quedaTope));
    switch (C.motivoCiclo(m)) {
      case "noLlega":
        return `No llega ni para los recibos que faltan: faltan ${eur2(-m.libreCiclo)} en la cuenta.`;
      case "topeAgotado":
        return `Ya está gastado todo el tope del ciclo (${eur2(m.gastado)} de ${tope}). El tope no deja la cuenta en rojo, así que no queda margen hasta el día 4.`;
      case "tope":
        return `Manda el tope del ciclo: te quedan ${queda} de los ${tope}, y en la cuenta hay de sobra (${libre} libres después de los recibos).`;
      default:
        return m.pendientesCiclo > 0
          ? `Manda el dinero que hay en la cuenta: después de los recibos quedan ${libre}, menos que los ${queda} que te quedan del tope. Si gastaras el tope entero, la cuenta se quedaría en rojo.`
          : `Manda el dinero que hay en la cuenta (${libre}), menos que los ${queda} que te quedan del tope. Si gastaras el tope entero, la cuenta se quedaría en rojo.`;
    }
  }
  /** La línea pequeña bajo el gastado: las domiciliaciones que ya han salido en el ciclo */
  const cgAparte = (m) => eur2(m.cobrados);
  /** Una cuenta en la hoja explicativa: los cuatro números y el motivo */
  function cgBloqueDetalle(k, m, p, G) {
    const cab = (et, cls) => `<div class="cgx-h"><span class="dot-c" style="--c:var(--f-comun)"></span><span class="cgx-nom">${esc(cgNombre(k))}<small>${esc(C.nombreOperativa(k, S.A.params))}</small></span>${et ? `<span class="tag ${cls}" style="margin-left:auto">${esc(et)}</span>` : ""}</div>`;
    if (!m) return `<div class="cgx-cta" data-cgx="${k}">${cab()}<p class="cg-nota">No has apuntado lo que hay en esta cuenta este ciclo. Apúntalo y aquí saldrá lo que puedes gastar.</p></div>`;
    const [et, cls] = cgEtiqueta(m);
    const fila = (t, v, sub) => `<div class="nv-fila"><span>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ""}</span><span class="num">${eur2(v)}</span></div>`;
    const dias = m.domiciliasDias.length ? `salen ${cgDiasTxt(m.domiciliasDias)}` : "no falta ninguno";
    const red = p.anterior && p.anterior.reduccion > 0
      ? `<p class="cg-nota">El tope de este ciclo es ${eur2(p.tope)} (${eur2(p.topeBase)} menos ${eur2(p.anterior.reduccion)}) porque la cuenta acabó el ciclo anterior debiendo ${eur2(p.anterior.rojo)}.</p>` : "";
    const atras = m.recibosAtrasados && m.recibosAtrasados.length
      ? `<p class="cg-nota">${m.recibosAtrasados.length === 1 ? "El recibo" : "Los recibos"} ${m.recibosAtrasados.map((r) => `del ${C.diaDe(r.fecha)}`).join(" y ")} todavía no ${m.recibosAtrasados.length === 1 ? "ha" : "han"} salido de la cuenta: ${m.recibosAtrasados.length === 1 ? "sigue" : "siguen"} contando.</p>` : "";
    return `<div class="cgx-cta" data-cgx="${k}">${cab(et, cls)}
      <div class="cg-lin">
        ${fila("En la cuenta", m.saldo, `lo apuntaste el ${C.fechaCorta(m.fecha)}`)}
        <div class="nv-fila cgx-gasto"><span>Gastado hasta ahora</span><span class="num">${eur2(m.gastado)}</span></div>
        <p class="cgx-monto num">${esc(cgAparte(m))}</p>
        <p class="cgx-sub">aparte, recibos ya pagados</p>
        ${fila("Recibos que faltan", -m.pendientesCiclo, dias)}
        ${fila("Queda en la cuenta", m.libreCiclo, "después de esos recibos")}
        ${fila("Queda del tope", Math.max(0, m.quedaTope), `de ${eur2(p.tope)} del ciclo`)}
      </div>
      <div class="cgx-puede"><span>Se puede gastar</span><span class="num">${eur2(m.puedeGastar)}</span></div>
      <p class="cg-nota"><b>Por qué:</b> ${esc(cgMotivo(m, p))}</p>${red}${atras}</div>`;
  }
  /** Hoja que abre la tarjeta de Hoy: cuenta por cuenta, de dónde sale el número */
  function htmlCicloDetalle(G) {
    const T = G.total;
    const alDia = cgAlDia(T.porDia, T.puedeGastar, G.diasRestanHoy, G);
    const cuentas = C.OPERATIVOS.map((k) => cgBloqueDetalle(k, G.cuentas[k].med, G.presupuesto[k], G)).join("");
    const cobTotal = C.r2(C.OPERATIVOS.reduce((a, k) => a + ((G.cuentas[k].med && G.cuentas[k].med.cobrados) || 0), 0));
    return `<div class="cgx"><div class="cg-hero"><span class="cg-hero-n num">${eur2(T.puedeGastar)}</span><small>${esc(alDia)}</small></div>
      <p class="cgx-tot">Entre las tres cuentas${T.pendientes > 0 ? `, ya descontados ${eur2(T.pendientes)} de recibos que faltan` : ""}.</p>
      <p class="cgx-aparte">Gastado hasta ahora ${eur2(T.gastado)}${cobTotal > 0 ? `; aparte, ${eur2(cobTotal)} en recibos ya cobrados` : ", sin recibos cobrados todavía"}.</p>
      ${cuentas}
      <p class="note cg-ley" style="margin-top:12px">Gastado = solo lo del día a día; los recibos van en su línea. El tope nunca deja la cuenta en rojo.</p></div>`;
  }
  function abrirCicloDetalle() {
    const G = S.A && S.A.gastoCiclo;
    if (!G || G.sinDatos || G.cambio || G.total.puedeGastar == null) return abrirComoVoyHoy();
    const ya = (S.datos.controles || []).some((x) => x.fecha === hoyVista());
    abrirSheet({ titulo: "Para gastar este ciclo", cuerpo: htmlCicloDetalle(G), pie: `<button class="btn" data-act="cg-que">Cómo se calcula</button><button class="btn primary" data-act="cg-nuevo">${ya ? "Corregir lo de hoy" : "Apunta lo que hay hoy"}</button>` });
  }
  /** Tarjeta de Hoy, mínima: el número de las tres cuentas juntas, el «al día» y, si hay recibos pendientes, una línea. Toda ella abre «¿Cómo voy?» */
  function cardCiclo(compacta) {
    const G = S.A && S.A.gastoCiclo;
    if (!G || G.sinDatos) return "";
    if (G.cambio) return `<section class="card cg-card"><p class="cg-hoy-t">Para gastar este ciclo</p><p class="sub" style="margin:4px 0 0">Del día 1 al 4 se mezclan la nómina nueva y las transferencias automáticas. Vuelve después de la foto del día 5.</p></section>`;
    const T = G.total;
    const abre = G.hoy > G.finMes ? "" : ` data-act="cg-detalle" ${enViaje() ? "disabled" : ""}`;
    if (T.puedeGastar == null) return `<section class="card cg-card" id="sec-ciclo"><button type="button" class="cg-hoy"${abre.replace("cg-detalle", "cg-nuevo")}><span class="cg-hoy-t">Para gastar este ciclo</span><span class="cg-hoy-s">Apunta lo que hay en las tres cuentas para verlo.</span><span class="cg-hoy-mas">Anotar ›</span></button></section>`;
    const alDia = cgAlDia(T.porDia, T.puedeGastar, G.diasRestanHoy, G);
    return `<section class="card cg-card" id="sec-ciclo"><button type="button" class="cg-hoy"${abre}><span class="cg-hoy-t">Para gastar este ciclo</span><span class="cg-hoy-n num">${eur2(T.puedeGastar)}</span><span class="cg-hoy-s">${esc(alDia)}</span>${T.pendientes > 0 ? `<span class="cg-hoy-s cg-hoy-r">Ya descontados ${eur2(T.pendientes)} de recibos</span>` : ""}<span class="cg-hoy-mas">Toca para ver cada cuenta ›</span></button></section>`;
  }
  /** Tarjeta de Hoy: cómo vais frente al plan. Toda ella abre la gráfica «Real frente al plan» (Ahorros › Evolución) */
  function cardFrentePlan() {
    const A = S.A;
    const pv = A.plan || {};
    const pu = pv.ultimo;
    if (!pu) return `<section class="card cg-card" id="sec-frente-plan"><button type="button" class="cg-hoy" data-act="ir-plan"><span class="cg-hoy-t">Frente al plan</span><span class="cg-hoy-s">Con la segunda foto de saldos verás si vais por encima o por debajo de lo previsto.</span></button></section>`;
    const enPlan = Math.abs(pu.dif) < 50;
    const cls = enPlan ? "" : pu.dif < 0 ? "delta-neg" : "delta-pos";
    const donde = enPlan ? "En plan" : pu.dif < 0 ? "Por debajo de lo previsto" : "Por encima de lo previsto";
    const desde = pv.puntos && pv.puntos[0] ? `desde el ${C.fechaCorta(pv.puntos[0].fecha)}` : "desde la primera foto de saldos";
    return `<section class="card cg-card" id="sec-frente-plan"><button type="button" class="cg-hoy" data-act="ir-plan"><span class="cg-hoy-t">Frente al plan</span><span class="cg-hoy-n num ${cls}">${enPlan ? eur(0) : eur(pu.dif, { signo: true })}</span><span class="cg-hoy-s ${cls}">${esc(donde)}</span><span class="cg-hoy-s cg-hoy-r">Sin contar la bolsa · ${esc(desde)}</span><span class="cg-hoy-mas">Toca para ver la gráfica ›</span></button></section>`;
  }
  const CG_QUE = () => ["Para gastar este ciclo", `El ciclo va del día 5 al día 4 siguiente. Cada cuenta de ${BN.d} tiene su tope: en la Común, el gasto familiar de vuestras reglas; en la de cada uno, su dinero personal de vuestras reglas. «Gastado» es solo el gasto del día a día: ni los recibos ni las transferencias cuentan ahí; un recibo con fecha pasada solo cuenta como cobrado si la cuenta ha bajado lo suficiente para cubrirlo, y si no sigue pendiente. Los recibos que faltan van en su línea. Lo que se puede gastar es el MENOR de lo que queda del tope y de lo que hay en la cuenta menos esos recibos: así el tope nunca deja la cuenta en rojo. El dinero que entra los días 1 a 3 es del ciclo siguiente y no se cuenta. El tope baja solo si la cuenta acabó el ciclo anterior en números rojos, y baja exactamente lo que quedó a deber; si se gastó de más pero los ahorros la mantuvieron en positivo, el tope no se toca. El número de Hoy es lo de las tres cuentas juntas.`];
  /* ----- hoja para apuntar ----- */
  function abrirComoVoy(id, fecha) {
    if (bloqueadoPorViaje()) return;
    const G = S.A.gastoCiclo;
    const ex = id ? (S.datos.controles || []).find((x) => x.id === id) : null;
    const v = (x) => (x == null ? "" : fmtIn(x));
    S.cg = ex ? { id: ex.id, nuevo: false, fecha: ex.fecha, cuentas: { comun: v(ex.cuentas.comun), personalA: v(ex.cuentas.personalA), personalB: v(ex.cuentas.personalB) }, nomina: Object.assign({}, ex.nomina), noCobrados: ex.noCobrados.slice(), nota: ex.nota || "" }
      : { id: C.genId("ctl"), nuevo: true, fecha: fecha || (G && !G.cambio && hoyVista() > G.finMes ? G.finMes : hoyVista()), cuentas: { comun: "", personalA: "", personalB: "" }, nomina: {}, noCobrados: [], nota: "" };
    abrirSheet({ titulo: ex ? (ex.fecha === hoyVista() ? "Corregir lo de hoy" : "Corregir «¿Cómo voy?»") : "¿Cómo voy?", cuerpo: `<div data-cg-cuerpo>${htmlComoVoy()}</div>`, pie: `<span class="err" data-cg-err style="flex:1 1 140px"></span>${ex ? `<button class="btn danger" data-act="cg-borrar" data-2step="Borrar de verdad">Borrar</button>` : ""}<button class="btn primary" data-act="cg-guardar">Guardar</button>`, onClose: () => (S.cg = null) });
    notaComoVoy();
  }
  /** Si ya hay algo apuntado hoy, se abre eso para corregirlo (no una medición nueva) */
  function abrirComoVoyHoy() {
    const h = (S.datos.controles || []).filter((x) => x.fecha === hoyVista()).slice(-1)[0];
    abrirComoVoy(h ? h.id : null);
  }
  function cgControlTmp() {
    const X = S.cg;
    const cuentas = {};
    C.OPERATIVOS.forEach((k) => { const t = String(X.cuentas[k] || "").trim(); if (t !== "") cuentas[k] = C.num(t); });
    return C.normControl({ id: X.id, fecha: X.fecha, cuentas, nomina: X.nomina, noCobrados: X.noCobrados, nota: String(X.nota || "").trim(), guardadoEn: C.nowISO() });
  }
  function htmlComoVoy() {
    const X = S.cg;
    const B = C.baseCiclo(S.datos, X.fecha);
    const N = S.A.nombres;
    const ok = !B.sinDatos && !B.cambio && X.fecha > B.inicio && X.fecha <= B.finMes;
    const cuentas = C.OPERATIVOS.map((k) => {
      return `<div class="cg-cta" data-cg-cta="${k}"><div class="cg-cta-n reg-n"><span class="dot-c" style="--c:var(--f-comun)"></span>${esc(cgNombre(k))}<small>${esc(C.nombreOperativa(k, S.A.params))}</small></div>
        <div class="cg-in-w"><input id="cg-in-${k}" class="input num-in cg-in" inputmode="decimal" autocomplete="off" data-cg-k="${k}" value="${esc(X.cuentas[k])}" placeholder="Importe" aria-label="Lo que hay ahora en ${esc(cgNombre(k))}"><span class="cg-eur" aria-hidden="true">€</span></div><small class="cg-ec">en la cuenta</small>
        <div class="cg-cta-r" data-cg-r="${k}"></div></div>`;
    }).join("");
    // recibos que el banco puede cobrar con un día o dos de retraso
    const dudosos = ok ? B.recibos.filter((r) => r.fecha <= X.fecha && C.diasEntre(r.fecha, X.fecha) <= 2) : [];
    const rec = dudosos.length ? `<div class="reg-sec"><h3 class="h3" style="margin:14px 0 4px">Recibos de estos días</h3><p class="note" style="margin:0 0 6px">A veces el banco los cobra un día o dos tarde. Desmarca los que aún no veas en la cuenta.</p>${dudosos.map((r) => `<label class="chk"><input type="checkbox" data-cg-rec="${esc(r.id)}" ${X.noCobrados.includes(r.id) ? "" : "checked"}><span>${esc(r.concepto)} · ${eur2(r.importe)} <small>${esc(cgNombre(r.cuenta))}, día ${C.diaDe(r.fecha)}</small></span></label>`).join("")}</div>` : "";
    const nom = ok && C.diaDe(X.fecha) >= 25 ? `<div class="reg-sec"><h3 class="h3" style="margin:14px 0 4px">¿Ha entrado ya la nómina?</h3><p class="note" style="margin:0 0 6px">Si ya está en la cuenta, la app la quita: es del ciclo siguiente.</p>${["A", "B"].map((m) => `<label class="chk"><input type="checkbox" data-cg-nom="${m}" ${X.nomina[m] ? "checked" : ""}><span>La de ${esc(N[m])} <small>${eur(B.nominaSig[m])} según las reglas</small></span></label>`).join("")}</div>` : "";
    const aviso = B.sinDatos ? "Hace falta al menos una foto de saldos." : B.cambio ? "Del día 1 al 4 se mezclan la nómina nueva y las transferencias automáticas: elige un día del 5 al último del mes." : X.fecha <= B.inicio ? `Elige un día posterior a la foto de saldos (${C.fechaCorta(B.inicio)}).` : X.fecha > B.finMes ? "Elige un día hasta el último del mes." : "";
    return `<p class="sub cg-intro">Apunta lo que hay hoy en cada cuenta. No es la foto de saldos.</p>
      <div class="field cg-dia"><label for="cg-f">Día</label><input id="cg-f" class="input" type="date" data-cg="fecha" value="${esc(X.fecha)}"></div>
      ${aviso ? `<div class="callout warn" style="margin-top:10px">${esc(aviso)}</div>` : `${cuentas}<div class="cg-res" data-cg-res></div>${rec}${nom}`}`;
  }
  function notaComoVoy() {
    const X = S.cg;
    if (!X) return;
    const el = $("[data-cg-res]");
    const b = $("[data-act=cg-guardar]");
    const ctl = cgControlTmp();
    const n = Object.keys(ctl.cuentas).length;
    const R = n ? C.evaluarControl(S.datos, ctl) : null;
    C.OPERATIVOS.forEach((k) => {
      const m = R && R.cuentas ? R.cuentas[k] : null;
      const r = $(`[data-cg-r="${k}"]`), card = $(`[data-cg-cta="${k}"]`);
      if (card) card.classList.toggle("con-res", !!m);
      if (r) r.innerHTML = m ? cgBloque(m, R.presupuesto[k], R) : "";
    });
    if (el) {
      const T = R && R.cuentas ? Object.keys(R.cuentas).map((k) => R.cuentas[k]) : [];
      el.innerHTML = T.length ? `${T.length > 1 ? `<p class="cg-conj">${T.length === 3 ? "Libre entre las tres" : "Libre entre estas cuentas"}: ${eur2(C.r2(T.reduce((a, m) => a + m.puedeGastar, 0)))}</p>` : ""}<p class="note cg-ley">Gastado = solo lo del día a día. Los recibos y las transferencias no cuentan ahí: van en su línea. El tope nunca deja la cuenta en rojo.</p>` : "";
    }
    const B = C.baseCiclo(S.datos, X.fecha);
    const fechaOk = /^\d{4}-\d{2}-\d{2}$/.test(String(X.fecha || "")) && !B.sinDatos && !B.cambio && X.fecha > B.inicio && X.fecha <= B.finMes;
    if (b) b.disabled = !n || !fechaOk;
  }
  function guardarComoVoy() {
    const X = S.cg;
    if (!X) return;
    const obj = cgControlTmp();
    if (!Object.keys(obj.cuentas).length) { const err = $("[data-cg-err]"); if (err) err.textContent = "Apunta al menos una cuenta."; return; }
    const nuevo = X.nuevo;
    cerrarSheet(true);
    cambiar((d) => { d.controles = d.controles || []; const i = d.controles.findIndex((x) => x.id === obj.id); if (i >= 0) d.controles[i] = obj; else d.controles.push(obj); d.controles.sort((a, b) => (a.fecha + a.guardadoEn).localeCompare(b.fecha + b.guardadoEn)); }, nuevo ? "Apuntado cómo vais de gasto" : "Anotación del gasto actualizada");
  }
  function cardPlan() {
    const A = S.A;
    const pv = A.plan;
    const pu = pv.ultimo;
    if (!pu) return `<section class="card" id="sec-plan">${cardHead("Real frente al plan", "Necesitas al menos dos fotos de saldos en meses distintos.")}<div class="empty">Con la próxima foto de saldos verás aquí si vais por encima o por debajo de lo previsto.</div></section>`;
    const tit = Math.abs(pu.dif) < 50 ? "Vais en plan" : `Vais ${eur(Math.abs(pu.dif))} por ${pu.dif < 0 ? "debajo" : "encima"} del plan`;
    const sub = `Sin contar la bolsa: Inversión cuenta por lo aportado. Plan: lo previsto desde el ${C.fechaCorta(pv.puntos[0].fecha)}, sin gastos extra.`;
    const cas = pv.cascada;
    const filaC = (t, v, s2, cls) => `<div class="cas-row ${cls || ""}"><span>${t}${s2 ? `<small>${s2}</small>` : ""}</span><span class="num ${cls === "tot" || cls === "ini" ? "" : v > 0.5 ? "delta-pos" : v < -0.5 ? "delta-neg" : ""}">${cls === "tot" || cls === "ini" ? eur(v) : eur(v, { signo: true })}</span></div>`;
    const cascada = cas ? `<div class="cascada" aria-label="De lo previsto a lo real">
        <h3 class="h3">De lo previsto a lo real</h3>
        ${filaC("Plan", cas.plan, "Lo que tocaba según vuestras reglas", "ini")}
        ${Math.abs(cas.gastos) >= 0.5 ? filaC("Gastos extra", -cas.gastos, "Pagado desde las huchas") : ""}
        ${Math.abs(cas.ingresos) >= 0.5 ? filaC("Ingresos extra", cas.ingresos, "Los que cuentan como mejora") : ""}
        ${Math.abs(cas.pendiente) >= 0.5 ? filaC("Pendiente de mover", -cas.pendiente, `Aún en las cuentas de ${BN.d}`) : ""}
        ${Math.abs(cas.pagasSantander || 0) >= 0.5 ? filaC(`Pagas extra que se quedaron en ${BN.d}`, -cas.pagasSantander, "Lo que decidisteis no pasar a huchas") : ""}
        ${Math.abs(cas.barrido) >= 0.5 ? filaC("Sobró del día a día", cas.barrido, "Lo que sobraba, movido a las huchas") : ""}
        ${(cas.ahorroExtra || 0) >= 0.5 ? filaC("Ahorro extra", cas.ahorroExtra, "Transferencias del día a día a las huchas") : ""}
        ${(cas.desvios || 0) >= 0.5 ? filaC("Sacado de los ahorros", -cas.desvios, (cas.listaDesvios || []).slice(0, 2).map((t) => t.concepto || C.fechaCorta(t.fecha)).join(", ") || "Transferencias de las huchas al día a día") : ""}
        ${Math.abs(cas.otros) >= 0.5 ? filaC("Otras diferencias", cas.otros, "Aportaciones distintas, redondeos…") : ""}
        ${filaC("Real sin la bolsa", cas.real, "", "tot")}
        ${cas.ingresosPlan >= 0.5 ? `<p class="note">El plan ya incluye ${eur(cas.ingresosPlan)} de ingresos extra «como nómina»: no os ponen por encima.</p>` : ""}
        <p class="note">Aparte, la bolsa: <b class="${cas.mercado >= 0 ? "delta-pos" : "delta-neg"}">${eur(cas.mercado, { signo: true })}</b>. Con ella, las huchas valen ${eur(cas.valor)}. No penaliza ni suma frente al plan.</p></div>` : "";
    const vP = ventanaMeses("g-plan", pv.puntos.map((p) => p.mes), { defecto: "todo" });
    const ptsP = pv.puntos.filter((p) => vP.en(p.mes));
    S.mounts.push(() => grafica("g-plan", (fig, svg, W, H) => dibujarPlan(fig, svg, W, H, ptsP)));
    const rows = ptsP.map((p) => `<tr><td>${C.mesCorto(p.mes)}</td><td class="n">${eur(p.plan)}</td><td class="n">${eur(p.real)}</td><td class="n">${eur(p.dif, { signo: true })}</td><td>${esc(p.imprevistosMes.map((i) => i.descripcion).join(", "))}</td></tr>`).join("");
    return `<section class="card" id="sec-plan">${cardHead(esc(tit), sub)}${controlPeriodo(vP)}<div class="fig" id="g-plan" aria-label="Patrimonio real sin la bolsa frente al plan por mes"></div>${legend([{ n: "Real sin la bolsa", c: "var(--accent)", cls: "line" }, { n: "Plan", c: "var(--ink-3)", cls: "dash" }])}${cascada}
      ${fold("Ver los datos", `<div class="scroll"><table class="tbl"><thead><tr><th>Mes</th><th class="n">Plan</th><th class="n">Real sin bolsa</th><th class="n">Diferencia</th><th>Gastos extra</th></tr></thead><tbody>${rows}</tbody></table></div>`)}</section>`;
  }
  function cardSobrante() {
    const A = S.A;
    const P = A.params;
    const todos = A.sobrantes || [];
    const vS = ventanaMeses("sobrante", todos.map((x) => C.mesBaseDeFecha(x.desde)), { defecto: "1a", barras: true });
    const lista = todos.filter((x) => vS.en(C.mesBaseDeFecha(x.desde))).reverse();
    if (!todos.length) return `<section class="card" id="sec-sobrante">${cardHead("Lo que sobra del día a día", `En las cuentas de ${BN.d}, entre fotos de saldos`)}<div class="empty">Con dos fotos de saldos en meses seguidos verás cuánto os sobra o gastáis de más cada mes, por cuenta.</div></section>`;
    const cls = (v) => (v > 0.5 ? "delta-pos" : v < -0.5 ? "delta-neg" : "");
    const media = A.sobranteMedia;
    const sumaV = C.r2(lista.reduce((a, x) => a + x.total, 0));
    const tit = media >= 0 ? `Os sobran de media ${eur(media)} al mes` : `Gastáis de media ${eur(-media)} más al mes`;
    const max = Math.max(1, ...lista.map((x) => Math.abs(x.total)));
    const filas = lista.map((x) => {
      const w = (Math.abs(x.total) / max) * 50;
      const mes = C.mesLargo(C.mesBaseDeFecha(x.desde));
      const tip = `${mes}${x.meses > 1 ? ` (media de ${x.meses} meses)` : ""}|${C.OPERATIVOS.map((k) => `${C.nombreOperativa(k, P)}: ${eur(x.cuentas[k], { signo: true })}`).join("|")}|Total: ${eur(x.total, { signo: true })}${x.nomina && Math.abs(x.nomina.total) >= 0.5 ? `|Aparte, nóminas: ${eur(x.nomina.total, { signo: true })}` : ""}`;
      return `<div class="sob-row" data-tip="${esc(tip)}" tabindex="0"><span class="sob-m">${C.mesCorto(C.mesBaseDeFecha(x.desde)).split(" ")[0]} ’${C.mesBaseDeFecha(x.desde).slice(2, 4)}</span><span class="sob-bar"><i class="${x.total >= 0 ? "pos" : "neg"}" style="width:${w.toFixed(1)}%"></i></span><span class="num ${cls(x.total)}">${eur(x.total, { signo: true })}</span></div>`;
    }).join("");
    const tabla = `<div class="scroll"><table class="tbl"><thead><tr><th>Mes</th>${C.OPERATIVOS.map((k) => `<th class="n">${esc(C.nombreOperativa(k, P).replace(`${BN.d} `, ""))}</th>`).join("")}<th class="n">Total</th></tr></thead><tbody>${lista.map((x) => `<tr><td>${C.mesCorto(C.mesBaseDeFecha(x.desde))}</td>${C.OPERATIVOS.map((k) => `<td class="n ${cls(x.cuentas[k])}">${eur(x.cuentas[k], { signo: true })}</td>`).join("")}<td class="n"><b class="${cls(x.total)}">${eur(x.total, { signo: true })}</b></td></tr>`).join("")}</tbody></table></div>`;
    return `<section class="card" id="sec-sobrante">${cardHead(esc(tit), `Media de los últimos ${Math.min(3, lista.length)} ${plural(Math.min(3, lista.length), "mes", "meses")} en ${BN.d} Común y personales. Sin ingresos extra, gastos extra ni recibos que no son mensuales.`)}${controlPeriodo(vS)}<div class="sob">${filas}</div>${vS.r !== "todo" && lista.length > 1 ? `<p class="note">En este periodo: <b class="${cls(sumaV)}">${eur(sumaV, { signo: true })}</b> en total.</p>` : ""}${fold("Ver por cuenta", tabla, lista.length <= 3)}</section>`;
  }
  function cardAportaciones(rango) {
    const A = S.A;
    const lim = rango === "1a" ? 12 : rango === "3a" ? 36 : A.horizonte;
    const serie = C.serieAportaciones(A).slice(0, Math.min(lim, 36));
    const cf = A.cambioFase;
    const primero = serie[0];
    const tot0 = primero ? C.GRUPOS.reduce((a, k) => a + primero.g[k], 0) : 0;
    let tit = `${eur(tot0)} al mes a vuestras huchas`;
    let sub = "Así se reparte la capacidad de ahorro cada mes.";
    if (cf) { tit = `En ${C.mesLargo(cf.mes)} empieza la ${C.nombreFase(cf.fase)}`; sub = `Hoy: ${eur(tot0)} al mes. Al cambiar de etapa cambia el reparto.`; }
    S.mounts.push(() => grafica("g-apo", (fig, svg, W, H) => dibujarAportaciones(fig, svg, W, H, serie)));
    return `<section class="card">${cardHead(esc(tit), sub)}<div class="fig" id="g-apo" aria-label="Aportación mensual por fondo"></div>${legend(C.GRUPOS.map((k) => ({ n: GR[k].n, c: GR[k].c })))}</section>`;
  }
  function tablaProyeccion(rango) {
    const A = S.A;
    const lim = rango === "1a" ? 12 : rango === "3a" ? 36 : A.horizonte;
    const rows = A.proy.slice(0, lim).map((p) => {
      const ap = p.aportaciones;
      const pagaT = (p.pagas || []).reduce((a, x) => a + x.resto, 0);
      const tot = ap.aportacionPersonalA + ap.aportacionPersonalB + ap.fondoEmergencia.total + ap.fondoObjetivos.total + ap.fondoInversion.total + pagaT;
      const ev = (pagaT ? ` · paga extra` : "") + (p.eventos.length ? ` · ${p.eventos.map((e) => e.descripcion).join(", ")}` : "");
      return `<tr><td>${C.mesCorto(p.mes)}${esc(ev)}</td><td>${C.nombreFase(p.fase)}</td><td class="n">${eur(tot)}</td><td class="n">${eur(p.saldos.fondoEmergencia)}</td><td class="n"><b>${eur(C.totalFondos(p.saldos))}</b></td></tr>`;
    }).join("");
    return `<div class="scroll"><table class="tbl"><thead><tr><th>Mes</th><th>Etapa</th><th class="n">Aporta</th><th class="n">Emergencia</th><th class="n">Patrimonio</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  /* ================= CONFIGURACIÓN ================= */
  const ANEXO_CAMPOS = (N) => [
    { s: "Familia", f: [["familia.nombreMiembroA", "Nombre (miembro A)", "t"], ["familia.nombreMiembroB", "Nombre (miembro B)", "t"]] },
    { s: "Nóminas netas al mes", f: [["ingresos.miembroA", `Nómina de ${N.A}`], ["ingresos.miembroB", `Nómina de ${N.B}`]] },
    { s: "Gasto familiar", f: [["gastoFamiliar.total", "Gasto familiar mensual"]], nota: () => { const dc = C.domiciliadoCasa(S.datos, C.ymDe(hoyVista())); return `Con todos los recibos de casa. Los que pagáis desde la cuenta de cada uno salen solos de Ajustes › Recibos (ahora, al mes: ${N.A} ${eur2(dc.personalA)} y ${N.B} ${eur2(dc.personalB)}).`; } },
    { s: "Dinero personal", f: [["dineroPersonal.limiteMaximoMayorAportante", "Máximo (quien más gana)"], ["dineroPersonal.limiteMinimo", "Mínimo"]] },
    { s: "Colchones", f: [["fondosPersonales.objetivoMiembroA", `Objetivo de ${N.A}`], ["fondosPersonales.objetivoMiembroB", `Objetivo de ${N.B}`], ["fondosPersonales.cuotaMensual", "Cuota al mes por persona"]] },
    { s: "Hucha de emergencia", f: [["fondoEmergencia.mesesCobertura", "Meses de cobertura", "n"]] },
    { s: "Límite de las cuentas del día a día", f: [["limitesOperativos.cuentaComun", "Cuenta común"], ["limitesOperativos.cuentaPersonal", "Cada cuenta personal"]], nota: () => { const dc = C.domiciliadoCasa(S.datos, C.ymDe(hoyVista())); return dc.personalA || dc.personalB ? `A la cuenta personal de cada uno se le suman sus recibos de casa (ese dinero está para los recibos, no sobra): ${N.A} +${eur2(dc.personalA)}, ${N.B} +${eur2(dc.personalB)}.` : ""; } },
    { s: "Etapa 1 · reparto de la capacidad de ahorro (%)", f: [["porcentajesCapacidadAhorro.fase1.emergencia", "Emergencia", "p"], ["porcentajesCapacidadAhorro.fase1.objetivos", "Objetivos", "p"], ["porcentajesCapacidadAhorro.fase1.inversion", "Inversión", "p"]], suma: "fase1" },
    { s: "Etapa 2 · reparto (%)", f: [["porcentajesCapacidadAhorro.fase2.emergencia", "Emergencia", "p"], ["porcentajesCapacidadAhorro.fase2.objetivos", "Objetivos", "p"], ["porcentajesCapacidadAhorro.fase2.inversion", "Inversión", "p"]], suma: "fase2" },
    { s: "Etapa 3 · reparto (%)", f: [["porcentajesCapacidadAhorro.fase3.objetivos", "Objetivos", "p"], ["porcentajesCapacidadAhorro.fase3.inversion", "Inversión", "p"]], suma: "fase3" },
  ];
  /* ---- reparto de la capacidad de ahorro por fase: % o €, Inversión se queda con el resto ---- */
  const CLAVES_FASE = { fase1: ["emergencia", "objetivos", "inversion"], fase2: ["emergencia", "objetivos", "inversion"], fase3: ["objetivos", "inversion"] };
  const NOMBRE_CLAVE = { emergencia: "Emergencia", objetivos: "Objetivos", inversion: "Inversión" };
  const TITULO_FASE = { fase1: "Etapa 1 · reparto de la capacidad de ahorro", fase2: "Etapa 2 · reparto", fase3: "Etapa 3 · reparto" };
  function capacidadFase(P, f) {
    const dp = E.calcularDineroPersonal(P);
    let c = C.num(P.ingresos.miembroA) + C.num(P.ingresos.miembroB) - C.num(P.gastoFamiliar.total) - dp.total;
    if (f === "fase1") c -= 2 * C.num(P.fondosPersonales.cuotaMensual);
    return Math.max(0, c);
  }
  const fmtPct = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
  function repartoHTML(f) {
    const X = S.anx;
    const o = X.vals.porcentajesCapacidadAhorro[f];
    const modo = X.modo[f];
    const cap = capacidadFase(X.vals, f);
    const ks = CLAVES_FASE[f];
    const resto = ks[ks.length - 1];
    const campos = ks.slice(0, -1).map((k) => {
      const pct = C.num(o[k]);
      const val = modo === "p" ? fmtPct(pct) : fmtIn(Math.round((cap * pct) / 100));
      return `<div class="field"><label for="anx-${f}-${k}">${NOMBRE_CLAVE[k]} (${modo === "p" ? "%" : "€/mes"})</label><input id="anx-${f}-${k}" class="input num-in" inputmode="decimal" data-anx-rep="${f}:${k}" value="${esc(val)}"><span class="note" data-anx-eq="${f}:${k}"></span></div>`;
    }).join("");
    return `<div class="rep-h"><legend class="h3">${TITULO_FASE[f]}</legend><div class="seg" role="group" aria-label="Escribir en"><button type="button" data-act="anx-modo" data-f="${f}" data-v="p" aria-pressed="${modo === "p"}">%</button><button type="button" data-act="anx-modo" data-f="${f}" data-v="e" aria-pressed="${modo === "e"}">€</button></div></div>
      <p class="note" style="margin:0 0 8px">Capacidad de ahorro en esta etapa: <b data-anx-cap="${f}">${eur(cap)}</b>/mes. ${NOMBRE_CLAVE[resto]} se queda con el resto, así siempre suma 100 %.</p>
      <div class="form-grid two">${campos}<div class="field"><span class="lbl">${NOMBRE_CLAVE[resto]} (el resto)</span><div class="input rep-resto" data-anx-resto="${f}"></div></div></div>
      <p class="note" data-anx-repnota="${f}"></p>`;
  }
  /** Actualiza equivalencias y el resto; `ajustado` indica el campo que se ha recortado para no pasar del 100 % */
  function actualizarRepartos(ajustado) {
    const X = S.anx;
    if (!X) return;
    Object.keys(CLAVES_FASE).forEach((f) => {
      const o = X.vals.porcentajesCapacidadAhorro[f];
      const ks = CLAVES_FASE[f], resto = ks[ks.length - 1];
      const cap = capacidadFase(X.vals, f);
      const suma = ks.slice(0, -1).reduce((a, k) => a + C.num(o[k]), 0);
      o[resto] = Math.round((100 - suma) * 100) / 100;
      ks.slice(0, -1).forEach((k) => {
        const el = $(`[data-anx-eq="${f}:${k}"]`);
        if (el) el.textContent = X.modo[f] === "p" ? `≈ ${eur((cap * C.num(o[k])) / 100)}/mes` : `= ${fmtPct(C.num(o[k]))} %`;
      });
      const r = $(`[data-anx-resto="${f}"]`);
      if (r) r.innerHTML = `<b>${fmtPct(o[resto])} %</b><span class="muted"> · ${eur((cap * o[resto]) / 100)}/mes</span>`;
      const c = $(`[data-anx-cap="${f}"]`);
      if (c) c.textContent = eur(cap);
      const n = $(`[data-anx-repnota="${f}"]`);
      if (n) n.textContent = ajustado && ajustado.f === f ? `${NOMBRE_CLAVE[ajustado.k]} ajustado a ${fmtPct(ajustado.pct)} % para no pasar del 100 %.` : "";
    });
  }
  const getP = (o, path) => path.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
  const setP = (o, path, v) => { const ks = path.split("."); let a = o; ks.slice(0, -1).forEach((k) => { a[k] = a[k] || {}; a = a[k]; }); a[ks[ks.length - 1]] = v; };
  function difsVersion(prev, cur, N) {
    if (!prev) return [];
    const out = [];
    const pa = C.normPagas(prev.pagasExtra), pb = C.normPagas(cur.pagasExtra);
    [["miembroA", N.A], ["miembroB", N.B]].forEach(([k, n]) => { const a = pagasTxt(pa[k]), b = pagasTxt(pb[k]); if (a !== b) out.push(`Pagas extra de ${n}: ${a} → ${b}`); });
    if (pa.personalPct !== pb.personalPct) out.push(`Pagas · para cada uno: ${pa.personalPct} % → ${pb.personalPct} %`);
    if (pa.reparto !== pb.reparto) out.push(`Pagas · reparto: ${pa.reparto === "porcentajes" ? "% de la etapa" : "destino de la etapa"} → ${pb.reparto === "porcentajes" ? "% de la etapa" : "destino de la etapa"}`);
    ANEXO_CAMPOS(N).forEach((sec) => sec.f.forEach(([p, l, t]) => {
      const a = getP(prev, p), b = getP(cur, p);
      if (String(a) !== String(b)) out.push(`${sec.s.startsWith("Etapa") ? sec.s.split(" ·")[0] + " · " : ""}${l}: ${t === "t" ? a : C.eur(a, { sinUnidad: t === "p" || t === "n", dec: t === "p" ? 2 : 0 })} → ${t === "t" ? b : C.eur(b, { sinUnidad: t === "p" || t === "n", dec: t === "p" ? 2 : 0 })}`);
    }));
    return out;
  }
  function vConfig() {
    const A = S.A;
    const d = S.datos;
    const N = A.nombres;
    const v = C.versionEnFecha(d, A.hoy);
    const P = A.params;
    const dp = A.dineroPersonal || E.calcularDineroPersonal(P);
    const kv = v ? `<div class="kv">
      <span>Nóminas</span><span>${eur(P.ingresos.miembroA)} + ${eur(P.ingresos.miembroB)}</span>
      <span>Gasto familiar</span><span>${eur(P.gastoFamiliar.total)}</span>
      <span>Dinero personal</span><span>${eur(dp.A)} · ${eur(dp.B)}</span>
      <span>Colchones</span><span>${eur(P.fondosPersonales.objetivoMiembroA)} · ${eur(P.fondosPersonales.objetivoMiembroB)}</span>
      <span>Para los colchones, al mes</span><span>${eur(P.fondosPersonales.cuotaMensual)}/mes</span>
      <span>Emergencia</span><span>${P.fondoEmergencia.mesesCobertura} meses · ${eur(E.calcularObjetivoEmergencia(P))}</span>
      <span>Límites día a día</span><span>${eur(P.limitesOperativos.cuentaComun)} · ${eur(P.limitesOperativos.cuentaPersonal)}</span>
      <span>Pagas extra</span><span>${C.pagasAnuales(P).total ? `${eur(C.pagasAnuales(P).total)}/año` : "No"}</span></div>` : `<div class="empty">Sin versiones todavía.</div>`;
    const vers = d.anexo.slice().reverse().map((x) => {
      const idx = d.anexo.indexOf(x);
      const difs = difsVersion(idx > 0 ? d.anexo[idx - 1].params : null, x.params, N);
      const vig = v && v.id === x.id;
      const resumenDifs = idx === 0 ? "Primera versión" : difs.length ? `${difs.length} ${plural(difs.length, "cambio", "cambios")}: ${difs.slice(0, 2).map((t) => t.split(":")[0]).join(", ")}${difs.length > 2 ? "…" : ""}` : "Sin cambios de valores";
      return `<button class="row" data-act="anexo-ver" data-id="${esc(x.id)}"><div><div class="row-t">Desde el ${C.fechaLarga(x.vigenteDesde)}${vig ? ` <span class="tag" style="color:var(--accent)">Vigente</span>` : x.vigenteDesde > A.hoy ? ` <span class="tag">Futura</span>` : ""}</div><div class="row-s">${esc(x.motivo || "Sin motivo")} · ${esc(resumenDifs)}</div></div><span class="row-v muted">${ico("chev")}</span></button>`;
    }).join("");
    const anexoCard = `<section class="card" id="sec-anexo">${cardHead(v ? `Reglas en vigor desde el ${C.fechaLarga(v.vigenteDesde)}` : "Reglas sin apuntar", v ? esc(v.motivo) : "Crea la primera versión")}${kv}
      <div class="btn-row" style="margin-top:14px">${v ? `<button class="btn" data-act="anexo-ver" data-id="${esc(v.id)}">Ver las de ahora</button>` : ""}<button class="btn primary" data-act="anexo-nueva">${ico("plus")}Nueva versión</button></div>
      ${d.anexo.length ? fold(`Versiones (${d.anexo.length}) · toca una para verla o corregirla`, `<div class="rows">${vers}</div>`) : ""}</section>`;
    // domiciliaciones
    const porCuenta = C.equivalenteMensual(d);
    const mesSel = S.ui.mesRecibos || A.cicloOrdenes || C.addMonths(C.ymDe(A.hoy), 1);
    const nomSel = C.mesLargo(mesSel).split(" de ")[0];
    const enSel = new Set(C.recibosMes(d, mesSel).map((x) => x.id));
    // filtros de la lista (y de la gráfica): se recuerdan en el navegador, no van al JSON
    const FD = filtro("dom");
    const hoyYmD = C.ymDe(A.hoy);
    const estadoDom = (x) => (x.hasta && x.hasta < hoyYmD ? "terminada" : x.desde && x.desde > hoyYmD ? "futura" : "activa");
    const rangoDom = (x) => (x.importe < 20 ? "bajo" : x.importe <= 100 ? "medio" : "alto");
    const qDom = sinTildes(FD.q || "").toLowerCase().trim();
    const domFilt = d.domiciliaciones.filter((x) => (!FD.per.length || FD.per.includes(String(x.cadaMeses || 1))) && (FD.imp === "todos" || rangoDom(x) === FD.imp) && (!FD.cuentas.length || FD.cuentas.includes(x.cuenta)) && (!FD.tipo.length || FD.tipo.includes(x.importeTipo === "aproximado" ? "aproximado" : "fijo")) && (!FD.estado.length || FD.estado.includes(estadoDom(x))) && (!qDom || sinTildes(x.concepto).toLowerCase().includes(qDom)));
    const anualDe = (x) => x.importe * (12 / (x.cadaMeses || 1));
    if (FD.orden === "importe") domFilt.sort((a, b) => b.importe - a.importe || anualDe(b) - anualDe(a));
    else if (FD.orden === "nombre") domFilt.sort((a, b) => a.concepto.localeCompare(b.concepto, "es"));
    const idsFilt = new Set(domFilt.map((x) => x.id));
    const actDom = (FD.per.length ? 1 : 0) + (FD.imp !== "todos" ? 1 : 0) + (FD.cuentas.length ? 1 : 0) + (FD.tipo.length ? 1 : 0) + (FD.estado.length ? 1 : 0) + (FD.q ? 1 : 0);
    const mediaFilt = C.r2(domFilt.filter((x) => estadoDom(x) === "activa").reduce((a, x) => a + x.importe / (x.cadaMeses || 1), 0));
    const resumenDom = `${domFilt.length} ${plural(domFilt.length, "recibo", "recibos")} · ${eur2(mediaFilt)} al mes de media · ${eur(mediaFilt * 12)} al año`;
    const perPresentes = C.PERIODOS.filter((n) => d.domiciliaciones.some((x) => (x.cadaMeses || 1) === n) || FD.per.includes(String(n)));
    const filtrosDom = d.domiciliaciones.length > 1 ? cajaFiltros("dom", [
      ["Buscar", `<input class="input" data-f-txt="dom.q" value="${esc(FD.q || "")}" placeholder="Nombre del recibo" aria-label="Buscar recibo" style="min-width:0;width:100%">`],
      ["Cada cuánto", perPresentes.map((n) => fChip("dom", "per", String(n), PERIODO_TXT[n], true)).join("")],
      ["Importe", fChip("dom", "imp", "todos", "Todos") + fChip("dom", "imp", "bajo", "Menos de 20 €") + fChip("dom", "imp", "medio", "De 20 a 100 €") + fChip("dom", "imp", "alto", "Más de 100 €")],
      ["Cuenta", C.OPERATIVOS.map((k) => fChip("dom", "cuentas", k, esc(C.nombreOperativa(k, P)), true)).join("")],
      ["Tipo", fChip("dom", "tipo", "fijo", "Importe fijo", true) + fChip("dom", "tipo", "aproximado", "Aproximado", true)],
      ["Estado", fChip("dom", "estado", "activa", "Activas", true) + fChip("dom", "estado", "terminada", "Terminadas", true) + fChip("dom", "estado", "futura", "Empiezan más adelante", true)],
      ["Ordenar por", fChip("dom", "orden", "dia", "Día") + fChip("dom", "orden", "importe", "Importe (mayor primero)") + fChip("dom", "orden", "nombre", "Nombre")],
    ], actDom, domFilt.length, 0, resumenDom).replace('<details class="filtros">', FD.orden !== "dia" ? '<details class="filtros" open>' : '<details class="filtros">') + (actDom || FD.orden !== "dia" ? `<p class="note" style="margin:6px 0 0">${resumenDom}${actDom ? ". La gráfica de abajo también está filtrada." : ""}</p>` : "") : "";
    const domRows = domFilt.map((x) => `<button class="row" data-act="dom-edit" data-id="${esc(x.id)}"><div><div class="row-t">${esc(x.concepto)}${x.importeTipo === "aproximado" ? ` <span class="tag">Aproximado</span>` : ""}${enSel.has(x.id) ? ` <span class="tag" style="color:var(--accent)">En ${nomSel}</span>` : ""}</div><div class="row-s">Día ${x.dia} · ${esc(periodoTxt(x))} · ${esc(C.nombreOperativa(x.cuenta, P))}${textoFechas(x) ? ` · <b>${esc(textoFechas(x))}</b>` : ""}</div></div><span class="row-v" style="display:grid;justify-items:end">${impDom(x)}${x.cadaMeses > 1 ? `<span class="row-s">${eur2(x.importe / x.cadaMeses)}/mes</span>` : ""}</span></button>`).join("");
    const mes0 = C.ymDe(A.hoy);
    const serieRec = [];
    for (let i = 0; i < 12; i++) {
      const ym = C.addMonths(mes0, i);
      const rs = C.recibosMes(d, ym).filter((x) => idsFilt.has(x.id));
      serieRec.push({ mes: ym, items: rs, vals: { comun: C.r2(rs.filter((x) => x.cuenta === "comun").reduce((a, x) => a + x.importe, 0)), personales: C.r2(rs.filter((x) => x.cuenta !== "comun").reduce((a, x) => a + x.importe, 0)) } });
    }
    const totales = serieRec.map((m) => m.vals.comun + m.vals.personales);
    const mx = Math.max(...totales), mn = Math.min(...totales);
    const mesMax = serieRec[totales.indexOf(mx)];
    if (d.domiciliaciones.length) S.mounts.push(() => grafica("g-rec", (fig, svg, W, H) => dibujarRecibos(fig, svg, W, H, serieRec, serieRec.findIndex((m) => m.mes === mesSel))));
    let bloqueMes = "";
    if (d.domiciliaciones.length) {
      const rsSel = C.recibosMes(d, mesSel);
      const totSel = C.r2(rsSel.reduce((a, x) => a + x.importe, 0));
      const media = C.r2(porCuenta.comun + porCuenta.personalA + porCuenta.personalB);
      const alto = totSel > media + 0.5;
      bloqueMes = `<div class="callout" style="margin-bottom:14px;background:var(--card-2)">
        <div style="display:flex;align-items:center;gap:8px;justify-content:space-between"><button class="icon-btn" data-act="rec-mes" data-d="-1" aria-label="Mes anterior">${ico("left")}</button><div style="text-align:center"><div class="h3">Recibos de ${C.mesLargo(mesSel)}</div><div class="${alto ? "delta-neg" : "muted"}" style="font-weight:700">${rsSel.some((x) => x.importeTipo === "aproximado") ? "≈ " : ""}${eur2(totSel)}${alto ? ` · ${eur(totSel - media)} por encima de la media` : ` · media ${eur(media)}`}</div></div><button class="icon-btn" data-act="rec-mes" data-d="1" aria-label="Mes siguiente" style="transform:scaleX(-1)">${ico("left")}</button></div>
        ${rsSel.length ? `<div class="rows" style="margin-top:6px">${rsSel.map((x) => `<div class="row"><div><div class="row-t">${esc(x.concepto)}</div><div class="row-s">Día ${x.dia} · ${esc(C.nombreOperativa(x.cuenta, P))}${x.cadaMeses > 1 ? ` · ${esc(PERIODO_TXT[x.cadaMeses].toLowerCase())}` : ""}</div></div><div class="row-v">${impDom(x)}</div></div>`).join("")}</div>` : `<p class="note" style="text-align:center">Ese mes no hay recibos.</p>`}</div>`;
    }
    const recChart = d.domiciliaciones.length ? `<div style="margin-top:16px"><h3 class="h3">${mx <= 0 ? "Sin recibos con estos filtros en los próximos 12 meses" : mx > mn * 1.15 ? `El mes más cargado es ${MESES_L[+mesMax.mes.slice(5, 7) - 1]}: ${eur(mx)}` : `Recibos estables: unos ${eur(mx)} al mes`}</h3><p class="sub">Próximos 12 meses, por cuenta de cargo${actDom ? " · con los filtros de arriba" : ""}</p><div class="fig short" id="g-rec" aria-label="Recibos de los próximos 12 meses"></div>${legend([{ n: "Cuenta común", c: GR.comun.c }, { n: "Cuentas personales", c: GR.personales.c }])}</div>` : "";
    const avisoDom = "";
    const margen = d.ajustes.margenAproximados != null ? d.ajustes.margenAproximados : 15;
    const domCard = `<section class="card" id="sec-dom">${cardHead("Recibos", d.domiciliaciones.length ? `Media al mes: común ${eur2(porCuenta.comun)} · ${esc(N.A)} ${eur2(porCuenta.personalA)} · ${esc(N.B)} ${eur2(porCuenta.personalB)}` : "Recibos que se cargan en vuestras cuentas. Sirven para calcular si sobra o falta dinero en cada cuenta.")}
      ${bloqueMes}${d.domiciliaciones.length ? `<h3 class="h3" style="margin:4px 0 2px">${actDom ? "Recibos filtrados" : "Todos los recibos"}</h3>${filtrosDom}${domRows ? `<div class="rows">${domRows}</div>` : `<div class="empty">Ninguno con estos filtros.</div>`}` : ""}${avisoDom}${d.domiciliaciones.some((x) => x.importeTipo === "aproximado") ? `<p class="note">A los recibos aproximados se les suma un ${String(margen).replace(".", ",")}&nbsp;% al calcular si sobra o falta dinero en cada cuenta. Lo cambias en Ajustes, en «Avanzado».</p>` : ""}${recChart}<div class="btn-row" style="margin-top:12px"><button class="btn" data-act="dom-nueva">${ico("plus")}Añadir recibo</button></div></section>`;
    // órdenes permanentes
    const dcO = C.ordenesDesdeComun(d);
    const mapaO = A.vacio ? {} : A.ordenes.mapaVista || A.ordenes.mapa;
    if (!S.ordDraft) { S.ordDraft = {}; d.ordenesPermanentes.forEach((o) => (S.ordDraft[`${o.miembro}.${o.destino}`] = fmtIn(o.importe))); }
    const ordRows = C.MIEMBROS_ORDEN(dcO).map((m) => `<h3 class="h3" style="margin:12px 0 2px">${m === "C" ? `${BN.d} Común · día 3` : esc(N[m]) + (dcO ? " · día 2" : "")}</h3>${C.destinosDe(m, dcO).filter((dst) => dst.key !== "otroMiembro" || (!A.vacio && mapaO[`${m}.otroMiembro`]) || C.num(S.ordDraft[`${m}.otroMiembro`]) > 0).map((dst) => { const key = `${m}.${dst.key}`; const toca = mapaO[key] || 0; const puesta = S.ordDraft[key]; const difiere = !A.vacio && puesta != null && puesta !== "" && Math.round(C.num(puesta)) !== Math.round(toca); return `<div class="reg-row"><div class="reg-n">${esc(C.nombreDestino(dst.key, m, A.params))}</div><div class="reg-e">Toca ${eur(toca)}${difiere ? ` · ${deltaHTML(toca - C.num(puesta))}` : ""}</div><input class="input num-in" inputmode="decimal" data-ord="${key}" value="${esc(S.ordDraft[key] != null ? S.ordDraft[key] : "")}" placeholder="0" aria-label="${esc(m === "C" ? `${BN.d} Común` : N[m])} a ${esc(C.nombreDestino(dst.key, m, A.params))}"></div>`; }).join("")}`).join("");
    const modoO = `<div class="field" style="margin-top:6px"><span class="lbl">Camino del dinero</span><div class="seg" role="group" aria-label="Camino del dinero"><button type="button" data-act="ord-modo" data-v="directo" aria-pressed="${!dcO}">Cada uno a cada hucha</button><button type="button" data-act="ord-modo" data-v="comun" aria-pressed="${dcO}">Todo por la Común</button></div><p class="note">${dcO ? `Día 2: cada uno pasa a la Común su parte del gasto y del ahorro. Día 3: la Común manda una transferencia a ${BN.c} y dos a ${BN.m} (Objetivos e Inversión). Día 4: se reparte dentro de ${BN.c}. A cada hucha llega lo mismo; solo cambia el camino.` : `Día 3: cada uno manda desde su cuenta personal a la Común, a ${BN.c} y a ${BN.m}.`}</p></div>`;
    const ordCard = `<section class="card" id="sec-ordenes">${cardHead(dcO ? `Transferencias automáticas de ${BN.d}` : "Transferencias automáticas del día 3", dcO ? "Apunta el importe que tienen ahora y la app te avisará cuando haya que cambiarlo." : `Son las que tenéis programadas en ${BN.d}: cada mes salen de la cuenta personal de cada uno hacia la común, ${BN.c} y ${BN.m}. Apunta el importe que tienen ahora y la app te avisará cuando haya que cambiarlo.`)}${modoO}${ordRows}
      <div class="btn-row" style="margin-top:14px">${A.vacio ? "" : `<button class="btn" data-act="ord-copiar">Copiar las que tocan</button>`}<button class="btn primary" data-act="ord-guardar">Guardar transferencias</button></div></section>`;
    const ajCard = `<section class="card">${cardHead("Ajustes", "Se guardan en este navegador; los meses también van en la copia.")}
      <div class="form-grid two">
        <div class="field"><label for="aj-meses">Meses de previsión</label><select id="aj-meses" class="input" data-ajuste="meses">${[12, 24, 36, 48, 60, 120].map((n) => `<option value="${n}" ${d.ajustes.mesesAProyectar === n ? "selected" : ""}>${n} meses</option>`).join("")}</select></div>
        <div class="field"><label for="aj-quien">Quién guarda las copias</label><input id="aj-quien" class="input" data-ajuste="quien" value="${esc(S.ui.quien)}" placeholder="Ej.: Edu"></div>
        <div class="field"><label for="aj-margen">Margen para recibos aproximados (%)</label><input id="aj-margen" class="input num-in" inputmode="decimal" data-ajuste="margen" value="${esc(String(d.ajustes.margenAproximados != null ? d.ajustes.margenAproximados : 15).replace(".", ","))}"></div>
      </div>
      <div class="field" style="margin-top:14px"><span class="lbl">Claro u oscuro</span>${segTema()}</div></section>`;
    // diseño sencillo, entrando desde Ajustes: solo la sección elegida
    const solo = S.cfgSolo ? { "sec-anexo": anexoCard, "sec-dom": domCard, "sec-ordenes": ordCard, "sec-bancos": cardBancos(), "sec-escenario": cardEscenario() + ajCard }[S.cfgSolo] : null;
    if (solo) return `<div class="stack-l nv-col">${solo}</div>`;
    return head("Configuración", "Las reglas de la familia", "Vuestras reglas con sus versiones, los recibos y las transferencias automáticas.") +
      `<div class="grid-2 lay-cols"><div class="stack-l">${anexoCard}${domCard}</div><div class="stack-l">${ordCard}${cardBancos()}${cardEscenario()}${ajCard}</div></div>`;
  }
  /** Nombres de los bancos, interés de las huchas y titular de la Inversión (van en el archivo, en ajustes) */
  function cardBancos() {
    const d = S.datos, A = S.A;
    const b = C.bancosDe(d), it = C.interesesDe(d);
    const N = A.vacio ? { A: "A", B: "B" } : A.nombres;
    const dis = enViaje() ? "disabled" : "";
    const banco = (k, t, s) => `<div class="field"><label for="bn-${k}">${t}</label><input id="bn-${k}" class="input" data-banco="${k}" value="${esc((d.ajustes.bancos || {})[k] || "")}" placeholder="${esc(C.BANCOS_DEF[k])}" maxlength="30" autocomplete="off" ${dis}><p class="note" style="margin:4px 0 0">${s}</p></div>`;
    const tasa = (f, t) => `<div class="field"><label for="int-${f}">${t}</label><input id="int-${f}" class="input num-in" inputmode="decimal" data-interes="${f}" value="${it[f] ? esc(String(it[f]).replace(".", ",")) : ""}" placeholder="0" autocomplete="off" ${dis}></div>`;
    const T = C.titularInversion(d);
    const intMes = A.vacio ? 0 : A.interesesMes;
    return `<section class="card" id="sec-bancos">${cardHead("Bancos, intereses e impuestos", "Cómo se llaman vuestros bancos, qué interés dan las huchas y de quién es la inversión.")}
      <div class="form-grid">${banco("diario", "Banco del día a día", "Cuenta común y la de cada uno")}${banco("colchones", "Banco de los colchones y la emergencia", "Colchón de cada uno y hucha de emergencia")}${banco("metas", "Banco de metas e inversión", "Objetivos e Inversión")}</div>
      <h3 class="h3" style="margin:16px 0 2px">Interés al año de cada hucha (%)</h3>
      <p class="note" style="margin:0 0 8px">El bruto que anuncia el banco. La app le quita el 19 % de IRPF y lo suma a la previsión y a lo esperado en la foto de saldos. Vacío = sin interés.</p>
      <div class="form-grid two">${tasa("fondoPersonalMiembroA", `Colchón de ${esc(N.A)}`)}${tasa("fondoPersonalMiembroB", `Colchón de ${esc(N.B)}`)}${tasa("fondoEmergencia", "Emergencia")}${tasa("fondoObjetivos", "Objetivos (metas)")}</div>
      ${intMes > 0 ? `<p class="note">Con lo que hay ahora, unos <b>${eur2(intMes)}</b> al mes ya sin IRPF.</p>` : ""}
      <h3 class="h3" style="margin:16px 0 2px">¿De quién es la cuenta de Inversión?</h3>
      <p class="note" style="margin:0 0 8px">Al vender con ganancias se paga IRPF por persona y por tramos (19 % hasta 6.000 €, 21 % hasta 50.000 €, 23 % hasta 200.000 €…). Si es de los dos, cada uno declara la mitad.</p>
      <div class="seg block" role="group" aria-label="Titular de Inversión">${[["A", esc(N.A)], ["B", esc(N.B)], ["AB", "De los dos"]].map(([k, t]) => `<button type="button" data-act="inv-titular" data-v="${k}" aria-pressed="${T === k}" ${dis}>${t}</button>`).join("")}</div></section>`;
  }
  function cardEscenario() {
    const e = C.escenarioInversion(S.datos);
    const perf = C.PERFILES_INVERSION;
    const opciones = Object.keys(perf).map((k) => `<button type="button" class="chip" data-act="esc-perfil" data-v="${k}" aria-pressed="${e.perfil === k}">${esc(perf[k].nombre.split(" (")[0])}<small>${String(perf[k].rentabilidad).replace(".", ",")} % al año · sube y baja un ${perf[k].volatilidad} %</small></button>`).join("") + `<button type="button" class="chip" data-act="esc-perfil" data-v="personal" aria-pressed="${e.perfil === "personal"}">Personalizado<small>Tus propios supuestos</small></button>`;
    return `<section class="card" id="sec-escenario">${cardHead("Inversión: supuestos para calcular el rango", "Solo para el rango de Patrimonio y el riesgo de las metas. El plan no cuenta la bolsa.")}
      <div class="chips">${opciones}</div>
      <div class="form-grid two" style="margin-top:12px">
        <div class="field"><label for="esc-r">Rentabilidad media anual (%)</label><input id="esc-r" class="input num-in" inputmode="decimal" data-esc="rentabilidad" value="${esc(String(e.rentabilidad).replace(".", ","))}" ${enViaje() ? "disabled" : ""}></div>
        <div class="field"><label for="esc-v">Cuánto sube y baja en un año (volatilidad, %)</label><input id="esc-v" class="input num-in" inputmode="decimal" data-esc="volatilidad" value="${esc(String(e.volatilidad).replace(".", ","))}" ${enViaje() ? "disabled" : ""}></div>
      </div>
      <p class="note">Para un indexado de bolsa mundial como el FTSE All-World: 100 % acciones, riesgo 4 de 7. Por defecto se supone un 6 % al año, por debajo de lo que ha dado estos años, y un 15 % de subidas y bajadas (volatilidad), la de una bolsa global a largo plazo. Puede caer un 15–25 % en un año malo. Cambiar a mano los números pasa a «Personalizado».</p></section>`;
  }

  function verVersion(id) {
    const d = S.datos;
    const x = d.anexo.find((a) => a.id === id);
    if (!x) return;
    const idx = d.anexo.indexOf(x);
    const P = x.params;
    const N = { A: P.familia.nombreMiembroA, B: P.familia.nombreMiembroB };
    const difs = difsVersion(idx > 0 ? d.anexo[idx - 1].params : null, P, N);
    const fmtV = (t, v) => (t === "t" ? esc(v) : t === "p" ? `${String(Math.round(v * 10000) / 10000).replace(".", ",")}&nbsp;%` : t === "n" ? esc(v) : eur(v));
    const secs = ANEXO_CAMPOS(N).map((sec) => {
      const cap = sec.suma ? capacidadFase(P, sec.suma) : 0;
      const tit = sec.suma ? `${sec.s.replace(" (%)", "")} · ${eur(cap)}/mes` : sec.s;
      return `<div><h3 class="h3" style="margin-bottom:4px">${esc(tit)}</h3>${sec.nota && sec.nota() ? `<p class="note" style="margin:0 0 4px">${esc(sec.nota())}</p>` : ""}<div class="kv">${sec.f.map(([p, l, t]) => `<span>${esc(l)}</span><span>${fmtV(t, getP(P, p))}${t === "p" && sec.suma ? ` · <b>${eur(Math.round((cap * C.num(getP(P, p))) / 100))}</b>` : ""}</span>`).join("")}</div>${sec.suma === "fase1" ? `<p class="note" style="margin-top:4px">En la etapa 1 la capacidad descuenta ${eur(2 * C.num(P.fondosPersonales.cuotaMensual))} que van a los colchones.</p>` : ""}</div>`;
    }).join("");
    const pe = C.normPagas(P.pagasExtra);
    const secPagas = `<div><h3 class="h3" style="margin-bottom:4px">Pagas extra</h3><div class="kv"><span>${esc(N.A)}</span><span>${esc(pagasTxt(pe.miembroA))}</span><span>${esc(N.B)}</span><span>${esc(pagasTxt(pe.miembroB))}</span><span>Se queda cada uno</span><span>${String(pe.personalPct).replace(".", ",")}&nbsp;%</span><span>El resto va a</span><span>${pe.reparto === "porcentajes" ? "% de la etapa" : "Destino de la etapa"}</span></div></div>`;
    const dp = E.calcularDineroPersonal(P);
    const vig = C.versionEnFecha(d, S.A.hoy);
    const estado = vig && vig.id === x.id ? "Vigente" : x.vigenteDesde > S.A.hoy ? "Futura" : "Anterior";
    const guardada = x.guardadoEn ? ` · guardada el ${new Date(x.guardadoEn).toLocaleDateString("es-ES", { dateStyle: "medium" })}` : "";
    abrirSheet({
      titulo: `Reglas desde el ${C.fechaLarga(x.vigenteDesde)}`,
      cuerpo: `<p class="note">${estado} · ${esc(x.motivo || "Sin motivo")}${guardada}</p>
        ${difs.length ? `<div class="callout accent"><b>Cambios respecto a la versión anterior</b><ul style="margin:6px 0 0;padding-left:18px">${difs.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : idx > 0 ? `<p class="note">Mismos valores que la versión anterior.</p>` : ""}
        <div class="callout">Con estas reglas: dinero personal ${eur(dp.A)} y ${eur(dp.B)}, emergencia objetivo ${eur(E.calcularObjetivoEmergencia(P))} y capacidad de ahorro ${eur(P.ingresos.miembroA + P.ingresos.miembroB - P.gastoFamiliar.total - dp.total)} al mes.</div>
        ${secs}${secPagas}`,
      pie: `<button class="btn danger" data-act="anexo-borrar" data-id="${esc(x.id)}" data-2step="Borrar de verdad">Borrar</button><span style="flex:1"></span><button class="btn" data-act="anexo-duplicar" data-id="${esc(x.id)}">Usar como base</button><button class="btn primary" data-act="anexo-editar" data-id="${esc(x.id)}">Editar</button>`,
    });
  }
  function abrirAnexo(opt) {
    opt = opt || {};
    const d = S.datos;
    const fuente = opt.editId ? d.anexo.find((a) => a.id === opt.editId) : opt.baseId ? d.anexo.find((a) => a.id === opt.baseId) : d.anexo[d.anexo.length - 1];
    const base = fuente ? C.clone(fuente.params) : C.clone(C.PARAMS_VACIOS);
    const editando = !!(opt.editId && fuente);
    base.pagasExtra = C.normPagas(base.pagasExtra);
    S.anx = { vals: base, vigenteDesde: editando ? fuente.vigenteDesde : hoyVista(), motivo: editando ? fuente.motivo || "" : "", editId: editando ? fuente.id : null };
    const N = { A: base.familia.nombreMiembroA, B: base.familia.nombreMiembroB };
    S.anx.modo = { fase1: "p", fase2: "p", fase3: "p" };
    const secs = ANEXO_CAMPOS(N).map((sec) => sec.suma ? `<fieldset style="border:0;padding:0;margin:0" class="field" data-anx-fase="${sec.suma}">${repartoHTML(sec.suma)}</fieldset>` : `<fieldset style="border:0;padding:0;margin:0" class="field"><legend class="h3" style="margin-bottom:8px">${esc(sec.s)}</legend><div class="form-grid two">${sec.f.map(([p, l, t]) => `<div class="field"><label for="anx-${p}">${esc(l)}</label><input id="anx-${p}" class="input ${t === "t" ? "" : "num-in"}" ${t === "t" ? "" : 'inputmode="decimal"'} data-anx="${p}" data-t="${t || "e"}" value="${esc(t === "t" ? getP(base, p) : String(getP(base, p)).replace(".", ","))}"></div>`).join("")}</div>${sec.suma ? `<p class="note" data-anx-suma="${sec.suma}"></p>` : ""}${sec.nota && sec.nota() ? `<p class="note">${esc(sec.nota())}</p>` : ""}</fieldset>`).join("");
    abrirSheet({
      titulo: editando ? "Corregir estas reglas" : "Nueva versión de las reglas",
      cuerpo: `<p class="note">${editando ? "Corriges esta versión en su sitio: el plan, la previsión y los avisos se recalculan con ella. Si las reglas han cambiado a partir de una fecha, mejor crea una versión nueva." : "Se guarda como una versión nueva. Las anteriores se conservan para el histórico y el plan."}</p>
        <div class="form-grid two"><div class="field"><label for="anx-vig">Vigente desde *</label><input id="anx-vig" class="input" type="date" data-anx-vig value="${esc(S.anx.vigenteDesde)}"></div><div class="field"><label for="anx-mot">Motivo *</label><input id="anx-mot" class="input" data-anx-mot value="${esc(S.anx.motivo)}" placeholder="Ej.: subida de sueldo" maxlength="80"></div></div>
        ${secs}
        <fieldset style="border:0;padding:0;margin:0" class="field"><legend class="h3" style="margin-bottom:4px">Pagas extra</legend><p class="note" style="margin:0 0 8px">Solo si no van prorrateadas en la nómina. Pon el mes del día 5 en que ya la tenéis en la cuenta: si llega con la nómina del 1 de diciembre, diciembre; si llega el 20 de diciembre, enero. Ese mes se espera nómina + paga y en la foto de saldos elegís cómo la repartisteis.</p><div data-anx-pagas></div></fieldset>
        <div class="callout" data-anx-prev></div>`,
      pie: `<span class="err" data-anx-err style="flex:1 1 180px"></span><button class="btn primary" data-act="anexo-guardar">${editando ? "Guardar cambios" : "Guardar versión"}</button>`,
      onClose: () => (S.anx = null),
    });
    pintarPagas();
    validarAnexo();
  }
  function pintarPagas() {
    const box = $("[data-anx-pagas]");
    if (!box || !S.anx) return;
    const pe = S.anx.vals.pagasExtra;
    const fam = S.anx.vals.familia;
    const N = { A: fam.nombreMiembroA, B: fam.nombreMiembroB };
    const persona = (m) => {
      const lista = m === "A" ? pe.miembroA : pe.miembroB;
      const filas = lista.map((x, i) => `<div class="org-row" style="grid-template-columns:minmax(0,1fr) minmax(0,120px) 36px"><select class="input" data-pg-mes="${m}:${i}" aria-label="Mes de la paga">${MESES_L.map((nm, j) => `<option value="${j + 1}" ${x.mes === j + 1 ? "selected" : ""}>${nm[0].toUpperCase() + nm.slice(1)}</option>`).join("")}</select><input class="input num-in" inputmode="decimal" data-pg-imp="${m}:${i}" value="${esc(fmtIn(x.importe))}" aria-label="Importe neto"><button type="button" class="x-btn" data-act="pg-del" data-m="${m}" data-i="${i}" aria-label="Quitar paga">${ico("close")}</button></div>`).join("");
      return `<div class="card" style="padding:8px 14px;background:var(--card-2)"><div class="ord-h" style="margin:4px 0"><b>${esc(N[m])}</b><span class="muted num">${lista.length ? `${eur(lista.reduce((a, x) => a + C.num(x.importe), 0))} al año` : "Sin pagas"}</span></div>${filas}<div class="btn-row" style="padding:8px 0 4px"><button type="button" class="btn small" data-act="pg-add" data-m="${m}">${ico("plus")}Añadir paga</button>${lista.length ? "" : `<button type="button" class="btn small" data-act="pg-preset" data-m="${m}">Junio y diciembre</button>`}</div></div>`;
    };
    box.innerHTML = `<div class="stack-l">${persona("A")}${persona("B")}
      <div class="form-grid two"><div class="field"><label for="pg-pct">Cada uno se queda para sí (%)</label><input id="pg-pct" class="input num-in" inputmode="decimal" data-pg-pct value="${esc(String(pe.personalPct).replace(".", ","))}"></div>
      <div class="field"><span class="lbl">El resto va a</span><div class="seg block" role="group"><button type="button" data-act="pg-reparto" data-v="fase" aria-pressed="${pe.reparto !== "porcentajes"}">Destino de la etapa</button><button type="button" data-act="pg-reparto" data-v="porcentajes" aria-pressed="${pe.reparto === "porcentajes"}">% de la etapa</button></div></div></div>
      <p class="note">${pe.reparto === "porcentajes" ? "Se reparte como la capacidad de ahorro de la etapa en curso." : "Como lo que sobra: Etapa 1 → emergencia, Etapa 2 → Objetivos, Etapa 3 → Inversión."}</p></div>`;
  }
  function validarAnexo(ajustado) {
    const X = S.anx;
    if (!X) return false;
    const errs = [];
    actualizarRepartos(ajustado);
    ["fase1", "fase2", "fase3"].forEach((f) => {
      const o = X.vals.porcentajesCapacidadAhorro[f];
      const ks = CLAVES_FASE[f];
      if (o[ks[ks.length - 1]] < 0) errs.push(`En la ${f.replace("fase", "etapa ")} los % pasan de 100.`);
    });
    if (!X.vigenteDesde) errs.push("Falta la fecha de vigencia.");
    if (!X.motivo.trim()) errs.push("Falta el motivo.");
    const P = X.vals;
    const prev = $("[data-anx-prev]");
    if (prev) {
      const dp = E.calcularDineroPersonal(P);
      const cfg = C.configPara(P, { fondoPersonalMiembroA: 0, fondoPersonalMiembroB: 0, fondoEmergencia: 0, fondoObjetivos: 0, fondoInversion: 0 }, 1);
      const r = E.calcularAportacionesMes(cfg, cfg.saldosActuales);
      const pagT = (P.pagasExtra ? [...P.pagasExtra.miembroA, ...P.pagasExtra.miembroB] : []).reduce((a, x) => a + C.num(x.importe), 0);
      prev.innerHTML = `Con estos datos: dinero personal ${eur(dp.A)} y ${eur(dp.B)}, emergencia objetivo ${eur(E.calcularObjetivoEmergencia(P))}, capacidad de ahorro ${eur(P.ingresos.miembroA + P.ingresos.miembroB - P.gastoFamiliar.total - dp.total)} al mes${pagT ? ` y ${eur(pagT)} al año en pagas extra` : ""}.${r.ajusteRedondeoInversion ? ` Ajuste de redondeo en inversión: ${eur(r.ajusteRedondeoInversion, { signo: true })}.` : ""}`;
    }
    const e = $("[data-anx-err]");
    if (e) e.textContent = errs[0] || "";
    return errs.length === 0;
  }
  function guardarAnexo() {
    if (!validarAnexo()) { toast("Revisa los campos marcados"); return; }
    const X = S.anx;
    const editId = X.editId;
    const params = C.deepMerge(C.PARAMS_VACIOS, X.vals);
    params.pagasExtra = C.normPagas(X.vals.pagasExtra);
    const nueva = { id: editId || C.genId("anx"), vigenteDesde: X.vigenteDesde, motivo: X.motivo.trim(), guardadoEn: C.nowISO(), params };
    cerrarSheet(true);
    cambiar((d) => {
      const i = editId ? d.anexo.findIndex((a) => a.id === editId) : -1;
      if (i >= 0) d.anexo[i] = Object.assign({}, d.anexo[i], nueva); else d.anexo.push(nueva);
      d.anexo.sort((a, b) => (a.vigenteDesde + a.guardadoEn).localeCompare(b.vigenteDesde + b.guardadoEn));
    }, editId ? "Versión corregida" : "Reglas nuevas guardadas");
  }

  function abrirDom(id, pre) {
    const ex = id ? S.datos.domiciliaciones.find((x) => x.id === id) : null;
    S.dom = ex ? { id: ex.id, nuevo: false, concepto: ex.concepto, importe: fmtIn(ex.importe), dia: String(ex.dia), cuenta: ex.cuenta, cadaMeses: ex.cadaMeses || 1, primerMes: ex.primerMes || 1, importeTipo: ex.importeTipo || "fijo", desde: ex.desde || "", hasta: ex.hasta || "", personal: !!ex.personal } : { id: C.genId("dom"), nuevo: true, concepto: "", importe: "", dia: "10", cuenta: "comun", cadaMeses: 1, primerMes: +C.hoyISO().slice(5, 7), importeTipo: "fijo" };
    if (!ex && pre) Object.assign(S.dom, pre);
    const P = S.A.params;
    const D = S.dom;
    abrirSheet({
      titulo: ex ? "Editar recibo" : "Nuevo recibo",
      cuerpo: `<div class="field"><label for="dom-c">Concepto</label><input id="dom-c" class="input" data-dom="concepto" value="${esc(D.concepto)}" placeholder="Ej.: luz" maxlength="60"></div>
        <div class="form-grid two"><div class="field"><label for="dom-i">Importe de cada recibo</label><input id="dom-i" class="input num-in" inputmode="decimal" data-dom="importe" value="${esc(D.importe)}" placeholder="0"></div><div class="field"><label for="dom-d">Día del mes</label><input id="dom-d" class="input num-in" inputmode="numeric" data-dom="dia" value="${esc(D.dia)}"></div></div>
        <div class="field"><span class="lbl">El importe es</span><div class="seg block" role="group"><button type="button" data-act="dom-tipo" data-v="fijo" aria-pressed="${D.importeTipo === "fijo"}">Fijo</button><button type="button" data-act="dom-tipo" data-v="aproximado" aria-pressed="${D.importeTipo === "aproximado"}">Aproximado (luz, gas…)</button></div></div>
        <div class="form-grid two"><div class="field"><label for="dom-cada">Cada cuánto</label><select id="dom-cada" class="input" data-dom="cadaMeses">${C.PERIODOS.map((n) => `<option value="${n}" ${D.cadaMeses === n ? "selected" : ""}>${PERIODO_TXT[n]}</option>`).join("")}</select></div><div class="field ${D.cadaMeses > 1 ? "" : "hidden"}" data-dom-wrap="mes"><label for="dom-pm">Un mes en que se cobra</label><select id="dom-pm" class="input" data-dom="primerMes">${MESES_L.map((m, i) => `<option value="${i + 1}" ${D.primerMes === i + 1 ? "selected" : ""}>${m[0].toUpperCase() + m.slice(1)}</option>`).join("")}</select></div></div>
        <p class="note" data-dom-meses></p>
        ${camposFechas("dom", D, "Ej.: un préstamo a 12 meses. Sin fechas, no caduca.")}
        <div class="field"><span class="lbl">Cuenta</span><div class="seg block" role="group">${C.OPERATIVOS.map((c) => `<button type="button" data-act="dom-cuenta" data-v="${c}" aria-pressed="${D.cuenta === c}">${esc(C.nombreOperativa(c, P))}</button>`).join("")}</div></div>
        <div class="field ${D.cuenta === "comun" ? "hidden" : ""}" data-dom-wrap="personal"><span class="lbl">¿De quién es este recibo?</span><div class="seg block" role="group"><button type="button" data-act="dom-personal" data-v="0" aria-pressed="${!D.personal}">De casa</button><button type="button" data-act="dom-personal" data-v="1" aria-pressed="${!!D.personal}">Solo de esta persona</button></div><p class="note">De casa (luz, comunidad…): esa persona pone menos en la Común. Solo suyo (su gimnasio): lo paga su dinero personal.</p></div>`,
      pie: `${D.nuevo ? "" : `<button class="btn danger" data-act="dom-borrar" data-2step="Borrar de verdad">Borrar</button>`}<span style="flex:1"></span><button class="btn primary" data-act="dom-guardar">Guardar</button>`,
      onClose: () => (S.dom = null),
    });
    notaDom();
  }
  /* Fecha de inicio y de fin opcionales (mes y año) */
  function camposFechas(pref, X, nota) {
    return `<div class="form-grid two"><div class="field"><label for="${pref}-desde">Desde (opcional)</label><input id="${pref}-desde" class="input" type="month" placeholder="aaaa-mm" data-${pref}="desde" value="${esc(X.desde || "")}"></div><div class="field"><label for="${pref}-hasta">Hasta (opcional)</label><input id="${pref}-hasta" class="input" type="month" placeholder="aaaa-mm" data-${pref}="hasta" value="${esc(X.hasta || "")}"></div></div><p class="note" data-${pref}-fechas>${esc(nota)}</p>`;
  }
  const ymValido = (v) => /^\d{4}-\d{2}$/.test(String(v || "").trim());
  function textoFechas(x) {
    const hoyYm = C.ymDe(S.A.hoy);
    if (x.hasta && x.hasta < hoyYm) return `terminó en ${C.mesCorto(x.hasta)}`;
    if (x.desde && x.desde > hoyYm) return `empieza en ${C.mesCorto(x.desde)}${x.hasta ? `, hasta ${C.mesCorto(x.hasta)}` : ""}`;
    if (x.hasta) return `hasta ${C.mesCorto(x.hasta)}`;
    return "";
  }
  function notaDom() {
    const D = S.dom, el = $("[data-dom-meses]");
    if (!D || !el) return;
    const cada = Number(D.cadaMeses) || 1;
    $("[data-dom-wrap=mes]").classList.toggle("hidden", cada === 1);
    const imp = C.num(D.importe);
    const meses = cada === 1 ? "todos los meses" : mesesDeCargo(cada, Number(D.primerMes) || 1).map((m) => MESES_L[m - 1]).join(", ");
    el.textContent = `Se cobra ${cada === 1 ? "" : "en "}${meses}${imp > 0 && cada > 1 ? `. Equivale a ${eur2(imp / cada)} al mes` : ""}${D.importeTipo === "aproximado" ? ". Al ser aproximado, se planifica con margen" : ""}.`;
  }

  /* ================= DATOS ================= */
  function vDatos() {
    const d = S.datos;
    const n = C.contar(d);
    const ult = LS.get(K.copia);
    const estado = S.modo === "ejemplo" ? "Modo ejemplo: los cambios van a una copia aparte." : S.sinCopiar ? `Hay cambios sin guardar en archivo${ult ? ` desde la última copia (${new Date(ult).toLocaleDateString("es-ES")})` : ""}.` : ult ? `Última copia: ${new Date(ult).toLocaleString("es-ES", { dateStyle: "medium", timeStyle: "short" })}.` : "Todavía no has guardado una copia desde esta app.";
    const titular = S.modo === "ejemplo" ? "Estás en el ejemplo" : S.sinCopiar ? "Guarda una copia" : "Tus datos están al día";
    const resumen = `<div class="kv"><span>Fotos de saldos</span><span>${n.estados}</span><span>Versiones de las reglas</span><span>${n.anexo}</span><span>Gastos extra</span><span>${n.imprevistos}</span><span>Recibos</span><span>${n.domiciliaciones}</span><span>Transferencias apuntadas</span><span>${n.ordenes}</span><span>Metas</span><span>${n.metas}</span><span>Ingresos extra</span><span>${n.ingresos}</span><span>Borrados</span><span>${n.borrados}</span></div>`;
    const copiar = `<section class="card">${cardHead("Guardar una copia", puedeDescargar() ? "Descarga el archivo .json con la fecha y la hora en el nombre, así cada copia dice de cuándo es. En el iPhone se abre el menú para guardarlo en Archivos. Si prefieres, cópialo y pégalo en un archivo." : "Esta vista no permite descargar. Copia el contenido y pégalo en un archivo .json (por ejemplo, en Archivos o en Notas).")}
      <div class="btn-row">${puedeDescargar() ? `<button class="btn primary" data-act="descargar">${ico("download")}Descargar .json</button>` : ""}<button class="btn ${puedeDescargar() ? "" : "primary"}" data-act="copiar">${ico("copy")}Copiar contenido</button></div>
      ${fold("Ver el contenido", `<textarea class="input" readonly data-json-ver aria-label="Contenido de la copia">${esc(JSON.stringify(C.serializar(d, S.ui.quien || undefined), null, 2))}</textarea><p class="note">Es el mismo formato de siempre: una versión antigua de la app también lo abre.</p>`)}</section>`;
    const imp = S.importar;
    let prev = "";
    if (imp && imp.error) prev = `<p class="err">${esc(imp.error)}</p>`;
    else if (imp && imp.datos) {
      const c = C.contar(imp.datos);
      const f = C.fusionar(S.datos, imp.datos).resumen;
      prev = `<div class="callout accent"><b>${esc(imp.nombre || "Contenido pegado")}</b><br>${c.estados} fotos de saldos · ${c.anexo} versiones · ${c.imprevistos} gastos extra · ${c.metas} metas · ${c.ingresos} ingresos extra · ${c.borrados} borrados${imp.notas.length ? `<br>${esc(imp.notas.join(" "))}` : ""}${imp.datos.extra && imp.datos.extra.ejemplo ? "<br>Este archivo es el ejemplo ficticio." : ""}<br>Juntarlos añadiría ${f.nuevos}, actualizaría ${f.actualizados} y quitaría ${f.borrados}.</div>
        <div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="fusionar">Juntarlos con los míos</button><button class="btn danger" data-act="sustituir" data-2step="Sí, sustituir todo">Sustituir mis datos</button><button class="btn ghost" data-act="importar-cancelar">Cancelar</button></div>`;
    }
    const cargar = `<section class="card">${cardHead("Cargar una copia", "Abre un archivo .json o pega su contenido. Puedes sustituir tus datos o juntarlos.")}
      <div class="stack-l"><label class="btn" style="justify-self:start">${ico("upload")}Abrir archivo<input type="file" accept=".json,application/json,text/plain" data-file class="hidden"></label>
      <div class="field"><label for="pegar">O pega el contenido</label><textarea id="pegar" class="input" data-pegar placeholder='{"formato":"sff-datos", …}'>${esc(S.pegado || "")}</textarea></div>
      <div class="btn-row"><button class="btn" data-act="revisar">Revisar lo pegado</button></div>${prev}</div></section>`;
    const otros = `${cardEjemplos()}<section class="card">${cardHead(S.modo === "ejemplo" ? "Salir del ejemplo" : "Empezar de cero", "")}
      <div class="rows">
        ${S.modo === "ejemplo"
          ? `<div class="row"><div><div class="row-t">Volver a mis datos</div><div class="row-s">Cada ejemplo queda guardado aparte</div></div><button class="btn small primary" data-act="ejemplo-off">Volver</button></div>
             <div class="row"><div><div class="row-t">Reiniciar «${esc(ejemploActual().nombre)}»</div><div class="row-s">Deshace lo que hayas tocado en este ejemplo</div></div><button class="btn small" data-act="ejemplo-reset" data-2step="Confirmar">Reiniciar</button></div>`
          : `${HAY_INICIAL ? "" : "<!--"}<div class="row"><div><div class="row-t">Volver al archivo inicial</div><div class="row-s">Edu-y-Maria.json tal como venía${GUARDADO_INICIAL ? ` (guardado el ${esc(new Date(GUARDADO_INICIAL).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" }))})` : ""}</div></div><button class="btn small danger" data-act="inicial" data-2step="Confirmar">Restaurar</button></div>${HAY_INICIAL ? "" : "-->"}
             <div class="row"><div><div class="row-t">Empezar vacío</div><div class="row-s">Borra todo de este navegador. Copia antes.</div></div><button class="btn small danger" data-act="vacio" data-2step="Borrar todo">Vaciar</button></div>`}
      </div></section>`;
    const aniosM = Array.from(new Set(d.estados.map((e) => +e.fecha.slice(0, 4)))).sort();
    const aM = S.ui.anioMed === "todos" ? "todos" : aniosM.includes(+S.ui.anioMed) ? +S.ui.anioMed : aniosM[aniosM.length - 1];
    const deAnio = d.estados.filter((e) => aM === "todos" || +e.fecha.slice(0, 4) === aM);
    const hist = deAnio.slice().reverse().map(filaMedicion).join("");
    const iM = aniosM.indexOf(aM);
    const navM = aniosM.length > 1 ? `<div class="per" style="margin-top:0">${aM === "todos" ? "" : `<div class="per-nav"><button type="button" class="icon-btn" data-act="anio-med" data-y="${aniosM[iM - 1] || ""}" ${iM > 0 ? "" : "disabled"} aria-label="Año anterior">${ico("left")}</button><span class="per-l num">${aM}</span><button type="button" class="icon-btn" data-act="anio-med" data-y="${aniosM[iM + 1] || ""}" ${iM < aniosM.length - 1 ? "" : "disabled"} aria-label="Año siguiente" style="transform:scaleX(-1)">${ico("left")}</button></div>`}<div class="seg seg-per" role="group" aria-label="Año o todas"><button type="button" data-act="anio-med" data-y="${aniosM[aniosM.length - 1]}" aria-pressed="${aM !== "todos"}">Por año</button><button type="button" data-act="anio-med" data-y="todos" aria-pressed="${aM === "todos"}">Todas</button></div></div>` : "";
    const pila = pilaDeshacer();
    const hora = (t) => new Date(t).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    const cambiosCard = `<section class="card" id="sec-cambios">${cardHead("Últimos cambios", pila.length ? "Guardados en este navegador. «Deshacer» deja los datos como estaban justo antes de ese cambio (y quita los posteriores)." : "Aquí aparecerán los últimos cambios para poder deshacerlos.")}${pila.length ? `<div class="rows">${pila.map((x, i) => ({ x, i })).reverse().map(({ x, i }, n) => `<div class="row"><div><div class="row-t">${esc(x.desc)}</div><div class="row-s">${hora(x.t)}</div></div><button type="button" class="btn small" data-act="deshacer-hasta" data-i="${i}" data-2step="${n ? "Deshacer hasta aquí" : "Confirmar"}" ${enViaje() ? "disabled" : ""}>Deshacer</button></div>`).join("")}</div>` : ""}</section>`;
    const histCard = `<section class="card">${cardHead("Historial de fotos de saldos", `${d.estados.length} en total${aM === "todos" ? "" : `, ${deAnio.length} en ${aM}`}. Toca una para ver el detalle, corregirla o borrarla.`)}${navM}${hist ? `<div class="rows">${hist}</div>` : `<div class="empty">Sin fotos de saldos.</div>`}</section>`;
    const notas = S.notasCarga.length && S.modo === "real" ? `<p class="note">${esc(S.notasCarga.join(" "))}</p>` : "";
    return head("Datos y copias", titular, estado) + `<div class="grid-2 lay-cols"><div class="stack-l"><section class="card">${cardHead("Lo que hay guardado", S.almacen ? "En este navegador." : "Solo en memoria: este navegador no guarda.")}${resumen}${notas}</section>${copiar}${cambiosCard}${otros}</div><div class="stack-l">${cargar}${histCard}</div></div>`;
  }
  /* Abrir un archivo desde la cabecera: si no pierde nada, se abre directamente */
  function abrirRapido(texto, nombre) {
    let r;
    try { r = C.normalizar(texto); } catch (e) { toast(`No es un archivo válido: ${e.message}`); return; }
    const nuevo = r.datos;
    const local = S.modo === "real" ? S.datos : leerSlot("real");
    const vacio = !local.estados.length && !local.anexo.length;
    const fus = C.fusionar(local, nuevo);
    const loQueFalta = Object.assign(C.clone(local), fus.datos);
    const pierde = !vacio && firmaDatos(loQueFalta) !== firmaDatos(nuevo);
    const aplicar = (datos, msg) => {
      cerrarSheet(true);
      S.viaje = null; S.datosGuard = null;
      if (S.modo !== "real") { S.modo = "real"; LS.set(K.modo, "real"); S.ultimoModo = "ejemplo"; } else S.ultimoModo = "real";
      recordarArchivo(nuevo, nombre);
      S.importar = null; S.ordDraft = null; S.reg = null; S.regRes = null;
      if (S.ultimoModo && S.ultimoModo !== "real") S.ultimoSerial = null;
      S.datos = datos;
      S.descCambio = msg;
      persistir(); recalcular(); pintarShell(); render(); window.scrollTo(0, 0);
      toast(msg, { t: "Deshacer", act: "deshacer" });
    };
    if (!pierde) { aplicar(nuevo, `Abierto ${nombre}`); return; }
    S.rapido = { nuevo, fus: loQueFalta, aplicar, nombre };
    const c = C.contar(nuevo);
    abrirSheet({
      titulo: `Abrir ${nombre}`,
      cuerpo: `<p class="callout warn"><b>En esta app hay datos que no están en el archivo.</b> Si lo abres tal cual, se perderán los cambios que no hayas descargado.</p>
        <p class="note">El archivo tiene ${c.estados} fotos de saldos, ${c.imprevistos} gastos extra, ${c.metas} metas y ${c.ingresos} ingresos extra.</p>`,
      pie: `<button class="btn" data-act="rapido-sustituir" data-2step="Sí, perder mis cambios">Abrir tal cual</button><span style="flex:1"></span><button class="btn primary" data-act="rapido-fusionar">Juntar con lo de la app</button>`,
      onClose: () => (S.rapido = null),
    });
  }
  function prepararImport(texto, nombre) {
    try {
      const r = C.normalizar(texto);
      S.importar = { datos: r.datos, notas: r.notas, nombre };
    } catch (e) { S.importar = { error: e.message, nombre }; }
    render();
  }
  async function copiar(forzar) {
    if (!forzar && S.modo === "real" && avFrenar(() => copiar(true))) return;
    const txt = JSON.stringify(C.serializar(datosCompletos(), S.ui.quien || undefined), null, 2);
    let ok = false;
    try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {
      const ta = $("[data-json-ver]");
      if (ta) { ta.closest("details").open = true; ta.focus(); ta.select(); try { ok = doc.execCommand("copy"); } catch (e2) { ok = false; } }
    }
    if (ok) {
      marcarCopiado();
      toast("Copiado. Pégalo en un archivo .json");
    } else toast("No se pudo copiar: selecciona el texto y cópialo a mano");
  }

  /* ================= DESCARGAS ================= */
  function iniciarDescargas() {
    const c = window.claude;
    if (!c || typeof c.use !== "function") return false;
    Promise.resolve(c.use("downloads")).then((ns) => {
      S.dl = ns || null;
      pintarShell();
      if (S.ruta === "datos" || S.regRes) render();
    }).catch(() => { S.dl = null; });
    return true;
  }
  const sinTildes = (x) => String(x).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  /** Nombre base del archivo (sin fecha): el último abierto o «Edu-y-Maria.json» */
  function nombreArchivo() {
    if (S.modo === "ejemplo") return `ejemplo-${ejemploActual().id}.json`;
    const guardado = LS.get(K.archivo);
    if (guardado) return nombreBase(guardado);
    const N = S.A.nombres;
    return `${sinTildes(N.A)}-y-${sinTildes(N.B)}`.replace(/[^A-Za-z0-9-]+/g, "-") + ".json";
  }
  /** Nombre con el que se descarga: el base más la fecha y la hora, para que cada copia diga de cuándo es */
  const nombreDescarga = () => nombreArchivo().replace(/\.json$/i, "") + "_" + marcaHora() + ".json";
  function marcarCopiado() {
    if (S.modo === "real") avAlGuardarCopia(); // antes de recordar el archivo: compara con el anterior
    if (S.modo === "real") { recordarArchivo(datosCompletos()); cerrarSheet(true); S.sinCopiar = false; LS.del(K.pend); LS.set(K.copia, C.nowISO()); }
    pintarShell();
    if (S.ruta === "datos") render();
  }
  const descargaDirecta = () => !window.claude;
  const puedeDescargar = () => !!S.dl || descargaDirecta();
  async function descargar(forzar) {
    if (!forzar && S.modo === "real" && avFrenar(() => descargar(true))) return;
    const txt = JSON.stringify(C.serializar(datosCompletos(), S.ui.quien || undefined), null, 2);
    if (!S.dl && descargaDirecta()) {
      try {
        const url = URL.createObjectURL(new Blob([txt], { type: "application/json" }));
        const a = doc.createElement("a");
        a.href = url; a.download = nombreDescarga(); doc.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        marcarCopiado();
        toast("Copia descargada");
      } catch (e) { toast("No se pudo descargar: usa Copiar contenido"); }
      return;
    }
    if (!S.dl) { ir("datos"); toast("Aquí no se puede descargar: usa Copiar contenido"); return; }
    try {
      await S.dl.save({ filename: nombreDescarga(), data: txt });
      marcarCopiado();
      toast("Copia descargada");
    } catch (e) {
      const code = e && e.code;
      if (code === "declined") toast("Descarga cancelada");
      else if (code === "rate_limited") toast("Ya hay una descarga abierta");
      else {
        if (["unavailable", "not_granted", "capability_disabled", "capability_removed"].includes(code)) { S.dl = null; pintarShell(); if (S.ruta === "datos") render(); }
        toast("No se pudo descargar: usa Copiar contenido");
      }
    }
  }

  /* ================= GRÁFICAS ================= */
  function escala(maxData, nt) {
    const raw = Math.max(1, maxData) / nt;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const f = raw / p;
    return ((f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p) * nt;
  }
  /** Etiquetas del eje X sin solapes: la primera y la última siempre, las demás si caben */
  function ejeX(n, xOf, labelOf) {
    const cw = 6.5, gap = 12;
    const caja = (i) => {
      const t = labelOf(i), w = t.length * cw, x = xOf(i);
      const a = n === 1 ? "middle" : i === 0 ? "start" : i === n - 1 ? "end" : "middle";
      const l = a === "start" ? x : a === "end" ? x - w : x - w / 2;
      return { i, t, x, a, l, r: l + w };
    };
    if (n === 1) return [caja(0)];
    const ultima = caja(n - 1);
    const paso = Math.max(1, Math.ceil((labelOf(0).length * cw + gap) / Math.max(1, (xOf(n - 1) - xOf(0)) / (n - 1))));
    const out = [];
    for (let i = 0; i < n - 1; i += paso) {
      const b = caja(i);
      const prev = out[out.length - 1];
      if (prev && b.l < prev.r + gap) continue;
      if (b.r + gap > ultima.l) continue;
      out.push(b);
    }
    out.push(ultima);
    return out;
  }
  function grafica(id, drawFn) {
    const fig = doc.getElementById(id);
    if (!fig) return;
    let svg = fig.querySelector("svg");
    if (!svg) { svg = doc.createElementNS(NS, "svg"); svg.setAttribute("aria-hidden", "true"); fig.prepend(svg); }
    let raf = 0;
    const draw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (fig.clientWidth > 20) { try { drawFn(fig, svg, fig.clientWidth, fig.clientHeight); } catch (e) { console.error(e); } } }); };
    const ro = new ResizeObserver(draw);
    ro.observe(fig);
    S.obs.push(ro);
    if (!fig._bound) {
      fig._bound = true;
      fig.tabIndex = 0;
      const pick = (ev) => {
        const g = fig._geo;
        if (!g) return null;
        const r = svg.getBoundingClientRect();
        const x = ev.clientX - r.left;
        let best = 0, bd = Infinity;
        for (let i = 0; i < g.n; i++) { const dd = Math.abs(g.xOf(i) - x); if (dd < bd) { bd = dd; best = i; } }
        return { i: best, y: ev.clientY - r.top };
      };
      const mostrar = (ev) => { const p = pick(ev); if (p) { fig._cur = p.i; fig._geo.show(p.i, p.y); } };
      svg.addEventListener("pointermove", mostrar);
      svg.addEventListener("pointerdown", mostrar);
      svg.addEventListener("click", (ev) => { const p = pick(ev); if (p && fig._geo && fig._geo.onPick) fig._geo.onPick(p.i); });
      svg.addEventListener("pointerleave", (ev) => { if (ev.pointerType === "mouse" && fig._geo) fig._geo.show(-1); });
      fig.addEventListener("keydown", (ev) => {
        const g = fig._geo;
        if (!g) return;
        if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
          const c = fig._cur == null || fig._cur < 0 ? (ev.key === "ArrowRight" ? -1 : g.n) : fig._cur;
          fig._cur = Math.max(0, Math.min(g.n - 1, c + (ev.key === "ArrowRight" ? 1 : -1)));
          g.show(fig._cur, fig.clientHeight * 0.3);
          ev.preventDefault();
        } else if (ev.key === "Escape") g.show(-1);
      });
      fig.addEventListener("blur", () => fig._geo && fig._geo.show(-1));
    }
  }
  function tip(fig) {
    let t = fig.querySelector(".tip");
    if (!t) { t = doc.createElement("div"); t.className = "tip"; t.setAttribute("role", "status"); fig.appendChild(t); }
    return t;
  }
  const mk = (tag, cls, txt) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  function llenarTip(t, cab, filas, total, notas) {
    t.textContent = "";
    t.appendChild(mk("div", "tip-h", cab));
    filas.forEach((f) => {
      const r = mk("div", "tip-r");
      const i = mk("i");
      i.style.setProperty("--c", f.c);
      if (f.dash) i.style.cssText += ";background:none;border-top:2px dashed " + f.c + ";height:0";
      r.append(i, mk("span", null, f.n), mk("b", null, f.v));
      t.appendChild(r);
    });
    if (total) { const tt = mk("div", "tip-t"); tt.append(mk("span", null, total[0]), mk("span", "num", total[1])); t.appendChild(tt); }
    (notas || []).forEach((n) => t.appendChild(mk("div", "tip-n", n)));
  }
  function ponerTip(fig, t, x, y) {
    const W = fig.clientWidth, H = fig.clientHeight;
    t.classList.add("on");
    const tw = t.offsetWidth, th = t.offsetHeight;
    let left = x + 14;
    if (left + tw > W) left = x - tw - 14;
    if (left < 0) left = Math.max(0, Math.min(W - tw, x - tw / 2));
    const top = Math.max(-6, Math.min((y == null ? H * 0.3 : y) - th / 2, H - th + 6));
    t.style.left = left + "px";
    t.style.top = top + "px";
  }

  function dibujarPatrimonio(fig, svg, W, H, pts) {
    const n = pts.length;
    const narrow = W < 520;
    const m = { l: narrow ? 36 : 48, r: 8, t: 18, b: 26 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const xOf = (i) => m.l + (n <= 1 ? iw / 2 : (i * iw) / (n - 1));
    const nt = narrow ? 3 : 4;
    const maxV = escala(Math.max(1, ...pts.map((p) => p.total)), nt);
    const yOf = (v) => m.t + ih - (v / maxV) * ih;
    const keys = C.GRUPOS;
    const cum = pts.map((p) => { let acc = 0; return keys.map((k) => { const a = acc; acc += Math.max(0, p.g[k]); return [a, acc]; }); });
    const firstProj = pts.findIndex((p) => p.proy);
    const hoyI = firstProj > 0 ? firstProj - 1 : firstProj === -1 ? n - 1 : 0;
    const xHoy = xOf(hoyI);
    const id = fig.id;
    let s = `<defs><clipPath id="${id}-h"><rect x="0" y="0" width="${xHoy + 0.5}" height="${H}"/></clipPath><clipPath id="${id}-p"><rect x="${xHoy}" y="0" width="${W}" height="${H}"/></clipPath></defs>`;
    for (let i = 0; i <= nt; i++) {
      const v = (maxV * i) / nt, y = yOf(v);
      s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" style="stroke:var(${i === 0 ? "--axis" : "--grid"})" stroke-width="1"/>`;
      s += `<text class="axis-t" x="${m.l - 7}" y="${y + 4}" text-anchor="end">${C.compacto(v)}</text>`;
    }
    if (n === 1) {
      const bw = 26, x = xOf(0) - bw / 2;
      keys.forEach((k, j) => { const [a, b] = cum[0][j]; if (b - a > 0) s += `<rect x="${x}" y="${yOf(b) + 1}" width="${bw}" height="${Math.max(0, yOf(a) - yOf(b) - 2)}" rx="3" style="fill:${GR[k].c}"/>`; });
    } else {
      const top = (j) => pts.map((_, i) => `${i ? "L" : "M"}${xOf(i).toFixed(1)},${yOf(cum[i][j][1]).toFixed(1)}`).join("");
      const area = (j) => top(j) + pts.map((_, i) => `L${xOf(n - 1 - i).toFixed(1)},${yOf(cum[n - 1 - i][j][0]).toFixed(1)}`).join("") + "Z";
      [["h", 0.9], ["p", 0.3]].forEach(([part, op]) => {
        s += `<g clip-path="url(#${id}-${part})">`;
        keys.forEach((k, j) => (s += `<path d="${area(j)}" style="fill:${GR[k].c};fill-opacity:${op}"/>`));
        keys.forEach((k, j) => (s += `<path d="${top(j)}" fill="none" style="stroke:${part === "h" ? "var(--card)" : GR[k].c}" stroke-width="${part === "h" ? 2 : 1.6}" stroke-linejoin="round"/>`));
        s += `</g>`;
      });
    }
    // hoy
    if (firstProj > 0) {
      s += `<line x1="${xHoy}" x2="${xHoy}" y1="${m.t - 4}" y2="${m.t + ih}" style="stroke:var(--ink-2)" stroke-width="1"/>`;
      const anchor = xHoy > W - 70 ? "end" : "start";
      s += `<text class="axis-t" x="${xHoy + (anchor === "start" ? 6 : -6)}" y="${m.t + 6}" text-anchor="${anchor}" style="fill:var(--ink-2)">Hoy</text>`;
    }
    // marcas de imprevistos
    pts.forEach((p, i) => {
      const sims = p.imprevistos.filter((x) => x.tipo === "simulado");
      if (p.proy && sims.length) {
        const x = xOf(i), y = yOf(p.total) - 7;
        s += `<path d="M${x - 6},${y - 9} L${x + 6},${y - 9} L${x},${y} Z" style="fill:var(--ink);stroke:var(--card)" stroke-width="2" stroke-linejoin="round"/>`;
      }
    });
    // eje x
    const etq = (i) => (narrow ? `${C.mesSolo(pts[i].mes)} ${pts[i].mes.slice(2, 4)}` : C.mesCorto(pts[i].mes));
    ejeX(n, xOf, etq).forEach((b) => (s += `<text class="axis-t" x="${b.x}" y="${H - 6}" text-anchor="${b.a}">${b.t}</text>`));
    s += `<g data-hov></g><rect x="${m.l - 6}" y="0" width="${iw + 12}" height="${H}" fill="transparent"/>`;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = s;
    const hov = svg.querySelector("[data-hov]");
    const t = tip(fig);
    fig._geo = {
      n, xOf,
      show(i, y) {
        if (i < 0) { hov.innerHTML = ""; t.classList.remove("on"); return; }
        const p = pts[i];
        const x = xOf(i);
        let h = `<line x1="${x}" x2="${x}" y1="${m.t}" y2="${m.t + ih}" style="stroke:var(--ink-2)" stroke-width="1"/>`;
        keys.forEach((k, j) => { if (p.g[k] > 0) h += `<circle cx="${x}" cy="${yOf(cum[i][j][1])}" r="4.5" style="fill:${GR[k].c};stroke:var(--card)" stroke-width="2"/>`; });
        hov.innerHTML = h;
        const notas = [];
        p.imprevistos.forEach((im) => notas.push(`${im.tipo === "simulado" ? "▲ Previsto" : "Ocurrido"}: ${im.descripcion} (${C.eur2(im.importe)})`));
        if (p.fase) notas.unshift(C.nombreFase(p.fase));
        llenarTip(t, `${C.mesLargo(p.mes)}${p.proy ? " · previsión" : " · medido"}`, keys.slice().reverse().map((k) => ({ n: GR[k].n, v: eur(p.g[k]), c: GR[k].c })), ["Total", eur(p.total)], notas);
        ponerTip(fig, t, x, y);
      },
    };
  }

  function dibujarPlan(fig, svg, W, H, pts) {
    const n = pts.length;
    const narrow = W < 520;
    const m = { l: narrow ? 36 : 48, r: 12, t: 14, b: 26 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const m0 = pts[0].mes;
    const span = Math.max(1, C.diffMonths(m0, pts[n - 1].mes));
    const xOfMes = (mes) => m.l + (C.diffMonths(m0, mes) / span) * iw;
    const xOf = (i) => xOfMes(pts[i].mes);
    const nt = narrow ? 3 : 4;
    const maxV = escala(Math.max(...pts.map((p) => Math.max(p.plan, p.real))), nt);
    const yOf = (v) => m.t + ih - (v / maxV) * ih;
    let s = "";
    for (let i = 0; i <= nt; i++) {
      const v = (maxV * i) / nt, y = yOf(v);
      s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" style="stroke:var(${i === 0 ? "--axis" : "--grid"})" stroke-width="1"/><text class="axis-t" x="${m.l - 7}" y="${y + 4}" text-anchor="end">${C.compacto(v)}</text>`;
    }
    const linea = (key) => pts.map((p, i) => `${i ? "L" : "M"}${xOf(i).toFixed(1)},${yOf(p[key]).toFixed(1)}`).join("");
    s += `<path d="${linea("plan")}" fill="none" style="stroke:var(--ink-3)" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round"/>`;
    s += `<path d="${linea("real")}" fill="none" style="stroke:var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    pts.forEach((p, i) => (s += `<circle cx="${xOf(i)}" cy="${yOf(p.real)}" r="4" style="fill:var(--accent);stroke:var(--card)" stroke-width="2"/>`));
    ejeX(n, xOf, (i) => `${C.mesSolo(pts[i].mes)} ${pts[i].mes.slice(2, 4)}`).forEach((b) => (s += `<text class="axis-t" x="${b.x}" y="${H - 6}" text-anchor="${b.a}">${b.t}</text>`));
    s += `<g data-hov></g><rect x="${m.l - 6}" y="0" width="${iw + 12}" height="${H}" fill="transparent"/>`;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = s;
    const hov = svg.querySelector("[data-hov]");
    const t = tip(fig);
    fig._geo = {
      n, xOf,
      show(i, y) {
        if (i < 0) { hov.innerHTML = ""; t.classList.remove("on"); return; }
        const p = pts[i], x = xOf(i);
        hov.innerHTML = `<line x1="${x}" x2="${x}" y1="${m.t}" y2="${m.t + ih}" style="stroke:var(--ink-2)" stroke-width="1"/><circle cx="${x}" cy="${yOf(p.plan)}" r="4" style="fill:var(--ink-3);stroke:var(--card)" stroke-width="2"/><circle cx="${x}" cy="${yOf(p.real)}" r="5" style="fill:var(--accent);stroke:var(--card)" stroke-width="2"/>`;
        const notas = p.imprevistosMes.map((im) => `Gasto extra: ${im.descripcion} (${C.eur2(im.importe)})`);
        llenarTip(t, `${C.mesLargo(p.mes)} · medido el ${C.fechaCorta(p.fecha)}`, [{ n: "Real sin la bolsa", v: eur(p.real), c: "var(--accent)" }, { n: "Plan", v: eur(p.plan), c: "var(--ink-3)", dash: true }], ["Diferencia", eur(p.dif, { signo: true })], notas.concat(Math.abs(p.mercado) >= 1 ? [`Aparte, la bolsa: ${eur(p.mercado, { signo: true })}`] : []));
        ponerTip(fig, t, x, y);
      },
    };
  }

  function barras(fig, svg, W, H, cats, keys, opt) {
    const n = cats.length;
    const narrow = W < 520;
    const m = { l: narrow ? 36 : 48, r: 6, t: 12, b: 26 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const slot = iw / Math.max(1, n);
    const bw = Math.max(4, Math.min(24, slot * 0.62));
    const xOf = (i) => m.l + slot * (i + 0.5);
    const totalDe = (c) => keys.reduce((a, k) => a + (c.vals[k] || 0) + ((c.sim && c.sim[k]) || 0), 0);
    const nt = narrow ? 3 : 4;
    const maxV = escala(Math.max(1, ...cats.map(totalDe)), nt);
    const yOf = (v) => m.t + ih - (v / maxV) * ih;
    const id = fig.id;
    const sel = opt.sel != null && opt.sel >= 0 ? `<rect x="${m.l + slot * opt.sel + 1}" y="${m.t}" width="${slot - 2}" height="${ih}" rx="6" style="fill:var(--accent-soft)"/>` : "";
    let s = `${sel}<defs>${keys.map((k) => `<pattern id="${id}-hp-${k}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" style="fill:${GR[k].c};fill-opacity:.18"/><rect width="2.2" height="6" style="fill:${GR[k].c}"/></pattern>`).join("")}</defs><g data-band></g>`;
    for (let i = 0; i <= nt; i++) {
      const v = (maxV * i) / nt, y = yOf(v);
      s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" style="stroke:var(${i === 0 ? "--axis" : "--grid"})" stroke-width="1"/><text class="axis-t" x="${m.l - 7}" y="${y + 4}" text-anchor="end">${C.compacto(v)}</text>`;
    }
    cats.forEach((c, i) => {
      const segs = [];
      keys.forEach((k) => { if (c.vals[k] > 0) segs.push({ k, v: c.vals[k], sim: false }); });
      keys.forEach((k) => { if (c.sim && c.sim[k] > 0) segs.push({ k, v: c.sim[k], sim: true }); });
      let acc = 0;
      const x = xOf(i) - bw / 2;
      segs.forEach((g, j) => {
        const y0 = yOf(acc), y1 = yOf(acc + g.v);
        acc += g.v;
        const isTop = j === segs.length - 1;
        const h = Math.max(1, y0 - y1 - (j > 0 ? 2 : 0));
        const yTop = y0 - (j > 0 ? 2 : 0) - h;
        const fill = g.sim ? `url(#${id}-hp-${g.k})` : GR[g.k].c;
        if (isTop && h > 4) {
          const r = 4;
          s += `<path d="M${x},${yTop + h} V${yTop + r} Q${x},${yTop} ${x + r},${yTop} H${x + bw - r} Q${x + bw},${yTop} ${x + bw},${yTop + r} V${yTop + h} Z" style="fill:${fill}"/>`;
        } else s += `<rect x="${x}" y="${yTop}" width="${bw}" height="${h}" style="fill:${fill}"/>`;
      });
    });
    if (opt.todos) cats.forEach((c, i) => (s += `<text class="axis-t" x="${xOf(i)}" y="${H - 6}" text-anchor="middle">${esc(opt.label(c, i, narrow))}</text>`));
    else {
      const cw = 6.5, lw = opt.label(cats[0], 0, narrow).length * cw + 12;
      const paso = Math.max(1, Math.ceil(lw / slot));
      cats.forEach((c, i) => { if (i % paso === 0) s += `<text class="axis-t" x="${xOf(i)}" y="${H - 6}" text-anchor="middle">${esc(opt.label(c, i, narrow))}</text>`; });
    }
    s += `<rect x="${m.l}" y="0" width="${iw}" height="${H}" fill="transparent"/>`;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = s;
    const band = svg.querySelector("[data-band]");
    const t = tip(fig);
    fig._geo = {
      n, xOf, onPick: opt.onPick,
      show(i, y) {
        if (i < 0) { band.innerHTML = ""; t.classList.remove("on"); return; }
        band.innerHTML = `<rect x="${xOf(i) - slot / 2 + 1}" y="${m.t}" width="${slot - 2}" height="${ih}" rx="6" style="fill:var(--card-2)"/>`;
        const info = opt.tip(cats[i]);
        llenarTip(t, info.cab, info.filas, info.total, info.notas);
        ponerTip(fig, t, xOf(i), y);
      },
    };
  }
  /* ¿Os llega el dinero de Santander? Por mes y cuenta: lo disponible (fondo) y lo gastado (verde si cabe, rojo si se pasa) */
  function dibujarGastoCuentas(fig, svg, W, H, serie) {
    const P = S.A.params;
    const ks = C.OPERATIVOS;
    const n = serie.length;
    const narrow = W < 520;
    const m = { l: narrow ? 38 : 48, r: 6, t: 12, b: narrow ? 40 : 42 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const slot = iw / Math.max(1, n);
    const sub = Math.min(56, (slot * 0.9) / 3);
    const bw = Math.max(6, sub - 4);
    const xOf = (i) => m.l + slot * (i + 0.5);
    const xSub = (i, j) => xOf(i) + (j - 1) * sub;
    const nt = narrow ? 3 : 4;
    const maxV = escala(Math.max(1, ...serie.map((x) => Math.max(...ks.map((k) => Math.max(x.disponible[k], x.gastado[k]))))), nt);
    const yOf = (v) => m.t + ih - (Math.max(0, v) / maxV) * ih;
    const barra = (x, w, v, fill, extra) => { const y = yOf(v), h = Math.max(0, m.t + ih - y); if (h <= 0) return ""; const r = Math.min(4, h, w / 2); return `<path d="M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z" style="${fill}" ${extra || ""}/>`; };
    let s = `<g data-band></g>`;
    for (let i = 0; i <= nt; i++) { const v = (maxV * i) / nt, y = yOf(v); s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" style="stroke:var(${i === 0 ? "--axis" : "--grid"})" stroke-width="1"/><text class="axis-t" x="${m.l - 7}" y="${y + 4}" text-anchor="end">${C.compacto(v)}</text>`; }
    const ini = { comun: "C", personalA: (P.familia.nombreMiembroA || "A")[0], personalB: (P.familia.nombreMiembroB || "B")[0] };
    serie.forEach((x, i) => {
      ks.forEach((k, j) => {
        const cx = xSub(i, j);
        s += barra(cx - bw / 2, bw, x.disponible[k], "fill:var(--disp-fill);stroke:var(--disp-line);stroke-width:1.5");
        const g = x.gastado[k];
        const pasa = g > x.disponible[k] + 0.5;
        const wi = Math.max(4, Math.round(bw * 0.5));
        s += barra(cx - wi / 2, wi, g, `fill:var(${pasa ? "--bad" : "--good"})`);
        if (!narrow || sub >= 14) s += `<text class="axis-t" x="${cx}" y="${m.t + ih + 13}" text-anchor="middle" style="font-size:10px">${esc(ini[k])}</text>`;
      });
      s += `<text class="axis-t" x="${xOf(i)}" y="${H - 8}" text-anchor="middle">${esc(C.mesCorto(C.mesBaseDeFecha(x.desde)).split(" ")[0])}</text>`;
    });
    s += `<rect x="${m.l}" y="0" width="${iw}" height="${H}" fill="transparent"/>`;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = s;
    const band = svg.querySelector("[data-band]");
    const t = tip(fig);
    fig._geo = {
      n, xOf,
      show(i, y) {
        if (i < 0) { band.innerHTML = ""; t.classList.remove("on"); return; }
        band.innerHTML = `<rect x="${xOf(i) - slot / 2 + 1}" y="${m.t}" width="${slot - 2}" height="${ih}" rx="6" style="fill:var(--card-2)"/>`;
        const x = serie[i];
        const filas = ks.map((k) => { const dif = C.r2(x.disponible[k] - x.gastado[k]); return { n: `${C.nombreOperativa(k, P)}: ${eur(x.gastado[k])} de ${eur(x.disponible[k])}`, v: dif >= 0 ? `sobran ${eur(dif)}` : `faltan ${eur(-dif)}`, c: `var(${dif >= 0 ? "--good" : "--bad"})` }; });
        llenarTip(t, `${C.mesLargo(C.mesBaseDeFecha(x.desde))}${x.meses > 1 ? ` (media de ${x.meses} meses)` : ""}`, filas, ["En total", eur(x.total, { signo: true })], ["Gastado = lo disponible − lo que sobró en la cuenta."]);
        ponerTip(fig, t, xOf(i), y);
      },
    };
  }
  function cardGastoCuentas() {
    const A = S.A;
    const todosG = (A.sobrantes || []).filter((x) => x.disponible);
    const vG = ventanaMeses("g-gasto", todosG.map((x) => C.mesBaseDeFecha(x.desde)), { defecto: "6m", barras: true });
    const serie = todosG.filter((x) => vG.en(C.mesBaseDeFecha(x.desde)));
    if (!serie.length) return `<section class="card">${cardHead(`¿Os llega el dinero de ${BN.d}?`, "Por mes y cuenta: lo que había para gastar y lo que gastasteis")}<div class="empty">Con dos fotos de saldos en meses seguidos verás aquí, cuenta a cuenta, si gastáis más o menos de lo disponible.</div></section>`;
    const ult = serie[serie.length - 1];
    const pasan = C.OPERATIVOS.filter((k) => ult.gastado[k] > ult.disponible[k] + 0.5);
    const P = A.params;
    const tit = pasan.length ? `En ${C.mesLargo(C.mesBaseDeFecha(ult.desde)).split(" de ")[0]} gastasteis de más en ${pasan.map((k) => (k === "comun" ? "la Común" : `la cuenta de ${C.nombreOperativa(k, P).replace(`${BN.d} `, "")}`)).join(" y ")}` : `En ${C.mesLargo(C.mesBaseDeFecha(ult.desde)).split(" de ")[0]} os llegó en las tres cuentas`;
    S.mounts.push(() => grafica("g-gasto", (fig, svg, W, H) => dibujarGastoCuentas(fig, svg, W, H, serie)));
    const ini = `C = Común · ${esc((P.familia.nombreMiembroA || "A")[0])} = ${esc(P.familia.nombreMiembroA)} · ${esc((P.familia.nombreMiembroB || "B")[0])} = ${esc(P.familia.nombreMiembroB)}`;
    const tabla = `<div class="scroll"><table class="tbl"><thead><tr><th>Mes</th>${C.OPERATIVOS.map((k) => `<th class="n">${esc(C.nombreOperativa(k, P).replace(`${BN.d} `, ""))}</th>`).join("")}</tr></thead><tbody>${serie.slice().reverse().map((x) => `<tr><td>${C.mesCorto(C.mesBaseDeFecha(x.desde))}</td>${C.OPERATIVOS.map((k) => `<td class="n ${x.gastado[k] > x.disponible[k] + 0.5 ? "delta-neg" : ""}">${eur(x.gastado[k])} / ${eur(x.disponible[k])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    return `<section class="card">${cardHead(esc(tit), "Por mes y cuenta: lo disponible (gris) y lo gastado. Verde si cabe, rojo si se pasa.")}${controlPeriodo(vG)}<div class="fig" id="g-gasto" aria-label="Gasto frente a lo disponible por mes y cuenta de ${BN.d}"></div>${legend([{ n: "Disponible", c: "var(--disp-swatch)" }, { n: "Gastado, cabe", c: "var(--good)" }, { n: "Gastado, se pasa", c: "var(--bad)" }])}<p class="note">${ini}. Sin ingresos extra, pagas ni gastos extra.</p>${fold("Ver los datos", tabla)}</section>`;
  }
  function dibujarBanda(fig, svg, W, H, b, o) {
    o = o || {};
    const col = o.color || "var(--f-inversion)";
    const pts = [{ mes: b.mes0, plan: b.inicio, malo: b.inicio, medio: b.inicio, bueno: b.inicio }].concat(b.meses);
    const n = pts.length;
    const narrow = W < 520;
    const m = { l: narrow ? 40 : 52, r: 8, t: 12, b: 26 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const xOf = (i) => m.l + (n === 1 ? iw / 2 : (iw * i) / (n - 1));
    const nt = 4;
    const maxV = escala(Math.max(1, ...pts.map((p) => p.bueno)), nt);
    const yOf = (v) => m.t + ih - (Math.max(0, v) / maxV) * ih;
    let s = "";
    for (let i = 0; i <= nt; i++) { const v = (maxV * i) / nt, y = yOf(v); s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" style="stroke:var(${i === 0 ? "--axis" : "--grid"})" stroke-width="1"/><text class="axis-t" x="${m.l - 7}" y="${y + 4}" text-anchor="end">${C.compacto(v)}</text>`; }
    const arriba = pts.map((p, i) => `${i ? "L" : "M"}${xOf(i).toFixed(1)},${yOf(p.bueno).toFixed(1)}`).join("");
    const abajo = pts.slice().reverse().map((p, j) => `L${xOf(n - 1 - j).toFixed(1)},${yOf(p.malo).toFixed(1)}`).join("");
    s += `<path d="${arriba}${abajo}Z" style="fill:${col};fill-opacity:.18"/>`;
    const linea = (k, st) => `<path d="${pts.map((p, i) => `${i ? "L" : "M"}${xOf(i).toFixed(1)},${yOf(p[k]).toFixed(1)}`).join("")}" style="fill:none;${st}" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += linea("malo", `stroke:${col};stroke-opacity:.55;stroke-width:1`);
    s += linea("bueno", `stroke:${col};stroke-opacity:.55;stroke-width:1`);
    s += linea("plan", "stroke:var(--ink-3);stroke-width:2;stroke-dasharray:5 4");
    s += linea("medio", `stroke:${col};stroke-width:2.5`);
    ejeX(n, xOf, (i) => C.mesCorto(pts[i].mes)).forEach((b2) => (s += `<text class="axis-t" x="${b2.x}" y="${H - 6}" text-anchor="${b2.a}">${esc(b2.t)}</text>`));
    s += `<g data-hov></g><rect x="${m.l}" y="0" width="${iw}" height="${H}" fill="transparent"/>`;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = s;
    const hov = svg.querySelector("[data-hov]");
    const t = tip(fig);
    fig._geo = {
      n, xOf,
      show(i, y) {
        if (i < 0) { hov.innerHTML = ""; t.classList.remove("on"); return; }
        const p = pts[i], x = xOf(i);
        hov.innerHTML = `<line x1="${x}" x2="${x}" y1="${m.t}" y2="${m.t + ih}" style="stroke:var(--ink-2)" stroke-width="1"/><circle cx="${x}" cy="${yOf(p.medio)}" r="4" style="fill:${col};stroke:var(--card)" stroke-width="2"/>`;
        llenarTip(t, C.mesLargo(p.mes), [{ n: "Caso bueno", v: eur(p.bueno), c: col }, { n: "Caso medio", v: eur(p.medio), c: col }, { n: "Caso malo", v: eur(p.malo), c: col }, { n: o.aportado || "Lo aportado (plan, sin bolsa)", v: eur(p.plan), c: "var(--ink-3)", dash: true }], null, i ? [`Malo y bueno: 1 de cada 10 caminos sale peor o mejor.`] : [o.hoy || "Hoy: valor de la última foto de saldos."]);
        ponerTip(fig, t, x, y);
      },
    };
  }
  function cardBanda() {
    const A = S.A;
    const b = C.bandaInversion(S.datos, A);
    if (!b) return "";
    const fin = b.meses[b.meses.length - 1];
    const e = b.escenario;
    S.mounts.push(() => grafica("g-banda", (fig, svg, W, H) => dibujarBanda(fig, svg, W, H, b)));
    const tit = `En ${C.mesLargo(fin.mes)}, Inversión podría valer entre ${eur(fin.malo)} y ${eur(fin.bueno)}`;
    const sub = `Caso medio ${eur(fin.medio)}; lo aportado según el plan, ${eur(fin.plan)}. Supone ${String(e.rentabilidad).replace(".", ",")} % al año de media y ${String(e.volatilidad).replace(".", ",")} % de subidas y bajadas (${esc(e.nombre.split(" (")[0].toLowerCase())}).`;
    return `<section class="card" id="sec-banda">${cardHead(esc(tit), sub)}<div class="fig" id="g-banda" aria-label="Entre qué valores podría estar de Inversión mes a mes"></div>${legend([{ n: "Caso medio", c: "var(--f-inversion)", cls: "line" }, { n: "Entre malo y bueno", c: "color-mix(in srgb, var(--f-inversion) 30%, transparent)" }, { n: "Lo aportado (plan)", c: "var(--ink-3)", cls: "dash" }])}
      <p class="note">Va aparte: el plan y «frente al plan» siguen sin contar la bolsa. Se recalcula en cada foto de saldos desde lo que vale la cuenta. No es una previsión: es un rango orientativo con ${e.porDefecto ? "los supuestos por defecto" : "tus supuestos"}, que puedes cambiar en Ajustes, en «Avanzado».</p></section>`;
  }
  function dibujarAportaciones(fig, svg, W, H, serie) {
    const cats = serie.map((p) => ({ mes: p.mes, fase: p.fase, vals: p.g, pagas: p.pagas }));
    barras(fig, svg, W, H, cats, C.GRUPOS, {
      label: (c) => `${C.mesSolo(c.mes)} ${c.mes.slice(2, 4)}`,
      tip: (c) => ({ cab: `${C.mesLargo(c.mes)} · ${C.nombreFase(c.fase)}`, filas: C.GRUPOS.slice().reverse().map((k) => ({ n: GR[k].n, v: eur(c.vals[k]), c: GR[k].c })), total: ["Total", eur(C.GRUPOS.reduce((a, k) => a + c.vals[k], 0))], notas: c.pagas && c.pagas.length ? [`Incluye paga extra: ${eur(c.pagas.reduce((a, x) => a + x.resto, 0))}`] : [] }),
    });
  }
  function dibujarRecibos(fig, svg, W, H, serie, sel) {
    const P = S.A.params;
    barras(fig, svg, W, H, serie.map((m) => ({ mes: m.mes, vals: m.vals, items: m.items })), ["comun", "personales"], {
      todos: true, sel,
      onPick: (i) => { S.ui.mesRecibos = serie[i].mes; const y = window.scrollY; render(); window.scrollTo(0, y); },
      label: (c, i, nar) => (nar ? C.mesSolo(c.mes).slice(0, 1).toUpperCase() : C.mesSolo(c.mes)),
      tip: (c) => ({ cab: C.mesLargo(c.mes), filas: c.items.map((x) => ({ n: `${x.concepto} · ${C.nombreOperativa(x.cuenta, P)}`, v: impDom(x), c: x.cuenta === "comun" ? GR.comun.c : GR.personales.c })), total: ["Total", eur2(c.items.reduce((a, x) => a + x.importe, 0))], notas: c.items.some((x) => x.importeTipo === "aproximado") ? ["≈ importe aproximado"] : [] }),
    });
  }
  function dibujarImprevistos(fig, svg, W, H, serie, sel, onPick) {
    const keys = ["personales", "emergencia", "objetivos", "inversion", "comun"];
    const P = S.A.params;
    const cats = serie.map((s) => ({ mes: s.mes, vals: s.real, sim: s.sim, items: s.items }));
    barras(fig, svg, W, H, cats, keys, {
      todos: true, sel, onPick,
      label: (c, i, nar) => (nar ? C.mesSolo(c.mes).slice(0, 1).toUpperCase() : C.mesSolo(c.mes)),
      tip: (c) => {
        const filas = [];
        c.items.forEach((im) => im.origen.forEach((o) => filas.push({ n: `${C.nombreCuenta(o.cuenta, P)}${im.tipo === "simulado" ? " (previsto)" : ""}`, v: C.eur2(o.importe), c: COLOR_CUENTA[o.cuenta] })));
        const tot = c.items.reduce((a, im) => a + im.importe, 0);
        return { cab: C.mesLargo(c.mes), filas: filas.length ? filas : [{ n: "Sin gastos extra", v: "", c: "var(--line-2)" }], total: filas.length ? ["Total", C.eur2(tot)] : null, notas: c.items.map((im) => `${im.tipo === "simulado" ? "Previsto" : "Ocurrido"}: ${im.descripcion}`) };
      },
    });
  }

  /* ---------- tooltip HTML (metas) ---------- */
  let htipEl = null;
  function ocultarHtip() { if (htipEl) htipEl.classList.remove("on"); }
  function mostrarHtip(el) {
    if (!htipEl) { htipEl = mk("div", "tip htip"); htipEl.setAttribute("role", "status"); doc.body.appendChild(htipEl); }
    const partes = el.getAttribute("data-tip").split("|");
    htipEl.textContent = "";
    htipEl.appendChild(mk("div", "tip-h", partes[0]));
    partes.slice(1).forEach((p, i) => htipEl.appendChild(mk("div", i === 0 ? "tip-t" : "tip-n", p)));
    htipEl.classList.add("on");
    const r = el.getBoundingClientRect();
    const tw = htipEl.offsetWidth, th = htipEl.offsetHeight;
    let left = Math.min(window.innerWidth - tw - 8, Math.max(8, r.left + r.width / 2 - tw / 2));
    let top = r.top - th - 8;
    if (top < 8) top = r.bottom + 8;
    htipEl.style.left = left + "px";
    htipEl.style.top = top + "px";
  }

  /* ================= HOJAS ================= */
  let sheetState = null;
  function abrirSheet(o) {
    cerrarSheet(true);
    const rootEl = $("#sheet-root");
    // en los formularios, siempre un botón para salir sin guardar
    if (o.pie && !/Cancelar/.test(o.pie) && /<button class="btn primary" data-act="[\w-]*guardar"/.test(o.pie)) o.pie = o.pie.replace('<button class="btn primary"', '<button class="btn" data-act="cerrar-sheet">Cancelar</button><button class="btn primary"');
    rootEl.innerHTML = `<div class="scrim" data-act="cerrar-sheet"></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-t"><div class="sheet-grab"></div><div class="sheet-h"><h2 class="h2" id="sheet-t">${esc(o.titulo)}</h2><button class="icon-btn" data-act="cerrar-sheet" aria-label="Cerrar">${ico("close")}</button></div><div class="sheet-b">${o.cuerpo}</div>${o.pie ? `<div class="sheet-f">${o.pie}</div>` : ""}</div>`;
    sheetState = { onClose: o.onClose, prevFocus: doc.activeElement };
    doc.body.style.overflow = "hidden";
    doc.body.classList.add("con-hoja");
    requestAnimationFrame(() => { $$(".scrim, .sheet", rootEl).forEach((e) => e.classList.add("on")); const f = $(".sheet .icon-btn", rootEl); if (f) f.focus({ preventScroll: true }); });
    arrastrarParaCerrar($(".sheet", rootEl));
  }
  /* Deslizar la cabecera (o el cuerpo, si está arriba del todo) hacia abajo cierra la hoja */
  function arrastrarParaCerrar(sh) {
    if (!sh || window.matchMedia("(min-width: 620px)").matches) return;
    let y0 = null, dy = 0, desdeCuerpo = false;
    const ini = (ev) => {
      const t = ev.touches[0];
      const enCabecera = ev.target.closest(".sheet-h, .sheet-grab");
      const cuerpo = ev.target.closest(".sheet-b");
      if (!enCabecera && !(cuerpo && cuerpo.scrollTop <= 0)) return;
      if (ev.target.closest("input, select, textarea, button") && !enCabecera) return;
      desdeCuerpo = !enCabecera;
      y0 = t.clientY; dy = 0;
    };
    const mov = (ev) => {
      if (y0 == null) return;
      dy = ev.touches[0].clientY - y0;
      if (desdeCuerpo && dy < 8) { if (dy < 0) y0 = null; return; }
      if (dy > 0) { sh.classList.add("arrastrando"); sh.style.transform = `translateY(${dy}px)`; if (ev.cancelable) ev.preventDefault(); }
    };
    const fin = () => {
      if (y0 == null) return;
      y0 = null;
      sh.classList.remove("arrastrando");
      sh.style.transform = "";
      if (dy > 90) cerrarSheet();
    };
    sh.addEventListener("touchstart", ini, { passive: true });
    sh.addEventListener("touchmove", mov, { passive: false });
    sh.addEventListener("touchend", fin);
    sh.addEventListener("touchcancel", fin);
  }
  function cerrarSheet(inmediato) {
    if (!sheetState) return;
    const st = sheetState;
    sheetState = null;
    if (st.onClose) st.onClose();
    doc.body.style.overflow = "";
    doc.body.classList.remove("con-hoja");
    const rootEl = $("#sheet-root");
    if (inmediato) rootEl.innerHTML = "";
    else { $$(".scrim, .sheet", rootEl).forEach((e) => e.classList.remove("on")); setTimeout(() => { if (!sheetState) rootEl.innerHTML = ""; }, 260); }
    if (st.prevFocus && st.prevFocus.focus && doc.contains(st.prevFocus)) { try { st.prevFocus.focus({ preventScroll: true }); } catch (e) { /* sin foco */ } }
  }
  function abrirMas() {
    const item = (r, ic, t, s) => opcion(ic, `data-act="ir" data-r="${r}"`, t, S.ruta === r ? "Estás aquí" : s);
    abrirSheet({ titulo: "Más", cuerpo: `<div class="more-list">${item("metas", "metas", "Metas", "Vacaciones, coche, casa… y la cuenta de Objetivos")}${item("ninos", "ninos", "Niños", "Sus cuentas de inversión, aparte de la familia")}${item("patrimonio", "patrimonio", "Patrimonio", "Lo que tenéis, la previsión y la bolsa")}${item("ahorro", "ahorro", "Ahorro", "Lo que entra, lo que ahorráis y el plan")}${item("configuracion", "configuracion", "Configuración", "Reglas, recibos y transferencias")}${item("datos", "datos", "Datos y copias", "Copiar, cargar, ejemplo e historial")}</div>` });
  }

  /* ================= TOAST ================= */
  let toastT = 0;
  function toast(msg, accion, ms) {
    const t = $("#toast");
    t.textContent = msg;
    t.setAttribute("data-act", "toast-cerrar");
    t.classList.toggle("corto", !!ms);
    (Array.isArray(accion) ? accion : accion ? [accion] : []).forEach((a) => { const b = mk("button", "toast-btn", a.t); b.type = "button"; b.setAttribute("data-act", a.act); t.appendChild(b); });
    t.classList.toggle("con-accion", !!accion);
    t.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("on", "con-accion"), ms || (accion ? 8000 : 2600));
  }

  /* ================= ACCIONES ================= */
  function armar(el) {
    if (el.classList.contains("armed")) return true;
    const orig = el.innerHTML;
    el.classList.add("armed");
    el.textContent = el.getAttribute("data-2step") || "¿Seguro?";
    setTimeout(() => { if (doc.contains(el) && el.classList.contains("armed")) { el.classList.remove("armed"); el.innerHTML = orig; } }, 4000);
    return false;
  }
  const ACT = {
    ir: (el, ev) => { ev.preventDefault(); ir(el.getAttribute("data-r")); },
    mas: () => abrirMas(),
    "cerrar-sheet": () => cerrarSheet(),
    // registrar
    "reg-esp": (el) => { const k = el.getAttribute("data-k"); const v = Number(el.getAttribute("data-v")); S.reg.v[k] = fmtIn(v); const i = $(`[data-reg="${k}"]`); if (i) { i.value = S.reg.v[k]; i.classList.remove("bad", "warn-in"); } actualizarDif(k); },
    "reg-rellenar": () => { $$("[data-act=reg-esp]").forEach((b) => { const k = b.getAttribute("data-k"); if (S.reg.v[k] == null || String(S.reg.v[k]).trim() === "") ACT["reg-esp"](b); }); },
    "reg-cerrar-res": () => { S.regRes = null; render(); },
    "reg-ok": (el) => { const k = el.getAttribute("data-k"); S.reg.ok = S.reg.ok || {}; S.reg.ok[k] = String(S.reg.v[k]); pintarAviso(k); const i = $(`[data-reg="${k}"]`); if (i) i.classList.remove("warn-in"); },
    "reg-forzar": () => guardarMedicion(true),
    "reg-ingreso": (el) => {
      const k = el.getAttribute("data-k");
      const v = fmtIn(Number(el.getAttribute("data-v")));
      const fecha = S.reg ? S.reg.fecha : S.A.hoy;
      // si ya está en un fondo, el ingreso entra en la Común y se da por movido a ese fondo
      if (k.startsWith("fondo")) abrirIngreso(null, { fecha, importe: v, cuenta: "comun", movido: true, desdeRegistro: true, reparto: [{ destino: k, importe: v }] });
      else abrirIngreso(null, { fecha, importe: v, cuenta: k, desdeRegistro: true, reparto: [{ destino: k, importe: v }] });
    },
    "reg-gasto": (el) => { const v = Number(el.getAttribute("data-v")); const cta = CUENTA_GASTO[el.getAttribute("data-k")]; abrirImprevisto(null, { importe: fmtIn(v), fecha: S.reg ? S.reg.fecha : S.A.hoy, tipoGasto: cta === "comun" ? "familiarPequeno" : "familiarSerio", origen: [{ cuenta: cta, importe: fmtIn(v) }] }); },
    deshacer: () => deshacer(),
    "cierre-paso": (el) => irPasoCierre(Number(el.getAttribute("data-i"))),
    "cierre-check": (el) => { const pr = progresoCierre(mesCierre()); const r = el.getAttribute("data-ref"); if (pr.hechos[r]) delete pr.hechos[r]; else pr.hechos[r] = true; guardarProgreso(pr); render(); },
    "cierre-mover": (el) => { const r = el.getAttribute("data-ref"); const x = (S.A.porMover || []).find((p) => p.ref === r); const pr = progresoCierre(mesCierre()); pr.movidos[r] = { t: el.getAttribute("data-t"), s: el.getAttribute("data-s"), v: Number(el.getAttribute("data-v")), estadoId: x && x.desdeMedicion ? x.estadoId : null }; guardarProgreso(pr); marcarMovido(r); },
    "cierre-desmover": (el) => {
      const r = el.getAttribute("data-ref");
      const pr = progresoCierre(mesCierre());
      const x = pr.movidos[r] || {};
      delete pr.movidos[r];
      guardarProgreso(pr);
      cambiar((d) => {
        if (x.estadoId) { const e = d.estados.find((z) => z.id === x.estadoId); const p = e && (e.pendientesDeMover || []).find((z) => z.ref === r); if (p) delete p.movidoEl; }
        if (r.startsWith("ing:")) ponerMovido(d, r, false);
      }, `${x.t || "Dinero extra"}: otra vez pendiente`);
    },
    "cierre-mes": (el) => { const m = el.getAttribute("data-m"); S.cierreMes = m || null; S.reg = null; if (S.ruta === "cierre") { render(); window.scrollTo(0, 0); } else ir("cierre"); },
    "cierre-cerrar": () => {
      const mes = mesCierre();
      const est = medicionDelMes(mes);
      if (!est) return;
      const id = est.id;
      cambiar((d) => { const e = d.estados.find((x) => x.id === id); if (e) e.cierre = C.hoyISO(); }, `${C.mesLargo(mes).split(" de ")[0].replace(/^./, (c) => c.toUpperCase())} cerrado`);
    },
    "deshacer-hasta": (el) => { if (armar(el)) deshacer(Number(el.getAttribute("data-i"))); },
    "reg-mov": (el) => { const R = S.reg; if (!R) return; const ref = el.getAttribute("data-ref"); R.noMovidos = (R.noMovidos || []).filter((x) => x !== ref); if (el.getAttribute("data-v") === "0") R.noMovidos.push(ref); const y = window.scrollY; render(); window.scrollTo(0, y); },
    "paga-repartir": (el) => abrirRepartoPaga(el.getAttribute("data-ref")),
    "pr-del": (el) => { S.pagaRep.reparto.splice(Number(el.getAttribute("data-i")), 1); pintarRepPaga(); },
    "pr-prop": () => { const X = S.pagaRep; X.reparto = X.propuesta.map((l) => ({ destino: l.destino, importe: fmtIn(l.importe) })); pintarRepPaga(); },
    "paga-guardar": () => { const X = S.pagaRep; if (!X || !S.reg) return; S.reg.pagas = Object.assign({}, S.reg.pagas, { [X.ref]: X.reparto.map((l) => ({ destino: l.destino, importe: C.r2(C.num(l.importe)) })).filter((l) => l.importe > 0) }); cerrarSheet(true); const y = window.scrollY; render(); window.scrollTo(0, y); },
    "reg-ing": () => abrirIngreso(null, { fecha: S.reg ? S.reg.fecha : hoyVista(), desdeRegistro: true }),
    // un solo botón: primero se elige si es gasto o ingreso
    "reg-extra": () => abrirSheet({
      titulo: "Añadir un movimiento",
      cuerpo: `<p class="note" style="margin-top:0">Lo que no es nómina ni gasto del día a día. Lo esperado se ajusta al guardarlo.</p>
        <div class="elegir-x"><button type="button" class="chip" data-act="reg-extra-gasto">${ico("imprevistos")}<span>Gasto extra<small>Una avería, un viaje, el dentista… pagado desde una hucha o la Común</small></span></button>
        <button type="button" class="chip" data-act="reg-extra-ingreso">${ico("extra")}<span>Ingreso extra<small>Una devolución, una venta, un regalo, un bonus…</small></span></button>
        <button type="button" class="chip" data-act="reg-extra-trf">${ico("transf")}<span>Transferencia entre cuentas<small>Dinero que pasáis de una cuenta a otra fuera de las automáticas del día 3</small></span></button></div>`,
      pie: "",
    }),
    "reg-extra-gasto": () => { cerrarSheet(true); abrirImprevisto(null, { fecha: S.reg ? S.reg.fecha : hoyVista() }); },
    "reg-extra-trf": () => { cerrarSheet(true); abrirTransferencia(null, { fecha: S.reg ? S.reg.fecha : hoyVista() }); },
    "reg-extra-ingreso": () => { cerrarSheet(true); abrirIngreso(null, { fecha: S.reg ? S.reg.fecha : hoyVista(), desdeRegistro: true }); },
    // extraordinarios
    "extra-tab": (el) => { S.ui.extraTab = el.getAttribute("data-v"); guardarUI(); render(); },
    "ing-nuevo": () => abrirIngreso(null),
    "ing-edit": (el) => abrirIngreso(el.getAttribute("data-id")),
    "ing-tipo": (el) => { const v = el.getAttribute("data-v"); if (v === "periodico" && S.ing.tipo !== "periodico" && S.ing.nuevo) S.ing.mejora = false; S.ing.tipo = v; refrescarIng(); },
    "ing-cuenta": (el) => { S.ing.cuenta = el.getAttribute("data-v"); refrescarIng(); },
    "ing-destino": (el) => { S.ing.destino = el.getAttribute("data-v"); refrescarIng(); },
    "ing-hecho": () => { const id = S.ultIng; S.ultIng = null; if (id) marcarMovido(`ing:${id}`); },
    "mov-hecho": (el) => marcarMovido(el.getAttribute("data-ref")),
    "prot-aplicar": (el) => ponerProteccion(el.getAttribute("data-ref"), "activa"),
    "prot-no": (el) => ponerProteccion(el.getAttribute("data-ref"), "no"),
    "prot-quitar": (el) => { if (armar(el)) ponerProteccion(el.getAttribute("data-ref"), "no"); },
    "venta-hecha": (el) => { const [id, ym, imp] = el.getAttribute("data-ref").split("|"); cambiar((d) => { const m = d.metas.find((x) => x.id === id); if (!m) return; m.proteccion = Object.assign({ estado: "activa" }, m.proteccion || {}); m.proteccion.ventas = Object.assign({}, m.proteccion.ventas || {}, { [ym]: C.r2(C.num(imp)) }); }, "Venta apuntada"); },
    "ing-rdel": (el) => { S.ing.reparto.splice(Number(el.getAttribute("data-i")), 1); S.ing.repManual = true; pintarRepIng(); },
    "ing-rprop": () => { S.ing.repManual = false; proponerIng(); pintarRepIng(); },
    "ing-mejora": (el) => { S.ing.mejora = el.getAttribute("data-v") === "1"; refrescarIng(); },
    "ing-movido": (el) => { S.ing.movido = el.getAttribute("data-v") === "1"; refrescarIng(); },
    "ing-mes": (el) => { const I = S.ing; I.mes = Math.max(1, Math.min(120, (Math.round(C.num(I.mes)) || 1) + Number(el.getAttribute("data-d")))); refrescarIng(); },
    "ing-guardar": () => guardarIng(),
    "ing-borrar": (el) => { if (!armar(el)) return; const id = S.ing.id; cerrarSheet(true); if (S.reg) S.reg.noMovidos = null; cambiar((d) => { d.ingresosExtra = d.ingresosExtra.filter((x) => x.id !== id); d.ingresosPeriodicos = d.ingresosPeriodicos.filter((x) => x.id !== id); if (!d.borrados.includes(id)) d.borrados.push(id); }, "Ingreso extra borrado"); },
    // metas
    "meta-nueva": (el) => abrirMeta(null, el.getAttribute("data-p") || ""),
    "meta-edit": (el) => abrirMeta(el.getAttribute("data-id")),
    "meta-plant": (el) => { aplicarPlantilla(el.getAttribute("data-p")); $(".sheet-b").innerHTML = htmlMeta(); previsualizarMeta(); },
    "meta-rec": (el) => { S.meta.recurrente = el.getAttribute("data-v") === "1"; $$("[data-act=meta-rec]").forEach((b) => b.setAttribute("aria-pressed", b === el)); previsualizarMeta(); },
    "meta-inv": (el) => { S.meta.usaInversion = el.getAttribute("data-v") === "1"; const vw = $("[data-meta-ventana]"); if (vw) vw.classList.toggle("hidden", !S.meta.usaInversion); $$("[data-act=meta-inv]").forEach((b) => b.setAttribute("aria-pressed", b === el)); previsualizarMeta(); },
    "meta-guardar": () => guardarMeta(),
    "meta-usar-fecha": (el) => { const mes = el.getAttribute("data-mes"); S.meta.anio = +mes.slice(0, 4); S.meta.mes = +mes.slice(5, 7); const sm = $("[data-meta=mes]"), sa = $("[data-meta=anio]"); if (sm) sm.value = String(S.meta.mes); if (sa) { if (!Array.from(sa.options).some((o) => o.value === String(S.meta.anio))) sa.insertAdjacentHTML("beforeend", `<option value="${S.meta.anio}">${S.meta.anio}</option>`); sa.value = String(S.meta.anio); } previsualizarMeta(); },
    "meta-borrar": (el) => { if (!armar(el)) return; const id = S.meta.id; cerrarSheet(true); cambiar((d) => { d.metas = d.metas.filter((x) => x.id !== id); if (!d.borrados.includes(id)) d.borrados.push(id); }, "Meta borrada"); },
    "meta-pagar": (el) => pagarMeta(el.getAttribute("data-id"), el.getAttribute("data-clave"), el.getAttribute("data-mes")),
    "esc-perfil": (el) => { const v = el.getAttribute("data-v"); const cur = C.escenarioInversion(S.datos); cambiar((d) => (d.ajustes.escenarioInversion = v === "personal" ? { perfil: "personal", rentabilidad: cur.rentabilidad, volatilidad: cur.volatilidad } : { perfil: v, rentabilidad: C.PERFILES_INVERSION[v].rentabilidad, volatilidad: C.PERFILES_INVERSION[v].volatilidad }), "Supuestos de inversión actualizados"); },
    "ir-banda": () => { S.irA = "sec-banda"; if (S.ruta === "patrimonio") { render(); irAncla(); } else ir("patrimonio"); },
    "ir-plan": () => { S.irA = "sec-plan"; if (S.ruta === "ahorro") { render(); irAncla(); } else ir("ahorro"); },
    "ir-ahorro": () => { S.irA = "sec-ahorro"; if (S.ruta === "ahorro") { render(); irAncla(); } else ir("ahorro"); },
    "ah-vista": (el) => { S.ui.ah = Object.assign({}, S.ui.ah, { vista: el.getAttribute("data-v") }); guardarUI(); const y = window.scrollY; render(); window.scrollTo(0, y); },
    "ah-quien": (el) => { S.ui.ah = Object.assign({}, S.ui.ah, { quien: el.getAttribute("data-v") }); guardarUI(); const y = window.scrollY; render(); window.scrollTo(0, y); },
    "nino-nuevo": () => abrirNino(null),
    "nino-edit": (el) => abrirNino(el.getAttribute("data-id")),
    "nino-titular": (el) => { S.nino.titular = el.getAttribute("data-v"); $$("[data-act=nino-titular]").forEach((b) => b.setAttribute("aria-pressed", b === el)); },
    "nino-perfil": (el) => { S.nino.perfil = el.getAttribute("data-v"); $$("[data-act=nino-perfil]").forEach((b) => b.setAttribute("aria-pressed", b === el)); const w = $("[data-nino-personal]"); if (w) w.classList.toggle("hidden", S.nino.perfil !== "personal"); },
    "nino-guardar": () => guardarNino(),
    "nino-borrar": (el) => { if (!armar(el)) return; const id = S.nino.id; cerrarSheet(true); cambiar((d) => { d.ninos = (d.ninos || []).filter((x) => x.id !== id); if (!d.borrados.includes(id)) d.borrados.push(id); }, "Cuenta borrada"); },
    "nino-extra": (el) => abrirExtraNino(el.getAttribute("data-id") || null, el.getAttribute("data-x") || null),
    "nex-origen": (el) => { S.nex.origen = el.getAttribute("data-v"); $$("[data-act=nex-origen]").forEach((b) => b.setAttribute("aria-pressed", b === el)); const w = $("[data-nex-cuenta]"); if (w) w.classList.toggle("hidden", S.nex.origen !== "familia"); },
    "nex-guardar": () => guardarExtraNino(),
    "nex-borrar": (el) => { if (!armar(el)) return; const X = S.nex; cerrarSheet(true); cambiar((d) => { const n = (d.ninos || []).find((x) => x.id === X.ninoId); if (n) { n.extras = n.extras.filter((e) => e.id !== X.id); n.guardadoEn = C.nowISO(); } }, "Aportación extra borrada"); },
    "ninos-anexo-ok": (el) => { const v = Number(el.getAttribute("data-ref")) || 0; cambiar((d) => (d.ajustes.ninosEnGasto = v), "Anotado: el gasto familiar ya incluye lo de los niños"); },
    "cg-detalle": () => abrirCicloDetalle(),
    "cg-nuevo": () => abrirComoVoyHoy(),
    "cg-edit": (el) => { const id = el.getAttribute("data-id"); if (id) abrirComoVoy(id); },
    "cg-guardar": () => guardarComoVoy(),
    "cg-que": () => { const q = CG_QUE(); abrirSheet({ titulo: q[0], cuerpo: `<p class="lede" style="margin:0">${q[1]}</p>` }); },
    "cg-borrar": (el) => { if (!armar(el)) return; const id = S.cg.id; cerrarSheet(true); cambiar((d) => { d.controles = (d.controles || []).filter((x) => x.id !== id); if (!d.borrados.includes(id)) d.borrados.push(id); }, "Anotación del gasto borrada"); },
    "trf-nueva": () => abrirTransferencia(null, { fecha: S.reg ? S.reg.fecha : hoyVista() }),
    "trf-edit": (el) => abrirTransferencia(el.getAttribute("data-id")),
    "trf-guardar": () => guardarTransferencia(),
    "trf-borrar": (el) => { if (!armar(el)) return; const id = S.trf.id; cerrarSheet(true); cambiar((d) => { d.transferencias = (d.transferencias || []).filter((x) => x.id !== id); if (!d.borrados.includes(id)) d.borrados.push(id); }, "Transferencia borrada"); },
    "trf-girar": () => { const X = S.trf; if (C.esNino(X.destino)) { toast("La cuenta de un niño solo puede ser destino"); return; } const o = X.origen; X.origen = X.destino; X.destino = o; $(".sheet-b").innerHTML = htmlTransferencia(); notaTransferencia(); },
    "reg-trf": (el) => { const k = el.getAttribute("data-k"); const v = Number(el.getAttribute("data-v")); const pre = { fecha: S.reg ? S.reg.fecha : hoyVista(), importe: fmtIn(Math.abs(v)) }; if (v > 0) { pre.destino = k; pre.origen = C.esOper(k) ? "fondoEmergencia" : "comun"; } else { pre.origen = k; pre.destino = C.esOper(k) ? "fondoEmergencia" : "comun"; } abrirTransferencia(null, pre); },
    // imprevistos
    "imp-nuevo": () => abrirImprevisto(null),
    "imp-edit": (el) => abrirImprevisto(el.getAttribute("data-id")),
    "imp-tipo": (el) => { S.imp.tipo = el.getAttribute("data-v"); $$("[data-act=imp-tipo]").forEach((b) => b.setAttribute("aria-pressed", b === el)); $("[data-imp-wrap=fecha]").classList.toggle("hidden", S.imp.tipo !== "real"); $("[data-imp-wrap=mes]").classList.toggle("hidden", S.imp.tipo !== "simulado"); proponer(); pintarOrigen(); },
    "imp-mes": (el) => { const I = S.imp; I.mes = Math.max(1, Math.min(120, (Math.round(C.num(I.mes)) || 1) + Number(el.getAttribute("data-d")))); $("[data-imp=mes]").value = I.mes; etiquetaMes(); proponer(); pintarOrigen(); },
    "imp-tg": (el) => { S.imp.tipoGasto = el.getAttribute("data-v"); $$("[data-act=imp-tg]").forEach((b) => b.setAttribute("aria-pressed", b === el)); $("[data-imp-wrap=persona]").classList.toggle("hidden", S.imp.tipoGasto !== "individual"); proponer(); pintarOrigen(); },
    "imp-persona": (el) => { S.imp.persona = el.getAttribute("data-v"); $$("[data-act=imp-persona]").forEach((b) => b.setAttribute("aria-pressed", b === el)); proponer(); pintarOrigen(); },
    "org-del": (el) => { S.imp.origen.splice(Number(el.getAttribute("data-i")), 1); pintarOrigen(); },
    "imp-guardar": () => guardarImp(),
    "imp-borrar": (el) => { if (!armar(el)) return; const id = S.imp.id; cerrarSheet(true); cambiar((d) => { d.imprevistos = d.imprevistos.filter((x) => x.id !== id); if (!d.borrados.includes(id)) d.borrados.push(id); }, "Gasto extra borrado"); },
    anio: (el) => { const y = Number(el.getAttribute("data-y")); if (y) { S.ui.anio = y; render(); } },
    rango: (el) => { S.ui.rango = el.getAttribute("data-v"); guardarUI(); render(); },
    "f-tog": (el) => { const [k, c] = el.getAttribute("data-f").split("."); const F = filtro(k); const v = el.getAttribute("data-v"); F[c] = F[c].includes(v) ? F[c].filter((x) => x !== v) : F[c].concat([v]); guardarUI(); render(); },
    "f-set": (el) => { const [k, c] = el.getAttribute("data-f").split("."); filtro(k)[c] = el.getAttribute("data-v"); guardarUI(); render(); },
    "f-limpiar": (el) => { const k = el.getAttribute("data-f"); S.ui.f[k] = C.clone(FILTROS_DEF[k]); guardarUI(); render(); },
    "anio-med": (el) => { const y = el.getAttribute("data-y"); if (y) { S.ui.anioMed = y === "todos" ? "todos" : +y; render(); } },
    "ah-rango-quitar": () => { S.ui.ah = Object.assign({}, S.ui.ah); delete S.ui.ah.desde; delete S.ui.ah.hasta; guardarUI(); const y = window.scrollY; render(); window.scrollTo(0, y); },
    per: (el) => { const id = el.getAttribute("data-id"); if (id === "g-ah" && S.ui.ah) { delete S.ui.ah.desde; delete S.ui.ah.hasta; } S.ui.per = S.ui.per || {}; S.ui.per[id] = el.getAttribute("data-v"); S.perFin = S.perFin || {}; delete S.perFin[id]; guardarUI(); render(); },
    "per-mov": (el) => { const id = el.getAttribute("data-id"); S.perFin = S.perFin || {}; S.perFin[id] = C.addMonths(el.getAttribute("data-fin"), Number(el.getAttribute("data-d")) * Number(el.getAttribute("data-n"))); render(); },
    // órdenes
    "ord-marcar": () => {
      const mapa = S.A.ordenes.mapaVista || S.A.ordenes.mapa;
      S.ordDraft = null;
      cambiar((d) => guardarOrdenes(d, (key) => mapa[key] || 0), "Transferencias apuntadas como puestas");
    },
    "ord-modo": (el) => {
      const aComun = el.getAttribute("data-v") === "comun";
      if (aComun === C.ordenesDesdeComun(S.datos)) return;
      S.ordDraft = null;
      cambiar((d) => {
        const conv = aComun ? C.convertirOrdenesGuardadas(d.ordenesPermanentes, true) : null;
        d.ajustes.ordenesDesdeComun = aComun;
        // las órdenes guardadas se pasan al nuevo camino sumando; al volver, hay que apuntarlas otra vez
        guardarOrdenes(d, (key) => (conv ? conv[key] || 0 : 0), !conv);
      }, aComun ? "Transferencias por la Común: revisa los importes" : "Transferencias directas: apunta las que tengáis");
    },
    "ord-copiar": () => { const mapa = S.A.ordenes.mapaVista || S.A.ordenes.mapa; $$("[data-ord]").forEach((i) => { const k = i.getAttribute("data-ord"); i.value = fmtIn(mapa[k] || 0); S.ordDraft[k] = i.value; }); toast("Copiadas. Pulsa Guardar transferencias"); },
    "ord-guardar": () => {
      const dr = S.ordDraft || {};
      const now = C.nowISO();
      void now;
      cambiar((d) => guardarOrdenes(d, (key) => C.r2(C.num(dr[key]))), "Transferencias guardadas");
    },
    // anexo
    "anexo-nueva": () => abrirAnexo({}),
    "anx-modo": (el) => { const f = el.getAttribute("data-f"); S.anx.modo[f] = el.getAttribute("data-v"); const box = $(`[data-anx-fase="${f}"]`); if (box) box.innerHTML = repartoHTML(f); validarAnexo(); },
    "pg-add": (el) => { const pe = S.anx.vals.pagasExtra; const m = el.getAttribute("data-m"); const l = m === "A" ? pe.miembroA : pe.miembroB; const usados = l.map((x) => x.mes); const mes = [6, 12, 7, 3, 9, 1, 2, 4, 5, 8, 10, 11].find((x) => !usados.includes(x)) || 1; l.push({ mes, importe: m === "A" ? S.anx.vals.ingresos.miembroA : S.anx.vals.ingresos.miembroB }); pintarPagas(); validarAnexo(); },
    "pg-preset": (el) => { const pe = S.anx.vals.pagasExtra; const m = el.getAttribute("data-m"); const imp = m === "A" ? S.anx.vals.ingresos.miembroA : S.anx.vals.ingresos.miembroB; const l = [{ mes: 6, importe: imp }, { mes: 12, importe: imp }]; if (m === "A") pe.miembroA = l; else pe.miembroB = l; pintarPagas(); validarAnexo(); },
    "pg-del": (el) => { const pe = S.anx.vals.pagasExtra; const l = el.getAttribute("data-m") === "A" ? pe.miembroA : pe.miembroB; l.splice(Number(el.getAttribute("data-i")), 1); pintarPagas(); validarAnexo(); },
    "pg-reparto": (el) => { S.anx.vals.pagasExtra.reparto = el.getAttribute("data-v"); pintarPagas(); },
    "anexo-guardar": () => guardarAnexo(),
    "anexo-borrar": (el) => { if (!armar(el)) return; const id = el.getAttribute("data-id"); cerrarSheet(true); cambiar((d) => { d.anexo = d.anexo.filter((x) => x.id !== id); if (!d.borrados.includes(id)) d.borrados.push(id); }, "Versión borrada"); },
    // domiciliaciones
    "dom-nueva": () => abrirDom(null),
    "dom-edit": (el) => abrirDom(el.getAttribute("data-id")),
    "dom-tipo": (el) => { S.dom.importeTipo = el.getAttribute("data-v"); $$("[data-act=dom-tipo]").forEach((b) => b.setAttribute("aria-pressed", b === el)); notaDom(); },
    "dom-cuenta": (el) => { S.dom.cuenta = el.getAttribute("data-v"); $$("[data-act=dom-cuenta]").forEach((b) => b.setAttribute("aria-pressed", b === el)); const w = $("[data-dom-wrap=personal]"); if (w) w.classList.toggle("hidden", S.dom.cuenta === "comun"); },
    "dom-personal": (el) => { S.dom.personal = el.getAttribute("data-v") === "1"; $$("[data-act=dom-personal]").forEach((b) => b.setAttribute("aria-pressed", b === el)); },
    "dom-guardar": () => {
      const D = S.dom;
      if (!D.concepto.trim() || !(C.num(D.importe) > 0)) { toast("Pon concepto e importe"); return; }
      const obj = { id: D.id, concepto: D.concepto.trim(), importe: C.r2(C.num(D.importe)), dia: Math.min(31, Math.max(1, Math.round(C.num(D.dia)) || 1)), cuenta: D.cuenta, cadaMeses: Number(D.cadaMeses) || 1, primerMes: Number(D.primerMes) || 1, importeTipo: D.importeTipo === "aproximado" ? "aproximado" : "fijo", guardadoEn: C.nowISO() };
      if (D.personal && D.cuenta !== "comun") obj.personal = true;
      if (ymValido(D.desde)) obj.desde = D.desde.trim();
      if (ymValido(D.hasta)) obj.hasta = D.hasta.trim();
      if (obj.desde && obj.hasta && obj.hasta < obj.desde) { toast("La fecha de fin es anterior al inicio"); return; }
      cerrarSheet(true);
      cambiar((d) => { const i = d.domiciliaciones.findIndex((x) => x.id === obj.id); if (i >= 0) d.domiciliaciones[i] = obj; else d.domiciliaciones.push(obj); d.domiciliaciones.sort((a, b) => a.dia - b.dia); }, "Recibo guardado");
    },
    "dom-borrar": (el) => { if (!armar(el)) return; const id = S.dom.id; cerrarSheet(true); cambiar((d) => { d.domiciliaciones = d.domiciliaciones.filter((x) => x.id !== id); if (!d.borrados.includes(id)) d.borrados.push(id); }, "Recibo borrado"); },
    "ysi-atajo": (el) => ysiAtajo(el.getAttribute("data-v")),
    "ysi-borrar": () => { S.ysi = ysiVacio(); render(); },
    "ysi-ver": () => { const el = $("#sec-ysi-res"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); },
    "inv-titular": (el) => { const v = el.getAttribute("data-v"); cambiar((d) => { if (v === "A") delete d.ajustes.inversionTitular; else d.ajustes.inversionTitular = v; }, "Titular de Inversión cambiado"); },
    /* El botón del asistente de arriba lo abre encima de donde estés y, pulsado otra vez, vuelve allí (pantalla, pestaña y posición) */
    "ia-alternar": (el, ev) => {
      if (ev && ev.preventDefault) ev.preventDefault(); // el enlace no debe cambiar la dirección por su cuenta
      if (S.ruta === "asistente") {
        const v = S.iaVolver || { ruta: INICIO, y: 0 };
        S.iaVolver = null;
        if (v.ahTab) S.ui.ahTab = v.ahTab;
        if (v.extraTab) S.ui.extraTab = v.extraTab;
        ir(v.ruta);
        // las gráficas se pintan después: se repite hasta que la página es lo bastante alta
        [0, 80, 200, 400].forEach((ms) => setTimeout(() => { if (S.ruta === v.ruta && Math.abs(window.scrollY - (v.y || 0)) > 4) window.scrollTo(0, v.y || 0); }, ms));
      } else {
        S.iaVolver = { ruta: S.ruta, y: window.scrollY, ahTab: S.ui.ahTab, extraTab: S.ui.extraTab };
        ir("asistente");
      }
    },
    estilo: (el) => { S.ui.estilo = el.getAttribute("data-v"); guardarUI(); aplicarTema(); const y = window.scrollY; render(); window.scrollTo(0, y); },
    tema: (el) => { S.ui.tema = el.getAttribute("data-v"); guardarUI(); aplicarTema(); render(); },
    // datos
    copiar: () => copiar(),
    "copia-menu": () => {
      const nombre = nombreArchivo();
      const hayCopia = !!LS.get(K.snap);
      const ult = LS.get(K.copia);
      abrirSheet({
        titulo: "Copia pendiente",
        cuerpo: `<p>Hay cambios en la app que no están en tu archivo <b>${esc(nombre)}</b>${ult ? ` (última copia: ${new Date(ult).toLocaleDateString("es-ES")})` : ""}.</p>
          <div class="stack-m">
            <button class="btn primary" data-act="descargar">${ico("download")}Guardar copia (${esc(nombre)})</button>
            ${hayCopia ? `<button class="btn" data-act="descartar-cambios" data-2step="Sí, descartar mis cambios">${ico("left")}Descartar los cambios y volver al archivo</button><p class="note" style="margin:-6px 0 0">Deja la app como estaba en el último archivo abierto o guardado.</p>` : ""}
            <button class="btn danger" data-act="vacio" data-2step="Sí, borrar todo">${ico("close")}Borrar todos los datos de la app</button>
            <p class="note" style="margin:-6px 0 0">Vacía este navegador. Tu archivo .json no se toca.</p>
          </div>`,
      });
    },
    "guardar-cambios": () => abrirGuardar(),
    "gc-ver": (el) => abrirDetalleCambio(Number(el.getAttribute("data-i")), el.getAttribute("data-o")),
    "sy-ver-llegados": () => { if (!sheetState) render(); abrirLlegados(); if (S.ruta === "hoy") render(); },
    "sy-llegados-visto": () => { SY.llegadosVisto = true; syGuardarLlegados(); render(); },
    "gc-descartar": (el) => { if (!armar(el)) return; descartarCambio(Number(el.getAttribute("data-i"))); },
    "toast-cerrar": () => { clearTimeout(toastT); $("#toast").classList.remove("on", "con-accion", "corto"); },
    "descartar-cambios": (el) => {
      if (!armar(el)) return;
      const b = baseGuardada();
      if (!b) return;
      S.datos = b;
      cerrarSheet(true);
      S.reg = null; S.regRes = null; S.ordDraft = null;
      S.descCambio = "Cambios descartados";
      persistir(); recalcular(); pintarShell(); render();
      toast("Cambios descartados", { t: "Deshacer", act: "deshacer" });
    },
    "rapido-sustituir": (el) => { if (!armar(el)) return; const R = S.rapido; R.aplicar(R.nuevo, `Abierto ${R.nombre}`); },
    "rapido-fusionar": () => { const R = S.rapido; R.aplicar(R.fus, `Abierto ${R.nombre} y juntado con tus cambios`); },
    revisar: () => { if (!S.pegado || !S.pegado.trim()) { S.importar = { error: "Pega primero el contenido del archivo." }; render(); return; } prepararImport(S.pegado, "Contenido pegado"); },
    "importar-cancelar": () => { S.importar = null; S.pegado = ""; render(); },
    "inicial-juntar": () => {
      const ini = C.normalizar(DATA_INICIAL).datos;
      const r = C.fusionar(S.datos, ini);
      // el archivo de dentro es más nuevo: sus ajustes mandan (por ejemplo, el camino de las órdenes)
      r.datos.ajustes = Object.assign({}, S.datos.ajustes, ini.ajustes);
      LS.set("sff4.inicialVisto", GUARDADO_INICIAL);
      S.ordDraft = null;
      cambiar((d) => Object.assign(d, r.datos), `Juntado: ${r.resumen.nuevos} nuevos, ${r.resumen.actualizados} actualizados, ${r.resumen.borrados} quitados`);
      pintarShell();
    },
    "inicial-ignorar": () => { LS.set("sff4.inicialVisto", GUARDADO_INICIAL); pintarShell(); render(); },
    fusionar: () => { const r = C.fusionar(S.datos, S.importar.datos); if (S.modo === "real" && S.importar.archivo) recordarArchivo(S.importar.datos, S.importar.nombre); S.importar = null; S.pegado = ""; S.ordDraft = null; cambiar((d) => Object.assign(d, r.datos), `Juntados: ${r.resumen.nuevos} nuevos, ${r.resumen.actualizados} actualizados`); },
    sustituir: (el) => { if (bloqueadoPorViaje()) return; if (!armar(el)) return; const nd = S.importar.datos; if (S.modo === "real" && S.importar.archivo) recordarArchivo(nd, S.importar.nombre); S.importar = null; S.pegado = ""; S.ordDraft = null; S.reg = null; S.regRes = null; S.datos = nd; persistir(); recalcular(); pintarShell(); render(); toast("Datos sustituidos"); },
    "ejemplo-on": (el) => { const id = el && el.getAttribute("data-id"); if (id) { S.ejId = id; LS.set(K.ejId, id); } S.viaje = null; S.datosGuard = null; S.modo = "ejemplo"; LS.set(K.modo, "ejemplo"); S.datos = leerSlot("ejemplo"); resetVista(); toast(`Ejemplo: ${ejemploActual().nombre}`); },
    "ejemplo-elegir": () => { S.irA = "sec-ejemplos"; if (S.ruta === "datos") { render(); irAncla(); } else ir("datos"); },
    "ejemplo-off": () => { S.viaje = null; S.datosGuard = null; S.modo = "real"; LS.set(K.modo, "real"); S.datos = leerSlot("real"); resetVista(); toast("De vuelta a tus datos"); },
    "ejemplo-reset": (el) => { if (!armar(el)) return; S.viaje = null; S.datosGuard = null; LS.del(claveEj(ejemploActual().id)); S.datos = leerSlot("ejemplo"); resetVista(); toast("Ejemplo reiniciado"); },
    inicial: (el) => { if (!armar(el)) return; S.datos = C.normalizar(DATA_INICIAL).datos; S.descCambio = "Archivo inicial restaurado"; persistir(); resetVista(); toast("Archivo inicial restaurado", { t: "Deshacer", act: "deshacer" }); },
    vacio: (el) => { if (!armar(el)) return; cerrarSheet(true); S.datos = C.vacio(); S.descCambio = "Datos vaciados"; persistir(); resetVista(); toast("Datos vaciados", { t: "Deshacer", act: "deshacer" }); },
    descargar: () => descargar(),
    "viaje-paso": (el) => { const ops = opcionesTiempo(); const hoyMes = C.ymDe(C.hoyISO()); const i = ops.indexOf(S.viaje || hoyMes); const j = Math.max(0, Math.min(ops.length - 1, i + Number(el.getAttribute("data-d")))); viajar(ops[j] === hoyMes ? null : ops[j]); },
    "viaje-hoy": () => viajar(null),
    "hoy-recibos": (el) => { S.ui.mesRecibos = el.getAttribute("data-mes"); S.irA = "sec-dom"; S.cfgSolo = "sec-dom"; S.cfgSig = true; S.volverSig = false; ir("configuracion"); },
    "ir-recibos": (el) => { S.ui.mesRecibos = el.getAttribute("data-mes"); S.irA = "sec-dom"; if (S.ruta === "configuracion") { render(); irAncla(); } else ir("configuracion"); },
    "rec-mes": (el) => { const base = S.ui.mesRecibos || S.A.cicloOrdenes; S.ui.mesRecibos = C.addMonths(base, Number(el.getAttribute("data-d"))); const y = window.scrollY; render(); window.scrollTo(0, y); },
    "est-ver": (el) => verMedicion(el.getAttribute("data-id")),
    "est-editar": (el) => editarMedicion(el.getAttribute("data-id")),
    "est-guardar": () => guardarEdicionMedicion(),
    "anexo-ver": (el) => verVersion(el.getAttribute("data-id")),
    "anexo-editar": (el) => abrirAnexo({ editId: el.getAttribute("data-id") }),
    "anexo-duplicar": (el) => abrirAnexo({ baseId: el.getAttribute("data-id") }),
    "est-borrar": (el) => { if (!armar(el)) return; const id = el.getAttribute("data-id"); cerrarSheet(true); cambiar((d) => { d.estados = d.estados.filter((x) => x.id !== id); if (!d.borrados.includes(id)) d.borrados.push(id); }, "Foto de saldos borrada"); },
  };
  /* ================= asistente (chat con Gemini) =================
   * Funciona solo donde el navegador puede llamar a Google (la PWA de Netlify); en el artifact está bloqueado.
   * La clave, el modelo y la conversación se guardan en este navegador (localStorage), nunca en el JSON.
   */
  const IA_API = "https://generativelanguage.googleapis.com/v1beta";
  const IA_K = { clave: "sff4.ia.clave", modelo: "sff4.ia.modelo", datos: "sff4.ia.datos", chat: "sff4.ia.chat", modelos: "sff4.ia.modelos" };
  const IA_MODELO_DEF = "auto";
  const IA_MAX_INTENTOS = 8;
  // una vez: quien tenía guardado el modelo por defecto antiguo pasa a «Automático»
  if (!LS.get("sff4.ia.v2")) { if (LS.get(IA_K.modelo) === "gemini-flash-latest") LS.set(IA_K.modelo, "auto"); LS.set("sff4.ia.v2", "1"); }
  // la guía va en partes (docs/*.md); con datos solo se mandan las conceptuales, para gastar menos cuota de Google
  const GUIA_PARTES = (() => { try { const x = JSON.parse((doc.getElementById("guia-app") || {}).textContent || "[]"); return Array.isArray(x) ? x : []; } catch (e) { return []; } })();
  const GUIA_CONCEPTOS = /^0[0156]-/;
  const guiaPara = (conDatos) => GUIA_PARTES.filter((p) => !conDatos || GUIA_CONCEPTOS.test(p.f)).map((p) => p.txt).join("\n\n---\n\n");
  const IA_HISTORIAL = 12;
  const IA = {
    msgs: (() => { try { const x = JSON.parse(LS.get(IA_K.chat) || "[]"); return Array.isArray(x) ? x : []; } catch (e) { return []; } })(),
    cargando: false, ctrl: null, borrador: "", ajustes: false, probando: false, nota: "",
    modelos: (() => { try { const x = JSON.parse(LS.get(IA_K.modelos) || "[]"); return Array.isArray(x) ? x : []; } catch (e) { return []; } })(),
  };
  const iaClave = () => (LS.get(IA_K.clave) || "").trim();
  const iaModelo = () => LS.get(IA_K.modelo) || IA_MODELO_DEF;
  const iaConDatos = () => LS.get(IA_K.datos) === "1";
  /**
   * Modelos de la cuenta, del más «listo» al más sencillo: Pro, Flash y Flash-Lite; dentro de cada uno, el alias «latest»,
   * luego del más nuevo al más viejo, y las versiones de prueba (preview, exp) al final de su grupo.
   */
  function iaRanking(ids) {
    const nivel = (id) => (/lite/.test(id) ? 1 : /pro/.test(id) ? 3 : 2);
    const ver = (id) => { const x = id.match(/(\d+(?:\.\d+)?)/); return x ? parseFloat(x[1]) : 0; };
    const prueba = (id) => (/preview|exp/.test(id) ? 1 : 0);
    return ids.slice().sort((a, b) => nivel(b) - nivel(a) || (/-latest$/.test(b) ? 1 : 0) - (/-latest$/.test(a) ? 1 : 0) || prueba(a) - prueba(b) || ver(b) - ver(a) || a.localeCompare(b));
  }
  /** Orden de intentos: el modelo elegido dos veces y después el resto, del más listo al más sencillo. En «Automático», todos en ese orden. */
  function iaCadena() {
    const lista = IA.modelos.length ? IA.modelos.map((x) => x.id) : ["gemini-pro-latest", "gemini-flash-latest", "gemini-flash-lite-latest"];
    const orden = iaRanking(lista);
    // hasta 2 modelos de cada nivel (Pro, Flash, Flash-Lite), para llegar siempre a los que más margen tienen
    const nivel = (id) => (/lite/.test(id) ? 1 : /pro/.test(id) ? 3 : 2);
    const cuenta = {};
    const resto = orden.filter((id) => { cuenta[nivel(id)] = (cuenta[nivel(id)] || 0) + 1; return cuenta[nivel(id)] <= 2; });
    const m = iaModelo();
    const primero = m === "auto" ? resto[0] : m;
    return [primero, primero].concat(resto.filter((id) => id !== primero)).filter(Boolean).slice(0, IA_MAX_INTENTOS);
  }

  const iaGuardarChat = () => { const m = IA.msgs.slice(-40); if (!LS.set(IA_K.chat, JSON.stringify(m))) LS.set(IA_K.chat, JSON.stringify(m.slice(-10))); };
  const IA_EJEMPLOS = {
    app: ["¿Qué tengo que hacer cada mes y en qué orden?", "¿Cómo creo la cuenta de un niño?", "¿Dónde cambio un aumento de sueldo?", "¿Qué es la hucha de emergencia y cuándo se llena?"],
    datos: ["¿Cuándo llegaremos a 65.000 € de patrimonio?", "¿Cuál es nuestra media de ahorro mensual?", "¿Llegamos a todas las metas?", "¿Cuánto tendremos en 2031?"],
  };

  /* --- Markdown sencillo y seguro (se escapa todo antes de dar formato) --- */
  function iaInline(t) {
    return esc(t)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,;:!?]|$)/g, "$1<i>$2</i>");
  }
  function iaMarkdown(src) {
    const lines = String(src || "").replace(/\r/g, "").split("\n");
    const out = [];
    let i = 0;
    const esTabla = (l) => /^\s*\|.*\|\s*$/.test(l);
    const celdas = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    while (i < lines.length) {
      const l = lines[i];
      if (!l.trim()) { i++; continue; }
      if (esTabla(l) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
        const cab = celdas(l); i += 2;
        const filas = [];
        while (i < lines.length && esTabla(lines[i])) { filas.push(celdas(lines[i])); i++; }
        out.push(`<div class="ia-tabla"><table><thead><tr>${cab.map((c) => `<th>${iaInline(c)}</th>`).join("")}</tr></thead><tbody>${filas.map((f) => `<tr>${f.map((c) => `<td>${iaInline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
        continue;
      }
      const h = l.match(/^\s*(#{1,4})\s+(.*)$/);
      if (h) { out.push(`<p class="ia-h">${iaInline(h[2])}</p>`); i++; continue; }
      if (/^\s*([-*•]|\d+[.)])\s+/.test(l)) {
        const ord = /^\s*\d+[.)]/.test(l);
        const items = [];
        while (i < lines.length && /^\s*([-*•]|\d+[.)])\s+/.test(lines[i])) {
          let it = lines[i].replace(/^\s*([-*•]|\d+[.)])\s+/, ""); i++;
          while (i < lines.length && lines[i].trim() && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*•]|\d+[.)])\s+/.test(lines[i])) { it += " " + lines[i].trim(); i++; }
          items.push(`<li>${iaInline(it)}</li>`);
        }
        out.push(ord ? `<ol>${items.join("")}</ol>` : `<ul>${items.join("")}</ul>`);
        continue;
      }
      const par = [];
      while (i < lines.length && lines[i].trim() && !esTabla(lines[i]) && !/^\s*(#{1,4}\s|[-*•]\s|\d+[.)]\s)/.test(lines[i])) { par.push(lines[i].trim()); i++; }
      if (par.length) out.push(`<p>${par.map(iaInline).join("<br>")}</p>`);
      else { out.push(`<p>${iaInline(l)}</p>`); i++; }
    }
    return out.join("");
  }

  /* --- contexto que se manda al modelo --- */
  function iaSistema(conDatos) {
    const d = datosCompletos();
    const P = (S.A && S.A.params) || C.PARAMS_VACIOS;
    const nA = P.familia.nombreMiembroA || "Miembro A", nB = P.familia.nombreMiembroB || "Miembro B";
    const partes = [
      `Eres el asistente del «Sistema Financiero Familiar», una aplicación web casera de finanzas familiares. La usan ${nA} y ${nB}. Hoy es ${C.hoyISO()}.`,
      "Reglas:",
      "- Responde siempre en español de España, con lenguaje llano, frases cortas y sin anglicismos. Se lee en un móvil: ve al grano, empieza por la respuesta y usa listas cortas solo si ayudan. Cifras con formato español (1.234 €).",
      "- Para dudas de uso, básate solo en la GUÍA DE LA APLICACIÓN de abajo. Indica la pantalla y los pasos exactos (por ejemplo: «Ajustes → Nuestras reglas → Nueva versión»). Si la guía no lo cubre, dilo claramente; no inventes pantallas, botones ni funciones.",
      "- Usa los nombres que ven en la app: huchas (antes «fondos»), colchón de cada uno (antes «fondo personal»), hucha de emergencia, nuestras reglas (antes «Anexo I»), etapa (antes «fase»), foto de saldos (antes «medición»), lo que sobra (antes «excedente»), transferencias automáticas (antes «órdenes permanentes»), recibos (antes «domiciliaciones»), gasto previsto (antes «simulado») y previsión (antes «proyección»). En los datos (JSON) siguen los nombres de antes: tradúcelos. Si preguntan con el nombre antiguo, entiéndelo.",
      "- En Ajustes → Aspecto cada uno elige en su móvil cuánto ver (sencilla o completa), claro, oscuro o automático, y el estilo: Menta, Papel, Mar, Barro o Nítido (letra más grande y más contraste).",
      "- No des recomendaciones de inversión como si fueras un asesor. Puedes explicar cómo funciona la app y qué dicen sus cálculos.",
    ];
    partes.push(syActivo() ? "- En este móvil está activado el «Guardado automático»: lo que cambian se guarda al pulsar «Guardar cambios» (arriba), que enseña la lista de cambios (cada uno con el valor de antes y el de ahora; «Ver detalle» abre todos los campos; las transferencias automáticas salen juntas) y deja descartar cada uno, pidiendo confirmar; al llegar cambios del otro móvil sale «Ha llegado N cambios» y «Ver» abre la misma lista (queda guardada: tarjeta en Hoy hasta «Ya los he visto» y, siempre, Ajustes › Guardado automático › «Últimos cambios del otro móvil»); se sube cifrado y el otro móvil lo recibe al abrir la app. Lo que no se guarda se queda solo en ese móvil (sirve para simular). El archivo de iCloud es solo copia de seguridad mensual." : "- En este móvil no está activado el «Guardado automático»: los datos se pasan con el archivo de iCloud (descargar y abrir). Se puede activar en Ajustes → Guardado automático.");
    const bn = C.bancosDe(d), bd = C.BANCOS_DEF;
    if (bn.diario !== bd.diario || bn.colchones !== bd.colchones || bn.metas !== bd.metas)
      partes.push(`- Sus bancos tienen otro nombre que en la guía: donde la guía dice «${bd.diario}», para ellos es «${bn.diario}» (día a día); «${bd.colchones}» es «${bn.colchones}» (colchones y emergencia); «${bd.metas}» es «${bn.metas}» (Objetivos e Inversión). Usa siempre sus nombres.`);
    if (conDatos) {
      partes.push(
        "- Con los datos solo tienes la parte conceptual de la guía. Si preguntan cómo se hace algo en la app y la guía no lo cubre, sugiere desactivar «Consultar mis datos» para esa pregunta.",
        "- Tienes sus DATOS: un RESUMEN CALCULADO por la propia app y el ARCHIVO JSON completo. Para cifras usa primero el resumen calculado: ya incluye la previsión mes a mes y año a año, medias de ahorro, metas y niños. No rehagas la previsión por tu cuenta. Si necesitas una cuenta sencilla (restar, dividir), hazla y enséñala en una línea.",
        "- Cuando la respuesta salga de la previsión, dilo («según el plan actual…») y, si hay bolsa de por medio, da el rango (caso malo, normal y bueno) en vez de un único número.",
        "- Si un dato no está en el resumen ni en el JSON, dilo. No te lo inventes.",
        S.modo === "ejemplo" ? "- Ojo: ahora mismo la app muestra una FAMILIA DE EJEMPLO ficticia, no sus datos reales. Recuérdalo si preguntan por sus cifras." : "",
      );
    } else {
      partes.push("- No tienes sus datos. Si la pregunta necesita sus cifras (saldos, ahorro, proyecciones…), contesta lo general y dile que active «Consultar mis datos» encima del cuadro de texto.");
    }
    partes.push("", "=== GUÍA DE LA APLICACIÓN ===", guiaPara(conDatos) || "(La guía no está disponible en esta versión.)");
    if (conDatos) {
      let res = "";
      try { res = C.resumenAsistente(d, hoyVista()); } catch (e) { res = "(No se ha podido calcular el resumen: " + e.message + ")"; }
      let json = "";
      try { json = JSON.stringify(C.serializar(d)); } catch (e) { json = "(No se ha podido leer el JSON.)"; }
      partes.push("", "=== RESUMEN CALCULADO POR LA APP ===", res, "", "=== ARCHIVO JSON COMPLETO DE SUS DATOS ===", json);
    }
    return partes.filter((x) => x !== "").join("\n");
  }
  function iaContenidos(lista) {
    // el historial: solo texto; los errores (y la pregunta que los provocó) no se envían
    lista = lista.filter((m, i) => !(m.rol === "user" && lista[i + 1] && lista[i + 1].error));
    return lista.filter((m) => !m.error && m.txt).map((m) => ({ role: m.rol === "user" ? "user" : "model", parts: [{ text: m.txt }] }));
  }
  function iaErrorTxt(status, cuerpo, modelo) {
    const msg = (cuerpo && cuerpo.error && cuerpo.error.message) || "";
    if (status === 400 && /API key/i.test(msg)) return "La clave no es válida. Revísala en «Ajustes del asistente».";
    if (status === 401 || status === 403) return "Google no acepta la clave (" + status + "). Revísala en «Ajustes del asistente» o crea otra en AI Studio.";
    if (status === 404) return `El modelo «${modelo || iaModelo()}» no existe o ya no está disponible.`;
    if (status === 429) return "Límite gratuito de Google agotado por ahora (429).";
    if (status >= 500) return "Google está saturado (" + status + ").";
    return "No se ha podido hablar con Google" + (status ? " (" + status + ")" : "") + (msg ? ": " + msg : ".");
  }
  async function iaEnviar(texto) {
    texto = String(texto || "").trim();
    if (!texto || IA.cargando) return;
    if (!iaClave()) { IA.ajustes = true; IA.nota = "Antes de preguntar, pega tu clave de Google AI Studio."; render(); return; }
    const conDatos = iaConDatos();
    IA.msgs.push({ rol: "user", txt: texto, conDatos, t: Date.now() });
    const resp = { rol: "model", txt: "", t: Date.now() };
    IA.msgs.push(resp);
    IA.borrador = "";
    IA.cargando = true;
    IA.pegado = true;
    pintarChat(true);
    // historial (sin errores ni la respuesta vacía que se está esperando)
    const body = {
      systemInstruction: { parts: [{ text: iaSistema(conDatos) }] },
      contents: (() => { const c = iaContenidos(IA.msgs.slice(0, -1)).slice(-IA_HISTORIAL); while (c.length > 1 && c[0].role !== "user") c.shift(); return c; })(),
      generationConfig: { temperature: 0.3 },
    };
    IA.ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    try {
      // Google a veces responde 503 (saturado), 429 (límite gratuito de ese modelo) o corta la conexión. Se prueba la cadena
      // de modelos hasta que uno conteste (solo antes de que llegue texto). Una clave mala corta la cadena.
      if (!IA.modelos.length) { try { await iaCargarModelos(); } catch (e) { /* se usa la lista por defecto */ } }
      const intentos = iaCadena();
      let r = null, ultimoErr = null;
      for (let k = 0; k < intentos.length; k++) {
        const mod = intentos[k];
        if (k) {
          if (mod === intentos[k - 1] && ultimoErr && ultimoErr.status === 429) continue; // límite agotado: no sirve repetir el mismo
          resp.aviso = mod === intentos[k - 1] ? `${intentos[k - 1]} no contesta; reintentando…` : `Probando con ${mod} (${k + 1} de ${intentos.length})…`;
          pintarRespuesta(resp);
          await new Promise((ok) => setTimeout(ok, mod === intentos[k - 1] ? 1500 : 800));
        }
        try {
          r = await fetch(`${IA_API}/models/${encodeURIComponent(mod)}:streamGenerateContent?alt=sse`, {
            method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": iaClave() }, body: JSON.stringify(body), signal: IA.ctrl ? IA.ctrl.signal : undefined,
          });
        } catch (e) { if (e.name === "AbortError") throw e; ultimoErr = Object.assign(new Error("Se ha cortado la conexión con Google."), { ia: true, status: 0 }); r = null; continue; }
        if (r.ok) { resp.modelo = mod; break; }
        let j = null; try { j = await r.json(); } catch (e) { /* sin cuerpo */ }
        ultimoErr = Object.assign(new Error(iaErrorTxt(r.status, j, mod)), { ia: true, status: r.status });
        if (r.status === 400 || r.status === 401 || (r.status === 403 && /key/i.test(JSON.stringify(j || "")))) break;
        r = null;
      }
      if ((!r || !r.ok) && ultimoErr && ![400, 401, 403].includes(ultimoErr.status)) ultimoErr.message = `Ningún modelo ha contestado (probados: ${Array.from(new Set(intentos)).join(", ")}). Último error: ${ultimoErr.message} Pulsa «Reintentar» en un momento.`;
      resp.aviso = "";
      if (!r || !r.ok) throw ultimoErr || new Error("Sin respuesta");
      const lector = r.body && r.body.getReader ? r.body.getReader() : null;
      const dec = new TextDecoder();
      let buf = "", fin = "";
      const trozo = (linea) => {
        if (!linea.startsWith("data:")) return;
        let j; try { j = JSON.parse(linea.slice(5).trim()); } catch (e) { return; }
        const c = j.candidates && j.candidates[0];
        if (c && c.content && c.content.parts) c.content.parts.forEach((p) => { if (p.text && !p.thought) resp.txt += p.text; });
        if (c && c.finishReason) fin = c.finishReason;
        if (j.promptFeedback && j.promptFeedback.blockReason) fin = "BLOQUEADO";
      };
      if (lector) {
        for (;;) {
          const { done, value } = await lector.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let k;
          while ((k = buf.indexOf("\n")) >= 0) { trozo(buf.slice(0, k).trim()); buf = buf.slice(k + 1); }
          pintarRespuesta(resp);
        }
        if (buf.trim()) trozo(buf.trim());
      } else {
        (await r.text()).split("\n").forEach((l) => trozo(l.trim()));
      }
      if (!resp.txt.trim()) resp.txt = fin === "SAFETY" || fin === "BLOQUEADO" ? "Google ha bloqueado esta respuesta. Prueba a preguntarlo de otra forma." : "No ha llegado respuesta. Prueba otra vez.";
      if (fin === "MAX_TOKENS") resp.txt += "\n\n(La respuesta se ha cortado por largo. Pídeme que siga.)";
    } catch (e) {
      if (e.name === "AbortError") { resp.txt = resp.txt ? resp.txt + "\n\n(Parado.)" : "(Parado.)"; }
      else { resp.error = true; resp.txt = e.ia ? e.message : "No hay conexión con Google. En la vista previa privada el asistente no funciona: abrid la app instalada."; resp.aviso = ""; }
    } finally {
      IA.cargando = false; IA.ctrl = null; delete resp.aviso;
      iaGuardarChat();
      pintarChat("si-abajo");
    }
  }
  async function iaCargarModelos() {
    const r = await fetch(`${IA_API}/models?pageSize=200`, { headers: { "x-goog-api-key": iaClave() } });
    let j = null; try { j = await r.json(); } catch (e) { /* nada */ }
    if (!r.ok) throw new Error(iaErrorTxt(r.status, j));
    const todos = ((j && j.models) || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map((m) => ({ id: String(m.name || "").replace(/^models\//, ""), nombre: m.displayName || m.name }))
      .filter((m) => /gemini/i.test(m.id) && !/image|tts|audio|live|embed|robotics|computer|veo|imagen|native/i.test(m.id));
    const ver = (id) => { const x = id.match(/(\d+(?:\.\d+)?)/); return x ? parseFloat(x[1]) : 0; };
    const peso = (id) => (/-latest$/.test(id) ? 3 : 0) + (/flash/.test(id) ? 2 : 0) + (/lite/.test(id) ? -1 : 0) + (/preview|exp/.test(id) ? -2 : 0);
    todos.sort((a, b) => ver(b.id) - ver(a.id) || peso(b.id) - peso(a.id) || a.id.localeCompare(b.id));
    IA.modelos = todos;
    LS.set(IA_K.modelos, JSON.stringify(todos));
    return todos;
  }

  /* --- pantalla --- */
  function iaBurbuja(m, i) {
    if (m.rol === "user") return `<div class="ia-m yo" data-ia-i="${i}"><div class="ia-b">${esc(m.txt).replace(/\n/g, "<br>")}</div>${m.conDatos ? `<span class="ia-tag">${ico("datos")}Con tus datos</span>` : ""}</div>`;
    const vacio = !m.txt && IA.cargando && i === IA.msgs.length - 1;
    const reintentar = m.error && i === IA.msgs.length - 1 && !IA.cargando ? `<button type="button" class="btn small" data-act="ia-reintentar">${ico("arrow")}Reintentar</button>` : "";
    const quien = !m.error && m.modelo && !vacio && !(IA.cargando && i === IA.msgs.length - 1) ? `<span class="ia-tag">${esc(m.modelo)}</span>` : "";
    return `<div class="ia-m ella${m.error ? " err" : ""}" data-ia-i="${i}"><div class="ia-b" data-ia-resp="${i}">${vacio ? iaPensando(m) : iaMarkdown(m.txt)}</div>${reintentar}${quien}</div>`;
  }
  function iaAjustesHTML() {
    const clave = iaClave();
    const mod = iaModelo();
    const lista = IA.modelos.length ? IA.modelos : [];
    const ids = iaRanking(lista.map((m) => m.id));
    if (mod !== "auto" && !ids.includes(mod)) ids.unshift(mod);
    const opts = `<option value="auto"${mod === "auto" ? " selected" : ""}>Automático: del más listo al más sencillo</option>` + ids.map((id) => `<option value="${esc(id)}"${id === mod ? " selected" : ""}>${esc(id)}</option>`).join("");
    return `<section class="card ia-aj">${cardHead("Ajustes del asistente", "Se guardan solo en este navegador. No van en tu archivo de datos.")}
      ${IA.nota ? `<p class="callout warn" style="margin:0 0 12px">${esc(IA.nota)}</p>` : ""}
      <div class="form-grid">
        <div class="field"><label for="ia-clave">Clave de Google AI Studio</label><input id="ia-clave" class="input" type="password" autocomplete="off" spellcheck="false" placeholder="Pega aquí la clave" value="${esc(clave)}" data-ia-clave></div>
        <div class="field"><label for="ia-modelo">Modelo</label><select id="ia-modelo" class="input" data-ia-modelo>${opts}</select>
          <small class="sub">Si el modelo no contesta (saturado o sin cuota), se prueban los demás de tu cuenta, del más listo al más sencillo: Pro, Flash y Flash-Lite. Puede tardar más, pero casi siempre contesta. Debajo de cada respuesta pone qué modelo ha contestado.</small></div>
      </div>
      <div class="btn-row" style="margin-top:12px"><button class="btn primary" data-act="ia-guardar-clave">Guardar y probar</button><button class="btn" data-act="ia-modelos" ${clave ? "" : "disabled"}>${IA.probando ? "Buscando…" : "Buscar modelos"}</button>${clave ? `<button class="btn ghost danger" data-act="ia-borrar-clave">Quitar clave</button>` : ""}</div>
      <p class="sub" style="margin-top:12px">La clave se crea gratis en aistudio.google.com («Get API key»). Con el plan gratuito, Google puede usar lo que envías para mejorar sus productos.</p>
    </section>`;
  }
  function vAsistente() {
    const hay = IA.msgs.length > 0;
    const conDatos = iaConDatos();
    const sinClave = !iaClave();
    const ejemplos = (conDatos ? IA_EJEMPLOS.datos : IA_EJEMPLOS.app).map((q) => `<button type="button" class="ia-ej" data-act="ia-ej" data-q="${esc(q)}">${esc(q)}</button>`).join("");
    const volver = S.iaVolver && RUTAS[S.iaVolver.ruta] ? `<button type="button" class="btn small ghost ia-volver" data-act="ia-alternar">${ico("left")}Volver a ${esc(RUTAS[S.iaVolver.ruta].t)}</button>` : "";
    const cab = volver + head("Asistente", "Pregúntame por la app o por vuestros números", "Dudas de uso: qué hacer cada mes, dónde se cambia algo, qué significa un dato. Con «Consultar mis datos» también contesta con vuestras cifras. El botón de arriba lo abre y lo cierra: vuelves a donde estabas.");
    const herramientas = `<div class="ia-tools"><button class="btn small ghost" data-act="ia-ajustes" aria-expanded="${IA.ajustes || sinClave}">${ico("configuracion")}Ajustes</button>${hay ? `<button class="btn small ghost" data-act="ia-nuevo">${ico("plus")}Nueva conversación</button>` : ""}</div>`;
    const conv = hay ? IA.msgs.map(iaBurbuja).join("") : `<div class="ia-vacio"><p class="sub" style="margin:0 0 10px">Prueba con:</p><div class="ia-ejs">${ejemplos}</div></div>`;
    const comp = `<form class="ia-comp" data-ia-form>
        <label class="ia-sw"><input type="checkbox" data-ia-datos ${conDatos ? "checked" : ""}><span class="ia-sw-t"></span><span>Consultar mis datos${S.modo === "ejemplo" ? " (ahora, el ejemplo)" : ""}</span></label>
        <div class="ia-fila"><textarea class="input" rows="1" data-ia-txt placeholder="Escribe tu pregunta…" aria-label="Tu pregunta">${esc(IA.borrador)}</textarea>
        ${IA.cargando ? `<button type="button" class="btn ia-send" data-act="ia-parar" aria-label="Parar">${ico("close")}</button>` : `<button type="submit" class="btn primary ia-send" aria-label="Enviar">${ico("arrow")}</button>`}</div>
      </form>`;
    S.mounts.push(iaAjustarAlto);
    return cab + herramientas + (IA.ajustes || sinClave ? iaAjustesHTML() : "") + `<div class="ia-conv" data-ia-conv aria-live="polite">${conv}</div>` + comp;
  }
  const iaPensando = (m) => `<span class="ia-pensando" aria-label="Pensando"><i></i><i></i><i></i></span>${m && m.aviso ? `<span class="ia-aviso">${esc(m.aviso)}</span>` : ""}`;
  function pintarRespuesta(m) {
    const i = IA.msgs.indexOf(m);
    const el = $(`[data-ia-resp="${i}"]`);
    if (!el) return;
    el.innerHTML = m.txt ? iaMarkdown(m.txt) : iaPensando(m);
    iaBajar();
  }
  // Bajar al final de la conversación. Mientras llega la respuesta solo se baja si ya estabas abajo del todo,
  // para no tirar de la pantalla si has subido a leer (en el iPhone daba saltos).
  const iaAbajo = () => window.innerHeight + window.scrollY >= doc.documentElement.scrollHeight - 140;
  function iaBajar(forzar) {
    if (!forzar && !IA.pegado) return;
    window.scrollTo(0, doc.documentElement.scrollHeight);
  }
  window.addEventListener("scroll", () => { if (S.ruta === "asistente") IA.pegado = iaAbajo(); }, { passive: true });
  function pintarChat(bajar) {
    if (S.ruta !== "asistente") return;
    const foco = doc.activeElement && doc.activeElement.hasAttribute && doc.activeElement.hasAttribute("data-ia-txt");
    const y = window.scrollY;
    render();
    // render() cambia toda la vista: se vuelve a donde estabas (o abajo, si toca)
    if (bajar === true) { IA.pegado = true; iaBajar(true); } else if (bajar && IA.pegado) iaBajar(true); else window.scrollTo(0, y);
    if (foco) { const t = $("[data-ia-txt]"); if (t) t.focus(); }
    iaAjustarAlto();
  }
  function iaAjustarAlto() { const t = $("[data-ia-txt]"); if (!t) return; t.style.height = "auto"; t.style.height = Math.min(160, t.scrollHeight + 2) + "px"; }

  Object.assign(ACT, {
    "ia-ej": (el) => iaEnviar(el.getAttribute("data-q")),
    "ia-parar": () => { if (IA.ctrl) IA.ctrl.abort(); },
    "ia-reintentar": () => {
      // quita la respuesta fallida y su pregunta, y la vuelve a enviar (con el interruptor de datos como esté ahora)
      const n = IA.msgs.length;
      if (n < 2 || !IA.msgs[n - 1].error || IA.msgs[n - 2].rol !== "user") return;
      const q = IA.msgs[n - 2].txt;
      IA.msgs.splice(n - 2, 2);
      iaEnviar(q);
    },
    "ia-nuevo": () => { if (IA.cargando && IA.ctrl) IA.ctrl.abort(); IA.msgs = []; iaGuardarChat(); render(); },
    "ia-ajustes": () => { IA.ajustes = !IA.ajustes; IA.nota = ""; render(); },
    "ia-borrar-clave": () => { LS.del(IA_K.clave); IA.nota = ""; toast("Clave quitada de este navegador"); render(); },
    "ia-guardar-clave": async () => {
      const v = ($("[data-ia-clave]") || {}).value || "";
      if (!v.trim()) { IA.nota = "Pega la clave antes de guardar."; render(); return; }
      LS.set(IA_K.clave, v.trim());
      const sel = $("[data-ia-modelo]"); if (sel && sel.value) LS.set(IA_K.modelo, sel.value);
      IA.nota = ""; IA.probando = true; render();
      try {
        const ms = await iaCargarModelos();
        if (iaModelo() !== "auto" && !ms.some((m) => m.id === iaModelo())) LS.set(IA_K.modelo, "auto");
        IA.ajustes = false;
        toast(`Clave correcta. ${ms.length} modelos disponibles`);
      } catch (e) { IA.ajustes = true; IA.nota = e.message && !/fetch/i.test(e.message) ? e.message : "No se ha podido comprobar la clave (sin conexión con Google). Se ha guardado igualmente."; }
      IA.probando = false; render();
    },
    "ia-modelos": async () => {
      IA.probando = true; render();
      try { const ms = await iaCargarModelos(); toast(`${ms.length} modelos disponibles`); IA.nota = ""; } catch (e) { IA.ajustes = true; IA.nota = e.message; }
      IA.probando = false; render();
    },
  });
  doc.addEventListener("submit", (ev) => {
    if (!ev.target.closest("[data-ia-form]")) return;
    ev.preventDefault();
    const t = $("[data-ia-txt]");
    iaEnviar(t ? t.value : IA.borrador);
  });
  doc.addEventListener("input", (ev) => {
    const t = ev.target;
    if (t.hasAttribute && t.hasAttribute("data-ia-txt")) { IA.borrador = t.value; iaAjustarAlto(); }
  });
  doc.addEventListener("change", (ev) => {
    const t = ev.target;
    if (t.hasAttribute && t.hasAttribute("data-ia-datos")) { LS.set(IA_K.datos, t.checked ? "1" : "0"); if (!IA.msgs.length) render(); return; }
    if (t.hasAttribute && t.hasAttribute("data-ia-modelo")) { LS.set(IA_K.modelo, t.value); toast(`Modelo: ${t.value}`); }
  });
  doc.addEventListener("focusin", (ev) => { if (ev.target.hasAttribute && ev.target.hasAttribute("data-ia-txt")) iaAjustarAlto(); });
  doc.addEventListener("keydown", (ev) => {
    const t = ev.target;
    if (!(t.hasAttribute && t.hasAttribute("data-ia-txt"))) return;
    // en ordenador, Intro envía y Mayúsculas+Intro hace salto de línea; en el móvil, Intro es salto de línea
    if (ev.key === "Enter" && !ev.shiftKey && !ev.isComposing && window.matchMedia("(min-width: 980px)").matches) { ev.preventDefault(); iaEnviar(t.value); }
  });

  function resetVista() { S.reg = null; S.regRes = null; S.ordDraft = null; S.importar = null; recalcular(); pintarShell(); render(true); window.scrollTo(0, 0); }
  function etiquetaMes() {
    const el = $("[data-imp-mesl]");
    if (!el) return;
    const base = S.A.base || C.mesBaseDeFecha(S.A.hoy);
    const n = Math.max(1, Math.round(C.num(S.imp.mes)) || 1);
    el.textContent = `${meses(n)} · ${C.mesLargo(C.addMonths(base, n))}`;
  }

  doc.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-act]");
    if (!el || el.disabled) return;
    const f = ACT[el.getAttribute("data-act")];
    if (f) f(el, ev);
  });
  doc.addEventListener("submit", (ev) => {
    const f = ev.target.closest("[data-form]");
    if (!f) return;
    ev.preventDefault();
    if (f.getAttribute("data-form") === "reg") guardarMedicion();
  });
  doc.addEventListener("input", (ev) => {
    const t = ev.target;
    if (t.hasAttribute("data-ysi") && S.ysi) { ysiFijar(t.getAttribute("data-ysi"), t.value); pintarYsi(); return; }
    if (t.hasAttribute("data-reg")) { S.reg.v[t.getAttribute("data-reg")] = t.value; t.classList.remove("bad"); actualizarDif(t.getAttribute("data-reg")); return; }
    if (t.hasAttribute("data-reg-nota")) { S.reg.nota = t.value; return; }
    if (t.hasAttribute("data-reg-nino") && S.reg) { S.reg.ninos = S.reg.ninos || {}; S.reg.ninos[t.getAttribute("data-reg-nino")] = t.value; return; }
    if (t.hasAttribute("data-nino") && S.nino) { const k = t.getAttribute("data-nino"); S.nino[k] = t.value; if (k === "importe" || k === "inicio") notaNino(); return; }
    if (t.hasAttribute("data-nex") && S.nex) { S.nex[t.getAttribute("data-nex")] = t.value; validarExtraNino(); return; }
    if (t.hasAttribute("data-trf") && S.trf) { S.trf[t.getAttribute("data-trf")] = t.value; notaTransferencia(); return; }
    if (t.hasAttribute("data-cg-k") && S.cg) { S.cg.cuentas[t.getAttribute("data-cg-k")] = t.value; notaComoVoy(); return; }
    if (t.hasAttribute("data-reg-nom") && S.reg) { const m = t.getAttribute("data-reg-nom"); S.reg.nom[m] = t.value; const el = $(`[data-nom-dif="${m}"]`); if (el) el.textContent = difNomTxt(m, C.nominaEsperada(S.datos, S.reg.fecha)); refrescarEsperados(); return; }
    if (t.hasAttribute("data-imp") && S.imp) {
      const k = t.getAttribute("data-imp");
      S.imp[k] = t.value;
      if (k === "importe" || k === "fecha") { proponer(); pintarOrigen(); }
      else if (k === "mes") { etiquetaMes(); proponer(); pintarOrigen(); }
      else actualizarReparto();
      return;
    }
    if (t.hasAttribute("data-pr-rl") && S.pagaRep) { S.pagaRep.reparto[Number(t.getAttribute("data-pr-rl"))].importe = t.value; notaRepPaga(); return; }
    if (t.hasAttribute("data-ing-rl") && S.ing) { S.ing.reparto[Number(t.getAttribute("data-ing-rl"))].importe = t.value; S.ing.repManual = true; actualizarIngUI(); return; }
    if (t.hasAttribute("data-ing") && S.ing) {
      const k = t.getAttribute("data-ing");
      S.ing[k] = t.value;
      if (k === "importe") { if (!S.ing.repManual) { proponerIng(); pintarRepIng(); } else actualizarIngUI(); return; }
      if (k === "cadaMeses") { refrescarIng(); return; }
      if (k === "mes") { const el = $("[data-ing-mesl]"); const n = Math.max(1, Math.round(C.num(t.value)) || 1); if (el) el.textContent = `${meses(n)} · ${C.mesLargo(C.addMonths(C.ymDe(S.A.hoy), n))}`; }
      validarIng();
      return;
    }
    if (t.hasAttribute("data-meta") && S.meta) {
      const k = t.getAttribute("data-meta");
      S.meta[k] = k === "mes" || k === "anio" ? Number(t.value) : t.value;
      if (k === "precio") { const v = C.num(t.value); S.meta.importe = v > 0 ? fmtIn(Math.round(v * PCT_PISO)) : ""; const imp = $("[data-meta=importe]"); if (imp) imp.value = S.meta.importe; }
      previsualizarMeta();
      return;
    }
    if (t.hasAttribute("data-org") && S.imp) { S.imp.origen[Number(t.getAttribute("data-org"))].importe = t.value; actualizarReparto(); return; }
    if (t.hasAttribute("data-anx-rep") && S.anx) {
      const [f, k] = t.getAttribute("data-anx-rep").split(":");
      const X = S.anx;
      const o = X.vals.porcentajesCapacidadAhorro[f];
      const ks = CLAVES_FASE[f];
      const cap = capacidadFase(X.vals, f);
      const raw = String(t.value).trim();
      let pct = raw === "" ? 0 : X.modo[f] === "p" ? C.num(raw) : cap > 0 ? (C.num(raw) / cap) * 100 : 0;
      const otros = ks.slice(0, -1).filter((x) => x !== k).reduce((a, x) => a + C.num(o[x]), 0);
      const max = Math.max(0, 100 - otros);
      let ajustado = null;
      if (pct > max + 1e-9) { pct = max; ajustado = { f, k, pct }; t.value = X.modo[f] === "p" ? fmtPct(pct) : fmtIn(Math.round((cap * pct) / 100)); }
      o[k] = Math.max(0, Math.round(pct * 100) / 100);
      validarAnexo(ajustado);
      return;
    }
    if (t.hasAttribute("data-anx") && S.anx) { const ty = t.getAttribute("data-t"); setP(S.anx.vals, t.getAttribute("data-anx"), ty === "t" ? t.value : C.num(t.value)); validarAnexo(); return; }
    if ((t.hasAttribute("data-pg-mes") || t.hasAttribute("data-pg-imp")) && S.anx) {
      const [m, i] = (t.getAttribute("data-pg-mes") || t.getAttribute("data-pg-imp")).split(":");
      const pe = S.anx.vals.pagasExtra;
      const x = (m === "A" ? pe.miembroA : pe.miembroB)[Number(i)];
      if (t.hasAttribute("data-pg-mes")) x.mes = Number(t.value); else x.importe = C.num(t.value);
      validarAnexo();
      return;
    }
    if (t.hasAttribute("data-pg-pct") && S.anx) { S.anx.vals.pagasExtra.personalPct = Math.min(100, Math.max(0, C.num(t.value))); return; }
    if (t.hasAttribute("data-anx-vig") && S.anx) { S.anx.vigenteDesde = t.value; validarAnexo(); return; }
    if (t.hasAttribute("data-anx-mot") && S.anx) { S.anx.motivo = t.value; validarAnexo(); return; }
    if (t.hasAttribute("data-est") && S.estEdit) { S.estEdit.v[t.getAttribute("data-est")] = t.value; return; }
    if (t.hasAttribute("data-est-nota") && S.estEdit) { S.estEdit.nota = t.value; return; }
    if (t.hasAttribute("data-est-nino") && S.estEdit) { S.estEdit.ninos[t.getAttribute("data-est-nino")] = t.value; return; }
    if (t.hasAttribute("data-est-nom") && S.estEdit) { S.estEdit.nom[t.getAttribute("data-est-nom")] = t.value; return; }
    if (t.hasAttribute("data-est-fecha") && S.estEdit) { S.estEdit.fecha = t.value; return; }
    if (t.hasAttribute("data-dom") && S.dom) { const k = t.getAttribute("data-dom"); S.dom[k] = k === "cadaMeses" || k === "primerMes" ? Number(t.value) : t.value; notaDom(); return; }
    if (t.hasAttribute("data-ord")) { S.ordDraft[t.getAttribute("data-ord")] = t.value; return; }
    if (t.hasAttribute("data-pegar")) { S.pegado = t.value; return; }
    if (t.getAttribute("data-ajuste") === "quien") { S.ui.quien = t.value; guardarUI(); return; }
  });
  doc.addEventListener("change", (ev) => {
    const t = ev.target;
    if (t.hasAttribute("data-ah-rango")) { const caja = t.closest(".ah-rango"); const nuevo = {}; $$("[data-ah-rango]", caja).forEach((x) => { if (x.value) nuevo[x.getAttribute("data-ah-rango")] = x.value; }); S.ui.ah = Object.assign({}, S.ui.ah, nuevo); guardarUI(); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    if (t.hasAttribute("data-ysi-chk") && S.ysi) { ysiFijar(t.getAttribute("data-ysi-chk"), t.checked); pintarYsi(); return; }
    if (t.hasAttribute("data-ysi-sel") && S.ysi) { ysiFijar(t.getAttribute("data-ysi-sel"), t.value); pintarYsi(); return; }
    if (t.hasAttribute("data-ysi") && S.ysi) { ysiFijar(t.getAttribute("data-ysi"), t.value); pintarYsi(); return; }
    if (t.hasAttribute("data-banco")) { const k = t.getAttribute("data-banco"); const v = String(t.value).replace(/\s+/g, " ").trim().slice(0, 30); cambiar((d) => { d.ajustes.bancos = Object.assign({}, d.ajustes.bancos || {}); if (v && v !== C.BANCOS_DEF[k]) d.ajustes.bancos[k] = v; else delete d.ajustes.bancos[k]; if (!Object.keys(d.ajustes.bancos).length) delete d.ajustes.bancos; }, `Banco: ${v || C.BANCOS_DEF[k]}`); return; }
    if (t.hasAttribute("data-interes")) { const f = t.getAttribute("data-interes"); const raw = String(t.value).trim(); const n = raw === "" ? 0 : Math.min(20, Math.max(0, C.num(raw))); cambiar((d) => { d.ajustes.intereses = Object.assign({}, d.ajustes.intereses || {}); if (n > 0) d.ajustes.intereses[f] = n; else delete d.ajustes.intereses[f]; if (!Object.keys(d.ajustes.intereses).length) delete d.ajustes.intereses; }, n > 0 ? `Interés: ${String(n).replace(".", ",")} % bruto` : "Sin interés"); return; }
    if (t.getAttribute("data-cg") === "fecha" && S.cg) { S.cg.fecha = t.value || hoyVista(); const c = $("[data-cg-cuerpo]"); if (c) c.innerHTML = htmlComoVoy(); notaComoVoy(); return; }
    if (t.hasAttribute("data-cg-rec") && S.cg) { const id = t.getAttribute("data-cg-rec"); S.cg.noCobrados = S.cg.noCobrados.filter((x) => x !== id); if (!t.checked) S.cg.noCobrados.push(id); const c = $("[data-cg-cuerpo]"); if (c) { const y = c.closest(".sheet-b").scrollTop; c.innerHTML = htmlComoVoy(); c.closest(".sheet-b").scrollTop = y; } notaComoVoy(); return; }
    if (t.hasAttribute("data-cg-nom") && S.cg) { const m = t.getAttribute("data-cg-nom"); if (t.checked) S.cg.nomina[m] = true; else delete S.cg.nomina[m]; const c = $("[data-cg-cuerpo]"); if (c) { const y = c.closest(".sheet-b").scrollTop; c.innerHTML = htmlComoVoy(); c.closest(".sheet-b").scrollTop = y; } notaComoVoy(); return; }
    if (t.hasAttribute("data-trf-sel") && S.trf) { S.trf[t.getAttribute("data-trf-sel")] = t.value; notaTransferencia(); return; }
    if (t.hasAttribute("data-nex-sel") && S.nex) { S.nex[t.getAttribute("data-nex-sel")] = t.value; validarExtraNino(); return; }
    if (t.hasAttribute("data-f-txt")) { const [k, c] = t.getAttribute("data-f-txt").split("."); filtro(k)[c] = String(t.value).trim().slice(0, 60); guardarUI(); render(); return; }
    if (t.hasAttribute("data-f-in")) { const [k, c] = t.getAttribute("data-f-in").split("."); const v = String(t.value).trim(); filtro(k)[c] = v === "" ? "" : String(C.num(v)); guardarUI(); render(); return; }
    if (t.hasAttribute("data-reg-fecha")) { S.reg.fecha = t.value || hoyVista(); S.reg.noMovidos = null; S.reg.nom = null; S.reg.pagas = null; render(); return; }
    if (t.hasAttribute("data-viaje")) { viajar(t.value || null); return; }
    if (t.hasAttribute("data-pr-add") && S.pagaRep && t.value) {
      const X = S.pagaRep;
      const suma = C.r2(X.reparto.reduce((a, l) => a + C.num(l.importe), 0));
      X.reparto.push({ destino: t.value, importe: fmtIn(Math.max(0, C.r2(X.total - suma))) });
      pintarRepPaga();
      return;
    }
    if (t.hasAttribute("data-ing-radd") && S.ing && t.value) {
      const tot = C.r2(C.num(S.ing.importe));
      const suma = C.r2(S.ing.reparto.reduce((a, l) => a + C.num(l.importe), 0));
      S.ing.reparto.push({ destino: t.value, importe: fmtIn(Math.max(0, C.r2(tot - suma))) });
      S.ing.repManual = true;
      pintarRepIng();
      return;
    }
    if (t.hasAttribute("data-org-add") && S.imp && t.value) {
      const tot = C.r2(C.num(S.imp.importe));
      const suma = C.r2(S.imp.origen.reduce((a, o) => a + C.num(o.importe), 0));
      S.imp.origen.push({ cuenta: t.value, importe: fmtIn(Math.max(0, C.r2(tot - suma))) });
      pintarOrigen();
      return;
    }
    if (t.hasAttribute("data-esc")) { const k = t.getAttribute("data-esc"); const cur = C.escenarioInversion(S.datos); const n = C.num(t.value); if (!isFinite(n) || String(t.value).trim() === "") return; cambiar((d) => (d.ajustes.escenarioInversion = Object.assign({ perfil: "personal", rentabilidad: cur.rentabilidad, volatilidad: cur.volatilidad }, { perfil: "personal", [k]: Math.max(k === "volatilidad" ? 0 : -20, Math.min(30, n)) })), "Supuestos de inversión actualizados"); return; }
    if (t.getAttribute("data-ajuste") === "techo") { const raw = String(t.value).trim(); const n = raw === "" ? null : C.r2(C.num(raw)); cambiar((d) => (d.ajustes.techoObjetivos = n > 0 ? n : null), n > 0 ? `Techo de Objetivos: ${eur(n)}` : "Objetivos sin techo"); return; }
    if (t.getAttribute("data-ajuste") === "margen") { const n = Math.min(100, Math.max(0, C.num(t.value))); cambiar((d) => (d.ajustes.margenAproximados = n), `Margen de recibos aproximados: ${String(n).replace(".", ",")} %`); return; }
    if (t.getAttribute("data-ajuste") === "meses") { const n = Number(t.value); cambiar((d) => (d.ajustes.mesesAProyectar = n), `Previsión a ${n} meses`); return; }
    if (t.hasAttribute("data-file-rapido") && t.files && t.files[0]) {
      const file = t.files[0];
      const fr = new FileReader();
      fr.onload = () => abrirRapido(String(fr.result || ""), file.name);
      fr.onerror = () => toast("No se pudo leer el archivo");
      fr.readAsText(file);
      t.value = "";
      return;
    }
    if (t.hasAttribute("data-file") && t.files && t.files[0]) {
      const file = t.files[0];
      const fr = new FileReader();
      fr.onload = () => { prepararImport(String(fr.result || ""), file.name); if (S.importar) S.importar.archivo = true; };
      fr.onerror = () => { S.importar = { error: "No se pudo leer el archivo." }; render(); };
      fr.readAsText(file);
      t.value = "";
    }
  });
  doc.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && sheetState) cerrarSheet(); });
  doc.addEventListener("pointerdown", (ev) => {
    const tg = ev.target.closest("[data-tip]");
    if (tg) { mostrarHtip(tg); return; }
    ocultarHtip();
    if (!ev.target.closest(".fig")) $$(".fig").forEach((f) => f._geo && f._geo.show(-1));
  });
  doc.addEventListener("pointerover", (ev) => { if (ev.pointerType !== "mouse") return; const tg = ev.target.closest("[data-tip]"); if (tg) mostrarHtip(tg); });
  doc.addEventListener("pointerout", (ev) => { if (ev.pointerType !== "mouse") return; const tg = ev.target.closest("[data-tip]"); if (tg && !tg.contains(ev.relatedTarget)) ocultarHtip(); });
  doc.addEventListener("focusin", (ev) => { const tg = ev.target.closest && ev.target.closest("[data-tip]"); if (tg) mostrarHtip(tg); });
  doc.addEventListener("focusout", (ev) => { if (ev.target.closest && ev.target.closest("[data-tip]")) ocultarHtip(); });
  window.addEventListener("scroll", ocultarHtip, { passive: true });
  window.addEventListener("hashchange", () => { const r = rutaHash(); if (r !== S.ruta) ir(r); });

  /* ================= DISEÑO NUEVO (simplificado) =================
   * Desde el 29 nov 2026 es el único diseño (la versión original se quitó). Mismos datos, mismo motor y las mismas pantallas
   * de siempre por debajo: cambia la organización (Hoy · Mi mes · Apuntar · Ahorros · Ajustes), las palabras
   * y cuánto se ve (vista sencilla o completa, guardada en este navegador).
   */
  const completa = () => S.ui.vista === "completa";
  const GRUPO_NAV = { hoy: ["hoy", "resumen"], mimes: ["mimes", "este-mes", "cierre", "registrar"], ahorros: ["ahorros", "metas", "ninos", "patrimonio", "ahorro", "extraordinarios", "ysi"], ajustes: ["ajustes", "configuracion", "datos", "asistente", "aj-guardado", "aj-avisos", "aj-bloqueo"] };
  const grupoDe = (r) => Object.keys(GRUPO_NAV).find((g) => GRUPO_NAV[g].includes(r)) || r;
  const ETAPA = (A) => {
    const F = E.FASES;
    if (A.fase === F.FASE1) return { n: 1, t: "Llenar los colchones y la hucha de emergencia" };
    if (A.fase === F.FASE2) return { n: 2, t: "Llenar la hucha de emergencia" };
    if (A.fase === F.REPOSICION_FASE3) return { n: 3, t: "Reponer un colchón" };
    return { n: 3, t: "Ahorrar para metas e invertir" };
  };
  const QUE_ = () => ({
    huchas: ["Las huchas", `Vuestro ahorro está repartido en cinco huchas: un colchón para cada uno (sus imprevistos), la hucha de emergencia (imprevistos serios de la familia), Metas (vacaciones, coche, casa) e Inversión (largo plazo, en bolsa). La suma es vuestro patrimonio. Las cuentas de ${BN.d} son para gastar y no cuentan.`],
    etapas: ["Las etapas", "El ahorro de cada mes se reparte con un orden. Etapa 1: primero los colchones de cada uno y la hucha de emergencia. Etapa 2: solo falta la de emergencia. Etapa 3: todo lleno, el ahorro va a metas e inversión. La app cambia de etapa sola y os avisa si hay que cambiar alguna transferencia."],
    mes: ["La rutina del mes", `Llegan las nóminas; los días 2 y 3 el banco hace las transferencias automáticas; el día 4 repartís el ahorro en ${BN.c} y ${BN.m}; y el día 5 hacéis la foto de saldos y cerráis el mes. El calendario de «Mi mes» lo marca día a día: tocad un día para ver qué toca, y el día 5 os lleva al cierre.`],
    foto: ["La foto de saldos", "Una vez al mes (el día 5) se apunta lo que hay en cada hucha y en cada cuenta para gastar. Junto a cada una sale lo esperado: si coincide, perfecto; si no, ha pasado algo que la app no sabe (un gasto o un ingreso extra) y os ayuda a apuntarlo."],
    sobra: ["Lo que sobra", "Cada cuenta para gastar tiene un límite. Si al hacer la foto hay más, lo que sobra se pasa a una hucha (la que toque según la etapa). La app os dice cuánto y adónde."],
    reglas: ["Nuestras reglas", "Lo que cobra cada uno, lo que cuesta la casa, el dinero que se queda cada uno y lo que debe tener cada hucha. Con eso la app calcula cuánto ahorráis y cómo repartirlo. Si algo cambia (una subida de sueldo), se crea una versión nueva y lo anterior se conserva."],
    ciclo: CG_QUE(),
    vista: ["Vista sencilla o completa", "Las dos tienen las mismas funciones y los mismos datos. La sencilla enseña lo de cada día y cada mes y esconde lo avanzado tras «Ver detalle». La completa lo enseña todo desplegado. Se elige en cada móvil."],
  });
  const queBtn = (k, t) => `<button type="button" class="nv-que" data-act="nv-que" data-k="${k}">${ico("info")}${t || "¿Qué es esto?"}</button>`;
  const nvFold = (t, body, open) => `<details class="fold nv-fold"${open ? " open" : ""}><summary>${ico("chev")}${t}</summary><div class="fold-b">${body}</div></details>`;
  const pasoHTML = (estado, dia, tit, det, extra) => `<div class="nv-paso ${estado}"><span class="nv-mark" aria-hidden="true">${estado === "ok" ? ico("check") : ""}</span><div class="nv-paso-b"><span class="nv-dia">${dia}</span><b>${tit}</b>${det ? `<span class="nv-det">${det}</span>` : ""}${extra || ""}</div></div>`;

  /* ---------- Hoy ---------- */
  function lineaMetas(A, max) {
    const M = A.metas;
    if (!M) return "";
    const prox = M.porMeta.filter((x) => x.proxima).sort((a, b) => a.proxima.mes.localeCompare(b.proxima.mes)).slice(0, max);
    return prox.map((x) => `<div class="nv-fila"><span>${esc(x.meta.nombre)}<small>${esc(C.mesLargo(x.proxima.mes))}</small></span><span class="num">${eur(x.meta.importe)}<small class="${x.proxima.llega ? "delta-pos" : "delta-neg"}">${x.proxima.llega ? "Llega a tiempo" : `Faltarán ${eur(x.proxima.falta)}`}</small></span></div>`).join("");
  }
  function loQueToca(A) {
    const pend = mesesSinCerrar();
    if (pend.length) return { t: `Cerrar ${nombreMes(pend[0])}`, s: "Ese mes quedó sin cerrar. Solo hace falta su foto de saldos.", btn: `<button type="button" class="btn primary block" data-act="cierre-mes" data-m="${esc(pend[0])}">Cerrarlo ahora</button>` };
    const mes = mesActualCierre();
    const X = pasosCierre(mes);
    const cerrado = X.est && X.est.cierre;
    const abierto = !cerrado && (X.est || C.diaDe(hoyVista()) >= 5 || mes < C.ymDe(hoyVista()));
    if (abierto) {
      const hechos = X.pasos.filter((p) => p.hecho).length;
      return { t: `Día 5: cerrar ${nombreMes(mes)}`, s: X.est ? `Foto de saldos hecha. ${hechos} de ${X.pasos.length} pasos.` : "Primero la foto de saldos: apuntad lo que hay en cada hucha y cada cuenta. Después la app os dice qué mover. Unos 10 minutos.", btn: `<button type="button" class="btn primary block" data-act="cierre-mes" data-m="">${hechos ? "Seguir" : "Empezar"}</button>` };
    }
    const cal = calendarioMes();
    const sig = cal.items.find((it) => !it.hecho && Number.isInteger(it.k));
    if (!sig) return { t: "Todo hecho este mes", s: "No hay nada pendiente. El próximo paso llega con la nómina.", btn: "" };
    const ver = `<button type="button" class="btn primary block" data-act="ir" data-r="mimes">Ver mi mes</button>`;
    if (sig.k === 4) return { t: "Día 4: repartir el ahorro en sus huchas", s: `El dinero ya está en ${BN.c}${A.ordenesComun ? ` (a ${BN.m} llega ya separado)` : ""}. Movedlo a cada hucha con los importes de «Mi mes».`, btn: ver };
    if (sig.k === 2 || sig.k === 3) return { t: `Día ${sig.k}: transferencias automáticas`, s: cal.cmp.hayConf && cal.nCamb ? `Antes, cambiad ${cal.nCamb} ${plural(cal.nCamb, "transferencia", "transferencias")} en ${BN.d}.` : "Las hace el banco solo. No tenéis que hacer nada.", btn: ver };
    if (sig.k === 0) return { t: "Llega la nómina", s: "No hay que hacer nada. Después vienen las transferencias automáticas.", btn: ver };
    return { t: sig.t, s: sig.s || "", btn: ver };
  }
  function vHoy() {
    const A = S.A;
    if (A.vacio) return vVacio();
    const N = A.nombres;
    const P = A.params;
    const toca = enViaje() ? null : loQueToca(A);
    const et = ETAPA(A);
    const fi = A.faseInfo;
    const hito = A.proximoHito;
    // lo que ya dice «Lo que toca ahora» no se repite en los avisos
    const avisos = (A.avisos || []).filter((a) => a.nivel !== "ok" && !(toca && a.ruta === "registrar"));
    const tocaHTML = toca ? `<section class="card nv-toca hoy-toca"><p class="kicker">Lo que toca ahora</p><h2 class="h2">${esc(toca.t)}</h2><p class="sub">${esc(toca.s)}</p>${toca.btn}${/cerrar|Cerrar/.test(toca.t) ? "" : `<button type="button" class="btn small nv-sec" data-act="ir" data-r="registrar">Anotar los saldos de hoy</button>`}</section>` : "";
    const cifras = `<div class="nv-cifras"><div class="card"><span class="lbl">Tenéis en las huchas</span><b class="num">${eur(A.patrimonio)}</b></div><div class="card"><span class="lbl">Ahorráis cada mes</span><b class="num">${eur(A.capacidad)}</b></div></div>`;
    const barraEt = fi.meta ? `<div class="nv-fila"><span>${fi.n === 2 || (fi.n === 1 && A.objetivoEmergencia) ? "Hucha de emergencia" : "Colchones"}</span><b class="num">${eur(fi.n === 1 ? A.ini.saldos.fondoEmergencia : fi.actual)} de ${eur(fi.n === 1 ? A.objetivoEmergencia : fi.meta)}</b></div>${meter(fi.n === 1 ? (A.objetivoEmergencia ? A.ini.saldos.fondoEmergencia / A.objetivoEmergencia : 0) : fi.progreso, fi.n === 3 ? GR.personales.c : GR.emergencia.c)}` : "";
    const etapa = `<section class="card"><div class="nv-fila"><span class="kicker" style="margin:0">Etapa ${et.n} de 3</span>${hito ? `<span class="sub" style="margin:0">${esc(hito.nombre)}: ${esc(C.mesLargo(hito.mes))}</span>` : ""}</div><h2 class="h2">${esc(et.t)}</h2>${barraEt}${A.fase === E.FASES.FASE3 ? "" : `<p class="sub">La hucha de emergencia cubre ${fmt1(A.cobertura)} meses de vuestros gastos; la meta son ${A.coberturaObjetivo}.</p>`}${queBtn("etapas")}</section>`;
    // cada aviso, plegado con su título: se ven todos de un vistazo y se abre el que interese
    const maxAv = completa() ? 8 : 4;
    const av = avisos.length ? `<section class="card hoy-avisos">${cardHead("Avisos", `${avisos.length} para revisar. Tocad uno para ver qué hacer.`)}<div>${avisos.slice(0, maxAv).map(avisoPlegado).join("")}</div>${avisos.length > maxAv + 1 ? nvFold(`Ver los otros ${avisos.length - maxAv}`, avisos.slice(maxAv).map((a, i) => avisoPlegado(a, i + maxAv)).join("")) : avisos.slice(maxAv).map((a, i) => avisoPlegado(a, i + maxAv)).join("")}</section>` : "";
    const extra = completa() ? `<section class="card">${cardHead("Todo de un vistazo", "El resumen detallado de siempre: plan frente a real, bolsa, recibos, lo que sobró…")}<button type="button" class="btn" data-act="ir" data-r="resumen">Ver el resumen completo</button></section>` : "";
    const ymH = C.ymDe(A.hoy);
    const recH = S.datos.domiciliaciones.length ? C.recibosMes(S.datos, ymH) : [];
    const recTot = C.r2(recH.reduce((a, x) => a + x.importe, 0));
    const recPend = C.r2(recH.filter((x) => x.dia > C.diaDe(A.hoy)).reduce((a, x) => a + x.importe, 0));
    const recAprox = recH.some((x) => x.importeTipo === "aproximado");
    // el mes que viene frente a la media de un año (los recibos de cada varios meses cargan unos meses más que otros)
    const totRec = (ym) => C.r2(C.recibosMes(S.datos, ym).reduce((a, x) => a + x.importe, 0));
    const ymSig = C.addMonths(ymH, 1);
    const recSig = S.datos.domiciliaciones.length ? totRec(ymSig) : 0;
    const recMedia = S.datos.domiciliaciones.length ? C.r2(Array.from({ length: 12 }, (_, i) => totRec(C.addMonths(ymH, i))).reduce((a, x) => a + x, 0) / 12) : 0;
    const recSigAlto = recSig > recMedia + 0.5;
    const recibosCard = S.datos.domiciliaciones.length ? `<button type="button" class="card nv-recibos" data-act="hoy-recibos" data-mes="${ymH}"><div class="nv-fila"><span class="kicker" style="margin:0">Recibos · ${esc(C.mesLargo(ymH).split(" de ")[0])}</span>${ico("chev")}</div><div class="nv-fila"><b class="num h2" style="margin:0">${recAprox ? "≈ " : ""}${eur(recTot)}</b><span class="sub" style="margin:0">${recPend > 0 ? `quedan ${recAprox ? "≈ " : ""}${eur(recPend)}` : "ya cobrados todos"}</span></div><div class="nv-rec-sig">En ${esc(C.mesLargo(ymSig).split(" de ")[0])}: <b class="num ${recSigAlto ? "delta-neg" : ""}">${eur(recSig)}</b> · la media es ${eur(recMedia)} al mes</div></button>` : "";
    const caja = (cls, html) => (html ? `<div class="stack-l ${cls}">${html}</div>` : "");
    // móvil: una columna (toca → para gastar y plan → avisos → cifras, recibos y etapa → gasto por cuenta). Ordenador: dos.
    return head("", `Hola, ${esc(N.A)} y ${esc(N.B)}`, `${capital(DIAS_L[new Date(`${A.hoy}T12:00:00Z`).getUTCDay()])}, ${C.fechaLarga(A.hoy)}`) + `<div class="hoy-lay"><div class="hoy-col">${avHoyHTML()}${syLlegadosHoyHTML()}${tocaHTML}<div class="hoy-dos">${cardCiclo(true)}${cardFrentePlan()}</div>${av}${caja("hoy-fin", cardGastoCuentas())}</div><div class="hoy-col">${caja("hoy-lado", cifras + recibosCard + etapa)}${caja("hoy-fin", extra)}</div></div>`;
  }

  /* ---------- Guía de cada pantalla (botón «?» de arriba) ---------- */
  // Capa casi negra con un hueco que enseña cada apartado, una tarjeta con la explicación y «Siguiente».
  // Al pasar de apartado, el hueco y la tarjeta se mueven en medio segundo.
  const GU = { pasos: [], i: 0, el: null, tecla: null };
  const guVisible = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== "hidden"; };
  /** La tarjeta de la vista cuyo título o rótulo empieza por `txt` */
  const guCard = (txt) => [...$$("#view .card")].find((c) => { const h = c.querySelector("h2, h3, .h2, .kicker, .card-t"); return h && h.textContent.trim().toLowerCase().startsWith(txt.toLowerCase()); });
  const guDia = (sel) => { const x = $(`#view .cal-g ${sel}`); return x ? x.closest(".cal-d") : null; };
  const GUIA = {
    hoy: () => [
      [".page-head", "Hoy", "Lo primero al abrir la app: lo que toca y cómo vais."],
      [".nv-toca", "Lo que toca ahora", "El siguiente paso del mes, con su botón. Cuando no hay nada que hacer, no sale."],
      [".cg-card", "Para gastar este ciclo", "Cuánto podéis gastar hasta el día 5 en las cuentas del día a día, sin gastar lo de los recibos que faltan. Sale de lo que anotáis en «¿Cómo voy?» y de la foto del día 5."],
      [".nv-cifras", "Vuestros números", "Lo que tenéis en las huchas y lo que ahorráis cada mes con vuestras reglas."],
      [".nv-recibos", "Recibos", "Lo que se cobra este mes y lo que queda. Debajo, el mes que viene: en rojo si pasa de la media. Tocad para ver la lista."],
      [() => guCard("Etapa"), "La etapa del ahorro", "En qué etapa está vuestro ahorro y cuánto falta para la siguiente."],
      [() => guCard("Avisos"), "Avisos", "Lo que conviene revisar: transferencias que cambian, recibos que no son de cada mes… Cada aviso dice qué hacer."],
      [() => ($("#g-gasto") ? $("#g-gasto").closest(".card") : guCard("¿Os llega")), "¿Os llega el dinero?", "Mes a mes y cuenta a cuenta: lo que había para gastar y lo gastado. Verde si cupo, rojo si os pasasteis. Sale cuando hay dos fotos de saldos seguidas."],
      [() => (guVisible($(".tabbar")) ? $(".tabbar") : $(".side")), "Para moveros", "Hoy, Mi mes, el botón + para apuntar lo que pase y Ahorros y Ajustes."],
      [() => [...$$(".pill-ia")].find(guVisible), "El asistente", "Preguntadle cómo se hace algo o por vuestras cifras."],
      [() => [...$$(".pill-guia")].find(guVisible), "Esta guía", "Está en todas las pantallas: tocad el interrogante cuando tengáis dudas."],
    ],
    mimes: () => [
      [".page-head", "Mi mes", "El mes en un calendario: lo que pasa cada día y lo que tenéis que hacer."],
      [".mm-toca", "Hoy toca", "El siguiente paso, con su botón: repartir el ahorro, cerrar el mes o anotar «¿Cómo voy?»."],
      [".cal-h", "El mes", "Con las flechas pasáis de mes. Cada vez que volvéis a esta pantalla sale el mes en curso."],
      [".cal-prev", "Previsto, sin día", "Gastos e ingresos previstos para ese mes. Tocad uno para cambiarlo."],
      [".cal-g", "Cada día, sus marcas", "Nómina, transferencias, reparto del día 4, cierre del día 5, recibos, gastos e ingresos extra, fotos de saldos y «¿Cómo voy?»."],
      [() => guDia(".cal-rec"), "Recibos", "Si hay varios el mismo día, se suman. El color es el de la cuenta que más paga; en las personales, con la inicial."],
      [() => guDia(".cal-x.neg"), "Gastos extra", "En rojo, con un cuadrado del color de la cuenta de la que salió el dinero."],
      [() => guDia(".cal-x.pos"), "Ingresos extra", "En verde, con el color de la cuenta en la que entró."],
      [() => guDia(".cal-trf"), "Transferencias apuntadas", "Las flechas rojas son las que apuntáis vosotros; las grises, las automáticas del banco."],
      [() => guDia(".ctl3"), "¿Cómo voy?", "Un punto por cuenta: la Común y luego cada uno. Verde, hay margen o vais en plan; rojo, hay que frenar; gris, no se anotó."],
      [() => $("#view .cal-d.hoy") || $("#view .cal-d"), "Tocad un día", "Veis lo que pasa y lo podéis cambiar. Abajo, «Añadir algo este día»: «¿Cómo voy?», un recibo, un gasto, un ingreso o una transferencia. El día 5 os lleva al cierre."],
      [".cal-ley-d", "Qué significa cada marca", "La leyenda, plegada. Tocad para abrirla."],
      ['.mm-lay [data-r="registrar"]', "Foto de saldos", "La foto completa de todas las cuentas y huchas, la del día 5."],
      [() => guCard("Tus transferencias") || guCard("Transferencias"), "Transferencias automáticas", "Las que hace el banco cada mes, y si hay que cambiar alguna."],
    ],
    ahorros: () => [[".nv-chips", "Ahorros", "Cinco apartados: huchas, metas, niños, evolución y movimientos."]],
    ajustes: () => [
      [".page-head", "Ajustes", "Vuestras reglas y cómo queréis ver la app."],
      ["#sec-aspecto", "Aspecto", "Cuánto queréis ver (sencilla o completa), claro u oscuro y cinco estilos. Cada uno elige el suyo en su móvil."],
      [() => guCard("Lo de la familia"), "Lo de la familia", "Vuestras reglas, recibos, transferencias automáticas, bancos, «¿Y si…?» y copias."],
      [() => guCard("Este móvil"), "Este móvil", "Guardado automático, avisos y Face ID. Solo para este móvil."],
      [() => guCard("Ayuda"), "Ayuda", "Repetir la bienvenida, el asistente y los ajustes avanzados."],
    ],
    registrar: () => [
      [".page-head", "Foto de saldos", "Una vez al mes, el día 5: lo que hay en cada cuenta y hucha. La app lo compara con lo esperado."],
      [".reg-main", "Los saldos", "Escribid lo que hay hoy en cada banco. Al lado sale lo esperado."],
      [".reg-aside", "Lo apuntado desde la última foto", "Gastos, ingresos y transferencias que explican las diferencias."],
    ],
    cierre: () => [
      [".page-head", "Cierre del mes", "Unos diez minutos el día 5."],
      [".cierre-pasos", "Cinco pasos", "Saldos, mover dinero, transferencias, metas y gastos, y cerrar."],
      [".cierre-paso", "El paso de ahora", "Haced lo que pide y pasad al siguiente."],
    ],
    asistente: () => [
      [".page-head", "Asistente", "Os explica la app y, si lo activáis, responde con vuestras cifras."],
      [".ia-aj", "Ajustes del asistente", "Qué ve de vuestros datos y la clave."],
      [".ia-comp", "Vuestra pregunta", "Escribidla aquí."],
    ],
  };
  /** Pasos de la pantalla actual: los propios y, para el resto, la cabecera y cada tarjeta */
  function pasosGuia(r) {
    const def = GUIA[r] ? GUIA[r]() : [];
    const out = [];
    const ya = new Set();
    const meter = (el, t, x) => { if (!el || ya.has(el) || !guVisible(el)) return; ya.add(el); out.push({ el, t, x }); };
    def.forEach(([sel, t, x]) => meter(typeof sel === "function" ? sel() : $(sel), t, x));
    // resto de pantallas (y lo de Ahorros): cabecera y tarjetas, con su propio título y explicación
    if (!GUIA[r] || r === "ahorros") {
      const h = $("#view .page-head");
      if (h) meter(h, (h.querySelector("h1") || h).textContent.trim().slice(0, 80), (h.querySelector(".lede") || h.querySelector(".kicker") || { textContent: "Así es esta pantalla." }).textContent.trim().slice(0, 200));
      [...$$("#view .card")].filter((c) => !c.parentElement.closest(".card")).slice(0, 9).forEach((c) => {
        const tt = c.querySelector("h2, h3, .h2, .kicker, .lbl");
        if (!tt || !tt.textContent.trim()) return;
        const x = c.querySelector(".sub, .lede, p:not(.kicker)");
        meter(c, tt.textContent.trim().slice(0, 80), x && x.textContent.trim() ? x.textContent.trim().replace(/\s+/g, " ").slice(0, 220) : "Tocad para ver más.");
      });
    }
    return out;
  }
  function guiaAbrir() {
    if (GU.el) return;
    cerrarSheet(true);
    GU.pasos = pasosGuia(S.ruta);
    if (!GU.pasos.length) { toast("Esta pantalla no tiene guía"); return; }
    const o = doc.createElement("div");
    o.className = "tour sin-trans";
    o.setAttribute("role", "dialog");
    o.setAttribute("aria-modal", "true");
    o.setAttribute("aria-label", "Guía de la pantalla");
    o.innerHTML = `<div class="tour-hole"></div><div class="tour-box"><p class="tour-n"></p><h3 class="tour-t"></h3><p class="tour-x"></p><div class="tour-b"><button type="button" class="btn small ghost" data-act="guia-fin">Salir</button><span class="sp"></span><button type="button" class="btn small" data-act="guia-ant">Anterior</button><button type="button" class="btn small primary" data-act="guia-sig">Siguiente</button></div></div>`;
    o.addEventListener("wheel", (e) => e.preventDefault(), { passive: false });
    o.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
    doc.body.appendChild(o);
    GU.el = o;
    GU.tecla = (e) => { if (e.key === "Escape") guiaCerrar(); else if (e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); guiaPaso(GU.i + 1); } else if (e.key === "ArrowLeft") guiaPaso(GU.i - 1); };
    doc.addEventListener("keydown", GU.tecla);
    window.addEventListener("resize", guiaRecolocar);
    guiaPaso(0, true);
  }
  function guiaCerrar() {
    if (!GU.el) return;
    doc.removeEventListener("keydown", GU.tecla);
    window.removeEventListener("resize", guiaRecolocar);
    const o = GU.el;
    GU.el = null;
    o.classList.add("fuera");
    setTimeout(() => o.remove(), 260);
  }
  function guiaRecolocar() { if (GU.el) { GU.el.classList.add("sin-trans"); guiaColocar(0); requestAnimationFrame(() => GU.el && GU.el.classList.remove("sin-trans")); } }
  /** Pone el hueco y la tarjeta en su sitio; `delta` = lo que se va a desplazar la página */
  function guiaColocar(delta) {
    const p = GU.pasos[GU.i];
    if (!p || !GU.el) return;
    const hole = GU.el.querySelector(".tour-hole"), box = GU.el.querySelector(".tour-box");
    const vw = window.innerWidth, vh = window.innerHeight, pad = 8;
    const r = p.el.getBoundingClientRect();
    let top = r.top - delta - pad, bottom = r.bottom - delta + pad;
    const left = Math.max(6, r.left - pad), right = Math.min(vw - 6, r.right + pad);
    top = Math.max(6, top);
    bottom = Math.min(vh - 6, bottom);
    if (bottom - top < 24) bottom = top + 24;
    Object.assign(hole.style, { top: `${top}px`, left: `${left}px`, width: `${right - left}px`, height: `${bottom - top}px` });
    const bw = box.offsetWidth, bh = box.offsetHeight;
    let by;
    if (vh - bottom >= bh + 20) by = bottom + 12;
    else if (top >= bh + 20) by = top - 12 - bh;
    else by = vh - bh - 14;
    const bx = Math.min(vw - bw - 12, Math.max(12, (left + right) / 2 - bw / 2));
    Object.assign(box.style, { top: `${Math.max(10, by)}px`, left: `${bx}px` });
  }
  function guiaPaso(i, primero) {
    if (!GU.el) return;
    const n = GU.pasos.length;
    if (i < 0) return;
    if (i >= n) return guiaCerrar();
    GU.i = i;
    const p = GU.pasos[i];
    const box = GU.el.querySelector(".tour-box");
    box.querySelector(".tour-n").textContent = `${i + 1} de ${n}`;
    box.querySelector(".tour-t").textContent = p.t;
    box.querySelector(".tour-x").textContent = p.x;
    const ant = box.querySelector('[data-act="guia-ant"]');
    ant.style.visibility = i === 0 ? "hidden" : "";
    box.querySelector('[data-act="guia-sig"]').textContent = i === n - 1 ? "Terminar" : "Siguiente";
    box.classList.remove("cambia");
    void box.offsetWidth;
    box.classList.add("cambia");
    // si no se ve bien, se desplaza la página a la vez que se mueve el hueco
    const fijo = !!p.el.closest(".tabbar, .top, .side");
    const r = p.el.getBoundingClientRect(), vh = window.innerHeight;
    let delta = 0;
    if (!fijo && (r.top < 70 || r.bottom > vh - 190)) {
      const alto = Math.min(r.height, vh * 0.5);
      const destino = r.top - Math.max(76, (vh - alto) / 2 - 90);
      const max = doc.documentElement.scrollHeight - vh;
      const y = Math.max(0, Math.min(max, window.scrollY + destino));
      delta = y - window.scrollY;
      window.scrollTo({ top: y, behavior: primero ? "auto" : "smooth" });
      if (primero) delta = 0;
    }
    guiaColocar(delta);
    if (primero) requestAnimationFrame(() => requestAnimationFrame(() => GU.el && GU.el.classList.remove("sin-trans")));
    const sig = box.querySelector('[data-act="guia-sig"]');
    try { sig.focus({ preventScroll: true }); } catch (e) { /* sin foco */ }
  }

  /* ---------- Mi mes: calendario ---------- */
  // Calendario real del mes (se puede pasar de mes; al entrar, el mes en curso). Cada día lleva sus marcas:
  // nómina, traspasos (días 2 y 3 y transferencias apuntadas), reparto (día 4), cierre (día 5), recibos,
  // gastos e ingresos extra, «¿Cómo voy?» y foto de saldos. Al tocar un día: hoja con lo que pasa y «+» para añadir.
  const DIAS_SEM = ["L", "M", "X", "J", "V", "S", "D"];
  const DIAS_L = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  // cuando dos cuentas ponen lo mismo en un gasto (pedido por Edu): inversión, objetivos, emergencia, colchones, común, personales
  const CAL_PRIO = ["inversion", "objetivos", "emergencia", "colchonA", "colchonB", "comun", "personalA", "personalB"];
  const calClave = (c) => ({ fondoInversion: "inversion", fondoObjetivos: "objetivos", fondoEmergencia: "emergencia", fondoPersonalMiembroA: "colchonA", fondoPersonalMiembroB: "colchonB" }[c] || (String(c).startsWith("nino:") ? "ninos" : c));
  function calIni() {
    const N = S.A.nombres;
    const a = String(N.A || "A").trim() || "A", b = String(N.B || "B").trim() || "B";
    const n = a[0].toUpperCase() === b[0].toUpperCase() ? 2 : 1;
    const f = (x) => x[0].toUpperCase() + x.slice(1, n).toLowerCase();
    return { A: f(a), B: f(b) };
  }
  /** Color, inicial y nombre de cada cuenta en el calendario (las personales, violeta con la inicial) */
  function calCta(c) {
    const k = calClave(c), N = S.A.nombres, I = calIni();
    const M = {
      comun: [GR.comun.c, "", `${BN.d} Común`], personalA: [GR.personales.c, I.A, `Cuenta de ${N.A}`], personalB: [GR.personales.c, I.B, `Cuenta de ${N.B}`],
      colchonA: [GR.personales.c, I.A, `Colchón de ${N.A}`], colchonB: [GR.personales.c, I.B, `Colchón de ${N.B}`],
      emergencia: [GR.emergencia.c, "", "Emergencia"], objetivos: [GR.objetivos.c, "", "Objetivos"], inversion: [GR.inversion.c, "", "Inversión"], ninos: [GR.ninos.c, "", "Niños"],
    };
    const x = M[k] || [GR.comun.c, "", String(c)];
    return { k, c: x[0], ini: x[1], n: x[2] };
  }
  /** La cuenta que más pone (con empate, la de más prioridad) */
  function calPrincipal(mapa) {
    const ks = Object.keys(mapa).filter((k) => mapa[k] > 0.004);
    if (!ks.length) return null;
    const pr = (k) => { const i = CAL_PRIO.indexOf(calClave(k)); return i < 0 ? 99 : i; };
    ks.sort((a, b) => (Math.abs(mapa[b] - mapa[a]) > 0.004 ? mapa[b] - mapa[a] : pr(a) - pr(b)));
    return ks[0];
  }
  const calSq = (c) => { const x = calCta(c); return `<i class="cal-sq" style="--c:${x.c}">${esc(x.ini)}</i>`; };
  /** Importe corto para la celda: 45, 1,2k */
  const calImp = (n) => { n = Math.abs(n); if (n < 999.5) return String(Math.round(n)); const k = n / 1000; return `${k < 9.95 ? String(Math.round(k * 10) / 10).replace(".", ",") : Math.round(k)}k`; };
  const calYm = () => S.calMes || C.ymDe(S.A.hoy);
  /** Meses a los que se puede ir: desde lo primero apuntado hasta donde llega la previsión */
  function calLimites() {
    const A = S.A, d = S.datos, hoyYm = C.ymDe(A.hoy);
    const fechas = [].concat(d.estados.map((e) => e.fecha), d.imprevistos.filter((i) => i.tipo === "real").map((i) => i.fecha), d.ingresosExtra.filter((i) => i.tipo === "real").map((i) => i.fecha), (d.transferencias || []).map((t) => t.fecha), (d.controles || []).map((x) => x.fecha)).filter(Boolean).map((f) => f.slice(0, 7));
    const min = fechas.reduce((a, f) => (f < a ? f : a), C.addMonths(hoyYm, -1));
    const max = C.addMonths(A.base || hoyYm, A.horizonte || 36);
    return { min, max: max > hoyYm ? max : hoyYm };
  }
  /** Órdenes del ciclo `ym`: las del próximo ciclo tal cual; las demás, de la previsión */
  function calOrdenes(ym) {
    const A = S.A;
    if (!A.ordenes) return null;
    if (ym === A.cicloOrdenes) return { mapa: A.ordenes.mapaVista || A.ordenes.mapa, reparto: A.ordenes.reparto, aportaciones: A.ordenes.aportaciones, totalA: A.ordenes.totalA, totalB: A.ordenes.totalB, pagas: A.pagasCiclo || [], cuando: A.ordenesProyectadas ? "previsto" : "proximo" };
    const o = C.ordenesCiclo(S.datos, A, ym);
    if (o) o.cuando = ym < A.cicloOrdenes ? "plan" : "previsto";
    return o;
  }
  /** Todo lo que pasa en el mes `ym`, día a día, y lo previsto sin día (gastos simulados e ingresos previstos) */
  function eventosCal(ym) {
    const A = S.A, d = S.datos, N = A.nombres, P = A.params;
    const base = A.base || C.mesBaseDeFecha(A.hoy);
    const dm = C.diasMes(ym);
    const dias = {};
    const add = (dia, ev) => (dias[dia] = dias[dia] || []).push(ev);
    const enMes = (f) => !!f && f.slice(0, 7) === ym;
    const mesN = nombreMes(ym);
    const sigM = C.addMonths(ym, 1);
    // nómina: el último día del mes llega la del mes siguiente
    const P1 = C.paramsCiclo(d, sigM);
    const pagas = pagasDeMes(P1, +sigM.slice(5, 7));
    const nom = [[N.A, P1.ingresos.miembroA], [N.B, P1.ingresos.miembroB]];
    add(dm, { k: "nomina", ico: "nomina", t: pagas.length ? "Llegan las nóminas y la paga extra" : "Llegan las nóminas", s: nom.map(([n, v]) => `${n} ${eur(v)}`).join(" · "),
      lineas: nom.map(([n, v]) => [`Nómina de ${n}`, eur(v)]).concat(pagas.map((x) => [`Paga extra de ${N[x.miembro]}`, eur(x.importe)])),
      que: `Es la nómina de ${nombreMes(sigM)}: con ella empieza el ciclo de ${nombreMes(sigM)}. Puede llegar hoy o el día 1. No hay que hacer nada.` });
    // días 2, 3 y 4: el camino del ahorro del ciclo `ym`
    const o = calOrdenes(ym);
    const mv = o ? o.mapa : null;
    const nota = !o ? "" : o.cuando === "previsto" ? "Importes previstos: se ajustan con cada foto de saldos." : o.cuando === "plan" ? "Importes según el plan." : "";
    const ninos = (d.ninos || []).map((n) => [n.nombre, C.aportacionNinoEn(n, ym)]).filter((x) => x[1] > 0);
    const restoPagas = o ? (o.pagas || []).reduce((a, x) => a + (x.resto || 0), 0) : 0;
    const linNinos = ninos.map(([n, v]) => [`Cuenta de ${n}`, eur(v)]);
    const linPaga = restoPagas ? [["Paga extra (a mano)", eur(restoPagas)]] : [];
    if (A.ordenesComun) {
      add(2, { k: "ord2", ico: "transf", t: "Cada uno pasa su parte a la Común", s: mv ? `${N.A} ${eur(mv["A.comun"] || 0)} · ${N.B} ${eur(mv["B.comun"] || 0)}` : "Transferencia automática desde la cuenta de cada uno",
        lineas: mv ? [[`De ${N.A} a la Común`, eur(mv["A.comun"] || 0)], [`De ${N.B} a la Común`, eur(mv["B.comun"] || 0)]].concat(mv["A.otroMiembro"] ? [[`De ${N.A} a ${N.B}`, eur(mv["A.otroMiembro"])]] : [], mv["B.otroMiembro"] ? [[`De ${N.B} a ${N.A}`, eur(mv["B.otroMiembro"])]] : []) : [],
        que: `Lo hace el banco solo: cada uno pasa a la ${BN.d} Común el gasto de casa y su parte del ahorro. ${nota}` });
      add(3, { k: "ord3", ico: "transf", t: "La Común manda el ahorro", s: mv ? `${BN.c} ${eur(mv["C.revolut"] || 0)} · ${BN.m} ${eur((mv["C.trObjetivos"] || 0) + (mv["C.trInversion"] || 0))}` : `A ${BN.c} y a ${BN.m}`,
        lineas: (mv ? [[`A ${BN.c}`, eur(mv["C.revolut"] || 0)], [`A ${BN.m} Objetivos`, eur(mv["C.trObjetivos"] || 0)], [`A ${BN.m} Inversión`, eur(mv["C.trInversion"] || 0)]] : []).concat(linNinos, linPaga),
        que: `Lo hace el banco solo: la Común manda una transferencia a ${BN.c} y dos a ${BN.m}.${ninos.length ? " También sale lo de las cuentas de los niños." : ""}${restoPagas ? " La paga extra se mueve a mano." : ""} ${nota}` });
    } else {
      add(3, { k: "ord3", ico: "transf", t: "Salen las transferencias automáticas", s: o ? `${N.A} ${eur(o.totalA)} · ${N.B} ${eur(o.totalB)}` : `Desde las cuentas personales de ${BN.d}`,
        lineas: (o ? [[`Desde la cuenta de ${N.A}`, eur(o.totalA)], [`Desde la cuenta de ${N.B}`, eur(o.totalB)]] : []).concat(linNinos, linPaga),
        que: `Lo hace el banco solo: salen el gasto de casa y el ahorro a ${BN.c} y a ${BN.m}. ${nota}` });
    }
    const ap = o ? o.aportaciones : null;
    const ri = o ? o.reparto : null;
    add(4, { k: "rep4", ico: "reparto", t: "Repartir el ahorro en sus huchas", s: ri ? `${eur(ri.revolut.personalA + ri.revolut.personalB)} a colchones · ${eur(ri.revolut.emergencia)} a emergencia` : `Mover lo que ha llegado a ${BN.c}`,
      lineas: ri ? [[`Colchón de ${N.A}`, eur(ri.revolut.personalA)], [`Colchón de ${N.B}`, eur(ri.revolut.personalB)], ["Emergencia", eur(ri.revolut.emergencia)]] : ap ? [[`Colchones`, eur(ap.aportacionPersonalA + ap.aportacionPersonalB)], ["Emergencia", eur(ap.fondoEmergencia.total)]] : [],
      que: `Lo hacéis vosotros, dentro de ${BN.c}: el dinero que llega el día 3 se reparte en cada hucha. A ${BN.m} llega ya separado. ${nota}`, revolut: ym === A.cicloOrdenes });
    // día 5: cierre del mes
    const est = d.estados.filter((e) => e.tipo !== "plan" && C.mesBaseDeFecha(e.fecha) === ym).slice(-1)[0];
    add(5, { k: "cierre", ico: "registrar", t: `Cerrar ${mesN}`, s: est && est.cierre ? `Cerrado el ${C.fechaCorta(est.cierre)}` : est ? "Foto de saldos hecha; faltan pasos" : "Foto de saldos y repaso del mes", hecho: !!(est && est.cierre),
      que: "Foto de saldos, mover lo que sobra, revisar las transferencias automáticas, metas y gastos, y cerrar. Unos 10 minutos." });
    // recibos
    C.recibosMes(d, ym).forEach((x) => add(x.dia, { k: "recibo", ico: "euro", t: x.concepto, s: `${x.cadaMeses > 1 ? periodoTxt(x) : "Cada mes"} · ${C.nombreOperativa(x.cuenta, P)}`, v: impDom(x), imp: x.importe, ctas: { [x.cuenta]: x.importe }, act: `data-act="dom-edit" data-id="${esc(x.id)}"` }));
    // gastos e ingresos extra
    const previstos = [];
    const origenMapa = (i) => { const m = {}; (i.origen || []).forEach((x) => (m[x.cuenta] = (m[x.cuenta] || 0) + C.num(x.importe))); return m; };
    const origenTxt = (i) => (i.origen || []).map((x) => calCta(x.cuenta).n).join(" + ") || "Sin cuenta";
    d.imprevistos.forEach((i) => {
      const ev = { k: "gasto", t: i.descripcion, s: origenTxt(i), v: `−${eur2(i.importe)}`, imp: i.importe, ctas: origenMapa(i), act: `data-act="imp-edit" data-id="${esc(i.id)}"` };
      if (i.tipo === "real" && enMes(i.fecha)) add(C.diaDe(i.fecha), ev);
      else if (i.tipo === "simulado" && C.mesObjetivo(i, base) === ym) previstos.push(ev);
    });
    d.ingresosExtra.forEach((i) => {
      const ev = { k: "ingreso", t: i.concepto, s: `Entra en ${calCta(i.cuenta).n}`, v: `+${eur2(i.importe)}`, imp: i.importe, ctas: { [i.cuenta]: i.importe }, act: `data-act="ing-edit" data-id="${esc(i.id)}"` };
      if (i.tipo === "real" && enMes(i.fecha)) add(C.diaDe(i.fecha), ev);
      else if (i.tipo === "previsto" && C.mesIngreso(i, base) === ym) previstos.push(ev);
    });
    (d.ingresosPeriodicos || []).forEach((t) => {
      const desde = t.desde || C.ymDe(t.guardadoEn || A.hoy);
      if (ym < desde || !C.cobraEnMes(t, ym)) return;
      add(Math.min(t.dia || 1, dm), { k: "ingreso", t: t.concepto, s: `${PERIODO_TXT[t.cadaMeses || 1] || "Periódico"} · entra en ${calCta(t.cuenta).n}`, v: `+${eur2(t.importe)}`, imp: t.importe, ctas: { [t.cuenta]: t.importe }, act: `data-act="ing-edit" data-id="${esc(t.id)}"` });
    });
    // transferencias apuntadas
    (d.transferencias || []).filter((t) => enMes(t.fecha)).forEach((t) => add(C.diaDe(t.fecha), { k: "trf", ico: "transf", t: t.concepto || C.TIPOS_TRANSF[C.tipoTransferencia(t)].nombre, s: `${C.nombreCuentaT(t.origen, P, d)} → ${C.nombreCuentaT(t.destino, P, d)}`, v: eur2(t.importe), act: `data-act="trf-edit" data-id="${esc(t.id)}"` }));
    // mediciones: «¿Cómo voy?» y foto de saldos
    (d.controles || []).filter((x) => enMes(x.fecha)).forEach((x) => {
      let R = null;
      try { R = C.evaluarControl(d, x); } catch (e) { R = null; }
      const est = {};
      C.OPERATIVOS.forEach((k) => { const m = R && R.cuentas && R.cuentas[k]; est[k] = x.cuentas[k] == null ? null : m ? m : { sinEval: true, saldo: x.cuentas[k] }; });
      add(C.diaDe(x.fecha), { k: "control", id: x.id, t: "¿Cómo voy? Saldos del día a día", est, act: `data-act="cg-edit" data-id="${esc(x.id)}"` });
    });
    d.estados.filter((e) => e.tipo !== "plan" && enMes(e.fecha)).forEach((e) => add(C.diaDe(e.fecha), { k: "foto", t: "Foto de saldos", s: `${C.mesLargo(C.mesBaseDeFecha(e.fecha))}${e.nota ? ` · ${e.nota}` : ""}`, v: eur(C.totalFondos(e.saldos)), act: `data-act="est-ver" data-id="${esc(e.id)}"` }));
    return { dias, previstos, o, dm };
  }
  const CAL_FIJOS = ["nomina", "ord2", "ord3", "rep4", "cierre"];
  /** «¿Cómo voy?» en el calendario: un punto por cuenta (Común, A, B); rojo si se pasa, verde si no, gris si no se apuntó */
  const calPunto = (m) => (m == null ? "gris" : m.sinEval ? "gris" : m.estado === "encima" ? "rojo" : "verde");
  const calPuntos = (est) => `<i class="cal-m ctl3" title="¿Cómo voy?">${C.OPERATIVOS.map((k) => `<b class="${calPunto(est && est[k])}"></b>`).join("")}</i>`;
  /** ¿Se puede apuntar «¿Cómo voy?» ese día? (del día 5, tras la foto de ese ciclo, hasta fin de mes; también días que aún no han llegado) */
  function calCgOk(f) {
    let B;
    try { B = C.baseCiclo(S.datos, f); } catch (e) { return { ok: false, por: "" }; }
    if (B.sinDatos) return { ok: false, por: "Hace falta al menos una foto de saldos." };
    if (B.cambio) return { ok: false, por: "Del día 1 al 4 se mezclan la nómina nueva y las transferencias automáticas: se puede del día 5 en adelante." };
    if (f <= B.inicio) return { ok: false, por: `Tiene que ser después de la foto de saldos (${C.fechaCorta(B.inicio)}).` };
    return { ok: true };
  }
  function calCelda(ym, dia, evs, hoy) {
    const f = `${ym}-${String(dia).padStart(2, "0")}`;
    const icos = [];
    evs.forEach((e) => { if (CAL_FIJOS.includes(e.k) && !icos.includes(e.ico)) icos.push(e.ico); });
    const hayTrf = evs.some((e) => e.k === "trf");
    const suma = (k) => {
      const xs = evs.filter((e) => e.k === k);
      if (!xs.length) return null;
      const ctas = {};
      xs.forEach((e) => Object.keys(e.ctas || {}).forEach((c) => (ctas[c] = (ctas[c] || 0) + C.num(e.ctas[c]))));
      return { imp: xs.reduce((a, e) => a + C.num(e.imp), 0), cta: calPrincipal(ctas) };
    };
    const rec = suma("recibo"), gas = suma("gasto"), ing = suma("ingreso");
    const recC = rec && rec.cta ? calCta(rec.cta) : null;
    const marcas = (evs.some((e) => e.k === "foto") ? `<i class="cal-m foto" title="Foto de saldos">${ico("check")}</i>` : "") + (() => { const c = evs.filter((e) => e.k === "control").slice(-1)[0]; return c ? calPuntos(c.est) : ""; })();
    const lineas = [
      icos.length || hayTrf ? `<span class="cal-ic">${icos.map((i) => ico(i)).join("")}${hayTrf ? `<i class="cal-trf">${ico("transf")}</i>` : ""}</span>` : "",
      rec ? `<span class="cal-rec" style="--c:${recC ? recC.c : GR.comun.c}">${recC && recC.ini ? `<b>${esc(recC.ini)}</b>` : ""}€${calImp(rec.imp)}</span>` : "",
      gas ? `<span class="cal-x neg">${gas.cta ? calSq(gas.cta) : ""}−${calImp(gas.imp)}</span>` : "",
      ing ? `<span class="cal-x pos">${ing.cta ? calSq(ing.cta) : ""}+${calImp(ing.imp)}</span>` : "",
    ].join("");
    const desc = evs.map((e) => e.t).join(", ");
    return `<button type="button" class="cal-d${f === hoy ? " hoy" : ""}${f < hoy ? " pas" : ""}" data-act="cal-dia" data-f="${f}" aria-label="${dia}${desc ? `: ${esc(desc)}` : ""}"><span class="cal-n">${dia}${marcas ? `<span class="cal-ms">${marcas}</span>` : ""}</span>${lineas}</button>`;
  }
  function calHTML() {
    const A = S.A, hoy = A.hoy;
    const ym = calYm();
    const L = calLimites();
    const E = eventosCal(ym);
    const y = +ym.slice(0, 4), m = +ym.slice(5, 7);
    const vacias = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
    let celdas = "";
    for (let i = 0; i < vacias; i++) celdas += `<span class="cal-v"></span>`;
    for (let dia = 1; dia <= E.dm; dia++) celdas += calCelda(ym, dia, E.dias[dia] || [], hoy);
    const enCurso = ym === C.ymDe(hoy);
    const prev = E.previstos.length ? `<div class="cal-prev"><span class="sub">Previsto para ${esc(nombreMes(ym))}, sin día:</span>${E.previstos.map((e) => `<button type="button" class="cal-chip" ${e.act}>${calSq(calPrincipal(e.ctas) || "comun")}<span>${esc(e.t)}</span><b class="${e.k === "gasto" ? "neg" : "pos"}">${e.v}</b></button>`).join("")}</div>` : "";
    const I = calIni(), N = A.nombres;
    const sq = (c, ini, n) => `<span><i class="cal-sq" style="--c:${c}">${esc(ini)}</i>${esc(n)}</span>`;
    const ley = `<details class="fold nv-fold cal-ley-d"><summary>${ico("chev")}¿Qué significa cada marca?</summary><div class="cal-ley">
      <div><span>${ico("nomina")}Nómina</span><span>${ico("transf")}Transferencias automáticas</span><span><i class="cal-trf">${ico("transf")}</i>Transferencia apuntada</span><span>${ico("reparto")}Repartir el ahorro</span><span>${ico("registrar")}Cerrar el mes</span><span><i class="cal-m foto">${ico("check")}</i>Foto de saldos</span></div>
      <div><span>${calPuntos({ comun: { estado: "debajo" }, personalA: { estado: "encima" }, personalB: null })}¿Cómo voy?: un punto por cuenta (Común, ${esc(N.A)}, ${esc(N.B)}). Verde, hay margen o vais en plan; rojo, hay que frenar; gris, no se apuntó.</span></div>
      <div><span><span class="cal-rec" style="--c:${GR.comun.c}">€</span>Recibos, del color de quien paga</span><span class="neg">−&nbsp;Gasto extra</span><span class="pos">+&nbsp;Ingreso extra</span><span class="sub">El cuadrado: la cuenta de la que sale o en la que entra.</span></div>
      <div>${sq(GR.comun.c, "", `${BN.d} Común`)}${sq(GR.personales.c, I.A, N.A)}${sq(GR.personales.c, I.B, N.B)}${sq(GR.emergencia.c, "", "Emergencia")}${sq(GR.objetivos.c, "", "Objetivos")}${sq(GR.inversion.c, "", "Inversión")}</div></div></details>`;
    const tit = `${capital(nombreMes(ym))} ${y}`;
    return `<div class="cal-h"><button type="button" class="icon-btn" data-act="cal-mes" data-d="-1" aria-label="Mes anterior" ${ym <= L.min ? "disabled" : ""}>${ico("left")}</button>
      <div class="cal-tit"><h2 class="h2">${tit}</h2>${enCurso ? "" : `<button type="button" class="link-btn" data-act="cal-hoy">Volver a hoy</button>`}</div>
      <button type="button" class="icon-btn" data-act="cal-mes" data-d="1" aria-label="Mes siguiente" ${ym >= L.max ? "disabled" : ""}>${ico("chev")}</button></div>
      ${prev}<div class="cal-g" role="grid" aria-label="Calendario de ${esc(tit)}">${DIAS_SEM.map((x) => `<span class="cal-w">${x}</span>`).join("")}${celdas}</div>${ley}`;
  }
  /** Hoja de un día: lo que pasa, cada cosa editable, y «+» para añadir */
  function abrirDiaCal(f) {
    const A = S.A;
    const ym = f.slice(0, 7), dia = C.diaDe(f);
    const E = eventosCal(ym);
    const evs = E.dias[dia] || [];
    // el día 5 lleva al cierre de ese mes (si ya se puede cerrar)
    const act = mesActualCierre();
    const est0 = S.datos.estados.filter((e) => e.tipo !== "plan")[0];
    const desde = est0 ? C.mesBaseDeFecha(est0.fecha) : act;
    if (evs.some((e) => e.k === "cierre") && ym <= act && ym >= desde) { cerrarSheet(true); S.cierreMes = ym === act ? null : ym; S.reg = null; ir("cierre"); return; }
    const orden = ["nomina", "ord2", "ord3", "rep4", "cierre", "foto", "control", "recibo", "gasto", "ingreso", "trf"];
    const lista = evs.slice().sort((a, b) => orden.indexOf(a.k) - orden.indexOf(b.k));
    const fijo = (e) => {
      const lin = (e.lineas || []).filter(([, v]) => !/^0\s?€$/.test(String(v).replace(/\u00a0/g, " ")));
      let extra = lin.length ? `<ul class="lineas">${lin.map(([t, v]) => `<li><span>${esc(t)}</span><span>${esc(v)}</span></li>`).join("")}</ul>` : "";
      if (e.k === "rep4" && e.revolut) extra = cardRevolut();
      if (e.k === "cierre") extra = ym > act ? `<p class="note">Se podrá cerrar a partir del día 3 de ${esc(nombreMes(ym))}.</p>` : `<p class="note">Es de antes de vuestra primera foto de saldos.</p>`;
      return `<div class="cal-ev"><div class="cal-ev-h"><span class="cal-ev-i">${ico(e.ico)}</span><div><div class="row-t">${esc(e.t)}</div><p class="sub" style="margin:2px 0 0">${esc(e.que)}</p></div></div>${extra}</div>`;
    };
    const icoEv = (e) => (e.k === "gasto" || e.k === "ingreso" || e.k === "recibo" ? calSq(calPrincipal(e.ctas) || "comun") : e.k === "foto" ? `<span class="cal-ev-i">${ico("check")}</span>` : e.k === "control" ? `<span class="cal-ev-i"><i class="cal-m ctl"></i></span>` : e.k === "trf" ? `<span class="cal-ev-i cal-trf">${ico("transf")}</span>` : `<span class="cal-ev-i">${ico(e.ico || "transf")}</span>`);
    const fila = (e) => `<button class="row cal-row" ${e.act}><div class="cal-row-l">${icoEv(e)}<div><div class="row-t">${esc(e.t)}</div><div class="row-s">${esc(e.s || "")}</div></div></div><span class="row-v ${e.k === "gasto" ? "delta-neg" : e.k === "ingreso" ? "delta-pos" : ""}">${esc(e.v || "")}</span></button>`;
    const fijos = lista.filter((e) => CAL_FIJOS.includes(e.k));
    const ctls = lista.filter((e) => e.k === "control");
    const resto = lista.filter((e) => !CAL_FIJOS.includes(e.k) && e.k !== "control");
    const ctlHTML = ctls.map((e) => `<div class="cal-ev cal-cg"><div class="cal-ev-h"><span class="cal-ev-i">${calPuntos(e.est)}</span><div><div class="row-t">¿Cómo voy? Saldos del día a día</div><p class="sub" style="margin:2px 0 0">Cuánto se podía gastar hasta el 4 ese día. Toca para ver o cambiar los importes.</p></div></div>
      <div class="rows">${C.OPERATIVOS.map((k) => { const m = e.est[k]; const nom = esc(cgNombre(k)); if (m == null) return `<button class="row" ${e.act}><div class="cal-row-l"><i class="cal-pt gris"></i><div><div class="row-t">${nom}</div><div class="row-s">No se apuntó</div></div></div><span class="row-v muted">—</span></button>`; if (m.sinEval) return `<button class="row" ${e.act}><div class="cal-row-l"><i class="cal-pt gris"></i><div><div class="row-t">${nom}</div><div class="row-s">Había ${eur2(m.saldo)}</div></div></div><span class="row-v">${eur2(m.saldo)}</span></button>`; const [et, cls] = cgEtiqueta(m); return `<button class="row" ${e.act}><div class="cal-row-l"><i class="cal-pt ${calPunto(m)}"></i><div><div class="row-t">${nom} <span class="tag ${cls}">${et}</span></div><div class="row-s">Había ${eur2(m.saldo)}. Se podía gastar ${eur2(m.puedeGastar)} hasta el 4.</div></div></div><span class="row-v">${eur2(m.saldo)}</span></button>`; }).join("")}</div></div>`).join("");

    const recs = resto.filter((e) => e.k === "recibo");
    const totRec = recs.length > 1 ? `<p class="sub" style="margin:4px 0 0">${recs.length} recibos: ${eur2(recs.reduce((a, e) => a + e.imp, 0))} en total.</p>` : "";
    const nada = !lista.length ? `<p class="sub">Este día no hay nada apuntado.</p>` : "";
    const [yy, mm] = f.split("-");
    const dSem = DIAS_L[new Date(Date.UTC(+yy, +mm - 1, dia)).getUTCDay()];
    const titulo = `${capital(dSem)}, ${dia} de ${MESES_L[+mm - 1]}${yy !== C.ymDe(A.hoy).slice(0, 4) ? ` de ${yy}` : ""}`;
    abrirSheet({ titulo, cuerpo: `${nada}${fijos.map(fijo).join("")}${ctlHTML}${resto.length ? `<div class="rows">${resto.map(fila).join("")}</div>${totRec}` : ""}
      <button type="button" class="btn block cal-add" data-act="cal-add" data-f="${f}">${ico("plus")}Añadir algo este día</button>` });
  }
  function abrirAddCal(f) {
    const A = S.A;
    const ym = f.slice(0, 7), dia = C.diaDe(f);
    const futuro = ym > C.ymDe(A.hoy);
    const IC = { comovoy: "ritmo", recibo: "recibo", gasto: "sale", ingreso: "entra", periodico: "luego", trf: "transf" };
    const op = (v, t, s) => opcion(IC[v], `data-act="cal-add-op" data-v="${v}" data-f="${f}"`, t, s);
    const cg = calCgOk(f);
    const yaCg = (S.datos.controles || []).some((x) => x.fecha === f);
    const opCg = cg.ok ? op("comovoy", yaCg ? "¿Cómo voy? Corregir el día a día" : "¿Cómo voy? Saldos del día a día", `Lo que había en las cuentas de ${BN.d} ese día, para ver si gastáis de más`) : `<div class="more-item cal-no"><span class="mi-ico">${ico("ritmo")}</span><span>¿Cómo voy? Saldos del día a día<small>${esc(cg.por)}</small></span></div>`;
    abrirSheet({ titulo: `¿Qué añadís el ${dia} de ${MESES_L[+ym.slice(5, 7) - 1]}?`, cuerpo: `<div class="more-list">
      ${opCg}
      ${op("recibo", "Un recibo", `Se cobra el día ${dia}, cada mes o cada varios meses`)}
      ${op("gasto", futuro ? "Un gasto previsto" : "Un gasto que no es del día a día", futuro ? `Saldrá debajo del nombre del mes: los previstos van por meses` : "Una avería, un regalo caro, un viaje")}
      ${op("ingreso", futuro ? "Un ingreso previsto" : "Un ingreso que no es nómina", futuro ? "Por ejemplo, la devolución de Hacienda" : "Hacienda, una venta, un regalo")}
      ${op("periodico", "Un ingreso que se repite", `Una prestación o un alquiler que entra el día ${dia}`)}
      ${op("trf", "Una transferencia entre vuestras cuentas", `Por ejemplo, de Emergencia a ${BN.d}`)}</div>` });
  }
  function calAdd(v, f) {
    const A = S.A;
    const ym = f.slice(0, 7), dia = C.diaDe(f);
    const futuro = ym > C.ymDe(A.hoy);
    if (v === "recibo") return abrirDom(null, { dia: String(dia), primerMes: +ym.slice(5, 7), desde: ym > C.ymDe(A.hoy) ? ym : "" });
    if (v === "gasto") {
      if (!futuro) return abrirImprevisto(null, { fecha: f });
      abrirImprevisto(null, { mes: Math.max(1, C.diffMonths(A.base || C.mesBaseDeFecha(A.hoy), ym)) });
      const b = $('[data-act="imp-tipo"][data-v="simulado"]'); if (b) b.click();
      return;
    }
    if (v === "ingreso") return futuro ? abrirIngreso(null, { tipo: "previsto", mes: Math.max(1, C.diffMonths(C.ymDe(A.hoy), ym)) }) : abrirIngreso(null, { fecha: f });
    if (v === "periodico") return abrirIngreso(null, { tipo: "periodico", per: { dia: String(dia), primerMes: +ym.slice(5, 7), desde: ym } });
    if (v === "trf") return abrirTransferencia(null, { fecha: f });
    if (v === "comovoy") { const ya = (S.datos.controles || []).filter((x) => x.fecha === f).slice(-1)[0]; return abrirComoVoy(ya ? ya.id : null, f); }
  }
  /** «Lo siguiente: …» del ciclo (lo usan «Este mes» y «Mi mes») */
  function siguienteTxt(cal) {
    const sig = cal.items.find((it) => !it.hecho);
    if (!sig) return "Ciclo completado";
    const [y, m, d] = sig.f.split("-");
    const mesN = (ym) => C.mesLargo(ym).split(" de ")[0];
    const fechaTxt = sig.k === 0 ? `el ${+d} de ${mesN(`${y}-${m}`)} o el 1 de ${mesN(cal.CM)}` : `el ${+d} de ${mesN(`${y}-${m}`)}`;
    const que = sig.k === 0 ? "llega la nómina" : sig.k === 2 ? "cada uno pasa su parte a la Común" : sig.k === 3 ? (S.A.ordenesComun ? "la Común manda el ahorro" : "salen las transferencias automáticas") : sig.k === 4 ? "repartir el ahorro" : sig.k === 5 ? "cerrar el mes" : `el recibo «${sig.t}»`;
    return `Lo siguiente: ${que}, ${fechaTxt}`;
  }

  /** Franja «Hoy toca» encima del calendario: lo siguiente que hay que hacer, con su botón (prueba) */
  function hoyTocaHTML(cal) {
    const A = S.A, hoy = A.hoy, dH = C.diaDe(hoy);
    const pend = mesesSinCerrar();
    const caja = (t, s, btn) => `<section class="card nv-toca mm-toca"><div><span class="kicker" style="margin:0">Hoy toca</span><b>${t}</b>${s ? `<small>${s}</small>` : ""}</div>${btn}</section>`;
    if (pend.length) return caja(`Cerrar ${esc(nombreMes(pend[0]))}`, "Quedó sin cerrar.", `<button type="button" class="btn small primary" data-act="cierre-mes" data-m="${esc(pend[0])}">Cerrar</button>`);
    const sig = cal.items.find((it) => !it.hecho && Number.isInteger(it.k));
    if (sig && sig.f <= hoy && sig.k === 4) return caja("Repartir el ahorro en sus huchas", `Lo que ha llegado a ${BN.c} el día 3.`, `<button type="button" class="btn small primary" data-act="cal-dia" data-f="${sig.f}">Ver cómo</button>`);
    if (sig && sig.f <= hoy && sig.k === 5) return caja(`Cerrar ${esc(nombreMes(cal.CM))}`, "Foto de saldos y repaso del mes. Unos 10 minutos.", `<button type="button" class="btn small primary" data-act="cierre-mes" data-m="">Empezar</button>`);
    if (dH >= 5 && calCgOk(hoy).ok) {
      const ya = (S.datos.controles || []).some((x) => x.fecha === hoy);
      return caja(ya ? "Ya habéis anotado cómo vais hoy" : "¿Cómo voy? Anotar el día a día", ya ? "Podéis corregirlo si ha cambiado algo." : `Lo que hay hoy en las cuentas de ${BN.d}.`, `<button type="button" class="btn small ${ya ? "" : "primary"}" data-act="cal-add-op" data-v="comovoy" data-f="${hoy}">${ya ? "Corregir" : "Anotar"}</button>`);
    }
    if (sig) {
      const [, m, d] = sig.f.split("-");
      const que = sig.k === 0 ? "llega la nómina" : sig.k === 3 ? (A.ordenesComun ? "la Común manda el ahorro" : "salen las transferencias automáticas") : sig.k === 2 ? "cada uno pasa su parte a la Común" : sig.k === 4 ? "toca repartir el ahorro" : sig.k === 5 ? "toca cerrar el mes" : sig.t.toLowerCase();
      return sig.f === hoy ? caja("Hoy no tenéis que hacer nada", `${capital(que)}: lo hace el banco solo.`, `<button type="button" class="btn small" data-act="cal-dia" data-f="${sig.f}">Ver</button>`)
        : caja("Nada por hacer hoy", `El ${+d} de ${MESES_L[+m - 1]} ${esc(que)}.`, `<button type="button" class="btn small" data-act="cal-dia" data-f="${sig.f}">Ver el día</button>`);
    }
    return "";
  }

  /* ---------- Mi mes ---------- */
  function vMiMes() {
    const A = S.A;
    if (A.vacio) return vVacio();
    const cal = calendarioMes();
    const pend = mesesSinCerrar();
    const pendHTML = pend.length ? `<div class="banner" style="margin:0">${ico("alert")}<span>${capital(nombreMes(pend[0]))} quedó sin cerrar.</span><button type="button" class="btn small" data-act="cierre-mes" data-m="${esc(pend[0])}">Cerrarlo</button></div>` : "";
    const calCard = `<div class="stack-l">${hoyTocaHTML(cal)}<section class="card cal-card">${calHTML()}</section></div>`;
    const foto = enViaje() ? "" : `<button type="button" class="btn block" data-act="ir" data-r="registrar">${ico("foto")}Anotar los saldos de hoy</button>`;
    const lado = `<div class="stack-l">${pendHTML}${foto}${cardOrdenes()}${queBtn("mes", "¿Por qué este orden?")}</div>`;
    return head("", "Mi mes", `${esc(siguienteTxt(cal))}.`) + `<div class="mm-lay">${calCard}${lado}</div>`;
  }

  /* ---------- Ahorros ---------- */
  const AH_TABS = [["huchas", "Huchas"], ["metas", "Metas"], ["ninos", "Niños"], ["evolucion", "Evolución"], ["movimientos", "Movimientos"]];
  function vHuchas() {
    const A = S.A;
    if (A.vacio) return vVacio();
    const N = A.nombres, P = A.params, s = A.ini.saldos, M = A.metas;
    const fp = P.fondosPersonales;
    const fila = (n, d, v, meta, p, c, sub) => `<div class="nv-hucha"><div class="nv-fila"><span><b>${n}</b><small>${d}</small></span><span class="num"><b>${eur(v)}</b><small>${meta}</small></span></div>${p != null ? meter(p, c) : ""}${sub ? `<span class="sub">${sub}</span>` : ""}</div>`;
    const cuando = (fn) => { const x = (A.proy || []).find((p) => fn(p.saldos)); return x ? `Llena en ${C.mesLargo(x.mes)}` : `No se llena en ${A.horizonte} meses`; };
    const okA = s.fondoPersonalMiembroA >= fp.objetivoMiembroA, okB = s.fondoPersonalMiembroB >= fp.objetivoMiembroB, okE = s.fondoEmergencia >= A.objetivoEmergencia;
    const inv = A.inversion;
    const it = (f) => (A.intereses && A.intereses[f] ? ` · ${String(A.intereses[f]).replace(".", ",")} % de interés` : "");
    const irpf = inv.fiscal && inv.fiscal.impuesto >= 1 ? `. Si vendierais todo hoy, unos ${eur(inv.fiscal.impuesto)} de IRPF` : "";
    const card = `<section class="card">
      ${fila(`Colchón de ${esc(N.A)}`, "Sus imprevistos" + it("fondoPersonalMiembroA"), s.fondoPersonalMiembroA, `meta ${eur(fp.objetivoMiembroA)}`, fp.objetivoMiembroA ? s.fondoPersonalMiembroA / fp.objetivoMiembroA : 1, GR.personales.c, okA ? "Lleno" : cuando((x) => x.fondoPersonalMiembroA >= fp.objetivoMiembroA))}
      ${fila(`Colchón de ${esc(N.B)}`, "Sus imprevistos" + it("fondoPersonalMiembroB"), s.fondoPersonalMiembroB, `meta ${eur(fp.objetivoMiembroB)}`, fp.objetivoMiembroB ? s.fondoPersonalMiembroB / fp.objetivoMiembroB : 1, GR.personales.c, okB ? "Lleno" : cuando((x) => x.fondoPersonalMiembroB >= fp.objetivoMiembroB))}
      ${fila("Hucha de emergencia", "Imprevistos serios de la familia" + it("fondoEmergencia"), s.fondoEmergencia, `meta ${eur(A.objetivoEmergencia)}`, A.objetivoEmergencia ? s.fondoEmergencia / A.objetivoEmergencia : 1, GR.emergencia.c, okE ? "Llena" : cuando((x) => x.fondoEmergencia >= A.objetivoEmergencia))}
      ${fila("Metas (Objetivos)", "Vacaciones, coche, casa…" + it("fondoObjetivos"), s.fondoObjetivos, M ? `apartado ${eur(M.comprometido)}` : "", null, GR.objetivos.c, M ? `Libre: ${eur(M.libre)}` : "")}
      ${fila("Inversión", "Bolsa, a largo plazo", inv.valor, `metido ${eur(inv.aportado)}`, null, GR.inversion.c, inv.conocido && Math.abs(inv.resultado) >= 1 ? `${inv.resultado > 0 ? "Gana" : "Pierde"} ${eur(Math.abs(inv.resultado))}${irpf}` : "")}
      ${queBtn("huchas", "¿Por qué hay cinco huchas?")}</section>
      <section class="card"><div class="nv-fila"><span><b>Cuentas para gastar</b><small>${BN.d}: común y personales, en la última foto</small></span><b class="num">${eur(A.operativasTotal)}</b></div><p class="sub">No cuentan como ahorro. Si pasan de su límite, lo que sobra va a una hucha.</p>${queBtn("sobra", "¿Qué pasa con lo que sobra?")}</section>`;
    return head("Tenéis en las huchas", `<span class="num">${eur(A.patrimonio)}</span>`, "") + `<div class="stack-l nv-col">${card}${completa() ? cardFondos() : ""}</div>`;
  }
  function vEvolucion() {
    const A = S.A;
    if (A.vacio) return vVacio();
    if (completa()) return vPatrimonio() + `<div style="height:28px"></div>` + vAhorro();
    return head("Evolución", "Cómo crecen vuestras huchas", "Lo medido hasta hoy y lo previsto si seguís el plan.") +
      `<div class="stack-l">${cardPatrimonio("g-pat3", "todo", true)}${cardIngresosAhorro()}<section class="card">${cardHead("Ver detalle", "Previsión mes a mes, si la bolsa va mal, normal o bien; ¿vamos según lo previsto?; lo que sobra cada mes…")}<div class="btn-row"><button type="button" class="btn" data-act="ir" data-r="patrimonio">Patrimonio en detalle</button><button type="button" class="btn" data-act="ir" data-r="ahorro">Ahorro en detalle</button></div></section></div>`;
  }
  /* ---------- ¿Y si…? ---------- */
  const ysiVacio = () => ({ desde: C.addMonths(C.ymDe(hoyVista()), 1), sueldoA: "", sueldoB: "", gastoCasa: "", gasto: { importe: "", mes: C.addMonths(C.ymDe(hoyVista()), 3), hucha: "objetivos", concepto: "" }, ingreso: { importe: "", mes: C.addMonths(C.ymDe(hoyVista()), 3), concepto: "" }, meta: { importe: "", fecha: C.addMonths(C.ymDe(hoyVista()), 24), nombre: "", usaInversion: false } });
  const ysiFijar = (path, v) => { const [a, b] = path.split("."); if (b) S.ysi[a][b] = v; else S.ysi[a] = v; };
  const ysiCambios = () => {
    const y = S.ysi, n = (v) => (String(v).trim() === "" ? "" : C.num(v));
    return { desde: y.desde, sueldoA: n(y.sueldoA), sueldoB: n(y.sueldoB), gastoCasa: n(y.gastoCasa),
      gasto: { importe: n(y.gasto.importe), mes: y.gasto.mes, hucha: y.gasto.hucha, concepto: y.gasto.concepto.trim() || "Gasto grande" },
      ingreso: { importe: n(y.ingreso.importe), mes: y.ingreso.mes, concepto: y.ingreso.concepto.trim() || "Ingreso extra" },
      meta: { importe: n(y.meta.importe), fecha: y.meta.fecha, nombre: y.meta.nombre.trim() || "Meta nueva", usaInversion: !!y.meta.usaInversion } };
  };
  const ysiHay = (c) => ["sueldoA", "sueldoB", "gastoCasa"].some((k) => c[k] !== "") || c.gasto.importe > 0 || c.ingreso.importe > 0 || c.meta.importe > 0;
  function ysiResultado() {
    const c = ysiCambios();
    if (!ysiHay(c)) return `<div class="empty">Cambiad algo arriba y aquí veréis la diferencia con vuestro plan de ahora.</div>`;
    let r;
    try { r = C.simular(S.datos, hoyVista(), c); } catch (e) { return `<div class="empty">No se ha podido calcular: ${esc(e.message)}</div>`; }
    const a = r.antes, b = r.despues;
    if (!a || !b) return "";
    const fecha = (x) => (x === "ya" ? "Ya está" : x ? C.mesCorto(x) : "No en la previsión");
    const dF = (x, y) => (x === y ? "" : x === "ya" || y === "ya" ? "" : !x ? "delta-pos" : !y ? "delta-neg" : y > x ? "delta-neg" : "delta-pos");
    const dE = (x, y, masMejor) => (Math.round(x) === Math.round(y) ? "" : (y > x) === masMejor ? "delta-pos" : "delta-neg");
    const fila = (t, x, y, cls) => `<div class="nv-fila ysi-f"><span>${t}</span><span><b class="num ${cls || ""}">${y}</b>${x !== y ? `<small>ahora: ${x}</small>` : `<small>igual</small>`}</span></div>`;
    const filas = [
      fila(`Ahorráis al mes (desde ${C.mesCorto(r.desde)})`, eur(a.capacidad), eur(b.capacidad), dE(a.capacidad, b.capacidad, true)),
      Math.round(a.dineroPersonal) !== Math.round(b.dineroPersonal) ? fila("Dinero personal de los dos", eur(a.dineroPersonal), eur(b.dineroPersonal), dE(a.dineroPersonal, b.dineroPersonal, true)) : "",
      fila("Colchones llenos", fecha(a.personales), fecha(b.personales), dF(a.personales, b.personales)),
      fila("Hucha de emergencia llena", fecha(a.emergencia), fecha(b.emergencia), dF(a.emergencia, b.emergencia)),
      fila("Ahorrado dentro de 1 año", eur(a.patrimonio12), eur(b.patrimonio12), dE(a.patrimonio12, b.patrimonio12, true)),
      fila(`Ahorrado en ${C.mesCorto(b.mesFin)}`, eur(a.patrimonioFin), eur(b.patrimonioFin), dE(a.patrimonioFin, b.patrimonioFin, true)),
    ].join("");
    const estado = (x) => (!x ? "—" : x.llega ? "Llega" : `Faltan ${eur(x.falta)}${x.fechaRealista ? ` · llegaría en ${C.mesCorto(x.fechaRealista)}` : ""}`);
    const metas = b.metas.map((y) => {
      const x = a.metas.find((z) => z.id === y.id);
      const cls = x && x.llega === y.llega && Math.round(x.falta) === Math.round(y.falta) ? "" : y.llega ? "delta-pos" : "delta-neg";
      return fila(`${y.nueva ? "Nueva: " : ""}${esc(y.nombre)}<small>${C.mesCorto(y.mes)} · ${eur(y.importe)}</small>`, y.nueva ? "no existe" : estado(x), estado(y), y.nueva ? (y.llega ? "delta-pos" : "delta-neg") : cls);
    }).join("");
    const pierden = b.metas.filter((y) => !y.nueva && !y.llega && (a.metas.find((z) => z.id === y.id) || {}).llega);
    const nueva = b.metas.find((y) => y.nueva);
    const difCap = Math.round(b.capacidad - a.capacidad);
    const frases = [];
    if (difCap) frases.push(`ahorraríais ${eur(Math.abs(difCap))} ${difCap < 0 ? "menos" : "más"} al mes`);
    if (nueva) frases.push(nueva.llega ? `«${esc(nueva.nombre)}» llegaría a tiempo` : `a «${esc(nueva.nombre)}» le faltarían ${eur(nueva.falta)}`);
    if (pierden.length) frases.push(`${pierden.length === 1 ? `«${esc(pierden[0].nombre)}» dejaría` : `${pierden.length} metas dejarían`} de llegar a tiempo`);
    else if (b.metas.some((y) => !y.nueva)) frases.push(b.aTiempo - (nueva && nueva.llega ? 1 : 0) >= a.aTiempo ? "las demás metas siguen igual o mejor" : "alguna meta va peor");
    const dPat = Math.round(b.patrimonioFin - a.patrimonioFin);
    if (dPat) frases.push(`en ${C.mesCorto(b.mesFin)} tendríais ${eur(Math.abs(dPat))} ${dPat < 0 ? "menos" : "más"}`);
    const resumen = frases.length ? `<p class="lede" style="margin:0 0 12px">Con este cambio ${frases.join(", ")}.</p>` : "";
    return `${resumen}<div class="ysi-lista">${filas}</div><h3 class="h3" style="margin:14px 0 2px">Metas</h3><div class="ysi-lista">${metas || `<p class="sub">No hay metas pendientes.</p>`}</div><p class="note">Sin contar lo que gane o pierda la bolsa, como el plan. Nada de esto se guarda.</p>`;
  }
  let ysiTimer = null;
  function pintarYsi() { clearTimeout(ysiTimer); ysiTimer = setTimeout(() => { const el = $("#ysi-res"); if (el) el.innerHTML = ysiResultado(); }, 250); }
  function vYsi() {
    const A = S.A;
    if (A.vacio) return vVacio();
    if (!S.ysi) S.ysi = ysiVacio();
    const y = S.ysi, N = A.nombres, P = C.paramsEnFecha(S.datos, y.desde + "-03");
    const inp = (path, label, ph, extra) => { const [a, b] = path.split("."); const v = b ? y[a][b] : y[a]; return `<div class="field"><label for="ysi-${path}">${label}</label><input id="ysi-${path}" class="input${extra === "mes" ? "" : extra === "txt" ? "" : " num-in"}" ${extra === "mes" ? 'type="month"' : extra === "txt" ? 'maxlength="40"' : 'inputmode="decimal"'} data-ysi="${path}" value="${esc(v)}" placeholder="${esc(ph || "")}" autocomplete="off"></div>`; };
    const atajo = (t, act, v) => `<button type="button" class="chip" data-act="${act}" data-v="${v}">${t}</button>`;
    const red = (m) => Math.round((m === "A" ? P.ingresos.miembroA : P.ingresos.miembroB) * 0.875);
    const lleno = (g) => Object.keys(y[g]).some((k) => k !== "mes" && k !== "fecha" && k !== "hucha" && k !== "usaInversion" && String(y[g][k]).trim() !== "");
    const fold = (t, body, open) => `<details class="fold nv-fold"${open ? " open" : ""}><summary>${ico("chev")}${t}</summary><div class="fold-b">${body}</div></details>`;
    const res = `<section class="card" id="sec-ysi-res">${cardHead("¿Qué queréis probar?", "Tocad un atajo o rellenad abajo solo lo que cambie.")}
      <div class="chips" style="margin-bottom:14px">${atajo(`Reducción de jornada de ${esc(N.A)}`, "ysi-atajo", "redA")}${atajo(`Reducción de jornada de ${esc(N.B)}`, "ysi-atajo", "redB")}${atajo("Un coche de 15.000 €", "ysi-atajo", "coche")}${atajo("Una avería de 3.000 €", "ysi-atajo", "averia")}</div>
      <h3 class="h3" style="margin:4px 0 6px">Qué cambiaría</h3><div id="ysi-res">${ysiResultado()}</div></section>`;
    const form = `<section class="card">${cardHead("Ajustar a mano", "")}
      ${fold("Cada mes: nóminas y gasto de casa", `<div class="form-grid two">${inp("desde", "Desde", "", "mes")}<div></div>${inp("sueldoA", `Nómina de ${esc(N.A)}`, eur(P.ingresos.miembroA))}${inp("sueldoB", `Nómina de ${esc(N.B)}`, eur(P.ingresos.miembroB))}${inp("gastoCasa", "Gasto de casa al mes", eur(P.gastoFamiliar.total))}</div>
      <p class="note">Reducción de jornada: la nómina baja más o menos en la misma proporción (de 40 a 35 horas, un 12,5 %). El atajo propone ${eur(red("A"))} para ${esc(N.A)} y ${eur(red("B"))} para ${esc(N.B)}.</p>`, true)}
      ${fold("Una meta nueva", `<div class="form-grid two">${inp("meta.nombre", "Qué", "Coche, viaje…", "txt")}${inp("meta.importe", "Cuánto", "15.000 €")}${inp("meta.fecha", "Para cuándo", "", "mes")}<label class="ia-sw" style="align-self:end;margin-bottom:8px"><input type="checkbox" data-ysi-chk="meta.usaInversion" ${y.meta.usaInversion ? "checked" : ""}><span class="ia-sw-t"></span><span>Puede usar Inversión</span></label></div>`, lleno("meta"))}
      ${fold("Un gasto que no estaba previsto", `<div class="form-grid two">${inp("gasto.concepto", "Qué", "Avería, mudanza…", "txt")}${inp("gasto.importe", "Cuánto", "3.000 €")}${inp("gasto.mes", "Cuándo", "", "mes")}<div class="field"><label for="ysi-hucha">De qué hucha</label><select id="ysi-hucha" class="input" data-ysi-sel="gasto.hucha">${[["objetivos", "Metas (Objetivos)"], ["emergencia", "Emergencia"], ["inversion", "Inversión"]].map(([k, t]) => `<option value="${k}" ${y.gasto.hucha === k ? "selected" : ""}>${t}</option>`).join("")}</select></div></div>`, lleno("gasto"))}
      ${fold("Un dinero que entra", `<div class="form-grid two">${inp("ingreso.concepto", "Qué", "Venta, herencia, bonus…", "txt")}${inp("ingreso.importe", "Cuánto", "10.000 €")}${inp("ingreso.mes", "Cuándo", "", "mes")}</div>`, lleno("ingreso"))}
      <div class="btn-row" style="margin-top:14px"><button type="button" class="btn" data-act="ysi-borrar">Empezar de cero</button><button type="button" class="btn primary ysi-ver" data-act="ysi-ver">Ver qué cambiaría</button></div></section>`;
    return head("¿Y si…?", "Probad un cambio sin tocar vuestros datos", "Una bajada de sueldo, un coche, una avería… La app lo calcula aparte y lo compara con el plan.") +
      `<div class="grid-2 lay-cols"><div class="stack-l">${res}</div><div class="stack-l">${form}</div></div>`;
  }
  function ysiAtajo(v) {
    const P = C.paramsEnFecha(S.datos, S.ysi.desde + "-03");
    if (v === "redA") S.ysi.sueldoA = fmtIn(Math.round(P.ingresos.miembroA * 0.875));
    if (v === "redB") S.ysi.sueldoB = fmtIn(Math.round(P.ingresos.miembroB * 0.875));
    if (v === "coche") S.ysi.meta = { importe: "15000", fecha: C.addMonths(C.ymDe(hoyVista()), 24), nombre: "Coche", usaInversion: false };
    if (v === "averia") S.ysi.gasto = { importe: "3000", mes: C.addMonths(C.ymDe(hoyVista()), 2), hucha: "emergencia", concepto: "Avería" };
    render();
  }

  /** En el móvil, la pestaña elegida de Ahorros siempre a la vista (no caben todas) */
  function verPestana() { const b = $('.nv-chips [aria-selected="true"]'); if (b) b.parentNode.scrollLeft = b.offsetLeft - (b.parentNode.clientWidth - b.offsetWidth) / 2; }
  function vAhorros() {
    const tab = AH_TABS.some((t) => t[0] === S.ui.ahTab) ? S.ui.ahTab : "huchas";
    const chips = `<div class="nv-chips" role="tablist" aria-label="Ahorros">${AH_TABS.map(([k, t]) => `<button type="button" role="tab" aria-selected="${k === tab}" data-act="nv-ah" data-v="${k}">${t}</button>`).join("")}</div>`;
    const body = tab === "metas" ? vMetas() : tab === "ninos" ? vNinos() : tab === "evolucion" ? vEvolucion() : tab === "movimientos" ? vExtra() : vHuchas();
    return chips + body;
  }

  /* ---------- Ajustes ---------- */
  function vAjustes() {
    // desde Ajustes, cada opción se abre sola y con «‹ Ajustes» arriba (data-act="aj-ir")
    const item = (icono, act, r, t, s) => opcion(icono, `data-act="${act === "nv-cfg" || act === "ir" ? "aj-ir" : act}" ${r ? `data-r="${r}"` : ""} ${act === "nv-cfg" ? 'data-cfg="1"' : ""}`, t, s);
    const lista = (t, filas) => `<section class="card${t.startsWith("Ayuda") ? " aj-fin" : ""}"><h2 class="lista-t">${t}</h2><div class="more-list">${filas.join("")}</div></section>`;
    const est = (on, t) => `<span class="mi-est${on ? ` ${on}` : ""}">${t}</span>`;
    const familia = lista("Lo de la familia", [
      item("reglas", "nv-cfg", "sec-anexo", "Nuestras reglas", "Sueldos, gasto de casa, dinero de cada uno, lo que debe tener cada hucha y pagas extra"),
      item("registrar", "nv-regla", "", "Ha cambiado algo (sueldo, gasto de casa…)", "Os guía para apuntar el cambio desde la fecha que digáis"),
      item("recibo", "nv-cfg", "sec-dom", "Recibos", "Lo que se cobra solo en cada cuenta"),
      item("transf", "nv-cfg", "sec-ordenes", "Transferencias automáticas", `Las que hace ${BN.d} cada mes y el camino del dinero`),
      item("banco", "nv-cfg", "sec-bancos", "Bancos, intereses e impuestos", "Cómo se llaman vuestros bancos, qué interés dan y de quién es la inversión"),
      item("idea", "ir", "ysi", "¿Y si…?", "Probad un cambio (sueldo, coche, avería) sin tocar vuestros datos"),
      item("copia", "ir", "datos", "Copias y dispositivos", "Guardar en iCloud, abrir en otro móvil, deshacer, fotos de saldos anteriores y ejemplos")]);
    const sy = syCfg(), av = avCfg(), bq = bloqueoGuardado();
    const movil = lista("Este móvil", [
      item("nube", "ir", "aj-guardado", "Guardado automático", sy ? (S.sinCopiar ? est("ojo", "Activado · hay cambios sin guardar") : est("on", "Activado · todo guardado")) : est("", "Sin activar · los dos móviles al día, cifrado")),
      item("campana", "ir", "aj-avisos", "Avisos en el móvil", av ? est("on", `Activados · ${esc(avNombre(av.persona))}`) : est("", "Sin activar · recibos, pasos del mes, cambios del otro")),
      item("lock", "ir", "aj-bloqueo", "Bloquear con Face ID", bq ? est("on", "Activado") : est("", "Sin activar"))]);
    const ayuda = lista("Ayuda y avanzado", [
      item("ia", "ir", "asistente", "Asistente", "Pregúntale cómo se hace algo o por vuestras cifras"),
      item("mano", "nv-bienvenida", "", "Repetir la bienvenida", "Cinco pantallas para entender la app"),
      item("configuracion", "nv-cfg", "sec-escenario", "Avanzado", "Cómo se calcula la bolsa, meses de previsión y margen de los recibos")]);
    return head("", "Ajustes", "Vuestras reglas y cómo queréis ver la app. Lo de aspecto se elige en cada móvil.") + `<div class="hoy-lay aj-lay"><div class="hoy-col">${familia}${movil}</div><div class="hoy-col">${cardAspecto()}${ayuda}</div></div>`;
  }
  /** Aspecto: cuánto se ve, claro u oscuro y el estilo. Se guarda en este móvil (S.ui), no en los datos */
  function cardAspecto() {
    const v = completa() ? "completa" : "sencilla";
    const modo = root.getAttribute("data-sff");
    const act = estiloActual();
    const muestra = (k) => `<span class="est-m" data-estilo="${k}" data-sff="${modo}" aria-hidden="true"><b>1.250 €</b><i class="m-t"><i class="m-l"></i><i class="m-b"></i></i></span>`;
    return `<section class="card aj-primero" id="sec-aspecto"><h2 class="lista-t">Aspecto</h2>
      <div class="stack-l"><div class="field"><span class="lbl">¿Cuánto queréis ver?</span><div class="seg block" role="group" aria-label="¿Cuánto queréis ver?"><button type="button" data-act="nv-vista" data-v="sencilla" aria-pressed="${v === "sencilla"}">Sencilla</button><button type="button" data-act="nv-vista" data-v="completa" aria-pressed="${v === "completa"}">Completa</button></div>
        <p class="note" style="margin:0">${v === "sencilla" ? "Sencilla: lo de cada día y cada mes. Con la completa veis además la previsión de la bolsa, el resumen detallado, cómo proteger las metas y otros meses." : "Completa: todo a la vista. Con la sencilla se queda solo lo de cada día y cada mes."} Los datos son los mismos.</p></div>
      <div class="field"><span class="lbl">Claro u oscuro</span>${segTema()}</div>
      <div class="field"><span class="lbl">Estilo</span><div class="est-l" role="group" aria-label="Estilo">${ESTILOS.map(([k, t, d]) => `<button type="button" class="est" data-act="estilo" data-v="${k}" aria-pressed="${act === k}">${muestra(k)}<span class="est-n">${t}${act === k ? ico("check") : ""}</span><small>${d}</small></button>`).join("")}</div></div></div></section>`;
  }
  const segTema = () => `<div class="seg block" role="group" aria-label="Claro u oscuro">${[["claro", "Claro"], ["oscuro", "Oscuro"], ["sistema", "Automático"]].map(([k, t]) => `<button type="button" data-act="tema" data-v="${k}" aria-pressed="${S.ui.tema === k}">${t}</button>`).join("")}</div>${S.ui.tema === "sistema" ? `<p class="note" style="margin:0">Automático: como lo tenga puesto el móvil.</p>` : ""}`;
  /** Una opción de Ajustes en su propia pantalla, con vuelta a la lista */
  function vAjusteSub(titulo, card) {
    void titulo;
    return `<div class="nv-col aj-volver"><button type="button" class="btn small ghost" data-act="ir" data-r="ajustes">${ico("left")}Ajustes</button></div><div class="stack-l nv-col">${card}</div>`;
  }

  /* ---------- Apuntar (+) ---------- */
  function abrirApuntar() {
    if (S.A.vacio) { ir("hoy"); return; }
    const IC = { foto: "foto", comovoy: "ritmo", gasto: "sale", ingreso: "entra", trf: "transf", meta: "metas", nino: "ninos", prever: "luego" };
    const op = (v, t, s) => opcion(IC[v], `data-act="nv-ap" data-v="${v}"`, t, s);
    abrirSheet({ titulo: "¿Qué ha pasado?", cuerpo: `<div class="more-list">
      ${op("foto", "Anotar los saldos de hoy", "La foto de saldos: lo que hay en cada hucha y cada cuenta")}
      ${op("comovoy", "¿Cómo voy de gasto?", `Lo que hay hoy en las cuentas de ${BN.d}, para ver si gastáis de más`)}
      ${op("gasto", "He pagado algo que no es del día a día", "Una avería, un regalo caro, un viaje")}
      ${op("ingreso", "Ha entrado dinero que no es nómina", "Hacienda, una venta, un regalo, un bonus")}
      ${op("trf", "He movido dinero entre nuestras cuentas", `Por ejemplo, de Emergencia a ${BN.d}`)}
      ${op("meta", "Hemos pagado una meta", "Vacaciones, reforma…")}
      ${op("nino", "Dinero para los niños", "Una aportación extra a su cuenta")}
      ${op("prever", "Quiero prever algo que pasará", "Un gasto o un ingreso futuro, para verlo en el plan")}</div>` });
  }
  function apuntar(v) {
    const A = S.A;
    if (v === "foto") { cerrarSheet(); return ir("registrar"); }
    if (v === "comovoy") return abrirComoVoyHoy();
    if (v === "gasto") return abrirImprevisto(null);
    if (v === "ingreso") return abrirIngreso(null);
    if (v === "trf") return abrirTransferencia(null, { fecha: hoyVista() });
    if (v === "nino") { if (!(S.datos.ninos || []).length) { cerrarSheet(); toast("Primero cread la cuenta del niño en Ahorros › Niños"); S.ui.ahTab = "ninos"; ir("ahorros"); return; } return abrirExtraNino(null, null); }
    if (v === "prever") return abrirSheet({ titulo: "¿Qué quieres prever?", cuerpo: `<div class="more-list">${opcion("sale", 'data-act="nv-ap" data-v="gasto-prev"', "Un gasto futuro", "Para ver cómo afecta a las huchas")}${opcion("entra", 'data-act="nv-ap" data-v="ingreso-prev"', "Un ingreso futuro", "Por ejemplo, la devolución de Hacienda")}</div>` });
    if (v === "gasto-prev") { abrirImprevisto(null); if (S.imp) { S.imp.tipo = "simulado"; const b = $('[data-act="imp-tipo"][data-v="simulado"]'); if (b) b.click(); } return; }
    if (v === "ingreso-prev") return abrirIngreso(null, { tipo: "previsto" });
    if (v === "meta") {
      const its = (A.metas ? A.metas.vencidas.concat(A.metas.instancias) : []).slice(0, 8);
      if (!its.length) { cerrarSheet(); toast("No hay metas pendientes"); return; }
      return abrirSheet({ titulo: "¿Qué meta habéis pagado?", cuerpo: `<div class="more-list">${its.map((it) => `${opcion("metas", `data-act="meta-pagar" data-id="${esc(it.meta.id)}" data-clave="${esc(it.clave)}" data-mes="${esc(it.mes)}"`, esc(it.meta.nombre), `${esc(C.mesLargo(it.mes))} · ${eur(it.meta.importe)}`)}`).join("")}</div>` });
    }
  }

  /* ---------- Bienvenida ---------- */
  const BV_ = () => [
    ["Vuestro dinero, en cinco huchas", `Un colchón para cada uno, una hucha de emergencia, una para metas (vacaciones, casa) y una de inversión. Las cuentas de ${BN.d} son para gastar. La app os dice cuánto va a cada hucha cada mes.`],
    ["Tres etapas, en orden", "Primero se llenan los colchones y la hucha de emergencia. Cuando están llenos, el ahorro va a metas e inversión. La app cambia de etapa sola y os avisa."],
    ["Cada mes, un calendario", "En «Mi mes» está el mes en un calendario: cada día con lo que pasa. Casi todo lo hace el banco solo; vosotros repartís el día 4 y el día 5 hacéis la foto de saldos y cerráis el mes. Unos 10 minutos."],
    ["¿Ha pasado algo? Pulsad +", "Un gasto que no es del día a día, dinero que entra y no es nómina, una transferencia entre vuestras cuentas o el pago de una meta. Se elige una frase y la app sabe dónde guardarlo."],
    syActivo() ? ["Guardar cambios", "Cuando cambiéis algo, arriba sale «Guardar cambios»: veis la lista, descartáis lo que no queráis y se guarda cifrado; el otro móvil lo tiene al abrir la app. Lo que no guardéis se queda solo en ese móvil. Una vez al mes, guardad también la copia en iCloud. En Ajustes elegís cuánto queréis ver y el estilo."] : ["La copia, en iCloud", "Los datos viven en cada móvil. Al cerrar el mes, guardad la copia (botón de la flecha hacia abajo) en iCloud. Para verlo en otro móvil, abrid esa copia. En Ajustes elegís cuánto queréis ver y el estilo."],
  ];
  function abrirBienvenida(i) {
    i = Math.max(0, Math.min(BV_().length - 1, i || 0));
    S.bv = i;
    const [t, s] = BV_()[i];
    abrirSheet({ titulo: `Bienvenida · ${i + 1} de ${BV_().length}`, cuerpo: `<div class="nv-bv"><div class="nv-bv-n">${i + 1}</div><h3 class="h2">${t}</h3><p class="lede" style="margin:0">${s}</p><div class="cierre-pr" aria-hidden="true">${BV_().map((_, k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div></div>`,
      pie: `${i > 0 ? `<button type="button" class="btn" data-act="nv-bv" data-i="${i - 1}">Anterior</button>` : `<button type="button" class="btn" data-act="nv-bv-fin">Saltar</button>`}<button type="button" class="btn primary" data-act="${i < BV_().length - 1 ? "nv-bv" : "nv-bv-fin"}" data-i="${i + 1}">${i < BV_().length - 1 ? "Siguiente" : "Empezar"}</button>`,
      onClose: () => LS.set("sff4.bienvenida", "1") });
  }

  /* ---------- Cambiar una regla, guiado ---------- */
  const REGLAS = [["sueldoA", "El sueldo de A", "ingresos.miembroA"], ["sueldoB", "El sueldo de B", "ingresos.miembroB"], ["casa", "Lo que gastamos en casa", "gastoFamiliar.total"], ["personal", "El dinero que se queda cada uno", "dineroPersonal.limiteMaximoMayorAportante"], ["pagas", "Las pagas extra", null], ["otra", "Otra cosa", null]];
  function abrirRegla() {
    const N = S.A.nombres;
    abrirSheet({ titulo: "¿Qué ha cambiado?", cuerpo: `<p class="sub" style="margin:0 0 10px">Se crea una versión nueva de vuestras reglas desde la fecha que digáis. Lo anterior se conserva.</p><div class="more-list">${REGLAS.map(([k, t]) => opcion({ sueldoA: "nomina", sueldoB: "nomina", casa: "resumen", personal: "ahorro", pagas: "entra", otra: "registrar" }[k], `data-act="nv-regla-op" data-v="${k}"`, esc(t.replace("de A", `de ${N.A}`).replace("de B", `de ${N.B}`)))).join("")}</div>` });
  }
  function reglaOp(k) {
    const N = S.A.nombres;
    const r = REGLAS.find((x) => x[0] === k);
    abrirAnexo({});
    if (!S.anx || !r) return;
    const motivo = { sueldoA: `Cambio de sueldo de ${N.A}`, sueldoB: `Cambio de sueldo de ${N.B}`, casa: "Cambio del gasto de casa", personal: "Cambio del dinero personal", pagas: "Cambio de las pagas extra", otra: "" }[k];
    S.anx.motivo = motivo;
    const m = $("[data-anx-mot]"); if (m) m.value = motivo;
    requestAnimationFrame(() => {
      const el = r[2] ? $(`[data-anx="${r[2]}"]`) : k === "pagas" ? $("[data-anx-pagas]") : $("[data-anx-vig]");
      if (el) { el.scrollIntoView({ block: "center" }); if (el.focus) el.focus({ preventScroll: true }); }
      toast("Poned la fecha «Vigente desde», cambiad el dato y guardad");
    });
  }

  /* ---------- Bloqueo con Face ID (solo diseño sencillo) ----------
   * Usa una llave de acceso (WebAuthn) del propio dispositivo: Face ID / Touch ID y, si fallan, el código del iPhone.
   * La app no ve ni guarda nada biométrico ni el código: solo el id de la llave, en este navegador (no va en el JSON).
   * Es una cortina de privacidad: los datos del navegador no se cifran.
   */
  const K_BLOQ = "sff4.bloqueo";
  const BLOQ_MIN = 60 * 1000; // al volver a la app tras 1 minuto fuera, se vuelve a bloquear
  const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const deB64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
  const azar = (n) => crypto.getRandomValues(new Uint8Array(n));
  const bloqueoGuardado = () => { try { const x = JSON.parse(LS.get(K_BLOQ) || "null"); return x && x.id ? x : null; } catch (e) { return null; } };
  const enMarco = () => { try { return window.self !== window.top; } catch (e) { return true; } };
  let bloqDisp = null;
  async function bloqueoDisponible() {
    if (bloqDisp != null) return bloqDisp;
    try {
      bloqDisp = !enMarco() && window.isSecureContext && !!window.PublicKeyCredential && !!navigator.credentials &&
        (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
    } catch (e) { bloqDisp = false; }
    return bloqDisp;
  }
  /** Pide Face ID (o el código del iPhone). Devuelve true si el dispositivo ha verificado a la persona. */
  async function verificarPersona() {
    const b = bloqueoGuardado();
    if (!b) return true;
    const r = await navigator.credentials.get({ publicKey: { challenge: azar(32), allowCredentials: [{ type: "public-key", id: deB64u(b.id) }], userVerification: "required", timeout: 60000 } });
    if (!r || !r.response || !r.response.authenticatorData) return false;
    const flags = new Uint8Array(r.response.authenticatorData)[32];
    return (flags & 0x04) !== 0; // bit UV: la persona se ha verificado (cara, huella o código)
  }
  async function activarBloqueo() {
    if (!(await bloqueoDisponible())) { toast("Este dispositivo o esta página no permite Face ID"); return; }
    try {
      const N = S.A.nombres || { A: "", B: "" };
      const cred = await navigator.credentials.create({ publicKey: {
        rp: { name: "Sistema Financiero Familiar" },
        user: { id: azar(16), name: "finanzas-familia", displayName: `Finanzas de ${N.A} y ${N.B}`.trim() },
        challenge: azar(32),
        pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "preferred" },
        timeout: 60000, attestation: "none",
      } });
      if (!cred) return;
      LS.set(K_BLOQ, JSON.stringify({ id: b64u(cred.rawId), creado: C.nowISO() }));
      toast("Bloqueo con Face ID activado");
      render();
    } catch (e) { toast(e && e.name === "NotAllowedError" ? "Cancelado" : "No se ha podido activar el bloqueo"); }
  }
  async function quitarBloqueo() {
    try { if (!(await verificarPersona())) { toast("No se ha podido verificar"); return; } }
    catch (e) { toast(e && e.name === "NotAllowedError" ? "Cancelado" : "No se ha podido verificar"); return; }
    LS.del(K_BLOQ);
    toast("Bloqueo quitado");
    render();
  }
  function pintarBloqueo(msg) {
    let el = doc.getElementById("bloqueo");
    if (!el) { el = doc.createElement("div"); el.id = "bloqueo"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-labelledby", "bloqueo-t"); doc.body.appendChild(el); }
    doc.body.classList.add("bloqueada");
    el.innerHTML = `<div class="bloq-c"><span class="bloq-ico" aria-hidden="true">${ico("lock")}</span><h1 id="bloqueo-t" class="headline">Finanzas de casa</h1><p class="sub">Bloqueado con Face ID</p><button type="button" class="btn primary block" data-act="desbloquear">Desbloquear con Face ID</button>${msg ? `<p class="bloq-err" role="alert">${esc(msg)}</p>` : ""}<details class="bloq-ayuda"><summary>¿No puedes entrar?</summary><p class="sub">Si Face ID no te reconoce, el iPhone ofrece su código de desbloqueo. Si borraste la llave de acceso de esta app (Ajustes del iPhone → Contraseñas), borra los datos de esta web y abre tu copia de iCloud: los datos se recuperan, y el bloqueo se activa otra vez en Ajustes.</p></details></div>`;
    const b = el.querySelector("[data-act=desbloquear]");
    if (b) b.focus({ preventScroll: true });
  }
  function quitarCortina() { const el = doc.getElementById("bloqueo"); if (el) el.remove(); doc.body.classList.remove("bloqueada"); }
  async function desbloquear() {
    try { if (await verificarPersona()) { quitarCortina(); return; } pintarBloqueo("No se ha podido verificar. Prueba otra vez."); }
    catch (e) { pintarBloqueo(e && e.name === "NotAllowedError" ? "Cancelado o no reconocido. Prueba otra vez." : "No se ha podido usar Face ID aquí."); }
  }
  let ocultaDesde = 0;
  function vigilarBloqueo() {
    doc.addEventListener("visibilitychange", () => {
      if (!bloqueoGuardado()) return;
      if (doc.visibilityState === "hidden") ocultaDesde = Date.now();
      else if (ocultaDesde && Date.now() - ocultaDesde > BLOQ_MIN && !doc.getElementById("bloqueo")) { cerrarSheet(true); pintarBloqueo(""); }
    });
  }
  function cardBloqueo() {
    const b = bloqueoGuardado();
    const id = "bloq-estado";
    S.mounts.push(async () => {
      const ok = await bloqueoDisponible();
      const el = doc.getElementById(id);
      if (!el) return;
      if (b) el.innerHTML = `<p class="sub">Activado el ${esc(C.fechaCorta(b.creado.slice(0, 10)))}. Al abrir la app (o al volver tras un minuto fuera) pide Face ID; si falla, el código del iPhone.</p><button type="button" class="btn" data-act="bloq-quitar">Quitar el bloqueo</button>`;
      else if (ok) el.innerHTML = `<p class="sub">Al abrir la app pedirá Face ID (o el código del iPhone). Se activa en cada móvil por separado.</p><button type="button" class="btn primary" data-act="bloq-activar">Activar</button>`;
      else el.innerHTML = `<p class="sub">${enMarco() ? "En la vista previa no se puede. Actívalo en la app instalada." : "Este dispositivo o navegador no ofrece Face ID / Touch ID para webs."}</p>`;
    });
    return `<section class="card">${cardHead("Bloquear con Face ID", "Para que nadie cotillee si coge tu móvil desbloqueado")}<div id="${id}"><p class="sub">Comprobando…</p></div><p class="note" style="margin-top:10px">${ico("info")}<span>Es una cortina de privacidad: los datos del navegador no se cifran.</span></p></section>`;
  }

  /* ================= GUARDAR CAMBIOS (diseño sencillo) =================
   * Lista de lo cambiado desde lo último guardado (la copia subida con el guardado automático o, sin él,
   * el último archivo abierto o descargado), con «Descartar» en cada cambio. Después: subir (cifrado) o
   * descargar el archivo. Lo que no se guarda se queda solo en este móvil (sirve para simular). */
  const AJ_NOMBRES = { bancos: "Nombres de los bancos", intereses: "Interés de las huchas", inversionTitular: "Titular de Inversión", ordenesDesdeComun: "Camino del dinero", escenarioInversion: "Supuestos de la bolsa", techoObjetivos: "Techo de Objetivos", mesesAProyectar: "Meses de previsión", margenAproximados: "Margen de recibos aproximados", ninosEnGasto: "Lo de los niños en el gasto familiar" };
  /** Lo último guardado: la copia subida (guardado automático), el último archivo abierto o descargado o,
   *  si en este navegador no se ha abierto ni descargado ninguno, los datos que trae la app (artifact) */
  function baseGuardada() {
    let t = syActivo() ? LS.get(SY_K.base) : LS.get(K.snap);
    if (!t && !syActivo() && HAY_INICIAL) t = DATA_INICIAL;
    if (!t) return null;
    try { return C.normalizar(t).datos; } catch (e) { return null; }
  }
  /* ---- detalle de cada cambio: campo, valor antes y valor ahora ---- */
  const GC_ET = { importe: "Importe", fecha: "Fecha", concepto: "Concepto", descripcion: "Descripción", nombre: "Nombre", dia: "Día del mes", cuenta: "Cuenta", origen: "Desde", destino: "Hasta", desde: "Desde", hasta: "Hasta", cadaMeses: "Cada cuántos meses", importeTipo: "Tipo de importe", personal: "Solo de esa persona", hucha: "Hucha", vigenteDesde: "Vigente desde", pagada: "Pagada", mes: "Mes", diario: "Banco del día a día", colchones: "Banco de los colchones", metas: "Banco de las metas", nota: "Nota", notas: "Notas", tipo: "Tipo", miembro: "Quién" };
  const gcEtiqueta = (path) => { const k = path.split(".").pop(); if (GC_ET[k]) return GC_ET[k]; const t = k.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };
  function gcValor(path, v, d) {
    if (v === undefined || v === null || v === "") return "—";
    if (typeof v === "boolean") return v ? "Sí" : "No";
    const k = path.split(".").pop();
    if (typeof v === "number") return /interes|tasa|margen/i.test(path) ? `${String(v).replace(".", ",")} %` : /importe|saldo|objetivo|valor|sueldo|coste|total|aportado|fondo|techo|gasto|ingreso|paga|cuota/i.test(k) ? eur2(v) : String(v).replace(".", ",");
    if (typeof v === "string") {
      if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return C.fechaCorta(v);
      if (/^\d{4}-\d{2}$/.test(v)) return C.mesLargo(v);
      if (/cuenta|origen|destino|hucha/i.test(k)) { try { const P = C.paramsCiclo(d, C.ymDe(C.hoyISO())); const n = C.nombreCuentaT(v, P, d); if (n) return n; } catch (e) { /* se queda el texto */ } }
      return v.length > 40 ? v.slice(0, 38) + "…" : v;
    }
    return JSON.stringify(v).slice(0, 40);
  }
  function gcCampos(a, b, d) {
    const plano = (o, p, out) => { if (o && typeof o === "object" && !Array.isArray(o)) Object.keys(o).forEach((k) => plano(o[k], p ? `${p}.${k}` : k, out)); else out[p] = o; return out; };
    const A = plano(a || {}, "", {}), B = plano(b || {}, "", {});
    return Array.from(new Set(Object.keys(A).concat(Object.keys(B))))
      .filter((k) => k && !/(^|\.)(id|guardadoEn|guardadoPor)$/.test(k) && JSON.stringify(A[k]) !== JSON.stringify(B[k]))
      .map((k) => ({ k: gcEtiqueta(k), a: gcValor(k, A[k], d), b: gcValor(k, B[k], d) }));
  }
  function gcNombreOrden(o, d) {
    const N = (S.A && S.A.nombres) || { A: "A", B: "B" };
    const dc = C.ordenesDesdeComun(d);
    const dst = C.destinosDe(o.miembro, dc).concat(C.DESTINOS, C.DESTINOS_COMUN.comun, C.DESTINOS_COMUN.miembro).find((x) => x.key === o.destino);
    return `${o.miembro === "C" ? "Común" : N[o.miembro] || o.miembro} → ${dst ? dst.nombre : o.destino}`;
  }
  function cambiosSinGuardar() {
    const base = baseGuardada();
    if (!base) return null;
    return gcLista(base, C.normalizar(JSON.stringify(C.serializar(datosCompletos()))).datos);
  }
  /** La lista de cambios entre dos juegos de datos, agrupada y con detalle (la usan «Guardar cambios» y «Cambios del otro») */
  function gcLista(base, ahora) {
    const crudo = avDiferencias(base, ahora);
    const out = [];
    let grupoOrd = null;
    crudo.forEach((c) => {
      const antes = c.col === "ajustes" ? null : (base[c.col] || []).find((x) => x.id === c.id);
      const nuevo = c.col === "ajustes" ? null : (ahora[c.col] || []).find((x) => x.id === c.id);
      if (c.col === "ajustes") {
        const a0 = avAjustes(base)[c.id], a1 = avAjustes(ahora)[c.id];
        const det = gcCampos({ [c.id]: a0 }, { [c.id]: a1 }, ahora);
        out.push(Object.assign({}, c, { t: AJ_NOMBRES[c.id] || c.id, ts: AJ_NOMBRES[c.id] || c.id, det }));
        return;
      }
      if (c.col === "ordenesPermanentes") {
        const o = nuevo || antes;
        const det = c.acc === "cambio" ? [{ k: gcNombreOrden(o, ahora), a: gcValor("importe", antes.importe), b: gcValor("importe", nuevo.importe) }]
          : c.acc === "nuevo" ? [{ k: gcNombreOrden(o, ahora), a: "—", b: gcValor("importe", nuevo.importe) }]
          : [{ k: gcNombreOrden(o, base), a: gcValor("importe", antes.importe), b: "ya no hay" }];
        if (!grupoOrd) { grupoOrd = { col: "ordenesPermanentes", id: "ordenes", acc: "cambio", t: "Transferencias automáticas", items: [], det: [] }; out.push(grupoOrd); }
        grupoOrd.items.push(c); grupoOrd.det = grupoOrd.det.concat(det);
        return;
      }
      const det = c.acc === "cambio" ? gcCampos(antes, nuevo, ahora) : [];
      out.push(Object.assign({}, c, { det }));
    });
    return out;
  }
  /** Resumen de una línea: «Importe: 100 € → 120 €» (hasta 2 campos) */
  function gcResumen(c) {
    if (!c.det || !c.det.length) return { nuevo: "Nuevo", cambio: "Cambiado", borrado: "Borrado" }[c.acc] || "";
    const f = c.det.slice(0, 2).map((x) => `${esc(x.k)}: <s>${esc(x.a)}</s> → <b>${esc(x.b)}</b>`).join(" · ");
    return f + (c.det.length > 2 ? ` · +${c.det.length - 2} más` : "");
  }
  /** Una fila de la lista de cambios. «mio»: con «Descartar»; «otro»: solo para ver lo que ha cambiado el otro */
  function gcFila(c, i, origen) {
    const mas = c.det && c.det.length;
    return `<div class="row gc-f"><div class="gc-t"${mas ? ` data-act="gc-ver" data-o="${origen}" data-i="${i}" role="button" tabindex="0"` : ""}><div class="row-t">${esc((c.acc === "cambio" && c.ts) || c.t || "Cambio")}${c.acc === "nuevo" ? ` <span class="tag ok-t">Nuevo</span>` : c.acc === "borrado" ? ` <span class="tag">Borrado</span>` : ""}</div><div class="row-s gc-s">${gcResumen(c)}</div>${mas && c.det.length > 2 ? `<span class="gc-mas">Ver detalle</span>` : ""}</div>${origen === "mio" ? `<button type="button" class="btn small ghost" data-act="gc-descartar" data-2step="Sí, descartar" data-i="${i}">Descartar</button>` : ""}</div>`;
  }
  function abrirGuardar() {
    const sync = syActivo();
    const lista = cambiosSinGuardar();
    const nombre = nombreArchivo();
    const filas = (lista || []).map((c, i) => gcFila(c, i, "mio")).join("");
    const desdeInicial = !sync && !LS.get(K.snap) && HAY_INICIAL;
    const cuerpo = `<p class="sub" style="margin:0 0 10px">${sync ? "Lo que has cambiado desde la última vez que se guardó." : desdeInicial ? "Lo que has cambiado desde los datos que trae la app." : `Lo que has cambiado desde el último archivo (${esc(nombre)}).`} Revísalo y descarta lo que no quieras guardar.</p>
      ${lista == null ? `<p class="note">No se puede ver la lista: falta el último archivo guardado. Al guardar, la próxima vez sí saldrá.</p>` : lista.length ? `<p class="kicker" style="margin:0 0 4px">${lista.length} ${plural(lista.length, "cambio", "cambios")}</p><div class="rows gc-lista">${filas}</div>` : `<p class="note">Solo hay cambios de orden o de formato.</p>`}
      ${sync && SY.estado === "sinRed" ? `<p class="note warn">Sin conexión: se guardará cuando vuelva la cobertura.</p>` : ""}
      <div class="stack-m" style="margin-top:14px">
        ${sync ? `<button type="button" class="btn primary" data-act="sy-guardar">${ico("check")}Guardar${lista && lista.length ? ` ${lista.length} ${plural(lista.length, "cambio", "cambios")}` : ""}</button>` : `<button class="btn primary" data-act="descargar">${ico("download")}Guardar copia (${esc(nombre)})</button>`}
        ${lista && lista.length ? `<button class="btn" data-act="descartar-cambios" data-2step="Sí, descartarlos todos">${ico("left")}Descartar todos los cambios</button>` : ""}
        <button class="btn danger" data-act="vacio" data-2step="Sí, borrar todo">${ico("close")}Borrar todos los datos de la app</button>
        <p class="note" style="margin:-6px 0 0">Vacía este navegador. ${sync ? "Lo guardado (en la nube y en iCloud) no se toca." : "Tu archivo .json no se toca."}</p>
      </div>`;
    abrirSheet({ titulo: "Guardar cambios", cuerpo });
  }
  /** Un cambio en detalle: qué campo, qué había y qué hay ahora */
  function abrirDetalleCambio(i, origen) {
    const otro = origen === "otro";
    const c = (otro ? SY.llegados || [] : cambiosSinGuardar() || [])[i];
    if (!c) return;
    const filas = c.det.map((x) => `<div class="gc-d"><span class="gc-dk">${esc(x.k)}</span><span class="gc-dv"><s>${esc(x.a)}</s><span aria-hidden="true"> → </span><b>${esc(x.b)}</b></span></div>`).join("");
    abrirSheet({ titulo: c.t || "Cambio", cuerpo: `<p class="sub" style="margin:0 0 8px">Antes <span aria-hidden="true">(tachado)</span> y ahora.</p><div class="gc-det">${filas}</div>
      <div class="stack-m" style="margin-top:14px"><button type="button" class="btn primary" data-act="${otro ? "sy-ver-llegados" : "guardar-cambios"}">${ico("left")}Volver a la lista</button>${otro ? "" : `<button type="button" class="btn" data-act="gc-descartar" data-2step="Sí, descartar" data-i="${i}">Descartar este cambio</button>`}</div>` });
  }
  /** Deja un cambio como estaba en lo último guardado */
  function restaurarCambio(d, c, base) {
    if (c.items) { c.items.forEach((x) => restaurarCambio(d, x, base)); return; }
    if (c.col === "ajustes") { if (base.ajustes && base.ajustes[c.id] !== undefined) d.ajustes[c.id] = C.clone(base.ajustes[c.id]); else delete d.ajustes[c.id]; return; }
    const orig = (base[c.col] || []).find((x) => x.id === c.id);
    d[c.col] = (d[c.col] || []).filter((x) => x.id !== c.id);
    if (orig) { d[c.col].push(C.clone(orig)); d.borrados = (d.borrados || []).filter((id) => id !== c.id); }
  }
  function descartarCambio(i) {
    const lista = cambiosSinGuardar();
    const base = baseGuardada();
    const c = lista && lista[i];
    if (!c || !base) return;
    cambiar((d) => restaurarCambio(d, c, base), `Descartado: ${c.t || "cambio"}`);
    if (S.sinCopiar) abrirGuardar(); else { cerrarSheet(); toast("No queda nada por guardar"); }
  }

  /* ================= AVISOS EN EL MÓVIL (solo diseño sencillo, en Netlify) =================
   * - Cada móvil se da de alta con «quién es» (A o B) y el código de familia.
   * - Al guardar la copia (descargar o copiar), se manda al servidor un resumen de lo que ha cambiado
   *   desde el último archivo: al otro le llega un aviso y le queda «pendiente de actualizar».
   * - Lo pendiente se confirma solo: la app comprueba que esos cambios ya están en sus datos.
   * - Al guardar datos, se sube la agenda (recibos y pasos del mes) y los meses con foto de saldos,
   *   para los avisos programados. El JSON de datos nunca sale del móvil. */
  const AV_K = { cfg: "sff4.av", cola: "sff4.av.cola", estado: "sff4.av.estado", agenda: "sff4.av.agenda" };
  const AV_PREFS = { paso2: true, paso3: true, paso4: true, registro: true, dom: true, cambios: true, recordar: true, sinImportes: false, horaManana: 9, horaTarde: 20 };
  const AV_K_DEMO = "sff4.av.demo";
  /** Preferencias que se ven: las del móvil dado de alta o, en la vista previa, las de prueba */
  const avPrefsVista = () => { const c = avCfg(); if (c) return Object.assign({}, AV_PREFS, c.prefs); try { return Object.assign({}, AV_PREFS, JSON.parse(LS.get(AV_K_DEMO) || "{}")); } catch (e) { return Object.assign({}, AV_PREFS); } };
  const AV = { estado: null, faltan: [], ultimo: 0, borrador: { persona: "", codigo: "" }, ocupado: false, tAgenda: 0, tPrefs: 0 };
  const avCfg = () => { try { const x = JSON.parse(LS.get(AV_K.cfg) || "null"); return x && x.id && x.codigo ? x : null; } catch (e) { return null; } };
  const avGuardarCfg = (c) => LS.set(AV_K.cfg, JSON.stringify(c));
  const avIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const avInstalada = () => (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  const avPosible = () => !window.claude && !enMarco() && window.isSecureContext && "serviceWorker" in navigator;
  const avSoportado = () => avPosible() && "PushManager" in window && "Notification" in window;
  const avNombre = (p) => (p === "B" ? S.A.nombres.B : S.A.nombres.A);
  const avOtro = (p) => (p === "A" ? "B" : "A");
  const avIdNuevo = (pre) => pre + Array.from(azar(9), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 14);

  async function avApi(ruta, cuerpo, codigo) {
    const c = codigo || (avCfg() || {}).codigo || "";
    const op = cuerpo === undefined ? { headers: { "x-familia": c } } : { method: "POST", headers: { "content-type": "application/json", "x-familia": c }, body: JSON.stringify(cuerpo) };
    const r = await fetch(`/api/avisos/${ruta}`, Object.assign({ cache: "no-store" }, op));
    let j = {};
    try { j = await r.json(); } catch (e) { /* sin cuerpo */ }
    if (!r.ok) { const e = new Error(j.error || `Error ${r.status}`); e.status = r.status; e.sinAlta = !!j.sinAlta; throw e; }
    return j;
  }
  /** Si el servidor ya no conoce este móvil (suscripción caducada), se quita la configuración local */
  function avSinAlta(e) {
    if (e && e.sinAlta) { LS.del(AV_K.cfg); AV.estado = null; AV.faltan = []; avInsignia(); if (/^(ajustes|aj-)/.test(S.ruta) || S.ruta === "hoy") render(); return true; }
    return false;
  }

  /* ---------- qué ha cambiado desde el último archivo ---------- */
  const AV_COLS = ["estados", "anexo", "imprevistos", "domiciliaciones", "ordenesPermanentes", "metas", "ingresosExtra", "ingresosPeriodicos", "transferencias", "ninos", "controles"];
  const avAjustes = (d) => { const a = Object.assign({}, d.ajustes || {}); delete a.eventos; return a; };
  function avTexto(col, x, acc, d) {
    const P = C.paramsCiclo(d, C.ymDe(C.hoyISO()));
    const imp = x && C.num(x.importe) ? ` ${eur2(C.num(x.importe))}` : "";
    const nom = x ? x.concepto || x.descripcion || x.nombre || "" : "";
    const v = acc === "borrado" ? " borrado" : acc === "cambio" ? " cambiado" : "";
    const va = acc === "borrado" ? " borrada" : acc === "cambio" ? " cambiada" : "";
    const conImp = (base, n) => ({ t: `${base}${n ? ": " + n : ""}${acc === "borrado" ? "" : imp}`, ts: `${base}${n ? ": " + n : ""}` });
    switch (col) {
      case "estados": { const f = x && x.fecha ? C.fechaCorta(x.fecha) : ""; const s = `Foto de saldos${va}${f ? " del " + f : ""}`; return { t: s, ts: s }; }
      case "anexo": { const s = acc === "nuevo" ? `Reglas nuevas desde ${C.mesLargo(x.vigenteDesde)}` : `Reglas${va} (desde ${C.mesLargo(x.vigenteDesde)})`; return { t: s, ts: s }; }
      case "imprevistos": return conImp(`Gasto${v}`, nom);
      case "ingresosExtra": return conImp(`Ingreso${v}`, nom);
      case "ingresosPeriodicos": return conImp(`Ingreso periódico${v}`, nom);
      case "domiciliaciones": return conImp(`Recibo${v}`, nom);
      case "metas": return conImp(`Meta${va}`, nom);
      case "ninos": { const s = `Cuenta de ${nom || "un niño"}${va}`; return { t: s, ts: s }; }
      case "controles": { const f = x && x.fecha ? C.fechaCorta(x.fecha) : ""; const s = `«¿Cómo voy?»${v}${f ? " del " + f : ""}`; return { t: s, ts: s }; }
      case "ordenesPermanentes": { const s = `Transferencia automática${va}`; return { t: s, ts: s }; }
      case "transferencias": {
        const ruta = x && x.origen && x.destino ? `${C.nombreCuentaT(x.origen, P, d)} → ${C.nombreCuentaT(x.destino, P, d)}` : "";
        return conImp(`Transferencia${va}`, x && x.concepto ? x.concepto : ruta);
      }
      default: return { t: "Cambio", ts: "Cambio" };
    }
  }
  /** Diferencias entre el último archivo (antes) y los datos de ahora: lo que ha hecho este móvil */
  function avDiferencias(antes, ahora) {
    const out = [];
    const borrAntes = new Set(antes.borrados || []);
    AV_COLS.forEach((col) => {
      const m = new Map((antes[col] || []).map((x) => [x.id, x]));
      (ahora[col] || []).forEach((x) => {
        const p = m.get(x.id);
        if (!p) { if (!borrAntes.has(x.id)) out.push(Object.assign({ col, id: x.id, ge: x.guardadoEn || "", acc: "nuevo" }, avTexto(col, x, "nuevo", ahora))); }
        else if (JSON.stringify(Object.assign({}, p, { guardadoEn: "" })) !== JSON.stringify(Object.assign({}, x, { guardadoEn: "" }))) out.push(Object.assign({ col, id: x.id, ge: x.guardadoEn || "", acc: "cambio" }, avTexto(col, x, "cambio", ahora)));
      });
      (ahora.borrados || []).forEach((id) => { if (!borrAntes.has(id) && m.has(id)) out.push(Object.assign({ col, id, ge: "", acc: "borrado" }, avTexto(col, m.get(id), "borrado", antes))); });
    });
    const a0 = avAjustes(antes), a1 = avAjustes(ahora);
    const claves = Array.from(new Set([...Object.keys(a0), ...Object.keys(a1)])).filter((k) => JSON.stringify(a0[k]) !== JSON.stringify(a1[k]));
    // los ajustes se comprueban uno a uno, pero en los avisos cuentan como un único cambio (solo el primero lleva texto)
    claves.forEach((k, i) => out.push({ col: "ajustes", id: k, ge: "", acc: "cambio", h: C.hash(JSON.stringify(a1[k] === undefined ? null : a1[k])), t: i ? "" : "Ajustes cambiados", ts: i ? "" : "Ajustes cambiados" }));
    // las transferencias automáticas se guardan todas juntas: en los avisos cuentan como un único cambio
    let primeraOrd = true;
    out.forEach((c) => { if (c.col === "ordenesPermanentes") { if (primeraOrd) { c.t = "Transferencias automáticas cambiadas"; c.ts = c.t; primeraOrd = false; } else { c.t = ""; c.ts = ""; } } });
    return out;
  }
  /** ¿Este cambio ya está en los datos de este móvil? */
  function avTiene(d, c) {
    const borr = new Set(d.borrados || []);
    if (c.acc === "borrado") return borr.has(c.id);
    if (c.col === "ajustes") { const a = avAjustes(d); return C.hash(JSON.stringify(a[c.id] === undefined ? null : a[c.id])) === c.h; }
    const x = (d[c.col] || []).find((y) => y.id === c.id);
    if (!x) return borr.has(c.id); // si después se borró, también cuenta como cargado
    return (x.guardadoEn || "") >= (c.ge || "");
  }
  const avDatosReales = () => (S.modo === "real" ? datosCompletos() : leerSlot0("real"));

  /* ---------- al guardar la copia: avisar al otro ---------- */
  function avAlGuardarCopia() {
    const cfg = avCfg();
    if (!cfg || S.modo !== "real" || syActivo()) return; // con guardado automático, avisa la sincronización
    const snap = LS.get(K.snap);
    if (!snap) return;
    let antes;
    try { antes = C.normalizar(snap).datos; } catch (e) { return; }
    const cambios = avDiferencias(antes, datosCompletos());
    if (!cambios.length) return;
    const cola = avCola();
    cola.push({ id: avIdNuevo("env_"), archivo: C.nowISO(), cambios });
    LS.set(AV_K.cola, JSON.stringify(cola.slice(-20)));
    avVaciarCola();
  }
  function avCola() { try { const x = JSON.parse(LS.get(AV_K.cola) || "[]"); return Array.isArray(x) ? x : []; } catch (e) { return []; } }
  async function avVaciarCola() {
    const cfg = avCfg();
    if (!cfg || AV.enviando) return;
    AV.enviando = true;
    try {
      let cola = avCola();
      while (cola.length) {
        const env = cola[0];
        try { await avApi("envio", { id: cfg.id, envio: Object.assign({}, env, { nombre: avNombre(cfg.persona) }) }); }
        catch (e) { if (avSinAlta(e)) return; if (e.status === 400) { /* envío mal formado: se descarta */ } else break; }
        cola = avCola().filter((x) => x.id !== env.id);
        LS.set(AV_K.cola, JSON.stringify(cola));
      }
      avRefrescar(true);
    } finally { AV.enviando = false; }
  }

  /* ---------- lo que falta por cargar del otro ---------- */
  async function avRefrescar(forzar) {
    const cfg = avCfg();
    if (!cfg || !navigator.onLine) { avComprobar(); return; }
    if (!forzar && Date.now() - AV.ultimo < 20000) return;
    AV.ultimo = Date.now();
    try {
      AV.estado = await avApi(`estado?id=${encodeURIComponent(cfg.id)}`);
      LS.set(AV_K.estado, JSON.stringify(AV.estado));
    } catch (e) { if (avSinAlta(e)) return; }
    avComprobar(true);
  }
  /** Mira qué envíos del otro ya están en los datos de este móvil: esos se confirman solos */
  function avComprobar(pintar) {
    if (!AV.estado) { try { AV.estado = JSON.parse(LS.get(AV_K.estado) || "null"); } catch (e) { AV.estado = null; } }
    if (!AV.estado || !avCfg()) { AV.faltan = []; avInsignia(); return; }
    const d = avDatosReales();
    const antes = AV.faltan.map((e) => e.id).join();
    const listos = [];
    AV.faltan = (AV.estado.pendientes || []).filter((e) => {
      const ok = (e.cambios || []).every((c) => avTiene(d, c));
      if (ok) listos.push(e.id);
      return !ok;
    });
    if (listos.length) {
      AV.estado.pendientes = AV.faltan.slice();
      LS.set(AV_K.estado, JSON.stringify(AV.estado));
      avApi("confirmar", { id: avCfg().id, envios: listos }).catch(() => {});
    }
    avInsignia();
    const escribiendo = doc.activeElement && doc.activeElement.closest && doc.activeElement.closest("#view input, #view select, #view textarea");
    if ((pintar || listos.length || antes !== AV.faltan.map((e) => e.id).join()) && (S.ruta === "hoy" || /^(ajustes|aj-)/.test(S.ruta)) && !escribiendo) render();
  }
  const avVisibles = (e) => (e.cambios || []).filter((c) => c.t);
  const avNumFaltan = () => AV.faltan.reduce((a, e) => a + avVisibles(e).length, 0);
  const avDia = (iso) => C.hoyISO(new Date(iso));
  function avInsignia() {
    try {
      const n = avNumFaltan();
      if (n && navigator.setAppBadge) navigator.setAppBadge(n).catch(() => {});
      else if (!n && navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {});
    } catch (e) { /* sin insignia */ }
  }
  /** Antes de guardar una copia: si faltan cambios del otro, avisar (al sustituir el archivo de iCloud se perderían) */
  function avFrenar(seguir) {
    if (!avCfg() || !AV.faltan.length || syActivo()) return false;
    const quien = Array.from(new Set(AV.faltan.map((e) => avNombre(e.autor) || e.nombre))).join(" y ");
    S.avSeguir = seguir;
    abrirSheet({
      titulo: "Te faltan cambios",
      cuerpo: `<p class="callout warn"><b>${esc(quien)} ha guardado ${avNumFaltan()} ${plural(avNumFaltan(), "cambio", "cambios")} que aún no tienes.</b> Si guardas ahora y sustituyes el archivo de iCloud, se perderán.</p>
        <p class="sub">Abre primero el archivo de iCloud: la app junta sus cambios con los tuyos y luego guardas la copia.</p>
        <div class="stack-m"><label class="btn primary">${ico("upload")}Abrir el archivo de iCloud<input type="file" accept=".json,application/json,text/plain" data-file-rapido class="hidden"></label>
        <button type="button" class="btn" data-act="av-seguir" data-2step="Sí, guardar sin sus cambios">Guardar igualmente</button></div>`,
      onClose: () => (S.avSeguir = null),
    });
    return true;
  }

  /* ---------- agenda para los avisos programados ---------- */
  function avAgenda() {
    const d = S.datos;
    const A = S.A;
    const hoy = C.hoyISO();
    const hasta = (() => { const x = new Date(hoy + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + 62); return x.toISOString().slice(0, 10); })();
    const mes0 = C.ymDe(hoy);
    const dom = [], pasos = [];
    let cal = null;
    try { cal = calendarioMes(); } catch (e) { cal = null; }
    for (let i = 0; i < 3; i++) {
      const ym = C.addMonths(mes0, i);
      const P = C.paramsCiclo(d, ym);
      C.recibosMes(d, ym).forEach((x) => {
        const fecha = `${ym}-${String(x.dia).padStart(2, "0")}`;
        if (fecha < hoy || fecha > hasta) return;
        const cuenta = (C.nombreOperativa(x.cuenta, P) || "").replace(`${BN.d} `, "");
        const nom = x.concepto || "Recibo";
        dom.push({ fecha, texto: `${nom} ${x.importeTipo === "aproximado" ? "~" : ""}${eur(x.importe)} (${cuenta})`, textoSin: `${nom} (${cuenta})` });
      });
      const det = (k) => { const it = cal && cal.CM === ym ? cal.items.find((y) => y.k === k) : null; return it && it.s ? it.s : ""; };
      const lista = A.ordenesComun
        ? [[2, "cada uno pasa su parte a la Común", "Lo hace el banco: solo comprueba que ha salido bien."], [3, "la Común manda el ahorro", `Una transferencia a ${BN.c} y dos a ${BN.m} (Objetivos e Inversión).`], [4, "toca repartir el ahorro en sus huchas", "Mira en Mi mes cuánto va a cada hucha."]]
        : [[3, "salen las transferencias automáticas", "Lo hace el banco: solo comprueba que ha salido bien."], [4, "toca repartir el ahorro en sus huchas", "Mira en Mi mes cuánto va a cada hucha."]];
      lista.forEach(([k, t, gen]) => {
        const fecha = `${ym}-0${k}`;
        if (fecha >= hoy && fecha <= hasta) pasos.push({ fecha, texto: t, detalle: det(k) || gen, detalleSin: gen });
      });
    }
    const registrados = Array.from(new Set(d.estados.filter((e) => e.tipo !== "plan").map((e) => C.mesBaseDeFecha(e.fecha)))).sort().slice(-6);
    return { dom, pasos, registrados };
  }
  async function avSubirAgenda(forzar) {
    const cfg = avCfg();
    if (!cfg || S.modo !== "real" || enViaje() || S.A.vacio || !navigator.onLine) return;
    let ag;
    try { ag = avAgenda(); } catch (e) { return; }
    const firma = C.hash(JSON.stringify(ag));
    let prev = {};
    try { prev = JSON.parse(LS.get(AV_K.agenda) || "{}"); } catch (e) { prev = {}; }
    if (!forzar && prev.f === firma && Date.now() - (prev.t || 0) < 12 * 3600 * 1000) return;
    try {
      await avApi("agenda", Object.assign({ id: cfg.id }, ag));
      LS.set(AV_K.agenda, JSON.stringify({ f: firma, t: Date.now() }));
    } catch (e) { avSinAlta(e); }
  }
  /** Después de cada guardado de datos (lo llama persistir) */
  function avTrasGuardar() {
    if (!avCfg()) return;
    avComprobar();
    clearTimeout(AV.tAgenda);
    AV.tAgenda = setTimeout(() => avSubirAgenda(), 3000);
  }

  /* ---------- alta, preferencias y baja ---------- */
  async function avSuscripcion(clave) {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    const nueva = deB64u(clave);
    if (sub && sub.options && sub.options.applicationServerKey) {
      const k = new Uint8Array(sub.options.applicationServerKey);
      if (k.length !== nueva.length || k.some((b, i) => b !== nueva[i])) { await sub.unsubscribe(); sub = null; }
    }
    return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: nueva });
  }
  async function avActivar() {
    const B = AV.borrador;
    const codigo = String(B.codigo || "").trim();
    if (!B.persona) { toast("Elige quién eres en este móvil"); return; }
    if (!codigo) { toast("Escribe el código de familia"); return; }
    if (AV.ocupado) return;
    AV.ocupado = true;
    try {
      // el permiso se pide lo primero, todavía dentro del toque (iOS lo exige)
      const perm = await Notification.requestPermission();
      if (perm !== "granted") { toast(perm === "denied" ? "Notificaciones bloqueadas: actívalas en Ajustes del iPhone › Notificaciones" : "Sin permiso para avisar"); return; }
      const { clave } = await avApi("clave", undefined, codigo);
      const sub = await avSuscripcion(clave);
      const prev = avCfg();
      const cfg = { id: (prev && prev.id) || avIdNuevo("m"), persona: B.persona, codigo, prefs: Object.assign({}, AV_PREFS, prev && prev.prefs), alta: C.nowISO() };
      await avApi("alta", { id: cfg.id, persona: cfg.persona, nombre: avNombre(cfg.persona), sub: sub.toJSON(), prefs: cfg.prefs }, codigo);
      avGuardarCfg(cfg);
      AV.borrador = { persona: "", codigo: "" };
      toast("Avisos activados: te llega uno de prueba");
      avApi("prueba", { id: cfg.id }).catch(() => {});
      avSubirAgenda(true);
      avRefrescar(true);
      render();
    } catch (e) {
      toast(e.status === 401 ? "El código de familia no es correcto" : e.status === 503 ? "Faltan las claves de los avisos en Netlify" : `No se han podido activar: ${e.message}`);
    } finally { AV.ocupado = false; }
  }
  function avCambiarPref(k, v) {
    const cfg = avCfg();
    if (!cfg) { LS.set(AV_K_DEMO, JSON.stringify(Object.assign(avPrefsVista(), { [k]: v }))); render(); return; }
    cfg.prefs = Object.assign({}, AV_PREFS, cfg.prefs, { [k]: v });
    avGuardarCfg(cfg);
    clearTimeout(AV.tPrefs);
    AV.tPrefs = setTimeout(() => avApi("prefs", { id: cfg.id, prefs: cfg.prefs, nombre: avNombre(cfg.persona) }).then(() => { toast("Guardado"); render(); }).catch((e) => { if (!avSinAlta(e)) toast("No se ha podido guardar en el servidor"); }), 600);
  }
  async function avDesactivar() {
    const cfg = avCfg();
    if (!cfg) return;
    try { await avApi("baja", { id: cfg.id }); } catch (e) { /* aunque falle, se quita de este móvil */ }
    try { const reg = await navigator.serviceWorker.ready; const s = await reg.pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch (e) { /* sin suscripción */ }
    LS.del(AV_K.cfg); LS.del(AV_K.estado); LS.del(AV_K.agenda); LS.del(AV_K.cola);
    AV.estado = null; AV.faltan = [];
    avInsignia();
    toast("Avisos desactivados en este móvil");
    render();
  }

  /* ---------- pantallas ---------- */
  /** Aviso en Hoy: cambios del otro que aún no tienes, y si el otro ya tiene los tuyos */
  function avHoyHTML() {
    const cfg = avCfg();
    if (!cfg || syActivo()) return ""; // con el guardado automático, los cambios del otro llegan solos
    let out = "";
    if (AV.faltan.length) {
      const quien = Array.from(new Set(AV.faltan.map((e) => avNombre(e.autor) || e.nombre))).join(" y ");
      const todos = AV.faltan.flatMap(avVisibles);
      const lineas = todos.slice(0, 5).map((c) => `<li>${esc(c.t)}</li>`).join("") + (todos.length > 5 ? `<li>y ${todos.length - 5} más</li>` : "");
      const cuando = AV.faltan[AV.faltan.length - 1].fecha;
      out += `<section class="card av-pend"><p class="kicker">Pendiente de actualizar</p><h2 class="h2">Te ${plural(todos.length, "falta", "faltan")} ${todos.length} ${plural(todos.length, "cambio", "cambios")} de ${esc(quien)}</h2>
        <p class="sub">Guardados el ${esc(C.fechaCorta(avDia(cuando)))} a las ${esc(new Date(cuando).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }))}. Abre el archivo de iCloud para tenerlos; el aviso se quita solo.</p>
        <ul class="av-lista">${lineas}</ul>
        <div class="btn-row"><label class="btn primary">${ico("upload")}Abrir el archivo de iCloud<input type="file" accept=".json,application/json,text/plain" data-file-rapido class="hidden"></label>
        <button type="button" class="btn small ghost" data-act="av-ya" data-2step="Sí, ya los tengo">Ya los tengo</button></div></section>`;
    }
    const mio = AV.estado && AV.estado.otroActivo && (AV.estado.mios || [])[0];
    if (mio && !(mio.visto || {})[avOtro(cfg.persona)] && Date.now() - new Date(mio.fecha).getTime() < 14 * 864e5) {
      out += `<p class="note av-mio">${ico("info")}<span>${esc(avNombre(avOtro(cfg.persona)))} todavía no ha cargado tus cambios del ${esc(C.fechaCorta(avDia(mio.fecha)))}. ¿Has sustituido el archivo de iCloud?</span></p>`;
    }
    return out;
  }
  /** Ejemplos de cada aviso con los datos de ahora (los textos son los mismos que monta el servidor) */
  function avEjemplos(p) {
    const N = S.A.nombres;
    const cfg = avCfg();
    const yo = cfg ? cfg.persona : "A", otro = avOtro(yo);
    let ag = { dom: [], pasos: [] };
    try { ag = avAgenda(); } catch (e) { /* sin datos */ }
    const dias = Array.from(new Set(ag.dom.map((x) => x.fecha)));
    const recs = dias.length ? ag.dom.filter((x) => x.fecha === dias[0]) : [{ texto: "Luz ~62 € (Común)", textoSin: "Luz (Común)" }];
    const paso = (k) => ag.pasos.find((x) => Number(x.fecha.slice(8)) === k);
    const ord = A_ORD();
    const def = ord ? { 2: ["cada uno pasa su parte a la Común", "Lo hace el banco: solo comprueba que ha salido bien."], 3: ["la Común manda el ahorro", `Una transferencia a ${BN.c} y dos a ${BN.m} (Objetivos e Inversión).`], 4: ["toca repartir el ahorro en sus huchas", "Mira en Mi mes cuánto va a cada hucha."] }
      : { 3: ["salen las transferencias automáticas", "Lo hace el banco: solo comprueba que ha salido bien."], 4: ["toca repartir el ahorro en sus huchas", "Mira en Mi mes cuánto va a cada hucha."] };
    const hoy0 = C.hoyISO();
    const mesN = nombreMes(C.diaDe(hoy0) <= 5 ? C.ymDe(hoy0) : C.addMonths(C.ymDe(hoy0), 1)); // el próximo día 5
    const hM = `${p.horaManana}:00`, hT = `${p.horaTarde}:00`;
    const cambios = [{ t: "Gasto: Dentista 80 €", ts: "Gasto: Dentista" }, { t: "Transferencia: Vamos justos 200 €", ts: "Transferencia: Vamos justos" }, { t: "Reglas nuevas desde enero de 2027", ts: "Reglas nuevas desde enero de 2027" }];
    const out = [
      { k: "dom", t: "Recibos de mañana", s: "La víspera, con el importe y la cuenta", n: [{ cuando: `${hT} · la víspera`, title: recs.length === 1 ? "Mañana se cobra un recibo" : `Mañana se cobran ${recs.length} recibos`, body: recs.map((x) => (p.sinImportes ? x.textoSin : x.texto)).join(" · ") }] },
    ];
    [2, 3, 4].filter((k) => def[k]).forEach((k) => {
      const x = paso(k);
      out.push({ k: "paso" + k, t: `Día ${k}`, s: capital(def[k][0]), n: [{ cuando: `Día ${k} · ${hM}`, title: `Hoy: ${x ? x.texto : def[k][0]}`, body: p.sinImportes ? def[k][1] : (x && x.detalle) || def[k][1] }] });
    });
    out.push(
      { k: "registro", t: "Foto de saldos", s: "El día 5, y los días 7 y 10 si nadie la ha hecho", n: [{ cuando: `Día 5 · ${hM}`, title: "Hoy toca la foto de saldos", body: `Apuntad lo que hay en cada cuenta para cerrar ${mesN}. Son unos 10 minutos.` }, { cuando: `Días 7 y 10 · ${hM}`, title: `Falta la foto de saldos de ${mesN}`, body: "Todavía nadie ha apuntado los saldos de este mes." }] },
      syActivo()
        ? { k: "cambios", t: "Cambios del otro", s: `Cuando ${avNombre(otro)} guarda sus cambios`, n: [{ cuando: "Al momento", title: `${avNombre(otro)} ha guardado 3 cambios`, body: cambios.map((c) => (p.sinImportes ? c.ts : c.t)).join(" · ") + ". Ya están guardados: los tendrás al abrir la app." }] }
        : { k: "cambios", t: "Cambios del otro", s: `Cuando ${avNombre(otro)} guarda la copia con cambios`, n: [{ cuando: "Al momento", title: `${avNombre(otro)} ha guardado 3 cambios`, body: cambios.map((c) => (p.sinImportes ? c.ts : c.t)).join(" · ") + ". Abre el archivo de iCloud para tenerlos." }] },
      { k: "recordar", t: "Recordar cambios sin cargar", s: "A la mañana siguiente, una sola vez", n: [{ cuando: `Al día siguiente · ${hM}`, title: `Te faltan 3 cambios de ${avNombre(otro)}`, body: "Abre el archivo de iCloud en la app para tenerlos y no pisarlos al guardar." }] },
    );
    return { lista: out, N };
  }
  const avNoti = (n) => `<div class="av-noti"><span class="av-noti-i" aria-hidden="true">${ico("evolucion")}</span><div><div class="av-noti-c"><b>${esc(n.title)}</b><small>${esc(n.cuando)}</small></div><p>${esc(n.body)}</p></div></div>`;
  /** Interruptores con su aviso de ejemplo debajo; con el interruptor apagado, el ejemplo se atenúa */
  function avListaPrefs(p) {
    const { lista } = avEjemplos(p);
    const fila = (x) => `<div class="av-tipo${p[x.k] ? "" : " off"}"><label class="ia-sw av-sw"><input type="checkbox" data-av-pref="${x.k}" ${p[x.k] ? "checked" : ""}><span class="ia-sw-t"></span><span>${esc(x.t)}<small>${esc(x.s)}</small></span></label>${x.n.map(avNoti).join("")}</div>`;
    const pasos = lista.filter((x) => /^paso/.test(x.k));
    const resto = lista.filter((x) => !/^paso/.test(x.k));
    return `<div class="av-prefs">${fila(resto[0])}<p class="kicker av-grupo">Pasos del mes</p>${pasos.map(fila).join("")}<p class="kicker av-grupo">Saldos y cambios</p>${resto.slice(1).map(fila).join("")}
      <div class="av-tipo"><label class="ia-sw av-sw"><input type="checkbox" data-av-pref="sinImportes" ${p.sinImportes ? "checked" : ""}><span class="ia-sw-t"></span><span>Ocultar importes<small>Para que no se vean en la pantalla bloqueada</small></span></label></div></div>`;
  }
  const avHorasHTML = (p) => {
    const horas = (k, desde, hasta) => `<select class="input" data-av-hora="${k}">${Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i).map((h) => `<option value="${h}"${p[k] === h ? " selected" : ""}>${h}:00</option>`).join("")}</select>`;
    return `<div class="form-grid two" style="margin-top:12px"><div class="field"><label>Avisos de la mañana</label>${horas("horaManana", 6, 13)}</div><div class="field"><label>Recibos de mañana</label>${horas("horaTarde", 17, 23)}</div></div>`;
  };
  /** Cómo se ve en Hoy cuando faltan cambios del otro (para la vista previa) */
  function avHoyEjemplo() {
    const otro = S.A.nombres.B;
    return `<section class="card av-pend"><p class="kicker">Pendiente de actualizar</p><h2 class="h2">Te faltan 3 cambios de ${esc(otro)}</h2><p class="sub">Guardados hoy a las 17:02. Abre el archivo de iCloud para tenerlos; el aviso se quita solo.</p><ul class="av-lista"><li>Gasto: Dentista 80 €</li><li>Transferencia: Vamos justos 200 €</li><li>Reglas nuevas desde enero de 2027</li></ul><div class="btn-row"><span class="btn primary">${ico("upload")}Abrir el archivo de iCloud</span><span class="btn small ghost">Ya los tengo</span></div></section>`;
  }
  function cardAvisos() {
    const N = S.A.nombres;
    const cab = cardHead("Avisos en el móvil", "Cada uno elige los suyos y a qué hora");
    if (!avPosible() || !avSoportado()) {
      const p = avPrefsVista();
      const motivo = !avPosible() ? "Vista previa: aquí no llegan avisos. Se activan en la app instalada." : avIOS() && !avInstalada() ? "En el iPhone, los avisos solo funcionan con la app en la pantalla de inicio: Compartir › Añadir a pantalla de inicio, y ábrela desde ese icono." : "Este navegador no permite avisos. Así serían:";
      return `<section class="card">${cab}<p class="callout">${esc(motivo)}</p>${avListaPrefs(p)}${avHorasHTML(p)}
        ${nvFold("Cómo se ve en Hoy cuando te faltan cambios", avHoyEjemplo(), false)}</section>`;
    }
    const cfg = avCfg();
    const denegado = Notification.permission === "denied";
    if (!cfg) {
      const B = AV.borrador;
      return `<section class="card">${cab}
        ${denegado ? `<p class="callout warn">Las notificaciones están bloqueadas para esta app. Actívalas en Ajustes del iPhone › Notificaciones y vuelve aquí.</p>` : ""}
        <div class="stack-m"><div class="field"><span class="lbl">¿Quién eres en este móvil?</span><div class="seg block" role="group" aria-label="Quién eres"><button type="button" data-act="av-persona" data-v="A" aria-pressed="${B.persona === "A"}">${esc(N.A)}</button><button type="button" data-act="av-persona" data-v="B" aria-pressed="${B.persona === "B"}">${esc(N.B)}</button></div></div>
        <div class="field"><label for="av-codigo">Código de familia</label><input id="av-codigo" class="input" data-av-codigo value="${esc(B.codigo)}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="El mismo en los dos móviles"></div>
        <button type="button" class="btn primary" data-act="av-activar"${AV.ocupado ? " disabled" : ""}>${ico("check")}Activar avisos</button></div>
        <p class="note" style="margin-top:10px">${ico("info")}<span>Se activan en cada móvil por separado. Si borras el icono de la app, hay que volver a activarlos.</span></p>
        ${nvFold("Ver qué avisos hay", avListaPrefs(avPrefsVista()), false)}</section>`;
    }
    const p = Object.assign({}, AV_PREFS, cfg.prefs);
    const otro = avOtro(cfg.persona);
    const mio = AV.estado && (AV.estado.mios || [])[0];
    const estadoMio = mio ? `<p class="sub">Tu último envío: ${mio.n} ${plural(mio.n, "cambio", "cambios")} el ${esc(C.fechaCorta(avDia(mio.fecha)))}. ${(mio.visto || {})[otro] ? `${esc(avNombre(otro))} ya los tiene ✓` : `${esc(avNombre(otro))} todavía no los ha cargado.`}</p>` : "";
    const otroSin = AV.estado && !AV.estado.otroActivo ? `<p class="note">${ico("info")}<span>${esc(avNombre(otro))} aún no ha activado los avisos en su móvil.</span></p>` : "";
    const cola = avCola().length ? `<p class="note warn">${ico("alert")}<span>Hay ${avCola().length} ${plural(avCola().length, "envío", "envíos")} sin mandar (sin conexión). Se mandarán solos.</span></p>` : "";
    return `<section class="card">${cab}
      <p class="sub">Activados en este móvil para <b>${esc(avNombre(cfg.persona))}</b>.</p>
      ${denegado ? `<p class="callout warn">Las notificaciones están bloqueadas: actívalas en Ajustes del iPhone › Notificaciones.</p>` : ""}
      ${avListaPrefs(p)}${avHorasHTML(p)}
      ${estadoMio}${otroSin}${cola}
      <div class="btn-row" style="margin-top:12px"><button type="button" class="btn" data-act="av-prueba">Enviar aviso de prueba</button><button type="button" class="btn ghost" data-act="av-baja" data-2step="Sí, desactivar">Desactivar en este móvil</button></div></section>`;
  }
  const A_ORD = () => !!(S.A && S.A.ordenesComun);

  /* ================= GUARDADO AUTOMÁTICO CIFRADO (solo diseño sencillo, en Netlify) =================
   * - Un móvil crea una llave (32 bytes al azar) y la pasa al otro con un QR (o escrita: 14 grupos de 4).
   * - Los datos se cifran en el móvil (AES-GCM 256) antes de salir; en Netlify solo hay texto cifrado
   *   (la copia actual y 30 anteriores). Para escribir hace falta un comprobante sacado de la llave.
   * - Bajar es automático (al abrir la app, al volver a ella y cada minuto): se baja lo último y se junta
   *   con lo de este móvil (C.fusionar). Subir es a mano (28 nov 2026, pedido por Edu): «Guardar cambios»
   *   enseña la lista de cambios (se pueden descartar uno a uno) y al guardar se cifra y se sube. Así se
   *   puede simular sin guardar. Si los dos suben a la vez, el servidor acepta al primero y el otro vuelve a juntar.
   * - La llave y la copia que se acordó con el servidor viven en este navegador; nunca en el JSON. */
  const SY_K = { cfg: "sff4.sync", base: "sff4.sync.base", pend: "sff4.sync.pend", llegados: "sff4.sync.llegados" };
  const SY = { ocupado: false, otraVez: false, t: null, estado: "", error: "", tAviso: null, aplicando: false, escaner: null, hoja: null };
  const SY_AB = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const SY_TXT = new TextEncoder();
  const SY_AAD = SY_TXT.encode("sff-datos-v1");
  const syCfg = () => { try { const x = JSON.parse(LS.get(SY_K.cfg) || "null"); return x && x.llave && x.tok && x.codigo ? x : null; } catch (e) { return null; } };
  const syGuardarCfg = (c) => LS.set(SY_K.cfg, JSON.stringify(c));
  const syPosible = () => avPosible() && !!(window.crypto && crypto.subtle);
  const syActivo = () => syPosible() && !!syCfg();

  /* ---------- la llave: bytes, texto en grupos y QR ---------- */
  function syB32(bytes) {
    let bits = 0, val = 0, out = "";
    for (const b of bytes) { val = ((val << 8) | b) & 0xffff; bits += 8; while (bits >= 5) { out += SY_AB[(val >>> (bits - 5)) & 31]; bits -= 5; } }
    if (bits > 0) out += SY_AB[(val << (5 - bits)) & 31];
    return out;
  }
  function syDeB32(s, n) {
    const out = new Uint8Array(n);
    let bits = 0, val = 0, i = 0;
    for (const ch of s) { const v = SY_AB.indexOf(ch); if (v < 0) return null; val = ((val << 5) | v) & 0xffff; bits += 5; if (bits >= 8) { if (i < n) out[i++] = (val >>> (bits - 8)) & 255; bits -= 8; } }
    return i === n ? out : null;
  }
  /** 4 letras de control (FNV-1a de los bytes): detectan una letra mal copiada */
  function syControl(bytes) {
    let h = 0x811c9dc5;
    for (const b of bytes) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; }
    return Array.from({ length: 4 }, (_, k) => SY_AB[(h >>> (k * 5)) & 31]).join("");
  }
  const syTextoLlave = (bytes) => syB32(bytes) + syControl(bytes); // 52 + 4 = 56 letras
  const syGrupos = (t) => t.match(/.{1,4}/g).join(" ");
  const syQRTexto = (t) => "SFF1-" + t;
  /** Lee una llave escrita o escaneada; devuelve los 32 bytes o null */
  function syLeerLlave(entrada) {
    const s = String(entrada || "").toUpperCase().replace(/SFF1[-:]?/, "").split("").filter((c) => SY_AB.includes(c)).join("");
    if (s.length !== 56) return null;
    const bytes = syDeB32(s.slice(0, 52), 32);
    if (!bytes || syControl(bytes) !== s.slice(52)) return null;
    return bytes;
  }
  const syBytesCfg = (cfg) => syLeerLlave(cfg.llave);
  function syB64(buf) {
    const a = new Uint8Array(buf);
    let s = "";
    for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000));
    return btoa(s);
  }
  const syDeB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function syComprobante(bytes) {
    const pre = SY_TXT.encode("sff-escritura-v1:");
    const x = new Uint8Array(pre.length + bytes.length);
    x.set(pre); x.set(bytes, pre.length);
    return b64u(await crypto.subtle.digest("SHA-256", x));
  }
  const syClave = (bytes) => crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["encrypt", "decrypt"]);
  async function syCifrar(bytes, datos) {
    const iv = azar(12);
    const txt = JSON.stringify(C.serializar(datos, S.ui.quien || undefined));
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: SY_AAD }, await syClave(bytes), SY_TXT.encode(txt));
    return { iv: syB64(iv), ct: syB64(ct) };
  }
  async function syDescifrar(bytes, x) {
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: syDeB64(x.iv), additionalData: SY_AAD }, await syClave(bytes), syDeB64(x.ct));
    return C.normalizar(new TextDecoder().decode(pt)).datos;
  }
  /** Dibujo del QR (SVG) con la librería qrcode-generator (va dentro de la app) */
  function syQRsvg(texto, px) {
    if (typeof window.qrcode !== "function") return `<p class="note warn">No se puede dibujar el QR aquí.</p>`;
    const q = window.qrcode(0, "M");
    q.addData(texto, "Alphanumeric");
    q.make();
    const n = q.getModuleCount(), m = 4, t = n + m * 2;
    let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
    return `<svg class="sy-qr" viewBox="0 0 ${t} ${t}" width="${px}" height="${px}" role="img" aria-label="Código QR de la llave" shape-rendering="crispEdges"><rect width="${t}" height="${t}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }

  /* ---------- servidor ---------- */
  async function syApi(ruta, cuerpo, cfg) {
    const r = await fetch(`/api/datos/${ruta}`, { method: "POST", cache: "no-store", headers: { "content-type": "application/json", "x-familia": cfg.codigo, "x-llave": cfg.tok }, body: JSON.stringify(cuerpo || {}) });
    let j = {};
    try { j = await r.json(); } catch (e) { /* sin cuerpo */ }
    if (!r.ok) { const e = new Error(j.error || `Error ${r.status}`); e.status = r.status; e.json = j; throw e; }
    return j;
  }
  const syBase = () => { const t = LS.get(SY_K.base); if (!t) return null; try { return C.normalizar(t).datos; } catch (e) { return null; } };
  const syFijarBase = (d) => LS.set(SY_K.base, JSON.stringify(C.serializar(d)));
  /** Quién guarda: solo A o B (el nombre no sale del móvil) */
  const syQuien = () => (avCfg() ? avCfg().persona : "");
  const syNombrePor = (p) => (p === "A" ? S.A.nombres.A : p === "B" ? S.A.nombres.B : "");
  /** Huella de los datos sin depender del orden (la fusión puede ordenar distinto en cada móvil) */
  function syCanon(x) {
    if (Array.isArray(x)) { const a = x.map(syCanon); return a.every((y) => y && typeof y === "object" && y.id != null) ? a.sort((p, q) => String(p.id).localeCompare(String(q.id))) : a.every((y) => typeof y === "string") ? a.slice().sort() : a; }
    if (x && typeof x === "object") { const o = {}; Object.keys(x).sort().forEach((k) => (o[k] = syCanon(x[k]))); return o; }
    return x;
  }
  /** Los datos como quedan al guardarlos y volver a abrirlos (así un móvil y otro comparan lo mismo) */
  const syNorm = (d) => C.normalizar(JSON.stringify(C.serializar(d))).datos;
  function syFirma(d) { const o = C.serializar(syNorm(d)); delete o.guardadoEn; delete o.guardadoPor; delete o.generadoPor; return C.hash(JSON.stringify(syCanon(o))); }
  const syEsperar = async () => { for (let i = 0; i < 200 && SY.ocupado; i++) await new Promise((r) => setTimeout(r, 100)); };

  /* ---------- sincronizar ---------- */
  function syProgramar(ms) {
    if (!syActivo()) return;
    clearTimeout(SY.t);
    SY.t = setTimeout(() => { SY.t = null; sySincronizar(); }, ms == null ? 2500 : ms);
  }
  /** Carga en la app los datos juntados con los del otro móvil */
  /** Lo último que ha cambiado el otro móvil se guarda en este móvil: así se puede volver a ver cuando se quiera */
  function syLeerLlegados() { try { const x = JSON.parse(LS.get(SY_K.llegados) || "null"); if (x && Array.isArray(x.l)) { SY.llegados = x.l; SY.llegadosF = x.f || ""; SY.llegadosVisto = !!x.v; } } catch (e) { /* nada guardado */ } }
  function syGuardarLlegados() { LS.set(SY_K.llegados, JSON.stringify({ f: SY.llegadosF || "", v: !!SY.llegadosVisto, l: SY.llegados || [] })); }
  const syCuando = () => { const f = SY.llegadosF; if (!f) return ""; const dt = new Date(f); return `${C.fechaCorta(C.hoyISO(dt))} a las ${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`; };
  /** Tarjeta de Hoy: lo que ha cambiado el otro móvil y aún no se ha mirado */
  function syLlegadosHoyHTML() {
    if (!syActivo() || !(SY.llegados || []).length || SY.llegadosVisto) return "";
    const n = SY.llegados.length;
    return `<section class="card sy-llegados"><p class="kicker">Cambios del otro móvil</p><h2 class="h2">Han llegado ${n} ${plural(n, "cambio", "cambios")}</h2><p class="sub">${esc(syCuando())}. Ya están en este móvil.</p><div class="btn-row"><button type="button" class="btn small primary" data-act="sy-ver-llegados">Ver qué ha cambiado</button><button type="button" class="btn small ghost" data-act="sy-llegados-visto">Ya los he visto</button></div></section>`;
  }
  /** Lo que ha cambiado el otro móvil, con el mismo formato que «Guardar cambios» */
  function abrirLlegados() {
    SY.llegadosVisto = true; syGuardarLlegados();
    const l = SY.llegados || [];
    abrirSheet({ titulo: "Cambios del otro móvil", cuerpo: `<p class="sub" style="margin:0 0 10px">Esto es lo que ha cambiado el otro móvil${SY.llegadosF ? ` (${esc(syCuando())})` : ""} y ya está en este. Toca un cambio para ver el antes y el ahora.</p>${l.length ? `<p class="kicker" style="margin:0 0 4px">${l.length} ${plural(l.length, "cambio", "cambios")}</p><div class="rows gc-lista">${l.map((c, i) => gcFila(c, i, "otro")).join("")}</div>` : `<p class="note">Solo hay cambios de orden o de formato.</p>`}<div class="stack-m" style="margin-top:14px"><button type="button" class="btn primary" data-act="cerrar-sheet">Entendido</button></div>` });
  }
  function syAplicar(nuevos, antes) {
    const cambios = avDiferencias(antes, nuevos).filter((c) => c.t);
    if (cambios.length) { SY.llegados = gcLista(antes, nuevos); SY.llegadosF = C.nowISO(); SY.llegadosVisto = false; syGuardarLlegados(); }
    SY.aplicando = true;
    try {
      S.datos = nuevos;
      persistir(true);
    } finally { SY.aplicando = false; }
    recalcular();
    pintarShell();
    const ocupado = !!sheetState || (doc.activeElement && doc.activeElement.closest && doc.activeElement.closest("#view input, #view select, #view textarea"));
    if (!ocupado) render();
    if (cambios.length) toast(`${cambios.length === 1 ? "Ha llegado 1 cambio" : `Han llegado ${cambios.length} cambios`} del otro móvil`, [{ t: "Ver", act: "sy-ver-llegados" }]);
    if (avCfg()) avComprobar(true);
  }
  async function sySincronizar(subir) {
    const cfg = syCfg();
    if (!cfg || !syPosible() || S.modo !== "real" || enViaje()) return;
    if (!navigator.onLine) { SY.estado = "sinRed"; syPintar(); return; }
    if (SY.ocupado) { if (subir) SY.subirLuego = true; else SY.otraVez = true; return; }
    SY.ocupado = true;
    SY.estado = subir ? "guardando" : SY.estado === "guardando" ? "" : SY.estado;
    syPintar();
    try {
      const bytes = syBytesCfg(cfg);
      if (!bytes) throw Object.assign(new Error("La llave guardada no es válida"), { status: 403 });
      for (let intento = 0; intento < 5; intento++) {
        const r = await syApi("leer", {}, cfg);
        let local = datosCompletos();
        let base = syBase();
        if (!r.vacio && (r.version !== cfg.version || !base)) {
          // hay algo nuevo en el servidor (o no sabemos qué había): se baja y se junta
          const remoto = await syDescifrar(bytes, r);
          const fz = C.fusionar(local, remoto).datos;
          fz.guardadoEn = [local.guardadoEn || "", remoto.guardadoEn || ""].sort().pop();
          if (syFirma(fz) !== syFirma(local)) { syAplicar(fz, local); local = fz; }
          base = remoto;
          syFijarBase(remoto);
          cfg.version = r.version;
          syGuardarCfg(cfg);
        }
        if (!subir) break; // solo bajar: lo de este móvil se sube al pulsar «Guardar cambios»
        if (!r.vacio && base && syFirma(local) === syFirma(base)) break; // nada propio que subir
        const c = await syCifrar(bytes, local);
        try {
          const g = await syApi("guardar", { base: r.vacio ? null : r.version, iv: c.iv, ct: c.ct, por: syQuien() }, cfg);
          if (base) syApuntarCambios(avDiferencias(base, syNorm(local)));
          cfg.version = g.version;
          syFijarBase(local);
          syGuardarCfg(cfg);
          break;
        } catch (e) {
          if (e.status === 409 && e.json && e.json.conflicto) continue; // otro móvil se adelantó: se vuelve a juntar
          throw e;
        }
      }
      cfg.ultima = C.nowISO();
      syGuardarCfg(cfg);
      SY.estado = "ok"; SY.error = "";
      actualizarPendiente();
      if (subir) syAvisarOtro();
    } catch (e) {
      SY.estado = e.status === 403 ? "llaveVieja" : e.status === 401 ? "codigo" : e.name === "OperationError" ? "llaveMala" : /fetch|network|Load failed/i.test(e.message || "") ? "sinRed" : "error";
      SY.error = e.message || String(e);
    } finally {
      SY.ocupado = false;
      syPintar();
      if (SY.subirLuego) { SY.subirLuego = false; SY.otraVez = false; sySincronizar(true); }
      else if (SY.otraVez) { SY.otraVez = false; syProgramar(400); }
    }
  }
  /** Lo que ha subido este móvil se junta y, al dejar la app (o tras un rato), se avisa al otro una sola vez */
  function syApuntarCambios(cambios) {
    if (!cambios.length || !avCfg()) return;
    let pend = [];
    try { pend = JSON.parse(LS.get(SY_K.pend) || "[]"); } catch (e) { pend = []; }
    cambios.forEach((c) => { pend = pend.filter((x) => !(x.col === c.col && x.id === c.id)); pend.push(c); });
    LS.set(SY_K.pend, JSON.stringify(pend.slice(-300)));
  }
  function syAvisarOtro() {
    clearTimeout(SY.tAviso);
    let pend = [];
    try { pend = JSON.parse(LS.get(SY_K.pend) || "[]"); } catch (e) { pend = []; }
    LS.del(SY_K.pend);
    if (!pend.length || !avCfg()) return;
    const cola = avCola();
    cola.push({ id: avIdNuevo("env_"), archivo: C.nowISO(), cambios: pend, sinc: true });
    LS.set(AV_K.cola, JSON.stringify(cola.slice(-20)));
    avVaciarCola();
  }

  /* ---------- empezar, unirse, cambiar la llave, versiones ---------- */
  async function syEmpezar(codigo) {
    const bytes = azar(32);
    const cfg = { llave: syTextoLlave(bytes), tok: await syComprobante(bytes), codigo, version: 0, desde: C.nowISO() };
    const r = await syApi("leer", {}, cfg);
    if (!r.vacio) throw new Error("Ya hay un guardado automático en marcha: uníos con el QR del otro móvil.");
    const c = await syCifrar(bytes, datosCompletos());
    try {
      const g = await syApi("guardar", { base: null, iv: c.iv, ct: c.ct, por: syQuien() }, cfg);
      cfg.version = g.version;
    } catch (e) { if (e.status === 409 || e.status === 403) throw new Error("Otro móvil acaba de empezar el guardado automático: uníos con su QR."); throw e; }
    cfg.ultima = C.nowISO();
    syGuardarCfg(cfg);
    syFijarBase(datosCompletos());
    LS.del(SY_K.pend);
    SY.estado = "ok";
    return cfg;
  }
  async function syUnirse(texto, codigo) {
    const bytes = syLeerLlave(texto);
    if (!bytes) throw new Error("Esa llave no es correcta: revisa las letras (son 14 grupos de 4).");
    const cfg = { llave: syTextoLlave(bytes), tok: await syComprobante(bytes), codigo, version: 0, desde: C.nowISO() };
    let r;
    try { r = await syApi("leer", {}, cfg); } catch (e) { if (e.status === 403) throw new Error("Esa llave no es la de vuestra familia (o ya se cambió)."); if (e.status === 401) throw new Error("El código de familia no es correcto."); throw e; }
    if (r.vacio) throw new Error("Todavía no hay nada guardado: empezad en el otro móvil.");
    let remoto;
    try { remoto = await syDescifrar(bytes, r); } catch (e) { throw new Error("La llave no abre los datos guardados."); }
    if (S.modo !== "real") { S.viaje = null; S.datosGuard = null; S.modo = "real"; LS.set(K.modo, "real"); S.datos = leerSlot("real"); }
    const local = datosCompletos();
    const vacio = !local.estados.length && !local.anexo.length;
    const fz = vacio ? remoto : C.fusionar(local, remoto).datos;
    if (!vacio) fz.guardadoEn = [local.guardadoEn || "", remoto.guardadoEn || ""].sort().pop();
    cfg.version = r.version;
    cfg.ultima = C.nowISO();
    syGuardarCfg(cfg);
    syFijarBase(remoto);
    LS.del(SY_K.pend);
    SY.estado = "ok"; SY.error = "";
    syAplicar(fz, local);
    recordarArchivo(fz);
    actualizarPendiente(); // si este móvil tenía cosas que el otro no, quedan para «Guardar cambios»
    return cfg;
  }
  async function syCambiarLlave() {
    const nuevo = azar(32);
    const tokNuevo = await syComprobante(nuevo);
    let g = null, cfg = null;
    for (let intento = 0; intento < 4 && !g; intento++) {
      // primero, todo al día: la copia con la llave nueva tiene que llevar lo último de los dos
      await syEsperar();
      await sySincronizar();
      await syEsperar();
      cfg = syCfg();
      if (["llaveVieja", "llaveMala", "codigo"].includes(SY.estado)) throw new Error("Antes hay que arreglar el guardado de este móvil.");
      // se cifra lo guardado (no lo que este móvil tenga sin guardar, que sigue pendiente)
      const c = await syCifrar(nuevo, syBase() || datosCompletos());
      try { g = await syApi("llave", { nuevo: tokNuevo, base: cfg.version, iv: c.iv, ct: c.ct, por: syQuien() }, cfg); }
      catch (e) { if (!(e.status === 409 && e.json && e.json.conflicto)) throw e; }
    }
    if (!g) throw new Error("No se ha podido cambiar la llave: inténtalo otra vez.");
    const n = Object.assign({}, cfg, { llave: syTextoLlave(nuevo), tok: tokNuevo, version: g.version, ultima: C.nowISO(), cambiada: C.nowISO() });
    syGuardarCfg(n);
    return n;
  }
  /**
   * Volver a una versión anterior sin que la fusión la deshaga: lo que no estaba entonces se borra (lápida),
   * lo de entonces se vuelve a fechar (para que gane) y lo que se había borrado después vuelve con otro id.
   */
  function syRestaurar(viejo) {
    const ahora = datosCompletos();
    const r = C.clone(viejo);
    const t = C.nowISO();
    const borrAhora = new Set(ahora.borrados || []);
    const enViejo = new Set();
    C.COLECCIONES.forEach((col) => (r[col] || []).forEach((x) => {
      if (borrAhora.has(x.id)) x.id = C.genId(String(x.id).split("_")[0] || "id");
      x.guardadoEn = t;
      enViejo.add(x.id);
    }));
    const lapidas = new Set(r.borrados || []);
    C.COLECCIONES.forEach((col) => (ahora[col] || []).forEach((x) => { if (!enViejo.has(x.id)) lapidas.add(x.id); }));
    borrAhora.forEach((id) => { if (!enViejo.has(id)) lapidas.add(id); });
    r.borrados = Array.from(lapidas);
    r.guardadoEn = t;
    return r;
  }

  /* ---------- hoja de recuperación (imagen para guardar o imprimir) ---------- */
  function syHojaCanvas(cfg) {
    const W = 1240, H = 1754, cv = doc.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#111";
    g.font = "700 54px Manrope, -apple-system, sans-serif";
    g.fillText("Llave del guardado automático", 100, 170);
    g.font = "500 34px Manrope, -apple-system, sans-serif";
    g.fillStyle = "#444";
    g.fillText(`Sistema Financiero Familiar · ${S.A.nombres.A} y ${S.A.nombres.B}`, 100, 230);
    g.fillText(`Creada el ${C.fechaLarga ? C.fechaLarga((cfg.cambiada || cfg.desde || C.nowISO()).slice(0, 10)) : (cfg.desde || "").slice(0, 10)}`, 100, 280);
    if (typeof window.qrcode === "function") {
      const q = window.qrcode(0, "M");
      q.addData(syQRTexto(cfg.llave), "Alphanumeric");
      q.make();
      const n = q.getModuleCount(), lado = 620, cel = Math.floor(lado / (n + 8)), x0 = (W - cel * (n + 8)) / 2, y0 = 360;
      g.fillStyle = "#000";
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(x0 + (c + 4) * cel, y0 + (r + 4) * cel, cel, cel);
    }
    g.fillStyle = "#111";
    g.font = "600 46px ui-monospace, Menlo, monospace";
    const grupos = syGrupos(cfg.llave).split(" ");
    for (let i = 0; i < grupos.length; i += 5) g.fillText(grupos.slice(i, i + 5).join("  "), 160, 1080 + (i / 5) * 76);
    g.font = "500 32px Manrope, -apple-system, sans-serif";
    g.fillStyle = "#333";
    ["Guardadla en un sitio seguro: en papel o en un lugar privado.", "Con esta llave y el código de familia se pueden leer vuestros datos.", "Para recuperarlos en un móvil nuevo: Ajustes › Guardado automático ›", "«Unirme con la llave» y escanead el QR o escribid las letras.", "Si cambiáis la llave en la app, esta hoja deja de servir."].forEach((l, i) => g.fillText(l, 100, 1380 + i * 52));
    return cv;
  }
  async function syCompartirHoja() {
    const cfg = syCfg();
    if (!cfg) return;
    const cv = syHojaCanvas(cfg);
    const blob = await new Promise((res) => cv.toBlob(res, "image/png"));
    const file = new File([blob], "llave-guardado-finanzas.png", { type: "image/png" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "Llave del guardado automático" }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const url = URL.createObjectURL(blob);
    const a = doc.createElement("a");
    a.href = url; a.download = file.name; doc.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  /* ---------- escanear el QR (cámara o foto) con jsQR (va dentro de la app) ---------- */
  function syParar() {
    const x = SY.escaner;
    SY.escaner = null;
    if (x && x.stream) x.stream.getTracks().forEach((t) => t.stop());
    if (x && x.raf) cancelAnimationFrame(x.raf);
  }
  function syLeerImagen(img, w, h) {
    if (typeof window.jsQR !== "function") return null;
    const esc2 = Math.min(1, 900 / Math.max(w, h));
    const cw = Math.round(w * esc2), ch = Math.round(h * esc2);
    const cv = doc.createElement("canvas");
    cv.width = cw; cv.height = ch;
    const g = cv.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0, cw, ch);
    const r = window.jsQR(g.getImageData(0, 0, cw, ch).data, cw, ch, { inversionAttempts: "attemptBoth" });
    return r && r.data ? r.data : null;
  }
  function abrirUnirse(codigo) {
    S.syCodigo = codigo || S.syCodigo || "";
    abrirSheet({
      titulo: "Unirme con la llave",
      cuerpo: `<p class="sub" style="margin:0 0 10px">En el otro móvil: Ajustes › Guardado automático › «Enseñar la llave». Apunta la cámara a su QR, o elige la foto de la hoja de recuperación, o escribe las letras.</p>
        <div class="sy-cam"><video playsinline muted></video><p class="note" data-sy-cam-nota>Pulsa «Usar la cámara».</p></div>
        <div class="btn-row" style="margin:10px 0"><button type="button" class="btn primary" data-act="sy-camara">${ico("arrow")}Usar la cámara</button><label class="btn">${ico("upload")}Elegir foto del QR<input type="file" accept="image/*" data-sy-foto class="hidden"></label></div>
        <div class="field"><label for="sy-llave">O escribe la llave (14 grupos de 4)</label><textarea id="sy-llave" class="input" rows="3" data-sy-llave autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD EFGH …"></textarea></div>
        <p class="note warn hidden" data-sy-error></p>`,
      pie: `<button type="button" class="btn" data-act="cerrar-sheet">Cancelar</button><button type="button" class="btn primary" data-act="sy-unirse-texto">Unirme</button>`,
      onClose: syParar,
    });
  }
  async function syCamara() {
    const v = $(".sy-cam video"), nota = $("[data-sy-cam-nota]");
    if (!v) return;
    syParar();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      SY.escaner = { stream };
      v.srcObject = stream;
      await v.play();
      if (nota) nota.textContent = "Apunta al QR del otro móvil…";
      let ultimo = 0;
      const paso = (t) => {
        if (!SY.escaner) return;
        if (t - ultimo > 180 && v.videoWidth) {
          ultimo = t;
          const txt = syLeerImagen(v, v.videoWidth, v.videoHeight);
          if (txt && /SFF1/i.test(txt)) { syParar(); syUnirseDesde(txt); return; }
        }
        SY.escaner.raf = requestAnimationFrame(paso);
      };
      SY.escaner.raf = requestAnimationFrame(paso);
    } catch (e) {
      if (nota) nota.textContent = "No se puede usar la cámara aquí. Elige una foto del QR o escribe la llave.";
    }
  }
  async function syUnirseDesde(texto) {
    const err = $("[data-sy-error]");
    const codigo = S.syCodigo || (avCfg() || {}).codigo || "";
    if (!codigo) { if (err) { err.textContent = "Falta el código de familia (el mismo de los avisos)."; err.classList.remove("hidden"); } return; }
    try {
      if (err) err.classList.add("hidden");
      toast("Comprobando la llave…");
      await syUnirse(texto, codigo);
      cerrarSheet();
      toast("Guardado automático activado en este móvil");
      actualizarPendiente(); pintarShell();
      if (/^(ajustes|aj-)/.test(S.ruta)) render();
    } catch (e) {
      if (err) { err.textContent = e.message; err.classList.remove("hidden"); } else toast(e.message);
    }
  }
  function abrirEnsenarLlave() {
    const cfg = syCfg();
    if (!cfg) return;
    abrirSheet({
      titulo: "La llave de vuestros datos",
      cuerpo: `<p class="sub" style="margin:0 0 12px">En el otro móvil: Ajustes › Guardado automático › «Unirme con la llave» y apunta la cámara aquí.</p>
        <div class="sy-qr-caja">${syQRsvg(syQRTexto(cfg.llave), 260)}</div>
        <p class="sy-letras num">${esc(syGrupos(cfg.llave))}</p>
        <p class="note">No la enseñes a nadie más: con ella y el código de familia se pueden leer vuestros datos.</p>`,
      pie: `<button type="button" class="btn" data-act="sy-hoja">${ico("download")}Hoja de recuperación</button><button type="button" class="btn primary" data-act="cerrar-sheet">Hecho</button>`,
    });
  }
  async function abrirVersiones() {
    const cfg = syCfg();
    if (!cfg) return;
    abrirSheet({ titulo: "Versiones anteriores", cuerpo: `<p class="sub">Cargando…</p>` });
    let h;
    try { h = await syApi("historial", {}, cfg); } catch (e) { const b = $(".sheet-b"); if (b) b.innerHTML = `<p class="note warn">${esc(e.message)}</p>`; return; }
    const hora = (iso) => `${C.fechaCorta(iso.slice(0, 10))} · ${new Date(iso).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`;
    const fila = (x, actual) => `<div class="row"><div><div class="row-t">${esc(hora(x.fecha))}${actual ? " · la de ahora" : ""}</div><div class="row-s">${syNombrePor(x.por) ? `Guardada por ${esc(syNombrePor(x.por))}` : "Guardada"} · versión ${x.version}</div></div>${actual ? "" : `<button type="button" class="btn small" data-act="sy-ver-version" data-v="${x.version}">Ver</button>`}</div>`;
    const b = $(".sheet-b");
    if (b) b.innerHTML = `<p class="sub" style="margin:0 0 8px">Las ${h.versiones.length} últimas copias guardadas. Al volver a una, lo que se hizo después desaparece en los dos móviles (se puede deshacer).</p><div class="rows">${h.actual ? fila(h.actual, true) : ""}${h.versiones.map((x) => fila(x, false)).join("")}</div>`;
  }
  async function syVerVersion(v) {
    const cfg = syCfg();
    let d;
    try { d = await syDescifrar(syBytesCfg(cfg), await syApi("version", { version: v }, cfg)); } catch (e) { toast(e.status ? e.message : "No se ha podido abrir esa versión"); return; }
    S.syVersion = d;
    const ult = d.estados.filter((e) => e.tipo !== "plan").slice(-1)[0];
    const n = C.contar(d);
    abrirSheet({
      titulo: `Versión ${v}`,
      cuerpo: `<div class="kv"><span>Guardada</span><span>${esc(d.guardadoEn ? C.fechaCorta(d.guardadoEn.slice(0, 10)) : "—")}</span><span>Última foto de saldos</span><span>${ult ? esc(C.fechaCorta(ult.fecha)) : "—"}</span><span>Fotos de saldos</span><span>${n.estados}</span><span>Gastos extra</span><span>${n.imprevistos}</span><span>Metas</span><span>${n.metas}</span><span>Versiones de las reglas</span><span>${n.anexo}</span></div>
        <p class="note">Al volver a esta versión, lo apuntado después se quita en los dos móviles. Se puede deshacer con «Deshacer».</p>`,
      pie: `<button type="button" class="btn" data-act="cerrar-sheet">Cancelar</button><button type="button" class="btn primary" data-act="sy-restaurar" data-2step="Sí, volver a esta">Volver a esta versión</button>`,
      onClose: () => (S.syVersion = null),
    });
  }

  /* ---------- tarjeta de Ajustes e indicador ---------- */
  function syPintar() {
    pintarShell();
    const el = doc.getElementById("sy-estado");
    if (el) el.innerHTML = syEstadoHTML();
  }
  function syEstadoHTML() {
    const cfg = syCfg();
    if (!cfg) return "";
    const cuando = cfg.ultima ? `${C.fechaCorta(cfg.ultima.slice(0, 10))} a las ${new Date(cfg.ultima).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}` : "aún no";
    const t = {
      guardando: ["", "Guardando…"],
      sinRed: ["warn", "Sin conexión: se guarda en este móvil y se sube al volver la cobertura."],
      llaveVieja: ["warn", "La llave ha cambiado en el otro móvil (o ya no vale). Únete con la nueva."],
      llaveMala: ["warn", "La llave de este móvil no abre los datos guardados. Únete otra vez con la llave."],
      codigo: ["warn", "El código de familia no es correcto."],
      error: ["warn", `No se ha podido guardar: ${SY.error}`],
    }[SY.estado] || (S.sinCopiar ? ["", "Hay cambios sin guardar: pulsa «Guardar cambios» arriba."] : ["ok", "Todo guardado."]);
    return `<p class="note ${t[0] === "warn" ? "warn" : ""}" style="margin:0">${ico(t[0] === "warn" ? "alert" : "check")}<span>${esc(t[1])} Última vez: ${esc(cuando)} · versión ${cfg.version || 0}.</span></p>`;
  }
  /** Indicador de arriba (en lugar de «Copia pendiente») */
  function syPildora() {
    if (!syActivo() || S.modo !== "real") return "";
    if (SY.estado === "guardando") return `<span class="pill"><span class="dot"></span>Guardando</span>`;
    if (!["llaveVieja", "llaveMala", "codigo"].includes(SY.estado)) return "";
    return `<a class="pill warn" href="#aj-guardado" data-act="nv-cfg-sync" title="Guardado automático"><span class="dot"></span>Revisar guardado</a>`;
  }
  function cardSync() {
    const cab = cardHead("Guardado automático", "Los dos móviles al día, sin descargar ni abrir el archivo");
    if (!syPosible()) return `<section class="card" id="sec-sync">${cab}<p class="callout">Solo en la app instalada. Aquí se guarda con el archivo de siempre (Copias y dispositivos).</p></section>`;
    const cfg = syCfg();
    if (!cfg) {
      const cod = S.syCodigo || (avCfg() || {}).codigo || "";
      return `<section class="card" id="sec-sync">${cab}
        <ul class="lineas"><li>Los datos se cifran en el móvil con una llave que solo tenéis vosotros. En internet solo queda texto que nadie puede leer, ni Netlify.</li><li>Al pulsar «Guardar cambios» (arriba) veis la lista de lo que habéis cambiado, descartáis lo que no queráis y se sube. El otro móvil lo recibe al abrir la app.</li><li>Lo que no guardéis se queda solo en ese móvil: sirve para simular.</li><li>El archivo de iCloud queda como copia de seguridad: la app os lo recuerda al cerrar el mes.</li></ul>
        <div class="field" style="margin-top:12px"><label for="sy-codigo">Código de familia</label><input id="sy-codigo" class="input" data-sy-codigo value="${esc(cod)}" placeholder="El mismo de los avisos" autocomplete="off" autocapitalize="off"></div>
        <div class="btn-row" style="margin-top:12px"><button type="button" class="btn primary" data-act="sy-empezar">Empezar en este móvil</button><button type="button" class="btn" data-act="sy-unirse">Unirme con la llave del otro</button></div>
        <p class="note">Empieza en el móvil que tenga los datos al día. En el otro, «Unirme» junta lo que tenga con lo guardado.</p></section>`;
    }
    return `<section class="card" id="sec-sync">${cab}<div id="sy-estado">${syEstadoHTML()}</div>
      ${["llaveVieja", "llaveMala"].includes(SY.estado) ? `<div class="btn-row" style="margin-top:10px"><button type="button" class="btn primary" data-act="sy-unirse">Unirme con la llave nueva</button></div>` : ""}
      <div class="more-list" style="margin-top:10px">
        ${opcion("lock", 'data-act="sy-ensenar"', "Enseñar la llave", "QR para el otro móvil (o uno nuevo)")}
        ${opcion("download", 'data-act="sy-hoja"', "Hoja de recuperación", "Imagen con el QR y las letras, para imprimir o guardar")}
        ${(SY.llegados || []).length ? opcion("entra", 'data-act="sy-ver-llegados"', "Últimos cambios del otro móvil", `${SY.llegados.length} ${plural(SY.llegados.length, "cambio", "cambios")} · ${esc(syCuando())}`) : ""}
        ${opcion("luego", 'data-act="sy-versiones"', "Versiones anteriores", "Las 30 últimas copias guardadas")}
      </div>
      <div class="btn-row" style="margin-top:12px">${S.sinCopiar ? `<button type="button" class="btn small primary" data-act="guardar-cambios">Guardar cambios</button>` : ""}<button type="button" class="btn small" data-act="sy-cambiar" data-2step="Sí, cambiar la llave">Cambiar la llave</button><button type="button" class="btn small ghost" data-act="sy-quitar" data-2step="Sí, quitar en este móvil">Quitar en este móvil</button></div>
      <p class="note">Si perdéis un móvil: «Cambiar la llave» en el otro y escanead la nueva. La hoja antigua deja de servir.</p></section>`;
  }
  const SY_ACT = {
    "sy-empezar": async () => {
      const cod = (S.syCodigo || (avCfg() || {}).codigo || "").trim();
      if (!cod) { toast("Escribe el código de familia"); return; }
      try { toast("Cifrando y guardando…"); await syEmpezar(cod); actualizarPendiente(); pintarShell(); render(); abrirEnsenarLlave(); toast("Guardado automático activado. Guardad la hoja de recuperación."); }
      catch (e) { toast(e.status === 401 ? "El código de familia no es correcto" : e.message); }
    },
    "sy-unirse": () => abrirUnirse((S.syCodigo || (avCfg() || {}).codigo || (syCfg() || {}).codigo || "").trim()),
    "sy-unirse-texto": () => { const t = $("[data-sy-llave]"); syUnirseDesde(t ? t.value : ""); },
    "sy-camara": () => syCamara(),
    "sy-ensenar": () => abrirEnsenarLlave(),
    "sy-hoja": () => syCompartirHoja(),
    "sy-versiones": () => abrirVersiones(),
    "sy-ver-version": (el) => syVerVersion(Number(el.getAttribute("data-v"))),
    "sy-restaurar": (el) => {
      if (!armar(el) || !S.syVersion) return;
      const r = syRestaurar(S.syVersion);
      cerrarSheet(true);
      S.descCambio = "Volver a una versión anterior";
      S.datos = r;
      persistir();
      recalcular(); pintarShell(); render();
      toast("Como en esa versión. Pulsa «Guardar cambios» para que llegue al otro móvil", [{ t: "Deshacer", act: "deshacer" }]);
    },
    "sy-ahora": () => sySincronizar(true),
    "sy-guardar": async () => {
      cerrarSheet();
      if (!navigator.onLine) { SY.estado = "sinRed"; toast("Sin conexión: se guardará cuando vuelva la cobertura"); SY.subirAlVolver = true; return; }
      await sySincronizar(true);
      await syEsperar();
      if (SY.estado === "ok") toast("Guardado. El otro móvil lo tendrá al abrir la app");
      else toast(SY.estado === "sinRed" ? "Sin conexión: se guardará cuando vuelva la cobertura" : "No se ha podido guardar: mira Ajustes › Guardado automático");
      if (SY.estado === "sinRed") SY.subirAlVolver = true;
    },
    "sy-cambiar": async (el) => {
      if (!armar(el)) return;
      try { await syCambiarLlave(); render(); abrirEnsenarLlave(); toast("Llave cambiada: enseñad el QR nuevo al otro móvil"); }
      catch (e) { toast(e.message); }
    },
    "sy-quitar": (el) => { if (!armar(el)) return; LS.del(SY_K.cfg); LS.del(SY_K.base); LS.del(SY_K.pend); SY.estado = ""; actualizarPendiente(); pintarShell(); render(); toast("Guardado automático quitado en este móvil"); },
    "sy-pintar": () => render(),
    "nv-cfg-sync": () => ir("aj-guardado"),
  };
  Object.assign(ACT, SY_ACT);
  function syIniciar() {
    doc.addEventListener("input", (ev) => { const t = ev.target; if (t.hasAttribute && t.hasAttribute("data-sy-codigo")) S.syCodigo = t.value.trim(); });
    doc.addEventListener("change", (ev) => {
      const t = ev.target;
      if (!t.hasAttribute || !t.hasAttribute("data-sy-foto") || !t.files || !t.files[0]) return;
      const img = new Image();
      const url = URL.createObjectURL(t.files[0]);
      img.onload = () => { const txt = syLeerImagen(img, img.naturalWidth, img.naturalHeight); URL.revokeObjectURL(url); if (txt && /SFF1/i.test(txt)) syUnirseDesde(txt); else { const err = $("[data-sy-error]"); if (err) { err.textContent = "No se ve ningún QR de llave en esa foto."; err.classList.remove("hidden"); } } };
      img.src = url;
      t.value = "";
    });
    if (!syPosible()) return;
    if (syCfg()) setTimeout(() => sySincronizar(), 600);
    doc.addEventListener("visibilitychange", () => {
      if (!syCfg()) return;
      if (doc.visibilityState === "visible") sySincronizar();
    });
    window.addEventListener("online", () => { if (!syCfg()) return; const subir = !!SY.subirAlVolver; SY.subirAlVolver = false; sySincronizar(subir); });
    setInterval(() => { if (syCfg() && doc.visibilityState === "visible") sySincronizar(); }, 60000);
  }

  function avIniciar() {
    // los interruptores también funcionan en la vista previa (artifact)
    doc.addEventListener("change", (ev) => {
      const t = ev.target;
      if (!t.hasAttribute) return;
      if (t.hasAttribute("data-av-pref")) avCambiarPref(t.getAttribute("data-av-pref"), !!t.checked);
      else if (t.hasAttribute("data-av-hora")) avCambiarPref(t.getAttribute("data-av-hora"), Number(t.value));
    });
    if (!avPosible()) return;
    if (avCfg()) { avComprobar(); avVaciarCola(); avRefrescar(true); setTimeout(() => avSubirAgenda(), 1500); }
    doc.addEventListener("visibilitychange", () => { if (doc.visibilityState === "visible" && avCfg()) { avRefrescar(); avVaciarCola(); } });
    window.addEventListener("online", () => { if (avCfg()) { avVaciarCola(); avRefrescar(true); } });
    try { navigator.serviceWorker.addEventListener("message", (ev) => { if (ev.data && ev.data.tipo === "aviso" && avCfg()) avRefrescar(true); }); } catch (e) { /* sin service worker */ }
    doc.addEventListener("input", (ev) => { const t = ev.target; if (t.hasAttribute && t.hasAttribute("data-av-codigo")) AV.borrador.codigo = t.value; });
  }

  {
    Object.assign(RUTAS, {
      hoy: { t: "Hoy", f: () => vHoy() },
      mimes: { t: "Mi mes", f: () => vMiMes() },
      ahorros: { t: "Ahorros", f: () => vAhorros() },
      "aj-guardado": { t: "Guardado automático", f: () => vAjusteSub("Guardado automático", cardSync()) },
      "aj-avisos": { t: "Avisos en el móvil", f: () => vAjusteSub("Avisos en el móvil", cardAvisos()) },
      "aj-bloqueo": { t: "Bloquear con Face ID", f: () => vAjusteSub("Bloquear con Face ID", cardBloqueo()) },
      ajustes: { t: "Ajustes", f: () => vAjustes() },
    });
    Object.assign(ACT, {
      apuntar: () => abrirApuntar(),
      "nv-ap": (el) => apuntar(el.getAttribute("data-v")),
      "cal-mes": (el) => { const L = calLimites(); let ym = C.addMonths(calYm(), Number(el.getAttribute("data-d")) || 0); if (ym < L.min) ym = L.min; if (ym > L.max) ym = L.max; S.calMes = ym === C.ymDe(S.A.hoy) ? null : ym; render(); },
      "cal-hoy": () => { S.calMes = null; render(); },
      guia: () => guiaAbrir(),
      "guia-sig": () => guiaPaso(GU.i + 1),
      "guia-ant": () => guiaPaso(GU.i - 1),
      "guia-fin": () => guiaCerrar(),
      "cal-dia": (el) => abrirDiaCal(el.getAttribute("data-f")),
      "cal-add": (el) => abrirAddCal(el.getAttribute("data-f")),
      "cal-add-op": (el) => calAdd(el.getAttribute("data-v"), el.getAttribute("data-f")),
      "nv-ah": (el) => { S.ui.ahTab = el.getAttribute("data-v"); guardarUI(); if (S.ruta === "ahorros") { render(); window.scrollTo(0, 0); } else ir("ahorros"); },
      "nv-vista": (el) => { S.ui.vista = el.getAttribute("data-v"); guardarUI(); pintarShell(); render(); toast(S.ui.vista === "completa" ? "Vista completa" : "Vista sencilla"); },
      "nv-que": (el) => { const q = QUE_()[el.getAttribute("data-k")]; if (q) abrirSheet({ titulo: q[0], cuerpo: `<p class="lede" style="margin:0">${q[1]}</p>` }); },
      "nv-cierre-paso": (el) => { S.cierreMes = null; S.reg = null; const pr = progresoCierre(mesCierre()); pr.paso = Number(el.getAttribute("data-i")); pr.corregir = false; guardarProgreso(pr); if (S.ruta === "cierre") { render(); window.scrollTo(0, 0); } else ir("cierre"); },
      "nv-cfg": (el) => { S.irA = el.getAttribute("data-r"); if (S.ruta === "configuracion") { render(); irAncla(); } else ir("configuracion"); },
      "aj-ir": (el) => {
        const r = el.getAttribute("data-r");
        if (S.ruta === "ajustes") S.ajY = window.scrollY;
        S.volverSig = true;
        if (el.hasAttribute("data-cfg")) { S.cfgSolo = r; S.cfgSig = true; if (S.ruta === "configuracion") { S.volverAjustes = true; render(); window.scrollTo(0, 0); } else ir("configuracion"); }
        else ir(r);
      },
      "nv-bienvenida": () => abrirBienvenida(0),
      "nv-bv": (el) => abrirBienvenida(Number(el.getAttribute("data-i"))),
      "nv-bv-fin": () => { LS.set("sff4.bienvenida", "1"); cerrarSheet(); },
      "nv-regla": () => abrirRegla(),
      "nv-regla-op": (el) => reglaOp(el.getAttribute("data-v")),
      desbloquear: () => desbloquear(),
      "bloq-activar": () => activarBloqueo(),
      "bloq-quitar": () => quitarBloqueo(),
      "av-persona": (el) => { AV.borrador.persona = el.getAttribute("data-v"); render(); },
      "av-activar": () => avActivar(),
      "av-prueba": () => { const c = avCfg(); if (c) avApi("prueba", { id: c.id }).then(() => toast("Aviso de prueba enviado")).catch((e) => { if (!avSinAlta(e)) toast(`No se ha podido enviar: ${e.message}`); }); },
      "av-baja": (el) => { if (armar(el)) avDesactivar(); },
      "av-ya": (el) => {
        if (!armar(el)) return;
        const c = avCfg(), ids = AV.faltan.map((e) => e.id);
        if (c && ids.length) avApi("confirmar", { id: c.id, envios: ids }).catch(() => {});
        if (AV.estado) { AV.estado.pendientes = []; LS.set(AV_K.estado, JSON.stringify(AV.estado)); }
        AV.faltan = []; avInsignia(); render();
      },
      "av-seguir": (el) => { if (!armar(el)) return; const f = S.avSeguir; S.avSeguir = null; cerrarSheet(true); if (f) f(); },
    });
  }

  /* ================= ARRANQUE ================= */
  S.almacen = LS.ok();
  if (bloqueoGuardado()) pintarBloqueo("");
  vigilarBloqueo();
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* sin persistencia */ }
  try { Object.assign(S.ui, JSON.parse(LS.get(K.ui) || "{}")); } catch (e) { /* ajustes por defecto */ }
  S.ui.anio = null;
  S.modo = LS.get(K.modo) === "ejemplo" ? "ejemplo" : "real";
  S.ejId = LS.get(K.ejId) || "marta";
  syLeerLlegados();
  S.sinCopiar = LS.get(K.pend) === "1";
  S.datos = leerSlot(S.modo);
  if (S.modo === "real" && LS.get(K.firma) != null) { S.sinCopiar = firmaDatos(S.datos) !== LS.get(K.firma); if (!S.sinCopiar) { LS.del(K.pend); if (!LS.get(K.snap)) LS.set(K.snap, JSON.stringify(C.serializar(S.datos))); } }
  aplicarTema();
  recalcular();
  S.ruta = rutaHash();
  pintarShell();
  render();
  avIniciar(); syIniciar();
  if (!LS.get("sff4.bienvenida") && !bloqueoGuardado()) setTimeout(() => abrirBienvenida(0), 400);
  if (!iniciarDescargas()) window.addEventListener("load", () => { if (!iniciarDescargas()) setTimeout(iniciarDescargas, 1500); }, { once: true });
  window.SFFApp = { S, C, ir, recalcular, render, cambiar };
}
