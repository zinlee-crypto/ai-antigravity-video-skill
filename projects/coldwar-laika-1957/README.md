# Cold War — Laika, 1957 (Sputnik 2)

**Title:** "A Stray Dog Was the First Traveller in Space — and She Was Never
Meant to Come Home"

**Topic:** Laika the dog aboard Sputnik 2 — the first living creature to orbit
Earth, launched 3 November 1957 in the Space Race. She was a stray from the
streets of Moscow, and the mission was one-way from the start: no return was
never planned. She died of overheating within hours, but the world was told
she had lived for days; the truth stayed hidden for 45 years, until 2002.

## Format

- Paper-atlas style, vertical 1080x1920, ~43–48-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue, no gore, no glorification
  of any side
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 119 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment sky: gold stars above, a
  big Earth below with Moscow and Baikonur marked, a dashed crimson orbit
  looping around it, Laika the paper dog and the Sputnik 2 capsule
- `README.md` — this file

## Notes

- "Sputnik Two" is spoken for Sputnik 2; the launch date (3 November 1957)
  and the 45-year gap to the 2002 revelation are both sourced.
- The "she lives on" newspaper in shot S09 represents the Soviet reports that
  left the world believing Laika survived for days; no specific newspaper is
  named or quoted.
- No return was ever planned and her death was certain from the start — the
  planned poisoned final meal after about a week never happened, because she
  died of overheating within hours.

## Render notes

- Render in GitHub Actions, workflow_dispatch style `paper-atlas`, with name
  `coldwar-laika-1957`.
- Never render locally, never upload to any public host without Febry's
  explicit permission.
