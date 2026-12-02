# ww2-stalingrad-kursk-1943

**Title:** The Eastern Front Broke Germany in Two Battles
**Style:** paper-atlas · **Format:** vertical 9:16 · **Voice:** Kokoro `bm_george` · **Music:** tension

Stalingrad (Aug 1942 – Feb 1943) and Kursk (Jul 1943): the two battles that
broke Germany in the East. 19 lines / 19 cuts, ~172 words, ~70 seconds.

## Files

- `script.json` — narration lines, captions (1–3 words, one highlighted word
  per chunk), and the fact sources.
- `shots.js` — the 19 paper-atlas shots on one shared Eastern Front map:
  dark Germany in the west, light Soviet Union in the east, the Volga past
  Stalingrad, crimson Soviet pincers at Kalach, the tank clash at Kursk.

## How it renders

This folder holds only the two custom files. The workflow (`render.yml`)
runs `new_video.sh` to make a fresh example copy in
`~/faceless-shorts/ww2-stalingrad-kursk-1943`, then overlays
`projects/ww2-stalingrad-kursk-1943/script.json` → `<proj>/script.json` and
`projects/ww2-stalingrad-kursk-1943/shots.js` → `<proj>/src/shots.js`, and
renders there. The log prints "custom script.json dipakai" and
"custom shots.js dipakai" when the overlay worked.
