# 06 — SQL de Referencia para Iniciativas (condensado)

> Síntesis de `queries-tips.md` y `fuentes-datos-sofia.md`  
> Para Product Designers que necesitan validar hipótesis con datos o briefear a analytics.

---

## Filtros de performance obligatorios en cualquier query

```sql
-- Tablas raw.* (event_date es DATE):
WHERE event_date >= CURRENT_DATE - INTERVAL '7' DAY

-- sot.chat_ia_interaction / fe_components / ab_sorting_results (datetime es VARCHAR):
WHERE datetime >= CAST(CURRENT_DATE - INTERVAL '7' DAY AS VARCHAR)
  AND datetime <  CAST(CURRENT_DATE AS VARCHAR)

-- analytics.bi_transactional_* (reservation_year_month es DATE):
WHERE reservation_year_month >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '30' DAY)

-- lake.bi_web_traffic (date es VARCHAR):
WHERE date >= '2026-01-01'
```

**Nunca** wrappear partition column en funciones del lado izquierdo (no SUBSTRING, no CAST).

---

## Ventana de atribución estándar

```sql
-- 7 días rolling (estándar de producción):
AND trx.confirmation_date >= te.event_date
AND trx.confirmation_date < te.event_date + INTERVAL '7' DAY
```

---

## Qualified chats (engagement real)

```sql
sofia_qualified_chats AS (
    SELECT DISTINCT chat_id FROM (
        -- Condición 1: usuario envió mensaje después de tool execution
        SELECT DISTINCT sbm1.chat_id
        FROM sofia_base_messages sbm1
        INNER JOIN sofia_base_messages sbm2
            ON sbm1.chat_id = sbm2.chat_id
           AND sbm2.message_timestamp > (sbm1.tool_argument_timestamp + 10)
           AND sbm2.role = 'u'
        WHERE sbm1.tool_name IN ('flight-search', 'search_hotels_on_destination', ...)

        UNION

        -- Condición 2: clicks de engagement
        SELECT DISTINCT ELEMENT_AT(a.event.data, 'chatId') AS chat_id
        FROM sot.chat_ia_interaction a
        WHERE a.event.event_name IN (
            'click_explore_hotel', 'click_explore_hotel_stay',
            'click_buy_flights', 'card_link', 'click_action',
            'flight_detail_open', 'click_flight_favorite',
            'click_explore_activity'
        )
    ) qualified_chats
)
```

---

## Error rate por tool (para análisis de bugs)

```sql
SELECT
    name AS tool,
    ROUND(100.0 * COUNT(*) FILTER (
        WHERE split_part(result_type, '|', 1) NOT IN ('SUCCESS','ASYNC','WARNING')
    ) / COUNT(*), 2) AS error_pct,
    COUNT(*) AS total
FROM raw.chat_ia_toolsarguments
WHERE event_date >= CURRENT_DATE - INTERVAL '7' DAY
GROUP BY 1
HAVING COUNT(*) > 5
ORDER BY error_pct DESC
```

---

## Clasificación de tools por vertical

```sql
CASE
    WHEN name IN ('flight-search','search_hotels_on_destination','search_hotels',
        'search_flights','flight-build-checkout-link','get_hotel_rooms',
        'book_hotel_availability','checkout_accommodation',
        'search_activities_on_destination','search_transfers',
        'search_cars_on_destination','search_insurances','search_package',
        'flight-deals','flight-price-trend','get_hotel_pictures',
        'get_city_country_information','get_inspiration') THEN 'venta'
    WHEN name IN ('create_trip','select_trip','render_trip','add_to_cart',
        'show_cart','remove_from_cart','cross_selling') THEN 'e2e'
    WHEN name IN ('get_user_products','cancel','change','get_faqs',
        'show_contact_center','contact_human_agent','invoice_tool') THEN 'posventa'
    WHEN name IN ('aftersale-greetings') THEN 'greetings'  -- excluir de "usuario activo"
    ELSE 'sin_clasificar'
END AS tool_type
```

---

## Mapeo tool → purchase_type (para match con transacciones)

```sql
CASE
    WHEN t.name = 'flight-search' THEN 'Vuelos'
    WHEN t.name = 'search_hotels_on_destination' THEN 'Hoteles'
    WHEN t.name = 'search_package' THEN 'Carrito'
    WHEN t.name = 'search_transfers' THEN 'Traslados'
    WHEN t.name = 'search_insurances' THEN 'Asistencia al viajero'
    WHEN t.name = 'search_cars_on_destination' THEN 'Autos'
    WHEN t.name = 'search_activities_on_destination' THEN 'Actividades'
END AS purchase_type
```

---

## A/B experiment base

```sql
WITH expe_activations AS (
    SELECT event.user_id AS userid,
           event.name AS experiment,
           SPLIT_PART(event.branch, '|', 2) AS branch,
           MIN(event.datetime) AS first_event_datetime
    FROM data.sot.ab_sorting_results e
    WHERE datetime >= CAST(DATE('2026-01-01') AS VARCHAR)
      AND UPPER(event.name) = 'EXPERIMENT_NAME_HERE'
    GROUP BY 1, 2, 3
)
```

⚠️ Gotchas AB:
- **event.name** en prod puede diferir del nombre que comunica stakeholders (verificar con LIKE antes de hardcodear)
- **identity join**: `event.user_id` de `ab_sorting_results` = `tracker_id` en `raw.chat_ia_useridchats` (no usar `user_id` de SOFIA directamente)
- Queries con AB + useridchats + toolsarguments + interaction casi siempre superan 60 stages → dividir en prep table + main query

---

## Pre/Post analysis (mejores prácticas para medir un cambio)

1. Excluir el día del cambio
2. Misma cantidad de días en Pre y Post (7 vs 7)
3. Excluir feriados y eventos especiales
4. Verificar que el volumen sea comparable entre períodos
5. Para volumen bajo (<1K usuarios), extender el período o cambiar granularidad

---

## Gotchas técnicos (Trino/Metabase)

| Error | Solución |
|-------|---------|
| `INTERVAL '1' WEEK` | No válido en Trino — usar `INTERVAL '7' DAY` |
| `STRING_AGG` | No existe — usar `array_join(array_agg(x), ', ')` |
| `DATE_FORMAT` | No existe — usar `format_datetime()` |
| `DATEDIFF` | No existe — usar `date_diff('day', d1, d2)` |
| Semicolons | Nunca en Trino/Metabase queries |
| División entera | Castear a DOUBLE antes de dividir |
| `bi_web_traffic` | Muy lenta — solo cuando canal attribution es genuinamente necesario |
