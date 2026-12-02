# ww2-pearl-harbor-1941

**Title:** Pearl Harbor: Ninety Minutes That Dragged America Into War
**Style:** paper-atlas · **Format:** vertical 9:16 · **Voice:** Kokoro `bm_george` · **Music:** tension

The surprise attack on Pearl Harbor (7 December 1941) and the two things
Japan missed — the carriers at sea and the fuel depots. 19 lines / 19 cuts,
~174 words, ~70 seconds.

## Files

- `script.json` — narration lines, captions (1–3 words, one highlighted word
  per chunk), and the fact sources.
- `shots.js` — the 19 paper-atlas shots on one shared Pacific map: Oahu in a
  wide blue sea, Battleship Row at anchor in Pearl Harbor, six dark Japanese
  carriers 230 miles to the north, the Arizona exploding, and the royal-blue
  American carriers that survived at sea.

## How it renders

This folder holds only the two custom files. The workflow (`render.yml`)
runs `new_video.sh` to make a fresh example copy in
`~/faceless-shorts/ww2-pearl-harbor-1941`, then overlays
`projects/ww2-pearl-harbor-1941/script.json` → `<proj>/script.json` and
`projects/ww2-pearl-harbor-1941/shots.js` → `<proj>/src/shots.js`, and
renders there. The log prints "custom script.json dipakai" and
"custom shots.js dipakai" when the overlay worked.
