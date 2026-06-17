<p align="center">
  <img src="assets/banner.svg" alt="PENNA — master the pen tool" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-1d1ae6?style=flat-square&labelColor=f2efe3" alt="MIT License" />
  <img src="https://img.shields.io/badge/vanilla-JS-1d1ae6?style=flat-square&labelColor=f2efe3" alt="Vanilla JS" />
  <img src="https://img.shields.io/badge/dependencies-0-1d1ae6?style=flat-square&labelColor=f2efe3" alt="Zero dependencies" />
  <img src="https://img.shields.io/badge/build_step-none-1d1ae6?style=flat-square&labelColor=f2efe3" alt="No build step" />
</p>

```
/\-_=+|<  ─/=  ~:*-/  ────────  PENNA  ────────  ~:*-/  =\-_=+|>
```

# PENNA

**An interactive trainer that teaches you to master the vector pen tool** — the single most
powerful (and most feared) instrument in vector design. Slow, hands-on, and addictive: you don't
read about anchors and Bézier handles, you *draw* them, and every trace is graded for accuracy.

> _penna_ — Latin for **quill**. The pen, mastered.

&nbsp;

## `[ 01 ]` What's inside

- **A real pen engine.** Click for corner anchors, click-drag for smooth anchors with symmetric
  Bézier handles, click the first point to close. Live rubber-band preview, undo, grid-snap.
- **8 guided modules**, from your first anchor point to the legendary four-point circle and beyond.
- **Automatic accuracy scoring.** Each trace is sampled against the target shape and graded on
  *coverage* × *precision* — no eyeballing.
- **A daily challenge** with a streak counter, so there's a reason to come back tomorrow.
- **Progress that persists** locally (best scores + streak), no account, no backend.
- **Zero dependencies, no build step.** Three files and some Google Fonts.

&nbsp;

## `[ 02 ]` The curriculum

| # | Module | You learn |
|--:|--------|-----------|
| `01` | **The Anchor Point** | clicking corner anchors; straight segments |
| `02` | **Curves & Handles** | drag to pull out direction handles |
| `03` | **Corners Meet Curves** | mixing clicks and drags on one path |
| `04` | **Close the Loop** | the four-point circle; closing a path |
| `05` | **The Serpentine** | chaining many smooth points into one flow |
| `06` | **The Teardrop** | a cusp — two curves pinching to a point |
| `07` | **The Five-Star** | ten-corner precision |
| `08` | **Free Canvas** | a no-scoring sandbox with reference shapes |

**Daily Challenge** — one figure a day, drawn from a rotating pool (heart, stars, teardrop,
serpentine, orbit, lens…), deterministic from the date. Beat the bar to extend your streak.

&nbsp;

## `[ 03 ]` Run it locally

No toolchain required — it's a static site.

```bash
git clone https://github.com/MathieuDvv/penna.git
cd penna

# any static server works, e.g.:
python3 -m http.server 8753
# then open http://localhost:8753
```

Or just open `index.html` directly in a browser.

&nbsp;

## `[ 04 ]` How the grading works

There's no machine-learning magic — just geometry, in [`pen.js`](pen.js):

1. Both your path and the target are **sampled analytically** from their anchor/Bézier data
   into dense polylines (no dependency on the browser's SVG length APIs).
2. **Coverage** = how much of the target you traced. **Precision** = how much of your stroke
   stayed on the target. The score weights them `0.62 / 0.38`.
3. A module clears when you pass its threshold (and close the path, where required).

This is why "just clicking" on a curve lesson fails — you actually have to drag the handles.

&nbsp;

## `[ 05 ]` Design system

A flat, strictly **bicolor** identity — electric ultramarine on warm cream — with heavy Didone
display type, monospace labels, and engraved/dotted illustration. No gradients, no glow, no shadow.

| Token | Value | Use |
|-------|-------|-----|
| Ultramarine | `#1d1ae6` | the field |
| Cream | `#f2efe3` | the ink |
| Track blue | `#3b38ee` | inactive ring |

**Typography**

- **Display / titles** — [Playfair Display](https://fonts.google.com/specimen/Playfair+Display) (Didone serif, 700–900, uppercase)
- **Body / labels / UI** — [Space Mono](https://fonts.google.com/specimen/Space+Mono) (monospace, letter-spaced small-caps)

The favicon is animated — a tiny vector curve drawing itself in the brand colors.

&nbsp;

## `[ 06 ]` Project structure

```
penna/
├── index.html      # structure: onboarding · lesson stage · daily · finish
├── styles.css      # the whole design system (flat bicolor)
├── pen.js          # the pen-tool engine + analytic trace scoring
├── app.js          # lessons, daily challenge, persistence, hero/favicon art
└── assets/
    └── banner.svg   # this README's banner
```

&nbsp;

## `[ 07 ]` Credits

Built by **Mathieu Da Vinha**.

- X · [@dotSlimy](https://x.com/dotSlimy)
- LinkedIn · [mathieu-da-vinha](https://www.linkedin.com/in/mathieu-da-vinha-260620416/)

Visual direction inspired by the [Hermes Agent](https://hermes-agent.nousresearch.com/) site by Nous Research.

&nbsp;

## `[ 08 ]` License

[MIT](LICENSE) © 2026 Mathieu Da Vinha — use it, fork it, teach with it.

```
~:*-/  ════════  /\-_=+|<  ════════  ~:*-/
```
