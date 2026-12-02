# ww2-barbarossa-moscow-1941

**Title:** Barbarossa: How Hitler's Greatest Invasion Broke Before Moscow
**Style:** paper-atlas · **Format:** vertical 9:16 · **Voice:** Kokoro `bm_george` · **Music:** tension

Operation Barbarossa, June to December 1941: the largest land invasion in
history, three army groups driving on Leningrad, Moscow and Kiev — and how
mud, winter, and the Soviet counteroffensive of 5 December broke it before
Moscow. 138 lines / 138 cuts, ~1,244 words, ~8.4 minutes. A long video, not
a Short.

## Structure

- Act 1 (lines 1–26): The gamble — the pact, Directive 21, 22 June 1941, three army groups.
- Act 2 (lines 27–56): The blitz — Minsk, Smolensk, Kiev, Leningrad, the drive delayed.
- Act 3 (lines 57–70): The delay — Moscow prepares, factories east, T-34s, Typhoon begins.
- Act 4 (lines 71–110): Typhoon, mud, and winter — Bryansk and Vyazma, Rasputitsa, 12 miles from Moscow, −28.8 °C.
- Act 5 (lines 111–138): The counterattack — Siberian divisions, Zhukov, 5 December, the myth shattered.

## Files

- `script.json` — narration lines, captions (1–3 words, one highlighted word
  per chunk), and the fact sources.
- `shots.js` — the 138 paper-atlas shots on one shared Eastern Front map
  (the same Germany/USSR geometry as the Stalingrad–Kursk video, extended
  north to Leningrad and Moscow): dark German arrows, encirclement rings,
  mud, snow, and the crimson Soviet counterattack.

## How it renders

This folder holds only the two custom files. The workflow (`render.yml`)
runs `new_video.sh` to make a fresh example copy in
`~/faceless-shorts/ww2-barbarossa-moscow-1941`, then overlays
`projects/ww2-barbarossa-moscow-1941/script.json` → `<proj>/script.json` and
`projects/ww2-barbarossa-moscow-1941/shots.js` → `<proj>/src/shots.js`, and
renders there. The log prints "custom script.json dipakai" and
"custom shots.js dipakai" when the overlay worked.

Note: at ~8.4 minutes this render takes much longer than the ~70-second
Shorts (which took 10–30 minutes). Expect several hours.
