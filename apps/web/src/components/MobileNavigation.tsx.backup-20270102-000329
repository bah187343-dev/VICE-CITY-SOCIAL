"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  House,
  Compass,
  MessageCircle,
  UserRound,
  Search,
  Moon,
  Sun,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  Store,
  Users,
  CalendarDays,
  Wallet,
  Crown,
  Bell,
  Settings,
  Bookmark,
  PlusCircle,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";

const primaryItems = [
  { href: "/feed", key: "feed", icon: House },
  { href: "/explore", key: "explore", icon: Compass },
  { href: "/messages", key: "messages", icon: MessageCircle },
  { href: "/profile", key: "profile", icon: UserRound },
] as const;

const secondaryItems = [
  {
    href: "/create",
    icon: PlusCircle,
    fr: "Publier",
    ru: "Создать",
  },
  {
    href: "/marketplace",
    icon: ShoppingBag,
    fr: "Marketplace",
    ru: "Маркетплейс",
  },
  {
    href: "/store",
    icon: Store,
    fr: "CITY Store",
    ru: "CITY Store",
  },
  {
    href: "/communities",
    icon: Users,
    fr: "Communautés",
    ru: "Сообщества",
  },
  {
    href: "/events",
    icon: CalendarDays,
    fr: "Événements",
    ru: "События",
  },
  {
    href: "/wallet",
    icon: Wallet,
    fr: "Portefeuille",
    ru: "Кошелёк",
  },
  {
    href: "/premium",
    icon: Crown,
    fr: "Premium",
    ru: "Premium",
  },
  {
    href: "/notifications",
    icon: Bell,
    fr: "Notifications",
    ru: "Уведомления",
  },
  {
    href: "/saved",
    icon: Bookmark,
    fr: "Enregistrés",
    ru: "Сохранённое",
  },
  {
    href: "/settings",
    icon: Settings,
    fr: "Paramètres",
    ru: "Настройки",
  },
] as const;

export default function MobileNavigation() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [expanded, setExpanded] = useState(false);

  const searchActive =
    pathname === "/search" || pathname.startsWith("/search/");

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  const languageLabel = locale === "fr" ? "Navigation" : "Навигация";

  return (
    <nav className="vc-mobile-nav" aria-label="VICE CITY navigation">
      <div
        className={`vc-floating-capsule vc-expandable-capsule${expanded ? " vc-expandable-capsule--open" : ""}`}
      >
        {expanded && (
          <div className="vc-expanded-panel">
            <div className="vc-expanded-heading">
              <div>
                <span className="vc-expanded-eyebrow">VICE CITY</span>
                <strong>
                  {locale === "fr" ? "Tout votre espace" : "Всё пространство"}
                </strong>
              </div>
              <span className="vc-expanded-count">
                {secondaryItems.length}
              </span>
            </div>

            <div className="vc-expanded-grid">
              {secondaryItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                const label = locale === "fr" ? item.fr : item.ru;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setExpanded(false)}
                    className={`vc-expanded-link${active ? " active" : ""}`}
                    aria-current={active ? "page" : undefined}
                  >
                    <span className="vc-expanded-icon">
                      <Icon size={19} strokeWidth={2} />
                    </span>
                    <span>{label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="vc-expanded-utilities">
              <button
                type="button"
                className="vc-expanded-utility"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                {theme === "dark" ? (
                  <Sun size={18} />
                ) : (
                  <Moon size={18} />
                )}
                <span>
                  {theme === "dark" ? t("light") : t("dark")}
                </span>
              </button>

              <label className="vc-expanded-language">
                <span>{t("language")}</span>
                <select
                  aria-label={t("language")}
                  value={locale}
                  onChange={(event) =>
                    setLocale(event.target.value as "fr" | "ru")
                  }
                >
                  <option value="fr">FR</option>
                  <option value="ru">RU</option>
                </select>
              </label>
            </div>
          </div>
        )}

        <div className="vc-capsule-links">
          {primaryItems.map((item) => {
            const active = isActive(item.href);
            const label = t(item.key as Parameters<typeof t>[0]);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={label}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={`vc-btn vc-btn--ghost vc-btn--md vc-btn--icon vc-capsule-link${active ? " active" : ""}`}
              >
                <Icon size={19} strokeWidth={2.1} aria-hidden="true" />
                <span className="vc-capsule-label">{label}</span>
              </Link>
            );
          })}
        </div>

        <div className="vc-capsule-divider" />

        <Link
          href="/search"
          className={`vc-btn vc-btn--ghost vc-btn--md vc-btn--icon vc-capsule-action${searchActive ? " active" : ""}`}
          aria-label={t("search")}
          title={t("search")}
          aria-current={searchActive ? "page" : undefined}
        >
          <Search size={19} strokeWidth={2.1} aria-hidden="true" />
        </Link>

        <button
          type="button"
          className="vc-expand-toggle"
          onClick={() => setExpanded((current) => !current)}
          aria-label={expanded ? "Réduire la navigation" : languageLabel}
          aria-expanded={expanded}
          title={expanded ? "Réduire" : languageLabel}
        >
          {expanded ? (
            <ChevronDown size={20} strokeWidth={2.3} />
          ) : (
            <ChevronUp size={20} strokeWidth={2.3} />
          )}
        </button>
      </div>
    </nav>
  );
}