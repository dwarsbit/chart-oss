<p align="center">
  <img src="assets/app-icon.svg" alt="Chart app icon" height="80">
</p>

<h1 align="center">Chart</h1>

<p align="center">
  <strong>Paste, compare, publish</strong><br>
  Turn a table into a chart, with the numbers behind it.
</p>

<p align="center">
  <a href="https://github.com/dwarsbit/chart-oss/actions/workflows/ci.yml"><img src="https://github.com/dwarsbit/chart-oss/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/dwarsbit/chart-oss?color=A2499A" alt="License"></a>
  <a href="https://chart.scholarkit.app"><img src="https://img.shields.io/badge/platform-browser-A2499A" alt="Platform: the browser"></a>
</p>

<p align="center">
  <a href="https://scholarkit.app/chart">Website</a> ·
  <a href="https://scholarkit.app/docs/chart/getting-started/">Getting started</a> ·
  <a href="CHANGELOG.md">Changelog</a> ·
  <a href="https://github.com/dwarsbit/polemic-oss">Polemic</a> ·
  <a href="https://github.com/dwarsbit/cursive-oss">Cursive</a>
</p>

<p align="center">
  <img src="assets/readme/chart.png" alt="A table of 344 penguins in Chart, with a box plot of the body mass of three species and the numbers of each below it." width="800">
</p>

Chart makes charts from a table of data, for a paper, a page or a slide. Paste
the table, choose the chart that answers your question, and take it with you
at the size of your journal's column.

It runs in the browser, at
[chart.scholarkit.app](https://chart.scholarkit.app), and is one of
[the Scholarkit apps](#the-scholarkit-apps).

## Features

- **Data**: paste from Excel or Google Sheets, open a CSV or Excel file, or
  type it in.
- **Kinds of charts**: bars, box plots, histograms, scatter plots and lines.
- **Numbers**: n, the mean, the spread and the median of each group, and how
  many rows have no value.
- **Error bars and trends**: 95% confidence, standard error or standard
  deviation, and a line through the points with its band.
- **Look**: the size on paper, the letters, and colors that work with color
  blindness, tints or grays.
- **Export**: PDF, SVG, PNG, LaTeX code and CSV, with or without the table in
  the file.
- **Save to a project**: with a Scholarkit account, put a chart in Cursive,
  Polemic or Binder, and open it from there again.
- **Links**: a link holds a copy of the chart with its table.

## The Scholarkit apps

Chart is one of eleven open-source apps for students and academics.

| App                                         | What it's for                                                   | Source code                                              |
| ------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------- |
| [Binder](https://scholarkit.app/binder)     | Collect, read and understand your sources                       | [binder-oss](https://github.com/dwarsbit/binder-oss)     |
| [Polemic](https://scholarkit.app/polemic)   | Write, compile and revise your paper in LaTeX                   | [polemic-oss](https://github.com/dwarsbit/polemic-oss)   |
| [Cursive](https://scholarkit.app/cursive)   | Turn your notes into talks, tutorials and sites                 | [cursive-oss](https://github.com/dwarsbit/cursive-oss)   |
| [Waypoint](https://scholarkit.app/waypoint) | Plan your courses, keep up and know what to review              | [waypoint-oss](https://github.com/dwarsbit/waypoint-oss) |
| [Primer](https://scholarkit.app/primer)     | Practice for your exams and keep what you learn on cards        | [primer-oss](https://github.com/dwarsbit/primer-oss)     |
| [Rapport](https://scholarkit.app/rapport)   | Turn an interview recording into a checked transcript           | [rapport-oss](https://github.com/dwarsbit/rapport-oss)   |
| [Automata](https://scholarkit.app/automata) | Build and test automata, parse with grammars and draw L-systems | [automata-oss](https://github.com/dwarsbit/automata-oss) |
| [Figure](https://scholarkit.app/figure)     | Draw diagrams for your paper, slides and notes                  | [figure-oss](https://github.com/dwarsbit/figure-oss)     |
| [Logic](https://scholarkit.app/logic)       | Make truth tables and write proofs that are checked as you go   | [logic-oss](https://github.com/dwarsbit/logic-oss)       |
| [Formula](https://scholarkit.app/formula)   | Solve equations, plot functions and check your own steps        | [formula-oss](https://github.com/dwarsbit/formula-oss)   |
| [Chart](https://scholarkit.app/chart)       | Make charts from your data, with the numbers behind them        | [chart-oss](https://github.com/dwarsbit/chart-oss)       |

## Develop

Chart is a React app in `src/`, on the engine in `packages/chart` and the
screens in `packages/chart-editor`, which Cursive, Polemic and Binder use too.
Charts stay in the browser's local storage. Signing in and saving to a project
go through Scholarkit's server. Everything else works without it.

This repository mirrors Chart's folder in the Scholarkit monorepo, where
it is developed, and is updated with every change there. Pull requests are
welcome here: an accepted one is applied in Scholarkit and comes back with
the next update. [CONTRIBUTING.md](CONTRIBUTING.md) says how.

### Requirements

- Node.js 26 or later and pnpm

### Run

```bash
pnpm install
pnpm dev          # at http://localhost:1530
```

It passes `/api` on to a Scholarkit server at `http://localhost:4000`, or the
one in `CHART_SERVER`.

### Check

CI runs the same checks on every change.

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

### Build

```bash
pnpm build        # the browser app, into dist-web
```

### More

- `packages/chart`: the engine: tables, statistics, charts and exports
  ([README](packages/chart/README.md))
- `packages/chart-editor`: the screens
  ([README](packages/chart-editor/README.md))
- `packages/plots`: the drawing, which Formula uses too
  ([README](packages/plots/README.md))
- `packages/small-app`: what our small apps share, such as the kept documents
  and links ([README](packages/small-app/README.md))
- `src/App.tsx`: the open chart with everything around it
- `src/lib/projects.ts`: saving to a project and opening from one
- `src/components/ExportDialog.tsx`: a chart as a file
- `src/lib/examples.ts`: the examples on the start page
- `docker/web`: the image of the browser build, which Scholarkit's
  **Chart web image** workflow pushes to
  `ghcr.io/dwarsbit/scholarkit-chart-web`
- [Releasing](docs/releasing.md): how a version is tagged and published
- [Content style](CONTENT.md): the rules for all public text, from the
  Polemic design system. Change them there first.
- [Interface languages](packages/i18n/README.md): every message goes
  through `t()`; `pnpm i18n` updates the catalog in `src/locales`

The examples use the
[Palmer penguins](https://allisonhorst.github.io/palmerpenguins/) (Horst, Hill
and Gorman, 2020), which are in the public domain (CC0).

## License

[GPL-3.0](LICENSE)
