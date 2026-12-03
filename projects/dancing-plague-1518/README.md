# Dancing Plague 1518 — A Whole City Danced Until It Dropped. And Nobody Knows Why.

**Title:** "A Whole City Danced Until It Dropped — And Nobody Knows Why."

**Topic:** The dancing plague of Strasbourg, July–September 1518 — Frau
Troffea began dancing in the street and could not stop, dozens joined
within a week, hundreds by August, the city first banned music then hired
musicians and built stages, and the mania only ended in September. The
cause is still unknown. Told lightly and playfully, but factually: no
invented dialogue, no gore, no glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 105 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Strasbourg:
  the old town, the cobbled street, the Rhine, the cathedral, dancers,
  stages, and the timeline from July to September
- `README.md` — this file

## Notes

- No death count is given anywhere in the script. Later accounts claim up
  to 15 deaths a day, but contemporary Strasbourg sources mention no
  fatalities and the toll is disputed — so the script says only that some
  "danced until they dropped from exhaustion".
- "Hundreds" at the peak is an approximation within the sourced range of
  50 to 400 dancers by August.
- The cause is presented as an honest mystery: ergot fungus in rye bread,
  stress-induced mass hysteria (the most widely accepted theory, after
  John Waller), and religious mania around St. Vitus are all named, and
  none is picked as fact.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `dancing-plague-1518`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
