# The Assassination of Grigori Rasputin — 1916

**Title:** "They Poisoned, Shot, and Drowned Rasputin — But the Famous Story Is Mostly a Lie."

**Topic:** The murder of Grigori Rasputin on the night of 16–17 December 1916
(Julian calendar; 29–30 December Gregorian) at Prince Felix Yusupov's Moika
Palace in St Petersburg. The famous story — poisoned cakes and wine, then
bullets, then the frozen river — comes from Yusupov's own memoirs, published
a decade later. The autopsy found no poison, and a modern forensic review
argues a contact gunshot wound to the forehead killed him before he ever
reached the river.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue, no gore detail

## Files

- `script.json` — 12 lines, 119 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dash counts as a token), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Russia: the land
  fills the top, the Nevka River runs along the bottom, the Moika Palace
  stands at St Petersburg. The legend is staged as a tale (cakes, starbursts,
  ice shards), then answered by the autopsy report and a forensic timeline
- `README.md` — this file

## Notes

- Legend vs documented fact is the point of the video: lines 5–7 present
  Yusupov's version as legend ("the legend says", "so the story goes");
  lines 8–10 present the documented challenges (no poison at autopsy; the
  forensic review's forehead-wound finding). The distinction is also spelled
  out in the sources in `script.json`.
- The contemporary autopsy did report drowning, which the modern forensic
  review disputes — the script says the drowning is "mostly one man's tale"
  rather than claiming it never happened.
- Dates: 30 December 1916 is the Gregorian date; the murder happened on
  16–17 December by the Julian calendar then in use in Russia.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `rasputin-1916`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
