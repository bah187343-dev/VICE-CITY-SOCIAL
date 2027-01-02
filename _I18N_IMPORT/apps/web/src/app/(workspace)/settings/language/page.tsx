"use client";

import {
  useLanguage,
  SUPPORTED_LOCALES,
  LOCALE_LABELS,
  type Locale,
} from "@/components/LanguageProvider";
import {
  SettingsShell,
  SettingsCard,
  SettingsMessage,
} from "@/components/settings/SettingsShell";

const descriptions: Record<Locale, string> = {
  fr: "La langue choisie est appliquée immédiatement à VICE CITY.",
  ru: "Выбранный язык сразу применяется в VICE CITY.",
  en: "Your selected language is applied immediately across VICE CITY.",
  es: "El idioma seleccionado se aplica inmediatamente en VICE CITY.",
};

const about: Record<Locale, string> = {
  fr: "VICE CITY prend en charge quatre langues. Votre choix est conservé sur cet appareil.",
  ru: "VICE CITY поддерживает четыре языка. Ваш выбор сохраняется на этом устройстве.",
  en: "VICE CITY supports four languages. Your choice is saved on this device.",
  es: "VICE CITY admite cuatro idiomas. Tu elección se guarda en este dispositivo.",
};

const titles: Record<Locale, string> = {
  fr: "Langue de l'interface",
  ru: "Язык интерфейса",
  en: "Interface language",
  es: "Idioma de la interfaz",
};

const aboutTitles: Record<Locale, string> = {
  fr: "À propos des langues",
  ru: "О языках",
  en: "About languages",
  es: "Acerca de los idiomas",
};

const updatedMessages: Record<Locale, string> = {
  fr: "Langue mise à jour.",
  ru: "Язык обновлён.",
  en: "Language updated.",
  es: "Idioma actualizado.",
};

export default function LanguageSettingsPage() {
  const { locale, setLocale } = useLanguage();

  return (
    <SettingsShell title={titles[locale]}>
      <SettingsCard title={titles[locale]} description={descriptions[locale]}>
        <div className="vc-settings-radio-list">
          {SUPPORTED_LOCALES.map((code) => (
            <label className="vc-settings-radio" key={code}>
              <input
                type="radio"
                name="locale"
                checked={locale === code}
                onChange={() => setLocale(code)}
              />
              <span>
                <strong>{LOCALE_LABELS[code]}</strong>
                <small>{code.toUpperCase()}</small>
              </span>
            </label>
          ))}
        </div>
      </SettingsCard>

      <SettingsCard title={aboutTitles[locale]}>
        <div className="vc-settings-note">{about[locale]}</div>
      </SettingsCard>

      <SettingsMessage message={updatedMessages[locale]} />
    </SettingsShell>
  );
}
