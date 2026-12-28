// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { App } from "./App";
import { shelfNow } from "./lib/shelf";

let root: Root;
let page: HTMLElement;

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  vi.stubGlobal("fetch", () =>
    Promise.resolve(Response.json({ error: "x" }, { status: 401 })),
  );
  page = document.createElement("div");
  document.body.append(page);
  root = createRoot(page);
  // happy-dom has no popovers.
  Object.assign(HTMLElement.prototype, { showPopover() {}, hidePopover() {} });
  act(() => root.render(<App />));
  // The chart of the test before is still open.
  act(() => page.querySelector<HTMLElement>(".bar-home")?.click());
});
afterEach(() => {
  act(() => root.unmount());
  page.remove();
  vi.unstubAllGlobals();
});

const press = (key: string, more: KeyboardEventInit = {}) =>
  act(() => {
    document.activeElement!.dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...more }),
    );
  });
/** The first letter opens the cell, and the rest goes in its field. */
const type = (text: string) => {
  press(text[0]);
  if (text.length > 1)
    act(() => {
      const field = page.querySelector<HTMLInputElement>(".cht-cell-input")!;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(
        field,
        text,
      );
      field.dispatchEvent(new Event("input", { bubbles: true }));
    });
};
const chart = () => {
  const { docs, open } = shelfNow();
  return docs.find(({ id }) => id === open);
};
const table = () =>
  chart()!.columns.map(({ cells }) => cells.join(" ").trim().replace(/\s+/g, " "));

it("becomes a chart while someone types a table, in one go", () => {
  act(() => page.querySelector<HTMLElement>(".cht-sheet")!.focus());
  for (const [group, value] of [
    ["A", "3.5"],
    ["B", "5"],
    ["A", "4"],
  ]) {
    type(group);
    press("Tab");
    type(value);
    // Goes to the start of the next row.
    press("Enter");
  }
  expect(table().slice(0, 2)).toEqual(["A B A", "3.5 5 4"]);
  expect(chart()!.columns[1].type).toBe("number");
  expect(chart()!.design.y).toBe(chart()!.columns[1].id);
  expect(page.querySelector(".cht-picture svg")).not.toBeNull();
  // One step for each cell.
  press("z", { ctrlKey: true });
  expect(table()[1]).toBe("3.5 5");
});

it("takes a pasted table where the browser hands it to the page, as Firefox does", () => {
  const paste = () => {
    const event = new Event("paste", { bubbles: true, cancelable: true });
    const clipboardData = { getData: () => "Group\tMass\nA\t1.5\nB\t2.5" };
    act(() => document.body.dispatchEvent(Object.assign(event, { clipboardData })));
    return event.defaultPrevented;
  };
  act(() => (document.activeElement as HTMLElement | null)?.blur());
  expect(paste()).toBe(false);
  act(() => page.querySelector<HTMLElement>(".cht-sheet")!.focus());
  expect(paste()).toBe(true);
  expect(table()).toEqual(["A B", "1.5 2.5"]);
});

it("opens an example as a chart of its own each time", () => {
  const before = shelfNow().docs.length;
  const open = () => act(() => page.querySelector<HTMLElement>(".start-card")!.click());
  open();
  const { id } = chart()!;
  expect(page.querySelector(".cht-numbers")!.textContent).toContain("151");
  act(() => page.querySelector<HTMLElement>(".bar-home")!.click());
  open();
  expect(chart()!.id).not.toBe(id);
  expect(shelfNow().docs).toHaveLength(before + 2);
});

it("says what a link holds before it is copied", () => {
  act(() => page.querySelector<HTMLElement>(".start-card")!.click());
  act(() => page.querySelector<HTMLElement>(".bar-link")!.click());
  expect(document.querySelector("dialog")!.textContent).toContain("all 344 rows");
});
