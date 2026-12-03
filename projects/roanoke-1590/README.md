# Roanoke 1590 — The Lost Colony

**Title:** "Roanoke: 115 People Vanished. The Only Clue Was a Single Word."

**Topic:** The Lost Colony of Roanoke — 115 English settlers landed on
Roanoke Island in 1587, their governor John White sailed home for
supplies, war with Spain kept him away for three years, and when he
returned in 1590 the settlement was empty. The only clues: "CROATOAN"
carved in a post and "CRO" in a nearby tree, with no cross — the
prearranged sign of danger. An unsolved mystery: the video presents only
what is documented and never invents an answer.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 120 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the Atlantic:
  England top-left, the ocean in the middle, the North Carolina coast on
  the right, Roanoke Island just off the coast, Croatoan Island to the
  south; the voyage out, the Armada blocking the way home, the empty
  palisade, the carved post and tree, the missing cross, the storm that
  stopped the search, and a question-mark seal
- `README.md` — this file

## Notes

- The settler count is commonly given as 115 (90 men, 17 women, 9
  children per Colonial Williamsburg; estimates range 112–121 per
  Wikipedia); the range is stated in the sources in `script.json`.
- White returned on 18 August 1590; the script says only "fifteen
  ninety". The Spanish Armada sailed in 1588, shown on the ribbon in
  shot S04.
- The fate of the colonists is unknown — no bodies were found, the
  buildings showed no sign of burning, and no conclusive evidence has
  ever been found. The script ends on that: "no one knows why."
- White's belief that the colonists "had moved in peace" is presented as
  his interpretation of the missing cross, not as a fact.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `roanoke-1590`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
