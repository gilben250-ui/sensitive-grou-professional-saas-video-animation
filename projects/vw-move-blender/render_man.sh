#!/bin/bash
# re-renders the plates that show the man (after swapping in the rigged avatar), then rebuilds the film
cd "$(dirname "$0")"
PY=${PY:-python}; SCALE=${SCALE:-0.6667}
$PY scene.py frames 148-291,460-551 renders/plates $SCALE && echo RENDERED && bash finish.sh
