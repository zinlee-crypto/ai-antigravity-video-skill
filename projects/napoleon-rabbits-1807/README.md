# Napoleon Rabbits 1807 — Napoleon Conquered Europe. Then a Thousand Rabbits Beat Him.

**Title:** "Napoleon Conquered Europe. Then a Thousand Rabbits Beat Him."

**Topic:** Napoleon's rabbit hunt, summer 1807 — after the Treaties of
Tilsit, his chief of staff Berthier arranged a celebratory hunt in a park
outside Paris, but the rabbits were tame hutch rabbits, unfed, who
mistook the emperor's party for their keepers bringing cabbage and
charged him until he fled to his carriage. Told lightly and playfully,
but factually: no invented dialogue, no gore, no glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 107 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the park
  outside Paris: a green field ringed with cages, the imperial carriage,
  and the rabbit swarm
- `README.md` — this file

## Notes

- The rabbit count follows the ONLY source, General Thiébault's memoirs:
  "a thousand" rabbits ("not a rabbit of the thousand was wanting").
  Popular retellings say 3,000 — the script uses one thousand and the
  sources flag the discrepancy.
- The hunt is dated to the summer of 1807, after the Treaties of Tilsit,
  as in the popular retellings; Thiébault's memoir itself does not give a
  month.
- The script does NOT claim any rabbit got inside the carriage — the
  memoir does not support that. It says only that Napoleon fled to his
  carriage and the rabbits followed.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `napoleon-rabbits-1807`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
