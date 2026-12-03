# Caesar Assassination 44 BC — Twenty-Three Stabs on the Ides of March — The Day Rome's Republic Died

**Title:** "Twenty-Three Stabs on the Ides of March — The Day Rome's Republic Died"

**Topic:** The assassination of Julius Caesar on 15 March 44 BC — dictator
for life, feared by about sixty senators; Brutus and Cassius led the plot;
his wife Calpurnia dreamed of blood and begged him to stay; Decimus Brutus
lured him to the Senate with the promise of a crown; Casca struck first at
noon in the Curia of Pompey; Caesar fought back, saw Brutus, covered his
face with his toga, and fell at Pompey's statue, stabbed twenty-three
times. Only one wound was fatal — but civil war followed, and within a few
years Rome had an emperor. Told factually: no invented dialogue, no gore
(the stabbing is shown as daggers raised and tally marks, never as wounds).

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 117 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Rome: the
  Tiber winding down the left, the Capitoline Hill, the Forum, and the
  Theatre of Pompey with its Curia on the right
- `README.md` — this file

## Notes

- "Et tu, Brute?" is Shakespeare's line, not a documented last word, and is
  deliberately NOT used anywhere in the script. Suetonius reports Caesar
  died uttering only a groan; that is noted in the sources in `script.json`.
- The "about 60 conspirators" and "about 23 stabs" figures are the standard
  ancient-source counts (Plutarch, Nicolaus of Damascus, Suetonius); the
  "only one wound was fatal" claim is the physician's report cited by
  Britannica.
- "The Republic died" is the story's arc, not a same-day event: the
  assassination led to civil war, Brutus and Cassius were defeated at
  Philippi in 42 BC, and Octavian became Emperor Augustus.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `caesar-assassination-44bc`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
