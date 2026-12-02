# Design

How the site looks and behaves. It describes what exists. When code and this file disagree, fix one of them in the same change.

## 1. Character

A dark, technical-editorial explainer: pink-tinted ink, one pastel pink accent, hairlines and mono labels.

- **One hue.** Every neutral is tinted at hue 350, and pastel pink is the only accent. Two exceptions: the process colours in Gantt charts (section 2) and the purple aurora behind the heroes and footer closing, which is decoration only.
- **Square and hairline.** 2px radius, 1px hairlines. Structure is drawn with borders, never shadows or rounded cards.
- **Framed.** Pages sit in a centred column with hairlines down both sides; "+" marks sit where full-width rules cross them.
- **Numbered sections.** Each landing section opens with a mono eyebrow, `01 / CPU scheduling`.
- **Dark only.** There is no light theme and no toggle.

## 2. Tokens

All values live in `src/lib/styles/tokens.css`. Never hard-code a colour in a component.

| Use                                          | Token                                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------------------ |
| Page background                              | `--color-bg`                                                                         |
| Panels that sit on the page (charts, inputs) | `--color-surface`, `--color-surface-raised`                                          |
| Text / secondary / faint                     | `--color-text` / `--color-text-muted` / `--color-text-faint`                         |
| Hairlines                                    | `--color-line` (`--hairline` is the full border); `--color-line-strong` for controls |
| Hover fill                                   | `--color-tint`; `--color-accent-wash` on accent-bordered cells                       |
| Accent                                       | `--color-accent` with `--color-on-accent` text                                       |
| Process bars, chips, dots                    | `--color-process-1` … `-8`, text `--color-on-process`                                |
| Idle time                                    | `--color-idle` with the hatch                                                        |

- **The accent means "now" or "go".** The primary button, the running process, the playhead, the scrubber fill, hover and focus borders, brand eyebrows. Never decoration.
- **Process colours are pastel** (lightness 70–82%, chroma ≤ 0.1) so they sit in the palette, and none is pink so the accent stays unambiguous. Text on them is dark.
- **Radius** is `--radius` (2px) everywhere. Nothing is round except the dots in legends and contributor avatars.

## 3. Typography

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

## 4. Components

Shared pieces live in `src/lib/components/ui` and know nothing about a page.

| Component    | Use                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button`     | `primary` (filled pink, semibold), `outline` (the default), `ghost`, and `beam`: an outline whose border carries a white arc with pink and violet glints orbiting every 3.2s plus a blurred bloom; on hover or focus the beam fades and the border and text turn accent; still under reduced motion. One `beam` per page: the navbar call to action. `md` is 40px, `sm` is 32px. A link when given `href`. A trailing icon nudges right on hover |
| `Frame`      | The page column: `--frame-max` wide, hairlines down both sides. `as` picks the element                                                                                                                                                                                                                                                                                                                                                           |
| `Aurora`     | WebGL aurora (`ui/aurora`): four drifting light ribbons with a veil, vertical rays and film grain, coloured from `--color-aurora-*`. Fades in on load, eases toward the cursor, pauses off-screen and in background tabs, draws one still frame under reduced motion, and falls back to a CSS gradient without WebGL. Hero and footer closing only                                                                                               |
| `FrameMarks` | "+" marks on both frame lines where a full-width rule crosses them (`edge="top"` or `"bottom"`). Only at major crossings; hidden below 82rem                                                                                                                                                                                                                                                                                                     |

- Rules cross, they don't double: a cell draws its own top and right border and its container draws the closing line.
- Side padding inside a frame is `--gutter` (1.5rem, 2.5rem from 640px, 3rem from 1024px) so left edges line up.
- Touch targets are at least 40px, except `sm` controls inside dense tools.

## 5. Landing page

| Section                           | Shape                                                                                                                                                                                                                                                                                                                                                                                                                      |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero (`landing/hero`)             | Full frame width: numbered eyebrow, the display headline on one line from 1024px, then the lead. No button: the call to action lives in the navbar. The `Aurora` fills the whole hero behind the copy, its light low in the frame.                                                                                                                                                                                         |
| Algorithms (`landing/algorithms`) | numbered header, then a hairline grid of cells: 1, 2, then 3 columns                                                                                                                                                                                                                                                                                                                                                       |
| Footer (`site/SiteFooter`)        | On every page: hatch band, a full-width closing block over an `Aurora` (numbered eyebrow, display-size heading, body text; same height as the hero), a strip of equal link cells (two per row on phones), then a bottom bar: the GitHub repository link left, the contributors' round avatars (1px grey ring, background gap) overlapping on the right (fetched from the GitHub API at build time; left out if that fails) |

- **Hatch** is used in exactly these places: the band between the hero and the algorithms directory, the band between an algorithm intro and its simulator (`HatchBand`, only when a simulator follows), and the footer's top band. Never in empty grid slots.
- **Cell.** A chip scene on a `--color-surface` band (`landing/algorithms/Motif`, data in `motifs.ts`): a "Ready" queue of stage chips, a transfer icon, and the CPU slot with its accent border, captions in faint mono. Each algorithm differs in one way: FCFS queues by arrival, SJF sizes chips by burst, SRTF shows part-run chips with a swap arrow, Priority ranks chips #1–#5, Round Robin cycles with `q = 2`. Sizes scale with the card (container units). On hover or focus the queue and icon nudge toward the CPU. Below it: the mode eyebrow and index, the name (a link stretched over the cell), and tagline. Hover and focus-within: accent wash, a 1px accent border drawn as an overlay so it sits on the grid lines, the arrow slides in.
- Empty slots in the last grid row stay empty.

## 6. Algorithm pages

`/[slug]` renders `algorithm/Intro` and, when one exists in `algorithm/pages.ts`, the algorithm's simulator.

- **Intro.** Full frame width over an `Aurora`, shorter than the landing hero (22rem, 24rem from 1024px): a small outline "All algorithms" back link (arrow-left, overlay fill) to `/#algorithms`, the `NN / Short name` eyebrow with the mode as an outline mono tag beside it, the name at display size, then the tagline.
- **Narration** is a visually hidden live region: screen readers hear each tick; sighted readers follow the lanes and the counter.
- **Coming soon.** An algorithm without a simulator shows the hatch band, then a centred block: a hatched ghost slot with a construction icon, "Simulator in progress" eyebrow, "The SJF simulator is on its way.", and the algorithm's summary, centred in a block as tall as a simulator (74.5rem, 70.5rem from 640px, 54rem from 1024px). The intro's back link is the way out.
- **Not found and errors.** `+error.svelte` renders `site/NotFound`, a centred state like coming soon: a hatched ghost slot with an icon (search-x, or triangle-exclamation-point for other errors), the status in large accent mono, "Page not found." (or "Something went wrong."), one line, and one outline "Go back home" button.
- **Workspace.** `algorithm/shared/Workspace`, shared by every simulator: each page passes only its scheduler call, the processes hint and an optional header control (quantum, preemptive switch). One framed column of hairline blocks, top to bottom: the stage, the timeline, the playback row, then the process table. Nothing is sticky but the header.
- **Stage.** Four lanes (Arriving, Ready queue, CPU, Done) divided by hairlines. Chips are square process swatches; arriving chips are outlined, done chips are washed out. The CPU lane gets an accent border while it runs something, and its meter fill is accent.
- **Empty states** are ghost slots: a hatched, dashed chip the size of a real one with a faint caption ("All arrived", "No one waiting", "None finished", "Idle"), centred in the lane.
- **Timeline.** Square blocks in a hairline track; future time is empty, idle time hatched; the running block's label uses a difference blend so it reads over both halves. The playhead is a 2px accent line with a square head.
- **Playback is continuous.** Time advances every animation frame at `TICK_MS` per tick. The timeline, playhead, CPU meter and scrubber follow the continuous time; the lanes, narration, counter and table change on whole ticks (`playback.tick`). Steps and seeks land on whole ticks; easing on the playhead and fills is off while playing.
- **Nothing resizes while it plays.** Every block has a size that does not depend on its content: lanes reserve two rows of chips (eight processes fit), the CPU stacks incoming and outgoing occupants in one cell, the playback counter has a fixed width, and the process table uses a fixed layout with set column widths.
- **Controls.** Play is the one accent-filled control; steps are joined outline squares; the scrubber is a 2px line with an accent fill and a square thumb; a mute toggle (volume-2 / volume-x, faint when muted) closes the bar, sitting beside play on phones.
- **Sound.** Short synthesised triangle blips (Web Audio, no files) when the clock moves forward one tick: arrive, dispatch, preempt and complete each have their own notes, played in that order of events. Scrubbing, seeking and stepping back stay silent. Audio starts on the first play or step click; mute is remembered in `localStorage`.
- **Process table.** Headers carry a 12px icon before the label (cpu, log-in, timer, activity, play, flag, repeat, hourglass). Turnaround and Waiting also carry a 12px info icon after the label; hovering or tapping anywhere in the header cell, or focusing the icon, shows a mono tooltip with the formula (`Turnaround = Completion − Arrival`, `Waiting = Turnaround − Burst`) on a raised surface with a strong hairline. It closes on leave, blur, Escape, an outside tap or scroll. Each process appears once: arrival and burst scrubbers (`Scrubber`: drag sideways, 8px per step, or tap a chevron to step by one; 40px tall with wider chevrons on touch screens; with a 2px accent track showing the value in its range; arrows, Page Up/Down and Home/End still work), a status badge with an icon (square mono tag: clock, dashed and faint for not arrived; hourglass, grey outline for waiting; play, accent border, text and wash for running; check, a filled tint for done), then start, completion, turnaround and waiting, which show "—" until the clock reaches them. A dashed rule separates inputs from results. The process column stays pinned when the table scrolls sideways; the running row gets an accent wash and a 2px accent bar on the frame line. "Add process" is a dashed outline below the table.

## 7. Motion

- 150ms (`--duration-fast`) with `--ease-out` for hover and focus.
- Entrances use the `rise` keyframes, on the hero copy only.
- Animate `transform`, `opacity` and `clip-path` only.
- Every duration collapses under `prefers-reduced-motion`; smooth scrolling is on only without it.

## 8. Don'ts

- Hard-coded colours, shadows for structure, radii above `--radius`, pills.
- Glows or halos on interactive elements: hover and focus are a border, a tint and an arrow.
- More than one primary button in a view.
- New fonts, icon sets (Lucide only; the one exception is `GitHubMark`, because Lucide ships no brand logos) or UI libraries.
