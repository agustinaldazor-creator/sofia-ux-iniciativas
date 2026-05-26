# 03 — Componentes UI y Patrones UX (lente PD SR)

> Síntesis de `contexto-sofia-base-ux.md`, `glosario-sofia.md` y sección 12 de `contexto-sofia-para-claude.txt`  
> Actualización de referencia: mayo 2026

---

## Anatomía de la interfaz SOFIA

SOFIA combina interfaz conversacional con componentes visuales programáticos. El diseño vive en dos capas:

| Capa | Qué es | Generado por |
|------|--------|--------------|
| **Burbuja de texto** | Mensaje del LLM (texto) | Chappie / modelo |
| **Componentes UI** | Cards, chips, banners, paneles | Lógica programática / tool response |

**Regla crítica:** UX Venta no puede modificar el texto de respuesta del LLM sin ticket al squad Core. Las mejoras de UI son autónomas; los cambios de tono/contenido de respuesta requieren coordinación.

---

## Catálogo de componentes

### Cards de vuelo
- Muestran: precio, duración, escalas, aerolínea
- **4 cards** por búsqueda (no más, no menos)
- Hasta **2 drivers** (badges) por card — asignados por backend, no por diseño
- Botón "Comprar" → end-of-flow → checkout Despegar

**Sorting de cards:**
1. Más barato → asignar driver
2. Más rápido (si ≥45 min más rápido que el 2do) → asignar driver
3. Valija (más barato con bodega) → asignar driver
4. Sponsored (viene marcado desde API) → asignar driver
5. Slots vacíos = siguientes más baratos

### Cards de hotel
- Detalle, fotos, habitaciones, disponibilidad
- AB activo (hotel-card-design): CVR E2E direccional +33% (1,2% vs 0,9%)
- Hotel Detail Redesign: panel/sidebar post-click en card — en diseño

### Drivers (badges en cards)
- Son badges **sobre** la card. Máximo 2 por card.
- **NO confundir con filtros ni quick replies.**
- Tipos: Más barato · Más rápido · Valija · Sponsored
- Asignados por lógica de backend.

### Quick replies / Filtros
- Botones de acción **post-búsqueda** que el usuario toca
- Ejemplos: "Solo directos", "Con equipaje", "Ver más"
- Son **acciones del usuario**, no badges en cards
- **NO confundir con drivers.**

### Suggestion chips
- Botones de sugerencia **fuera de la burbuja** de texto
- 1 tap — sin necesidad de escribir
- Arquitectura: `sin_contexto` / `con_contexto`
- Adopción en v1: ~0,1% — rediseño pendiente en backlog
- **NO confundir con follow-ups** (que están dentro de la burbuja del LLM)

### Follow-ups
- Texto dentro de la **burbuja del LLM** para continuar la conversación
- Mayor carga cognitiva para el usuario (debe leer + interpretar + escribir)
- Generado por el modelo — diseño no controla el contenido sin ticket Core

### Show More / Ver Más
- Expansión de resultados (`show_more_offers`)
- Evento en `chat_ia_interaction`: productType = `'FLIGHT'` o `'ACCOMMODATION'` (uppercase)

### Panel / Sidebar de detalle
- Detalle de hotel (u otro producto) post-click en card
- Iniciativa Hotel Detail Redesign — en diseño

### Sofia Switch / Modo IA
- Entry point principal en plataforma
- Evento: `sofia_switch` en `fe_components`
- CTR actual: ~0,5% — muy bajo vs benchmark industria

### FGUI
- Botón "Buscar con SOFIA" en la SERP de vuelos de Despegar
- AB activo al 50%: wording "Chatear con Sofia"
- Engagement post-tool: ~52,2%

---

## Design System — slides y presentaciones internas

| Token | Valor |
|-------|-------|
| Accent (Despegar purple) | `#4300d2` |
| Background | `#f1f5f9` |
| Slide surface | `#ffffff` |
| Text primary | `#0f172a` |
| Text body | `#334155` |
| Text secondary | `#64748b` |
| Verde (positivo) | `#16a34a` |
| Rojo (negativo) | `#dc2626` |
| Naranja (alerta) | `#f97316` |
| Amarillo (warning) | `#f59e0b` |

**Componentes de slide:**
- **KPI Hero:** métrica grande centrada para impacto visual
- **KPI Cards Row:** fila horizontal de 2–4 métricas
- **Takeaway Box:** callout para insights narrativos
- **Badges:** estado (verde / amarillo / naranja / rojo)
- **Roadmap Status:** 3 columnas (En producción / En desarrollo / Next Steps)
- **FCA:** Fact / Cause / Action para slides de desvío de KR

⚠️ **Las imágenes/screenshots de la app siempre las provee el usuario.** No generar mockups HTML/CSS para simular la UI del producto.

---

## Restricciones por canal para diseño

### WhatsApp
- **Message templates** (aprobados por Meta): permiten CTA URL + Quick Reply en el mismo mensaje. Requieren aprobación, tienen costo, necesitan versionado.
- **Mensajes interactivos libres** (ventana 24h): texto libre, sin costo, pero **no pueden mezclar tipos de botón** (ej: CTA URL + Quick Reply en el mismo mensaje → no permitido).
- **"Ver detalles" (Quick Reply)** tiene impacto real en conversión — no asumir paridad con web.
- **Carousel template:** 2–10 cards swipeables, solo categoría Marketing, máx 160 chars por card, hasta 2 botones por card.

### App iOS/Android
- Toggle "switch-flights / switch-hotels" en caja de búsqueda → alta intención (~95% tool exec)
- Volumen dominante en Brasil

### Desktop
- Panel/chat embebido
- Full UI con tableros visuales

---

## Anti-patrones conocidos

| Anti-patrón | Por qué es un problema |
|-------------|----------------------|
| Asumir que "abrir el chat = usar SOFIA" | Un usuario puede abrir el widget sin interactuar. Solo qualified chats cuentan para atribución. |
| Confundir drivers con filtros/quick replies | Son capas distintas de la UI con lógicas diferentes. |
| Medir conversión en refs con `q` auto-inyectado usando `message_sent` | Da ~100% artificial. Usar `click_send_text`. |
| Usar tablas SOT para medir "GB de SOFIA" | SOT captura TODO el tráfico IA, incluyendo embebidos. Infla ~250× vs users reales de chat. |
| Diseñar para el promedio del 98% de éxito técnico | Esconde grupos con error rate de ~10%. Siempre segmentar. |

---

## Artefactos estándar de una iniciativa (Squad Venta)

| Artefacto | Uso |
|-----------|-----|
| `MOC-*.md` | Índice de la iniciativa — punto de entrada |
| `propuesta.md` | Decisiones de diseño; sección `## Flujo` |
| `mock-*.html` | **Formato preferido** para flujos UX (escenarios, anotaciones, cards reales) |
| `dely.md` | Spec técnico para IT — no duplica propuesta |
| `feedback-stress-test-v[N].md` | Feedback UX vs evidencia (versionado, no sobrescribir) |
| `analisis.md` | Síntesis datos / scope |

---

## Checklist antes de proponer una UI nueva

1. ¿La iniciativa está en **KR2 o KR1**? → verificar roadmap
2. ¿Hay mock HTML o Figma link en el MOC?
3. ¿El cambio afecta **refs** (S0–S2) o solo in-chat (S3–S5)?
4. ¿La métrica de éxito es una tasa? → preparar narrativa en **variación relativa**
5. ¿Toca chips, cards, EOF o panel detalle? → usar glosario; no mezclar drivers con filtros
6. ¿Canal WPP? → validar restricciones de templates vs mensaje libre
7. ¿Cambia comportamiento del LLM? → ticket al squad Core
