# ww2-prancis-kena-sodok-1940
Paper-atlas short: France built the Maginot Line, expected Germany from the north through Belgium, and was outflanked through the Ardennes in May 1940.
Only the two custom files live here. The render workflow first copies the paper-atlas example into ~/faceless-shorts/<name> with new_video.sh, then overlays these two files on top of it:
- script.json -> <project>/script.json
- shots.js -> <project>/src/shots.js
That keeps the engine, fonts, tools and kit in the example, so this folder never carries binary files or stale data/ output.
