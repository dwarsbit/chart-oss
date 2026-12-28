import { rowCount, toLink, type Chart } from "@scholarkit/chart";
import { BUTTON, Dialog, PRIMARY_BUTTON } from "@scholarkit/editor/components/Dialog";
import { t, tn } from "@scholarkit/i18n";
import { linkTo, toast } from "@scholarkit/small-app";
import { useMemo } from "react";

/** A browser and most chat apps cut a longer link off. */
const LONGEST_LINK = 30_000;

/** Says what a link holds before it is copied: the table can be people's data. */
export function LinkDialog({ chart, onClose }: { chart: Chart; onClose: () => void }) {
  const link = useMemo(() => linkTo(toLink(chart)), [chart]);
  const fits = link.length <= LONGEST_LINK;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast({ text: t("Copied the link") });
    } catch {
      toast({ text: t("Your browser didn’t allow copying.") });
    }
    onClose();
  };
  return (
    <Dialog title={t("Copy link")} onClose={onClose} className="is-wide">
      <p className="mt-2 text-[13px] leading-normal text-muted-foreground">
        {fits
          ? tn(
              rowCount(chart),
              "The link holds a copy of this chart and the row in its table. Anyone with the link can read it.",
              "The link holds a copy of this chart and all {count} rows of its table. Anyone with the link can read them.",
            )
          : t(
              "This table is too large for a link. Export an SVG with the data in it instead, which opens in Chart too.",
            )}
      </p>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" className={BUTTON} onClick={onClose}>
          {fits ? t("Cancel") : t("Close")}
        </button>
        {fits && (
          <button type="button" className={PRIMARY_BUTTON} onClick={() => void copy()}>
            {t("Copy link")}
          </button>
        )}
      </div>
    </Dialog>
  );
}
