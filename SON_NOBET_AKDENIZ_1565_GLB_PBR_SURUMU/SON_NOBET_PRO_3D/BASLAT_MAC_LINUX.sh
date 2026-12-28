#!/bin/sh
set -e
cd "$(dirname "$0")"
mkdir -p vendor
if [ ! -s vendor/three.module.js ]; then
    echo 'Yerel Three.js yok. CDN aynalarina ihtiyac duyulabilir.'
    if command -v curl >/dev/null 2>&1; then
      curl -L --fail --max-time 10 --silent --show-error 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js' -o vendor/three.module.js || rm -f vendor/three.module.js
    fi
fi
echo 'SON NÖBET açılıyor: http://localhost:8765/'
if command -v open >/dev/null 2>&1; then open 'http://localhost:8765/' || true; elif command -v xdg-open >/dev/null 2>&1; then xdg-open 'http://localhost:8765/' || true; fi
python3 -m http.server 8765 --bind 127.0.0.1
