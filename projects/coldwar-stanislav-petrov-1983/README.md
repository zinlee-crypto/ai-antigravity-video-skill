# Stanislav Petrov 1983 — The Computer Said Attack. One Man Said No

**Title:** "The Computer Said Attack. One Man Said No — and Saved the World."

**Topic:** Stanislav Petrov and the 1983 Soviet nuclear false alarm — on
26 September 1983 the Oko early-warning system at Serpukhov-15 reported
five US missiles heading for the Soviet Union; Lieutenant Colonel Petrov,
the officer on duty, judged it a false alarm (the system was new, a real
first strike would bring far more than five missiles, and ground radar
showed nothing) and reported it as a false alarm instead of an attack.
Sunlight on high-altitude clouds had fooled the satellites. Told factually:
no invented dialogue, no gore, no glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~43–48-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 118 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map: the United States
  on the left, the Soviet Union on the right, a crimson missile arc over the
  Arctic, and the Serpukhov-15 bunker by Moscow
- `README.md` — this file

## Notes

- "Hundreds, not five" is a rounded approximation of the expected scale of
  a first strike, stated as such in the sources in `script.json`.
- Accounts differ on whether Petrov notified his superiors at all after
  concluding the detections were false; the narration follows the widely
  reported version that he reported it as a false alarm, and the sources
  note the difference.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `coldwar-stanislav-petrov-1983`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
