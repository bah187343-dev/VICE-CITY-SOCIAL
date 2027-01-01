"use client";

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
} from "lucide-react";
import { IconButton } from "@/components/vc-button";
import { useLanguage } from "./LanguageProvider";

const items = [
  { href: "/feed", key: "feed", icon: House },
  { href: "/explore", key: "explore", icon: Compass },
  { href: "/messages", key: "messages", icon: MessageCircle },
  { href: "/profile", key: "profile", icon: UserRound },
] as const;

export default function MobileNavigation() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();
  const { theme, setTheme } = useTheme();

  const searchActive =
    pathname === "/search" || pathname.startsWith("/search/");

  return (
    <nav className="vc-mobile-nav" aria-label="VICE CITY navigation">
      <div className="vc-floating-capsule">
        <div className="vc-capsule-links">
          {items.map((item) => {
            const active =
              pathname === item.href ||
              pathname.startsWith(item.href + "/");

            const label = t(item.key as Parameters<typeof t>[0]);
            const ItemIcon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={label}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={`vc-btn vc-btn--ghost vc-btn--md vc-btn--icon vc-capsule-link${active ? " active" : ""}`}
              >
                <ItemIcon size={19} strokeWidth={2.1} aria-hidden="true" />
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

        <IconButton
          type="button"
          className="vc-capsule-action"
          variant="ghost"
          size="sm"
          icon={
            theme === "dark"
              ? <Sun size={18} />
              : <Moon size={18} />
          }
          label={theme === "dark" ? t("light") : t("dark")}
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          style={{ minHeight: 0, padding: 0 }}
        />

        <select
          className="vc-capsule-language"
          aria-label={t("language")}
          value={locale}
          onChange={(event) => setLocale(event.target.value as "fr" | "ru")}
        >
          <option value="fr">FR</option>
          <option value="ru">RU</option>
        </select>
      </div>
    </nav>
  );
}