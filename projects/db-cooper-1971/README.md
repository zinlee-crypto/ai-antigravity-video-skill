# D.B. Cooper 1971 — He Jumped Into a Storm With $200,000 — and Was Never Found

**Title:** "He Jumped Into a Storm With $200,000 — and Was Never Found"

**Topic:** D.B. Cooper — on 24 November 1971 a man using the alias Dan
Cooper hijacked Northwest Orient Airlines Flight 305 (Portland to Seattle),
claiming a bomb in his briefcase, demanded $200,000 and four parachutes,
exchanged the 36 passengers for the money in Seattle, ordered the crew to
fly south toward Mexico, and parachuted from the rear of the Boeing 727
into a stormy night over the Pacific Northwest. He was never found. In
1980 a boy found $5,800 of the ransom money on the Columbia River; the
rest was never recovered, and the FBI suspended its NORJAK investigation
in 2016. UNSOLVED MYSTERY: only documented facts are told, unknowns are
marked unknown, and no answer is invented.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 119 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the Pacific
  Northwest: Portland, Seattle, the Columbia River, dark forests, and the
  flight path north to Seattle and south into the storm
- `README.md` — this file

## Notes

- "D.B. Cooper" was a reporter's error — the alias he used was Dan Cooper.
  The script uses "Dan Cooper" for the man and never claims to know his
  real name; the closing line says his name was never real and his fate is
  still unknown.
- The bomb is shown only as a briefcase opened to reveal red sticks and
  wires, matching what the flight attendant reported seeing. No violence
  is shown or described.
- The $5,800 found in 1980 is stated exactly; the script says "the rest
  was never found", which is documented.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `db-cooper-1971`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
