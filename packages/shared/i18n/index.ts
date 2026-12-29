import ru from "./translations/ru.json";
import fr from "./translations/fr.json";
import en from "./translations/en.json";
import es from "./translations/es.json";

export const translations = { ru, fr, en, es } as const;

export type Locale = keyof typeof translations;

export const SUPPORTED_LOCALES: Locale[] = ["ru", "fr", "en", "es"];

export const LANGUAGE_OPTIONS = [
  { code: "ru", label: "Русский", nativeName: "Русский" },
  { code: "fr", label: "Français", nativeName: "Français" },
  { code: "en", label: "English", nativeName: "English" },
  { code: "es", label: "Español", nativeName: "Español" },
] as const;

export function resolveLocale(language?: string | null): Locale {
  const normalized = language?.toLowerCase().replace("_", "-");

  if (!normalized) return "ru";

  const baseLanguage = normalized.split("-")[0];

  return SUPPORTED_LOCALES.includes(baseLanguage as Locale)
    ? (baseLanguage as Locale)
    : "ru";
}

export function getTranslations(locale: Locale) {
  return translations[locale];
}
