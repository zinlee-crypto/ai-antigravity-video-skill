# One Wrong Turn in Sarajevo — Echoes of History (paper-atlas Short)

**Title:** A Driver Took One Wrong Turn. It Started a War That Killed Millions.
**Slug:** `wwi-franz-ferdinand-1914`
**Topic:** The assassination of Archduke Franz Ferdinand in Sarajevo on 28 June 1914 — the first bomb missed, the driver was never told the route had changed, he turned right into Franz Joseph Street and the car stalled metres from Gavrilo Princip. The shots set off the July Crisis and the First World War.

## Format

- Paper-atlas, vertical 1080x1920, Short (~43–48 s), 12 lines / 12 cuts, one shot per script line.
- Voice: Kokoro `bm_george`. Music: `tension`. Narration: English.
- Factual, no invented dialogue, no gore, no glorification of any side. Emotional, but every claim is sourced in `script.json`.

## Files

- `script.json` — 12 lines, narration + captions + sources.
- `shots.js` — 12 shots (S01–S12), one shared parchment map of Sarajevo: the Miljacka river, the Appel Quay, the Town Hall, the hospital, and the fatal corner at Franz Joseph Street.
- `README.md` — this file.

## Key facts

- 28 June 1914, Sarajevo. Archduke Franz Ferdinand, heir to the Austro-Hungarian throne, and his wife Sophie were visiting the city.
- Seven conspirators waited along the route. Nedeljko Čabrinović threw a grenade; it bounced off the archduke's car and exploded under the following car, wounding officers.
- After the town hall reception, Franz Ferdinand insisted on visiting the wounded at the hospital. The route was changed to go straight along the Appel Quay, but General Potiorek forgot to tell the driver, Leopold Loyka.
- Loyka turned right into Franz Joseph Street. The car stopped and stalled while reversing, about 1.5 metres from Gavrilo Princip, who fired twice. Both victims died before 11:00 a.m.
- Austria-Hungary blamed Serbia; the alliance system pulled the great powers in, and Europe was at war by early August 1914 (the script rounds this to "within six weeks").

## Render notes

- Render in GitHub Actions only (workflow_dispatch, style paper-atlas, name `wwi-franz-ferdinand-1914`). Never render locally, never upload without Febry's explicit permission.
- Verify the Actions run is Success and the `video-hasil` artifact exists before claiming success.
