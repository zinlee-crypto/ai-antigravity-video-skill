# Alesia 52 BC — Caesar Built Two Walls at Once

**Title:** "Caesar Built Two Walls at Once — One to Cage an Army, One to Stop Its Rescue."

**Topic:** The Siege of Alesia, 52 BC — Vercingetorix falls back to the
hill fort of Alesia with his army, Caesar refuses a frontal assault and
builds two rings of fortification instead: an inner wall to cage the city
in, an outer wall to hold off the relief army. Vercingetorix's riders
summon a great relief force, it attacks from outside while the garrison
sallies from inside, the relief breaks, and Vercingetorix surrenders.
Told neutrally and factually: no invented dialogue, no gore, no
glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 107 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Alesia: the
  hill fort at the centre, two rivers on either side, the inner gold wall
  ring closing around the hill, the outer gold ring facing the country,
  Roman camps between the rings
- `README.md` — this file

## Notes

- The wall lengths (about 18 km inner, about 21 km outer), the 80,000 men
  inside Alesia and the roughly 250,000-strong relief army are Caesar's
  own figures from his Commentaries, as reported by Britannica and Ancient
  Origins; modern estimates of the relief army are lower (see sources in
  `script.json`). Britannica's modern conversions are 16.7 km and 21.3 km.
- The starvation of the expelled civilians is not shown or spoken; the
  video stays on the engineering and the battle.
- Vercingetorix's surrender is shown as laying down his arms, not as a
  humiliation scene.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `alesia-52bc`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
