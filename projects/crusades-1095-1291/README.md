# Crusades 1095–1291 — One Speech Started Two Hundred Years of War

**Title:** "One Speech Started Two Hundred Years of War — The Crusades"

**Topic:** The Crusades, 1095–1291 — Pope Urban II's call at Clermont, the
two-thousand-mile march, the capture of Jerusalem in 1099, the four crusader
states, Saladin's recapture of Jerusalem in 1187, Richard the Lionheart's
Third Crusade, and the fall of Acre in 1291. Told neutrally and factually:
no invented dialogue, no gore, no glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 107 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the medieval
  Mediterranean: western Europe top-left, the sea in the middle, Anatolia
  and Constantinople upper-right, the Levant coast lower-right with
  Jerusalem inland and Acre on the coast
- `README.md` — this file

## Notes

- This is a NEW paper-atlas version. An older ffmpeg-assembled anime-stills
  Crusades short exists from 2026-12-02 and is untouched; its upload is still
  on hold.
- The 1099 capture is told only as "they reached Jerusalem — and took it";
  no massacre or gore detail is shown or spoken.
- The "two thousand miles" march is a rounded approximation, stated as such
  in the sources in `script.json`.
- The "nine crusades" count follows the traditional numbering of the major
  crusades to the Holy Land, 1095–1291.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `crusades-1095-1291`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
