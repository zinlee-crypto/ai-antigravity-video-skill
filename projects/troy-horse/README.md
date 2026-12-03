# Troy — The Trojan Horse

**Title:** "Ten Years of War Couldn't Break Troy. One Wooden Horse Did."

**Topic:** The Trojan Horse — the legendary stratagem that ended the Trojan War:
after a ten-year siege, Odysseus has the Greeks build a giant hollow wooden
horse, hide warriors inside it, and present it as an offering to Athena; the
Greeks pretend to sail away, the Trojans drag the horse inside their own
walls, and that night the hidden men open the gates and Troy falls.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, framed as legend ("the story goes"), no invented dialogue

## Files

- `script.json` — 12 lines, 120 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of the Aegean
  coast: the sea to the west, Anatolia to the east, Troy walled on its hill,
  the Greek camp on the beach below, and Tenedos island offshore where the
  fleet hides; the wooden horse is built, dragged up to the gates, and opened
  at night
- `README.md` — this file

## Notes

- This is LEGEND, not documented history, and the script says so in its
  first line ("The story goes..."). The horse is not mentioned in Homer's
  Iliad, is mentioned briefly in the Odyssey, and is told at length in
  Virgil's Aeneid, Book 2; the extent to which the Trojan War reflects real
  events is not known (Britannica).
- Per tradition: the war lasted 10 years, Odysseus devised the trick, the
  carpenter Epeius built the horse, it was presented as a thank-offering to
  Athena, Sinon stayed behind to deceive the Trojans, and Laocoon warned
  against the horse ("I fear the Danaans, even those bearing gifts").
- The script does not give a headcount for the men hidden in the horse,
  because the ancient sources disagree (twenty to fifty in different
  accounts; Virgil names nine).

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `troy-horse`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
