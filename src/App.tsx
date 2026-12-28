import { UpgradeProvider } from "@scholarkit/account-menu";
import { accountPage, signInPage } from "@scholarkit/account-menu/addresses";
import { emptyColumns, needsOf, planOf, type Chart } from "@scholarkit/chart";
import {
  ChartView,
  hasTests,
  newChart,
  PeopleNeeded,
  type ChartViewProps,
} from "@scholarkit/chart-editor";
import { messageOf } from "@scholarkit/editor/components/Dialog";
import { ServerError } from "@scholarkit/editor/lib/account";
import { t } from "@scholarkit/i18n";
import { OpenWork, useAccount, type AccountState } from "@scholarkit/project-files";
import { historyKey, isSaveKey, toast, Toaster } from "@scholarkit/small-app";
import { useEffect, useEffectEvent, useState } from "react";
import { AskedChart } from "./components/AskedChart";
import { ExportDialog } from "./components/ExportDialog";
import { Header } from "./components/Header";
import { LinkDialog } from "./components/LinkDialog";
import { Saving } from "./components/Saving";
import { Start } from "./components/Start";
import { openChart } from "./lib/files";
import { openWork, server } from "./lib/projects";
import {
  add,
  change,
  keepNow,
  openLinked,
  redo,
  startSaving,
  undo,
  useShelf,
} from "./lib/shelf";

const openLink = () => {
  if (!openLinked())
    toast({ text: t("This link is incomplete. Ask for it again, or copy all of it.") });
};

let addressed = false;
/** Opens the chart a project's page or item leads to: `?project=<id>&file=<path>`. */
async function openAddressed() {
  const url = new URL(window.location.href);
  const project = url.searchParams.get("project");
  const file = url.searchParams.get("file");
  if (addressed || !project || !file) return;
  addressed = true;
  try {
    openWork(await server.openWork("chart", project, file));
  } catch (error) {
    if (error instanceof ServerError && error.status === 401)
      return window.location.assign(signInPage(url.href));
    toast({ text: messageOf(error) });
  }
  window.history.replaceState(null, "", url.pathname);
}

/** A chart, with the assistant beside its test where this build has tests. */
function Editing({
  account,
  ...props
}: ChartViewProps & { account: AccountState["account"] }) {
  if (!hasTests) return <ChartView {...props} />;
  return (
    <UpgradeProvider
      onUpgrade={account ? (path) => window.location.assign(accountPage(path)) : null}
      plan={account?.plan}
    >
      <AskedChart {...props} account={account} />
    </UpgradeProvider>
  );
}

const emptyChart = () => newChart("", emptyColumns());

export function App() {
  const { docs, open } = useShelf();
  const chart = docs.find(({ id }) => id === open);
  const session = useAccount(server);
  const [opening, setOpening] = useState(false);
  const ask = () => setOpening(true);
  // An empty table to start in. The first thing in it makes it a chart of its own.
  const [draft, setDraft] = useState(emptyChart);
  const [used, setUsed] = useState(false);
  if (used && !chart) {
    setDraft(emptyChart());
    setUsed(false);
  }
  const shown = chart ?? draft;
  // How many people a study needs, which someone asks before there is a table.
  const [people, setPeople] = useState(false);
  if (people && chart) setPeople(false);

  useEffect(() => {
    openLink();
    void openAddressed();
    window.addEventListener("hashchange", openLink);
    const stop = startSaving(() =>
      toast({
        text: t("This browser couldn’t keep your work. Export it before you leave."),
      }),
    );
    return () => {
      window.removeEventListener("hashchange", openLink);
      stop();
    };
  }, []);

  useEffect(() => {
    document.title = chart?.name ? `${chart.name} | Chart` : "Chart";
  }, [chart?.name]);

  const id = chart?.id;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // A cell that someone is typing in has a history of its own.
      if ((event.target as Element | null)?.closest(".cht-cell-input")) return;
      const what = historyKey(event, true);
      if (!what || id === undefined || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      (what === "undo" ? undo : redo)(id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [id]);

  return (
    <div
      className="app sk-app"
      // A file dropped anywhere opens.
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes("Files")) event.preventDefault();
      }}
      onDrop={(event) => {
        const files = [...event.dataTransfer.files];
        if (!files.length) return;
        event.preventDefault();
        void (async () => {
          for (const file of files) await openChart(file);
        })();
      }}
    >
      <Around
        charts={docs}
        chart={chart}
        session={session}
        onOpen={ask}
        onHome={() => setPeople(false)}
      />
      {hasTests && people ? (
        <PeopleNeeded onBack={() => setPeople(false)} />
      ) : (
        // One view, before and after the first change: someone types on in the same table.
        <Editing
          key={shown.id}
          account={session.account}
          chart={shown}
          onChange={
            chart
              ? change
              : (next) => {
                  setUsed(true);
                  add(next);
                }
          }
          start={
            <Start
              charts={docs}
              account={session.account}
              onOpen={ask}
              onPeople={hasTests ? () => setPeople(true) : undefined}
            />
          }
        />
      )}
      {opening && (
        <OpenWork
          server={server}
          kind="chart"
          onOpen={openWork}
          onClose={() => setOpening(false)}
        />
      )}
      <Toaster />
    </div>
  );
}

const wantsSave = () => new URLSearchParams(window.location.search).has("save");

/** The header, and the dialogs it opens. */
function Around({
  charts,
  chart,
  session,
  onOpen,
  onHome,
}: {
  charts: readonly Chart[];
  chart: Chart | undefined;
  session: AccountState;
  onOpen: () => void;
  onHome: () => void;
}) {
  const [dialog, setDialog] = useState<"export" | "link" | null>(null);
  // Someone who signed in to save comes back to go on with that.
  const [saving, setSaving] = useState<{ elsewhere: boolean } | null>(() =>
    chart && wantsSave() ? { elsewhere: false } : null,
  );
  useEffect(() => {
    if (wantsSave()) window.history.replaceState(null, "", window.location.pathname);
  }, []);

  const withChart = (go: () => void) => () => {
    if (!chart) return;
    if (needsOf(chart).length || !planOf(chart))
      return toast({
        text: t("There is no chart yet. Add a table with numbers first."),
      });
    go();
  };
  const save = (elsewhere: boolean) =>
    withChart(() => {
      // Signing in leaves the page.
      keepNow();
      setSaving({ elsewhere });
    })();
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (!isSaveKey(event)) return;
    // Never the browser's own dialog, which saves the page.
    event.preventDefault();
    if (!document.querySelector("dialog[open]")) save(false);
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  return (
    <>
      <Header
        charts={charts}
        chart={chart}
        onSave={save}
        onOpen={onOpen}
        onHome={onHome}
        onExport={withChart(() => setDialog("export"))}
        onLink={() => setDialog("link")}
        {...session}
      />
      {chart && dialog === "export" && (
        <ExportDialog
          chart={chart}
          onSave={() => {
            setDialog(null);
            save(false);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {chart && dialog === "link" && (
        <LinkDialog chart={chart} onClose={() => setDialog(null)} />
      )}
      {chart && saving && (
        <Saving
          chart={chart}
          account={session.account}
          elsewhere={saving.elsewhere}
          onExport={() => {
            setSaving(null);
            setDialog("export");
          }}
          onClose={() => setSaving(null)}
        />
      )}
    </>
  );
}
