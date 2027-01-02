"use client";

import { useLanguage } from "@/components/LanguageProvider";
import {
  SettingsShell,
  SettingsCard,
  SettingsMessage,
} from "@/components/settings/SettingsShell";

export default function LanguageSettingsPage() {
  const { locale, setLocale } = useLanguage();
  const fr = locale === "fr";

  return (
    <SettingsShell title={fr ? "Langue" : "Язык"}>
      <SettingsCard
        title={fr ? "Langue de l'interface" : "Язык интерфейса"}
        description={
          fr
            ? "La langue choisie est appliquée immédiatement à l'espace VICE CITY."
            : "Выбранный язык сразу применяется в VICE CITY."
        }
      >
        <div className="vc-settings-radio-list">
          <label className="vc-settings-radio">
            <input
              type="radio"
              name="locale"
              checked={locale === "fr"}
              onChange={() => setLocale("fr")}
            />
            <span>
              <strong>Français</strong>
              <small>Français · FR</small>
            </span>
          </label>

          <label className="vc-settings-radio">
            <input
              type="radio"
              name="locale"
              checked={locale === "ru"}
              onChange={() => setLocale("ru")}
            />
            <span>
              <strong>Русский</strong>
              <small>Русский · RU</small>
            </span>
          </label>
        </div>
      </SettingsCard>

      <SettingsCard title={fr ? "À propos des langues" : "О языках"}>
        <div className="vc-settings-note">
          {fr
            ? "VICE CITY propose actuellement le français et le russe. Ton choix est conservé sur cet appareil."
            : "Сейчас VICE CITY поддерживает французский и русский языки. Твой выбор сохраняется на этом устройстве."}
        </div>
      </SettingsCard>

      <SettingsMessage
        message={
          fr
            ? "Langue française activée."
            : "Русский язык активирован."
        }
      />
    </SettingsShell>
  );
}