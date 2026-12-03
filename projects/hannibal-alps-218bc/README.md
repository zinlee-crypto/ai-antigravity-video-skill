# Hannibal Crosses the Alps, 218 BC

**Title:** "Rome Thought the Alps Would Stop Him. Hannibal Brought Elephants."

**Topic:** Hannibal's crossing of the Alps in 218 BC, at the start of the
Second Punic War: the Carthaginian general marches his army overland from
Spain, ferries his war elephants across the Rhone on rafts, climbs through
snow, ice and ambush in the Alpine passes, and comes down into Italy — then
smashes Rome's legions at the Trebia within weeks.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 120 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the western
  Mediterranean: Spain bottom-left, Gaul top-centre, the Rhone river, the
  Alps as a wall of white peaks, and Italy with the Po Valley to the right;
  the march route runs Cartagena → Rhone → Alps → Po Valley
- `README.md` — this file

## Notes

- Army figures follow Polybius as reported by Dickinson College
  Commentaries: 38,000 infantry, 8,000 cavalry and 37 war elephants at the
  Alps; Polybius says Hannibal entered Italy with 20,000 infantry and 6,000
  cavalry, about 43% lost from the Rhone onward, which the script rounds to
  "nearly half his army gone". Other summaries put the loss at about a third
  (Dickinson) or a quarter (Britannica Kids) — ancient and modern estimates
  vary, and the rounding is stated in the sources in `script.json`.
- The Alpine crossing took roughly two weeks per Polybius (about nine days
  up, six down); the script's "fifteen days" is that rounded total.
- "Most of his elephants were gone" follows Dickinson ("most of his
  irreplaceable elephants" lost); the exact route through the Alps is still
  debated by historians and is not claimed in the script.
- Trebia was fought in December 218 BC, weeks after Hannibal reached Italy;
  Dickinson reports 30,000 freezing Roman soldiers lured into an ambush.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `hannibal-alps-218bc`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
