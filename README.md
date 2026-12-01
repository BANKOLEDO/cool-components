# cool-components

A working lab of single-purpose UI components. Each folder is a standalone
Vite + React + TypeScript project with its own demo, interactions and build.
Shared design law: flat everything... no shadows, no gradients, no glows;
paper and ink surfaces with one loud accent; states stay bold; no filler copy.

## The components

| Project         | What it is                                                            |
| --------------- | --------------------------------------------------------------------- |
| `otp-input`     | One-time code as six combination-lock wheels. Digits roll, the gate points, wrong codes rattle and eject, success clicks forward wheel by wheel. |
| `command-palette` | Palette-as-app on black. Fuzzy match with per-character lighting, a live preview pane, Recent re-runs and a sleep-state dock. |
| `tally-counter` | Four-wheel odometer counter. Digits roll direction-aware with carry, leading zeros rest dim, one loud press states the clicker. |
| `switchboard` | Eight-line mechanical switchboard. Lines flip by click or number key, arm/reset sweep the bank, and live channels cut to orange. |
| `meter-bar` | Segmented signal meter. Drag or scrub the level by keyboard, hold a decaying peak marker, and watch hot bands cross the limit. |
| `sequence-pad` | Sixteen-step trigger grid. Toggle hits across four tracks, scrub tempo, run the playhead, and hear square-wave hits from the browser. |
| `type-scale` | Modular type proof sheet. Tune base and ratio, edit the specimen, read every step on a baseline grid, and copy CSS tokens. |
| `dial-select` | Twelve-detent rotary selector. Drag the dial or use the keyboard, read the selected channel on a hard instrument panel, and step through the detent strip. |

## Running a project

```sh
cd <project>
pnpm install
pnpm dev
```

Every project exposes `dev`, `build` (typecheck + vite), `typecheck` and
`preview`.

## Conventions

- pnpm only; never fetch fonts at runtime (packages or system stacks).
- Playwright audits drive each demo end-to-end before it ships: type, commit,
  scrub, restart, reduced motion, and a clean console.
- Conventional commits, one file or one intent per commit.
