# Agincourt 1415 — Mud Against Knights

**Title:** "Six Thousand Englishmen in the Mud Broke an Army Five Times Their Size."

**Topic:** The Battle of Agincourt, 25 October 1415 (Saint Crispin's Day),
Hundred Years' War — Henry V's small, mostly longbow English army defeats
a much larger French army on a rain-soaked ploughed field between two woods.
Sharpened stakes break the French cavalry; armoured knights sink in thick
mud; French losses run to thousands, English losses to only hundreds.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue, no gore

## Files

- `script.json` — 12 lines, 120 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the field at
  Agincourt: the open ploughed field between the Wood of Tramecourt (west)
  and the Wood of Agincourt (east), mud patches across the middle, the
  French host at the north end, the English line and its row of sharpened
  stakes at the south end
- `README.md` — this file

## Notes

- All army sizes and casualty figures are modern estimates and vary by
  source — the sources in `script.json` flag this. The narration rounds
  them to "six thousand" vs "thirty thousand" and says "perhaps thirty
  thousand"; the records-based lower estimate for the French (about 12,000,
  Anne Curry) is noted in the sources.
- "Sixty pounds of steel" follows EBSCO ("more than sixty pounds of steel
  armour").
- No blood or gore is shown: fallen knights are drawn as paper figures
  lying flat, and French losses are shown as fallen banners and crowns.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `agincourt-1415`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
