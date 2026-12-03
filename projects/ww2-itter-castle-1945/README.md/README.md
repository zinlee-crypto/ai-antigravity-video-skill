# Battle of Castle Itter 1945 — The Day Americans and Germans Fought Together

**Title:** "The Day Americans and Germans Fought Together — Castle Itter, 1945"

**Topic:** The Battle of Castle Itter, 5 May 1945 — three days before the war
in Europe ended, US Lieutenant Jack Lee and his single Sherman tank joined
Wehrmacht Major Josef Gangl, an SS officer who had defected to the Austrian
resistance, and the French VIP prisoners held at Itter Castle in Austria to
defend the castle against an attack by the 17th SS Panzergrenadier Division.
Gangl was killed; American reinforcements arrived and the castle held. Told
factually: no invented dialogue, no gore, no glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~45-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 110 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the Tyrol valley:
  Kufstein in the north, Worgl village, Itter Castle on its hill, the SS attack
  from the south
- `README.md` — this file

## Notes

- Lee is named "Lieutenant Jack Lee" in the script, following Wikipedia; some
  popular accounts call him Captain, a rank he held later.
- The French prisoners included former prime ministers Paul Reynaud and
  Edouard Daladier; the script calls them "France's former leaders".
- Gangl was killed by a sniper while shielding a prisoner (Reynaud) — the
  script says "shielding a prisoner", without naming him.
- The "five to one" odds are a rounded approximation from the reported
  strengths (about 36 defenders against 150–200 SS attackers).
- The war in Europe ended with the German surrender effective 8 May 1945,
  three days after the battle.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `ww2-itter-castle-1945`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
