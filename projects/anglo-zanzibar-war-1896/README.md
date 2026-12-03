# Anglo-Zanzibar War 1896 — The Shortest War in History

**Title:** "The Shortest War in History Lasted Thirty-Eight Minutes."

**Topic:** The Anglo-Zanzibar War, 27 August 1896 — two days after Sultan
Hamad bin Thuwaini died, Khalid bin Barghash took the throne of Zanzibar
and refused Britain's ultimatum to leave the palace by 09:00. Five British
warships opened fire at 09:02; by 09:40 the palace was burning, its flag was
shot down, the royal yacht Glasgow had sunk, and about 500 Zanzibaris were
killed or wounded against one British sailor wounded. Khalid fled to the
German consulate; Hamoud bin Mohammed was installed as sultan.

## Format

- Paper-atlas style, vertical 1080x1920, ~45-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 114 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Zanzibar Town:
  Unguja island on the west, the Stone Town seafront, the Sultan's palace on
  the coast, and the harbour with the British warships to the east
- `README.md` — this file

## Notes

- The casualty figure is given as "five hundred killed or wounded" (about
  500, including civilians, most from the palace fire) and the single British
  casualty as a sailor wounded who recovered — a petty officer aboard HMS
  Thrush, severely wounded, who later recovered.
- Duration: sources give 38, 40 or 45 minutes depending on whether the clock
  starts at the order to fire (09:00) or the first shot (09:02) and ends at
  09:40 or 09:45; the script uses the commonly cited 38 minutes, 09:02–09:40,
  stated in the sources in `script.json`.
- The telling is light, but the toll is not played for laughs: the palace
  fire and the 500 casualties are shown as a burning palace and ruins, with
  no gore.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `anglo-zanzibar-war-1896`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
