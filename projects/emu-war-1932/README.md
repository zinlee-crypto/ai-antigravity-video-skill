# Emu War 1932 — Australia Sent Machine Guns to Fight Birds

**Title:** "Australia Sent Machine Guns to Fight Twenty Thousand Birds. The Birds Won."

**Topic:** The Emu War, 1932 — about 20,000 emus marched into the wheat fields
of Western Australia, ex-soldier farmers begged the army for help, and Major
G.P.W. Meredith arrived with two Lewis guns and 10,000 rounds. The emus
scattered, the guns jammed, a truck-mounted gun could not catch them, and the
army quit on 10 December 1932. Farmers asked for military help again in 1934
(and 1943 and 1948) and were refused; bounties took the soldiers' place.

## Format

- Paper-atlas style, vertical 1080x1920, ~46-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 113 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the Western
  Australia wheat belt: the Indian Ocean on the west, gold wheat fields
  around Campion, the dam to the south, and the fence the emus tore open
- `README.md` — this file

## Notes

- The emus are drawn as a joke the facts tell on themselves: no invented
  dialogue, no gore, and the "guerrilla tactics" language of contemporary
  reports is not repeated as if the birds held a war council.
- "Barely two hundred birds" by 8 November follows one contemporary account
  of about 200 killed for 2,500 rounds; other estimates ranged from about 50
  to about 500, stated in the sources in `script.json`.
- Meredith's final claim of 986 kills for 9,860 rounds is reported in the
  sources as a claim historians treat as likely inflated, not as fact.
- The 50 km/h emu running speed is in the sources; the script shows it as
  the birds outrunning the truck.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `emu-war-1932`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
