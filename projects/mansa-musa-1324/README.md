# Mansa Musa 1324 — He Gave Away So Much Gold, Gold Itself Lost Its Value

**Title:** "He Gave Away So Much Gold, Gold Itself Lost Its Value"

**Topic:** Mansa Musa's hajj of 1324 — the emperor of Mali, ruler of the
richest gold lands on earth, crossed the Sahara with a caravan reported at
sixty thousand strong, camels loaded with gold and servants carrying golden
staffs; in Cairo he gave gold to everyone, officials, scholars and beggars,
and spent so freely that gold itself lost value: before his visit one gold
mithqal bought 25 silver dirhams or more, afterward barely 22. The low
price lingered, felt from Cairo to Europe, until Musa borrowed gold back at
high interest to lift it — and paid it all. Told factually from al-Umari
and the later Mamluk writers: no invented dialogue, no glorification.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 118 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Africa: Mali
  in the west, the Sahara in the middle, Egypt and the Nile on the right,
  the Mediterranean along the top, Mecca off to the east
- `README.md` — this file

## Notes

- The 25-to-22 dirham fall of the gold mithqal is al-Umari's figure,
  written about twelve years after the hajj; later Mamluk writers (Ibn
  Kathir, al-Maqrizi, Ibn Hajar) also record a fall, though they disagree
  on its size.
- The script says the low price "lingered" rather than naming a number of
  years: the popular "twelve years" figure comes from al-Umari alone and
  is disputed by historian Warren C. Schultz on the basis of recorded
  exchange rates. That dispute is stated in the sources in `script.json`.
- The popular "$400 billion richest man ever" figure is unverified (it
  traces to a 2012 website list) and is NOT used anywhere in the video.
- The caravan size (60,000), the 500 gold staffs and the camel loads are
  reported figures from medieval and later accounts, marked as such in the
  sources.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `mansa-musa-1324`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
