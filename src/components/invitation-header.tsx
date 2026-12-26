import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import type { Draft } from "@/contract/draft";
import { DraftStatus } from "./checkout/draft-status";
import { InvitationNav } from "./invitation-nav";

/** Título y secciones de una invitación en el panel. */
export async function InvitationHeader({ draft, action }: { draft: Draft; action?: ReactNode }) {
  const t = await getTranslations("Editor");
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight wrap-anywhere">
          {draft.hosts?.map(({ name }) => name).join(" & ") ?? t("editTitle")}
        </h1>
        {action}
      </div>
      <DraftStatus draft={draft} />
      {"rsvp" in draft.plan.features && <InvitationNav id={draft.id} />}
    </>
  );
}
