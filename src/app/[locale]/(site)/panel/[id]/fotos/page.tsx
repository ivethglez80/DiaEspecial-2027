import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { PhotoPanel } from "@/components/event/photo-panel";
import { InvitationHeader } from "@/components/invitation-header";
import { primaryButton } from "@/components/styles";
import { draftFeature, type Draft } from "@/contract/draft";
import type { PhotoList } from "@/contract/event";
import type { Locale } from "@/i18n/routing";
import { apiGet, requireUser } from "@/lib/server-api";

type Props = PageProps<"/[locale]/panel/[id]/fotos">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: "Photos" });
  return { title: t("title"), robots: { index: false } };
}

export default async function PhotosPage({ params }: Props) {
  const { id, ...rest } = await params;
  const locale = rest.locale as Locale;
  await requireUser(locale, "client", `/panel/${id}/fotos`);
  const path = `/invitations/${encodeURIComponent(id)}`;
  const [draft, { photos, downloadUntil, isPurged }] = await Promise.all([
    apiGet<Draft>(path),
    apiGet<PhotoList>(`${path}/photos`),
  ]);
  const t = await getTranslations({ locale, namespace: "Photos" });
  const format = await getFormatter({ locale });
  const { included, enabled } = draftFeature(draft, "guestPhotos");
  const date = downloadUntil && format.dateTime(new Date(downloadUntil), { dateStyle: "long", timeZone: draft.timezone });

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
      <InvitationHeader draft={draft} />
      <div className="mt-8 max-w-prose space-y-3">
        {isPurged ? (
          <p>{t("purged")}</p>
        ) : !included ? (
          <p>{t("notIncluded")}</p>
        ) : (
          <>
            <p>{enabled ? t("intro") : t("off")}</p>
            {date && <p className="font-medium">{t("until", { date })}</p>}
          </>
        )}
      </div>
      {photos.length > 0 ? (
        <>
          <p className="mt-8">
            {/* Pasa por /api: es una descarga, no una página del sitio. */}
            <a href={`/api${path}/photos/download`} download className={primaryButton}>
              {t("download", { count: photos.length })}
            </a>
          </p>
          <PhotoPanel photos={photos} path={path} />
        </>
      ) : (
        included && !isPurged && <p className="mt-8 max-w-prose text-muted">{t("empty")}</p>
      )}
    </main>
  );
}
