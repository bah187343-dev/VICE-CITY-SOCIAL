"use client";

import { useLanguage, SUPPORTED_LOCALES, LOCALE_LABELS, type Locale } from "@/components/LanguageProvider";
import {
  SettingsShell,
  SettingsCard,
  SettingsMessage,
} from "@/components/settings/SettingsShell";

const descriptions: Record<Locale, string> = {
  fr: "La langue choisie est appliquée immédiatement à VICE CITY.",
  ru: "Выбранный язык сразу применяется в VICE CITY.",
  en: "Your selected language is applied immediately across VICE CITY.",
  ar: "يتم تطبيق اللغة التي تختارها فوراً في VICE CITY.",
  es: "El idioma seleccionado se aplica inmediatamente en VICE CITY.",
  pt: "O idioma escolhido é aplicado imediatamente na VICE CITY.",
  bs: "Odabrani jezik se odmah primjenjuje u VICE CITY.",
  tr: "Seçtiğiniz dil VICE CITY genelinde hemen uygulanır.",
};

const about: Record<Locale, string> = {
  fr: "VICE CITY prend en charge huit langues. Votre choix est conservé sur cet appareil.",
  ru: "VICE CITY поддерживает восемь языков. Ваш выбор сохраняется на этом устройстве.",
  en: "VICE CITY supports eight languages. Your choice is saved on this device.",
  ar: "يدعم VICE CITY ثماني لغات. يتم حفظ اختيارك على هذا الجهاز.",
  es: "VICE CITY admite ocho idiomas. Tu elección se guarda en este dispositivo.",
  pt: "A VICE CITY suporta oito idiomas. A tua escolha fica guardada neste dispositivo.",
  bs: "VICE CITY podržava osam jezika. Vaš izbor se čuva na ovom uređaju.",
  tr: "VICE CITY sekiz dili destekler. Seçiminiz bu cihazda saklanır.",
};

const titles: Record<Locale, string> = {
  fr: "Langue de l'interface",
  ru: "Язык интерфейса",
  en: "Interface language",
  ar: "لغة الواجهة",
  es: "Idioma de la interfaz",
  pt: "Idioma da interface",
  bs: "Jezik interfejsa",
  tr: "Arayüz dili",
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

      <SettingsCard title={locale === "ru" ? "О языках" : locale === "ar" ? "حول اللغات" : locale === "tr" ? "Diller hakkında" : locale === "es" ? "Acerca de los idiomas" : locale === "pt" ? "Sobre os idiomas" : locale === "bs" ? "O jezicima" : locale === "en" ? "About languages" : "À propos des langues"}>
        <div className="vc-settings-note">{about[locale]}</div>
      </SettingsCard>

      <SettingsMessage
        message={
          locale === "fr" ? "Langue mise à jour."
            : locale === "ru" ? "Язык обновлён."
            : locale === "ar" ? "تم تحديث اللغة."
            : locale === "es" ? "Idioma actualizado."
            : locale === "pt" ? "Idioma atualizado."
            : locale === "bs" ? "Jezik je ažuriran."
            : locale === "tr" ? "Dil güncellendi."
            : "Language updated."
        }
      />
    </SettingsShell>
  );
}