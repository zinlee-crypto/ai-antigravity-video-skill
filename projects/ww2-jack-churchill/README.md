# Jack Churchill — He Fought Hitler's War With a Sword, a Bow — and Bagpipes

**Title:** "He Fought Hitler's War With a Sword, a Bow — and Bagpipes"

**Topic:** Lieutenant Colonel Jack Churchill, "Mad Jack" — the British officer
who went into battle in the Second World War carrying a basket-hilted
broadsword, a longbow and bagpipes. France and Dunkirk (1940), Operation
Archery at Vagsoy, Norway (27 December 1941), Sicily and Salerno (1943,
where he and one corporal took 42 prisoners), capture on Brac (1944),
escape from Sachsenhausen and the long walk to freedom. Told factually:
no invented dialogue, no gore, no glorification of any side.

## Format

- Paper-atlas style, vertical 1080x1920, ~43-second Short
- 12 lines / 12 cuts, one shot per script line
- Voice: Kokoro `bm_george`, music: `tension`
- Narration: English, factual, no invented dialogue
- Standing rule: the video must provoke emotion but must be based on facts

## Files

- `script.json` — 12 lines, 106 words (regex `[A-Za-z0-9']+|—`, hyphenated
  numbers count as 2 tokens, em dashes count as tokens), with captions and sources
- `shots.js` — 12 shots S01–S12, one shared parchment map of wartime Europe:
  France bottom-left, Norway top, Italy bottom-right with Sicily below it,
  Yugoslavia on the right edge
- `README.md` — this file

## Notes

- The longbow kill is told as "they say his arrow felled a German
  sergeant": popular accounts credit it as the last recorded longbow kill
  in warfare, but Churchill himself later said his bows had been crushed
  by a lorry early in the campaign, so the kill is unproven.
- The Norway raid date was corrected during research: Operation Archery
  was 27 December 1941 at Vagsoy, not 1940 at Maloy (Maloy is the town
  on Vagsoy).
- The "hundred and fifty kilometres" walk to freedom is an approximate
  figure, stated as such in the sources in `script.json`.
- The motto line quotes Churchill's documented words: "Any officer who
  goes into action without his sword is improperly dressed."

## Render

Render via GitHub Actions only — never on a local laptop.

Workflow dispatch on `zinlee-crypto/ai-antigravity-video-skill`, branch `main`,
workflow `.github/workflows/render.yml`, inputs:

- style: `paper-atlas`
- name: `ww2-jack-churchill`

The workflow copies the project into the paper-atlas example, overlays
`script.json` and `shots.js`, renders with Kokoro + Whisper + headless Chrome
+ FFmpeg, and uploads the `video-hasil` artifact. Verify the run is Success
AND the artifact exists before claiming the video is done.
