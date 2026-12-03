# Wojtek the Soldier Bear — A Bear Enlisted in the Army — and Carried Shells at Monte Cassino

**Title:** "A Bear Enlisted in the Army — and Carried Shells at Monte Cassino"

**Topic:** Wojtek, the Syrian brown bear adopted by Polish soldiers of the
II Corps in Iran in 1942, officially enlisted as a private of the 22nd
Artillery Supply Company so he could sail with them to Italy, said to
have carried crates of artillery shells at the Battle of Monte Cassino
in May 1944, promoted to corporal, and after the war living at Edinburgh
Zoo until his death in 1963. Told factually: no invented dialogue, no
gore, no glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 105 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Wojtek's
  journey: Iran top-right, Scotland top-left, Italy centre-right with
  Monte Cassino, Egypt bottom-left
- `README.md` — this file

## Notes

- The Monte Cassino shell-carrying is told as the sources tell it: Wojtek
  "is said to have" carried the crates. At least one British eyewitness
  recalled seeing a bear carrying crates, the unit adopted the bear-with-
  shell emblem and promoted him to corporal — but the story is debated,
  and the script does not present it as undisputed fact.
- Wojtek's name means "joyful warrior" in Polish; his rank at the end of
  the war was corporal, and he died at Edinburgh Zoo on 2 December 1963,
  aged 21.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `ww2-wojtek-bear`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
