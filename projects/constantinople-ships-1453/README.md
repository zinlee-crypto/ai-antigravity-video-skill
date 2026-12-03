# Constantinople Ships 1453 — Seventy Ships Over a Hill

**Title:** "The Chain Stopped His Fleet. So He Sailed Seventy Ships Over a Hill."

**Topic:** The Fall of Constantinople, 1453 — told through the ships hauled
overland: a great iron chain bars the Golden Horn, so Mehmed II has about
seventy ships dragged on greased logs over the hill behind Galata and into
the harbour behind the chain on 22 April 1453. The city falls on 29 May 1453
and Constantine XI dies fighting.

This is a fresh standalone video. The older `constantinople-1453` video told
the cannon story (Orban's great bombard); this one centres on the
ships-over-land feat, with the cannon only in one line.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 120 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Constantinople:
  the city peninsula between the Golden Horn (north) and the Sea of Marmara
  (south), the Bosphorus on the right edge, Galata across the Horn, the
  triple gold Theodosian Walls on the west, the great chain across the Horn's
  mouth, the green hill behind Galata, and the overland ship route on
  greased logs
- `README.md` — this file

## Notes

- The ship count is rounded to "seventy" in the narration; the sources in
  `script.json` give the range 67–72 and flag the rounding.
- The great bombard appears only in line 10 ("His great cannon shook the
  walls") — the ships are the star of this video.
- Night shot S08 darkens the map with a translucent overlay and adds a
  moon and stars above the map; no other shot is darkened.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `constantinople-ships-1453`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
