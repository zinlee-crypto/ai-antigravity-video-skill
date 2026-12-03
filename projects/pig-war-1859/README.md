# Pig War 1859 — One Pig Nearly Started a War

**Title:** "One Pig Ate a Farmer's Potatoes. Two Nations Nearly Went to War."

**Topic:** The Pig War, 1859 — on 15 June 1859 Lyman Cutlar shot a Hudson's
Bay Company pig rooting in his potato patch on San Juan Island, an island
claimed by both America and Britain. General Harney sent Captain Pickett's
64 soldiers; Governor Douglas sent three warships; by August 461 Americans
faced five British warships. Admiral Baynes refused to start a war over a
pig, General Scott negotiated a joint occupation, and in 1872 Kaiser Wilhelm
I awarded the island to America. The only casualty was the pig.

## Format

- Paper-atlas style, vertical 1080x1920, ~47-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 118 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the San Juan
  Islands: Vancouver Island top-left, San Juan Island in the centre, Haro
  Strait to its west, Rosario Strait and Washington to the east
- `README.md` — this file

## Notes

- Baynes's line is paraphrased, not quoted: he told Douglas he would not
  "involve two great nations in a war over a squabble about a pig" (NPS);
  the script says he "refused to start a war over a pig".
- The pig belonged to Charles Griffin, who ran the Hudson's Bay Company sheep
  ranch; Cutlar valued it at no more than $10 and refused to pay. The script
  says only that its owner "demanded payment".
- The standoff numbers follow the NPS and Wikipedia: 461 Americans with 14
  cannons against five British warships mounting 70 guns and carrying 2,140 men.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `pig-war-1859`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
