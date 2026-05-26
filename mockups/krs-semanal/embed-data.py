#!/usr/bin/env python3
"""Embebe semanas.json y contexto.json en index.html para abrir sin servidor."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
html_path = ROOT / "index.html"
text = html_path.read_text(encoding="utf-8")

for file_name, embed_id in [("semanas.json", "semanas-data"), ("contexto.json", "contexto-data")]:
    data = (ROOT / file_name).read_text(encoding="utf-8")
    start = f'<script type="application/json" id="{embed_id}">'
    end = "</script>"
    i = text.find(start)
    if i == -1:
        raise SystemExit(f"No se encontró {embed_id} en index.html")
    j = text.find(end, i)
    if j == -1:
        raise SystemExit(f"Cierre </script> no encontrado para {embed_id}")
    new_block = f"{start}\n{data}\n{end}"
    text = text[:i] + new_block + text[j + len(end) :]

html_path.write_text(text, encoding="utf-8")
print("OK: semanas.json y contexto.json embebidos en index.html")
