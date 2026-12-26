import { useFormatter, useLocale, useTranslations } from "next-intl";
import { localize } from "@/contract/catalog";
import type { Client, ClientInvitation } from "@/contract/clients";
import { formatPesos } from "@/lib/money";
import { quietButton } from "../styles";
import { Badge, DeleteButton } from "../ui";

export function ClientList({ clients }: { clients: Client[] }) {
  const t = useTranslations("Admin.clientList");
  const format = useFormatter();
  return (
    <ul className="mt-4 divide-y divide-border border-y border-border">
      {clients.map(({ id, name, email, createdAt, paidCents, folder, invitations }) => (
        <li key={id} className="grid gap-x-10 gap-y-4 py-6 md:grid-cols-2">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold wrap-anywhere">{name}</h2>
            <a href={`mailto:${email}`} className="wrap-anywhere underline underline-offset-4">
              {email}
            </a>
            <p className="mt-1 text-sm text-muted">
              {t("since", {
                date: format.dateTime(new Date(createdAt), {
                  dateStyle: "medium",
                  timeZone: "America/Argentina/Buenos_Aires",
                }),
              })}
            </p>
            {paidCents > 0 && <p className="mt-1">{t("paid", { price: formatPesos(format, paidCents) })}</p>}
            {folder && (
              <p className="mt-1 text-sm text-muted">
                {t("folder")} <code className="wrap-anywhere text-foreground select-all">{folder}</code>
              </p>
            )}
          </div>
          {invitations.length > 0 ? (
            <ul className="space-y-4">
              {invitations.map((invitation) => (
                <InvitationRow key={invitation.id} invitation={invitation} />
              ))}
            </ul>
          ) : (
            <p className="text-muted">{t("noInvitations")}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

function InvitationRow({ invitation }: { invitation: ClientInvitation }) {
  const { names, planName, status, eventAt, timezone, slug, files, photosUntil, hasCopy } = invitation;
  const hasFiles = files.couple + files.guests > 0;
  const t = useTranslations("Admin.clientList");
  const locale = useLocale();
  const format = useFormatter();
  const date = (value: string) => format.dateTime(new Date(value), { dateStyle: "medium", timeZone: timezone });
  const title = names?.join(" & ") ?? t("unnamed");
  return (
    <li>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h3 className="min-w-0 font-semibold wrap-anywhere">
          {slug ? (
            <a href={`/${locale}/i/${slug}`} target="_blank" className="underline underline-offset-4">
              {title}
            </a>
          ) : (
            title
          )}
        </h3>
        <Badge>{t(`status.${status}`)}</Badge>
      </div>
      <p className="text-sm text-muted">
        {t("plan", { plan: localize(planName, locale) })}
        {eventAt && ` ${t("wedding", { date: date(eventAt) })}`}
      </p>
      {hasFiles && <p className="mt-1 text-sm">{t("files", files)}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-3 empty:hidden">
        {hasFiles && (
          <a href={`/api/admin/invitations/${invitation.id}/files`} download className={quietButton}>
            {t("downloadFiles")}
          </a>
        )}
        {hasCopy && (
          <a href={`/${locale}/admin/invitaciones/${invitation.id}/copia`} target="_blank" className={quietButton}>
            {t("openCopy")}
          </a>
        )}
        {status === "expired" && hasFiles && (
          <DeleteButton
            name={title}
            label={t("deleteFiles")}
            title={t("deleteFilesTitle", { name: title })}
            path={`/admin/invitations/${invitation.id}/files`}
            text={
              photosUntil
                ? `${t("deleteFilesText")} ${t("photosPromised", { date: date(photosUntil) })}`
                : t("deleteFilesText")
            }
            conflict={t("notExpired")}
          />
        )}
      </div>
    </li>
  );
}
