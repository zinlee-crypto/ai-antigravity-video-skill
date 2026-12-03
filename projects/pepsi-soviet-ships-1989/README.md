# Pepsi Soviet Ships 1989 — Pepsi Traded Soda for Warships

**Title:** "Pepsi Traded Soda for Warships — and Briefly Owned a Navy"

**Topic:** The Pepsi–Soviet barter deals, 1972–1990 — Pepsi becomes the
first American soft drink sold in the Soviet Union, the ruble cannot be
traded so Moscow pays in Stolichnaya vodka, Russians drink a billion
servings a year, and in 1989 the Soviets pay in warships instead:
seventeen submarines, a cruiser, a frigate and a destroyer, sold for
scrap. Told light and playful, but factual: no invented dialogue, no
glorification of any side.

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
  America top-left, the Soviet Union top-right, the ocean between them
- `README.md` — this file

## Notes

- The $3 billion figure belongs to the **separate 1990 deal** (valued at
  more than $3 billion over the next decade), not to the 1989 ships deal.
  The script keeps them in separate lines (11 vs 6–9).
- The "sixth-largest navy" line is told as a **joke, not a fact**: the
  claim is a myth (17 submarines and three warships would not have ranked
  in the top 25 navies), and Pepsi never commanded a fleet — it acted as a
  middleman and the ships went straight to scrap.
- The 17 submarines were priced at $150,000 each; the ships were
  decommissioned and obsolete.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `pepsi-soviet-ships-1989`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
