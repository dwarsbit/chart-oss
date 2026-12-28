import type { AssistantReply, ChatMessage } from "@scholarkit/assistant";
import { NO_CHOICE, type Chart } from "@scholarkit/chart";
import { newChart, pasted } from "@scholarkit/chart-editor";
import { expect, it } from "vitest";
import { describedTest, isFor, isUsed, TestChat } from "./test-chat";

const SCORES = [
  ["Quizzed", 14, 18],
  ["Quizzed", 8, 11],
  ["Quizzed", 9, 15],
  ["Quizzed", 12, 17],
  ["Quizzed", 11, 14],
  ["Reread", 7, 10],
  ["Reread", 10, 11],
  ["Reread", 12, 13],
  ["Reread", 8, 9],
  ["Reread", 9, 12],
];
const table = ["Method\tBefore\tScore", ...SCORES.map((row) => row.join("\t"))];

function studyMethods(): Chart {
  const chart = newChart("Study methods", pasted(table.join("\n"))!.columns);
  const [method, , score] = chart.columns.map(({ id }) => id);
  return {
    ...chart,
    design: { ...chart.design, kind: "box", x: method!, y: score!, color: null },
    test: NO_CHOICE,
  };
}

/** A model that gives these answers one after the other. */
function asking(chart: Chart, replies: Array<Omit<AssistantReply, "role">>) {
  const seen: ChatMessage[][] = [];
  const chat = new TestChat();
  chat.use({
    chart,
    send: (messages, _tools, onText) => {
      seen.push([...messages]);
      const reply = replies.shift()!;
      onText(reply.content);
      return Promise.resolve({ role: "assistant", ...reply });
    },
  });
  const done = async () => {
    while (chat.conversation.working) await new Promise((next) => setTimeout(next));
  };
  return { chat, seen, done };
}
const change = (args: object): Omit<AssistantReply, "role"> => ({
  content: "",
  tool_calls: [
    {
      id: "1",
      type: "function",
      function: { name: "change_test", arguments: JSON.stringify(args) },
    },
  ],
});

it("tells the model the calculated answer and the columns, and no rows", async () => {
  const { chat, seen, done } = asking(studyMethods(), [{ content: "It depends." }]);
  chat.ask("Can I say that quizzing causes better scores?");
  await done();
  const [system, question] = seen[0]!;
  expect(system!.role).toBe("system");
  expect(question!.content).toContain("Test: Welch’s t-test, n = 10");
  expect(question!.content).toContain('"Before": numbers, could be taken into account');
  expect(question!.content).toContain("- 4.0: The difference");
  // Letters such as p come without the marks for italics.
  expect(question!.content).not.toMatch(/[\uE000-\uF8FF]/);
  expect(question!.content).not.toContain("Quizzed\t");
  expect(chat.entries().at(-1)).toMatchObject({ text: "It depends.", status: "done" });
});

it("offers another test, calculated by Chart, and changes nothing by itself", async () => {
  const chart = studyMethods();
  const { chat, seen, done } = asking(chart, [
    change({ takeIntoAccount: ["before"] }),
    { content: "Your table has earlier grades." },
  ]);
  chat.ask("What about how good they were already?");
  await done();
  expect(seen[1]!.at(-1)!.content).toContain("Test: ANCOVA");
  const last = chat.entries().at(-1)!;
  const [offered] = last.kind === "assistant" ? last.attachments : [];
  expect(offered!.label).toBe("Add Before to the test");
  expect(isUsed(offered!, chart)).toBe(false);
  expect(isUsed(offered!, { ...chart, test: offered!.choice })).toBe(true);
  // Another question makes it out of date.
  const asksElse = { ...chart, design: { ...chart.design, y: chart.columns[1]!.id } };
  expect(isFor(offered!, chart)).toBe(true);
  expect(isFor(offered!, asksElse)).toBe(false);
});

it("tells the model why a test can't be used", async () => {
  const { chat, seen, done } = asking(studyMethods(), [
    change({ takeIntoAccount: ["Mood"] }),
    change({ byOrder: false }),
    change({ byOrder: true }),
    { content: "Done." },
  ]);
  chat.ask("Try something");
  await done();
  expect(seen[1]!.at(-1)!.content).toBe(
    'Error: "Mood" can\'t be taken into account. These columns can: "Before".',
  );
  expect(seen[2]!.at(-1)!.content).toContain("the test the user has already");
  expect(seen[3]!.at(-1)!.content).toContain("Test: Mann-Whitney test");
  const last = chat.entries().at(-1)!;
  expect(last.kind === "assistant" && last.attachments[0]!.label).toBe(
    "Use the Mann-Whitney test",
  );
});

it("says why there is no answer", () => {
  const chart = studyMethods();
  const single = {
    ...chart,
    columns: chart.columns.map((column) => ({
      ...column,
      cells: [column.cells[0]!, column.cells[5]!],
    })),
  };
  expect(describedTest(single, NO_CHOICE)).toMatch(/There is no answer: \S/);
});
