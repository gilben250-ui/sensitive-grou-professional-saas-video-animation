#!/bin/bash
# renders every Blender plate for the advert (resumable: finished frames are skipped)
cd "$(dirname "$0")"
PY=${PY:-python}
SCALE=${SCALE:-0.6667}
$PY scene.py frames 148-291,460-735 renders/plates $SCALE
$PY scene.py fcar 733-900 renders/endcar $SCALE
echo ALLDONE
