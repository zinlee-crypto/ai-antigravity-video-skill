# Boston Molasses Flood 1919 — The Great Molasses Flood

**Title:** "Boston Drowned in Syrup. A 25-Foot Wave Killed 21 People."

**Topic:** The Great Boston Molasses Flood, 15 January 1919 — a giant tank of
the Purity Distilling Company burst in Boston's North End, sending a wave of
molasses through the streets at a reported 35 mph, killing 21 people and
injuring 150. The two-week clean-up left the smell lingering for years, and
in 1925 the court ruled the company to blame: the tank was too thin, and it
leaked.

## Format

- Paper-atlas style, vertical 1080x1920, ~48-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 120 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dashes count as tokens), with captions and
  sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Boston's North
  End: the harbour water on the right, the land on the left, the giant tank
  at Commercial Street, the brown wave sweeping down the street, buildings
  and the firehouse crumbling, rescuers wading waist-deep, and the judge's
  verdict
- `README.md` — this file

## Notes

- The wave height (25 ft) and speed (35 mph) are the commonly cited figures;
  contemporary reports of the height vary from 15 to 40 ft, so both are
  flagged as reported estimates in the sources in `script.json`.
- The tank's contents are described as syrup for wartime alcohol: the
  molasses was fermented to make industrial alcohol for munitions.
- "A warm day after a freezing week" is sourced: temperatures rose from 2 °F
  earlier in the week to over 40 °F on 15 January; a 2016 engineering study
  found the steel too thin and brittle.
- The clean-up took two weeks; residents reported the smell of molasses on
  hot summer days for decades afterwards, so "the smell stayed for years"
  is conservative.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `boston-molasses-flood-1919`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
