
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  LANGUAGE_OPTIONS,
  type Locale,
} from "@vice-city/shared/i18n";
import { logout } from "@/app/auth/actions";

type Theme = "light" | "dark";

type IconName =
  | "home"
  | "search"
  | "plus"
  | "messages"
  | "profile"
  | "users"
  | "bell"
  | "compass"
  | "stories"
  | "calendar"
  | "marketplace"
  | "wallet"
  | "premium"
  | "settings"
  | "sun"
  | "moon"
  | "menu"
  | "close"
  | "chevron";

type NavigationKey =
  | "home"
  | "search"
  | "create"
  | "messages"
  | "profile"
  | "explore"
  | "stories"
  | "events"
  | "marketplace"
  | "wallet"
  | "premium"
  | "settings";

type Translation = Record<
  NavigationKey |
    "groups" |
    "notifications" |
    "more" |
    "menu" |
    "light" |
    "dark" |
    "theme" |
    "logout" |
    "close" |
    "open" |
    "footer",
  string
>;

type NavigationItem = {
  href: string;
  key: NavigationKey;
  icon: IconName;
  emphasis?: boolean;
};

const translations: Record<Locale, Translation> = {
  ru: {
    home: "Главная",
    search: "Поиск",
    create: "Опубликовать",
    messages: "Сообщения",
    profile: "Профиль",
    groups: "Группы",
    notifications: "Уведомления",
    explore: "Обзор",
    stories: "Истории",
    events: "События",
    marketplace: "Магазин",
    wallet: "V-Coins",
    premium: "Premium",
    settings: "Настройки",
    more: "Дополнительные разделы",
    menu: "Главная навигация",
    light: "Светлая тема",
    dark: "Тёмная тема",
    theme: "Изменить тему",
    logout: "Выйти",
    close: "Закрыть меню",
    open: "Открыть меню",
    footer: "CITY · Студенческая социальная сеть",
  },
  fr: {
    home: "Accueil",
    search: "Recherche",
    create: "Publier",
    messages: "Messages",
    profile: "Profil",
    groups: "Groupes",
    notifications: "Notifications",
    explore: "Explorer",
    stories: "Stories",
    events: "Événements",
    marketplace: "Marketplace",
    wallet: "V-Coins",
    premium: "Premium",
    settings: "Paramètres",
    more: "Autres fonctionnalités",
    menu: "Navigation principale",
    light: "Thème clair",
    dark: "Thème sombre",
    theme: "Changer de thème",
    logout: "Déconnexion",
    close: "Fermer le menu",
    open: "Ouvrir le menu",
    footer: "CITY · Réseau social étudiant",
  },
  en: {
    home: "Home",
    search: "Search",
    create: "Publish",
    messages: "Messages",
    profile: "Profile",
    groups: "Groups",
    notifications: "Notifications",
    explore: "Explore",
    stories: "Stories",
    events: "Events",
    marketplace: "Marketplace",
    wallet: "V-Coins",
    premium: "Premium",
    settings: "Settings",
    more: "More features",
    menu: "Main navigation",
    light: "Light theme",
    dark: "Dark theme",
    theme: "Change theme",
    logout: "Log out",
    close: "Close menu",
    open: "Open menu",
    footer: "CITY · Student social network",
  },
  es: {
    home: "Inicio",
    search: "Buscar",
    create: "Publicar",
    messages: "Mensajes",
    profile: "Perfil",
    groups: "Grupos",
    notifications: "Notificaciones",
    explore: "Explorar",
    stories: "Historias",
    events: "Eventos",
    marketplace: "Marketplace",
    wallet: "V-Coins",
    premium: "Premium",
    settings: "Ajustes",
    more: "Más funciones",
    menu: "Navegación principal",
    light: "Tema claro",
    dark: "Tema oscuro",
    theme: "Cambiar tema",
    logout: "Cerrar sesión",
    close: "Cerrar menú",
    open: "Abrir menú",
    footer: "CITY · Red social estudiantil",
  },
};

const primaryNavigation: readonly NavigationItem[] = [
  { href: "/feed", key: "home", icon: "home" },
  { href: "/search", key: "search", icon: "search" },
  {
    href: "/create",
    key: "create",
    icon: "plus",
    emphasis: true,
  },
  { href: "/messages", key: "messages", icon: "messages" },
  { href: "/profile", key: "profile", icon: "profile" },
];

const secondaryNavigation: readonly NavigationItem[] = [
  { href: "/explore", key: "explore", icon: "compass" },
  { href: "/stories", key: "stories", icon: "stories" },
  { href: "/events", key: "events", icon: "calendar" },
  {
    href: "/marketplace",
    key: "marketplace",
    icon: "marketplace",
  },
  { href: "/wallet", key: "wallet", icon: "wallet" },
  { href: "/premium", key: "premium", icon: "premium" },
  { href: "/settings", key: "settings", icon: "settings" },
];

function Icon({
  name,
  size = 20,
}: {
  name: IconName;
  size?: number;
}) {
  const paths: Record<IconName, ReactNode> = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v12h14V9" />
        <path d="M9 21v-7h6v7" />
      </>
    ),
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="7.2" />
        <path d="m16 16 5 5" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </>
    ),
    messages: (
      <>
        <path d="M21 11.5a8.4 8.4 0 0 1-9 8.3 9.5 9.5 0 0 1-4-.9L3 21l1.5-4.4A8 8 0 0 1 3 11.5 8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5Z" />
      </>
    ),
    profile: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2 21a7 7 0 0 1 14 0" />
        <path d="M16 5.2a3.5 3.5 0 0 1 0 6.7" />
        <path d="M18 14a6 6 0 0 1 4 5.7" />
      </>
    ),
    bell: (
      <>
        <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z" />
      </>
    ),
    stories: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    marketplace: (
      <>
        <path d="M3 9h18l-2-6H5L3 9Z" />
        <path d="M5 9v12h14V9" />
        <path d="M9 21v-7h6v7" />
      </>
    ),
    wallet: (
      <>
        <rect x="3" y="5" width="18" height="15" rx="2" />
        <path d="M3 9h18" />
        <path d="M16 14h5" />
        <circle cx="16" cy="14" r=".7" />
      </>
    ),
    premium: (
      <>
        <path d="m12 2 2.5 6.5L21 11l-6.5 2.5L12 20l-2.5-6.5L3 11l6.5-2.5L12 2Z" />
        <path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-2 .9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-2-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 2-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 2 .9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" />
      </>
    ),
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </>
    ),
    moon: (
      <path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" />
    ),
    menu: (
      <>
        <path d="M4 6h16M4 12h16M4 18h16" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
    chevron: (
      <>
        <path d="m9 18 6-6-6-6" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}

export function WorkspaceShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { locale, setLocale } = useLanguage();
  const t = translations[locale];

  const [theme, setTheme] = useState<Theme>("dark");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("city-theme");
    const savedSidebar = localStorage.getItem(
      "city-sidebar-collapsed"
    );

    const initialTheme: Theme =
      savedTheme === "light" ? "light" : "dark";

    setTheme(initialTheme);
    setSidebarCollapsed(savedSidebar === "true");
    document.documentElement.dataset.theme = initialTheme;
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [mobileMenuOpen]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: Theme =
        current === "dark" ? "light" : "dark";

      document.documentElement.dataset.theme = next;
      localStorage.setItem("city-theme", next);

      return next;
    });
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((current) => {
      const next = !current;
      localStorage.setItem(
        "city-sidebar-collapsed",
        String(next)
      );
      return next;
    });
  }, []);

  const isActive = useCallback(
    (href: string) => {
      if (href === "/feed") return pathname === "/feed";

      return (
        pathname === href ||
        pathname.startsWith(`${href}/`)
      );
    },
    [pathname]
  );

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  function renderNavigationItem(
    item: NavigationItem,
    location: "sidebar" | "mobile"
  ) {
    const active = isActive(item.href);
    const label = t[item.key];

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={closeMobileMenu}
        className={[
          "city-nav-link",
          active ? "is-active" : "",
          item.emphasis ? "is-create-link" : "",
          location === "mobile" ? "is-mobile-drawer-link" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-current={active ? "page" : undefined}
        title={
          location === "sidebar" && sidebarCollapsed
            ? label
            : undefined
        }
      >
        <span className="city-nav-icon">
          <Icon name={item.icon} size={20} />
        </span>

        <span className="city-nav-label">{label}</span>
      </Link>
    );
  }

  return (
    <div
      className={[
        "city-app-shell",
        sidebarCollapsed ? "sidebar-is-collapsed" : "",
        mobileMenuOpen ? "mobile-menu-is-open" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* DESKTOP SIDEBAR */}

      <aside className="city-sidebar">
        <div className="city-sidebar-top">
          <Link
            href="/feed"
            className="city-sidebar-brand"
            aria-label="CITY — Accueil"
          >
            <span className="city-brand-mark">C</span>
            <span className="city-sidebar-brand-label">CITY</span>
          </Link>

          <button
            type="button"
            className="city-sidebar-collapse"
            onClick={toggleSidebar}
            aria-label={
              sidebarCollapsed
                ? "Développer la navigation"
                : "Réduire la navigation"
            }
            title={
              sidebarCollapsed
                ? "Développer la navigation"
                : "Réduire la navigation"
            }
          >
            <Icon name="chevron" size={17} />
          </button>
        </div>

        <nav
          className="city-sidebar-navigation"
          aria-label={t.menu}
        >
          <div className="city-navigation-section">
            <p className="city-sidebar-heading">{t.menu}</p>

            {primaryNavigation.map((item) =>
              renderNavigationItem(item, "sidebar")
            )}
          </div>

          <div className="city-navigation-section city-secondary-navigation">
            <p className="city-sidebar-heading">{t.more}</p>

            {secondaryNavigation.map((item) =>
              renderNavigationItem(item, "sidebar")
            )}
          </div>
        </nav>

        <div className="city-sidebar-footer">
          <button
            type="button"
            className="city-utility-button"
            onClick={toggleTheme}
            title={t.theme}
          >
            <Icon
              name={theme === "dark" ? "sun" : "moon"}
              size={19}
            />
            <span>
              {theme === "dark" ? t.light : t.dark}
            </span>
          </button>

          <form action={logout}>
            <button
              type="submit"
              className="city-utility-button city-logout-button"
            >
              <span className="city-logout-icon">↪</span>
              <span>{t.logout}</span>
            </button>
          </form>
        </div>
      </aside>

      {/* MOBILE DRAWER BACKDROP */}

      {mobileMenuOpen && (
        <button
          type="button"
          className="city-mobile-overlay"
          onClick={closeMobileMenu}
          aria-label={t.close}
          tabIndex={-1}
        />
      )}

      {/* MOBILE DRAWER */}

      <aside
        id="city-mobile-drawer"
        className={`city-mobile-drawer ${
          mobileMenuOpen ? "is-open" : ""
        }`}
        aria-label={t.more}
        aria-hidden={!mobileMenuOpen}
      >
        <div className="city-mobile-drawer-header">
          <Link
            href="/feed"
            className="city-mobile-drawer-brand"
            onClick={closeMobileMenu}
          >
            CITY
          </Link>

          <button
            type="button"
            className="city-mobile-drawer-close"
            onClick={closeMobileMenu}
            aria-label={t.close}
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <nav className="city-mobile-drawer-navigation">
          <p className="city-sidebar-heading">{t.more}</p>

          {secondaryNavigation.map((item) =>
            renderNavigationItem(item, "mobile")
          )}

          <Link
            href="/communities"
            onClick={closeMobileMenu}
            className={`city-nav-link ${
              isActive("/communities") ? "is-active" : ""
            }`}
            aria-current={
              isActive("/communities") ? "page" : undefined
            }
          >
            <span className="city-nav-icon">
              <Icon name="users" size={20} />
            </span>
            <span className="city-nav-label">{t.groups}</span>
          </Link>
        </nav>

        <div className="city-mobile-drawer-footer">
          <button
            type="button"
            className="city-utility-button"
            onClick={toggleTheme}
          >
            <Icon
              name={theme === "dark" ? "sun" : "moon"}
              size={19}
            />
            <span>
              {theme === "dark" ? t.light : t.dark}
            </span>
          </button>

          <select
            className="city-language-select"
            aria-label="Language"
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

          <form action={logout}>
            <button
              type="submit"
              className="city-utility-button city-logout-button"
            >
              <span className="city-logout-icon">↪</span>
              <span>{t.logout}</span>
            </button>
          </form>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <div className="city-main-column">
        <header className="city-topbar">
          <div className="city-topbar-brand-group">
            <button
              type="button"
              className="city-mobile-menu-button"
              onClick={() =>
                setMobileMenuOpen((current) => !current)
              }
              aria-label={mobileMenuOpen ? t.close : t.open}
              aria-expanded={mobileMenuOpen}
              aria-controls="city-mobile-drawer"
            >
              <Icon
                name={mobileMenuOpen ? "close" : "menu"}
                size={21}
              />
            </button>

            <Link href="/feed" className="city-topbar-brand">
              CITY
            </Link>
          </div>

          <div className="city-topbar-spacer" />

          <nav
            className="city-topbar-navigation"
            aria-label="Liens rapides"
          >
            <Link
              href="/communities"
              className={`city-topbar-link ${
                isActive("/communities") ? "is-active" : ""
              }`}
              aria-current={
                isActive("/communities") ? "page" : undefined
              }
            >
              <Icon name="users" size={19} />
              <span>{t.groups}</span>
            </Link>

            <Link
              href="/notifications"
              className={`city-topbar-link ${
                isActive("/notifications") ? "is-active" : ""
              }`}
              aria-current={
                isActive("/notifications") ? "page" : undefined
              }
            >
              <Icon name="bell" size={19} />
              <span>{t.notifications}</span>
            </Link>
          </nav>

          <div className="city-topbar-preferences">
            <button
              type="button"
              className="city-topbar-theme"
              onClick={toggleTheme}
              aria-label={t.theme}
              title={t.theme}
            >
              <Icon
                name={theme === "dark" ? "sun" : "moon"}
                size={20}
              />
            </button>

            <select
              className="city-language-select"
              aria-label="Language"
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
          </div>
        </header>

        <main className="city-page-content">
          {children}
        </main>

        <footer className="city-page-footer">
          <span>© CITY 2026</span>
          <span>{t.footer}</span>
        </footer>
      </div>

      {/* FIXED MOBILE BOTTOM NAVIGATION */}

      <nav
        className="city-mobile-bottom-nav"
        aria-label={t.menu}
      >
        {primaryNavigation.map((item) => {
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "city-bottom-nav-item",
                active ? "is-active" : "",
                item.emphasis ? "is-create-link" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-current={active ? "page" : undefined}
            >
              <span className="city-bottom-nav-icon">
                <Icon
                  name={item.icon}
                  size={item.emphasis ? 23 : 21}
                />
              </span>

              <span className="city-bottom-nav-label">
                {t[item.key]}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
