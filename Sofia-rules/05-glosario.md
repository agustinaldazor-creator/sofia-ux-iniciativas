# 05 — Glosario de Términos (lente PD SR)

> Síntesis de `glosario-sofia.md`  
> Actualización de referencia: abril 2026

---

## Métricas y KPIs

| Término | Definición para diseño |
|---------|----------------------|
| **GB (Gross Booking)** | Margen bruto de una transacción. `SUM(total - tax_pais - perceptions)` desde fact_charges. Métrica principal de negocio. |
| **CVR (Conversion Rate)** | Compradores / Base de usuarios. Requiere definir: quién es la base, qué ventana temporal, qué criterio de match. |
| **CTR (Click-Through Rate)** | Clicks / Shows. Ejemplo: CTR de Sofia Switch = clicks / shows del toggle. |
| **KR1 % Searchers** | % de buscadores de Despegar que también buscan en SOFIA (con intención real). Mide distribución. |
| **KR2 Checkout Success** | % de searchers SOFIA que compran en Despegar (7d rolling = KR oficial). Mide calidad de conversión. |
| **KR3 Productos integrados** | Conteo de productos con búsqueda real en SOFIA. Actualmente 3/6. |
| **%TripID** | Objetivo tribal: % de viajes vendidos por Despegar donde el cliente tuvo ≥1 conversación con SOFIA. Target H1: 45%. |
| **BAU** | Business As Usual — experiencia sin SOFIA AI (assistant_id = NULL). Grupo de control. |
| **PAX** | Passengers — cantidad de pasajeros en una búsqueda. |
| **CW / LW / W-2** | Current Week / Last Week / Week -2. CW siempre parcial → comparar LW vs W-2. |

---

## Producto y features

| Término | Significado |
|---------|-------------|
| **Modo IA / ModeAI** | Entry point de SOFIA. CTR actual ~0,5%. Ref: `modeai-sbox`. |
| **Sofia Switch** | Toggle/botón para activar SOFIA. Evento `sofia_switch` en `fe_components`. |
| **sbox-auto** | Apertura automática de SOFIA cuando el usuario busca en el searchbox. ~80% tráfico vuelos. |
| **switch-flights / switch-hotels** | Toggles en cajas de búsqueda. Alta intención. ~95% conversión a tool. |
| **FGUI** | Botón "Buscar con SOFIA" en SERP de vuelos. AB activo. |
| **ref_group** | Agrupación de entry points para análisis. |
| **full_socials** | Patrón de identity resolution: user_id + external_user_id + socials. Match rate ~37% Desktop, ~55% App. |
| **Qualified chat** | Chat con engagement real: mensaje post-tool O click de interacción. Filtro obligatorio para atribución de GB. |
| **Suggestion chips** | Botones de sugerencia fuera de la burbuja. 1 tap. No confundir con follow-ups. |
| **Follow-up** | Texto dentro de la burbuja del LLM para continuar conversación. Mayor carga cognitiva. |
| **Drivers de compra** | Badges sobre cards de vuelo (más barato, más rápido, valija, sponsored). Máx 2 por card. NO son filtros. |
| **Quick replies / filtros** | Botones de acción post-búsqueda del usuario. NO son badges en cards. |
| **Cards de vuelo** | Unidad visual de resultado. 4 cards por búsqueda. Hasta 2 drivers como badges. |
| **Sorting de vuelos** | Lógica de selección de qué 4 vuelos mostrar: 1 por driver, slots vacíos = siguientes más baratos. |
| **End-of-flow (EOF)** | Click en CTA final hacia checkout Despegar. Gate del numerador KR2 en vuelos/hoteles. |
| **Arma tu vuelo** | Selección de vuelo split (ida/vuelta por separado). En research — experimento condicional. |
| **Panel / sidebar detalle** | Detalle de hotel post-click en card. Hotel Detail Redesign en diseño. |
| **Insights** | Bloque de contexto pre-cards (ruta, trade-offs). En research (compose vs component). |

---

## WhatsApp

| Término | Significado |
|---------|-------------|
| **Message template (WPP)** | Mensaje pre-aprobado por Meta con estructura fija. Permite CTA URL + Quick Reply juntos. Tiene costo y requiere versionado. |
| **Mensaje interactivo libre (WPP)** | Mensaje dentro de ventana 24h. Sin aprobación, sin costo. No permite mezclar tipos de botón distintos. |
| **CTA URL button (WPP)** | Botón que abre URL en browser (ej: "Comprar" → checkout). |
| **Quick Reply button (WPP)** | Botón que envía mensaje de vuelta al bot (ej: "Ver detalles"). |
| **Carousel template (WPP)** | 2–10 cards swipeables. Solo categoría Marketing. Máx 160 chars + 2 botones por card. |

---

## Sistemas y datos

| Término | Significado |
|---------|-------------|
| **Chappie** | Orquestador central de SOFIA. Recibe mensaje → clasifica → delega a agente → compone respuesta. |
| **SOT (Source of Truth)** | Esquema de Trino con tablas curadas (`data.sot.*`). Incluye TODO el tráfico IA, no solo chat. |
| **UPA (Universal Profile Aggregator)** | ID de perfil unificado en `user_profile.erdos_p13n_snapshot`. |
| **WPP** | WhatsApp. Subdividido en WPP-Venta, WPP-Aftersale. Excluir `despegar-ws-insider`. |
| **tracker_id** | ID de tracking del usuario en SOFIA. Equivale a `userid` en `bi_web_traffic`. |
| **user_id** | ID interno de SOFIA. Antes del 4-jun-2025 era el social_id resuelto; después es temporal. |
| **social_id** | ID de Despegar del usuario en `dim_customers`. |
| **result_type** | Campo en `chat_ia_toolsarguments`. Formato `STATUS\|detail`. Error = no (SUCCESS, ASYNC, WARNING). |
| **assistant_id** | Identifica el canal/tipo de SOFIA: `despegar` (apps+web), `despegar-ws` (WPP venta), `agents-helper`/`chappie` (excluir). |

---

## Clasificación de canales

| assistant_id / channel | Canal operativo |
|------------------------|----------------|
| `despegar`, `sofia` | SOFIA AI estándar (apps + web) |
| `despegar-ws`, `*-wpp-*` | WhatsApp venta |
| `despegar-wpp-aftersale` | WhatsApp posventa |
| `despegar-ws-insider` | **EXCLUIR** — campaign traffic, 98,7% inactivo |
| `agents-helper`, `chappie` | **EXCLUIR** — internos, no usuario final |
| `iphone-app`, `android-app` | App iOS/Android |
| `site` | Desktop |
| `site-smartphone` | Mobile Web |
