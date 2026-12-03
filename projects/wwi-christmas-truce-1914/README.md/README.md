# Christmas Truce 1914 — Echoes of History (paper-atlas Short)

**Title:** Enemies Sang Carols Together on Christmas Eve. Then the Guns Came Back.
**Slug:** `wwi-christmas-truce-1914`
**Topic:** The Christmas Truce of 1914 — British and German soldiers on the Western Front stopped fighting at Christmas, sang carols, met in no man's land, exchanged gifts, played football, and buried their dead together, before the generals banned it and the war resumed.

## Format

- Paper-atlas, vertical 1080x1920, Short (~43–48 s), 12 lines / 12 cuts, one shot per script line.
- Voice: Kokoro `bm_george`. Music: `tension`. Narration: English.
- Factual, no invented dialogue, no gore, no glorification of any side. Emotional, but every claim is sourced in `script.json`.
- The football games are presented carefully ("some even played football") — the Imperial War Museum records impromptu games, and the famous match stories are partly legend.

## Files

- `script.json` — 12 lines, narration + captions + sources.
- `shots.js` — 12 shots (S01–S12), one shared parchment map of the Flanders front near Ypres: German and British trench lines facing each other across no man's land.
- `README.md` — this file.

## Key facts

- 24–26 December 1914, Western Front, Flanders (near Ypres, Belgium).
- German troops lit candles, put small fir trees on their trenches, and sang "Silent Night"; British troops answered with English carols.
- Men met in no man's land, exchanged whisky, jam, cigarettes and other gifts, took photographs, played impromptu football, and held joint burials.
- After Boxing Day the meetings dwindled out; commanders ordered that truces never happen again.
- The war ground on until 1918; millions died.

## Render notes

- Render in GitHub Actions only (workflow_dispatch, style paper-atlas, name `wwi-christmas-truce-1914`). Never render locally, never upload without Febry's explicit permission.
- Verify the Actions run is Success and the `video-hasil` artifact exists before claiming success.
