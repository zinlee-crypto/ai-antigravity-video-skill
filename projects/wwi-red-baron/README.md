# WWI — The Red Baron (Manfred von Richthofen)

**Title:** "The Deadliest Pilot in the Sky Was Only Twenty-Five — The Red Baron"

**Topic:** Manfred von Richthofen, "The Red Baron" — the most feared fighter
pilot of World War I, officially credited with 80 aerial victories, killed at
age 25 on 21 April 1918 near the Somme. The video does not assign the fatal
shot: Captain Roy Brown was officially credited, but whether the bullet came
from the air or from Australian ground fire is still debated.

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
- `shots.js` — 12 shots S01–S12, one shared parchment map of the Western Front:
  Belgium top, France below, the Somme river diagonal, the dashed front line,
  Vaux-sur-Somme where the red triplane fell, and the German airfield
- `README.md` — this file

## Notes

- The line "though most kills came before it" reflects that most of
  Richthofen's 80 victories were scored in Albatros fighters; the red Fokker
  Dr.I triplane only became his legend late in his career.
- The "eighty victories" tally in shot S04 draws 40 tally marks in two rows
  as a stylised count, not a literal one-by-one record.
- The death is told only as "he was shot down" with the killer left open, per
  the sources: the question has not been conclusively answered.

## Render notes

- Render in GitHub Actions, workflow_dispatch style `paper-atlas`, with name
  `wwi-red-baron`.
- Never render locally, never upload to any public host without Febry's
  explicit permission.
