# Constantinople 1453 — Fall of Constantinople

**Title:** "Constantinople's Walls Had Never Fallen. Then a Twenty-One-Year-Old Brought a Cannon."

**Topic:** The Fall of Constantinople, 1453 — Mehmed II, aged 21, besieges the city,
Orban's great bombard, the seventy ships hauled overland into the Golden Horn,
the walls fall on 29 May 1453 and Constantine XI dies fighting.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 116 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Constantinople:
  the city peninsula between the Golden Horn (north) and the Sea of Marmara
  (south), the Bosphorus on the right edge, Galata across the Horn, the triple
  gold Theodosian Walls on the west, the Ottoman camp outside the walls, and
  the overland ship route over the hill behind Galata
- `README.md` — this file

## Notes

- The script rounds the modern army estimates (Ottoman 50,000–80,000 vs
  about 7,000–8,000 defenders) to "seventy thousand" vs "eight thousand";
  the rounding is stated in the sources in `script.json`.
- The Theodosian Walls are described only as built in the 5th century and
  having protected the city for centuries — no "800 years" claim.
- Line 2 caps were fixed during authoring: the approved plan's caps
  "MEET *MEHMED | TWENTY-ONE *YEARS OLD" starred two words (MEHMED, YEARS)
  that are not spoken in the line. The file uses
  "THAT WAS *CONSTANTINOPLE | *TWENTY-ONE YEARS OLD" instead; the narration
  line itself is unchanged.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `constantinople-1453`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
