import { getTranslations } from "next-intl/server";
import type { QuestionInput } from "@/contract/guests";
import type { InvitationLocale } from "@/contract/invitation";

/** Preguntas ya escritas, en el idioma de la invitación. */
export async function questionPresets(locale: InvitationLocale): Promise<QuestionInput[]> {
  const t = await getTranslations({ locale, namespace: "Questions.presets" });
  const base = { scope: "person", isRequired: false, allowMultiple: false, options: [] } as const;
  const menus = ["menuClassic", "menuVegetarian", "menuVegan", "menuGlutenFree"] as const;
  return [
    {
      ...base,
      text: t("menu"),
      type: "choice",
      isRequired: true,
      options: menus.map((key) => ({ id: crypto.randomUUID(), text: t(key) })),
    },
    { ...base, options: [], text: t("allergy"), type: "text" },
    { ...base, options: [], text: t("wheelchair"), type: "yesNo" },
    { ...base, options: [], text: t("transport"), type: "yesNo", scope: "group" },
    { ...base, options: [], text: t("song"), type: "text", scope: "group" },
  ];
}
