# Design

How the site looks and behaves. It describes what exists. When code and these files disagree, fix one of them in the same change.

The landing page and algorithm pages are described in [pages.md](pages.md).

## Character

A dark, technical-editorial explainer: pink-tinted ink, one pastel pink accent, hairlines and mono labels.

- **One hue.** Every neutral is tinted at hue 350, and pastel pink is the only accent. Two exceptions: the process colours in Gantt charts (see Tokens) and the purple aurora behind the heroes and footer closing, which is decoration only.
- **Square and hairline.** 2px radius, 1px hairlines. Structure is drawn with borders, never shadows or rounded cards.
- **Framed.** Pages sit in a centred column with hairlines down both sides; "+" marks sit where full-width rules cross them.
- **Numbered sections.** Each landing section opens with a mono eyebrow, `01 / CPU scheduling`.
- **Dark only.** There is no light theme and no toggle.

## Tokens

All values live in `src/lib/styles/tokens.css`. Never hard-code a colour in a component.

| Use                                          | Token                                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------------------ |
| Page background                              | `--color-bg`                                                                         |
| Panels that sit on the page (charts, inputs) | `--color-surface`, `--color-surface-raised`                                          |
| Text / secondary / faint                     | `--color-text` / `--color-text-muted` / `--color-text-faint`                         |
| Hairlines                                    | `--color-line` (`--hairline` is the full border); `--color-line-strong` for controls |
| Hover fill                                   | `--color-tint`; `--color-accent-wash` on accent-bordered cells                       |
| Accent                                       | `--color-accent` with `--color-on-accent` text                                       |
| Process bars, chips, dots                    | `--color-process-1` … `-10`, text `--color-on-process`                               |
| Idle time                                    | `--color-idle` with the hatch                                                        |

- **The accent means "now" or "go".** The primary button, the running process, the playhead, the scrubber fill, hover and focus borders, brand eyebrows. Never decoration.
- **Process colours are pastel** (lightness 70–82%, chroma ≤ 0.1) so they sit in the palette, and none is pink so the accent stays unambiguous. Text on them is dark.
- **Radius** is `--radius` (2px) everywhere. Nothing is round except the dots in legends and contributor avatars.

## Typography

Geist (`--font-sans`) and Geist Mono (`--font-mono`), loaded through Fontsource. No other fonts.

| Role                        | Tokens                                                                                 |
| --------------------------- | -------------------------------------------------------------------------------------- |
| Display (hero h1)           | `--text-display`, `--leading-display`, `--tracking-display`, semibold                  |
| Section heading (h2)        | `--text-4xl`, `--leading-tight`, `--tracking-tight`, semibold                          |
| Page heading (algorithm h1) | `--text-4xl`                                                                           |
| Card title (h3)             | `--text-lg`, semibold                                                                  |
| Lead                        | `--text-lg`, `--color-text-muted`                                                      |
| Eyebrow                     | the `.eyebrow` utility: mono `--text-eyebrow`, medium, `--tracking-eyebrow`, uppercase |
| Numbers                     | mono, `.numeric`                                                                       |

- Weights: semibold for headings and the primary button, medium for nav, labels and secondary buttons. No bold.
- Headings are sentence case. Eyebrows are written in sentence case and uppercased by the utility.
- The `.eyebrow` utility sets no colour: add `.tone-accent` or `.tone-muted`.

## Components

Shared pieces live in `src/lib/components/ui` and know nothing about a page.

| Component    | Use                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`     | `primary` (filled pink, semibold), `outline` (the default), `ghost`, and `beam`: an outline whose border carries a white arc with pink and violet glints orbiting every 3.2s plus a blurred bloom; on hover or focus the beam fades and the border and text turn accent; still under reduced motion. One `beam` per page: the navbar call to action. `md` is 40px, `sm` is 32px. A link when given `href`. A trailing icon nudges right on hover                                                                                                                                              |
| `Frame`      | The page column: `--frame-max` wide, hairlines down both sides. `as` picks the element                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `Aurora`     | WebGL aurora (`ui/aurora`): four drifting light ribbons with a veil, vertical rays and film grain, coloured from `--color-aurora-*`. Fades in on load, eases toward the cursor, pauses off-screen and in background tabs, draws one still frame under reduced motion, and falls back to a CSS gradient without WebGL. Hero and footer closing only                                                                                                                                                                                                                                            |
| `FrameMarks` | "+" marks on both frame lines where a full-width rule crosses them (`edge="top"` or `"bottom"`). Only at major crossings; hidden below 82rem                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `Select`     | A select-only combobox: a trigger 9rem wide by default (`--select-inline-size` overrides it), 32px with mono `--text-xs` (40px and `--text-sm` on touch screens), strong hairline, chevron; the label truncates with an ellipsis) opening a listbox on `--color-surface-raised` below its right edge, as wide as its longest option. The active option gets `--color-tint-strong`, the selected one is accent with a 12px check. Hover, focus and open turn the border accent and the chevron flips. Arrows, Home/End, Enter and Space move and pick; Escape, Tab or a click outside close it |

- Rules cross, they don't double: a cell draws its own top and right border and its container draws the closing line.
- Side padding inside a frame is `--gutter` (1.5rem, 2.5rem from 640px, 3rem from 1024px) so left edges line up.
- Touch targets are at least 40px, except `sm` controls inside dense tools.

## Motion

- 150ms (`--duration-fast`) with `--ease-out` for hover and focus.
- Entrances use the `rise` keyframes, on the hero copy only.
- Animate `transform`, `opacity` and `clip-path` only.
- Every duration collapses under `prefers-reduced-motion`; smooth scrolling is on only without it.

## Don'ts

- Hard-coded colours, shadows for structure, radii above `--radius`, pills.
- Glows or halos on interactive elements: hover and focus are a border, a tint and an arrow.
- More than one primary button in a view.
- New fonts, icon sets (Lucide only; the one exception is `GitHubMark`, because Lucide ships no brand logos) or UI libraries.
