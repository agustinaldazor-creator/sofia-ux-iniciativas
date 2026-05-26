# SOFIA — Contexto UX para iniciativas

> **Repo UX para iniciativas** del Squad Venta (Despegar IA conversacional / SOFIA).  
> Centraliza reglas, métricas, componentes y guías para que diseño y agentes de IA arranquen iniciativas con el mismo contexto de producto.

## Qué incluye

| Ruta | Uso |
|------|-----|
| [`Sofia-rules/`](./Sofia-rules/) | Fuente de verdad: producto, KR/funnel, componentes UI, datos, glosario, SQL, operativa |
| [`.cursor/rules/sofia-iniciativa.mdc`](./.cursor/rules/sofia-iniciativa.mdc) | Regla Cursor: activar al **arrancar, definir o planificar** una iniciativa SOFIA |
| [`mockups/`](./mockups/) | Prototipos HTML de flujos (opcional; Eva UI se descarga con `eva.manifest.json`) |

## Cómo usar en Cursor

1. Cloná o abrí este repo como workspace.
2. La regla `sofia-iniciativa` está en `.cursor/rules/` — Cursor la sugiere cuando pedís iniciativas de SOFIA.
3. El agente debe leer **todos** los archivos de `Sofia-rules/` antes de proponer diseño (orden sugerido: `00` → `07`).

## Convenciones de iniciativa (resumen)

- Conectar decisiones con **KR1 / KR2 / KR3** y funnel **S0→S7**.
- Narrar métricas en **variación relativa** (ej. +8,7%).
- **Drivers** ≠ quick replies ≠ filtros.
- Checkout en Despegar (no en el chat), salvo piloto explícito.
- Copy/tono del LLM → ticket squad **Core**.

## Mantenimiento

- Actualizar `Sofia-rules/` cuando cambien métricas de referencia o restricciones de canal.
- Los mockups HTML son artefactos de exploración; las capturas de producto las aporta el equipo de UX.

---

*Squad Venta · UX — mayo 2026*
