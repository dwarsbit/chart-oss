import { AskBar, ConversationView } from "@scholarkit/assistant";
import { testOf } from "@scholarkit/chart";
import { ChartView, withTested, type ChartViewProps } from "@scholarkit/chart-editor";
import { t } from "@scholarkit/i18n";
import type { AccountState } from "@scholarkit/project-files";
import { Check, ChevronLeft, Plus } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { modelFor, useBlocked } from "@/lib/assistant";
import { isFor, isUsed, TestChat, type OfferedTest } from "@/lib/test-chat";

/** A chart with the assistant in the panel of its test. */
export function AskedChart({
  account,
  ...props
}: ChartViewProps & { account: AccountState["account"] }) {
  const { chart, onChange } = props;
  const [chat] = useState(() => new TestChat());
  const entries = useSyncExternalStore(chat.subscribe, chat.entries, chat.entries);
  const { working } = chat.conversation;
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const blocked = useBlocked(account);

  const { id } = chart;
  useEffect(() => chat.use({ chart, send: modelFor(id) }));
  // React may take the view away and put it back at once: that stops nothing.
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      queueMicrotask(() => mounted.current || chat.conversation.stop());
    };
  }, [chat]);

  const send = () => {
    if (!draft.trim() || working) return;
    chat.ask(draft);
    setDraft("");
    setOpen(true);
  };
  const talked = entries.length > 0;

  return (
    <ChartView
      {...props}
      assistant={{
        talk: open && talked && (
          <div className="assistant-inline ask-talk">
            <div className="ask-head">
              <button type="button" className="ask-link" onClick={() => setOpen(false)}>
                <ChevronLeft aria-hidden />
                {t("Back to the numbers")}
              </button>
              <button
                type="button"
                className="ask-link"
                onClick={() => {
                  chat.conversation.reset();
                  setOpen(false);
                  input.current?.focus();
                }}
              >
                {t("Start over")}
              </button>
            </div>
            <ConversationView
              entries={entries}
              plan={account?.plan}
              renderAttachment={(offered) => (
                <Offer
                  offered={offered}
                  chart={chart}
                  onUse={() => onChange(withTested({ ...chart, test: offered.choice }))}
                />
              )}
            />
          </div>
        ),
        bar: (
          <div className="assistant-inline">
            {talked && !open && (
              <button type="button" className="ask-link" onClick={() => setOpen(true)}>
                {t("Show what you asked")}
              </button>
            )}
            <AskBar
              value={draft}
              onChange={setDraft}
              onSend={send}
              onStop={() => chat.conversation.stop()}
              working={working}
              placeholder={
                blocked?.words ??
                (talked ? t("Ask something else") : t("Ask about this answer"))
              }
              disabled={blocked !== null}
              extra={
                blocked?.action && (
                  <button
                    type="button"
                    className="assistant-button"
                    data-variant="primary"
                    onClick={blocked.action.onClick}
                  >
                    {blocked.action.label}
                  </button>
                )
              }
              inputRef={input}
            />
          </div>
        ),
      }}
    />
  );
}

/** The button that uses the test that the assistant offers. */
function Offer({
  offered,
  chart,
  onUse,
}: {
  offered: OfferedTest;
  chart: ChartViewProps["chart"];
  onUse: () => void;
}) {
  const used = isUsed(offered, chart);
  const fits = isFor(offered, chart) && testOf(chart, offered.choice).is !== "refusal";
  return (
    <button
      type="button"
      className="cht-button"
      disabled={used || !fits}
      title={fits ? undefined : t("The chart has changed since. Ask again.")}
      onClick={onUse}
    >
      {used ? <Check aria-hidden /> : <Plus aria-hidden />}
      {offered.label}
    </button>
  );
}
