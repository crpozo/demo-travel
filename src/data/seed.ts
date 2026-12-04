/* Datos semilla de Marketing VIP (Quito, Ecuador). Nombres, precios y cifras son ilustrativos. */
import type { AgencyState, AgentId, BookingRequest, ApprovalState, AuditEntry, AuditKind, BankTransaction, Client, DashboardTabId, Destination, FloorAgent, RateParity, Seller, SemKey, Trip, TripStatusKey } from "@/types/agency";
import { li } from "@/lib/lineItems";
import { uid } from "@/lib/format";

export const SEM: Record<SemKey, string> = { ok: "#10B981", warn: "#F59E0B", bad: "#EF4444", act: "#3B82F6", off: "#B4B4AA", ink: "#14140F" };

/* ---------- catálogo (proveedores y destinos) ---------- */
export const DEST: Record<string, Destination> = {
    cancun: { c: "CUN", lat: 21.04, lng: -86.87, n: "Cancún y Riviera Maya", kw: /canc[uú]n|riviera|m[eé]xico/i, tags: ["playa", "familia"], vuelo: 640, h: 5.5, directo: true, air: ["Copa", "Avianca", "Aeroméxico"], hot: [["Coral Maya Family Resort", 4, 210, "Club de niños, todo incluido"], ["Azul Kanté Resort", 5, 340, "Frente al mar, todo incluido premium"], ["Casa Ceiba Boutique", 4, 180, "Boutique en Playa del Carmen"]], trend: "sube" },
    crucero: { c: "MIA", lat: 25.79, lng: -80.29, n: "Crucero por el Caribe", kw: /crucero/i, tags: ["romantico", "familia"], vuelo: 520, h: 4.5, directo: false, air: ["Avianca", "American", "Copa"], hot: [["Royal Caribbean · cabina interior", 4, 260, "8 noches, Cozumel, Gran Caimán y Nassau"], ["Royal Caribbean · vista al mar", 4, 295, "Ventana panorámica en cubierta 9"], ["Royal Caribbean · suite con balcón", 5, 360, "Balcón privado en cubierta 9"]], trend: "estable" },
    galapagos: { c: "GPS", lat: -0.45, lng: -90.27, n: "Galápagos", kw: /gal[aá]pagos/i, tags: ["aventura", "familia"], vuelo: 560, h: 2.5, directo: true, air: ["LATAM", "Avianca", "LATAM"], hot: [["Galápagos Habitat Boutique", 4, 290, "Hotel boutique en Santa Cruz"], ["Finch Bay Hotel", 5, 380, "Frente a Puerto Ayora"], ["Yate Anahí", 5, 620, "Crucero de expedición, 5 noches"]], trend: "sube" },
    madrid: { c: "MAD", lat: 40.47, lng: -3.56, n: "Madrid y España", kw: /madrid|españa|espana/i, tags: ["cultura", "romantico"], vuelo: 980, h: 11, directo: true, air: ["Air Europa", "Iberia", "Iberia"], hot: [["Gran Vía Palace", 5, 320, "Junto a Gran Vía"], ["Hotel Urban Letras Boutique", 4, 210, "Boutique en el Barrio de las Letras"], ["Casa Malasaña", 3, 140, "Apartamentos con cocina"]], trend: "estable" },
    puntacana: { c: "PUJ", lat: 18.57, lng: -68.36, n: "Punta Cana", kw: /punta cana|dominicana|caribe/i, tags: ["playa", "familia", "romantico"], vuelo: 720, h: 6, directo: false, air: ["Copa", "Avianca", "Arajet"], hot: [["Palma Real Beach", 4, 190, "Todo incluido, parque acuático"], ["Bávaro Azul Suites", 5, 310, "Solo adultos, frente al mar"], ["Cabeza de Toro Lodge", 3, 130, "Económico, cerca de la playa"]], trend: "estable" },
    grecia: { c: "ATH", lat: 37.94, lng: 23.94, n: "Grecia e islas", kw: /grecia|santorini|mykonos|atenas/i, tags: ["romantico", "cultura", "playa"], vuelo: 1290, h: 17, directo: false, air: ["Iberia", "KLM", "Turkish Airlines"], hot: [["Caldera Blanca Suites", 5, 360, "Piscina privada en Santorini"], ["Plaka Stoa Hotel", 4, 170, "A pasos de la Acrópolis"], ["Mykonos Vento Boutique", 4, 240, "Vista al mar, desayuno incluido"]], trend: "baja" },
    italia: { c: "FCO", lat: 41.8, lng: 12.25, n: "Italia a tu ritmo", kw: /italia|roma|florencia|venecia|toscana/i, tags: ["cultura", "romantico"], vuelo: 1180, h: 15, directo: false, air: ["Iberia", "Air Europa", "KLM"], hot: [["Palazzo Navona", 4, 230, "Centro histórico de Roma"], ["Villa dei Cipressi", 5, 380, "Villa toscana con viñedo"], ["Ca’ Rialto Boutique", 3, 160, "Junto al Gran Canal"]], trend: "sube" },
    japon: { c: "NRT", lat: 35.77, lng: 140.39, n: "Japón esencial", kw: /jap[oó]n|tokio|kioto|osaka/i, tags: ["cultura", "aventura"], vuelo: 1750, h: 24, directo: false, air: ["Aeroméxico", "United", "Air Canada"], hot: [["Shinjuku Sora Hotel", 4, 220, "Onsen en la azotea"], ["Ryokan Higashiyama", 5, 410, "Ryokan tradicional en Kioto"], ["Namba Stay", 3, 130, "Práctico, junto al metro"]], trend: "sube" },
    dubai: { c: "DXB", lat: 25.25, lng: 55.36, n: "Dubái y Abu Dabi", kw: /dub[aá]i|emiratos|abu dhabi|abu dabi/i, tags: ["lujo", "aventura"], vuelo: 1420, h: 20, directo: false, air: ["Turkish Airlines", "KLM", "Emirates"], hot: [["Marina Skyline", 4, 210, "En Dubai Marina"], ["Palm Aurum Resort", 5, 460, "Playa privada en la Palmera"], ["Creek Heritage Inn", 3, 120, "Barrio histórico"]], trend: "estable" },
    orlando: { c: "MCO", lat: 28.43, lng: -81.31, n: "Orlando y parques", kw: /orlando|disney|parques|miami/i, tags: ["familia"], vuelo: 560, h: 6.5, directo: false, air: ["Copa", "American", "Avianca"], hot: [["Lake Buena Vista Suites", 4, 190, "Transporte gratis a los parques"], ["Celebration Grand", 5, 330, "Suite familiar con cocina"], ["Kissimmee Inn", 3, 110, "Económico, con piscina"]], trend: "sube" },
    bali: { c: "DPS", lat: -8.75, lng: 115.17, n: "Bali", kw: /bali|indonesia/i, tags: ["romantico", "playa", "lujo"], vuelo: 1690, h: 30, directo: false, air: ["Turkish Airlines", "KLM", "Qatar Airways"], hot: [["Ubud Canopy Villas", 5, 350, "Villa con piscina infinita"], ["Seminyak Tide Boutique", 4, 180, "A una cuadra de la playa"], ["Nusa Garden Stay", 3, 110, "Tranquilo y bien ubicado"]], trend: "baja" },
};
export const UIO = { c: "UIO", lat: -0.13, lng: -78.36 };

export const PARITY: Record<RateParity, [label: string, sem: SemKey]> = { parity: ["Igual que portales públicos", "ok"], undercut: ["Más barato que portales públicos", "act"], higher: ["Más caro que portales públicos", "warn"] };
export const PAR_LBL: Record<RateParity, [label: string, sem: SemKey]> = { parity: ["Paridad", "ok"], undercut: ["Mejor tarifa", "act"], higher: ["Sobre mercado", "warn"] };
export const ST: Record<TripStatusKey, [label: string, sem: SemKey]> = { lead: ["Lead", "off"], quoted: ["Cotizado", "warn"], held: ["Bloqueado", "warn"], deposited: ["Abonado", "act"], ticketed: ["Emitido", "ok"], in_travel: ["En viaje", "ink"] };
export const ORDER: TripStatusKey[] = ["lead", "quoted", "held", "deposited", "ticketed", "in_travel"];
/** Comisión del asesor sobre la venta. */
export const COMM = 0.03;

/* ---------- entidades ---------- */
const CLIENTS0: Client[] = [
    { id: "sofia", name: "Sofía Guerrero", city: "Cuenca", kind: "vip", points: 4200, since: 2021, prefs: "Ventana, hoteles boutique, vuelos de mañana", travelsWith: "Su hermana", history: ["japon", "italia"], seller: "gabriela", source: "Cliente recurrente" },
    { id: "roberto", name: "Roberto Jácome", city: "Quito", kind: "prospecto", points: 0, since: 2026, prefs: "Cabina con balcón; celebra el cumpleaños 60 de su esposa", travelsWith: "Su esposa", history: [], seller: "gabriela", source: "WhatsApp → call center" },
    { id: "cordero", name: "Familia Cordero", city: "Quito", kind: "familia", points: 3100, since: 2022, prefs: "Todo incluido, actividades para niños", travelsWith: "2 adultos, 2 niños", history: ["orlando", "puntacana"], seller: "daniela", source: "Web de la agencia" },
    { id: "altavista", name: "Altavista Cia. Ltda.", city: "Quito", kind: "corporativo", points: 0, since: 2024, prefs: "Factura a la empresa; un solo responsable", travelsWith: "Equipo comercial (18)", history: ["cancun"], seller: "marco", source: "Cuenta corporativa", ruc: "1791234567001" },
    { id: "santiago", name: "Santiago R.", city: "Quito", kind: "lead", points: 0, since: 2026, prefs: "Interés en Cancún", travelsWith: "Por definir", history: [], seller: "esteban", source: "Kiosco UIO", prize: "10% en tu próximo viaje", prizeCode: "VIP-7K2Q", createdAt: "09:20" },
];
const TRIPS0: Trip[] = [
    { pnr: "MV-0401", clientId: "sofia", origin: "UIO", destKey: "dubai", status: "ticketed", departs: "2026-12-14", pax: 2, seller: "gabriela", lineItems: [li("vuelo", "UIO → DXB · 2 pax", "Emirates", 2480, 2760), li("hotel", "Palm Aurum Resort · 7 noches", "Palm Aurum Resort", 3120, 3640, "undercut"), li("traslados", "Traslados privados", "Transfers VIP Dubái", 180, 240), li("seguro", "Seguro de viaje", "Assist Card", 96, 140)] },
    { pnr: "MV-0415", clientId: "altavista", origin: "UIO", destKey: "cancun", status: "in_travel", departs: "2026-11-29", pax: 18, seller: "marco", lineItems: [li("vuelo", "UIO → CUN · 18 pax", "Copa", 14400, 16200), li("hotel", "Azul Kanté Resort · 4 noches", "Azul Kanté Resort", 21600, 24300), li("evento", "Salón para convención", "Azul Kanté Resort", 1800, 2600), li("traslados", "Traslados de grupo", "Transfers VIP", 900, 1300)] },
    { pnr: "MV-0426", clientId: "roberto", origin: "UIO", destKey: "crucero", status: "quoted", departs: "2027-10-12", pax: 2, seller: "gabriela", lineItems: [li("vuelo", "UIO → MIA · 2 pax", "Avianca", 1040, 1180), li("crucero", "8 noches, cabina con balcón", "Royal Caribbean", 3860, 4320, "higher"), li("seguro", "Cobertura médica ampliada", "Assist Card", 210, 340)] },
    { pnr: "MV-0430", clientId: "cordero", origin: "UIO", destKey: "puntacana", status: "deposited", departs: "2027-02-10", pax: 4, seller: "daniela", lineItems: [li("vuelo", "UIO → PUJ · 4 pax", "Copa", 2520, 2880), li("hotel", "Palma Real Beach · 7 noches", "Palma Real Beach", 4900, 5600), li("traslados", "Traslados aeropuerto–hotel", "Transfers VIP", 160, 220), li("seguro", "Seguro familiar", "Assist Card", 180, 300)] },
    { pnr: "MV-0438", clientId: "sofia", origin: "UIO", destKey: "galapagos", status: "quoted", departs: "2027-03-20", pax: 2, seller: "gabriela", lineItems: [li("vuelo", "UIO → GPS · 2 pax", "LATAM", 980, 1120), li("crucero", "Yate Anahí · 5 noches, cabina doble", "Yate Anahí", 6200, 7100, "undercut"), li("tasa", "Ingreso al Parque Nacional y TCT", "Parque Nacional Galápagos", 480, 480), li("seguro", "Seguro de viaje", "Assist Card", 96, 150)] },
    { pnr: "MV-0442", clientId: "santiago", origin: "UIO", destKey: "cancun", status: "lead", departs: null, pax: 2, seller: "esteban", lineItems: [] },
];
/** Cartera de la agencia además de los expedientes que la demo abre uno a uno: reservas vigentes
    por destino con su valor medio, para que cifras y mapa tengan la escala de una agencia grande. */
export const PORTFOLIO = {
  byDest: { cancun: [612, 2380], crucero: [418, 3150], puntacana: [386, 2240], orlando: [298, 2460], galapagos: [274, 3980], madrid: [241, 3320], dubai: [163, 4650], italia: [128, 4180], grecia: [96, 4420], japon: [41, 5900], bali: [25, 5350] } as Record<string, [reservas: number, valorMedio: number]>,
  marginPct: 12.6,
  leads: 312,
  /** Movimientos bancarios del mes: [conciliados solos, total]. */
  bank: [1846, 1921] as [number, number],
};

/** Solicitudes de ejemplo que ya esperan revisión al abrir el Panel Agencia. */
const seedRequest = (pnr: string, at: string, r: Pick<BookingRequest, "mes" | "noches" | "stay" | "flight" | "extras" | "max" | "decision">): BookingRequest => {
  const t = TRIPS0.find((x) => x.pnr === pnr) ?? TRIPS0[0];
  return { folio: "SR-" + pnr.slice(3), pnr, clientId: t.clientId, at, destKey: t.destKey, ad: t.pax, ni: 0, total: t.lineItems.reduce((a, l) => a + l.sellPrice, 0), status: "pendiente", ...r };
};
const REQUESTS0: BookingRequest[] = [
  seedRequest("MV-0426", "2026-12-03T16:42:00", { mes: "Octubre", noches: 8, stay: "Royal Caribbean · suite con balcón", flight: "Avianca · 1 escala", extras: ["Cobertura médica ampliada"], max: null, decision: "Eligió la suite con balcón en la cubierta 9" }),
  seedRequest("MV-0438", "2026-12-02T10:15:00", { mes: "Marzo", noches: 5, stay: "Yate Anahí · cabina doble", flight: "LATAM · directo", extras: ["Ingreso al Parque Nacional y TCT"], max: 9500, decision: "Confirmó el yate de expedición de 5 noches" }),
];
const TX0: BankTransaction[] = [
    { id: "t1", date: "26 nov", bank: "Banco Pichincha", ref: "TRF 88199340", payer: "GUERRERO SOFIA", amount: 2034, status: "auto", conf: 99, pnr: "MV-0401", why: "30% exacto de la reserva", sriStatus: "facturado" },
    { id: "t2", date: "28 nov", bank: "Banco Pichincha", ref: "TRF 88213407", payer: "GUERRERO SOFIA", amount: 4746, status: "auto", conf: 99, pnr: "MV-0401", why: "Saldo total; MV-0401 en el concepto", sriStatus: "facturado" },
    { id: "t3", date: "29 nov", bank: "Produbanco", ref: "TRF 19004456", payer: "CORDERO JARAMILLO M", amount: 2700, status: "auto", conf: 98, pnr: "MV-0430", why: "30% exacto de la cotización", sriStatus: "facturado" },
    { id: "t4", date: "29 nov", bank: "Produbanco", ref: "TRF 19004471", payer: "CORDERO JARAMILLO M", amount: 2700, status: "sug", conf: 38, pnr: "MV-0430", flag: "duplicate", why: "Mismo pagador y monto que TRF 19004456, 4 min después: posible duplicado", sriStatus: "pendiente" },
    { id: "t5", date: "30 nov", bank: "Datafast", ref: "VCH 664120", payer: "CORDERO M · VISA", amount: 1724.4, gross: 1800, fee: 75.6, status: "sug", conf: 86, pnr: "MV-0430", flag: "fee", why: "Cuota de $1.800 con tarjeta; Datafast liquidó neto de comisión 4,2% ($75,60)", sriStatus: "pendiente" },
    { id: "t6", date: "25 nov", bank: "Banco del Pacífico", ref: "TRF 30981177", payer: "ALTAVISTA CIA LTDA", amount: 13320, status: "auto", conf: 99, pnr: "MV-0415", why: "30% del incentivo; RUC coincide", sriStatus: "facturado" },
    { id: "t7", date: "01 dic", bank: "Banco del Pacífico", ref: "TRF 30990412", payer: "ALTAVISTA CIA LTDA", amount: 29970, gross: 31080, retention: 1110, status: "sug", conf: 80, pnr: "MV-0415", flag: "retention", why: "Saldo de $31.080 menos retención en la fuente de $1.110; falta el comprobante de retención", sriStatus: "pendiente" },
    { id: "t8", date: "01 dic", bank: "Banco Guayaquil", ref: "DEP 55120981", payer: "DEPÓSITO EN VENTANILLA", amount: 1752, status: "none", conf: 0, pnr: null, why: "Sin nombre ni referencia", sriStatus: "pendiente" },
    { id: "t9", date: "30 nov", bank: "Banco del Pacífico", ref: "DEP 10338821", payer: "DEPÓSITO CAJERO", amount: 540, status: "none", conf: 0, pnr: null, why: "Sin nombre ni referencia", sriStatus: "pendiente" },
];
const SELLERS0: Seller[] = [
    { id: "marco", n: "Marco T.", ventas: 393600, com: 11808, meta: 440000 }, { id: "gabriela", n: "Gabriela R.", ventas: 364800, com: 10944, meta: 400000 }, { id: "andres", n: "Andrés V.", ventas: 338800, com: 10164, meta: 400000 },
    { id: "daniela", n: "Daniela P.", ventas: 319600, com: 9588, meta: 400000 }, { id: "paola", n: "Paola M.", ventas: 285200, com: 8556, meta: 360000 }, { id: "luis", n: "Luis C.", ventas: 267200, com: 8016, meta: 360000 },
    { id: "veronica", n: "Verónica S.", ventas: 232800, com: 6984, meta: 320000 }, { id: "esteban", n: "Esteban N.", ventas: 198000, com: 5940, meta: 320000 }, { id: "camila", n: "Camila F.", ventas: 168400, com: 5052, meta: 280000 },
];
const FLOOR0: FloorAgent[] = [
    { id: "gabriela", st: "call", secs: 0, topic: "Crucero · Roberto Jácome (MV-0426)" }, { id: "marco", st: "call", secs: 312, topic: "Altavista en Cancún: cambio de habitación (MV-0415)" },
    { id: "daniela", st: "wrap", secs: 40, topic: "Resumen de MV-0430" }, { id: "paola", st: "call", secs: 655, topic: "Reclamo por cambio de vuelo", alert: true },
    { id: "andres", st: "free", secs: 0, topic: "Disponible" }, { id: "luis", st: "call", secs: 128, topic: "Orlando · familia de 5" }, { id: "esteban", st: "free", secs: 0, topic: "Disponible" },
];
const AUDIT_ROWS: [ts: string, agent: AgentId, type: AuditKind, hitl: ApprovalState, summary: string, clientId?: string][] = [
    ["10:05", "web-buscador", "read", "accepted", "Comparó 12 tarifas hoteleras contra portales públicos"],
    ["09:20", "kiosco-uio", "write", "accepted", "Lead Santiago R. creado con viaje MV-0442 (Cancún)", "santiago"],
    ["08:16", "bancos", "write", "prepared", "Propuso 3 conciliaciones para aprobación humana"],
    ["08:16", "bancos", "write", "accepted", "Concilió 4 movimientos con confianza de 98% o más"],
    ["08:15", "bancos", "read", "accepted", "Descargó 9 movimientos de 5 bancos"],
    ["08:02", "erp-core", "read", "accepted", "Sincronizó 5 clientes y 6 viajes"],
];
const AUDIT0: AuditEntry[] = AUDIT_ROWS.map((a) => ({ id: "a" + uid(), ts: a[0], agent: a[1], type: a[2], hitl: a[3], summary: a[4], clientId: a[5] || null }));

export const INITIAL: AgencyState = { treasury: { opening: 18500 }, clients: CLIENTS0, trips: TRIPS0, bankTransactions: TX0, auditLog: AUDIT0, sellers: SELLERS0, floor: FLOOR0, stats: { personas: 148, juegos: 3 }, kioskSales: [{ id: "ks0", ts: "09:42", clientId: "santiago", name: "Santiago R.", item: "Pase Sala VIP", amount: 45, via: "pantalla", code: "VIP-7Q2K" }], requests: REQUESTS0, ui: { focus: "sofia", exp: null } };

/* ---------- actividad de agentes ---------- */
export const AGENT_NAME: Record<AgentId, string> = { "erp-core": "ERP", "web-buscador": "Buscador web", "kiosco-uio": "Kiosco UIO", callcenter: "Call Center", bancos: "Bancos", rewards: "Comisiones", concierge: "Concierge" };
export const agentName = (id: string): string => (AGENT_NAME as Record<string, string>)[id] || id;
export const KIND_NAME: Record<AuditKind, string> = { read: "Consulta", write: "Acción" };
/** Estado de aprobación del equipo para cada acción de un agente. */
export const HITL: Record<ApprovalState, [label: string, sem: SemKey]> = { prepared: ["Preparado", "warn"], confirmed: ["Confirmado", "act"], accepted: ["Aceptado", "ok"] };

/* ---------- dashboard ---------- */
export const TABS: { id: DashboardTabId; label: string; title: string }[] = [
  { id: "operaciones", label: "Operaciones", title: "Operaciones" },
  { id: "call-center", label: "Call Center", title: "Call Center" },
  { id: "pagos", label: "Pagos y SRI", title: "Pagos y SRI" },
  { id: "comisiones", label: "Comisiones", title: "Comisiones" },
  { id: "sistemas", label: "Conexión de sistemas", title: "Conexión de sistemas" },
];
