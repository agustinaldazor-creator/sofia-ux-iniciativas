# KRs semanal — lectura en HTML

Página para leer **cómo vienen los KRs del Squad Venta** semana a semana, con **contexto oficial H1** integrado.

## Ver en el navegador

**Opción 1 — doble clic:**

Abrí `index.html`. Los datos van embebidos en la página.

**Opción 2 — servidor local (recomendado al editar):**

```bash
cd mockups/krs-semanal
chmod +x open.sh
./open.sh
```

Abre **http://localhost:8767**.

## Actualizar cada semana

1. Editá [`semanas.json`](./semanas.json) con los números del dashboard.
2. Agregá la semana nueva **al principio** del array.
3. Recargá el navegador (con `./open.sh`) o corré `python3 embed-data.py` si abrís el HTML con doble clic.

## Actualizar contexto oficial

El bloque **Contexto oficial** viene de [`contexto.json`](./contexto.json), sintetizado desde [`krs-venta-h1-2026.md`](./krs-venta-h1-2026.md).

Si cambia el doc oficial del squad:
1. Reemplazá `krs-venta-h1-2026.md`
2. Actualizá `contexto.json` (baselines, definiciones, caveats)
3. Corré `python3 embed-data.py`

## Archivos

| Archivo | Rol |
|---------|-----|
| `index.html` | UI + datos embebidos |
| `semanas.json` | Números semanales — **editás cada lunes** |
| `contexto.json` | Contexto H1 para diseño (KRs, baselines, funnel, refs) |
| `krs-venta-h1-2026.md` | Fuente de verdad del squad |
| `embed-data.py` | Sincroniza JSON → index.html |
| `open.sh` | Servidor local + abrir navegador |
