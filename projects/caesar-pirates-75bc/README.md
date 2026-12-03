# Caesar Pirates 75 BC — He Told His Kidnappers to Charge More — Then Crucified Them All

**Title:** "He Told His Kidnappers to Charge More — Then Crucified Them All"

**Topic:** Julius Caesar's kidnapping by Cilician pirates in 75 BC — the
25-year-old, sailing to Rhodes to study oratory, was held for ransom for
38 days; he laughed at the 20-talent demand and told the pirates to ask 50,
ordered them about like a captain, made them hear his poems and warned them
he would crucify them; once the ransom was paid he raised a fleet at
Miletus, captured them, and crucified them all, exactly as promised. Told
factually from Plutarch: no invented dialogue, no gore (the crucifixion is
shown only as three plain wooden crosses on a hill, with no figures).

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 119 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the Aegean:
  the Cilician coast of Anatolia across the top, Miletus on the left coast,
  the pirate island mid-sea, Rhodes bottom-right
- `README.md` — this file

## Notes

- The ransom figures (20 talents demanded, 50 offered by Caesar himself)
  and the 38 days of captivity come from Plutarch's Life of Julius Caesar 2,
  via Livius.org; Wikipedia and Britannica agree.
- Plutarch also records that Caesar first had the pirates' throats cut as a
  mercy before crucifixion; that detail is in the sources in `script.json`,
  not in the narration.
- The governor in line 10 is Marcus Junius, governor of Asia, who delayed
  deciding the prisoners' punishment while eyeing their confiscated money;
  Caesar then acted himself.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `caesar-pirates-75bc`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
