# Berlin Wall 1989 — One Misread Sentence Brought Down the Wall

**Title:** "One Misread Sentence Brought Down the Berlin Wall — 9 November 1989"

**Topic:** The fall of the Berlin Wall, 9 November 1989 — East German
spokesman Günter Schabowski was handed a note about new travel rules just
before a press conference; the rules were meant to start the next day, with
papers, but when a reporter asked when they took effect he answered, as far
as he knew, effective immediately, without delay. Crowds flooded the
checkpoints that night, the guards at Bornholmer Street opened the gates,
and the wall that had divided Berlin for 28 years fell. The quoted words
are Schabowski's documented reply, not invented dialogue.

## Format

- Paper-atlas style, vertical 1080x1920, ~43–48-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 118 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of divided Berlin:
  West Berlin on the left, East Berlin on the right, the Wall down the
  middle, the Brandenburg Gate at its heart and the Bornholmer Street
  crossing at the top
- `README.md` — this file

## Notes

- The exact time the Bornholmer Street gate opened is reported as about
  22:45 by some accounts and 23:30 by others; the narration says only
  "that night", noted in the sources in `script.json`.
- The wall stood 28 years, 2 months and 28 days; the narration rounds this
  to "twenty-eight years".

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `coldwar-berlin-wall-1989`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
