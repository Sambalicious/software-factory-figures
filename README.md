# Figures: a software factory that improves itself

The four figures for the article, as SVG (source) and PNG (2× for publication).

| File | What it shows |
|---|---|
| `cover.png` | The wide cover sheet for dev.to and Medium (1240×520, 2.38:1) |
| `fig-1-team.png` | The roster: twelve agents by default, four on request, and the orchestrator that is deliberately not on the list |
| `fig-2-pipeline.png` | One run: parallel work either side of a published contract, the gates, and the blocker loop back to its causal owner |
| `fig-3-ladder.png` | The model ladder: agents map to tiers, and a step up is only earned |
| `fig-4-failures.png` | Three incidents, the rule each produced, and what now runs because of it |

Nothing here was made with an image model. Each sheet is hand-written SVG: mono type on an
off-white page, then a second, handwritten layer in pen — circles, ticks, margin notes, a
stamp, and a loop drawn by hand. That two-voice idea is the point. A diagram made by one
process has one voice, which is why so many of them read as generated.

## Rebuilding

```sh
node build.mjs
```

That writes the four SVGs. `node build-cover.mjs` writes `cover.svg`. A headless browser renders the PNGs at 2×:

```sh
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless=new --disable-gpu --hide-scrollbars \
  --force-device-scale-factor=2 --default-background-color=FFFFFFFF \
  --window-size=1240,1120 \
  --screenshot="fig-1-team.png" "file://$PWD/fig-1-team.svg"
```

Sheet sizes: 1240×1120 (team), 1240×1320 (run), 1240×1180 (ladder), 1240×1180 (changelog).

## Using them

The PNGs are served from this repository for the article's Markdown:

```
https://raw.githubusercontent.com/Sambalicious/software-factory-figures/main/cover.png
https://raw.githubusercontent.com/Sambalicious/software-factory-figures/main/fig-1-team.png
```

## Licence

The figures are © 2026, all rights reserved. `build.mjs` is MIT.
