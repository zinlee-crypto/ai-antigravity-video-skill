# Attack of the Dead Men 1915 — The Germans Thought They Were Dead

**Title:** "The Germans Thought They Were Dead. Then They Stood Up and Charged."

**Topic:** The Attack of the Dead Men at Osowiec Fortress, 6 August 1915 —
after two failed assaults, German forces released a cloud of chlorine and
bromine gas over the Russian garrison, which had no gas masks; of about
800 defenders only about 100 could still stand, yet when some 7,000 German
soldiers advanced expecting no resistance, the wounded men rose and charged,
and the Germans broke and ran. The fortress held that day. Told factually
and WITHOUT gore detail: wounded men rise and charge, nothing graphic is
spoken or shown.

## Format

- Paper-atlas style, vertical 1080x1920, ~43–48-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 120 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Osowiec
  Fortress: the fortress island between the River Biebrza and the marshes,
  the German lines to the west, the road running through the fortress
- `README.md` — this file

## Notes

- Some sources say chlorine gas only, others a chlorine and bromine mixture;
  the narration follows the mixture account, noted in the sources in
  `script.json`.
- "About a hundred" survivors and "seven thousand" attackers are rounded
  approximations from the sources.
- The counterattack was led by Sub-Lieutenant Vladimir Karpovich Kotlinsky;
  he is not named in the narration, which keeps the focus on the men.
- The Russians withdrew from Osowiec on 18 August 1915; the narration says
  only that the fortress held that day.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `wwi-attack-dead-men-1915`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
