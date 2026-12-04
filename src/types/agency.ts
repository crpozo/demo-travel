/* Tipos de dominio de la demo Marketing VIP. Los datos son ilustrativos. */

export type SemKey = "ok" | "warn" | "bad" | "act" | "off" | "ink";

/* ---------- catálogo ---------- */
export type DestKey = string;
export type Trend = "sube" | "baja" | "estable";
/** [nombre, estrellas, precio por noche, ventaja] */
export type HotelSeed = [name: string, stars: number, perNight: number, perk: string];

export interface Destination {
  c: string;
  lat: number;
  lng: number;
  n: string;
  kw: RegExp;
  tags: string[];
  vuelo: number;
  h: number;
  directo: boolean;
  air: string[];
  hot: HotelSeed[];
  trend: Trend;
}

export type RateParity = "parity" | "undercut" | "higher";

export interface TripQuery {
  dest?: DestKey;
  mes?: string;
  ad?: number;
  ni?: number;
  max?: number;
  directo?: boolean;
  tag?: string;
  noches?: number;
  exclude?: DestKey[];
}

export interface FlightOption {
  tag: string;
  air: string;
  esc: number;
  dur: number;
  pp: number;
  hora: string;
  total: number;
}

export interface HotelOption {
  n: string;
  st: number;
  pn: number;
  perk: string;
  total: number;
  parity: RateParity;
}

export interface SearchResult {
  key: DestKey;
  d: Destination;
  ad: number;
  ni: number;
  noches: number;
  rooms: number;
  mes: string;
  max: number | null;
  flights: FlightOption[];
  hotels: HotelOption[];
  count: { v: number; h: number };
}

/* ---------- entidades ---------- */
export interface LineItem {
  id: string;
  kind: string;
  desc: string;
  supplier: string;
  netCost: number;
  sellPrice: number;
  marginAmount: number;
  marginPct: number;
  rateParity: RateParity;
}

export type ClientKind = "vip" | "prospecto" | "familia" | "corporativo" | "lead" | "web";

export interface Client {
  id: string;
  name: string;
  city: string;
  kind: ClientKind;
  points: number;
  since: number;
  prefs: string;
  travelsWith: string;
  history: DestKey[];
  seller: string;
  source: string;
  ruc?: string;
  phone?: string;
  prize?: string;
  prizeCode?: string;
  flight?: string;
  createdAt?: string;
}

export type TripStatusKey = "lead" | "quoted" | "held" | "deposited" | "ticketed" | "in_travel";

export interface Trip {
  pnr: string;
  clientId: string;
  origin: string;
  destKey: DestKey;
  status: TripStatusKey;
  departs: string | null;
  pax: number;
  seller: string;
  lineItems: LineItem[];
  hold?: string | null;
  channel?: string;
}

export type TxStatus = "auto" | "sug" | "none" | "rejected";
export type TxFlag = "duplicate" | "fee" | "retention";

export interface BankTransaction {
  id: string;
  date: string;
  bank: string;
  ref: string;
  payer: string;
  amount: number;
  gross?: number;
  fee?: number;
  retention?: number;
  status: TxStatus;
  conf: number;
  pnr: string | null;
  flag?: TxFlag;
  why: string;
  sriStatus: "facturado" | "pendiente";
  settledToday?: boolean;
  investigated?: boolean;
}

export type AgentId = "erp-core" | "web-buscador" | "kiosco-uio" | "callcenter" | "bancos" | "rewards" | "concierge";
export type AuditKind = "read" | "write";
export type ApprovalState = "prepared" | "confirmed" | "accepted";

export interface AuditEntry {
  id: string;
  ts: string;
  agent: AgentId;
  type: AuditKind;
  hitl: ApprovalState;
  summary: string;
  clientId: string | null;
  live?: boolean;
}

export interface Seller {
  id: string;
  n: string;
  ventas: number;
  com: number;
  meta: number;
}

export interface FloorAgent {
  id: string;
  st: "call" | "wrap" | "free";
  secs: number;
  topic: string;
  alert?: boolean;
  resolved?: boolean;
}

/** Cotización que Explorar / 3D entregan a Concierge IA. */
export interface QuoteSeed {
  id: number;
  clientId: string;
  pnr: string;
  destKey: DestKey;
  mes: string;
  ad: number;
  ni: number;
  h: number;
  f: number;
  noches: number;
  extras: LineItem[];
  via: "explorar" | "3d";
}

/** Estado de interfaz compartido entre vistas (foco, expediente abierto, traspasos). */
export interface UiState {
  focus: string;
  exp: string | null;
  payPnr?: string | null;
  seed?: QuoteSeed | null;
  scene?: string | null;
  sceneDest?: DestKey | null;
  /** Viajeros que Explorar entrega a la vista 3D. */
  pax?: { ad: number; ni: number } | null;
  /** Cabina del crucero elegida en Concierge IA (índice de categoría del catálogo); `n` cambia en cada elección. */
  cabin?: { h: number; n: number } | null;
  /** Perfil elegido en "Explorar y Cotizar" (id de cliente o null = invitado). */
  profile?: string | null;
  /** Elemento que viaja entre vistas (foto de la ficha → visor 3D, folio → expediente). */
  handoff?: Handoff | null;
  /** Solicitud que Operaciones abre al entrar (folio exacto); `n` cambia en cada petición. */
  openReq?: { folio: string; n: number } | null;
}

export interface Handoff {
  id: number;
  kind: "foto" | "folio";
  /** Posición de partida en pantalla: x, y, ancho y alto. */
  rect: [number, number, number, number];
  src?: string;
  alt?: string;
  folio?: string;
  total?: number;
  /** Ya llegó a su destino: la vista de destino toma el relevo. */
  landed?: boolean;
}

export interface AgencyStats {
  personas: number;
  juegos: number;
}

/** Venta o cotización cerrada en el tótem del aeropuerto. */
export interface KioskSale {
  id: string;
  ts: string;
  clientId: string;
  name: string;
  item: string;
  /** 0 = cotización (sin cobro). */
  amount: number;
  via: "voz" | "pantalla";
  code: string;
}

/** Solicitud de reserva que el viajero envía desde Concierge IA para que la agencia la revise. */
export interface BookingRequest {
  /** Folio de demo que ve el viajero y la agencia. */
  folio: string;
  pnr: string;
  clientId: string;
  /** Fecha y hora de la solicitud (ISO). */
  at: string;
  destKey: DestKey;
  mes: string;
  ad: number;
  ni: number;
  noches: number;
  /** Alojamiento o cabina elegida. */
  stay: string;
  flight: string;
  extras: string[];
  /** Tope de presupuesto indicado por el viajero, si lo hubo. */
  max: number | null;
  total: number;
  /** Última decisión del viajero antes de solicitar. */
  decision: string;
  status: "pendiente";
}

export interface AgencyState {
  treasury: { opening: number };
  clients: Client[];
  trips: Trip[];
  bankTransactions: BankTransaction[];
  auditLog: AuditEntry[];
  sellers: Seller[];
  floor: FloorAgent[];
  stats: AgencyStats;
  kioskSales: KioskSale[];
  requests: BookingRequest[];
  ui: UiState;
}

/* ---------- acciones del store ---------- */
export type AgencyAction =
  | { type: "UI"; ui: Partial<UiState> }
  | { type: "STAT"; k: keyof AgencyStats }
  | { type: "AUDIT"; agent: AgentId; kind: AuditKind; hitl: ApprovalState; summary: string; clientId?: string | null }
  | { type: "QUOTE_UPSERT"; pnr: string; clientId: string; destKey: DestKey; pax: number; departs: string | null; items: LineItem[]; via?: string }
  | { type: "CLIENT_ADD"; client: Client }
  | { type: "BOOKING_REQUEST"; req: BookingRequest; items: LineItem[] }
  | { type: "HITL_PREPARE"; pnr: string; items: LineItem[]; mode: "deposit" | "hold"; clientId: string }
  | { type: "HITL_REVIEW"; summary: string; clientId: string }
  | { type: "QUOTE_HOLD_CONFIRM"; pnr: string; items: LineItem[]; until: string; clientId: string }
  | { type: "WA_SEND"; pnr: string; total: number; clientId: string }
  | { type: "QUOTE_HOLD"; pnr: string; clientId: string }
  | { type: "QUOTE_CONFIRM"; pnr: string; items: LineItem[]; ref: string }
  | { type: "TX_APPROVE"; id: string }
  | { type: "TX_REJECT"; id: string }
  | { type: "TX_SUGGEST"; id: string; pnr: string | null; conf: number; why: string }
  | { type: "TX_INVOICE"; id: string }
  | { type: "LEAD_CAPTURE"; client: Client; trip: Trip }
  | { type: "KIOSK_FACE"; clientId: string; name: string }
  | { type: "KIOSK_SALE"; sale: KioskSale; trip?: Trip }
  | { type: "TRIP_IMPORT"; client: Client; trip: Trip; source: string; code: string; fields: number; tx?: BankTransaction }
  | { type: "ALERT_RESOLVE"; id: string; penalty?: number; client?: string }
  | { type: "CALL_SAVED"; pnr: string; confirmed?: number };

/* ---------- navegación ---------- */
export type ViewId = "explorar" | "3d" | "concierge" | "kiosco" | "dashboard";
export type DashboardTabId = "operaciones" | "call-center" | "pagos" | "comisiones" | "sistemas";
/** Experiencia activa: Portal Viajero (cliente) o Panel Agencia (back-office). */
export type AppMode = "cliente" | "agencia";
export interface Route {
  mode: AppMode;
  view: ViewId;
  tab: DashboardTabId | null;
}

export type ToastKind = "ok" | "warn";
export interface Toast {
  id: number;
  text: string;
  k: ToastKind;
}
