# Notes for agents

- Every piece of user-facing text (interface strings, errors, docs, README, changelog) follows [CONTENT.md](CONTENT.md). It is Polemic's content style; where it says Polemic, read Chart.
- What the other apps and the server do with Chart stays behind the feature `chart` (`docs/feature-flags.md` in Scholarkit). Its tests have a feature of their own, `chart-tests`, and aren't shown to anyone yet: until they are, no page, menu, changelog or other app mentions them.
- The interface follows the Polemic UI kit, as the other apps do: the editor package's tokens (mauve grays), with orchid `#A2499A` as Chart's one tint (`src/index.css`), 28px rows, sentence case. The data's colors are never the app's.
- The engine is `packages/chart` (`@scholarkit/chart`): no interface and no text of its own language in it. The screens and their words are in `packages/chart-editor`, shared with Cursive and Polemic: a change there is a change to those apps too.
- What a chart leaves out, it says: rows without a value, groups without a color, a table that is too long. Bars always start at 0.
- A file or link can hold the whole table, which can be people's data. Whatever shares one says so first, and what is published leaves it out.
- What every small app has (kept documents, links, undo, toasts, the header's look) is in `packages/small-app` (`@scholarkit/small-app`). It holds no text.
- Every change, feature or bug fix adds its line to the `## X.Y.Z (unreleased)` section at the top of [CHANGELOG.md](CHANGELOG.md), in the same pull request. Start that section with the next version if there is none: a minor bump for new features, a patch bump for fixes only. Changes the reader doesn't see (CI, refactors, tests) get no line. A change in `packages/chart-editor` can need a line in Cursive's and Polemic's changelogs too.
- Releases are cut from that section by the Chart release workflow in Scholarkit; see [docs/releasing.md](docs/releasing.md). A release tags the version and publishes its notes; the browser app itself goes live with Promote.
- Chart is developed in the Scholarkit monorepo, in `apps/chart`, and mirrored to the public `dwarsbit/chart-oss` repository (GPL-3.0) on every change. Change it in Scholarkit: the next mirror overwrites changes made in the public repository. Keep it buildable on its own there: it may use the workspace's shared packages, nothing from other apps.
- The workflows in `.github/` run in the public repository, not in Scholarkit: CI and the release.
- Before you push: `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` for `@scholarkit/chart-app`, `@scholarkit/chart-editor` and `@scholarkit/chart`.
