import { useFormatter, useTranslations } from "next-intl";
import type { Draft } from "@/contract/draft";
import { Link } from "@/i18n/navigation";

/** Cómo va el pago, en un renglón. Pagada no dice nada. */
export function DraftStatus({ draft, showLink = true }: { draft: Draft; showLink?: boolean }) {
  const t = useTranslations("Checkout");
  const format = useFormatter();
  if (draft.payment === "review") return <p className="mt-1 text-muted">{t("inReview")}</p>;
  if (draft.payment !== "unpaid" || !draft.draftExpiresAt) return null;
  return (
    <p className="mt-1 text-muted">
      {t("deadline", {
        date: format.dateTime(new Date(draft.draftExpiresAt), {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: draft.timezone,
        }),
      })}{" "}
      {showLink && (
        <Link href={`/panel/${draft.id}/pagar`} className="text-foreground underline underline-offset-4">
          {t("pay")}
        </Link>
      )}
    </p>
  );
}
