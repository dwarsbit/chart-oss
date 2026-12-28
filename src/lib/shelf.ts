import { fromLink, readChart, type Chart } from "@scholarkit/chart";
import { readPartPlace, type PartPlace } from "@scholarkit/project-files";
import { createShelf } from "@scholarkit/small-app";

/** The open charts, kept in this browser, with the place of those that are in a project. */
export const shelf = createShelf<Chart, PartPlace>({
  storageKey: "chart.documents",
  read: readChart,
  fromLink,
  readPlace: readPartPlace,
});

export const {
  useShelf,
  shelfNow,
  startSaving,
  keepNow,
  home,
  isChanged,
  setHome,
  show,
  add,
  close,
  change,
  canUndo,
  canRedo,
  undo,
  redo,
  openLinked,
} = shelf;
