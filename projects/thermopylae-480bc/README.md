# Thermopylae 480 BC — Seven Thousand Greeks Held a Narrow Pass for Three Days

**Title:** "Seven Thousand Greeks Held a Narrow Pass for Three Days. Then One Man Betrayed Them."

**Topic:** The Battle of Thermopylae, 480 BC — Xerxes' Persian invasion of
Greece, the allied Greek force of about 7,000 men (including 300 Spartans)
under Leonidas holding the narrow pass, three days of battle, the betrayal
by Ephialtes who showed the Persians the hidden Anopaea path around the
mountains, and the last stand on the hill. Told neutrally and factually:
no invented dialogue, no gore, no glorification of any side. The script
never claims only 300 Greeks fought — the 300 Spartans stood among
thousands of allies.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 115 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Thermopylae:
  the Kallidromos mountains west, the Gulf of Malia east, the narrow pass
  between them, the Anopaea path looping over the mountains, and the
  last-stand hill at the south
- `README.md` — this file

## Notes

- The "seven thousand" Greek force and the "eleven hundred" allies in the
  last stand follow Herodotus via Britannica/Wikipedia: about 7,000 allies
  in total, and a rear guard of 300 Spartans, 700 Thespians and 400 Thebans
  (plus helots).
- No Persian army size is stated in the narration: ancient sources inflate
  it into the millions, modern estimates run 40,000–300,000 (see sources
  in `script.json`).
- The "three days" are the three days of battle; the Greeks held the pass
  for seven days in total including the waiting days.
- Ephialtes' betrayal is told as Herodotus reports it.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `thermopylae-480bc`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
