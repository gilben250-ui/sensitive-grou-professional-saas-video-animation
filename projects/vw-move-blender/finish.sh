#!/bin/bash
# After render_all.sh: composite the Cycles plates with the live logo/phone/text page, then add the music.
set -e
cd "$(dirname "$0")/../.."
python3 projects/vw-move-blender/build.py
RECYCLE=30 node film/render.mjs projects/vw-move-blender/vw-move-advert-blender.html build/VW-Move-Advert-Blender-30s-1080x1920.mp4 30 1 2
MUSIC=$(ls film/music/*9fd0d4ad*fullmix*.wav | head -1)
ffmpeg -v error -y -i build/VW-Move-Advert-Blender-30s-1080x1920_silent.mp4 -i "$MUSIC" \
  -filter_complex "[1:a]atrim=0:30,afade=t=in:d=0.3,afade=t=out:st=28.6:d=1.4,alimiter=limit=0.95[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -shortest build/VW-Move-Advert-Blender-30s-1080x1920.mp4
echo FINISHED
