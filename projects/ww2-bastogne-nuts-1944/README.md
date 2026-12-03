# Bastogne 1944 — The Siege of Bastogne and the "NUTS!" Reply

**Title:** "Surrounded and Outnumbered, They Answered With One Word: NUTS!"

**Topic:** The Siege of Bastogne, December 1944 — during the Battle of the Bulge
the 101st Airborne Division was surrounded at the crossroads town of Bastogne,
Belgium. On 22 December 1944 the Germans demanded surrender within two hours;
Brigadier General Anthony McAuliffe replied with one word: "NUTS!". The skies
cleared, supplies dropped in, and on 26 December Patton's tanks broke through
and lifted the siege. Bastogne held.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 120 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the Ardennes:
  dark forests, two roads crossing at Bastogne, the 101st rushing in from the
  west, a crimson German ring closing around the town, a white-flag ultimatum,
  the NUTS! reply, supply parachutes over a clearing sky, and Patton's tanks
  breaking through from the south
- `README.md` — this file

## Notes

- "Outnumbered more than two to one" rounds the initial strengths (about
  54,000 Germans vs about 22,800 Americans); the rounding is stated in the
  sources in `script.json`.
- McAuliffe's full written reply was "To the German Commander: NUTS! — The
  American Commander"; Colonel Harper, who delivered it, explained to the
  Germans that in plain English it meant "Go to hell".
- The weather cleared on 23 December, allowing aerial resupply; the script
  says only that the skies cleared and supply planes dropped food and
  ammunition, without tying it to a single day.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `ww2-bastogne-nuts-1944`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
