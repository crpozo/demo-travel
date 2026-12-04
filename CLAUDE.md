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

- **Fondo blanco puro**: el lienzo base (`--color-canvas`, `.cv`, `body`) es **`#FFFFFF`** en toda la app (rail, topbar, lienzo principal y vistas). Nada de fondos crema.
- **Paleta fija** (tokens en `src/styles/index.css`):
  - `#FFFFFF` lienzo y superficies · `#F7F7F8` solo para inputs, pills sutiles y hover (`.sb`, `.hv`)
  - `#14140F` tinta primaria · `#6E6E64` texto secundario
  - **Marca (identidad de viajes)**, tokens `--color-brand*`, `--color-pick*`, `--color-sky`, `--color-sand` y su espejo en `src/lib/brand.ts` para mapa y 3D: azul océano `#075985` para acciones principales (`.b1`), ruta activa, foco y folio/total resaltados; las selecciones del Portal Viajero (segmentos, cubierta y cabina elegidas, etiquetas 3D) usan ese mismo azul (`--color-pick`), nunca verde; celeste `#EAF6FC` para superficies destacadas (alternativa recomendada, `.b2.bk`); arena `#F5EBDD` solo como apoyo cálido en «Destinos destacados» de la portada y como tierra del mapa de expedición de Operaciones, cuya ruta punteada usa el rojo de bitácora `#B23A2B` (`--color-route`, solo ahí). El Panel Agencia conserva la tinta en sus selecciones.
  - Los colores de marca nunca indican estado; los de estado (abajo) nunca decoran.
  - Bordes y separadores de tarjetas: `1px solid #E5E7EB`
  - Semántica: `#10B981` ok · `#F59E0B` advertencia · `#EF4444` alerta · `#3B82F6` activo
- **Full width**: las vistas principales ocupan todo el ancho (`w-full max-w-none px-6`), incluidos el buscador de `#explorar` y las grillas de resultados. No limitar contenedores con `max-width` fijos que dejen espacio vacío a la derecha.
- **Fotografía real**: las tarjetas de opciones llevan foto de cabecera `aspect-[16/10] object-cover` (componente `Photo`: skeleton de carga, zoom `scale-105 duration-300` al hover y respaldo si falla; nunca imágenes rotas). Badges como `Bajó $X esta semana` flotan arriba a la izquierda sobre la foto.
- **Tipografía**: `Plus Jakarta Sans` para títulos (`letter-spacing: -0.025em`) y UI; `JetBrains Mono` con `font-variant-numeric: tabular-nums` para PNRs, precios, porcentajes y horarios (clase `.nm`; `.tn` para cifras tabulares en sans).
- **PROHIBIDO**: colores sueltos fuera de los tokens, gradientes púrpura/azul/dorado, glassmorphism decorativo, emojis en títulos, animaciones `bounce` exageradas, puntos pulsantes estáticos y tarjetas KPI repetitivas (usar `MetricStrip`: cifras separadas por líneas de 1px).
- **Un solo título por vista**: lo muestra el `Topbar` (p. ej. "Kiosco UIO"). Las vistas NO llevan cabeceras hero, subtítulos explicativos ni migas "Hoy → Con agentes": lo importante es la demo. Los controles de la vista van en una barra compacta.
- **Única excepción, la portada de `#cliente/explorar`**: abre con una fotografía de gran formato (Pexels a `w=1600`, velo neutro `#14140F`, sin degradados de color) y la tarjeta blanca «Describe tu viaje» (píldora con el tipo de viaje, ejemplo editable, atajos con icono y el botón «Explorar opciones»); a la derecha, sobre la foto, el destino con su «desde» y las flechas y puntos que pasan de un destino a otro (sin avance automático). Debajo, la hoja blanca «Destinos destacados», de esquinas redondeadas, se monta sobre la foto con las tarjetas (precio en píldora celeste) y «Ver todos los destinos». Sin texto ornamental ni animaciones de entrada que retrasen el primer clic. Tras buscar, la vista pasa a resultados: barra compacta (texto + destino), bloque de mes/viajeros/estilo/presupuesto, mapa con la opción en consideración a su lado (con «Explorar en 3D») y las tarjetas. Entre el mapa y las tarjetas va «Detalle del viaje» (`explore/TripDetail.tsx`), como una reserva real: vuelos de ida y vuelta con las tres opciones elegibles, cabina u hotel con foto y precio por noche, itinerario día a día (en el crucero, escalas y días de navegación), qué incluye y qué no, extras opcionales y «Resumen de costos» (partidas, total, abono del 30 %, saldo y cancelación). Lo elegido ahí cambia el total de la ficha y viaja a Concierge IA. Sin destino fijado, los resultados abren con el bloque «Cruceros» (cabinas del crucero y yate de Galápagos) y después «Hoteles y destinos»; cada tarjeta lleva «Ver detalle y costos».

## 2. Lenguaje 100% de negocio (cero jerga técnica)

- **El nombre de la agencia no se muestra en pantalla** (ni en la barra superior, el pie, el Concierge, el guion del call center o el título de la pestaña): la demo habla de «la agencia». El monograma del rail es lo único que queda.
- Usar siempre: "Actividad de agentes", "7 agentes activos", "Conexión de sistemas", "Con aprobación del equipo", "Solo consulta", "Enlace de pago seguro", "Atajos del asesor", "Tarifa directa / GDS", "Portales públicos (OTA)".
- **Nunca mostrar en pantalla**: MCP, HITL, tokenizado, read/write, API. (Los identificadores internos del código pueden usarlos; el texto visible, no.)
- Interfaz en español (Ecuador). Dinero con punto de miles: `$4.320`.

## 3. Dos experiencias: Portal Viajero y Panel Agencia

Una sola app y un solo store de Zustand, con dos modos separados. El selector global `Portal Viajero | Panel Agencia` está arriba a la derecha del `Topbar`. Panel Agencia muestra un aviso numérico (`+1`) cuando el lado cliente crea una cotización, guarda una configuración 3D, solicita o confirma una reserva, o genera un lead o una compra en el kiosco. El aviso se limpia al entrar en Agencia.

**Portal Viajero (cliente, portada por defecto)**: el rail tiene 4 ítems.
1. `Explorar y Cotizar` — portada editorial «Describe tu viaje» y, tras buscar, mapa de booking, opciones y "Comparar con IA". Los viajeros elegidos viajan a `Explorar en 3D` (`ui.pax`) y a Concierge IA (`ui.seed`).
2. `Explorar en 3D` — Crucero Caribe, Galápagos en Yate, Resort & Suite.
3. `Concierge IA` — 100% vista cliente (sin botón "Vista asesor"), con Pase de Abordar y tarjeta "Tu día de viaje". Al llegar desde Explorar no se vuelca la propuesta: el viajero pregunta («¿Qué vuelos hay?», «¿Qué cabinas hay?», «¿Cuánto cuesta en total?») y cada parte aparece como respuesta (`part` en `QuoteOptions`); «Solicitar reserva» vive en la tarjeta del total. El Concierge del asesor sí muestra la propuesta entera. Las peticiones sobre la propuesta abierta (bajar el total, comparar opciones, tope de presupuesto, qué incluye) se resuelven con reglas locales sobre el catálogo (`views/concierge/advisor.ts`) y se muestran como tarjetas con «Aplicar cambio»; al aplicar, la cabina del crucero viaja a `Explorar en 3D` (`ui.cabin`). Sin asistente en vivo la tarjeta indica «Asistencia simulada».
4. `Kiosco Aeropuerto` — Tótem holográfico (cabina iluminada estilo Proto / HoloBox), 9:16 con Split-Flap: reconocimiento facial simulado (o cámara real opcional), asistente por voz (clips grabados en `public/audio/kiosk/`, generados una sola vez; el bundle no lleva claves; con interruptor «Voz activada») con 8 servicios en grilla de dos columnas (sala, asiento, taxi, datos móviles, seguro, maleta, tour, cotizar crucero) y QR a WhatsApp. A la derecha, estado del vuelo y "Tus compras en el tótem". **Debe caber 100% en el viewport sin scroll** (`h-[calc(100vh-48px)] overflow-hidden`; el tótem `h-full max-h-[680px] aspect-[9/16]`), verificado en 1280x720 y 1440x900.

El Concierge cierra con «Solicitar reserva»: usa la propuesta vigente, genera un folio de demostración (`SR-` + número del viaje) y avisa que la agencia revisará precio y disponibilidad; la confirmación se identifica siempre como simulada. La solicitud es una sola por viaje (repetirla la actualiza), se guarda en `localStorage` (`store/persist.ts`, clave `mvip.demo.requests.v1`) y aparece en `Operaciones` → «Solicitudes de reserva» y en el expediente, con el mismo folio y total.

«Recorrido guiado» (`components/ui/GuidedTour.tsx`) cuenta la demo en 6 pasos de unos 15 s: búsqueda desde Quito, ruta con escalas, cabina en 3D, ajuste en Concierge, solicitud y expediente en la agencia. Señala controles reales (`data-tour`), avanza solo, se pausa, se cierra con Escape y no duplica solicitudes al reiniciarlo.

Transiciones entre vistas (`components/ui/SharedFlight.tsx`, estado `ui.handoff`): «Explorar en 3D» desde la ficha lleva su foto al marco del visor, que la conserva de fondo hasta que la maqueta dibuja y entonces hace una sola entrada de cámara (crucero: cubierta 9) y muestra los marcadores al terminar; «Ver en Panel Agencia», en la confirmación de la solicitud, lleva el folio y el total al expediente, que se abre directo (`ui.openReq`) con la cabina y el total resaltados. El cambio visual dura unos 580 ms, respeta `prefers-reduced-motion` y nunca bloquea si el mapa o el visor tardan. En las fichas, «Desde» es siempre la opción más económica (`minPkg`); el precio grande es el de la opción en consideración. En el crucero se habla de cabina, no de hotel.

En el Portal Viajero no aparecen el Dashboard, la píldora "7 agentes activos", la Actividad de agentes, Ctrl K, PNRs internos, costos netos, márgenes ni jerga operativa.

**Panel Agencia (admin)**: el rail tiene 6 ítems: `Operaciones` (incluye "Leads y ventas del Kiosco Aeropuerto"), `Call Center` (abre con el tablero de todas las llamadas; al tocar una se abre su detalle: la llamada en vivo con copiloto o el resumen de las ya atendidas), `Pagos y SRI`, `Comisiones` (gráfico «Ventas del mes por asesor» con la meta marcada), `Conexión de sistemas` (maqueta 3D de tres pisos: canales, agentes y sistemas, cada agente con su color propio, que solo identifica y vale únicamente en ese mapa (`c` en `systems/arch.ts`), y «Ver el recorrido de una reserva»; las conexiones van tenues y se ilumina un agente a la vez (solo, hasta que alguien toca una pieza); `scenes3d/SystemsScene3D.tsx` + `views/dashboard/systems/`) y `Concierge (Asesor)`: abre en «Búsqueda al instante» (`views/concierge/desk/`), donde el asesor escribe lo que pide el cliente («el domingo a las 12 y regresar el otro domingo a las 12») y ve vuelos, alojamiento y tours de todas las fuentes ordenados por precio y cercanía a la hora pedida, con parámetros editables y la mejor combinación. Tocar un ejemplo solo rellena el texto; al pulsar «Buscar» se simulan los pasos de la IA y después aparece la respuesta (nada se muestra antes); todo se calcula en el navegador. La otra pestaña es la conversación (neto, margen y aprobación). Muestra la píldora "7 agentes activos", el panel plegable "Actividad de agentes" y Ctrl K para abrir fichas de clientes (atajo y rail; sin botón en la barra superior). Todo lo que hace el viajero aparece en tiempo real.

El mapa de `Operaciones` está pensado para miles de reservas: un marcador por destino con el número de reservas y su valor (tamaño y grosor de ruta según el volumen, aro con el estado más frecuente), clic en un destino para filtrar la lista, buscador por viajero, expediente o destino y lista por tramos de 60. Va en modo expedición (`expedition` en `TravelMap3D`): tierra en arena y rutas rojas finas y continuas desde Quito (sin animación; solo la elegida gana peso). Los marcadores que se pisan se separan y cada etiqueta (solo el código; el valor aparece al pasar o elegir) se coloca en el lado libre (`placeLabels`). Ese mapa va plano y con el mundo repetido (nunca asoma el borde vacío); las rutas que cruzarían el Pacífico se dibujan hacia el este. El expediente (`TripDrawer`) abre con «El viaje» (`operations/TripJourney.tsx`): foto, destino, fechas, alojamiento, viajeros e itinerario por día. «Solicitudes de reserva» arranca con dos solicitudes de ejemplo y no se dibuja si no hay ninguna. La tira de cifras usa la cartera completa (`PORTFOLIO` en `data/seed.ts`), a escala de agencia grande; la lista es «En gestión hoy».

## 4. GitHub Pages (100% estático)

- Cero backend y cero API keys secretas en el repo o en el bundle.
- Navegación por estado + hash con el modo como prefijo: `#cliente/explorar`, `#cliente/3d`, `#cliente/concierge`, `#cliente/kiosco`, `#agencia/operaciones`, `#agencia/call-center`, `#agencia/pagos`, `#agencia/comisiones`, `#agencia/sistemas`, `#agencia/concierge`. Los hashes antiguos (`#explorar`, `#dashboard/pagos`…) se normalizan. La URL raíz abre `#cliente/explorar`. Sin router de servidor.
- `vite.config.ts` usa `base: './'`. Los assets se referencian con rutas relativas.
- MapLibre usa estilos vectoriales públicos **sin token** (CARTO Positron / OpenFreeMap); todos los mapas tiñen el mar (`MAP_SEA`) para que no queden grises.
- Fotos: `src/services/pexels.ts` trae un catálogo curado de URLs directas de `images.pexels.com` (`?auto=compress&cs=tinysrgb&w=800`) que funciona sin clave. `VITE_PEXELS_API_KEY` es opcional (búsquedas dinámicas con caché en memoria y `localStorage`); el despliegue no la usa porque quedaría expuesta en el bundle. Las fotos nuevas se revisan una a una antes de añadirlas al catálogo.
- Three.js / R3F se carga con `React.lazy` + `Suspense` y usa **geometría procedural** (sin archivos `.glb` pesados).
- Calidad de las escenas 3D: materiales PBR (`Matte`, `Paint`, `Metal`, `GlowMaterial` en `scenes3d/kit.tsx`, nunca planos sin barniz), sombras suaves (`shadows="soft"` + `ContactShadows`), cúpula de cielo con degradado y `<fog>` del color del horizonte sobre un océano amplio que se funde con el cielo en Día, Atardecer y Noche. Las etiquetas (`Hotspot`) van elevadas sobre las estructuras y repartidas para no montarse; los encuadres (`scenes3d/poses.ts`) deben mostrar la escena completa, incluido "Separar cubiertas". El mar (`Ocean` en `TravelCanvas3D`) cruza dos capas de ondas, refleja el cielo en ángulo rasante y, cuando la escena entrega su costa (`useShore` + `shoreField` en `kit.tsx`), aclara el bajío y dibuja la espuma de la orilla. El atardecer usa sol bajo y anaranjado con poco relleno (nada de velo pálido). Galápagos lleva fauna y flora de maqueta (`GalapagosFauna.tsx`: iguanas, lobos marinos, tortugas, piqueros, pelícanos en vuelo, cactus) y el resort, muelle con pabellón, tumbonas, jardín y azotea con piscina. La fauna va a escala del yate. El ambiente por defecto es Atardecer y nunca entra en el cálculo de tarifas. El panel de Galápagos detalla el programa de cada día (horario, avistamientos, incluido) con foto del catálogo.
- Crucero en 3D: entra armado desde Explorar. Al elegir una cubierta con el barco armado (`reveal`) solo suben las que la tapan (sin transparencias: parpadeaban) y «Ver barco completo», arriba a la izquierda, vuelve a la vista general; primero aparece la etiqueta de la cubierta y después las categorías de cabina. «Separar cubiertas» sigue siendo el control manual. Las etiquetas que se pisan en pantalla se separan solas (`declutter` en `Explore3DView`) y en marcos estrechos la cámara se aleja para que el encuadre quepa. El resumen de cabina muestra el precio por persona y, si el catálogo tiene una foto adecuada, una miniatura marcada «Imagen ilustrativa»; la diferencia entre categorías vive en la lista bajo la maqueta. El panel «Tu configuración» es breve: título con una línea de contexto, viajeros, opciones, total y «Ver desglose de tarifa» plegado.
- Despliegue: `.github/workflows/deploy.yml` construye en cada push a `main` y publica `dist/` en la rama `gh-pages` (Pages: "Deploy from a branch" → `gh-pages` / root).

## 5. Verificación obligatoria en cada entrega

`npm run typecheck`, `npm run lint` y `npm run build` deben terminar **sin errores** antes de dar una tarea por terminada.

## Mapa del código

```
src/
  types/agency.ts            Tipos de dominio, acciones y navegación
  data/seed.ts               Datos semilla (clientes, viajes, bancos, SRI, asesores) y catálogos
  data/worldMap.ts           Siluetas y proyección del mapa SVG (previo a MapLibre)
  services/pexels.ts         Catálogo de fotos Pexels por destino/categoría + búsqueda opcional con clave
  lib/                       format (dinero, horas), agency (lógica pura), lineItems, ai (opcional)
  store/useAgencyStore.ts    Zustand: datos + navegación + panel/paleta/avisos (`useAgency()` para vistas)
  store/reducer.ts           Reductor puro; cada acción registra "Actividad de agentes"
  store/navigation.ts        Rutas por hash (modo cliente/agencia + vista)
  components/ui/             Rail, Topbar, CommandPalette (Ctrl+K), SlideOverDrawer, ToastStack,
                             SegmentedControl, SplitFlapText, Photo, AnimatedNumber, ActivityPanel, primitives, icons
  components/map/            TravelMap3D (MapLibre GL + Turf; se carga con React.lazy)
  scenes3d/                  TravelCanvas3D (cámara, ambiente Día/Atardecer/Noche, océano), CruiseScene3D,
                             GalapagosScene3D (+ GalapagosFauna), ResortScene3D, kit (materiales, hotspots), poses (cámaras, sin Three)
  views/                     ExploreView, Explore3DView, ConciergeView, KioskView
  views/kiosk/               data (vuelo de la pasajera, servicios del tótem), Holo (asistente, ecualizador, malla facial), QR,
                             KioskLeads (leads y ventas del tótem para el Panel Agencia)
  views/dashboard/           DashboardView + OperationsTab, CallCenterTab, PaymentsTab, CommissionsTab, SystemsTab
legacy-App.jsx               Prototipo original (referencia; no se compila ni se despliega)
```

Convenciones: alias `@/` → `src/`; las vistas leen y escriben solo a través del store; bancos de la demo: Pichincha, Produbanco, Guayaquil, Pacífico y Datafast, con estado SRI por movimiento.
