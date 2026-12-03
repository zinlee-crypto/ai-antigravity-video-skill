# Cannae, 216 BC — Battle of Cannae

**Title:** "Rome Sent Its Largest Army Ever to Cannae. Hannibal Turned It Into a Trap."

**Topic:** The Battle of Cannae, 2 August 216 BC, in the Second Punic War:
Rome raises its largest army ever — about 86,000 men — and marches south
to crush Hannibal; Hannibal, with about 50,000, bends his line into a
crescent, lets his weak centre give way to draw the Romans in, and his
cavalry closes the ring behind them. By Polybius's count 70,000 Romans lay
dead; consul Paullus fell and Varro fled. The double envelopment is still
studied by militaries today.

## Format

- Paper-atlas style, vertical 1080x1920, ~44-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue

## Files

- `script.json` — 12 lines, 120 words (regex `[A-Za-z0-9']+|—`, hyphenated
  words count as 2 tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of Italy: Rome
  top-centre, the boot running down to the heel, Cannae on the Apulian coast
  by the Aufidus river, the Adriatic to the east; the crescent bends into a
  pocket and the cavalry routes close the ring
- `README.md` — this file

## Notes

- Army sizes follow the ancient sources via Wikipedia: Roman strength about
  86,400 total (including a 10,000-man camp garrison), Hannibal about 50,000
  (about 40,000 infantry and 10,000 cavalry per Polybius). The script rounds
  these to "eighty-six thousand" and "fifty thousand".
- Roman losses are given exactly as the ancient sources report them, and the
  script attributes the headline figure: Polybius 70,000 killed and 10,000
  captured; Livy 48,200 killed and 19,300 captured (Britannica summarises
  the range as 55,000–70,000). "Seventy thousand lay dead, by Polybius's
  count" is Polybius's killed figure, not a modern consensus.
- Consul Lucius Aemilius Paullus was killed at Cannae; his fellow consul
  Gaius Terentius Varro survived and fled the field.
- The double envelopment is described by Britannica as a classic example of
  a victorious double envelopment and by History.co.uk as defining military
  tactics for the next two thousand years — the basis for "still studied"
  claims about the battle.

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `cannae-216bc`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
