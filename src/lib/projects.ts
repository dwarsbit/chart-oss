import {
  chartIn,
  figureOf,
  keptOf,
  lostIn,
  made,
  SIZES,
  toPdf,
  toSvg,
  type Chart,
} from "@scholarkit/chart";
import { chartWords } from "@scholarkit/chart-editor";
import { t } from "@scholarkit/i18n";
import {
  openOnShelf,
  ProjectFilesServer,
  type OpenedWork,
  type SaveAnswer,
  type Work,
} from "@scholarkit/project-files";
import { toast } from "@scholarkit/small-app";
import { named } from "./files";
import { setHome, shelf } from "./shelf";

/** Projects are on the Scholarkit server. Only someone who signs in uses it. */
export const server = new ProjectFilesServer();

/**
 * A chart as `SaveWork` takes it: a picture with its table, so that it opens again, and beside it
 * the PDF for a paper. That one leaves the table out, as a paper goes to others.
 */
export const workOf = (chart: Chart): Work => ({
  kind: "chart",
  appName: "Chart",
  name: named(chart),
  files: async (app) => {
    const own = made(chart, chartWords());
    if (!own) throw new Error(t("There is no chart to save yet."));
    const picture = {
      ending: ".chart.svg",
      bytes: new TextEncoder().encode(toSvg(own, keptOf(chart))),
      type: "image/svg+xml",
    };
    return app === "polemic"
      ? [picture, { ending: ".pdf", bytes: toPdf(own), type: "application/pdf" }]
      : [picture];
  },
  figure: (stem) => ({
    code: figureOf(named(chart), stem, SIZES[chart.style.size].width),
    preamble: "\\usepackage{graphicx}",
  }),
});

/** Letters of a chart that its PDF can't show; empty when all is well. */
export const lostOf = (chart: Chart): string[] => {
  const own = made(chart, chartWords());
  return own ? lostIn(own) : [];
};

/** Keeps where a chart was saved, so the next save goes to the same file. */
export const saved = (chart: Chart, { project, path, version }: SaveAnswer) =>
  setHome(chart, { project, path, version, part: "" });

/** Shows a chart from a project, in its own tab. */
export function openWork(work: OpenedWork) {
  const say = openOnShelf(shelf, work, chartIn(work.text), {
    appName: "Chart",
    partIn: () => "",
    codes: () => [],
  });
  if (say) toast({ text: say });
}
