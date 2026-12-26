import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DoorLink } from "@/components/event/door-link";
import { InvitationHeader } from "@/components/invitation-header";
import { draftFeature, type Draft } from "@/contract/draft";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { apiGet, requireUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/panel/[id]/ingreso">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Entry" });
  return { title: t("title"), robots: { index: false } };
}

export default async function EntryPage({ params }: Props) {
  const { id, ...rest } = await params;
  const locale = rest.locale as Locale;
  await requireUser(locale, "client", `/panel/${id}/ingreso`);
  const path = `/invitations/${encodeURIComponent(id)}`;
  const [draft, { token }] = await Promise.all([
    apiGet<Draft>(path),
    apiGet<{ token: string | null }>(`${path}/door`),
  ]);
  const t = await getTranslations({ locale, namespace: "Entry" });
  const isOn = (["checkIn", "rsvp"] as const).every((key) => {
    const { included, enabled } = draftFeature(draft, key);
    return included && enabled;
  });

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <InvitationHeader draft={draft} />
      <p className="mt-8 max-w-prose">{t("intro")}</p>
      {isOn ? (
        <>
          <h2 className="mt-10 text-xl font-semibold">{t("linkTitle")}</h2>
          <p className="mt-1 max-w-prose text-muted">{t("linkHint")}</p>
          <DoorLink token={token} path={path} />
        </>
      ) : (
        <p className="mt-4 max-w-prose rounded-lg bg-liner px-4 py-3">
          {t("off")}{" "}
          <Link href={`/panel/${draft.id}`} className="font-medium underline underline-offset-4">
            {t("goTurnOn")}
          </Link>
        </p>
      )}
    </main>
  );
}
