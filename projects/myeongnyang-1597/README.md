# Myeongnyang 1597 — Thirteen Ships Against One Hundred Thirty-Three

**Title:** "Thirteen Ships Against One Hundred Thirty-Three — and the Strait Itself Fought Back."

**Topic:** The Battle of Myeongnyang, 1597 — after the Korean fleet is
shattered at Chilcheollyang, Admiral Yi Sun-sin is given back command
with twelve ships; a thirteenth joins him. He chooses the narrow, roaring
Myeongnyang Strait, whose currents run ten knots and turn every three
hours. On the 16th day of the 9th lunar month, 133 Japanese warships sail
in; the current turns, the great ships collide, Yi's cannons fire, and 31
Japanese ships are destroyed with no Korean ship lost. Told neutrally and
factually: no invented dialogue, no gore, no glorification of any side.
No turtle ships appear — none were left at Myeongnyang.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 110 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the
  Myeongnyang Strait: Jindo Island south-west, the Korean mainland
  north-east, the narrow strait between them, the Korean line of thirteen
  ships across it, and the Japanese fleet entering from the south
- `README.md` — this file

## Notes

- The battle date is the 16th day of the 9th lunar month, 1597, which is
  26 October 1597 in the Gregorian calendar (see sources in `script.json`).
- The 133 Japanese warships are Yi's own count; other accounts give more
  than 200 ships, or about 330 including logistical support ships. The
  script states the warship count only.
- The 31 destroyed Japanese ships are Yi's diary count; no Korean
  warships were lost.
- The thirteen Korean ships were panokseon warships. Turtle ships are
  deliberately not mentioned: all had been lost at Chilcheollyang.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `myeongnyang-1597`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
