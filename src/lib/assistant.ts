import { signInPage } from "@scholarkit/account-menu/addresses";
import { serverTurn, usePlusNeeded, type SendTurn } from "@scholarkit/assistant";
import { t } from "@scholarkit/i18n";
import type { AccountState } from "@scholarkit/project-files";
import { shelfNow } from "./shelf";

/** Why nothing can be asked now, and what to do about that. */
interface Blocked {
  words: string;
  action?: { label: string; onClick: () => void };
}

/** The model that answers questions about one chart: ours, with Plus and Pro. */
export const modelFor = (id: string): SendTurn =>
  serverTurn({
    app: "chart",
    // What its team allows counts for a chart in a project.
    project: () => shelfNow().homes[id]?.project.id,
  });

export function useBlocked(account: AccountState["account"]): Blocked | null {
  const plusNeeded = usePlusNeeded();
  if (account === undefined) return { words: t("Looking up your account…") };
  if (account === null)
    return {
      words: t("Sign in to ask, with Plus or Pro"),
      action: {
        label: t("Sign in"),
        onClick: () => window.location.assign(signInPage(window.location.href)),
      },
    };
  return account.plan === "free" ? plusNeeded : null;
}
