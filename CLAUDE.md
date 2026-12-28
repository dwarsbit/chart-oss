# Notes for agents

- Every piece of user-facing text (interface strings, errors, docs, README, changelog) follows [CONTENT.md](CONTENT.md). It is Polemic's content style; where it says Polemic, read Chart.
- Chart isn't shown to anyone yet. Until it is, no page, menu, changelog or other app mentions it, and what the other apps and the server do with it stays behind the features `chart` and `chart-tests` (`docs/feature-flags.md` in Scholarkit). Its address works already, for trying it: search engines are told to leave it out (`docker/web/Caddyfile`).
- The interface follows the Polemic UI kit, as the other apps do: the editor package's tokens (mauve grays), with orchid `#A2499A` as Chart's one tint (`src/index.css`), 28px rows, sentence case. The data's colors are never the app's.
- The engine is `packages/chart` (`@scholarkit/chart`): no interface and no text of its own language in it. The screens and their words are in `packages/chart-editor`, shared with Cursive and Polemic: a change there is a change to those apps too.
- What a chart leaves out, it says: rows without a value, groups without a color, a table that is too long. Bars always start at 0.
- A file or link can hold the whole table, which can be people's data. Whatever shares one says so first, and what is published leaves it out.
- What every small app has (kept documents, links, undo, toasts, the header's look) is in `packages/small-app` (`@scholarkit/small-app`). It holds no text.
- Before you push: `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` for `@scholarkit/chart-app`, `@scholarkit/chart-editor` and `@scholarkit/chart`.
