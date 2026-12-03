# Marketing VIP · Demo interactiva de IA

Demo web (100% estática, desplegada en GitHub Pages) de agentes de IA para la agencia de viajes **Marketing VIP** (Quito, Ecuador). Todos los datos son de ejemplo. Estas reglas son permanentes y aplican a todas las sesiones.

## Stack

Vite + React + TypeScript (strict) + Tailwind CSS v4 · Zustand · lucide-react · framer-motion · MapLibre GL + Turf · Three.js / React Three Fiber / drei. Gestor de paquetes: **npm**.

```
npm run dev        # desarrollo
npm run typecheck  # tsc --noEmit
npm run lint       # eslint .
npm run build      # typecheck + vite build → dist/
```

## 1. Estética editorial-operativa (anti-"look AI")

- **Paleta fija** (tokens en `src/styles/index.css`):
  - `#FAFAF5` lienzo piedra cálido · `#FFFFFF` superficies · `#F2F2EC` sutil / hover
  - `#14140F` tinta primaria y CTAs · `#6E6E64` texto secundario
  - Bordes: `1px solid #D2D2C8`
  - Semántica: `#10B981` ok · `#F59E0B` advertencia · `#EF4444` alerta · `#3B82F6` activo
- **Tipografía**: `Plus Jakarta Sans` para títulos (`letter-spacing: -0.025em`) y UI; `JetBrains Mono` con `font-variant-numeric: tabular-nums` para PNRs, precios, porcentajes y horarios (clase `.nm`; `.tn` para cifras tabulares en sans).
- **PROHIBIDO**: gradientes púrpura/azul/dorado, glassmorphism decorativo, emojis en títulos, animaciones `bounce` exageradas, puntos pulsantes estáticos y tarjetas KPI repetitivas (usar `MetricStrip`: cifras separadas por líneas de 1px).
- **Un solo título por vista**: lo muestra el `Topbar` (p. ej. "Kiosco UIO"). Las vistas NO llevan cabeceras hero, subtítulos explicativos ni migas "Hoy → Con agentes": lo importante es la demo. Los controles de la vista van en una barra compacta.

## 2. Lenguaje 100% de negocio (cero jerga técnica)

- Usar siempre: "Actividad de agentes", "7 agentes activos", "Conexión de sistemas", "Con aprobación del equipo", "Solo consulta", "Enlace de pago seguro", "Atajos del asesor", "Tarifa directa / GDS", "Portales públicos (OTA)".
- **Nunca mostrar en pantalla**: MCP, HITL, tokenizado, read/write, API. (Los identificadores internos del código pueden usarlos; el texto visible, no.)
- Interfaz en español (Ecuador). Dinero con punto de miles: `$4.320`.

## 3. Arquitectura Cliente-First (5 ítems en el rail)

1. `Explorar y Cotizar` — portada por defecto: buscador dual, mapa de booking y "Comparar con IA".
2. `Explorar en 3D` — Crucero Caribe, Galápagos en Yate, Resort & Suite.
3. `Concierge IA` — abre en Vista Cliente por defecto, con Pase de Abordar y tarjeta "Tu día de viaje".
4. `Kiosco UIO` — pantalla vertical 9:16 estilo Flighty con Split-Flap y QR a WhatsApp.
5. `Dashboard` — UN SOLO ítem con 5 tabs internos: `Operaciones`, `Call Center`, `Pagos y SRI`, `Comisiones`, `Conexión de sistemas`.

El panel lateral "Actividad de agentes" arranca **CERRADO** por defecto en las vistas de cliente (1–4).

## 4. GitHub Pages (100% estático)

- Cero backend y cero API keys secretas en el repo o en el bundle.
- Navegación por estado + hash: `#explorar`, `#3d`, `#concierge`, `#kiosco`, `#dashboard` (tabs: `#dashboard/pagos`, etc.). Sin router de servidor.
- `vite.config.ts` usa `base: './'`. Los assets se referencian con rutas relativas.
- MapLibre usa estilos vectoriales públicos **sin token** (CARTO Positron / OpenFreeMap).
- Three.js / R3F se carga con `React.lazy` + `Suspense` y usa **geometría procedural** (sin archivos `.glb` pesados).
- Despliegue: `.github/workflows/deploy.yml` construye en cada push a `main` y publica `dist/` en la rama `gh-pages` (Pages: "Deploy from a branch" → `gh-pages` / root).

## 5. Verificación obligatoria en cada entrega

`npm run typecheck`, `npm run lint` y `npm run build` deben terminar **sin errores** antes de dar una tarea por terminada.

## Mapa del código

```
src/
  types/agency.ts            Tipos de dominio, acciones y navegación
  data/seed.ts               Datos semilla (clientes, viajes, bancos, SRI, asesores) y catálogos
  data/worldMap.ts           Siluetas y proyección del mapa SVG (previo a MapLibre)
  lib/                       format (dinero, horas), agency (lógica pura), lineItems, ai (opcional)
  store/useAgencyStore.ts    Zustand: datos + navegación + panel/paleta/avisos (`useAgency()` para vistas)
  store/reducer.ts           Reductor puro; cada acción registra "Actividad de agentes"
  store/navigation.ts        Rutas por hash
  components/ui/             Rail, Topbar, CommandPalette (Ctrl+K), SlideOverDrawer, ToastStack,
                             SegmentedControl, SplitFlapText, AnimatedNumber, ActivityPanel, primitives, icons
  components/map/            TravelMap3D (MapLibre GL + Turf; se carga con React.lazy)
  scenes3d/                  TravelCanvas3D (cámara, ambiente Día/Atardecer/Noche, océano), CruiseScene3D,
                             GalapagosScene3D, ResortScene3D, kit (materiales, hotspots), poses (cámaras, sin Three)
  views/                     ExploreView, Explore3DView, ConciergeView, KioskView
  views/dashboard/           DashboardView + OperationsTab, CallCenterTab, PaymentsTab, CommissionsTab, SystemsTab
legacy-App.jsx               Prototipo original (referencia; no se compila ni se despliega)
```

Convenciones: alias `@/` → `src/`; las vistas leen y escriben solo a través del store; bancos de la demo: Pichincha, Produbanco, Guayaquil, Pacífico y Datafast, con estado SRI por movimiento.
