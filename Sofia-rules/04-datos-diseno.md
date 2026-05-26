# 04 — Fuentes de Datos y Lectura para Diseño (lente PD SR)

> Síntesis de `fuentes-datos-sofia.md` y `queries-tips.md`  
> Actualización de referencia: abril 2026

---

## Para qué datos necesito como Product Designer

| Pregunta de diseño | Dónde mirar |
|-------------------|-------------|
| ¿Cuántos usuarios llegaron a SOFIA desde este entry point? | `sot.chat_ia_interaction` (ref) |
| ¿Cuántos ejecutaron una tool de búsqueda real? | `raw.chat_ia_toolsarguments` |
| ¿Cuántos interactuaron con los resultados post-búsqueda? | `sot.chat_ia_interaction` (eventos de click) |
| ¿Cuántos llegaron al checkout? | `lake.bi_web_traffic` (flow='THANKS') o `fact_transactions` |
| ¿Qué error rate tiene una tool específica? | `raw.chat_ia_toolsarguments` (result_type) |
| ¿Qué canal / plataforma tiene mejores resultados? | `raw.chat_ia_useridchats` (channel, assistant_id) |
| ¿Desde qué entry point vienen los usuarios más valiosos? | Cruzar `chat_ia_interaction` (ref) con KR2 |
| ¿El AB mejoró o empeoró la conversión? | `sot.ab_sorting_results` + KR2 |

---

## Dos caminos para medir impacto de una iniciativa

### Camino A — Atribución a chat (GB de SOFIA)
Parte del chat → resuelve identidad → matchea con compras.

```
chat_ia_toolsarguments (user_id)
  → chat_ia_useridchats (chat_id → tracker_id)
  → chat_ia_usercorrelations (external_user_id)
  → erdos (socials)
  → dim_customers (customer_id)
  → fact_transactions
```

**Cuándo usarlo:** medir conversión atribuible a una iniciativa específica dentro de SOFIA.  
**Limitación:** match rate 37–55%. Los números absolutos son subestimaciones.  
**Requiere:** qualified chats (interacción real post-tool o clicks de engagement).

### Camino B — CVR general de IA (SOT)
Parte de SOT (todos los resultados IA) → bi_web_traffic → compras.

```
sot.accommodations_ia_features (event.user_id)
  → lake.bi_web_traffic (userid = event.user_id, flow = 'THANKS')
  → fact_transactions
```

**Cuándo usarlo:** medir impacto de cambios en resultados IA sobre conversión general.  
⚠️ **NO usar para calcular "GB de SOFIA"**: SOT incluye embebidos automáticos sin interacción de chat (~250× más usuarios que chat real en Desktop).

---

## Tablas clave para PD (sin entrar en SQL)

| Tabla | Para qué sirve | Velocidad |
|-------|---------------|-----------|
| `raw.chat_ia_useridchats` | Sesiones de chat + metadata usuario (canal, site, assistant_id) | Rápida |
| `raw.chat_ia_toolsarguments` | Ejecuciones de tools: qué buscó, resultado (success/error) | Rápida |
| `sot.chat_ia_interaction` | Clicks del frontend del chat + entry point (ref) | Lenta |
| `sot.fe_components` | Eventos del switch de SOFIA, componentes frontend | Muy lenta |
| `sot.ab_sorting_results` | Usuarios en branches de experimentos | Rápida |
| `lake.bi_web_traffic` | Tráfico web + compras (usa para CVR general) | Muy lenta |
| `analytics.bi_transactional_fact_transactions` | Transacciones confirmadas | Media |

---

## Cómo interpretar el funnel desde los datos

### El qualified chat: la "interacción real"
No todo chat con tool execution = "uso de SOFIA". Un chat es "calificado" si:
1. El usuario envió un mensaje **después** de la ejecución de la tool (engagement post-tool), **O**
2. El usuario hizo **click** de engagement: `click_explore_hotel`, `click_buy_flights`, `card_link`, `flight_detail_open`, `click_explore_activity`, etc.

Sin este filtro, se atribuyen compras a usuarios que solo abrieron el chat → GB inflado.

### Engagement post-tool (el gap más grande)
Base histórica SOFIA: ~5–6% de usuarios que ven resultados interactúan post-búsqueda.  
FGUI (entry point de alta intención): ~52,2% (W19).  
**Este delta es la evidencia de que el problema es de diseño de la experiencia post-búsqueda, no del backend.**

### Entry points que distorsionan métricas
| Entry point | Distorsión | Solución |
|-------------|-----------|---------|
| `sbox-auto` (nueva pestaña) | Métricas muy peores que promedio; volumen alto | Separar en análisis |
| `globa-home`, `modeai-sbox` | `message_sent` artificial (~100%) por mensaje auto-inyectado | Usar `click_send_text` |

---

## Segmentación estándar para análisis de diseño

### Por canal
```
App (iphone-app, android-app) | Desktop (site) | Mobile Web (site-smartphone)
WhatsApp (assistant_id like '%-ws%' or '%-wpp%', excluir 'despegar-ws-insider')
```

### Por ref_group
`sbox-auto` | `switch-flights` | `switch-hotels` | `modeai` | `fgui` | `organic` | `paid` | `posventa` | `other`

### Por mercado (site)
`AR` | `BR` | `MX` | `CO` | `CL`

---

## Errores comunes al leer datos de SOFIA (que afectan decisiones de diseño)

| Error | Impacto en interpretación |
|-------|--------------------------|
| Partir de tablas SOT en vez de chat | Infla ~250× en Desktop |
| No filtrar por qualified chats | Infla ~10× la atribución |
| No pre-agregar GB antes del join | Duplica montos (fanout de fact_charges) |
| Medir conversión en refs con `q` auto-inyectado | Da ~100% artificial para `message_sent` |
| Usar promedio agregado de error rate | Esconde problemas segmentados (~10% en búsquedas de hotel sin filtros) |
| Leer CVR en semana parcial o con feriado | KR1 Flights sensible al denominador (ej: 1 de mayo) |

---

## Atribución de GB — parámetros de sanity check

Si un análisis arroja estos números, **hay un error en la atribución:**
- > 1000 transacciones/día para SOFIA → demasiado alto
- > $1M USD/día de GB para SOFIA → demasiado alto
- CVR > 20% en vuelos/hoteles → revisar denominador

Orden de magnitud correcto (abril 2026): **~600–800 transacciones/día, ~$400–500K GB, ~2,5–3% del total B2C**.
