# 01 — Contexto de Producto: SOFIA (lente PD SR)

> Síntesis de `contexto-negocio-sofia.md` y `contexto-sofia-para-claude.txt`  
> Actualización de referencia: abril 2026

---

## El producto en una línea

SOFIA es el asistente conversacional de IA de Despegar: texto + **componentes visuales** (cards de vuelos/hoteles, quick replies, banners, paneles detalle). Opera en web desktop, app iOS/Android y WhatsApp. El checkout siempre ocurre en la plataforma principal de Despegar — SOFIA actúa como **capa de decisión**, no como canal de compra propio.

---

## Tensión central del producto

| Dimensión | Dato | Interpretación PD |
|-----------|------|-------------------|
| Éxito técnico de búsquedas | ~98% (agregado) | El backend funciona. El problema es UX. |
| Interaction rate post-búsqueda | ~5–6% | Los resultados se muestran, pero el usuario no interactúa. |
| CTR del entry point (Sofia Switch) | ~0,5% | La mayoría ni siquiera entra al canal. |
| CVR con chatbot (industria) | ~12,3% | SOFIA opera muy por debajo del benchmark sectorial. |

**Conclusión operativa:** el cuello de botella no es el motor de IA ni la calidad de resultados — es la experiencia percibida. Cada iniciativa de diseño debe apuntar a uno de estos dos gaps: **más gente que entra** (KR1) o **mejor conversión de los que ya entran** (KR2).

---

## Objetivos estratégicos H1 2026

| Objetivo | Métrica | Actual | Target |
|----------|---------|--------|--------|
| Canal de preferencia | % TripID (viajes Despegar con ≥1 conversación en SOFIA) | ~30% | 45% |
| Canal de venta relevante | % GB atribuido a SOFIA | ~3,6% | 7% |

**Restricción de negocio inamovible:** donde se incorpora SOFIA, la CVR general de Despegar **no puede caer**. Cada AB que expone tráfico nuevo debe medir canibalización antes de escalar.

---

## Estructura de squads (a quién afecta mi diseño)

| Squad | Responsabilidad | Notas para diseño |
|-------|----------------|-------------------|
| **Venta** | Más buscadores en SOFIA (KR1), mejor CVR (KR2), más productos integrados (KR3) | Foco de este contexto |
| **E2E** | Inspiración, planificación, experiencia | Comparten HUB y componentes con Venta |
| **XSell / Cart** | Carrito, paquetes, cross-sell | Cambios en el carrito requieren coordinar con equipo Carrito de Despegar |
| **Posventa** | Soporte posventa | Sin interfaz propia — fluye dentro de SOFIA |

Equipo de diseño UX Squad Venta: **Agus (Agustina Baldassarre)** — Figma, backlog. Todo artefacto UX se apoya en Tomi (PM) para priorización.

---

## Canales y restricciones para diseño

| Canal | Restricción clave |
|-------|-------------------|
| **Web Desktop** | Panel/chat embebido; full UI con tableros visuales. |
| **App iOS / Android** | Misma lógica; volumen dominante en Brasil. Toggle "Buscar con SOFIA" en caja de búsqueda. |
| **WhatsApp** | Sin tableros visuales completos. Message templates (CTA URL + Quick Reply juntos) vs mensajes libres (24h, no mezclar tipos de botón). "Ver detalles" (Quick Reply) impacta conversión — no asumir paridad con web. |

**Mercados:** AR, BR, MX, CO, CL — Brasil domina en volumen. Validar copy/localización por mercado.

---

## Entry points: dónde entra el usuario a SOFIA

| ref_group | Qué es | Implicación de diseño |
|-----------|--------|----------------------|
| **sbox-auto** | Apertura automática al buscar en el searchbox de Despegar (~80% tráfico vuelos) | El usuario **no eligió** SOFIA. Alta métrica de apertura, baja intención. Requiere `user_interacted=true` para contar en KR1. |
| **switch-flights / switch-hotels** | Toggle en caja de búsqueda → SOFIA | Alta intención. ~95% convierte a tool. |
| **modeai** | Modo IA / Sofia Switch (`modeai-sbox`) | CTR entry ~0,5% — palanca de distribución más débil actualmente. |
| **fgui** | Botón "Buscar con SOFIA" en SERP vuelos | AB activo. Engagement post-tool ~52,2% post-wording. |
| **organic / paid** | Tráfico directo | Mix de intención. |

⚠️ Algunos entry points (`globa-home`, `modeai-sbox`) inyectan automáticamente un mensaje `q` al abrir — `message_sent` da ~100% artificial. Usar `click_send_text` como proxy de intención real al medir esos refs.

---

## Arquitectura de SOFIA (lo que el diseño no puede cambiar)

- **Chappie** = orquestador central. Recibe mensaje → clasifica → delega a agente → compone respuesta.
- **Agentes** = sistemas que ejecutan tools. Chappie siempre delega a una categoría (FLOW_FLIGHT, HOTEL_SEARCH, etc.).
- **Checkout** = SIEMPRE en plataforma Despegar (salvo piloto WPP/PIX Brasil). SOFIA lleva al usuario hasta el CTA; el flujo de pago es externo.
- **Resolución de identidad** = no hay "canal SOFIA" en tablas transaccionales. La atribución se infiere por identity resolution vía qualified chats.

---

## Iniciativas activas clave (W19 2026)

| Iniciativa | KR | Estado | Nota PD |
|-----------|-----|--------|---------|
| Derivación Search Vuelos (FGUI) | KR1 | En curso (AB 50%) | +31% KR1 vs baseline; engagement +52% post-wording |
| Hotel Card Design | KR2 | En curso (AB 50%) | CVR E2E direccional +33%; seguir AB |
| Secciones Vuelos / Hoteles | KR2 | En diseño (UX) | Figma compartido en curso |
| Fechas Alternativas Vuelos | KR2 | En diseño | Patrón B (CTA colapsado) pendiente umbral |
| Hotel Detail Redesign | KR2 | En diseño | Panel detalle post-click en card |
| SOFIA Insights | KR2 | Research | Bloque de contexto pre-cards |
| Home Landing SOFIA v2 | KR1/KR2 | Backlog | Chips v1 ~0,1% adopción — rediseño pendiente |
| Arma Tu Vuelo | KR2 | Research | Experimento pequeño y condicional recomendado |

---

## Issues activos con impacto en UX

| Issue | Impacto UX |
|-------|-----------|
| **MISSING_DESTINATION (hoteles)** | ~80% abandono en destinos mal resueltos (barrios, "X y alrededores"). No es solo copy — geo + AB regiones. ~73 chats/día afectados (abril 2026). |
| **Serie KR2 Hotels** | Comparable desde ~2026-06. No comparar CVR histórica pre-deploy sin nota explícita. |
| **Lag de compras ~5–6 días** | Ceros recientes en CVR no son caída de producto. |
