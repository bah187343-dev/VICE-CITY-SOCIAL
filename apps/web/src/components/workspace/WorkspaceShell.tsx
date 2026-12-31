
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
  | "home" | "search" | "plus" | "messages" | "profile"
  | "users" | "bell" | "compass" | "stories" | "calendar"
  | "marketplace" | "wallet" | "premium" | "settings"
  | "sun" | "moon" | "menu" | "close" | "chevron"
  | "video" | "store" | "creator" | "live" | "audio"
  | "poll" | "bookmark" | "shield" | "chart" | "sparkles"
  | "verification" | "clock" | "logout" | "help";

type NavKey =
  | "home" | "search" | "create" | "messages" | "profile"
  | "explore" | "stories" | "shorts" | "communities"
  | "events" | "marketplace" | "store" | "wallet"
  | "subscriptions" | "premium" | "creator" | "live"
  | "audio" | "polls" | "saved" | "settings"
  | "notifications" | "more" | "menu" | "light" | "dark"
  | "theme" | "logout" | "close" | "open" | "footer"
  | "discover" | "social" | "commerce" | "account"
  | "tools" | "admin";

type NavigationItem = {
  href: string;
  key: NavKey;
  icon: IconName;
  emphasis?: boolean;
};

const translations: Record<Locale, Record<NavKey, string>> = {
  ru: {
    home: "Главная",
    search: "Поиск",
    create: "Создать публикацию",
    messages: "Сообщения",
    profile: "Мой профиль",
    explore: "Обзор",
    stories: "Истории",
    shorts: "Короткие видео",
    communities: "Сообщества",
    events: "События",
    marketplace: "Маркетплейс",
    store: "Магазин CITY",
    wallet: "Кошелёк V-Coins",
    subscriptions: "Подписки",
    premium: "CITY Premium",
    creator: "Для авторов",
    live: "Прямые эфиры",
    audio: "Аудиокомнаты",
    polls: "Опросы",
    saved: "Сохранённое",
    settings: "Настройки",
    notifications: "Уведомления",
    more: "Дополнительные разделы",
    menu: "Главная навигация",
    light: "Светлая тема",
    dark: "Тёмная тема",
    theme: "Изменить тему",
    logout: "Выйти",
    close: "Закрыть меню",
    open: "Открыть меню",
    footer: "CITY · Социальная платформа",
    discover: "Открытия",
    social: "Социальное",
    commerce: "Покупки и финансы",
    account: "Аккаунт",
    tools: "Инструменты",
    admin: "Управление",
  },
  fr: {
    home: "Accueil",
    search: "Recherche",
    create: "Créer une publication",
    messages: "Messages",
    profile: "Mon profil",
    explore: "Découvrir",
    stories: "Stories",
    shorts: "Vidéos courtes",
    communities: "Communautés",
    events: "Événements",
    marketplace: "Marketplace",
    store: "Boutique CITY",
    wallet: "Portefeuille V-Coins",
    subscriptions: "Abonnements",
    premium: "CITY Premium",
    creator: "Espace créateur",
    live: "Lives",
    audio: "Salons audio",
    polls: "Sondages",
    saved: "Enregistrés",
    settings: "Paramètres",
    notifications: "Notifications",
    more: "Autres fonctionnalités",
    menu: "Navigation principale",
    light: "Thème clair",
    dark: "Thème sombre",
    theme: "Changer de thème",
    logout: "Déconnexion",
    close: "Fermer le menu",
    open: "Ouvrir le menu",
    footer: "CITY · Plateforme sociale",
    discover: "Découverte",
    social: "Vie sociale",
    commerce: "Achats et finances",
    account: "Compte",
    tools: "Outils",
    admin: "Administration",
  },
  en: {
    home: "Home",
    search: "Search",
    create: "Create a post",
    messages: "Messages",
    profile: "My profile",
    explore: "Explore",
    stories: "Stories",
    shorts: "Short videos",
    communities: "Communities",
    events: "Events",
    marketplace: "Marketplace",
    store: "CITY Store",
    wallet: "V-Coins wallet",
    subscriptions: "Subscriptions",
    premium: "CITY Premium",
    creator: "Creator space",
    live: "Live streams",
    audio: "Audio rooms",
    polls: "Polls",
    saved: "Saved",
    settings: "Settings",
    notifications: "Notifications",
    more: "More features",
    menu: "Main navigation",
    light: "Light theme",
    dark: "Dark theme",
    theme: "Change theme",
    logout: "Log out",
    close: "Close menu",
    open: "Open menu",
    footer: "CITY · Social platform",
    discover: "Discover",
    social: "Social",
    commerce: "Shopping and finance",
    account: "Account",
    tools: "Tools",
    admin: "Administration",
  },
  es: {
    home: "Inicio",
    search: "Buscar",
    create: "Crear publicación",
    messages: "Mensajes",
    profile: "Mi perfil",
    explore: "Explorar",
    stories: "Historias",
    shorts: "Vídeos cortos",
    communities: "Comunidades",
    events: "Eventos",
    marketplace: "Marketplace",
    store: "Tienda CITY",
    wallet: "Cartera V-Coins",
    subscriptions: "Suscripciones",
    premium: "CITY Premium",
    creator: "Espacio de creador",
    live: "Directos",
    audio: "Salas de audio",
    polls: "Encuestas",
    saved: "Guardados",
    settings: "Ajustes",
    notifications: "Notificaciones",
    more: "Más funciones",
    menu: "Navegación principal",
    light: "Tema claro",
    dark: "Tema oscuro",
    theme: "Cambiar tema",
    logout: "Cerrar sesión",
    close: "Cerrar menú",
    open: "Abrir menú",
    footer: "CITY · Plataforma social",
    discover: "Descubrir",
    social: "Social",
    commerce: "Compras y finanzas",
    account: "Cuenta",
    tools: "Herramientas",
    admin: "Administración",
  },
};

const primaryNavigation: readonly NavigationItem[] = [
  { href: "/feed", key: "home", icon: "home" },
  { href: "/search", key: "search", icon: "search" },
  { href: "/create", key: "create", icon: "plus", emphasis: true },
  { href: "/messages", key: "messages", icon: "messages" },
  { href: "/profile", key: "profile", icon: "profile" },
];

const discoveryNavigation: readonly NavigationItem[] = [
  { href: "/explore", key: "explore", icon: "compass" },
  { href: "/stories", key: "stories", icon: "stories" },
  { href: "/shorts", key: "shorts", icon: "video" },
  { href: "/communities", key: "communities", icon: "users" },
  { href: "/events", key: "events", icon: "calendar" },
];

const commerceNavigation: readonly NavigationItem[] = [
  { href: "/marketplace", key: "marketplace", icon: "marketplace" },
  { href: "/store", key: "store", icon: "store" },
  { href: "/wallet", key: "wallet", icon: "wallet" },
  { href: "/subscriptions", key: "subscriptions", icon: "premium" },
  { href: "/premium", key: "premium", icon: "sparkles" },
];

const creatorNavigation: readonly NavigationItem[] = [
  { href: "/creator", key: "creator", icon: "creator" },
  { href: "/live", key: "live", icon: "live" },
  { href: "/audio", key: "audio", icon: "audio" },
  { href: "/polls", key: "polls", icon: "poll" },
  { href: "/saved", key: "saved", icon: "bookmark" },
];

const accountNavigation: readonly NavigationItem[] = [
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
    home: <>
      <path d="m3 10 9-7 9 7" />
      <path d="M5 9v12h14V9" />
      <path d="M9 21v-7h6v7" />
    </>,
    search: <>
      <circle cx="10.8" cy="10.8" r="7.2" />
      <path d="m16 16 5 5" />
    </>,
    plus: <>
      <path d="M12 5v14M5 12h14" />
    </>,
    messages: <>
      <path d="M21 11.5a8.4 8.4 0 0 1-9 8.3 9.5 9.5 0 0 1-4-.9L3 21l1.5-4.4A8 8 0 0 1 3 11.5 8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5Z" />
    </>,
    profile: <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>,
    users: <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2 21a7 7 0 0 1 14 0M16 5.2a3.5 3.5 0 0 1 0 6.7M18 14a6 6 0 0 1 4 5.7" />
    </>,
    bell: <>
      <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>,
    compass: <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z" />
    </>,
    stories: <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <path d="M12 7v5l3 2" />
    </>,
    calendar: <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>,
    marketplace: <>
      <path d="M3 9h18l-2-6H5L3 9Z" />
      <path d="M5 9v12h14V9M9 21v-7h6v7" />
    </>,
    store: <>
      <path d="M3 9h18l-2-6H5L3 9Z" />
      <path d="M4 9v11h16V9M9 20v-6h6v6" />
      <path d="M3 9c0 2 3 3 4 0 1 3 4 3 5 0 1 3 4 3 5 0 1 3 4 2 4 0" />
    </>,
    wallet: <>
      <rect x="3" y="5" width="18" height="15" rx="2" />
      <path d="M3 9h18M16 14h5" />
      <circle cx="16" cy="14" r=".7" />
    </>,
    premium: <>
      <path d="m12 2 2.5 6.5L21 11l-6.5 2.5L12 20l-2.5-6.5L3 11l6.5-2.5L12 2Z" />
      <path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z" />
    </>,
    settings: <>
      <circle cx="12" cy="12" r="3" />
      <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-2 .9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-2-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 2-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 2 .9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" />
    </>,
    sun: <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>,
    moon: <>
      <path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" />
    </>,
    menu: <>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </>,
    close: <>
      <path d="m6 6 12 12M18 6 6 18" />
    </>,
    chevron: <>
      <path d="m9 18 6-6-6-6" />
    </>,
    video: <>
      <rect x="3" y="5" width="13" height="14" rx="2" />
      <path d="m16 10 5-3v10l-5-3" />
    </>,
    creator: <>
      <path d="m12 3 2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5L12 3Z" />
      <path d="m19 16 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z" />
    </>,
    live: <>
      <circle cx="12" cy="12" r="2" />
      <path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9 9 0 0 0 0 13M18.5 5.5a9 9 0 0 1 0 13" />
    </>,
    audio: <>
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </>,
    poll: <>
      <path d="M4 19V5M4 19h17" />
      <rect x="7" y="11" width="3" height="6" rx="1" />
      <rect x="13" y="7" width="3" height="10" rx="1" />
      <rect x="19" y="4" width="2" height="13" rx="1" />
    </>,
    bookmark: <>
      <path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4V4Z" />
    </>,
    shield: <>
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="m9 12 2 2 4-4" />
    </>,
    chart: <>
      <path d="M4 19V5M4 19h17" />
      <path d="m7 15 4-4 3 2 5-6" />
    </>,
    sparkles: <>
      <path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3Z" />
      <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L17 18l2.1-.9L19 15Z" />
    </>,
    verification: <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 2.5 2.5L16 9" />
    </>,
    clock: <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>,
    logout: <>
      <path d="M10 17l5-5-5-5M15 12H3" />
      <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
    </>,
    help: <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 1 1 4.3 1.8c-1.2 1.1-1.8 1.3-1.8 3.2M12 17.5v.1" />
    </>,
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

function NavigationLink({
  item,
  active,
  collapsed,
  mobile,
  label,
  onNavigate,
}: {
  item: NavigationItem;
  active: boolean;
  collapsed?: boolean;
  mobile?: boolean;
  label: string;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={[
        "city-nav-link",
        active ? "is-active" : "",
        item.emphasis ? "is-create-link" : "",
        mobile ? "is-mobile-drawer-link" : "",
      ].filter(Boolean).join(" ")}
      aria-current={active ? "page" : undefined}
      title={collapsed ? label : undefined}
    >
      <span className="city-nav-icon">
        <Icon name={item.icon} size={20} />
      </span>
      <span className="city-nav-label">{label}</span>
    </Link>
  );
}

export function WorkspaceShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { locale, setLocale } = useLanguage();
  const t = translations[locale] ?? translations.ru;

  const [theme, setTheme] = useState<Theme>("dark");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [preferencesReady, setPreferencesReady] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("city-theme");
    const savedSidebar = localStorage.getItem("city-sidebar-collapsed");

    const initialTheme: Theme =
      savedTheme === "light" ? "light" : "dark";

    setTheme(initialTheme);
    setSidebarCollapsed(savedSidebar === "true");
    document.documentElement.dataset.theme = initialTheme;
    setPreferencesReady(true);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileMenuOpen(false);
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
      const next: Theme = current === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("city-theme", next);
      return next;
    });
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((current) => {
      const next = !current;
      localStorage.setItem("city-sidebar-collapsed", String(next));
      return next;
    });
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const isActive = useCallback((href: string) => {
    if (href === "/feed") return pathname === "/feed";

    return pathname === href || pathname.startsWith(`${href}/`);
  }, [pathname]);

  const renderGroup = (
    title: string,
    items: readonly NavigationItem[],
    mobile = false,
  ) => (
    <section className="city-navigation-section" key={title}>
      <p className="city-sidebar-heading">{title}</p>
      {items.map((item) => (
        <NavigationLink
          key={item.href}
          item={item}
          active={isActive(item.href)}
          collapsed={!mobile && sidebarCollapsed}
          mobile={mobile}
          label={t[item.key]}
          onNavigate={mobile ? closeMobileMenu : undefined}
        />
      ))}
    </section>
  );

  const languageSelector = (
    <select
      className="city-language-select"
      aria-label="Language"
      value={locale}
      onChange={(event) => setLocale(event.target.value as Locale)}
    >
      {LANGUAGE_OPTIONS.map((language) => (
        <option key={language.code} value={language.code}>
          {language.nativeName}
        </option>
      ))}
    </select>
  );

  const themeButton = (
    <button
      type="button"
      className="city-utility-button"
      onClick={toggleTheme}
      title={t.theme}
      aria-label={t.theme}
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} size={19} />
      <span>{theme === "dark" ? t.light : t.dark}</span>
    </button>
  );

  const logoutButton = (
    <form action={logout}>
      <button
        type="submit"
        className="city-utility-button city-logout-button"
      >
        <Icon name="logout" size={18} />
        <span>{t.logout}</span>
      </button>
    </form>
  );

  return (
    <div
      className={[
        "city-app-shell",
        sidebarCollapsed ? "sidebar-is-collapsed" : "",
        mobileMenuOpen ? "mobile-menu-is-open" : "",
        preferencesReady ? "city-preferences-ready" : "",
      ].filter(Boolean).join(" ")}
    >
      <aside className="city-sidebar">
        <div className="city-sidebar-top">
          <Link
            href="/feed"
            className="city-sidebar-brand"
            aria-label="CITY — Home"
          >
            <span className="city-brand-mark">C</span>
            <span className="city-sidebar-brand-label">CITY</span>
          </Link>

          <button
            type="button"
            className="city-sidebar-collapse"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
            title={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
          >
            <Icon name="chevron" size={17} />
          </button>
        </div>

        <nav className="city-sidebar-navigation" aria-label={t.menu}>
          {renderGroup(t.menu, primaryNavigation)}
          {renderGroup(t.discover, discoveryNavigation)}
          {renderGroup(t.commerce, commerceNavigation)}
          {renderGroup(t.tools, creatorNavigation)}
          {renderGroup(t.account, accountNavigation)}
        </nav>

        <div className="city-sidebar-footer">
          {themeButton}
          {logoutButton}
        </div>
      </aside>

      {mobileMenuOpen && (
        <button
          type="button"
          className="city-mobile-overlay"
          onClick={closeMobileMenu}
          aria-label={t.close}
          tabIndex={-1}
        />
      )}

      <aside
        id="city-mobile-drawer"
        className={`city-mobile-drawer ${mobileMenuOpen ? "is-open" : ""}`}
        aria-label={t.more}
        aria-hidden={!mobileMenuOpen}
        inert={!mobileMenuOpen}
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

        <nav className="city-mobile-drawer-navigation" aria-label={t.more}>
          {renderGroup(t.menu, primaryNavigation, true)}
          {renderGroup(t.discover, discoveryNavigation, true)}
          {renderGroup(t.commerce, commerceNavigation, true)}
          {renderGroup(t.tools, creatorNavigation, true)}
          {renderGroup(t.account, accountNavigation, true)}
        </nav>

        <div className="city-mobile-drawer-footer">
          {themeButton}
          {languageSelector}
          {logoutButton}
        </div>
      </aside>

      <div className="city-main-column">
        <header className="city-topbar">
          <div className="city-topbar-brand-group">
            <button
              type="button"
              className="city-mobile-menu-button"
              onClick={() => setMobileMenuOpen((current) => !current)}
              aria-label={mobileMenuOpen ? t.close : t.open}
              aria-expanded={mobileMenuOpen}
              aria-controls="city-mobile-drawer"
            >
              <Icon name={mobileMenuOpen ? "close" : "menu"} size={21} />
            </button>

            <Link href="/feed" className="city-topbar-brand">
              CITY
            </Link>
          </div>

          <div className="city-topbar-spacer" />

          <nav className="city-topbar-navigation" aria-label={t.menu}>
            <Link
              href="/communities"
              className={`city-topbar-link ${isActive("/communities") ? "is-active" : ""}`}
              aria-current={isActive("/communities") ? "page" : undefined}
              title={t.communities}
            >
              <Icon name="users" size={19} />
              <span>{t.communities}</span>
            </Link>

            <Link
              href="/notifications"
              className={`city-topbar-link ${isActive("/notifications") ? "is-active" : ""}`}
              aria-current={isActive("/notifications") ? "page" : undefined}
              title={t.notifications}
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
              <Icon name={theme === "dark" ? "sun" : "moon"} size={20} />
            </button>
            {languageSelector}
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

      <nav className="city-mobile-bottom-nav" aria-label={t.menu}>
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
              ].filter(Boolean).join(" ")}
              aria-current={active ? "page" : undefined}
            >
              <span className="city-bottom-nav-icon">
                <Icon name={item.icon} size={item.emphasis ? 23 : 21} />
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
