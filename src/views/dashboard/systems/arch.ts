/* Conexión de sistemas · mapa de alto nivel: canales, agentes y sistemas, y cómo se enlazan. Sin Three. */

export type Tier = "canal" | "agente" | "sistema";
/** Cómo toca el agente al sistema: solo lee, o prepara un cambio que el equipo aprueba. */
export type Mode = "consulta" | "aprobacion";

export interface ArchNode {
  id: string;
  tier: Tier;
  n: string;
  /** Nombre corto para la etiqueta de la maqueta. */
  s?: string;
  /** Qué es o qué hace, en una frase. */
  d: string;
  /** Color propio del agente (solo en este mapa: identifica, no indica estado). */
  c?: string;
  /** Posición sobre su piso: x, z. */
  p: [number, number];
}

export interface ArchLink {
  a: string;
  b: string;
  mode: Mode;
}

export const TIER_Y: Record<Tier, number> = { canal: 3.3, agente: 0, sistema: -3.3 };
export const TIER_LABEL: Record<Tier, string> = { canal: "Personas y canales", agente: "Agentes de IA", sistema: "Sistemas de la agencia y proveedores" };

export const NODES: ArchNode[] = [
  { id: "viajero", tier: "canal", n: "Portal Viajero", d: "El viajero describe su viaje, compara opciones y solicita la reserva.", p: [-4.8, 0.5] },
  { id: "whatsapp", tier: "canal", n: "WhatsApp", d: "Conversaciones con clientes: cotizaciones, enlaces de pago y avisos.", p: [-2.4, -0.7] },
  { id: "telefono", tier: "canal", n: "Teléfono", d: "Las llamadas que atiende el call center.", p: [0, 0.6] },
  { id: "kiosco", tier: "canal", n: "Kiosco Aeropuerto", s: "Kiosco", d: "El tótem del aeropuerto: atiende, vende servicios y capta contactos.", p: [2.4, -0.7] },
  { id: "asesor", tier: "canal", n: "Asesores", d: "El equipo de la agencia: revisa, aprueba y atiende en persona.", p: [4.8, 0.5] },

  { id: "concierge", c: "#075985", tier: "agente", n: "Concierge", d: "Conversa con el viajero, arma la propuesta y la ajusta a su presupuesto.", p: [-5.1, 0.9] },
  { id: "buscador", c: "#0D9488", tier: "agente", n: "Buscador de tarifas", s: "Buscador", d: "Compara en segundos tarifa directa, GDS y portales públicos, y ordena lo mejor.", p: [-3.4, -1] },
  { id: "llamadas", c: "#7C3AED", tier: "agente", n: "Copiloto de llamadas", s: "Llamadas", d: "Escucha la llamada, llena la ficha del cliente y avisa a supervisión si se complica.", p: [-1.7, 0.9] },
  { id: "kioscoag", c: "#DB2777", tier: "agente", n: "Anfitrión del kiosco", s: "Kiosco", d: "Reconoce al pasajero, informa su vuelo y le ofrece servicios para su viaje.", p: [0, -1] },
  { id: "pagos", c: "#4D7C0F", tier: "agente", n: "Conciliación de pagos", s: "Pagos", d: "Empareja cada depósito o cobro con su reserva y señala los casos dudosos.", p: [1.7, 0.9] },
  { id: "facturas", c: "#C2410C", tier: "agente", n: "Facturación", d: "Prepara la factura electrónica de cada cobro para que el equipo la autorice.", p: [3.4, -1] },
  { id: "comisiones", c: "#A16207", tier: "agente", n: "Comisiones", d: "Calcula lo que gana cada asesor y sugiere qué cierre lo acerca a su meta.", p: [5.1, 0.9] },

  { id: "gds", tier: "sistema", n: "Aerolíneas · tarifa directa / GDS", s: "Aerolíneas", d: "Disponibilidad y precios de vuelos en tiempo real.", p: [-5, 0.6] },
  { id: "hoteles", tier: "sistema", n: "Hoteles y navieras", s: "Hoteles", d: "Habitaciones, cabinas y excursiones de los proveedores.", p: [-3, -0.8] },
  { id: "ota", tier: "sistema", n: "Portales públicos (OTA)", s: "Portales públicos", d: "Los precios que ve cualquier persona en internet, para no vender más caro.", p: [-1, 0.6] },
  { id: "erp", tier: "sistema", n: "ERP de la agencia", s: "ERP", d: "El registro central: clientes, viajes, cobros y expedientes.", p: [1, -0.8] },
  { id: "bancos", tier: "sistema", n: "Bancos y tarjetas", s: "Bancos", d: "Pichincha, Produbanco, Guayaquil, Pacífico y Datafast.", p: [3, 0.6] },
  { id: "sri", tier: "sistema", n: "SRI", d: "Autorización de las facturas electrónicas.", p: [5, -0.8] },
];

export const LINKS: ArchLink[] = [
  { a: "viajero", b: "concierge", mode: "consulta" },
  { a: "whatsapp", b: "concierge", mode: "consulta" },
  { a: "viajero", b: "buscador", mode: "consulta" },
  { a: "asesor", b: "buscador", mode: "consulta" },
  { a: "telefono", b: "llamadas", mode: "consulta" },
  { a: "kiosco", b: "kioscoag", mode: "consulta" },
  { a: "asesor", b: "pagos", mode: "aprobacion" },
  { a: "asesor", b: "facturas", mode: "aprobacion" },
  { a: "asesor", b: "comisiones", mode: "consulta" },
  { a: "concierge", b: "erp", mode: "aprobacion" },
  { a: "concierge", b: "hoteles", mode: "consulta" },
  { a: "buscador", b: "gds", mode: "consulta" },
  { a: "buscador", b: "hoteles", mode: "consulta" },
  { a: "buscador", b: "ota", mode: "consulta" },
  { a: "llamadas", b: "erp", mode: "aprobacion" },
  { a: "kioscoag", b: "gds", mode: "consulta" },
  { a: "kioscoag", b: "erp", mode: "aprobacion" },
  { a: "pagos", b: "bancos", mode: "consulta" },
  { a: "pagos", b: "erp", mode: "aprobacion" },
  { a: "facturas", b: "erp", mode: "consulta" },
  { a: "facturas", b: "sri", mode: "aprobacion" },
  { a: "comisiones", b: "erp", mode: "consulta" },
];

export const MODE_LABEL: Record<Mode, string> = { consulta: "Solo consulta", aprobacion: "Con aprobación del equipo" };
export const nodeOf = (id: string): ArchNode | undefined => NODES.find((n) => n.id === id);
export const pos3 = (n: ArchNode): [number, number, number] => [n.p[0], TIER_Y[n.tier], n.p[1]];
/** Color del agente que participa en el enlace. */
export const linkColor = (l: ArchLink): string => nodeOf(l.a)?.c ?? nodeOf(l.b)?.c ?? "#6E6E64";
export const linksOf = (id: string): ArchLink[] => LINKS.filter((l) => l.a === id || l.b === id);

/** El recorrido de una reserva, paso a paso: nodo que se ilumina y qué ocurre. */
export const STORY: [node: string, text: string][] = [
  ["viajero", "Un viajero escribe: «crucero por el Caribe para dos, en octubre»."],
  ["concierge", "El Concierge entiende el pedido y arma la propuesta."],
  ["buscador", "El Buscador compara aerolíneas, hoteles y portales públicos en segundos."],
  ["erp", "La solicitud queda en el ERP, lista para que un asesor la revise."],
  ["asesor", "El asesor aprueba precio y disponibilidad con un clic."],
  ["pagos", "Llega el anticipo y Conciliación lo empareja con la reserva."],
  ["facturas", "Facturación prepara la factura y el SRI la autoriza."],
  ["comisiones", "La venta suma a la comisión del asesor. Todo quedó registrado."],
];
