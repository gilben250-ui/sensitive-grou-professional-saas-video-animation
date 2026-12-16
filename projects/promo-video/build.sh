#!/bin/sh
cd "$(dirname "$0")"
B=$(base64 -w0 bebas.woff2); J=$(base64 -w0 jakarta.woff2)
python3 - "$B" "$J" <<'PY'
import sys
s=open('src.html').read().replace('__BEBAS__',sys.argv[1]).replace('__JAK__',sys.argv[2])
open('sensitive-group-promo.html','w').write(s)
PY
