"use client";

import { useTheme } from "next-themes";
import { useState, useSyncExternalStore } from "react";
import {
  SettingsShell,
  SettingsCard,
  SettingsMessage,
} from "@/components/settings/SettingsShell";
import { useLanguage } from "@/components/LanguageProvider";
import "../settings.css";

export default function AppearanceSettingsPage() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { locale } = useLanguage();
  const fr = locale === "fr";

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [message, setMessage] = useState("");

  function changeTheme(value: string) {
    setTheme(value);
    setMessage(
      fr
        ? "Ton apparence a été mise à jour."
        : "Оформление обновлено."
    );
  }

  return (
    <SettingsShell title={fr ? "Apparence" : "Оформление"}>
      <SettingsCard
        title={fr ? "Thème de l'application" : "Тема приложения"}
        description={
          fr
            ? "Choisis le style visuel de ton espace VICE CITY."
            : "Выбери внешний вид своего пространства VICE CITY."
        }
      >
        {!mounted ? (
          <div className="vc-settings-loading">
            {fr ? "Chargement des préférences..." : "Загрузка настроек..."}
          </div>
        ) : (
          <div className="vc-settings-radio-list">
            <label className="vc-settings-radio">
              <input
                type="radio"
                name="theme"
                value="light"
                checked={theme === "light"}
                onChange={() => changeTheme("light")}
              />
              <span>
                <strong>{fr ? "Thème clair" : "Светлая тема"}</strong>
                <small>
                  {fr
                    ? "Une interface lumineuse et épurée."
                    : "Светлый и чистый интерфейс."}
                </small>
              </span>
            </label>

            <label className="vc-settings-radio">
              <input
                type="radio"
                name="theme"
                value="dark"
                checked={theme === "dark"}
                onChange={() => changeTheme("dark")}
              />
              <span>
                <strong>{fr ? "Thème sombre" : "Тёмная тема"}</strong>
                <small>
                  {fr
                    ? "Un environnement sombre, confortable pour les yeux."
                    : "Тёмный интерфейс, комфортный для глаз."}
                </small>
              </span>
            </label>
          </div>
        )}
      </SettingsCard>

      <SettingsCard
        title={fr ? "Aperçu" : "Предпросмотр"}
        description={
          fr
            ? "Voici ton thème actuellement actif."
            : "Текущая активная тема."
        }
      >
        <div
          style={{
            padding: 22,
            borderRadius: 13,
            border: "1px solid var(--border, #e4eaf2)",
            background: resolvedTheme === "dark" ? "#101f33" : "#f2f6fc",
            color: resolvedTheme === "dark" ? "#e6edf8" : "#24354c",
          }}
        >
          <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.3, opacity: .65 }}>
            VICE CITY / PREVIEW
          </div>
          <div style={{ marginTop: 10, fontSize: 19, fontWeight: 800 }}>
            {fr
              ? "Ton espace, ton identité."
              : "Твоё пространство, твоя идентичность."}
          </div>
          <div style={{ marginTop: 7, fontSize: 12, opacity: .7 }}>
            {fr
              ? "Le thème est appliqué à l'application."
              : "Тема применяется ко всему приложению."}
          </div>
        </div>
      </SettingsCard>

      <SettingsMessage message={message} />
    </SettingsShell>
  );
}