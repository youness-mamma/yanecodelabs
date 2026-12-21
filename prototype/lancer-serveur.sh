#!/bin/sh
# Laboratoire Virtuel ENSA Safi — serveur local
cd "$(dirname "$0")"
echo "Ouvrez http://localhost:8080 dans votre navigateur (Ctrl+C pour arrêter)."
( sleep 1; (xdg-open http://localhost:8080 || open http://localhost:8080) >/dev/null 2>&1 ) &
python3 -m http.server 8080
