"use client";

import Link from "next/link";
import { SettingsShell, SettingsCard } from "@/components/settings/SettingsShell";
import { useLanguage } from "@/components/LanguageProvider";
import "./settings.css";

export default function SettingsPage() {
  const { locale } = useLanguage();
  const fr = locale === "fr";

  const cards = [
    {
      href: "/settings/profile",
      icon: "◉",
      title: fr ? "Profil" : "Профиль",
      description: fr
        ? "Photo, nom, identifiant et biographie."
        : "Фото, имя, логин и биография.",
    },
    {
      href: "/settings/appearance",
      icon: "◈",
      title: fr ? "Apparence" : "Оформление",
      description: fr
        ? "Thème clair ou sombre."
        : "Светлая или тёмная тема.",
    },
    {
      href: "/settings/language",
      icon: "◎",
      title: fr ? "Langue" : "Язык",
      description: fr
        ? "Choisis la langue de ton interface."
        : "Выбери язык интерфейса.",
    },
    {
      href: "/settings/privacy",
      icon: "⬡",
      title: fr ? "Confidentialité" : "Конфиденциальность",
      description: fr
        ? "Contrôle la visibilité de ton profil."
        : "Управляй видимостью профиля.",
    },
    {
      href: "/settings/security",
      icon: "▣",
      title: fr ? "Sécurité" : "Безопасность",
      description: fr
        ? "Mot de passe et accès au compte."
        : "Пароль и доступ к аккаунту.",
    },
    {
      href: "/settings/notifications",
      icon: "♢",
      title: fr ? "Notifications" : "Уведомления",
      description: fr
        ? "Gère tes préférences de notification."
        : "Настрой уведомления.",
    },
  ];

  return (
    <SettingsShell title={fr ? "Paramètres" : "Настройки"}>
      <SettingsCard
        title={fr ? "Ton compte VICE CITY" : "Твой аккаунт VICE CITY"}
        description={
          fr
            ? "Tous les outils nécessaires pour gérer ton espace personnel."
            : "Все инструменты для управления личным пространством."
        }
      >
        <div className="vc-settings-grid">
          {cards.map((card) => (
            <Link href={card.href} className="vc-settings-tile" key={card.href}>
              <span className="vc-settings-tile-icon">{card.icon}</span>
              <span>
                <strong>{card.title}</strong>
                <small>{card.description}</small>
              </span>
            </Link>
          ))}
        </div>
      </SettingsCard>

      <div className="vc-settings-note">
        {fr
          ? "Tes paramètres de compte sont organisés par catégorie. Certaines préférences sont enregistrées sur cet appareil, tandis que les informations de profil sont synchronisées avec VICE CITY."
          : "Настройки аккаунта разделены по категориям. Некоторые параметры сохраняются на этом устройстве, а данные профиля синхронизируются с VICE CITY."}
      </div>
    </SettingsShell>
  );
}