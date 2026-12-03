# Operation Paul Bunyan 1976 — The Tree That Nearly Started a War

**Title:** "Two Officers Died Over a Tree. So America Sent an Army to Cut It Down."

**Topic:** Operation Paul Bunyan, August 1976 — two US officers are killed with
axes while trimming a poplar tree in the Korean DMZ, and three days later the
US and South Korea send an army, B-52 bombers, fighter jets, helicopters and
the aircraft carrier USS Midway to cut that one tree down in 42 minutes,
without a single shot fired.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 105 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Korea: the
  peninsula between the Yellow Sea and the East Sea, the crimson DMZ line,
  the Joint Security Area at Panmunjom, the poplar tree between two
  checkpoints, the convoy route, B-52s and helicopters in the sky, and the
  USS Midway offshore
- `README.md` — this file

## Notes

- The tree was about 30 metres / 100 feet tall and blocked the line of sight
  between a UNC checkpoint and an observation post.
- Task Force Vierra: 813 men, 23 vehicles, 16 engineers with chainsaws,
  20 UH-1 helicopters and 7 Cobra attack helicopters, B-52s from Guam with
  F-4 escorts, F-111s, South Korean F-5s and F-86s, USS Midway offshore.
  The tree came down in 42 minutes; no shots were fired; North Korea
  expressed regret the same day and later accepted responsibility.
- "The most expensive tree ever cut down" is emotional framing, not a
  measured cost claim — no dollar figure for the operation is stated.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `coldwar-operation-paul-bunyan-1976`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
