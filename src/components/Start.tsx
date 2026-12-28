import { newId, planOf, type Chart } from "@scholarkit/chart";
import { chartWords, KindIcon, Picture } from "@scholarkit/chart-editor";
import type { Account } from "@scholarkit/editor/lib/account";
import { t } from "@scholarkit/i18n";
import { ChevronRight, FolderOpen, Users, X } from "lucide-react";
import { useMemo } from "react";
import { examples, type Example } from "@/lib/examples";
import { named, openFile } from "@/lib/files";
import { add, show } from "@/lib/shelf";
import { closeChart } from "./Header";

/** What is on the start page under the ways to bring a table in. */
export function Start({
  charts,
  account,
  onOpen,
  onPeople,
}: {
  charts: readonly Chart[];
  account: Account | null | undefined;
  /** Asks for a chart in a project. */
  onOpen: () => void;
  /** Works out how many people a study needs, where a build has the tests. */
  onPeople: (() => void) | undefined;
}) {
  return (
    <>
      {charts.length > 0 && (
        <>
          <h3>{t("Your charts")}</h3>
          <div className="start-own-list">
            {charts.map((chart) => (
              <span key={chart.id} className="start-own">
                <button type="button" onClick={() => show(chart.id)}>
                  <KindIcon kind={chart.design.kind} />
                  <span>{named(chart)}</span>
                </button>
                <button
                  type="button"
                  className="start-close"
                  aria-label={t("Close “{name}”", { name: named(chart) })}
                  title={t("Close")}
                  onClick={() => {
                    closeChart(chart);
                    show(null);
                  }}
                >
                  <X aria-hidden />
                </button>
              </span>
            ))}
          </div>
        </>
      )}
      <h3>{t("Or start with an example")}</h3>
      <div className="start-cards">
        {examples().map((example) => (
          <ExampleCard key={example.id} example={example} />
        ))}
      </div>
      {onPeople && (
        <>
          <h3>{t("Before you collect data")}</h3>
          <button type="button" className="start-ask" onClick={onPeople}>
            <Users aria-hidden />
            <span>
              <b>{t("How many people do you need?")}</b>
              <small>
                {t("Work out how large a study has to be to find a difference.")}
              </small>
            </span>
            <ChevronRight aria-hidden />
          </button>
        </>
      )}
      <p className="start-more">
        <button
          type="button"
          className="cht-button is-quiet"
          onClick={() => void openFile()}
        >
          <FolderOpen aria-hidden />
          {t("Open a chart from a file…")}
        </button>
        {account && (
          <button type="button" className="cht-button is-quiet" onClick={onOpen}>
            <FolderOpen aria-hidden />
            {t("Open from a project…")}
          </button>
        )}
      </p>
    </>
  );
}

function ExampleCard({ example }: { example: Example }) {
  const { chart, name, note } = example;
  const words = useMemo(() => chartWords(), []);
  const plan = useMemo(() => {
    // Smaller than the real one, so with less in it.
    const plain = { ...chart.design, points: false, counts: false, band: false };
    const small = planOf({ ...chart, design: plain }, words);
    return (
      small && {
        ...small,
        legend: [],
        across: { ...small.across, label: "" },
        up: { ...small.up, label: "" },
      }
    );
  }, [chart, words]);
  return (
    <button
      type="button"
      className="start-card"
      onClick={() => add({ ...chart, id: newId() })}
    >
      {plan && <Picture plan={plan} style={chart.style} words={words} height={140} />}
      <b>{name}</b>
      <small>{note}</small>
    </button>
  );
}
