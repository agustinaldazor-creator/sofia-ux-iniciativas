# 07 — Operativa de Equipo y Deep Work (lente PD SR)

> Síntesis de `ppx-deep-work-product-squads.md`  
> Aplica a toda la célula IT + UX + Producto Squad Venta

---

## El problema estructural del equipo

Cada IC (dev / UX) recibe pedidos de su manager directo, su sr. manager y el PO — todos tiran en direcciones distintas. El resultado: muchas reuniones, mucho Slack, poco deploy a producción.

**Síntoma principal:** alto esfuerzo percibido, bajo throughput real.

---

## Intervenciones con evidencia de impacto

| Intervención | Qué resuelve | Impacto medido | Empresa ejemplo |
|-------------|-------------|----------------|----------------|
| No-Meeting Day semanal | Fragmentación por reuniones | ~320K meeting hours/año cortadas; 85% no reintrodujeron | Shopify |
| Core collaboration hours (ventana 4h de meetings) | Reuniones ad-hoc | Más sostenibilidad, menos zoom-fatigue | Dropbox |
| Async-first / docs over meetings | Slack pingfest, status meetings | Más decisiones documentadas | GitLab |
| WIP limits (máx 2 tickets WIP por IC) | Context-switching | Hace visible la sobrecarga de múltiples managers | Estándar eng orgs |
| Shape Up (ciclos fijos, sin re-priorización mid-cycle) | Ad-hoc tasking, scope creep | Menos proyectos pero más valiosos | Basecamp |
| Interrupt shield rotativo | Slack interruptions | 40–60% menos interrupciones ad-hoc | Patrón eng orgs |

---

## El problema de "múltiples jefes" — cómo proteger el trabajo de diseño

**Principio:** el PO es el único "dueño del backlog". Pedidos de otros managers deben rutear por el PO.

**Protocolo de escalación:** si un manager quiere sacar a un IC de trabajo alineado a KR, debe escalar al line manager del PO — no al IC directamente.

**Para UX específicamente:** todo pedido externo al sprint se convierte en item de backlog UX (`ux-backlog.md`), se prioriza contra los KRs actuales, y entra en el próximo ciclo o no entra.

---

## Estructura operativa recomendada

### Focus blocks
- Bloques de deep work: Mar-Jue 9:00–13:00 sin sync
- Bloquear en calendario compartido como "Deep Work – No Meetings"
- Tratar como reuniones high-priority

### Interrupt shield rotativo
- 1 IC por sprint designado como interrupt shield
- Toma pedidos ad-hoc y pings de stakeholders
- El resto solo responde en office hours
- Rotar semanalmente (ingeniero + UX + PO)

### Async-first
- Status updates: escritos en canal compartido, no reuniones
- Reuniones sin agenda ≤24h antes: se cancelan
- Para discusiones no urgentes: Loom o doc, no call

---

## Métricas para trackear si el equipo está funcionando

### Cuantitativas
| Métrica | Target |
|---------|--------|
| Deploy frequency | Aumentar vs baseline |
| Horas semanales en reuniones por IC | Reducir 30–40% |
| % del tiempo en feature work alineado a KR | 60–70% del tiempo R&D |

### Cualitativas (encuesta al equipo)
- "¿Cuántas veces esta semana tuve 3+ horas de trabajo ininterrumpido?"
- "¿Cuántas veces me sentí tironeado en direcciones que no son mi backlog de KR?"

---

## Cómo presentar deep work a management

Framear como **iniciativa de productividad y DevEx**, no como "beneficio":  
> "Queremos shippear más features con menos bugs."

Arrancar con **piloto de 4 semanas** en la célula → medir → compartir antes/después.

---

## Dependencias cross-squad relevantes para diseño

| Cambio de diseño | Dependencia |
|-----------------|-------------|
| Copy/tono de respuesta del LLM | Squad Core — ticket requerido |
| Componentes visuales en el chat | Squad Venta — autónomo |
| Cambios en página del carrito de Despegar | Equipo Carrito — coordinación obligatoria |
| Nuevos entry points en el sitio | Según ownership del ref — ver `ref-owners.md` |
| AB test con tráfico nuevo | Medir canibalización CVR Despegar antes de escalar |
