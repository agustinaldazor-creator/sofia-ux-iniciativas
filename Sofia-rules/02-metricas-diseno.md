# 02 — Métricas y KPIs (lente PD SR)

> Síntesis de `metricas-kpis-sofia.md` y sección 5–6 de `contexto-sofia-base-ux.md`  
> Actualización de referencia: W2026-19 (última semana completa: 4–10 may 2026)

---

## Los tres KRs de Squad Venta — lo que diseño mueve

### KR1 — % Searchers ("¿cuántos entran a SOFIA a buscar?")
**Problema de distribución.** Diseño impacta aquí optimizando entry points: CTR del toggle, CTR del FGUI, copy del Modo IA.

```
Numerador:  usuarios SOFIA con tool de búsqueda ejecutada (con intención real)
Denominador: buscadores totales de Despegar (bi_web_traffic, B2C)
Criterio de intención: sbox-auto requiere user_interacted=true; resto basta ejecutar tool
```

| Producto | W19 (4–10 may) | Tendencia |
|----------|---------------|-----------|
| Vuelos | **2,49%** | +8,7% vs W18 (2,29%); +31% vs pre-FGUI (1,90%) |
| Hoteles | **1,14%** | Estable ~1,0–1,5% |
| Insurance | **2,08%** | Denominador chico, volátil |
| Actividades | **2,22%** | Estable ~2,2% desde W17 |

---

### KR2 — Checkout Success ("¿cuántos de los que buscan, compran?")
**Problema de calidad.** Diseño impacta aquí mejorando la experiencia post-búsqueda: cards, filtros, suggestion chips, end-of-flow, info contextual.

```
Denominador: mismos searchers de KR1
Numerador:   compras confirmadas (is_confirmed_flg=1, B2C) 
             + gate end-of-flow donde aplica (click botón comprar/reservar)
             + identity resolution via 3 bridges (tracker_id / despegarid / social_id)
KR2a: ventana = semana ISO
KR2b: ventana = 7 días rolling desde búsqueda (KR oficial narrativo H1)
```

| Producto | KR2a W19 | KR2b W19 |
|----------|----------|----------|
| Vuelos | 3,11% | **3,38%** |
| Hoteles | 1,19% | 1,19% |
| Actividades | 3,62% | — |
| Insurance | 21,98% | — (n pequeño, volátil) |

**Benchmark de brecha:** CVR industria con chatbot = ~12,3%. SOFIA Vuelos en ~3,4%. Gap de **3,6×** — ahí está la oportunidad de diseño.

---

### KR3 — Productos integrados (conteo)
**3 de 6** activos (Vuelos, Hoteles, Insurance). Backlog: Transfers, Autos, Actividades.

---

## El funnel S0→S7: dónde vive cada decisión de diseño

```
S0  Tráfico al entry point          → ¿hay usuarios llegando al CTA?
S1  CTR a SOFIA                     → ¿el CTA convence? (copy, posición, contexto)
S2  Sesión con ref activo           → ¿el usuario "aterrizó" en SOFIA?
S3  Tool de búsqueda ejecutada      → KR1 — ¿buscó algo real?
S4  Post-search interaction         → ¿interactuó con los resultados?
S5  End-of-flow (click CTA comprar) → gate del numerador KR2
S6a/b Compra confirmada             → KR2a/b
S7  %TripID                         → objetivo de tribu
```

**Regla para priorizar iniciativas:** una iniciativa que mejora S3 (KR1) **y** S4–S5 (KR2) tiene efecto multiplicador sobre %TripID.

**Engagement post-tool (S4):** benchmark actual FGUI ~52,2%. Referencia base histórica ~5–6%. Una UI que no guía post-búsqueda desperdicia el 95% del potencial.

---

## Métricas de componentes específicos

| Componente | Métrica relevante | Referencia |
|-----------|-------------------|-----------|
| Sofia Switch (entry) | CTR = clicks / shows | ~0,5% actual — muy bajo |
| FGUI ("Buscar con SOFIA") | CTR, CVR P1→tool | +31% KR1, engagement +52% post-wording |
| Cards de vuelo | P1→P4 funnel (impresión → click → checkout → compra) | Definir por iniciativa |
| Hotel Card Design | CVR E2E | +33% direccional (AB en curso) |
| Suggestion Chips | Adoption rate | ~0,1% en v1 — rediseño necesario |
| Show More (ver más resultados) | click rate post-búsqueda | Medir por canal |

---

## Cómo narrar cambios de métricas (convención obligatoria)

Entre **tasas** (KR%, CVR%, pasos de funnel): siempre variación **relativa** con signo.

```
✅ Correcto:   "2,49% vs 2,29% (+8,7%)"
❌ Incorrecto: "subió 0,2 puntos porcentuales"
```

Los porcentajes en puntos porcentuales solo para contexto secundario.

---

## Benchmarks de referencia (para argumentar decisiones)

| Métrica | Benchmark | Fuente | Notas |
|---------|-----------|--------|-------|
| CVR websites travel | 2–4% | Industria | SOFIA Hoteles está ahí; Vuelos por encima |
| CVR con chatbot | ~12,3% | Industria | Referencia de potencial SOFIA |
| CTR search ads | 4,68% | Industria | — |
| CTR chatbots | 27,4% | Industria | vs Sofia Switch 0,5% — gap 55× |
| Opciones óptimas de vuelo | 3–5 | UX research | Base para diseño de cards |
| WPP CVR | ~23% | SOFIA real | Usuarios auto-seleccionados, alta intención |

---

## Métricas de calidad técnica que afectan UX directamente

| Métrica | Definición | Referencia |
|---------|-----------|-----------|
| Error rate tools | % ejecuciones con result_type NO en (SUCCESS, ASYNC, WARNING) | Hoteles sin filtros: ~9,5%; resto <2% |
| Search success rate | % searches exitosas | ~98% agregado (esconde segmentos problemáticos) |
| Post-search interaction | % usuarios que interactúan después de ver resultados | ~5–6% base; ~52% en FGUI |
| Match rate identity | % usuarios resolvibles para atribución de compra | ~37% Desktop, ~55% App |

---

## Atribución de GB a SOFIA (para dimensionar impacto)

**Orden de magnitud (abril 2026):** ~600–800 transacciones/día, ~$400–500K GB, ~2,5–3% del total B2C.  
Si un análisis arroja miles de transacciones diarias o millones de GB → la atribución está mal.

**Modelo de atribución:** qualified chat (interacción real post-tool o click de engagement) + identity resolution + ventana 7 días rolling + mismo purchase_type.
