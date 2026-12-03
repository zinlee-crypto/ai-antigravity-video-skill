# Columbus Map 1492 — He Shrank the Earth by a Quarter

**Title:** "Columbus Shrank the Earth by a Quarter — and Found a New World"

**Topic:** Christopher Columbus's geographical miscalculation — he read
al-Farghani's 56⅔ miles per degree as short Italian miles instead of the
longer Arabic mile, shrinking the Earth by about a quarter, and followed
Marinus of Tyre in stretching Asia eastward, so he reckoned Japan only
2,400 nautical miles from the Canaries instead of the real 10,600. He
sailed on 3 August 1492 with the Nina, the Pinta and the Santa Maria,
made landfall on 12 October 1492 in the Bahamas, and died in 1506 still
believing he had found Asia. Told light and playful, but factual: no
invented dialogue, no glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~48-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 121 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the Atlantic:
  Europe top-left, Asia stretched east on the right, Cipangu (Japan as
  Columbus imagined it) far too close to Europe, the Canary Islands and
  the Bahamas
- `README.md` — this file

## Notes

- The "everyone knew the Earth was round" line is deliberate: the flat-Earth
  story is a 19th-century myth popularized by Washington Irving's 1828
  biography. Educated Europeans in 1492 knew the Earth was spherical; the
  argument was about its size.
- The 2,400 vs 10,600 nautical-mile figures are the commonly cited
  estimates; other reconstructions put Columbus's figure near 3,000
  nautical miles. The sources in `script.json` flag this.
- Ship names are spelled without accents in the narration ("Nina",
  "Santa Maria") so captions and word timings match cleanly.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `columbus-map-1492`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
