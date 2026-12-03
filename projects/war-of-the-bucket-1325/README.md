# War of the Bucket 1325 — Two Cities Went to War. The Trophy Was a Bucket.

**Title:** "Two Cities Went to War. The Trophy Was a Bucket."

**Topic:** The War of the Bucket, 1325 — Bologna (Guelph) vs Modena
(Ghibelline), the fortress of Monteveglio, the Battle of Zappolino on
15 November 1325, and the wooden bucket taken as a trophy. Told lightly
and playfully, but factually: no invented dialogue, no gore, no
glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 107 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Emilia-Romagna:
  Modena north-west, Bologna south-east, Zappolino between them, Monteveglio
  to the south, with the wooden bucket and the Ghirlandina tower
- `README.md` — this file

## Notes

- The famous story gets corrected, not repeated: the bucket did NOT cause
  the war. The war was declared because Modena captured the Bolognese
  fortress of Monteveglio in September 1325, as an episode of the
  Guelph-Ghibelline struggle. The bucket was taken AFTER the battle, from
  a well outside Porta San Felice, as a trophy — and the script says so.
- Army sizes (about 32,000 Bolognese vs about 7,000 Modenese) and the
  casualty figure (about 2,000 men killed on both sides) are estimates,
  flagged as such in the sources in `script.json`.
- The bucket is "kept in Modena ever since": long displayed in the Torre
  della Ghirlandina, the original now in the Palazzo Comunale with a
  replica in the tower. The script does not claim a specific current
  display room.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `war-of-the-bucket-1325`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
