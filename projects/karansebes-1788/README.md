# Karánsebes 1788 — An Army Defeated Itself Before the Enemy Arrived

**Title:** "An Army Defeated Itself Before the Enemy Arrived — Karánsebes, 1788"

**Topic:** The Karánsebes incident, night of 21–22 September 1788, during the
Austro-Turkish War of 1788–1791 — Austrian troops fired on each other in the
dark near Karánsebes (now Caransebeș, Romania) after a drunken quarrel over
schnapps and a false alarm of Turks, and the Ottomans walked into the town
two days later without a fight. The tale is told as the famous story: the
details are disputed by historians, and no precise death toll is stated
anywhere in the video. No gore, no glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 120 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the country
  around Karánsebes: the Timiș River winding past the town, the Austrian
  camp west of the river, forested hills in the north-east, and the Ottomans
  far to the south-east
- `README.md` — this file

## Notes

- The "hundred thousand" army size is the traditional narrative's
  approximate figure, flagged as an estimate in the sources in `script.json`.
- Casualty figures are disputed (150 to 10,000 killed or wounded in the
  sources) — the video deliberately states no death toll.
- The earliest detailed accounts of the incident appeared decades later, so
  the video frames the schnapps quarrel, the "Halt! / Allah!" confusion and
  the panic as "the story goes", per the sources in `script.json`.
- The emperor's fall from his horse by the creek is shown only as a tipped
  figure and a horse, with no injury detail.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `karansebes-1788`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
