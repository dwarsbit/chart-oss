# Chart

Makes charts from a table of data: bars, box plots, histograms, scatter plots and lines, with the
numbers behind them, for a paper, a page or a slide.

Chart isn't shown to anyone yet: no page, menu or other app links to it. For trying it, it runs at
chart.scholarkit.app, which search engines are told to leave out.

## Develop

Chart is a React app in `src/`, on the engine in `packages/chart` and the screens in
`packages/chart-editor`, which Cursive and Polemic use too. Charts stay in the browser's local
storage. The Scholarkit server is asked who is signed in, and keeps the charts that someone saves
to a project.

```bash
pnpm --filter @scholarkit/chart-app dev      # at http://localhost:1530
```

It passes `/api` on to a Scholarkit server at `http://localhost:4000`, or the one in
`CHART_SERVER`. Without a server the app works too, apart from saving to a project.

- `src/App.tsx`: the open chart with everything around it
- `src/lib/projects.ts`: saving to a project and opening from one
- `src/components/ExportDialog.tsx`: a chart as a file
- `src/lib/examples.ts`: the examples on the start page

The examples use the [Palmer penguins](https://allisonhorst.github.io/palmerpenguins/) (Horst,
Hill and Gorman, 2020), which are in the public domain (CC0).

## License

[GPL-3.0](LICENSE)
