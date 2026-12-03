# Acoustic Kitty — The CIA's Million-Dollar Spy Cat

**Title:** "The CIA Spent Millions on a Spy Cat. It Caught Zero Secrets."

**Topic:** CIA Project Acoustic Kitty, 1960s — the Directorate of Science &
Technology surgically implants a microphone, a transmitter and an antenna
into a house cat to spy on the Soviets. The cat cannot be trained to do
what spies want, the first field test ends in a taxi, and the project is
cancelled in 1967 with zero secrets collected.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 109 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Washington,
  D.C.: a park near the Soviet embassy on Wisconsin Avenue, the
  surveillance van, the cat with its microphone, transmitter and tail
  antenna, a yellow taxi, and gold coins for the cost
- `README.md` — this file

## Notes

- The cost figure is careful by design: the script says "some say, twenty
  million dollars". The $20 million figure is former CIA officer Victor
  Marchetti's commonly cited estimate, not an official CIA budget figure;
  other accounts cite around $15 million, so sources disagree and the
  figure is an estimate. The disagreement is stated in the sources in
  `script.json`.
- The taxi story is disputed: Marchetti said the cat was hit and killed by
  a taxi on its first field test outside the Soviet embassy in Washington,
  D.C.; former Office of Technical Service director Robert Wallace said
  the equipment was removed and the cat lived a long and happy life. The
  script therefore says "reportedly" and gives both versions across lines
  9 and 10.
- The project was cancelled in 1967; the CIA's closing memo said cats
  could be trained to move short distances but the technique would not be
  practical. The files were declassified in 2001.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `coldwar-acoustic-kitty`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
