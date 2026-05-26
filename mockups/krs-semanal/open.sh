#!/usr/bin/env bash
# Levanta servidor local y abre el dashboard de KRs en el navegador.
cd "$(dirname "$0")"
PORT=8767

if lsof -ti:"$PORT" >/dev/null 2>&1; then
  echo "Puerto $PORT ya en uso — abriendo navegador..."
else
  echo "Servidor en http://localhost:$PORT"
  python3 -m http.server "$PORT" >/dev/null 2>&1 &
  sleep 0.5
fi

open "http://localhost:$PORT/"
