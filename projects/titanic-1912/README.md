# The Sinking of the Titanic — 1912

**Title:** "Seven Warnings, Twenty Lifeboats, One Iceberg — The Night the Titanic Sank."

**Topic:** The sinking of RMS Titanic on the night of 14–15 April 1912 — a
chain of small decisions in one night: seven ice warnings received, the ship
still racing at about 22 knots through the dark, the iceberg struck at 23:40,
a ship built to survive four flooded compartments, only twenty lifeboats for
more than 2,200 souls, many launched half empty. She sank at 02:20; the
Carpathia rescued 710 survivors.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 115 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dash counts as a token), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the North
  Atlantic: the ice field at the top, the liner's route from Southampton to
  New York, the iceberg waiting on it, lifeboats around the sinking liner,
  and the Carpathia racing in after the ship is gone
- `README.md` — this file

## Notes

- "Fifteen hundred lives" is a rounded estimate: deaths are given as
  1,490–1,635. The rounding is stated in the sources in `script.json`.
- The script avoids the five-vs-six flooded compartments dispute in the
  sources: it only states the agreed design limit (four flooded compartments).
- The Californian's warning is not named in the script; the sources note it
  reached the Titanic less than an hour before the collision but was not
  passed to the captain.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `titanic-1912`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
