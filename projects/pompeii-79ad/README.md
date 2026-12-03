# Pompeii 79 AD — Eruption of Vesuvius

**Title:** "Pompeii: The City That Vanished in a Single Day — and Was Found Frozen in Time."

**Topic:** The eruption of Mount Vesuvius in 79 AD — a busy Roman city buried
under ash and pumice within hours, preserved by the ash, forgotten for
nearly seventeen centuries, and dug up again from 1748. Told through
Pliny the Younger's eyewitness account: the pine-tree cloud, the falling
ash, the burning wind that swept the city before dawn.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 120 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the Bay of
  Naples: the sea in the west, the Italian coast on the right, Vesuvius
  inland, Pompeii at its foot near the shore, Herculaneum and Naples to
  the north, Misenum watching from across the bay; smoke column, falling
  ash, pyroclastic surge, buried town, timeline 79–1748, and the diggers
  of 1748
- `README.md` — this file

## Notes

- This is a fresh paper-atlas version. An older Pompeii Short (anime
  stills, 2026-12-02) already exists; this one stands on its own with its
  own title and script and is not copied from it.
- The eruption date is given only as "seventy-nine" in the narration. The
  traditional date is 24 August 79 AD (from Pliny the Younger's letters),
  but some scholars argue for October; the dispute is stated in the
  sources in `script.json`.
- "Seventeen centuries" is a rounding of the 1,669 years from 79 AD to
  1748; the rounding is stated in the sources.
- Pompeii was buried under ash and pumice, not lava — the script says
  only "ash". Population estimates run about 10,000–20,000, so the script
  says only "thousands of lives". The total death toll is unknown
  (about 1,044 victims found at Pompeii), so no death count is spoken.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `pompeii-79ad`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
