# Conventions

How the code is written. Like [design.md](design.md) and [pages.md](pages.md), it describes what exists; change it in the same commit as the code.

## Tooling

- Bun runs everything: `bun run dev`, `check` (svelte-check), `test` (Vitest), `biome` (format and lint with fixes).
- Biome formats with tabs and double quotes and sorts imports.
- Lefthook runs Biome on staged files, the type check and the tests before every commit, and commitlint on the message.

## Layout

| Path                                                    | Holds                                                                                                                |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `src/lib/scheduling/<slug>/`                            | One pure scheduler per algorithm: processes (and options) in, a `Schedule` out                                       |
| `src/lib/scheduling/shared/`                            | Types, validation, snapshots, narration and metrics every scheduler shares                                           |
| `src/lib/algorithms/`                                   | The catalogue: names, modes, taglines, the sample workload, scenario presets, input limits and random process values |
| `src/lib/components/algorithm/`                         | Algorithm pages: `<slug>/Simulator.svelte`, plus `shared/` for the workspace parts                                   |
| `src/lib/components/landing/`, `site/`, `ui/`, `gantt/` | Landing sections, site chrome, page-agnostic UI, timeline charts                                                     |
| `src/lib/styles/`                                       | `tokens.css` and `global.css`                                                                                        |
| `test/`                                                 | Every test, mirroring `src/lib` (`test/lib/...`); never next to the source                                           |

Group by feature, not by file type. Inside a feature folder, name files by role without repeating the folder: `scheduling/priority/scheduler.ts`, not `priority-scheduler.ts`.

## Adding an algorithm

1. `src/lib/scheduling/<slug>/scheduler.ts`: call `validateProcesses`, return `{ segments, results }`, and throw `RangeError` for input the user can fix.
2. `src/lib/components/algorithm/<slug>/Simulator.svelte`: own the processes and any options, and render `Workspace` with the scheduler call, the hint and an optional `control` snippet.
3. Register the page in `src/lib/components/algorithm/pages.ts` and give it a motif in `landing/algorithms/motifs.ts`.
4. Tests for the scheduler (hand-traced timelines, ties, idle gaps, invalid input) and the simulator.

## Code

- TypeScript everywhere; explicit types on exported functions and component props (`interface Props`).
- Import across features with `#lib/...`; import siblings in the same folder relatively.
- Never mutate inputs: build new arrays and objects (`map`, `filter`, spread).
- Booleans read as questions: `isPlaying`, `isMuted`, `hasMoved`.
- Constants for meaningful numbers: `TICK_MS`, `MAX_BURST`, `PIXELS_PER_STEP`.

## Svelte

- Svelte 5 runes only: `$props`, `$state`, `$derived`, `$effect`.
- Stateful logic that outlives a render lives in a class in a `.svelte.ts` file (`Playback`, `Sound`).
- Styles are scoped; reach into a child only with `:global(...)` on a class you pass it. Values come from tokens, never hard-coded.
- Accessible by default: real buttons, labels on icon-only controls, `role` and `aria-*` where a native element doesn't exist.

## Tests

- Vitest with Testing Library in jsdom. Query by role and accessible name before reaching for classes.
- Test names state the behaviour: `"steps up or down when a chevron is tapped"`.
- Schedulers are tested against timelines traced by hand.

## Comments

- One line saying what a thing is or does; most code needs none.
- A file header is at most two lines.
- No rationale, history or trade-offs in comments: those go in these docs.

## Commits

- Conventional Commits, checked by commitlint: `type(scope): subject`, lowercase and imperative.
- The scope is the area touched: `stage`, `landing`, `priority`, `simulator`.
