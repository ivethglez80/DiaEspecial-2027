import type { routing } from "@/i18n/routing";
import type messages from "@/messages/es.json";

// Hace que TypeScript avise si se usa un idioma o un texto que no existe.
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
