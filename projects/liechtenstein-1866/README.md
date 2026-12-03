# Liechtenstein 1866 — The Army That Came Home Bigger

**Title:** "Liechtenstein Sent 80 Soldiers to War. 81 Came Home."

**Topic:** The Austro-Prussian War, 1866 — tiny Liechtenstein sent 80 men to
guard a mountain pass on the Italian border. The war was already decided at
Königgrätz (3 July 1866) before they arrived, so they saw no fighting, fired
no shots, and lost no men. They marched home to Vaduz and counted 81 — an
extra man had joined them. Two years later, in 1868, the prince disbanded
the army for good, and Liechtenstein has had no army since.

## Format

- Paper-atlas style, vertical 1080x1920, ~47-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 115 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dashes count as tokens), with captions and
  sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the Alps:
  Vaduz and its castle at the bottom of the valley, two snowy peaks guarding
  the pass at the top, Italy beyond the pass, the Tyrol below, and the crimson
  march route running Vaduz → pass → Vaduz
- `README.md` — this file

## Notes

- Prince Johann II (not Johann I) placed the contingent at the Confederation's
  disposal, only to defend German territory in the Tyrol; he refused to have
  his men fight other Germans.
- The pass is named only as "a mountain pass" in the narration because
  sources disagree: some say the Brenner Pass, others the Stilfser Joch
  (Stelvio Pass). Both tellings are recorded in the sources in `script.json`.
- The 81st man's identity is disputed and unverified — Wikipedia says an
  Italian military liaison, popular retellings say an "Italian friend", others
  say an Austrian liaison officer — so the narration says "some say" and the
  sources record the dispute.
- The narration spells the battle "Koniggratz" (no umlaut) so the word count
  and caption checks stay ASCII-clean; the proper spelling Königgrätz is
  used in the sources and on screen.
- "Almost its whole army": 80 men marched out while a reserve of 20 stayed
  behind in Liechtenstein.
- The wine detail comes from War History Online via We Are the Mighty: the
  men "sat in the beautiful mountains, drink wine and beer, smoke a pipe
  and take it easy."

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `liechtenstein-1866`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
