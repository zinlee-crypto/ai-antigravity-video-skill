# Empty City — Zhuge Liang — The Empty City: One Song Turned Away an Army

**Title:** "The Empty City: One Song Turned Away an Army — Zhuge Liang, 228"

**Topic:** Zhuge Liang's Empty City Stratagem at Xicheng in 228 CE, during
the Three Kingdoms period — with the city nearly undefended after his troops
were sent to move grain, Zhuge Liang opened the gates, silenced the drums,
and sat on the wall playing his zither while Sima Yi's army approached; Sima
Yi, judging so careful a commander would never gamble, suspected a trap and
withdrew. The story is told as the celebrated tale from the 14th-century
novel Romance of the Three Kingdoms — it is not a documented historical
event, and the video says so ("as the tale is told"). No gore, no
glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 117 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Xicheng: the
  walled city on a plain, the road running north to the Wei army, forested
  hills in the north, and a grain road running south
- `README.md` — this file

## Notes

- Zhuge Liang (181–234) was a real historical figure, chancellor of Shu Han;
  the Empty City episode itself comes from Luo Guanzhong's Romance of the
  Three Kingdoms, chapter 95, and is absent from Chen Shou's Records of the
  Three Kingdoms — stated in the sources in `script.json`.
- The army figures in the tale (about 2,500 men left in the city, 150,000
  under Sima Yi) are the novel's figures, not documented history; the video
  speaks only of "a hundred fifty thousand men" and flags the figure in the
  sources.
- The year 228 is the novel's setting for the episode, during Zhuge Liang's
  first Northern Expedition after the loss of Jieting.
- "A careful man never gambles" is a paraphrase of Zhuge Liang's reasoning
  as the tale tells it, not a quoted historical remark.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `empty-city-zhuge-liang`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
