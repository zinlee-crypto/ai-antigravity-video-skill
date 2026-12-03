# Operation Mincemeat 1943 — A Dead Man Fooled Hitler

**Title:** "A Dead Man Fooled Hitler — Operation Mincemeat, 1943"

**Topic:** Operation Mincemeat, April–July 1943 — British intelligence dressed
the body of Glyndwr Michael, a homeless Welshman, as Royal Marines officer
"Major William Martin", planted fake letters on him suggesting the Allies
would invade Greece and Sardinia instead of Sicily, and set the body adrift
off Huelva, Spain. The Germans believed the letters, moved troops away from
Sicily, and the Allies landed in Sicily on 10 July 1943. Told factually: no
invented dialogue, no gore, no glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~47-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 116 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the western
  Mediterranean: England top-left, Spain down the left, Sardinia and Sicily
  lower-right, Greece upper-right, North Africa along the bottom
- `README.md` — this file

## Notes

- The body was found by a fisherman off Huelva on 30 April 1943 and buried
  with full military honours; Glyndwr Michael's name was only added to the
  grave in 1997.
- The fake letters were between two British generals (Nye to Alexander) and
  pointed to Greece and Sardinia, with Sicily as a diversion.
- The script says the Allies "landed in Sicily" on 10 July 1943 (Operation
  Husky); the landings began the night of 9–10 July.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `ww2-mincemeat-1943`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
