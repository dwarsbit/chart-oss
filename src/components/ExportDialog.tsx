import {
  dotsIn,
  keptOf,
  LETTERS,
  lostIn,
  made,
  MOST_DOTS,
  PALETTES,
  rowCount,
  SIZES,
  texOf,
  toCsv,
  toPdf,
  toSvg,
  type Chart,
  type Size,
} from "@scholarkit/chart";
import {
  chartWords,
  paletteName,
  Pick,
  Segments,
  sizeName,
} from "@scholarkit/chart-editor";
import { BUTTON, Dialog, PRIMARY_BUTTON } from "@scholarkit/editor/components/Dialog";
import { t, tn } from "@scholarkit/i18n";
import { rich } from "@scholarkit/i18n/react";
import { download, fileName, pngOf, toast } from "@scholarkit/small-app";
import { useMemo, useState } from "react";
import { change } from "@/lib/shelf";

type Kind = "pdf" | "svg" | "png" | "tex" | "csv";

/** What stays the same in every language. */
const KINDS: Array<{ value: Kind; name: string }> = [
  { value: "pdf", name: "PDF" },
  { value: "svg", name: "SVG" },
  { value: "png", name: "PNG" },
  { value: "tex", name: "LaTeX" },
  { value: "csv", name: "CSV" },
];
const nameOf = (kind: Kind) => KINDS.find(({ value }) => value === kind)!.name;

const DPI = [300, 600];
/** Millimeters as pixels of a screen. */
const pixels = (mm: number) => (mm / 25.4) * 96;
const PREAMBLE = "\\usepackage{pgfplots} \\pgfplotsset{compat=1.18}";

export function ExportDialog({
  chart,
  onSave,
  onClose,
}: {
  chart: Chart;
  onSave: () => void;
  onClose: () => void;
}) {
  const [kind, setKind] = useState<Kind>("pdf");
  const [keep, setKeep] = useState(true);
  const [dpi, setDpi] = useState(300);
  const { style } = chart;
  const { width, height } = SIZES[style.size];
  const own = useMemo(() => made(chart, chartWords()), [chart]);
  const file = fileName(chart.name, "chart");
  const rows = rowCount(chart);
  const canKeep = kind === "pdf" || kind === "svg";
  const code = useMemo(
    () => (own && kind === "tex" && dotsIn(own.drawn) <= MOST_DOTS ? texOf(own) : null),
    [own, kind],
  );
  const src = useMemo(
    () => own && `data:image/svg+xml,${encodeURIComponent(toSvg(own))}`,
    [own],
  );
  if (!own || !src) return null;
  const lost = kind === "pdf" ? lostIn(own) : [];
  const kept = keep ? keptOf(chart) : undefined;

  const save = async () => {
    switch (kind) {
      case "pdf":
        return download(`${file}.pdf`, toPdf(own, kept) as BlobPart, "application/pdf");
      case "svg":
        return download(
          // The second ending says that Chart opens it.
          `${file}${kept ? ".chart" : ""}.svg`,
          toSvg(own, kept),
          "image/svg+xml",
        );
      case "png":
        return download(
          `${file}.png`,
          await pngOf(
            toSvg(own),
            { width: pixels(width), height: pixels(height) },
            dpi,
          ),
          "image/png",
        );
      case "tex":
        return code && download(`${file}.tex`, `${code}\n`, "application/x-tex");
      case "csv":
        return download(`${file}.csv`, toCsv(chart.columns), "text/csv");
    }
  };
  const copy = () =>
    code &&
    void navigator.clipboard.writeText(code).then(
      () => toast({ text: t("Copied the code") }),
      () =>
        toast({
          text: t("Your browser didn’t allow copying. Export the file instead."),
        }),
    );

  return (
    <Dialog title={t("Export")} onClose={onClose} className="export chart-export">
      <div className="chart-export-body">
        <figure>
          <div className="chart-paper">
            <img src={src} alt={own.plan.alt} />
          </div>
          <figcaption>
            {t("{width} by {height} mm, text of {points} points", {
              width,
              height,
              points: LETTERS[style.size],
            })}
          </figcaption>
        </figure>
        <div className="chart-export-what">
          <Segments label={t("File")} value={kind} options={KINDS} onChange={setKind} />
          {kind !== "csv" && (
            <>
              <Pick
                label={t("Size")}
                entries={(Object.keys(SIZES) as Size[]).map((size) => ({
                  label: sizeName(size),
                  checked: size === style.size,
                  onSelect: () => change({ ...chart, style: { ...style, size } }),
                }))}
              >
                {sizeName(style.size)}
              </Pick>
              <Pick
                label={t("Colors")}
                entries={PALETTES.map((palette) => ({
                  label: colorsNamed(palette),
                  checked: palette === style.palette,
                  onSelect: () => change({ ...chart, style: { ...style, palette } }),
                }))}
              >
                {colorsNamed(style.palette)}
              </Pick>
            </>
          )}
          {kind === "png" && (
            <Segments
              label={t("Dots per inch")}
              value={String(dpi)}
              options={DPI.map((one) => ({ value: String(one), name: String(one) }))}
              onChange={(one) => setDpi(Number(one))}
            />
          )}
          {canKeep && (
            <label className="chart-keep">
              <input
                type="checkbox"
                checked={keep}
                onChange={(event) => setKeep(event.target.checked)}
              />
              <span>
                <b>{t("Keep the data in the file")}</b>
                <small>
                  {t("You can open the file in Chart again and change it.")}{" "}
                  {tn(
                    rows,
                    "Anyone who gets the file can read the row in it.",
                    "Anyone who gets the file can read all {count} rows.",
                  )}
                </small>
              </span>
            </label>
          )}
          {lost.length > 0 && (
            <p>
              {t(
                "Our PDF files can’t show {letters}. Export an SVG or PNG to keep them.",
                { letters: lost.slice(0, 8).join(" ") },
              )}
            </p>
          )}
          {kind === "tex" &&
            (code ? (
              <p>
                {rich(
                  "The chart is drawn in the letters of your paper. Add this to your preamble: <0>{code}</0>",
                  [(text) => <code className="select-text">{text}</code>],
                  { code: PREAMBLE },
                )}
              </p>
            ) : (
              <p>
                {t(
                  "This chart has more dots than LaTeX can draw. Export a PDF, or turn off All points.",
                )}
              </p>
            ))}
          {kind === "png" && (
            <p>{t("For Word and slides. A PNG can’t be opened in Chart again.")}</p>
          )}
          {kind === "csv" && (
            <p>{t("The table without the chart, for Excel, R or SPSS.")}</p>
          )}
          <div className="chart-export-actions">
            <button
              type="button"
              className={BUTTON}
              onClick={kind === "tex" ? copy : onSave}
              disabled={kind === "tex" && !code}
            >
              {kind === "tex" ? t("Copy code") : t("Save to a project")}
            </button>
            <button
              type="button"
              className={PRIMARY_BUTTON}
              disabled={kind === "tex" && !code}
              onClick={() =>
                void save().catch(() =>
                  toast({
                    text: t("The picture couldn’t be made. Try a PDF or an SVG."),
                  }),
                )
              }
            >
              {t("Export {kind}", { kind: nameOf(kind) })}
            </button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}

const colorsNamed = (palette: Chart["style"]["palette"]) =>
  palette === "colors" ? t("Works with color blindness") : paletteName(palette);
