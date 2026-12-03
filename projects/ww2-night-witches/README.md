# Night Witches 1942–1945 — The 588th Night Bomber Regiment

**Title:** "They Cut Their Engines in the Dark — the Germans Called Them Night Witches"

**Topic:** The Night Witches — the all-female Soviet 588th Night Bomber Regiment,
flying wood-and-canvas Po-2 biplanes on night bombing missions from 1942 to
1945. Near the target they cut the engine and glided in silently; the Germans
called them Nachthexen. Over 23,000 sorties, 3,000 tons of bombs, 32 killed,
and more than twenty became Heroes of the Soviet Union.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 119 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the Eastern Front
  at night: a dark sky band with a gold moon, German-held ground to the north
  with a railway and a fuel depot, the front line across the middle, and the
  Soviet airfield to the south; paper Po-2 biplanes fly the route, cut their
  engines, and glide in on the wind
- `README.md` — this file

## Notes

- The script says "no parachutes" for the early war years: the regiment's
  crews did not carry parachutes until 1944 because of bomb weight.
- Hero of the Soviet Union counts vary by source (23 in some, 24 in others —
  18 pilots and six navigators per the National WWII Museum); the script says
  "more than twenty" and the sources note the discrepancy.
- The first combat mission date varies by source (12 June vs 28 June 1942);
  the script says only "nineteen forty-two".

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `ww2-night-witches`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
