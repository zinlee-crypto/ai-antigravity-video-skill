# Penicillin 1928 — He Forgot to Clean His Lab. The Mould in the Dish Saved Millions.

**Title:** "He Forgot to Clean His Lab. The Mould in the Dish Saved Millions."

**Topic:** The discovery of penicillin — Alexander Fleming at St Mary's
Hospital, London, left his Staphylococcus aureus culture dishes unwashed
before a summer holiday in 1928, returned on 3 September to find one dish
contaminated by a Penicillium mould that had killed the bacteria around it,
named the substance penicillin, published in 1929 to little interest, could
not purify it himself, and saw Florey and Chain at Oxford turn it into a
medicine in 1939–1940 (mice, then humans), sharing the 1945 Nobel Prize.
Told factually: no invented dialogue, no gore, no glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 120 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of London in
  1928: the Thames winding through the city, St Mary's Hospital marked,
  Oxford to the west, and a petri dish that grows mould and clears bacteria
- `README.md` — this file

## Notes

- The "millions of lives saved" claim is a widely cited estimate, marked as
  such in the sources in `script.json` — not a counted figure.
- The mould is identified as Penicillium notatum (now Penicillium rubens)
  in the sources; the script itself only says "a green mould" and
  "penicillin", which is what Fleming observed and named.
- The 1929 paper receiving little interest and Fleming's inability to
  purify penicillin himself are documented in the sources; the script
  states them plainly ("Nobody listened", "He could not purify it").

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `penicillin-1928`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
