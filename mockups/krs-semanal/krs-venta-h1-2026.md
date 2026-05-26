# KRs Squad Venta ? H1 2026 (Abril?Septiembre)

> **Definici?n oficial desde 23-abr-2026: v3.3** (exclusi?n cart_mode en Vuelos y Hoteles sobre v3.2c). Alineado con Nico Bogliolo y Marcos Valent?n. Las queries oficiales son `kr1-pct-searchers-v3-intentional.sql` (KR1), `kr2a-cvr-semana-v3c-intentional.sql` (KR2a), `kr2b-cvr-7d-v3c-intentional.sql` (KR2b); KR2 requiere correr primero `kr2-v3c-prep-tmp-tables.sql` para materializar temp tables.

> **Lecturas semanales del funnel:** ver [`analisis/funnels-semanales-YYYY-MM-DD.md`](analisis/). ?ltima lectura: [`2026-04-20`](analisis/funnels-semanales-2026-04-20.md) ? valida los n?meros de este doc con los CSVs de site y sofia funnel semanal.

---

## Estado actual (Semana 2026-19 — última completa) — definición v3.3 OFICIAL

> KR1 y KR2 actualizados 14-may-2026 (re-corrida con fix `YEAR_OF_WEEK`; serie extendida a W19, W20 parcial).

| KR | Producto | Valor actual W2026-19 (v3.3) | Tendencia | Nota |
|---|---|---|---|---|
| **KR1 % Searchers** | Vuelos | **2,49%** | Acelerando (W18 2,29%) | v3.3. Ref H1: W2026-15 1,90%. |
| **KR1 % Searchers** | Hoteles | **1,14%** | Estable ~1,0-1,5% | v3.3. Ref H1: W2026-15 1,04%. |
| **KR1 % Searchers** | Insurance | **2,08%** | Estable (~1,2-2,1%) | v3.3. Volumen ~13-17K buscadores Despegar/sem. |
| **KR1 % Searchers** | Actividades | **2,22%** | Creciendo (~2,2% desde W17) | v3.3. |
| **KR2a Checkout Success** | Vuelos | **3,11%** | Estable ~3,1-3,5% | Pico W16 3,56%. |
| **KR2a Checkout Success** | Hoteles | **1,19%** | Estable ~1,2-1,4% | Ref H1: W2026-15 1,39%. |
| **KR2a Checkout Success** | Actividades | **3,62%** | Estable | Gate EOF passthrough en numerador (CVR levemente inflada). |
| **KR2a Checkout Success** | Insurance | **21,98%** (W19) | Volátil | Denominador chico (~200-330 users/sem). |
| **KR2b Checkout 7d** | Vuelos | **3,38%** | Estable ~3,4% post-pico W16 | KR oficial H1. Pico W16 3,93%. |
| **KR2b Checkout 7d** | Hoteles | **1,19%** | Estable | Ref W2026-15: 1,51%. |
| **KR3 Productos integrados** | — | **3 de 6** | Estático | Vuelos, Hoteles, Insurance |

---

## Historial de cambios de definici?n

### v0 ? v1 (abril 2026): correcci?n de m?tricas fundamentales

**KR1: De ~10% a ~1%:** La query original no inclu?a `user_interacted=true`, contando sesiones `sbox-auto` donde SOFIA se abr?a autom?ticamente sin acci?n del usuario (~287K sesiones/semana extras). El 1,07% (v1) fue el n?mero correcto con interacci?n real.

**KR2: De ~30% a ~4%:** La definici?n original med?a llegada a la p?gina de checkout (`bi_web_traffic flow='CHECKOUT'`), no compras reales. La v1 cambi? a compras confirmadas (`fact_transactions`, `is_confirmed_flg=1`) via identity resolution `full_socials`. El 4% es conservador (match rate ~50%) pero mide el negocio real.

### v3 ? v3.1 (20 abril 2026): filtros de calidad en denominador de KR1

**Cambio:** Se agregaron cuatro filtros de calidad est?ndar al CTE `buscadores_despegar` en `kr1-pct-searchers-v3-intentional.sql`:

```sql
AND wt.is_bot = 0
AND wt.ispageview = 1
AND wt.flg_detalle_cp = 0
AND wt.line_of_business = 'B2C'
```

**Motivaci?n:** La v3 original no ten?a filtros de calidad en el denominador de KR1, lo que significaba que bots, eventos no-pageview, filas internas del funnel y tr?fico B2B inflaban el denominador. Al limpiar estos casos, el denominador se achica ? el KR1 % sube. Los n?meros previos eran conservadores.

**Sin filtro de `brand`:** SOFIA existe en Despegar, Decolar, Viajanet y BestDay. No se filtra por marca.

**KR2 no cambia en v3.1:** el denominador de KR2 viene de tablas de SOFIA (`chat_ia_toolsarguments`), no de `bi_web_traffic`. El numerador (compras) ya ten?a `line_of_business = 'B2C'` desde v1.

---

### v3.1 ? v3.2 (20 abril 2026): ratio puro en KR1 y numerador v?a bwt en KR2

**KR1 ? ratio puro sin join por ID:**

El SELECT final dej? de hacer `LEFT JOIN sofia_tools ON tracker_id = userid`. Ahora el numerador (`COUNT DISTINCT tracker_id`) y el denominador (`COUNT DISTINCT userid`) se calculan de forma independiente en sus respectivas tablas y se dividen directamente.

- Los CTEs `sofia_tools` y `buscadores_despegar` no cambian.
- El JOIN en el SELECT final es solo por `year_week` + `product_type`.
- Efecto: searchers de WhatsApp y usuarios de app/web sin match en `bi_web_traffic` ahora cuentan en el numerador. El ratio refleja la penetraci?n real de SOFIA sobre todos sus canales.
- Resuelve el punto abierto sobre consistencia cross-brand del join.

**KR2 ? numerador v?a `bi_web_traffic` ? `fact_transactions`:**

Se eliminaron los CTEs de identity resolution (`sofia_identities`, `sofia_users_flat`, `compras`, `matched` v?a full_socials). El nuevo camino es:

```
searchers_end_flow.tracker_id = bi_web_traffic.userid
bi_web_traffic.transaction_code = fact_transactions.transaction_code
```

El numerador pasa a `COUNT DISTINCT transaction_id`. Ya no depende de que el usuario est? logueado en SOFIA. Resuelve el problema del match rate bajo en Desktop (40,7%) y Mobile Web (14,7%).

- Denominador de KR2 sin cambios ? sigue siendo `sofia_searchers` con criterio de intenci?n por ref.
- End-of-flow gate sin cambios ? vuelos y hoteles siguen requiriendo click en bot?n de salida.

---

### v3.2 ? v3.2c (21 abril 2026): tres bridges duros de identity para KR2, sin erdos

**Motivaci?n:** Al correr KR2 v3.2 la CVR no subi? como se esperaba vs v3.1 (full_socials). Investigaci?n (12 queries de diagn?stico, `diag-06` a `diag-17`) revel? que v3.1 con erdos atrapaba ~17% m?s compras que v3.2 en Vuelos. El cuello de botella no era la cobertura de `transaction_code` en bwt (diag-09 mostr? 98%), sino el mismatch de identity entre el `tracker_id` de SOFIA y el `userid` que ten?a bwt en el THANKS event: en 93% de los casos "solo v3.1", el `transaction_code` s? estaba en bwt pero con otro `userid` (diag-08).

**Decisi?n:** Reemplazar el ?nico camino `tracker_id = bwt.userid` por **tres bridges duros combinados en OR** ? cualquiera que matchee atribuye la compra:

- **(a)** `searchers_end_flow.tracker_id = bi_web_traffic.userid` (cookie web estable, captura users no logueados ? es el camino original de v3.2).
- **(b)** `despegarid_del_searcher = despegarid_del_thanks` (bridge v?a login: si el user se logue? en checkout cambia su `userid` pero mantiene `despegarid`; vemos ambos lados en bwt).
- **(c)** `user_id` de SOFIA `= dim_customers.social_id` del customer que compr? (bridge de login en SOFIA; `social_id` es un identificador 100% duro de Despegar).

El numerador es la **UNION** de las tres rutas (dedupea por `transaction_code`).

**Evidencia cuantitativa (head-to-head v3.2c vs v3.1, W2026-15 + W2026-16):**

| Producto | v3.2c | v3.1 (erdos) | Overlap | `solo_v3.2c` (ganancias sin erdos) | `solo_v3.1` (residual erdos) |
|---|---|---|---|---|---|
| Vuelos | 3446 | 3410 | 95% | 108 compras | 72 compras |
| Hoteles | 353 | 354 | 99,7% | 0 | 1 |
| **Total** | **3799** | **3764** | **95,4%** | **108** | **73** |

Referencias: [`diag-16-union-bridges-vs-v31.sql`](queries/diag-16-union-bridges-vs-v31.sql) (Vuelos), [`diag-17-union-bridges-vs-v31-hoteles.sql`](queries/diag-17-union-bridges-vs-v31-hoteles.sql) (Hoteles).

**Tradeoff:** se "pierden" ~36 compras/semana que solo atrapaba erdos (18% de las "solo v3.1" se conectaban ?nicamente v?a `erdos.socials[]`, diag-13), pero se ganan ~54/semana netas con los bridges duros (compras que ni v3.1 ni v3.2 pescaban, porque los users no estaban en el snapshot de erdos pero s? loguearon en checkout). Saldo neto positivo + identity 100% auditable sin heur?stica probabil?stica.

**Impacto en los valores (W2026-15, Vuelos):** KR2a 2,52% (v3.2) ? 2,81% (v3.2c), +0,29pp. Hoteles W2026-15: 1,22% ? 1,39%, +0,17pp. Serie hist?rica completa re-corrida con v3c.

**KR1 no cambia en v3.2c:** esta versi?n solo toca el numerador de KR2. KR1 sigue con la definici?n v3.2 (ratio puro).

**Estructura de implementaci?n:** la query v3c exced?a el l?mite de 60 stages de Trino porque las fuentes base (`searchers_end_flow`, `thanks_bwt`, `compras_confirmadas`) se referencian 3 veces (una por bridge). Se materializan en 5 temp tables v?a [`kr2-v3c-prep-tmp-tables.sql`](queries/kr2-v3c-prep-tmp-tables.sql). Las queries oficiales v3c leen de esas temp.

**Diagn?sticos completos (para registro hist?rico):**

| Query | Pregunta | Hallazgo |
|---|---|---|
| [`diag-06`](queries/diag-06-overlap-kr2-v31-vs-v32.sql) | Overlap v3.1 vs v3.2 (Vuelos W15-W16) | v3.1 pesca 17% m?s que v3.2 |
| [`diag-07`](queries/diag-07-trackerid-en-bwt-por-device.sql) | `tracker_id` match en bwt por device | 97% overall ? no es el cuello |
| [`diag-08`](queries/diag-08-fugas-v32-vs-v31.sql) | Motivos de fuga v3.2 (clase A vs B) | 93% clase B (mismatch de identity) |
| [`diag-09`](queries/diag-09-cobertura-transaction-code-bwt.sql) | Cobertura `transaction_code` en bwt | 98% ? tampoco es el cuello |
| [`diag-10`](queries/diag-10-end-of-flow-wpp-vs-web.sql) | End-of-flow WPP vs web | WPP volumen marginal, no explica el gap |
| [`diag-11`](queries/diag-11-fugas-v32-por-device.sql) | Fugas por device | App y Desktop ambos contribuyen |
| [`diag-12`](queries/diag-12-bridge-userid-en-bwt.sql) | Bridge `tracker_id ? userid` v?a `despegarid` | 55% A_BRIDGE_DESPEGARID, 35% C_THANKS_ANONIMO |
| [`diag-13`](queries/diag-13-desglose-erdos-clase-c.sql) | Desglose fuentes identity en "solo v3.1" | 68% TODOS_TRES, 18% SOLO_ERDOS (upper bound ruido) |
| [`diag-14`](queries/diag-14-v32b-con-despegarid.sql) | v3.2b = userid OR despegarid | +10% cobertura vs v3.2 |
| [`diag-15`](queries/diag-15-bridge-dim-customers-sin-erdos.sql) | v1.5_directo = `user_id = social_id` | +12% cobertura vs v3.2, sin erdos |
| [`diag-16`](queries/diag-16-union-bridges-vs-v31.sql) | v3.2c = diag-14 ? diag-15 vs v3.1 (Vuelos) | Overlap 95%, v3.2c +36 compras netas |
| [`diag-17`](queries/diag-17-union-bridges-vs-v31-hoteles.sql) | Mismo an?lisis en Hoteles | Overlap 99,7% |

---

### v1 ? v3 (20 abril 2026): criterio de intenci?n diferenciado por ref ? ADOPTADO COMO OFICIAL

**Motivaci?n:** `user_interacted=true` como filtro global era correcto para `sbox-auto` (SOFIA se abre sola), pero demasiado conservador para refs donde el usuario *eligi? activamente* entrar a SOFIA (switch, modeai, FGUI, paid). En esos casos la apertura ya es intencional y exigir un mensaje adicional excluye usuarios que vieron y usaron los resultados sin escribir m?s.

**Criterio v3:**
- `sbox-FLIGHTS` / `sbox-HOTELS`: requiere `user_interacted=true` (igual que v1 ? SOFIA se abre sola)
- Todos los dem?s refs (switch, modeai, FGUI, sem-*, organic/noref, sin registro): basta con ejecutar la tool de b?squeda

**Impacto en KR1 (vuelos W2026-15):** 32.726 ? 53.717 searchers SOFIA (+64%), pct: 1,07% ? 1,75%
**Impacto en KR2a (vuelos W2026-15):** CVR 4,09% ? 2,52% (mismo numerador, denominador m?s amplio)

**Por qu? v3 es la correcta:** Ambas versiones son internamente consistentes; v3 refleja mejor la realidad del producto porque no penaliza a usuarios que entraron intencionalmente a SOFIA. Los targets de H1 se fijan sobre v3.

---

## Contexto estrat?gico

El Squad Venta es responsable de impulsar a SOFIA como canal de venta relevante dentro de Despegar. Los KRs miden tres dimensiones complementarias: penetraci?n de SOFIA como buscador dentro del tr?fico total de Despegar, Checkout Success de usuarios que interact?an con productos en SOFIA hacia checkout en Despegar, y amplitud de productos con b?squeda integrada en SOFIA.

### Tribu vs Squad Venta (nomenclatura)

En conversaci?n interna, **?tribu?** suele referirse al conjunto **Squad Venta + E2E + Carrito (XSell)** ? los tres squads de producto SOFIA trabajando en conjunto. **Los KR1, KR2 y KR3 de este documento son KRs del Squad Venta**, con definiciones y queries propias (carpeta `teams/venta/okrs/`). Objetivos de SOFIA m?s amplios (p. ej. %TripID, % GB atribuido) viven en [sofia-objectives-h1-2026.md](../../../shared/knowledge-base/general/sofia-objectives-h1-2026.md) y se cruzan con el an?lisis de tr?fico en el paso S7 del [framework de impacto](../estrategia/framework-impacto-iniciativas.md), donde Nico aporta queries dedicadas.

### L?gica de identidad

**Para KR1 (% Searchers) ? v3.2**: ratio puro. Numerador = `COUNT DISTINCT tracker_id` de SOFIA (todos los canales: web, app, WhatsApp). Denominador = `COUNT DISTINCT userid` de `bi_web_traffic`. No hay join por ID entre las dos tablas ? se dividen directamente.

**Para KR2 (Checkout Success) ? v3.2c**: el link SOFIA ? compra es la **UNION de 3 bridges duros de identity** (cualquiera que matchee atribuye la compra):

- **(a) Cookie web:** `searchers_end_flow.tracker_id = bi_web_traffic.userid` (camino original v3.2; captura users no logueados).
- **(b) Despegarid bridge:** `searchers.despegarid = thanks.despegarid` en `bi_web_traffic` misma ventana (captura users que cambian de `userid` al loguearse en checkout pero mantienen `despegarid`).
- **(c) Login SOFIA ? Customer:** `user_id` de SOFIA `= dim_customers.social_id` del customer que compr? (captura users logueados en SOFIA).

Luego `bi_web_traffic.transaction_code = fact_transactions.transaction_code` (o `fact_transactions.customer_id` para el camino c). El numerador es `COUNT DISTINCT transaction_code` sobre la UNION de los 3 caminos. Ya no usa `full_socials` (erdos + dim_customers) ? los 3 bridges son 100% determin?sticos.

```sql
-- KR1 v3.2: ratio puro, sin join por ID
pct_searchers = COUNT DISTINCT sofia_tools.tracker_id
              / COUNT DISTINCT buscadores_despegar.userid

-- KR2 v3.2c: UNION de 3 bridges duros
-- (a) tracker_id = bwt.userid
-- (b) searcher.despegarid = thanks.despegarid
-- (c) user_id = dim_customers.social_id
numerador = COUNT DISTINCT transaction_code (dedupeado sobre los 3)
```

> Referencia hist?rica: el match rate de `full_socials` (App 57,6% / Desktop 40,7% / Mobile Web 14,7%) queda documentado en `kr2-match-rate-full-socials.sql` y en `mapeo-krs-venta.md`. v3.2c reemplaza ese camino probabil?stico por bridges 100% auditables con 95% de overlap (ver diag-16 y diag-17).

### Productos medidos en KRs (abril 2026)

| Producto | Tool de b?squeda | Tipo de integraci?n | Incluido en KRs |
|---|---|---|---|
| **Vuelos** | `flight-search` | B?squeda real integrada | Si |
| **Hoteles** | `search_hotels_on_destination` | B?squeda real + detalle integrada | Si |
| **Insurance** | `search_insurances` | B?squeda real integrada | Si |
| **Actividades** | `search_activities_on_destination` | Deeplink (card con "Ver opciones") | Si |
| Autos | `search_cars_on_destination` | Deeplink (card con "Ver opciones") | No |
| Transfers | `search_transfers` | Deeplink (card con "Ver opciones") | No |

> Actividades se incluye en los KRs aunque sea deeplink est?tico, porque la tool ejecuta una b?squeda que genera resultados para el usuario. Autos y transfers no se incluyen por ahora.

---

## C?mo se calcula cada KR ? metodolog?a detallada

### KR1 ? % Searchers

**Pregunta:** De cada 100 personas que buscan en Despegar, ?cu?ntas tambi?n buscaron en SOFIA?

**F?rmula:**
```
% Searchers = (Usuarios SOFIA con intenci?n por ref que buscaron) / (Usuarios Despegar que buscaron) ? 100
```

**Numerador ? Buscadores SOFIA (criterio v3, intenci?n por ref):**

Se cuentan usuarios ?nicos de SOFIA que cumplan **todas** estas condiciones en la misma semana ISO:
1. Ejecutaron al menos una tool de b?squeda (`flight-search`, `search_hotels_on_destination`, `search_insurances`, `search_activities_on_destination`)
2. No son bots internos (`assistant_id NOT IN ('agents-helper', 'chappie')`)
3. Tienen `tracker_id` no nulo
4. **Criterio de intenci?n por ref:**
   - Si el ref del chat es `sbox-FLIGHTS` o `sbox-HOTELS` (SOFIA se abri? autom?ticamente): requiere `user_interacted=true`
   - Si el ref es cualquier otro (`sbox-switch-*`, `modeai`, `FGUI`, `sem-*`, org?nico, sin registro): basta con la ejecuci?n de la tool

La unidad de conteo es `tracker_id`. **No requiere** que el `tracker_id` matchee en `bi_web_traffic` ? incluye usuarios de todos los canales (WPP, iOS, Android, org?nicos).

**Denominador ? Buscadores Despegar:**

Usuarios ?nicos que hicieron al menos una b?squeda en Despegar para el mismo producto (`bi_web_traffic`, `flow='SEARCH'`, `product` = producto correspondiente). La unidad es `userid` de bi_web_traffic.

**Join de identidad:** `tracker_id` (SOFIA) = `userid` (bi_web_traffic). Solo aplica para overlap analysis; el numerador y denominador son independientes.

**Por qu? el criterio por ref es el correcto:**

El filtro `user_interacted=true` global (v1) exclu?a usuarios que entraron activamente a SOFIA (v?a switch, modeai, FGUI) y vieron resultados sin escribir un mensaje adicional. Esos usuarios s? tienen intenci?n. El criterio v3 los incluye correctamente, excluyendo solo el ruido real: `sbox-auto`, donde SOFIA se abre sin que el usuario lo haya pedido.

---

### KR2a ? Checkout Success (semana cerrada)

**Pregunta:** De los usuarios que buscaron en SOFIA esta semana, ?cu?ntos terminaron comprando en Despegar en esa misma semana?

**F?rmula:**
```
Checkout Success % = (Usuarios que buscaron en SOFIA Y compraron en D! en la misma semana) / (Usuarios que buscaron en SOFIA) ? 100
```

**Denominador ? Buscadores SOFIA (sin gate EOF):**

Todos los searchers SOFIA con criterio de intenci?n v3 por ref ? id?ntico al numerador de KR1. Mismos filtros. **El gate de end-of-flow no aplica al denominador.** Un searcher que no llega al EOF sigue contando en el denominador pero no puede ser atribuido a ninguna compra.

Fuente: `data.tmp.tomi_v3c_searchers` (materializada por `kr2-v3c-prep-tmp-tables.sql`).

**Numerador ? Compradores confirmados (v3.2c ? 3 bridges duros de identity):**

**Paso 0 ? gate de end-of-flow** (condici?n de atribuci?n): solo los searchers que llegaron al final del funnel son candidatos a matchear con una compra. Fuente: `data.tmp.tomi_v3c_sef`.

| Producto | Gate de end-of-flow |
|---|---|
| Vuelos | `click_buy_flights` o `click_action_button` con `actionId='flight_checkout'` |
| Hoteles post-deploy (~2026-03+) | `accommodation_room_pack_button` o `click_action_button` con `actionId='checkout_accommodation'` |
| Hoteles pre-deploy (hasta ~2026-02) | `click_explore_hotel_stay` |
| Insurance | Gate passthrough ? todo searcher es candidato *(bot?n EOF no mapeado)* |
| Actividades | Gate passthrough ? todo searcher es candidato *(bot?n EOF no mapeado)* |

**Paso 1 ? UNION de 3 bridges duros de identity** (cualquiera que matchee atribuye la compra):

- **Bridge (a)** `tracker_id = bi_web_traffic.userid` ? `transaction_code` en `fact_transactions`
- **Bridge (b)** `despegarid` del searcher = `despegarid` del THANKS ? `transaction_code`
- **Bridge (c)** `sofia.user_id = dim_customers.social_id` ? `customer_id` en `fact_transactions`

**Paso 2 ? filtros de compra:** `is_confirmed_flg=1`, `line_of_business='B2C'`, misma semana ISO de la b?squeda.

Ver detalles en [L?gica de identidad](#l?gica-de-identidad) y en [`mapeo-krs-venta.md`](mapeo-krs-venta.md).

**Ventana temporal:** Misma semana calendario ISO. Penaliza b?squedas del s?bado/domingo (el usuario tiene menos d?as para comprar esa semana).

---

### KR2b ? Checkout Success (7 d?as)

**Pregunta:** De los usuarios que buscaron en SOFIA esta semana, ?cu?ntos compraron en los 7 d?as siguientes?

Id?ntico a KR2a en todo excepto la ventana temporal:

```sql
-- KR2a: misma semana calendario
WHERE DATE_TRUNC('week', fecha_compra) = DATE_TRUNC('week', fecha_busqueda)

-- KR2b: 7 d?as rolling
WHERE fecha_compra BETWEEN fecha_busqueda AND fecha_busqueda + INTERVAL '7' DAY
```

La ventana de 7 d?as es m?s justa para usuarios que necesitan tiempo para decidir (ej: busca el martes, compra el siguiente jueves). Es el est?ndar de la industria para ventanas de atribuci?n. Por eso KR2b tiende a ser 0,2?0,5pp mayor que KR2a.

---

### Nota sobre atribuci?n del Checkout Success

KR2 v3.2c mide **transacciones confirmadas** atribuidas al searcher de SOFIA v?a la UNION de 3 bridges duros de identity (ver L?gica de identidad). A diferencia de v3.1 (`full_socials`) no hay un "match rate" probabil?stico ? cada bridge es determin?stico. La cobertura efectiva se valida head-to-head contra v3.1:

| Producto | v3.2c compras (W15-W16) | v3.1 con erdos (W15-W16) | Overlap | Ganancia neta v3.2c |
|---|---|---|---|---|
| Vuelos | 3.446 | 3.410 | 95% | +36 |
| Hoteles | 353 | 354 | 99,7% | ?1 |

**Interpretaci?n:** v3.2c atrapa casi todo lo que atrapaba v3.1 (95?99,7% overlap) pero con bridges auditables, y gana compras que ninguna de las versiones anteriores pescaba (users que loguean en checkout). El valor medido es cercano al n?mero real ? ya no es un piso conservador como en v1/v3.1.

**Por qu? la evoluci?n sigue siendo lo que importa:** la query mide con el mismo m?todo semana a semana, as? que las tendencias son 100% comparables. Pero ahora el valor absoluto tambi?n es fiable.

#### Contexto hist?rico ? validaci?n de erdos (v3.1) y su reemplazo (v3.2c)

En abril 2026 validamos que `full_socials` (erdos + usercorrelations) aportaba ~25% m?s compras que un `user_id`/`tracker_id` directo. Eso motiv? mantener erdos en v3.1. Resultado W2026-15, Vuelos (v3.1):

| M?todo | KR2a (semana) | KR2b (7d) |
|---|---|---|
| `full_socials` (erdos + usercorrelations) | 4,09% (1.397) | 4,61% (1.576) |
| userid directo (user_id + tracker_id) | 3,07% (1.050) | 3,47% (1.185) |
| **Aporte de erdos** | **+347 compras (+25%)** | **+391 compras (+25%)** |

**Actualizaci?n 21-abr-2026 (v3.2c):** al pasar a v3.2c con los 3 bridges duros (`tracker_id=userid` + `despegarid bridge` + `user_id=social_id`), recuperamos ~95% de lo que aportaba erdos **sin ruido probabil?stico**. Los diagn?sticos mostraron que el 82% de las compras "solo erdos" tambi?n aparecen por al menos uno de los otros dos bridges (diag-13: 68% TODOS_TRES + 14% USER_ID_Y_USERCORR + USERCORR_Y_ERDOS). El 18% SOLO_ERDOS restante representa el upper bound de "cobertura ?nica de erdos" ? y al agregar el bridge de `despegarid` lo cubrimos casi todo. El resultado neto (diag-16 en Vuelos, diag-17 en Hoteles) es que **v3.2c supera a v3.1 en volumen total de compras atribuidas** mientras elimina la dependencia de un algoritmo probabil?stico. Por eso v3.2c reemplaza a v3.1 como definici?n oficial.

### Botones de fin de flujo por producto

| Producto | ?ltimo bot?n / acci?n | Fuente |
|---|---|---|
| Vuelos | `click_buy_flights` o `click_action_button` con `actionId='flight_checkout'` | `sot.chat_ia_interaction` |
| Hoteles | **Post-deploy (~2026-03+):** `accommodation_room_pack_button` o `click_action_button` con `actionId='checkout_accommodation'` ? **Pre-deploy (hasta ~2026-02):** `click_explore_hotel_stay` | `sot.chat_ia_interaction` |
| Insurance | `click_action_button` con `actionId='select_insurance_action'` ? va al checkout. Tambi?n existe `view_assistance_conditions` (abre PDF, no checkout). *(Confirmado por IT 23-abr-2026)* Pendiente adoptar como gate oficial en KR2. | `sot.chat_ia_interaction` |
| Actividades | `click_explore_activity` ? redirige al detalle de la actividad, no al checkout. *(Confirmado por IT 23-abr-2026. No hay evento de checkout real ? se requiere nuevo tracking para gate oficial.)* Pendiente adoptar como gate en KR2. | `sot.chat_ia_interaction` |
| Autos | `card_link` ? evento gen?rico de click en cards de tipo link. No es espec?fico de Autos (aplica a todos los productos con card de deeplink). *(Confirmado por IT 23-abr-2026. Solo tracking gen?rico disponible ? no hay gate real por producto.)* | `sot.chat_ia_interaction` |
| Transfers | `card_link` ? igual que Autos: tracking gen?rico sin especificidad por producto. *(Confirmado por IT 23-abr-2026. Se requiere tracking espec?fico para definir gate real.)* | `sot.chat_ia_interaction` |

> **Exploratoria EOF completada (22-abr-2026):** datos obtenidos de [`exploratorias-eof-insurance-activities-v2.sql`](queries/exploratorias-eof-insurance-activities-v2.sql). Ver `query-queue.md` para hallazgos completos.

> **Confirmaci?n IT (Cande, 23-abr-2026):** eventos confirmados para todos los productos. Insurance: `select_insurance_action` va al checkout; `view_assistance_conditions` abre PDF (no checkout). Actividades: `click_explore_activity` redirige a detalle (no checkout ? no hay gate de checkout real). Autos y Transfers: solo `card_link` gen?rico disponible, sin tracking espec?fico por producto. Ver queries [`exploratorias-eof-insurance-v3.sql`](queries/exploratorias-eof-insurance-v3.sql) y [`exploratorias-eof-autos-transfers.sql`](queries/exploratorias-eof-autos-transfers.sql) para validaci?n de vol?menes.

> **Hoteles ? cambio de metodolog?a (17-abr-2026):** Se reemplaz? `book_hotel_availability` (herramienta mid-funnel, solo 208 usuarios = 2.2% de searchers) por `checkout_accommodation` via `sot.chat_ia_interaction` (equivalente al `flight_checkout` de vuelos, 929-1257 usuarios = ~9.6% de searchers). El evento de click es `accommodation_room_pack_button` o `click_action_button` con `actionId='checkout_accommodation'`.

---

## KR1 ? % Searchers

> *?Qu? porcentaje de los buscadores de cada producto en Despegar usa SOFIA para buscar?*

### Definici?n

| | |
|---|---|
| **Numerador** | Usuarios que ejecutaron al menos una tool de b?squeda en SOFIA (vuelos, hoteles, insurance, actividades) Y enviaron al menos un mensaje real (`user_interacted=true`). Incluye TODOS los usuarios de SOFIA (no requiere match con bi_web_traffic ? captura WPP, org?nicos directos, etc.) |
| **Denominador** | Usuarios que buscaron en Despegar (`bi_web_traffic`, `flow = 'SEARCH'`) para el mismo producto |
| **Count distinct** | usuario ? product_type ? semana |
| **Exclusiones** | Paquetes (`COMBINED PRODUCT`), autos y transfers excluidos |
| **Ventana** | Semana calendario ISO (lunes a domingo) |
| **Granularidad** | Semanal, por producto |
| **Desde** | Noviembre 2025 |

### Por qu? importa

Mide la participaci?n de SOFIA dentro del tr?fico de b?squeda total de Despegar. No importa si el usuario compra o no: este KR captura si SOFIA est? captando demanda de b?squeda. Es la m?trica m?s directa de penetraci?n del canal.

### Target H1 2026

| Baseline v3.2 (semana 2026-15) | Target Septiembre 2026 |
|---|---|
| **Vuelos: 1,90%** ? 55.543 de 2.927.801 buscadores | `TBD` |
| **Hoteles: 1,04%** ? 12.253 de 1.179.193 buscadores | `TBD` |
| **Insurance: 1,16%** ? 192 de 16.581 buscadores | `TBD` |
| **Actividades: 1,24%** ? 775 de 62.415 buscadores | `TBD` |

> **Nota de migraci?n v1?v3 (20-abr-2026):** El baseline v1 era Vuelos 1,07% / Hoteles 0,70%. El incremento en v3 refleja la incorporaci?n de refs activos (switch, modeai, FGUI) que en v1 se descartaban por falta de `user_interacted=true`. Los targets se fijar?n sobre v3.2.
>
> **Re-corrida hist?rica completa (22-abr-2026):** serie nov-2025 ? W2026-17 poblada para los 4 productos. Valores W2026-15 ligeramente mayores que baselines previos (Vuelos 1,75%?1,90%; Hoteles 0,90%?1,04%) por uso del filtro de calidad completo en el denominador.

### Query de medici?n

Archivo: [`queries/kr1-pct-searchers-v3-intentional.sql`](queries/kr1-pct-searchers-v3-intentional.sql)

La query calcula, por semana ISO y product_type, cu?ntos usuarios de SOFIA ejecutaron una tool de b?squeda con criterio de intenci?n por ref como porcentaje de los buscadores totales de Despegar. El criterio por ref distingue `sbox-auto` (requiere `user_interacted=true`) del resto de refs activos (basta la tool de b?squeda). El denominador viene de bi_web_traffic (`flow = 'SEARCH'`).

### Resultados (nov 2025 ? abr 2026) ? definici?n v3.3 OFICIAL

> Serie hist?rica completa re-corrida el 23-abr-2026 con `kr1-pct-searchers-v3-intentional.sql` v3.3 (exclusi?n cart_mode en Vuelos y Hoteles). 4 productos ? 27 semanas.

| Semana | Vuelos % | Hoteles % | Insurance % | Actividades % |
|---|---|---|---|---|
| 2026-17 * | 2,16 | 1,26 | 1,79 | 2,47 |
| 2026-16 | 1,83 | 1,14 | 2,05 | 1,63 |
| 2026-15 | 1,90 | 1,04 | 1,16 | 1,24 |
| 2026-14 | 1,94 | 1,12 | 1,21 | 1,07 |
| 2026-13 | 1,80 | 1,46 | 1,20 | 1,62 |
| 2026-12 | 2,07 | 1,59 | 1,25 | 1,64 |
| 2026-11 | 2,12 | 1,34 | 1,29 | 1,53 |
| 2026-10 | 2,08 | 1,09 | 1,30 | 1,31 |
| 2026-09 | 1,95 | 0,96 | 1,17 | 1,16 |
| 2026-08 | 1,90 | 1,00 | 1,08 | 1,06 |
| 2026-07 | 1,77 | 0,98 | 1,09 | 0,99 |
| 2026-06 | 1,68 | 0,85 | 1,30 | 0,96 |
| 2026-05 | 1,39 | 0,64 | 1,30 | 0,84 |
| 2026-04 | 1,43 | 0,66 | 1,40 | 0,98 |
| 2026-03 | 1,40 | 0,71 | 1,26 | 1,10 |
| 2026-02 | 1,46 | 0,75 | 1,64 | 0,88 |
| 2026-01 ? | 1,58 | 0,52 | 1,39 | 0,76 |
| 2025-52 | 1,50 | 0,37 | 1,42 | 0,82 |
| 2025-51 | 1,33 | 0,38 | 1,58 | 0,89 |
| 2025-50 | 0,95 | 0,45 | 1,65 | 0,86 |
| 2025-49 | 0,64 | 0,57 | 1,78 | 1,04 |
| 2025-48 | 0,80 | 0,73 | 1,56 | 1,15 |
| 2025-47 | 0,60 | 0,52 | 1,37 | 0,97 |
| 2025-46 | 0,58 | 0,53 | 1,56 | 1,18 |
| 2025-45 | 0,49 | 0,52 | 1,48 | 1,15 |
| 2025-44 ? | 0,29 | 0,35 | 1,39 | 0,85 |

\* W2026-17 incompleta. ? W2025-44 volumen reducido. **W2026-01** con fix `YEAR_OF_WEEK` (incluye d?as 29-31 dic 2025).

**Tendencia vuelos (v3.3):** arranca ~0,5-0,8% en nov-2025, sube a ~1,5% en dic-2025/ene-2026, acelera a ~1,8-2,2% desde W2026-07. Cart_mode excluido desde W2026-01; impacto m?nimo en la serie.

**Tendencia hoteles (v3.3):** arranca ~0,4-0,6% en nov-2025, escala a ~1,0-1,5% desde W2026-07. Estabilizado en ~1,1-1,3% en W14-16.

**Tendencia insurance (v3.3):** muy estable entre 1,1% y 2,1% todo el per?odo. Penetraci?n alta y consistente.

**Tendencia actividades (v3.3):** arranca ~0,8-1,2% en 2025, cae a ~0,7-1,0% en ene-feb-2026, crece a ~1,5-1,6% desde W2026-11.

---

## KR2a ? Checkout Success (%) ? semana cerrada calendario

> *?Qu? porcentaje de los usuarios que buscaron en SOFIA tienen una compra confirmada en la misma semana?*

### Definici?n

|                         |                                                                                                                                                                                                                   |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Numerador**           | Transacciones confirmadas en `fact_transactions` (`is_confirmed_flg=1`, `line_of_business='B2C'`) atribuidas al searcher de SOFIA v?a UNION de 3 bridges duros (tracker_id=userid / despegarid / user_id=social_id), dentro de la misma semana calendario |
| **Denominador**         | Searchers de SOFIA con intenci?n por ref v3 (ejecutaron tool de b?squeda; sbox-auto requiere `user_interacted=true`)                                                                                               |
| **Count distinct**      | `tracker_id` ? product_type ? semana (denominador) ? `transaction_code` (numerador)                                                                                                                                |
| **Identity resolution** | v3.2c ? 3 bridges duros en OR (ver L?gica de identidad). Reemplaza `full_socials` (erdos + dim_customers) que se usaba en v3.1.                                                                                    |
| **Ventana**             | Misma semana calendario ISO (lunes a domingo)                                                                                                                                                                     |
| **Granularidad**        | Semanal, por producto                                                                                                                                                                                             |
| **Desde**               | Noviembre 2025                                                                                                                                                                                                    |

### Por qu? importa

Mide la efectividad del funnel completo de SOFIA: desde la b?squeda hasta la compra confirmada. A diferencia de la definici?n pre-v1 (que med?a llegada a checkout), esta versi?n mide compras reales, que es el indicador de negocio real de SOFIA.

> **Nota de atribuci?n (v3.2c):** Los 3 bridges duros recuperan ~95% de lo que atrapaba `full_socials` (erdos) sin ruido probabil?stico. Evidencia: diag-16 (Vuelos overlap 95%) y diag-17 (Hoteles overlap 99,7%). La versi?n "semana cerrada" penaliza b?squedas tard?as (usuario que busca el s?bado tiene solo 1 d?a de ventana).

### Target H1 2026

| Baseline v3.2c (semana 2026-15) | Target Septiembre 2026 |
|---|---|
| **Vuelos: 2,81%** ? 1.563 compras de 55.543 buscadores | `TBD` |
| **Hoteles: 1,39%** ? 170 compras de 12.253 buscadores | `TBD` |
| **Insurance: 20,31%** ? 39 compras de 192 buscadores (W15) | `TBD` |
| **Actividades: 2,45%** ? 19 compras de 775 buscadores (W15) | `TBD` |

> **Nota de migraci?n v3.2 ? v3.2c (21-abr-2026):** Los baselines v3.2 eran Vuelos 2,52% / Hoteles 1,22%. Los 3 bridges duros recuperan compras que el ?nico camino `tracker_id=userid` perd?a por cambios de identity en checkout (users que se loguean). Ver "Historial de cambios" para detalles.
> **Nota Insurance:** El denominador son ~200 searchers (volumen real del producto). Como Insurance no tiene gate EOF mapeado, todos los searchers son candidatos a atribuci?n en el numerador (passthrough) ? con gate real la CVR se va a ajustar a la baja.
> **Nota Hoteles:** End-of-flow definido por `checkout_accommodation` (cambio del 17-abr-2026 desde `book_hotel_availability`).

### Query de medici?n

Archivo: [`queries/kr2a-cvr-semana-v3c-intentional.sql`](queries/kr2a-cvr-semana-v3c-intentional.sql). Requiere correr primero [`queries/kr2-v3c-prep-tmp-tables.sql`](queries/kr2-v3c-prep-tmp-tables.sql) para materializar las 5 temp tables (searchers, sef, thanks, compras, despegarid-por-tracker).

El denominador usa el criterio de intenci?n por ref (v3). El numerador es la UNION de 3 bridges duros de identity sobre `fact_transactions` (v3.2c). Reemplaza la ruta ?nica `tracker_id=userid` de v3.2 y el `full_socials` probabil?stico de v3.1.

### Resultados (nov 2025 – may 2026) — definición v3.3 OFICIAL

> Serie re-corrida 14-may-2026 con `kr2a-cvr-semana-v3c-intentional.sql` (temp tables v3.3 con exclusión cart_mode). Extendida a W2026-19.

| Semana | Vuelos % | Hoteles % | Insurance % | Actividades % |
|---|---|---|---|---|
| 2026-20 * | 1,96 | 0,90 | 21,89 | 2,75 |
| 2026-19 | 3,11 | 1,19 | 21,98 | 3,62 |
| 2026-18 | 3,12 | 1,27 | 13,43 | 3,98 |
| 2026-17 | 3,49 | 1,28 | 16,08 | 3,75 |
| 2026-16 | 3,56 | 1,37 | 14,11 | 4,55 |
| 2026-15 | 2,82 | 1,39 | 20,31 | 2,45 |
| 2026-14 | 2,77 | 1,20 | 32,35 | 5,11 |
| 2026-13 | 1,71 | 0,49 | 17,37 | 3,52 |
| 2026-12 | 1,49 | 0,40 | 26,27 | 3,08 |
| 2026-11 | 1,60 | 0,61 | 28,22 | 3,89 |
| 2026-10 | 2,19 | 0,54 | 20,08 | 4,41 |
| 2026-09 | 2,62 | 0,68 | 23,74 | 4,39 |
| 2026-08 | 2,14 | 0,57 | 17,91 | 3,66 |
| 2026-07 | 2,86 | 0,69 | 18,63 | 3,17 |
| 2026-06 | 2,96 | 0,52 | 28,75 | 3,06 |
| 2026-05 | 2,65 | 0,46 | 18,52 | 4,48 |
| 2026-04 | 2,68 | 0,54 | 25,29 | 3,77 |
| 2026-03 | 1,89 | 0,20 | 24,62 | 4,04 |
| 2026-02 | 1,62 | 0,57 | 21,18 | 4,20 |
| 2026-01 | 1,44 | 0,94 | 26,07 | 4,78 |
| 2025-52 | 1,69 | 1,03 | 22,58 | 5,69 |
| 2025-51 | 1,81 | 0,50 | 22,41 | 5,60 |
| 2025-50 | 1,90 | 1,08 | 15,87 | 5,85 |
| 2025-49 | 1,75 | 0,87 | 22,51 | 4,63 |
| 2025-48 | 1,83 | 0,73 | 13,52 | 5,40 |
| 2025-47 | 1,76 | 0,86 | 19,50 | 4,27 |
| 2025-46 | 1,84 | 0,81 | 26,75 | 4,92 |
| 2025-45 | 1,77 | 0,68 | 13,83 | 7,46 |
| 2025-44 | 1,17 | 0,55 | 18,75 | 8,00 |

\* W2026-20 incompleta.

**Tendencia vuelos (v3.3):** piso estable ~1,5-2% desde nov 2025 hasta feb 2026; aceleración hasta pico W16 KR2b 3,93%; W17–W19 estabilizado ~3,1–3,5% (KR2a/KR2b).

**Tendencia hoteles (v3.3):** ~0,5-1,0% la mayor parte del período, con salto a 1,2-1,4% en W14-19 (mejora reciente).

**Insurance y Actividades:** denominadores chicos ? alta varianza semana a semana. Insurance promedio ~20%; Actividades promedio ~4%.

---

## KR2b ? Checkout Success (%) ? 7 d?as posteriores

> *?Qu? porcentaje de los usuarios que buscaron en SOFIA tienen una compra confirmada dentro de los 7 d?as siguientes?*

### Definici?n

| | |
|---|---|
| **Numerador** | Transacciones confirmadas en `fact_transactions` (`is_confirmed_flg=1`, `line_of_business='B2C'`) atribuidas al searcher de SOFIA v?a UNION de 3 bridges duros (v3.2c), dentro de los 7 d?as posteriores a la b?squeda |
| **Denominador** | Searchers de SOFIA con intenci?n por ref v3 (mismo que KR2a) |
| **Count distinct** | `tracker_id` ? product_type ? semana de b?squeda (denominador) ? `transaction_code` (numerador) |
| **Identity resolution** | v3.2c ? 3 bridges duros en OR (ver L?gica de identidad) |
| **Ventana** | 7 d?as rolling desde la fecha de la b?squeda (`[search_date, search_date + 7d)`) |
| **Granularidad** | Semanal (semana de la b?squeda), por producto |
| **Desde** | Noviembre 2025 |

### Por qu? importa

Complementa al KR2a con una ventana m?s justa por usuario. La ventana de 7 d?as captura comportamientos donde el usuario necesita tiempo para decidir. Es comparable al est?ndar de la industria para ventanas de atribuci?n.

> **M?trica principal de CVR**: con Nico acordamos (21-abr-2026) que **KR2b (7d rolling) pasa a ser la m?trica main** de Checkout Success, con KR2a (semana calendario) como side metric. La ventana de 7 d?as es m?s justa con el comportamiento real del usuario y evita la penalizaci?n a b?squedas tard?as.

### Target H1 2026

| Baseline v3.2c (semana 2026-15) | Target Septiembre 2026 |
|---|---|
| **Vuelos: 3,22%** ? 1.786 compras de 55.543 buscadores | `TBD` |
| **Hoteles: 1,51%** ? 185 compras de 12.253 buscadores | `TBD` |
| **Insurance: 21,35%** ? 41 compras de 192 buscadores (W15) | `TBD` |
| **Actividades: 2,06%** ? 16 compras de 775 buscadores (W15) | `TBD` |

> **Nota de migraci?n v3.2 ? v3.2c (21-abr-2026):** El numerador pasa a la UNION de 3 bridges duros (mismo criterio que KR2a v3.2c). KR2b tiende a ser 0,2?0,5pp mayor que KR2a por la ventana m?s amplia.

### Query de medici?n

Archivo: [`queries/kr2b-cvr-7d-v3c-intentional.sql`](queries/kr2b-cvr-7d-v3c-intentional.sql). Requiere correr primero [`queries/kr2-v3c-prep-tmp-tables.sql`](queries/kr2-v3c-prep-tmp-tables.sql) (mismas temp tables que KR2a).

El denominador usa el criterio de intenci?n por ref (v3). El numerador es la UNION de los 3 bridges duros sobre una ventana rolling de 7 d?as desde el search_date.

### Resultados (nov 2025 ? abr 2026) ? definici�n v3.3 OFICIAL

> Serie hist�rica completa re-corrida el 23-abr-2026 con `kr2b-cvr-7d-v3c-intentional.sql` (temp tables v3.3 con exclusi�n cart_mode).

| Semana | Vuelos % | Hoteles % | Insurance % | Actividades % |
|---|---|---|---|---|
| 2026-20 * | 1,93 | 0,84 | 20,40 | 2,62 |
| 2026-19 | 3,38 | 1,19 | 23,08 | 3,69 |
| 2026-18 | 3,44 | 1,37 | 14,55 | 4,05 |
| 2026-17 | 3,83 | 1,33 | 16,08 | 4,42 |
| 2026-16 | 3,90 | 1,47 | 14,41 | 4,55 |
| 2026-15 | 3,22 | 1,51 | 21,35 | 2,06 |
| 2026-14 | 3,04 | 1,33 | 31,86 | 5,26 |
| 2026-13 | 1,88 | 0,57 | 17,84 | 3,52 |
| 2026-12 | 1,64 | 0,43 | 26,73 | 3,36 |
| 2026-11 | 1,78 | 0,65 | 29,46 | 4,17 |
| 2026-10 | 2,38 | 0,62 | 21,29 | 5,29 |
| 2026-09 | 2,94 | 0,66 | 24,66 | 4,52 |
| 2026-08 | 2,39 | 0,61 | 18,41 | 4,19 |
| 2026-07 | 3,14 | 0,72 | 19,61 | 3,31 |
| 2026-06 | 3,36 | 0,57 | 31,25 | 3,61 |
| 2026-05 | 2,88 | 0,49 | 19,75 | 3,86 |
| 2026-04 | 2,95 | 0,56 | 26,82 | 3,38 |
| 2026-03 | 2,13 | 0,18 | 26,54 | 4,26 |
| 2026-02 | 1,81 | 0,56 | 21,18 | 4,33 |
| 2026-01 | 1,69 | 0,97 | 26,50 | 5,46 |
| 2025-52 | 1,98 | 1,15 | 21,66 | 5,50 |
| 2025-51 | 2,02 | 0,57 | 25,31 | 4,48 |
| 2025-50 | 2,17 | 1,10 | 17,06 | 5,66 |
| 2025-49 | 1,92 | 0,96 | 22,51 | 4,63 |
| 2025-48 | 2,03 | 0,84 | 14,15 | 5,69 |
| 2025-47 | 1,94 | 0,92 | 21,00 | 4,12 |
| 2025-46 | 2,03 | 0,87 | 25,51 | 5,88 |
| 2025-45 | 1,94 | 0,79 | 14,23 | 7,94 |
| 2025-44 | 1,93 | 0,70 | 27,08 | 10,00 |

\* W2026-20 incompleta.

**Tendencia vuelos (v3.3, 7d rolling):** ~1,7-2,0% en W44-W52-2025; aceleraci�n desde W2026-06 (3,36%) hasta W2026-16 (3,90%). KR2b > KR2a consistentemente por +0,2 a +0,5pp. Cambio v3.2c?v3.3: W2026-16 3,68%?3,90% (exclusi�n cart_mode redujo ~3.200 searchers en esa semana).

**Tendencia hoteles (v3.3, 7d rolling):** ~0,5-1,1% la mayor parte del per�odo, con salto a 1,3-1,5% en W14-16.

---

## Registro de decisi?n: v3 adoptada como oficial (20-abr-2026)

> *Esta secci?n documenta el an?lisis comparativo que llev? a adoptar v3. Corrida inicial: 17-abr-2026. Alineaci?n con Nico Bogliolo: 20-abr-2026.*

### Motivaci?n original

La definici?n v1 aplicaba `user_interacted=true` de forma uniforme a **todos los chats** para distinguir uso real de ruido t?cnico. El problema es que este filtro era demasiado conservador para refs donde el usuario entr? activamente a SOFIA (switch, FGUI, modeai, organic): en esos casos la sola apertura ya denota intenci?n, y exigir interacci?n adicional exclu?a usuarios que vieron los resultados y los usaron sin escribir m?s mensajes.

La v3 propone un criterio diferenciado por ref de entrada:

| Ref | Comportamiento | Criterio v3 |
|---|---|---|
| `sbox-FLIGHTS`, `sbox-HOTELS` (`sbox-auto`) | SOFIA se abre autom?ticamente en la SERP, sin acci?n del usuario | Requiere `user_interacted = true` |
| `sbox-switch-*`, `modeai-sbox`, `FGUI`, `sem-*` | El usuario clicke? activamente para entrar a SOFIA | Sin requisito extra ? basta la tool de b?squeda |
| `noref`, `NULL`, sin registro en `sot.chat_ia_interaction` | Org?nico / directo ? se trata como intencional | Sin requisito extra |

El ref viene de `sot.chat_ia_interaction` via `ELEMENT_AT(s.event.data, 'ref')` en eventos `show_board_start` / `show_recover_board`. Chats sin registro en esa tabla se tratan como organic (intencionales).

### Queries y exports

- [`queries/kr1-pct-searchers-v3-intentional.sql`](queries/kr1-pct-searchers-v3-intentional.sql)
- [`queries/kr2a-cvr-semana-v3-intentional.sql`](queries/kr2a-cvr-semana-v3-intentional.sql)
- [`queries/kr2b-cvr-7d-v3-intentional.sql`](queries/kr2b-cvr-7d-v3-intentional.sql)

Exports (17-abr-2026): [`exports/2026-04-17_kr1-pct-searchers-v3-intentional.csv`](exports/2026-04-17_kr1-pct-searchers-v3-intentional.csv), `kr2a-cvr-semana-v3-intentional.csv`, `kr2b-cvr-7d-v3-intentional.csv`

### Comparaci?n v1 vs v3 ? KR1 % Searchers FLIGHTS

| Semana | v1 `buscadores_sofia` | v1 `pct` | v3 `buscadores_sofia` | v3 `pct` | ? pp |
|---|---|---|---|---|---|
| 2026-16 | 20.145 | 1,02% | 32.413 | 1,64% | +0,62 |
| 2026-15 | 32.726 | 1,07% | 53.717 | 1,75% | +0,68 |
| 2026-14 | 31.337 | 1,06% | 52.103 | 1,76% | +0,70 |
| 2026-13 | 35.295 | 1,03% | 58.582 | 1,70% | +0,67 |
| 2026-12 | 36.171 | 1,09% | 65.112 | 1,96% | +0,87 |
| 2026-11 | 36.911 | 1,09% | 68.408 | 2,02% | +0,93 |

La v3 tiene **+60?85% m?s searchers SOFIA para vuelos**. Confirma que `sbox-auto` vuelos era el ref con mayor volumen pasivo: SOFIA se abr?a en la SERP sin interacci?n real del usuario. La v1 los exclu?a v?a `user_interacted=true` global; la v3 los excluye solo para ese ref espec?fico.

### Comparaci?n v1 vs v3 ? KR2a CVR semana FLIGHTS

| Semana | v1 `usuarios_vieron` | v1 `cvr` | v3 `usuarios_vieron` | v3 `cvr` | ? CVR |
|---|---|---|---|---|---|
| 2026-16 | 22.831 | 4,39% | 40.840 | 2,46% | ?1,93pp |
| 2026-15 | 34.179 | 4,09% | 55.539 | 2,52% | ?1,57pp |
| 2026-14 | 33.684 | 4,09% | 55.857 | 2,47% | ?1,62pp |
| 2026-13 | 36.910 | 2,37% | 60.629 | 1,44% | ?0,93pp |
| 2026-12 | 37.882 | 2,27% | 67.366 | 1,28% | ?0,99pp |

El numerador (compras confirmadas) es id?ntico en ambas versiones. El denominador crece ~79% en v3 ? el CVR cae de ~4% a ~2,5% en semanas recientes.

### Comparaci?n v1 vs v3 ? HOTELS (KR1 y KR2a)

| Semana | KR1 v1 pct | KR1 v3 pct | KR2a v1 cvr | KR2a v3 cvr |
|---|---|---|---|---|
| 2026-16 | 0,68% | 0,87% | 1,28% | 1,03% |
| 2026-15 | 0,70% | 0,90% | 1,55% | 1,22% |
| 2026-14 | 0,79% | 1,00% | 1,29% | 1,03% |

Hoteles tiene un impacto menor (~25% m?s denominador vs ~80% para vuelos). El sbox-auto representa menos del tr?fico hotelero o los usuarios de hoteles interactuaban m?s.

### Decisi?n

- La v3 es **m?s amplia e inclusiva**: captura mejor la intenci?n diferenciando por contexto de entrada.
- Para KR1, la v3 da un panorama m?s favorable (+0,6?0,9pp en vuelos).
- Para KR2, la v3 da un CVR m?s conservador (~2,5% vs ~4% en vuelos) al incluir m?s denominador.
- Ambas versiones son internamente consistentes (mismo criterio en numerador y denominador del KR2).
- **Estado: ADOPTADA COMO OFICIAL el 20-abr-2026.** Alineado con Nico Bogliolo. Los targets de H1 se fijar?n sobre v3.

---

## KR3 ? Productos integrados

> *?Cu?ntos productos tienen b?squeda real integrada en SOFIA?*

### Definici?n

Este KR es un **n?mero est?tico** que se actualiza manualmente cuando se integra un nuevo producto al flujo de b?squeda de SOFIA. No requiere query de medici?n continua.

"B?squeda real integrada" significa que SOFIA ejecuta una b?squeda en la API de Despegar y muestra resultados dentro del chat (cards con opciones, precios, detalles). No cuenta como integrado si SOFIA solo muestra un deeplink est?tico al buscador de Despegar.

### Estado actual (Abril 2026)

| Producto | Tool | B?squeda real | Detalle |
|---|---|---|---|
| **Vuelos** | `flight-search` | Si | N/A (los resultados ya incluyen detalle) |
| **Hoteles** | `search_hotels_on_destination` | Si | Si (`get_hotel_rooms`, `book_hotel_availability`) |
| **Insurance** | `search_insurances` | Si | ? |

### Valor actual: **3** (Vuelos, Hoteles, Insurance)

### Candidatos a integraci?n (tienen tool pero no b?squeda real)

| Producto | Tool existente | Comportamiento actual |
|---|---|---|
| Actividades | `search_activities_on_destination` | Muestra card con deeplink "Ver opciones" |
| Autos | `search_cars_on_destination` | Muestra card con deeplink "Ver opciones" |
| Transfers | `search_transfers` | Muestra card con deeplink "Ver opciones" |

### Demanda semanal por tool ? referencia para priorizaci?n (22-abr-2026)

> Fuente: [`exploratorias-kr3-demanda-tools.sql`](queries/exploratorias-kr3-demanda-tools.sql). Ventana: W2026-05 a W2026-17 (?ltimas 12 semanas). Usuarios ?nicos por semana.

| Semana | flight-search | hotels | activities | transfers | autos | insurance |
|---|---|---|---|---|---|---|
| 2026-17 * | 106.951 | 4.763 | 490 | 301 | 135 | 93 |
| 2026-16 | 305.460 | 13.160 | 975 | 784 | 377 | 327 |
| 2026-15 | 321.588 | 12.145 | 749 | 671 | 313 | 185 |
| 2026-14 | 283.668 | 13.411 | 645 | 729 | 327 | 201 |
| 2026-13 | 348.397 | 19.423 | 1.046 | 784 | 326 | 204 |
| 2026-12 | 350.244 | 20.855 | 1.030 | 742 | 322 | 213 |
| 2026-11 | 348.484 | 17.991 | 1.017 | 784 | 378 | 236 |
| 2026-10 | 336.414 | 13.174 | 878 | 812 | 343 | 235 |
| 2026-09 | 322.905 | 11.755 | 743 | 775 | 299 | 203 |
| 2026-08 | 296.430 | 14.082 | 733 | 801 | 358 | 186 |
| 2026-07 | 301.471 | 13.882 | 659 | 786 | 315 | 192 |
| 2026-06 | 334.479 | 12.219 | 683 | 761 | 343 | 224 |
| 2026-05 | 189.460 | 6.882 | 406 | 527 | 193 | 158 |

\* W2026-17 incompleta al momento del export.

**Conclusiones:**
- **Orden de priorizaci?n por demanda: Actividades ? Transfers ? Autos.** Actividades lidera de forma consistente (490?1.046 users/sem vs 301?812 Transfers y 135?378 Autos).
- Los tres productos son marginales en relaci?n a Flights (~0,1?0,3% del volumen de vuelos) y Hotels (~3?8%). Integrarlos no mover? KR1 o KR2 de forma visible en el agregado ? el valor de KR3 est? en la amplitud de oferta, no en el volumen.
- **Error rate notable:** Insurance con tasa de error elevada en W2026-09 a W2026-11 (5,5?6,1%), recuperada desde W2026-12 (~0?2,5%). Hotels con error rate alto en W2026-05 a W2026-08 (7?10%), consistente con el incidente conocido de b?squeda hotelera de ese per?odo.

### Target H1 2026

| Baseline (Abril 2026) | Target Septiembre 2026 |
|---|---|
| **3** (Vuelos, Hoteles, Insurance) | `TBD` |

---

## Resumen

> **Definici?n oficial: v3.2c** (criterio intenci?n por ref + 3 bridges duros de identity en KR2). Queries: `kr1-pct-searchers-v3-intentional.sql` (KR1 v3.2), `kr2a-cvr-semana-v3c-intentional.sql`, `kr2b-cvr-7d-v3c-intentional.sql` (con `kr2-v3c-prep-tmp-tables.sql` previo).

| KR | M?trica | Query oficial | Baseline v3.2c (W2026-15) | Target Sep-26 |
|---|---|---|---|---|
| KR1 | % Searchers Vuelos | `kr1-pct-searchers-v3-intentional.sql` | **1,90%** | TBD |
| KR1 | % Searchers Hoteles | `kr1-pct-searchers-v3-intentional.sql` | **1,04%** | TBD |
| KR1 | % Searchers Insurance | `kr1-pct-searchers-v3-intentional.sql` | **1,16%** | TBD |
| KR1 | % Searchers Actividades | `kr1-pct-searchers-v3-intentional.sql` | **1,24%** | TBD |
| KR2a | Compras confirmadas semana Vuelos | `kr2a-cvr-semana-v3c-intentional.sql` | **2,81%** | TBD |
| KR2a | Compras confirmadas semana Hoteles | `kr2a-cvr-semana-v3c-intentional.sql` | **1,39%** | TBD |
| KR2a | Compras confirmadas semana Insurance | `kr2a-cvr-semana-v3c-intentional.sql` | **20,31%** | TBD |
| KR2a | Compras confirmadas semana Actividades | `kr2a-cvr-semana-v3c-intentional.sql` | **2,45%** | TBD |
| KR2b | Compras confirmadas 7d Vuelos | `kr2b-cvr-7d-v3c-intentional.sql` | **3,22%** (main) | TBD |
| KR2b | Compras confirmadas 7d Hoteles | `kr2b-cvr-7d-v3c-intentional.sql` | **1,51%** (main) | TBD |
| KR2b | Compras confirmadas 7d Insurance | `kr2b-cvr-7d-v3c-intentional.sql` | **21,35%** (main) | TBD |
| KR2b | Compras confirmadas 7d Actividades | `kr2b-cvr-7d-v3c-intentional.sql` | **2,06%** (main) | TBD |
| KR3 | Productos integrados | N/A (est?tico) | **3** | TBD |

---

## Notas t?cnicas

### Tablas principales usadas

| Tabla | Uso |
|---|---|
| `raw.chat_ia_useridchats` | Base de chats SOFIA, identidad de usuario |
| `raw.chat_ia_toolsarguments` | Ejecuciones de tools (b?squeda, booking) |
| `raw.chat_ia_messages` | Mensajes de chat. Filtro `user_interacted=true` para KR1 y KR2 |
| `lake.bi_web_traffic` | Tr?fico Despegar (buscadores = denominador KR1; THANKS events con `transaction_code` para bridges a y b de identity en KR2) |
| `data.analytics.bi_transactional_fact_transactions` | Compras confirmadas (numerador KR2). `is_confirmed_flg=1` |
| `data.analytics.bi_transactional_dim_customers` | Clientes. Bridge c (v3.2c): `social_id = sofia.user_id` ? `customer_id` en `fact_transactions` |
| `sot.chat_ia_interaction` | Eventos de frontend (gate EOF por producto para KR2; refs de entrada para criterio de intenci?n KR1 y KR2) |

> **Tablas removidas en v3.2c (21-abr-2026):** `raw.chat_ia_usercorrelations` y `data.user_profile.erdos_p13n_snapshot` formaban parte del pipeline `full_socials`/erdos de v3.1. La identity resolution v3.2c usa solo los 3 bridges duros determin?sticos sin dependencia de esas fuentes.

### Filtros est?ndar

- `assistant_id NOT IN ('agents-helper', 'chappie')` ? excluir bots internos
- `user_interacted = true` en `chat_ia_messages` ? solo chats con interacci?n real del usuario
- Paquetes (`COMBINED PRODUCT`) excluidos (pertenecen a XSell)
- 4 productos medibles: FLIGHTS, HOTELS, INSURANCE, ACTIVITIES

### Modelo conceptual

```
[Usuario busca en SOFIA]  ??  [Usuario busca en Despegar]
         ?                              ?
         ? (KR1: % searchers)           ?
         ?                              ?
         ?                              ?
[Resultados en SOFIA]          [Resultados en Despegar]
         ?
         ? click ultimo boton del flujo
         ?
[Redirect a DESPEGAR]
         ?
         ? (KR2: compra confirmada via 3 bridges duros:
         ?   a) tracker_id=userid  b) despegarid bridge  c) user_id=social_id)
         ?
[Compra confirmada]  ? is_confirmed_flg = 1 en fact_transactions
```

La compra **siempre** ocurre en Despegar. SOFIA genera demanda y redirige; el usuario completa la compra en el sitio/app de Despegar. La identity resolution v3.2c usa la UNION de 3 bridges duros determin?sticos (sin full_socials/erdos) para conectar el searcher de SOFIA con la compra confirmada.

### Insurance en bi_web_traffic

Insurance se llama `INSURANCE` (sin S) en `bi_web_traffic`. Las queries usan este nombre para KR1 y KR2. Verificado abril 2026.

### Bridge TripID tribal — cómo KR1 y KR2 se traducen al OKR de Tribu

El TripID tribal (% de viajes Despegar donde el viajero tuvo al menos un contacto con SOFIA) es el OKR de la Tribu. Los KRs de Venta son las palancas directas que lo mueven. Esta sección formaliza la traducción.

**Fórmula:**

```
TripID_bruto(Venta) = KR1_Venta × k_mercado × KR2_Venta

donde:
  KR1_Venta  = % searchers SOFIA / Despegar searchers (ratio, medido semanalmente)
  KR2_Venta  = CVR confirmada SOFIA 7d rolling (% compradores / SOFIA searchers)
  k_mercado  = Despegar searchers / Total TripIDs Despegar (ratio mensual, ~estable en el tiempo)

ΔTripID_neto_tribal = ΔTripID_bruto × (1 - overlap_Venta)
                    = ΔTripID_bruto × 0.33   ← overlap Venta = 67% (dato Mar 2026)
```

**Implicación operativa:** el TripID bruto de Venta es el **output integrado** de KR1 y KR2. Una iniciativa que sube solo KR1 mueve el TripID; una que sube ambos tiene efecto multiplicador. El overlap del 67% significa que de cada pp bruto que gana Venta, ~0.33pp son TripIDs realmente nuevos para el tribal (los demás ya los tenía PV u otro squad).

**Ejemplo cuantificado:** una iniciativa que sube KR1 Flights +0.5pp (1.90% → 2.40%), con CVR estable (~3.2%):

```
ΔTripID_bruto(Venta) ≈ +0.5pp × k_mercado × 3.2%
ΔTripID_neto_tribal  ≈ ΔTripID_bruto × 0.33
```

Usando k_mercado calibrado con datos Mar 2026 (ratio buscadores Despegar / total trips).

**Calibración de referencia (Mar 2026):**

| Variable | Valor |
|---|---|
| KR1 Flights | ~1.90% |
| KR1 Hotels | ~1.04% |
| KR2b Flights | ~3.22% |
| KR2b Hotels | ~1.51% |
| TripID bruto Venta | 9.0% (61K trips / 675K total) |
| Overlap Venta | 67% → factor neto 0.33 |
| TripID neto Venta | 3.0% |

**Check de consistencia:** el target de Venta (9% → 18% bruto) requiere ~×2.2x en KR1 con CVR estable, que es exactamente lo que pide el análisis tribal (KR1 de ~2% → ~4-5%). La fórmula KR1 × k_mercado × KR2 reproduce los datos observados.

> Referencia completa: [`kr-tripid-bridge.md`](kr-tripid-bridge.md) (fórmula, calibración y ejemplos) y [`2026-04-10-analisis-tripid-targets-squad.md`](../../tribu/data-analytics/analisis/2026-04-10-analisis-tripid-targets-squad.md).

---

### Pendientes

- [x] Verificar `product` de insurance en `bi_web_traffic` ? es `INSURANCE` (sin S)
- [x] Redefinir KR1: agregar actividades, user_interacted=true, numerador sin requerir match con bi_web_traffic
- [x] Redefinir KR2: numerador = click fin de flujo + compra confirmada via full_socials
- [x] Correr nuevas queries y actualizar resultados/baselines (abril 2026)
- [x] Validar discrepancia KR1 baseline ? confirmado: vieja query no ten?a `user_interacted=true` (321K vs 33K tracker_ids en W2026-15)
- [x] Investigar por qu? Insurance = 0% en KR2 ? **BUG ENCONTRADO Y CORREGIDO**: el filtro era `LIKE '%segur%'` pero el `purchase_type` real en `fact_transactions` es `'asistencia al viajero'` y `'ancillaries'`. Corregido en ambas queries (kr2a y kr2b).
- [x] Adoptar definici?n v3 (criterio intenci?n por ref) como oficial ? alineado con Nico el 20-abr-2026
- [x] Actualizar dashboard y doc de KRs a v3
- [x] Re-correr export completo v3 (kr1, kr2a, kr2b) para poblar serie hist?rica completa en tablas y dashboard ? **KR2a/KR2b 21-abr-2026 (v3.2c), KR1 22-abr-2026 (v3.2)**
- [x] Correr queries exploratorias para mapear botones de fin de flujo de insurance y actividades ? **completado 22-abr-2026** v?a `exploratorias-eof-insurance-activities-v2.sql`. Insurance: `select_insurance_action`. Actividades: `click_explore_activity`.
- [ ] Correr [`exploratorias-eof-insurance-v3.sql`](queries/exploratorias-eof-insurance-v3.sql) y decidir si adoptar `select_insurance_action` como gate oficial de Insurance en KR2 (con gate real, la CVR va a ajustarse a la baja; el denominador no cambia)
- [ ] Correr [`exploratorias-eof-autos-transfers.sql`](queries/exploratorias-eof-autos-transfers.sql) y evaluar si `card_link` (gen?rico) es suficiente como proxy para Autos/Transfers, o si se necesita nuevo tracking espec?fico por producto en IT
- [ ] Actividades: confirmar con equipo si `click_explore_activity` (detalle, no checkout) es el gate correcto o si se necesita un evento de checkout real. Con gate real, la CVR va a ajustarse a la baja.
- [ ] Definir targets con Nico (sobre baselines v3)
- [ ] Configurar dashboards en Metabase

---

*Documento de KRs Squad Venta H1 2026 ? Creado: Abril 2026 ? Actualizado: 23 Abril 2026 (Confirmaci?n IT eventos EOF por producto: Insurance ? select_insurance_action, Actividades ? click_explore_activity (detalle, no checkout), Autos/Transfers ? card_link gen?rico).*

#okrs #h1-2026 #venta
