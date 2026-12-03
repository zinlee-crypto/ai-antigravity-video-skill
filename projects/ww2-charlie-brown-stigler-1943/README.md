# Charlie Brown and Franz Stigler — The Enemy Pilot Who Refused to Fire — and Escorted a Bomber Home

**Title:** "The Enemy Pilot Who Refused to Fire — and Escorted a Bomber Home"

**Topic:** The Charlie Brown and Franz Stigler incident, 20 December 1943.
On his first mission, 2nd Lt Charles Brown's B-17F Flying Fortress
"Ye Olde Pub" was shattered over Bremen, Germany — engines failing, tail
gunner killed, crew wounded. Luftwaffe ace Franz Stigler intercepted it,
saw the wounded crew through the torn airframe, and instead of firing
escorted the bomber past the German flak guns to the North Sea, saluted,
and flew home. The two men met in 1990 and became friends. Told
factually: no invented dialogue, no gore, no glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 112 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the North Sea:
  Germany on the right with Bremen, England on the left, the sea between them
- `README.md` — this file

## Notes

- "Three engines failing" follows the sources: two engines were damaged
  on the bombing run, a third failed, and only one of the four engines was
  still giving full power.
- Stigler's reason is told as he told it: shooting the crippled bomber
  would be like shooting a man in a parachute, recalling his commander
  Gustav Rodel's rule. The Knight's Cross line follows the accounts that
  one more kill that day would have made him eligible for the award.
- Brown landed at RAF Seething with nine of his ten men alive; the two
  pilots met in person in 1990.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `ww2-charlie-brown-stigler-1943`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
