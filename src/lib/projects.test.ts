// @vitest-environment happy-dom
import { chartIn, type Chart } from "@scholarkit/chart";
import type { WorkApp } from "@scholarkit/project-files";
import { withDpi } from "@scholarkit/small-app";
import { expect, it } from "vitest";
import { examples } from "./examples";
import { workOf } from "./projects";

const filesOf = async (chart: Chart, app: WorkApp) =>
  (await workOf(chart).files(app)).map((file) => {
    if (!("bytes" in file)) throw new Error("not a picture");
    return { ending: file.ending, bytes: file.bytes };
  });

it("saves every example so that it opens again", async () => {
  for (const { id, chart } of examples()) {
    const [picture, ...more] = await filesOf(chart, "cursive");
    expect(more).toEqual([]);
    expect(picture.ending).toBe(".chart.svg");
    const again = chartIn(picture.bytes);
    expect(again?.design, id).toEqual(chart.design);
    expect(again?.columns, id).toEqual(chart.columns);
  }
});

it("leaves the table out of the PDF for a paper", async () => {
  const [{ chart }] = examples();
  const [picture, pdf] = await filesOf(chart, "polemic");
  expect(picture.ending).toBe(".chart.svg");
  expect(pdf.ending).toBe(".pdf");
  expect(chartIn(pdf.bytes)).toBeNull();
});

it("writes a figure with the chart's name in it", () => {
  const [{ chart }] = examples();
  const { code, preamble } = workOf({ ...chart, name: "50% & up" }).figure(
    "figures/up",
  );
  expect(code).toContain("\\includegraphics{figures/up}");
  expect(code).toContain("\\caption{50\\% \\& up}");
  expect(code).toContain("\\label{fig:up}");
  expect(preamble).toBe("\\usepackage{graphicx}");
});

it("writes the size on paper into a PNG", () => {
  const png = new Uint8Array(33 + 12);
  const { buffer } = withDpi(png, 300);
  const view = new DataView(buffer);
  expect(new TextDecoder().decode(new Uint8Array(buffer, 37, 4))).toBe("pHYs");
  expect(view.getUint32(41)).toBe(11811);
  // The sum of a known chunk: 300 dpi in both directions.
  expect(view.getUint32(50).toString(16)).toBe("78a53f76");
});
