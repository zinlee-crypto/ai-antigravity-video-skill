# Genghis Khan's Revenge on Khwarazmia — 1218–1221

**Title:** "He Killed One Ambassador. Genghis Khan Erased His Whole Empire."

**Topic:** Genghis Khan's revenge on the Khwarazmian Empire — in 1218 the
governor of Otrar seized a Mongol trade caravan and executed its merchants;
Genghis sent three envoys demanding punishment, and the shah killed one and
shaved the other two. The insult triggered an invasion that destroyed the
empire by 1221: Otrar fell after a five-month siege, Bukhara and Samarkand
fell, and the shah died alone on an island in the Caspian Sea.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 117 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dash counts as a token), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Central Asia:
  the Mongol steppe top-right, Khwarazmia centre-left with Otrar on its
  eastern edge, Bukhara and Samarkand to the south, the Caspian Sea
  bottom-left with the shah's island, and the army route from the steppe
  through Otrar to Samarkand
- `README.md` — this file

## Notes

- The script gives no number for the caravan: sources disagree (450 per
  HistoryNet, 500 in one Wikipedia account), so it just says "a caravan".
- "In two years" rounds the 1219–1221 campaign to about two years; the
  rounding is stated in the sources in `script.json`.
- Genghis held ambassadors "sacred and inviolable" — the script paraphrases
  this as "sacred and untouchable".

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `genghis-khwarazmia-1218`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
