import type { Chart } from "@scholarkit/chart";
import { chartOf, FILES, readFile, type ReadFile } from "@scholarkit/chart-editor";
import { t } from "@scholarkit/i18n";
import { pickFile, toast } from "@scholarkit/small-app";
import { add } from "./shelf";

/** Asks for a file and opens it. */
export async function openFile() {
  const file = await pickFile(FILES);
  if (file) await openChart(file);
}

/** Opens a table as a new chart, or the chart in a file that we made. */
export async function openChart(file: File) {
  let read: ReadFile;
  try {
    read = await readFile(file);
  } catch {
    // The file is gone, or its disk is.
    return toast({
      text: t("“{name}” can’t be read. Check that it is still there.", {
        name: file.name,
      }),
    });
  }
  if (read.is === "problem") return toast({ text: read.text });
  const opened = chartOf(read);
  if (!opened)
    return toast({ text: t("“{name}” has no table in it.", { name: file.name }) });
  add(opened.chart);
  if (opened.note) toast({ text: opened.note });
}

export const named = ({ name }: Pick<Chart, "name">): string => name || t("Untitled");
