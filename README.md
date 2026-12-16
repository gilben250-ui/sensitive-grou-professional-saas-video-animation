# SENSITIVE GROUP: Company Profile Film

A 78-second company profile film for SENSITIVE GROUP (communications, PCO and events, Rwanda).
It's built as an HTML/WebGL animation, rendered frame by frame to MP4, and exported to an
editable After Effects project.

## Layout

| Path | What it is |
| --- | --- |
| `film/src.html` | The film source: layout, timeline, animation and three.js scenes |
| `film/build.py` | Inlines assets, fonts, music and three.js into `film/sensitive-profile-film.html` |
| `film/render.mjs` | Renders the HTML to video frame by frame (Playwright + ffmpeg) |
| `film/aebake.mjs` | Samples every DOM layer per frame into `build/bake/bake.json` for After Effects |
| `film/assets/` | Photos, logos and PMC Golf League video frames |
| `after-effects/mkae.py` | Turns the bake into the After Effects package (footage + `film_data.jsxinc`) |
| `after-effects/package/` | The builder script `Build_SENSITIVE_Profile_Film.jsx`, its README, data, fonts |

## Requirements

- Node 18+, Python 3 with Pillow and numpy, ffmpeg, Playwright with Chromium
- `npm install` (installs three.js 0.170.0)
- **Music is not in this repository** (it's an Epidemic Sound licensed track). Put
  `track78.mp3` and `track78.wav` ("Bongololo", 78 s edit) in `film/music/`.
  Without them the film builds silent.

## Build and render

```bash
npm install
python3 film/build.py                       # creates film/sensitive-profile-film.html
node film/render.mjs film/sensitive-profile-film.html build/film.mp4 30 2 4   # creates build/film_silent.mp4
ffmpeg -i build/film_silent.mp4 -i film/music/track78.wav -map 0:v -map 1:a \
  -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart build/sensitive-group-profile-film.mp4
```

- **Stills:** `node film/render.mjs film/sensitive-profile-film.html build/still.jpg --stills 12,40`
- **3D-only plate:** set `Q='&plate'` before the render command.

## LED wall version (15 × 4 m)

`film/wall.src.html` is the same 78 s film re-laid out for a 3840×1024 LED wall (3.75:1, P3.9).

```bash
python3 film/build.py wall                  # creates film/sensitive-profile-film-wall.html
node film/render.mjs film/sensitive-profile-film-wall.html build/wall.mp4 30 2 4
```

For another pixel pitch with the same shape, set `SCALE` before the render, for example `SCALE=1.5` for 5760×1536 (P2.6). The After Effects version uses the same three commands as below, run on the wall HTML, plus extra arguments for `mkae.py`:
`python3 after-effects/mkae.py build/bake-wall <packageDir> "SENSITIVE Profile Film - LED Wall 15x4m" <referenceName>.mp4`

## After Effects project

```bash
node film/aebake.mjs film/sensitive-profile-film.html build/bake 30
python3 after-effects/mkae.py
Q='&plate' node film/render.mjs film/sensitive-profile-film.html build/plate.mp4 30 2 4
```

The bake output comes from the rendered HTML, so these three commands need `film/sensitive-profile-film.html` to exist first.

`mkae.py` writes the images and graphics to `after-effects/package/Footage/`, which isn't committed. Some footage you add yourself:

- `Plates/3D_Plate_logo_carousel_wall.mp4`: the plate render
- `Audio/Music_Bongololo_78s.wav`: the music
- `Reference/SENSITIVE_Profile_Film_v6_REFERENCE.mp4`: the final render
- `Video/PMC_clip_01..04.mp4`: 4.2 s cuts of the PMC Golf League video, starting at 24.36, 41.3, 54 and 46.8 s, cropped to 465×360

Then run `Build_SENSITIVE_Profile_Film.jsx` in After Effects (see `after-effects/package/README.txt`).

## Timeline (seconds)

| Time (s) | Section |
| --- | --- |
| 0–4 | Intro logo |
| 4–9 | 01 Who We Are |
| 9–17 | 02 Vision / Mission / Values |
| 17–22 | 03 Services |
| 22–31 | 04 Conferences |
| 31–39 | 05 Sports Events |
| 39–50 | 06 Sponsorship & Partnership (PMC Golf League, Tour du Rwanda) |
| 50–56.5 | 07 Creative & Campaigns |
| 56.5–64 | 08 Activations |
| 64–70 | 09 Clients |
| 70–78 | End card |

## Earlier projects

Each folder is source only. Run its build script inside the folder to recreate the HTML page, then render it with that folder's `render.mjs`.

| Folder | What it is | Build |
| --- | --- | --- |
| `projects/promo-video/` | First SENSITIVE GROUP promo video | `sh build.sh` |
| `projects/3d-logo-showreel/` | 3D logo and 3D showreel (three.js, 16:9 and 9:16) | `python3 build.py`, `python3 build2.py` |
| `projects/ae-promo/` | After Effects project builder for the promo | Run `SENSITIVE-AE-Project/Build_SENSITIVE_Promo.jsx` in After Effects |
| `projects/website-promo/` | Website promo video (16:9) | `python3 build.py` (needs `music/track.mp3`, not committed) |
| `projects/teal-promo/` | Teal-palette promo (16:9) | `python3 build.py` |
| `projects/pitch-promo-9x16/` | Vertical (9:16) promo | `python3 build.py` |

- `brand/logo/`: the new SENSITIVE GROUP logo (SVG: colour and reversed) and its PDF page render
- `docs/REFERENCES.md`: reference videos saved for future projects

The three.js projects use `node_modules/three` from the repo root, so run `npm install` first.
