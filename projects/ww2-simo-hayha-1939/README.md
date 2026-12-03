# Simo Häyhä 1939–1940 — The White Death, the Sniper With No Scope

**Title:** "The White Death — Simo Häyhä, the Sniper With No Scope"

**Topic:** Simo Häyhä, the Finnish sniper of the Winter War (30 November 1939
– 13 March 1940) — a quiet farmer who fought at the Kollaa River in
temperatures down to −40 °C, dressed in white camouflage, using an iron-sighted
Mosin-Nagant with no telescopic scope, and was credited with 505 confirmed
sniper kills in fewer than 100 days. Wounded in the face by a sniper's bullet
in March 1940, he survived. Told factually: no invented dialogue, no gore,
no glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~47-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 118 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the Kollaa front:
  a snowfield under pine forest, the Kollaa River down the middle, the Soviet
  advance from the east, the Finnish line to the west
- `README.md` — this file

## Notes

- The narration uses "Simo" only; the full name Simo Häyhä appears in the
  title and sources (the ä would split under the word-count regex).
- "Five kills a day" is the average from 505 kills in fewer than 100 days
  (rounded approximation); on 21 December 1939 alone he recorded 25.
- The wound came on 6 March 1940 from an explosive bullet that tore his left
  cheek; the script says only "a sniper's bullet tore his face — and he lived".
- The unofficial kill total runs as high as 700 in some accounts; the script
  uses the confirmed 505 figure in the sources and does not state a total
  on screen.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `ww2-simo-hayha-1939`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
