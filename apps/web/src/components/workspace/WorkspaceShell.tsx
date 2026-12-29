"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  LANGUAGE_OPTIONS,
  type Locale,
} from "@vice-city/shared/i18n";
import { logout } from "@/app/auth/actions";

type Translation = {
  home: string;
  explore: string;
  search: string;
  profile: string;
  messages: string;
  notifications: string;
  stories: string;
  create: string;
  communities: string;
  events: string;
  marketplace: string;
  wallet: string;
  premium: string;
  settings: string;
  menu: string;
  social: string;
  discover: string;
  account: string;
  logout: string;
  searchPlaceholder: string;
  demo: string;
  collapse: string;
  expand: string;
  theme: string;
  light: string;
  dark: string;
  close: string;
  open: string;
  user: string;
  member: string;
  footer: string;
};

const translations: Record<Locale, Translation> = {
  ru: {
    home: "Лента",
    explore: "Обзор",
    search: "Поиск",
    profile: "Профиль",
    messages: "Сообщения",
    notifications: "Уведомления",
    stories: "Истории",
    create: "Создать",
    communities: "Сообщества",
    events: "События",
    marketplace: "Магазин",
    wallet: "V-Coins",
    premium: "Premium",
    settings: "Настройки",
    menu: "МЕНЮ",
    social: "ОБЩЕНИЕ",
    discover: "ОТКРЫВАЙ",
    account: "АККАУНТ",
    logout: "Выйти",
    searchPlaceholder: "Поиск в CITY...",
    demo: "ПРОСТРАНСТВО CITY",
    collapse: "Свернуть меню",
    expand: "Развернуть меню",
    theme: "Тема оформления",
    light: "Светлая тема",
    dark: "Тёмная тема",
    close: "Закрыть меню",
    open: "Открыть меню",
    user: "ПОЛЬЗОВАТЕЛЬ CITY",
    member: "Участник сообщества",
    footer: "ТВОЙ ГОРОД. ТВОИ ПРАВИЛА.",
  },

  fr: {
    home: "Fil d'actualité",
    explore: "Explorer",
    search: "Recherche",
    profile: "Profil",
    messages: "Messages",
    notifications: "Notifications",
    stories: "Stories",
    create: "Créer",
    communities: "Communautés",
    events: "Événements",
    marketplace: "Marketplace",
    wallet: "V-Coins",
    premium: "Premium",
    settings: "Paramètres",
    menu: "MENU",
    social: "SOCIAL",
    discover: "DÉCOUVRIR",
    account: "COMPTE",
    logout: "Déconnexion",
    searchPlaceholder: "Rechercher sur CITY...",
    demo: "ESPACE CITY",
    collapse: "Réduire le menu",
    expand: "Développer le menu",
    theme: "Thème",
    light: "Thème clair",
    dark: "Thème sombre",
    close: "Fermer le menu",
    open: "Ouvrir le menu",
    user: "UTILISATEUR CITY",
    member: "Membre de la communauté",
    footer: "TA VILLE. TES RÈGLES.",
  },

  en: {
    home: "Feed",
    explore: "Explore",
    search: "Search",
    profile: "Profile",
    messages: "Messages",
    notifications: "Notifications",
    stories: "Stories",
    create: "Create",
    communities: "Communities",
    events: "Events",
    marketplace: "Marketplace",
    wallet: "V-Coins",
    premium: "Premium",
    settings: "Settings",
    menu: "MENU",
    social: "SOCIAL",
    discover: "DISCOVER",
    account: "ACCOUNT",
    logout: "Log out",
    searchPlaceholder: "Search CITY...",
    demo: "CITY SPACE",
    collapse: "Collapse sidebar",
    expand: "Expand sidebar",
    theme: "Appearance",
    light: "Light theme",
    dark: "Dark theme",
    close: "Close menu",
    open: "Open menu",
    user: "CITY USER",
    member: "Community member",
    footer: "YOUR CITY. YOUR RULES.",
  },

  es: {
    home: "Inicio",
    explore: "Explorar",
    search: "Buscar",
    profile: "Perfil",
    messages: "Mensajes",
    notifications: "Notificaciones",
    stories: "Historias",
    create: "Crear",
    communities: "Comunidades",
    events: "Eventos",
    marketplace: "Marketplace",
    wallet: "V-Coins",
    premium: "Premium",
    settings: "Ajustes",
    menu: "MENÚ",
    social: "SOCIAL",
    discover: "DESCUBRIR",
    account: "CUENTA",
    logout: "Salir",
    searchPlaceholder: "Buscar en CITY...",
    demo: "ESPACIO CITY",
    collapse: "Contraer menú",
    expand: "Expandir menú",
    theme: "Apariencia",
    light: "Tema claro",
    dark: "Tema oscuro",
    close: "Cerrar menú",
    open: "Abrir menú",
    user: "USUARIO CITY",
    member: "Miembro de la comunidad",
    footer: "TU CIUDAD. TUS REGLAS.",
  },
};

const groups = [
  {
    label: "social",
    items: [
      { href: "/feed", key: "home", icon: "⌂" },
      { href: "/explore", key: "explore", icon: "◈" },
      { href: "/search", key: "search", icon: "⌕" },
      { href: "/stories", key: "stories", icon: "◉" },
      { href: "/create", key: "create", icon: "＋" },
      { href: "/messages", key: "messages", icon: "✉" },
      { href: "/notifications", key: "notifications", icon: "♧" },
      { href: "/profile", key: "profile", icon: "◎" },
    ],
  },
  {
    label: "discover",
    items: [
      { href: "/communities", key: "communities", icon: "♧" },
      { href: "/events", key: "events", icon: "▦" },
      { href: "/marketplace", key: "marketplace", icon: "◇" },
      { href: "/wallet", key: "wallet", icon: "◈" },
      { href: "/premium", key: "premium", icon: "✦" },
    ],
  },
  {
    label: "account",
    items: [
      { href: "/settings", key: "settings", icon: "⚙" },
    ],
  },
] as const;

export function WorkspaceShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { locale, setLocale } = useLanguage();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const c = translations[locale];

  // Charger les préférences enregistrées.
  useEffect(() => {
    const savedTheme = window.localStorage.getItem("city-theme");
    const savedSidebar = window.localStorage.getItem("city-sidebar-collapsed");

    const initialTheme =
      savedTheme === "light" ? "light" : "dark";

    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;

    setSidebarCollapsed(savedSidebar === "true");
  }, []);

  // Changer le thème global de CITY.
  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";

    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;

    window.localStorage.setItem("city-theme", nextTheme);
  }

  // Réduire ou agrandir le menu ordinateur.
  function toggleSidebar() {
    const nextCollapsed = !sidebarCollapsed;

    setSidebarCollapsed(nextCollapsed);

    window.localStorage.setItem(
      "city-sidebar-collapsed",
      String(nextCollapsed)
    );
  }

  // Fermer le menu mobile après navigation.
  function closeMobileMenu() {
    setMobileOpen(false);
  }

  function isActive(href: string) {
    if (href === "/feed") {
      return pathname === "/feed";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div
      className={`workspace-root ${
        sidebarCollapsed ? "workspace-collapsed" : ""
      } ${mobileOpen ? "workspace-mobile-menu-open" : ""}`}
    >
      {/* BACKGROUND */}

      <div className="workspace-background" aria-hidden="true">
        <div className="workspace-glow workspace-glow-one" />
        <div className="workspace-glow workspace-glow-two" />
      </div>

      {/* SIDEBAR */}

      <aside
        className={`workspace-sidebar ${
          mobileOpen ? "workspace-sidebar-open" : ""
        }`}
        aria-label="CITY navigation"
      >
        <div className="workspace-sidebar-header">
          <Link
            href="/feed"
            className="workspace-brand"
            onClick={closeMobileMenu}
            aria-label="CITY"
          >
            <span className="workspace-brand-symbol">C</span>
            <span className="workspace-brand-name">CITY</span>
          </Link>

          <button
            type="button"
            className="workspace-collapse-toggle"
            onClick={toggleSidebar}
            aria-label={
              sidebarCollapsed ? c.expand : c.collapse
            }
            title={sidebarCollapsed ? c.expand : c.collapse}
          >
            {sidebarCollapsed ? "»" : "«"}
          </button>

          <button
            type="button"
            className="workspace-mobile-close"
            onClick={closeMobileMenu}
            aria-label={c.close}
          >
            ✕
          </button>
        </div>

        <div className="workspace-demo">
          {c.demo}
        </div>

        {/* NAVIGATION */}

        <div className="workspace-navigation">
          {groups.map((group) => (
            <div
              className="workspace-nav-group"
              key={group.label}
            >
              <div className="workspace-nav-heading">
                {c[group.label]}
              </div>

              {group.items.map((item) => {
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className={`workspace-nav-link ${
                      active ? "workspace-nav-active" : ""
                    }`}
                    title={sidebarCollapsed ? c[item.key] : undefined}
                    aria-current={active ? "page" : undefined}
                  >
                    <span
                      className="workspace-nav-icon"
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>

                    <span className="workspace-nav-label">
                      {c[item.key]}
                    </span>

                    {active && (
                      <span className="workspace-nav-indicator" />
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* SIDEBAR BOTTOM */}

        <div className="workspace-sidebar-bottom">
          <div className="workspace-user-mini">
            <Link
              href="/profile"
              className="workspace-avatar"
              aria-label={c.profile}
              onClick={closeMobileMenu}
            >
              C
            </Link>

            <div className="workspace-user-info">
              <strong>{c.user}</strong>
              <small>{c.member}</small>
            </div>
          </div>

          {/* THEME SWITCH */}

          <button
            type="button"
            className="workspace-theme-button"
            onClick={toggleTheme}
            title={c.theme}
          >
            <span aria-hidden="true">
              {theme === "dark" ? "☀" : "☾"}
            </span>

            <span className="workspace-theme-label">
              {theme === "dark" ? c.light : c.dark}
            </span>
          </button>

          {/* LOGOUT */}

          <form action={logout}>
            <button
              className="workspace-logout"
              type="submit"
              title={c.logout}
            >
              <span aria-hidden="true">↪</span>
              <span className="workspace-logout-label">
                {c.logout}
              </span>
            </button>
          </form>
        </div>
      </aside>

      {/* MOBILE OVERLAY */}

      {mobileOpen && (
        <button
          type="button"
          className="workspace-mobile-overlay"
          onClick={closeMobileMenu}
          aria-label={c.close}
        />
      )}

      {/* MAIN */}

      <div className="workspace-main">
        {/* TOPBAR */}

        <header className="workspace-topbar">
          <div className="workspace-topbar-left">
            <button
              type="button"
              className="workspace-mobile-toggle"
              onClick={() => setMobileOpen((current) => !current)}
              aria-label={mobileOpen ? c.close : c.open}
              aria-expanded={mobileOpen}
              aria-controls="city-workspace-navigation"
            >
              {mobileOpen ? "✕" : "☰"}
            </button>

            <form action="/search" className="workspace-search">
              <span aria-hidden="true">⌕</span>
              <input
                name="q"
                type="search"
                placeholder={c.searchPlaceholder}
                aria-label={c.searchPlaceholder}
              />
              <kbd>⌕</kbd>
            </form>
          </div>

          <div className="workspace-top-actions">
            {/* THEME */}

            <button
              type="button"
              className="workspace-top-theme"
              onClick={toggleTheme}
              aria-label={c.theme}
              title={c.theme}
            >
              {theme === "dark" ? "☀" : "☾"}
            </button>

            {/* LANGUAGE */}

            <select
              aria-label={c.social}
              className="workspace-language"
              value={locale}
              onChange={(event) =>
                setLocale(event.target.value as Locale)
              }
            >
              {LANGUAGE_OPTIONS.map((language) => (
                <option
                  key={language.code}
                  value={language.code}
                >
                  {language.nativeName}
                </option>
              ))}
            </select>

            {/* NOTIFICATIONS */}

            <Link
              href="/notifications"
              className="workspace-top-icon"
              aria-label={c.notifications}
            >
              ♧
            </Link>

            {/* PROFILE */}

            <Link
              href="/profile"
              className="workspace-top-avatar"
              aria-label={c.profile}
            >
              C
            </Link>
          </div>
        </header>

        {/* PAGE CONTENT */}

        <main className="workspace-content">
          {children}
        </main>

        {/* FOOTER */}

        <footer className="workspace-footer">
          <span>CITY © 2026</span>
          <span>{c.footer}</span>
        </footer>
      </div>
    </div>
  );
}