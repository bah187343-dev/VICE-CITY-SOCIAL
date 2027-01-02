"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import type { ReactNode } from "react";

const sections = [
  {
    href: "/settings",
    icon: "grid",
    fr: "Vue générale",
    ru: "Обзор",
  },
  {
    href: "/settings/profile",
    icon: "user",
    fr: "Profil",
    ru: "Профиль",
  },
  {
    href: "/settings/appearance",
    icon: "palette",
    fr: "Apparence",
    ru: "Оформление",
  },
  {
    href: "/settings/language",
    icon: "globe",
    fr: "Langue",
    ru: "Язык",
  },
  {
    href: "/settings/privacy",
    icon: "shield",
    fr: "Confidentialité",
    ru: "Конфиденциальность",
  },
  {
    href: "/settings/security",
    icon: "lock",
    fr: "Sécurité",
    ru: "Безопасность",
  },
  {
    href: "/settings/notifications",
    icon: "bell",
    fr: "Notifications",
    ru: "Уведомления",
  },
];

const descriptions: Record<string, { fr: string; ru: string }> = {
  "/settings": {
    fr: "Gère ton compte et personnalise ton expérience VICE CITY.",
    ru: "Управляй аккаунтом и настрой VICE CITY под себя.",
  },
  "/settings/appearance": {
    fr: "Personnalise l'apparence de ton espace.",
    ru: "Настрой внешний вид своего пространства.",
  },
  "/settings/language": {
    fr: "Choisis la langue de ton interface.",
    ru: "Выбери язык интерфейса.",
  },
  "/settings/privacy": {
    fr: "Contrôle la visibilité de ton profil.",
    ru: "Управляй видимостью своего профиля.",
  },
  "/settings/security": {
    fr: "Protège ton compte et tes accès.",
    ru: "Защити свой аккаунт и доступ.",
  },
  "/settings/notifications": {
    fr: "Choisis les alertes que tu souhaites recevoir.",
    ru: "Выбери уведомления, которые хочешь получать.",
  },
};

export function SettingsShell({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  const pathname = usePathname();
  const { locale } = useLanguage();
  const isFr = locale === "fr";

  return (
    <main className="vc-settings">
      <header className="vc-settings-heading">
        <div>
          <span className="vc-settings-eyebrow">VICE CITY / ACCOUNT CENTER</span>
          <h1>{title}</h1>
          <p>
            {descriptions[pathname]?.[locale === "ru" ? "ru" : "fr"] ??
              (isFr ? "Personnalise ton compte VICE CITY." : "Настрой свой аккаунт VICE CITY.")}
          </p>
        </div>
        <div className="vc-settings-heading-mark">VC</div>
      </header>

      <div className="vc-settings-layout">
        <aside className="vc-settings-sidebar">
          <div className="vc-settings-sidebar-label">
            {isFr ? "PARAMÈTRES DU COMPTE" : "НАСТРОЙКИ АККАУНТА"}
          </div>

          <nav className="vc-settings-nav">
            {sections.map((section) => {
              const active =
                section.href === "/settings"
                  ? pathname === "/settings"
                  : pathname === section.href ||
                    pathname.startsWith(section.href + "/");

              return (
                <Link
                  key={section.href}
                  href={section.href}
                  className={`vc-settings-nav-link ${active ? "active" : ""}`}
                >
                  <span className="vc-settings-nav-icon">
                    {section.icon === "grid" && "▦"}
                    {section.icon === "user" && "◉"}
                    {section.icon === "palette" && "◈"}
                    {section.icon === "globe" && "◎"}
                    {section.icon === "shield" && "⬡"}
                    {section.icon === "lock" && "▣"}
                    {section.icon === "bell" && "♢"}
                  </span>
                  <span>{isFr ? section.fr : section.ru}</span>
                  {active && <span className="vc-settings-nav-active" />}
                </Link>
              );
            })}
          </nav>

          <div className="vc-settings-sidebar-footer">
            <span className="vc-settings-status-dot" />
            {isFr ? "Ton espace personnel" : "Твоё личное пространство"}
          </div>
        </aside>

        <section className="vc-settings-content">
          {children}
        </section>
      </div>
    </main>
  );
}

export function SettingsCard({
  title,
  description,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`vc-settings-card ${className}`}>
      <div className="vc-settings-card-heading">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function SettingsMessage({
  message,
  error = false,
}: {
  message: string;
  error?: boolean;
}) {
  if (!message) return null;

  return (
    <div className={`vc-settings-message ${error ? "error" : "success"}`}>
      <span>{error ? "!" : "✓"}</span>
      {message}
    </div>
  );
}