import { designFor, NO_DESIGN, readTable, type Chart } from "@scholarkit/chart";
import { newChart } from "@scholarkit/chart-editor";
import { t } from "@scholarkit/i18n";
import penguins from "@/assets/penguins.csv?raw";

export interface Example {
  id: string;
  name: string;
  /** What is in it. */
  note: string;
  chart: Chart;
}

let made: Example[] | null = null;

/** Three questions someone can have about one table. */
export function examples(): Example[] {
  if (made) return made;
  const { columns } = readTable(penguins)!;
  const id = (name: string) => columns.find((column) => column.name === name)!.id;
  const [species, flipper, mass] = [id("Species"), id("Flipper (mm)"), id("Mass (g)")];
  const base = newChart(t("Penguins"), columns);
  const start = { ...NO_DESIGN, x: species, y: mass };
  made = [
    {
      id: "groups",
      name: t("Compare groups"),
      note: t("Body mass of three penguins"),
      chart: {
        ...base,
        design: {
          ...designFor("box", columns, start),
          color: species,
          points: true,
          counts: true,
        },
      },
    },
    {
      id: "relate",
      name: t("See how two numbers relate"),
      note: t("Flipper length and body mass"),
      chart: {
        ...base,
        design: { ...designFor("scatter", columns, start), x: flipper, color: species },
      },
    },
    {
      id: "spread",
      name: t("See how a number is spread"),
      note: t("Flipper length"),
      chart: {
        ...base,
        design: {
          ...designFor("histogram", columns, { ...start, y: flipper }),
          color: species,
        },
      },
    },
  ];
  return made;
}
