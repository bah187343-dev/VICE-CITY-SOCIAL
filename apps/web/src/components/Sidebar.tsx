"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { IconButton } from "@/components/vc-button";
import { useLanguage } from "./LanguageProvider";

const links = [
  { href: "/feed", key: "feed", icon: "▤" },
  { href: "/explore", key: "explore", icon: "⌕" },
  { href: "/communities", key: "communities", icon: "◎" },
  { href: "/messages", key: "messages", icon: "✉" },
  { href: "/events", key: "events", icon: "▦" },
  { href: "/marketplace", key: "marketplace", icon: "◇" },
  { href: "/store", key: "store", icon: "▱" },
  { href: "/wallet", key: "wallet", icon: "◈" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`vc-sidebar ${collapsed ? "is-collapsed" : ""}`}>
      <div className="vc-sidebar-heading">
        {!collapsed && (
          <span className="vc-sidebar-section">{t("menu")}</span>
        )}

        <IconButton
          type="button"
          className="vc-sidebar-toggle"
          variant="ghost"
          size="sm"
          icon={
            collapsed
              ? <ChevronRight size={17} />
              : <ChevronLeft size={17} />
          }
          label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed((value) => !value)}
          style={{ minHeight: 0, padding: 0 }}
        />
      </div>

      <nav className="vc-sidebar-links" aria-label={t("menu")}>
        {links.map((link) => {
          const active =
            pathname === link.href ||
            pathname.startsWith(link.href + "/");

          const label = t(link.key as Parameters<typeof t>[0]);

          return (
            <Link
              key={link.href}
              href={link.href}
              title={collapsed ? label : undefined}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`vc-nav-link ${active ? "active" : ""}`}
            >
              <span className="vc-nav-icon">{link.icon}</span>
              {!collapsed && <span className="vc-nav-label">{label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="vc-sidebar-bottom">
        <Link
          href="/profile"
          title={collapsed ? t("profile") : undefined}
          className={`vc-nav-link ${pathname === "/profile" ? "active" : ""}`}
        >
          <span className="vc-nav-icon">◉</span>
          {!collapsed && <span>{t("profile")}</span>}
        </Link>

        <Link
          href="/settings"
          title={collapsed ? t("settings") : undefined}
          className={`vc-nav-link ${pathname === "/settings" ? "active" : ""}`}
        >
          <span className="vc-nav-icon">⚙</span>
          {!collapsed && <span>{t("settings")}</span>}
        </Link>
      </div>
    </aside>
  );
}