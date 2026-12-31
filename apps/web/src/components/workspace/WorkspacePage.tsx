"use client";

import Link from "next/link";
import { useState } from "react";
import { MediaSelectionStep } from "@/components/workspace/MediaSelectionStep";
import { FeedPosts } from "@/components/workspace/FeedPosts";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { Locale } from "@vice-city/shared/i18n";

type Localized = Record<Locale, string>;
type FeedTab = "all" | "following" | "popular";
type ProfileTab = "posts" | "media" | "saved";

type PageDefinition = {
  icon: string;
  title: Localized;
  description: Localized;
};

const localized = (
  ru: string,
  fr: string,
  en: string,
  es: string
): Localized => ({ ru, fr, en, es });

const pages: Record<string, PageDefinition> = {
  feed: {
    icon: "⌂",
    title: localized("Лента", "Fil d'actualité", "Feed", "Inicio"),
    description: localized(
      "Последние моменты твоего сообщества.",
      "Les dernières nouvelles de ta communauté.",
      "The latest moments from your community.",
      "Los últimos momentos de tu comunidad."
    ),
  },
  explore: {
    icon: "◈",
    title: localized("Обзор", "Explorer", "Explore", "Explorar"),
    description: localized(
      "Открывай новые идеи и интересных людей.",
      "Découvre de nouvelles idées et des personnes intéressantes.",
      "Discover new ideas and interesting people.",
      "Descubre nuevas ideas y personas interesantes."
    ),
  },
  search: {
    icon: "⌕",
    title: localized("Поиск", "Recherche", "Search", "Buscar"),
    description: localized(
      "Найди людей, публикации и сообщества.",
      "Trouve des personnes, des publications et des communautés.",
      "Find people, posts and communities.",
      "Encuentra personas, publicaciones y comunidades."
    ),
  },
  profile: {
    icon: "◎",
    title: localized("Профиль", "Profil", "Profile", "Perfil"),
    description: localized(
      "Твоё личное пространство в CITY.",
      "Ton espace personnel sur CITY.",
      "Your personal space on CITY.",
      "Tu espacio personal en CITY."
    ),
  },
  friends: {
    icon: "♧",
    title: localized("Друзья", "Amis", "Connections", "Conexiones"),
    description: localized(
      "Люди, с которыми ты связан.",
      "Les personnes avec lesquelles tu es connecté.",
      "People you are connected with.",
      "Personas con las que estás conectado."
    ),
  },
  notifications: {
    icon: "♧",
    title: localized(
      "Уведомления",
      "Notifications",
      "Notifications",
      "Notificaciones"
    ),
    description: localized(
      "Все важные события твоего аккаунта.",
      "Tous les événements importants de ton compte.",
      "Important updates about your account.",
      "Todas las novedades importantes de tu cuenta."
    ),
  },
  messages: {
    icon: "✉",
    title: localized("Сообщения", "Messages", "Messages", "Mensajes"),
    description: localized(
      "Общайся с друзьями и знакомыми.",
      "Discute avec tes amis et tes contacts.",
      "Chat with your friends and contacts.",
      "Habla con tus amigos y contactos."
    ),
  },
  create: {
    icon: "＋",
    title: localized(
      "Создать публикацию",
      "Créer une publication",
      "Create a post",
      "Crear publicación"
    ),
    description: localized(
      "Поделись моментом с сообществом.",
      "Partage un moment avec la communauté.",
      "Share something with your community.",
      "Comparte algo con tu comunidad."
    ),
  },
  stories: {
    icon: "◉",
    title: localized("Истории", "Stories", "Stories", "Historias"),
    description: localized(
      "Моменты, которые исчезают через 24 часа.",
      "Des moments qui disparaissent après 24 heures.",
      "Moments that disappear after 24 hours.",
      "Momentos que desaparecen después de 24 horas."
    ),
  },
  communities: {
    icon: "♧",
    title: localized("Сообщества", "Communautés", "Communities", "Comunidades"),
    description: localized(
      "Общайся с людьми по интересам.",
      "Échange avec des personnes qui partagent tes intérêts.",
      "Connect with people who share your interests.",
      "Conecta con personas que comparten tus intereses."
    ),
  },
  events: {
    icon: "▦",
    title: localized("События", "Événements", "Events", "Eventos"),
    description: localized(
      "Находи интересные события и встречи.",
      "Découvre des événements et des rencontres.",
      "Discover events and meetups.",
      "Descubre eventos y encuentros."
    ),
  },
  marketplace: {
    icon: "◇",
    title: localized("Marketplace", "Marketplace", "Marketplace", "Marketplace"),
    description: localized(
      "Открывай товары и творчество авторов.",
      "Découvre les créations et produits des vendeurs.",
      "Discover products and creator listings.",
      "Descubre productos y creaciones."
    ),
  },
  creators: {
    icon: "✦",
    title: localized("Авторы", "Créateurs", "Creators", "Creadores"),
    description: localized(
      "Открой талантливых авторов сообщества.",
      "Découvre les créateurs de la communauté.",
      "Discover talented community creators.",
      "Descubre a los creadores de la comunidad."
    ),
  },
  wallet: {
    icon: "◈",
    title: localized(
      "Кошелёк V-Coins",
      "Portefeuille V-Coins",
      "V-Coins Wallet",
      "Cartera V-Coins"
    ),
    description: localized(
      "Управляй балансом и историей операций.",
      "Consulte ton solde et tes opérations.",
      "Manage your balance and transactions.",
      "Gestiona tu saldo y tus transacciones."
    ),
  },
  premium: {
    icon: "✦",
    title: localized("Premium", "Premium", "Premium", "Premium"),
    description: localized(
      "Открой дополнительные возможности CITY.",
      "Découvre les avantages supplémentaires de CITY.",
      "Unlock additional CITY features.",
      "Descubre las ventajas adicionales de CITY."
    ),
  },
  orders: {
    icon: "▤",
    title: localized(
      "Заказы и счета",
      "Commandes et factures",
      "Orders and invoices",
      "Pedidos y facturas"
    ),
    description: localized(
      "История заказов и платежных документов.",
      "Historique de tes commandes et factures.",
      "Your orders and invoices.",
      "Historial de pedidos y facturas."
    ),
  },
  settings: {
    icon: "⚙",
    title: localized("Настройки", "Paramètres", "Settings", "Ajustes"),
    description: localized(
      "Настрой свой аккаунт и личное пространство.",
      "Personnalise ton compte et ton espace personnel.",
      "Customize your account and personal space.",
      "Personaliza tu cuenta y tu espacio personal."
    ),
  },
};

const copy = {
  ru: {
    section: "ТВОЁ ПРОСТРАНСТВО",
    all: "Для тебя",
    following: "Подписки",
    popular: "Популярное",
    stories: "Истории",
    addStory: "Добавить",
    create: "Что нового?",
    createButton: "Создать публикацию",
    feed: "Твоя лента",
    suggestions: "Тебе может понравиться",
    seeAll: "Смотреть всё",
    like: "Нравится",
    liked: "Понравилось",
    share: "Поделиться",
    edit: "Редактировать профиль",
    posts: "Публикации",
    followers: "Подписчики",
    followingStat: "Подписки",
    about: "О себе",
    profileTab: "Публикации",
    mediaTab: "Медиа",
    savedTab: "Сохранённое",
    empty: "Здесь пока ничего нет.",
    emptyTitle: "Пока пусто",
    settings: "Настройки аккаунта",
    language: "Язык",
    privacy: "Конфиденциальность",
    security: "Безопасность",
    appearance: "Внешний вид",
    account: "Аккаунт",
    back: "Назад",
    noPosts: "Пока нет публикаций",
    noSuggestions: "Новых рекомендаций пока нет.",
    wallet: "Твой кошелёк",
    coming: "СКОРО",
    premiumTitle: "Больше возможностей",
    premiumText: "Открой расширенные функции CITY.",
    explore: "Исследовать",
    profileIntro: "ТВОЁ ПРОСТРАНСТВО В CITY",
    ownProfile: "Твой профиль",
    otherProfile: "Профиль пользователя",
    createFirst: "Поделись первой публикацией",
    noMedia: "Медиа пока нет.",
    noSaved: "Сохранённых публикаций пока нет.",
    navigation: "НАВИГАЦИЯ",
    discover: "ОТКРЫВАЙ",
    cityPremium: "CITY PREMIUM",
    premiumDescription: "Больше возможностей для твоего пространства.",
    profileActions: "УПРАВЛЕНИЕ ПРОФИЛЕМ",
    profileCover: "CITY / YOUR WORLD",
    viewProfile: "Мой профиль",
    settingsTitle: "Настройки",
    quickAccess: "Быстрый доступ",
    noActivity: "Здесь появятся обновления твоего сообщества.",
  },

  fr: {
    section: "TON ESPACE",
    all: "Pour toi",
    following: "Abonnements",
    popular: "Populaires",
    stories: "Stories",
    addStory: "Ajouter",
    create: "Quoi de neuf ?",
    createButton: "Créer une publication",
    feed: "Ton fil",
    suggestions: "Suggestions pour toi",
    seeAll: "Tout voir",
    like: "J'aime",
    liked: "Aimé",
    share: "Partager",
    edit: "Modifier le profil",
    posts: "Publications",
    followers: "Abonnés",
    followingStat: "Abonnements",
    about: "À propos",
    profileTab: "Publications",
    mediaTab: "Médias",
    savedTab: "Enregistrés",
    empty: "Il n'y a encore rien ici.",
    emptyTitle: "C'est encore calme",
    settings: "Paramètres du compte",
    language: "Langue",
    privacy: "Confidentialité",
    security: "Sécurité",
    appearance: "Apparence",
    account: "Compte",
    back: "Retour",
    noPosts: "Aucune publication pour le moment",
    noSuggestions: "Aucune nouvelle suggestion.",
    wallet: "Ton portefeuille",
    coming: "BIENTÔT",
    premiumTitle: "Plus de possibilités",
    premiumText: "Découvre les fonctions avancées de CITY.",
    explore: "Explorer",
    profileIntro: "TON ESPACE SUR CITY",
    ownProfile: "Ton profil",
    otherProfile: "Profil utilisateur",
    createFirst: "Partage ta première publication",
    noMedia: "Aucun média pour le moment.",
    noSaved: "Aucune publication enregistrée.",
    navigation: "NAVIGATION",
    discover: "DÉCOUVRIR",
    cityPremium: "CITY PREMIUM",
    premiumDescription: "Plus de possibilités pour ton espace.",
    profileActions: "GESTION DU PROFIL",
    profileCover: "CITY / YOUR WORLD",
    viewProfile: "Mon profil",
    settingsTitle: "Paramètres",
    quickAccess: "Accès rapide",
    noActivity: "Les actualités de ta communauté apparaîtront ici.",
  },

  en: {
    section: "YOUR SPACE",
    all: "For you",
    following: "Following",
    popular: "Popular",
    stories: "Stories",
    addStory: "Add story",
    create: "What's happening?",
    createButton: "Create a post",
    feed: "Your feed",
    suggestions: "Suggested for you",
    seeAll: "See all",
    like: "Like",
    liked: "Liked",
    share: "Share",
    edit: "Edit profile",
    posts: "Posts",
    followers: "Followers",
    followingStat: "Following",
    about: "About",
    profileTab: "Posts",
    mediaTab: "Media",
    savedTab: "Saved",
    empty: "There is nothing here yet.",
    emptyTitle: "Nothing here yet",
    settings: "Account settings",
    language: "Language",
    privacy: "Privacy",
    security: "Security",
    appearance: "Appearance",
    account: "Account",
    back: "Back",
    noPosts: "No posts yet",
    noSuggestions: "No new suggestions right now.",
    wallet: "Your wallet",
    coming: "COMING SOON",
    premiumTitle: "More possibilities",
    premiumText: "Unlock advanced CITY features.",
    explore: "Explore",
    profileIntro: "YOUR SPACE ON CITY",
    ownProfile: "Your profile",
    otherProfile: "User profile",
    createFirst: "Share your first post",
    noMedia: "No media yet.",
    noSaved: "No saved posts yet.",
    navigation: "NAVIGATION",
    discover: "DISCOVER",
    cityPremium: "CITY PREMIUM",
    premiumDescription: "More possibilities for your space.",
    profileActions: "PROFILE MANAGEMENT",
    profileCover: "CITY / YOUR WORLD",
    viewProfile: "My profile",
    settingsTitle: "Settings",
    quickAccess: "Quick access",
    noActivity: "Updates from your community will appear here.",
  },

  es: {
    section: "TU ESPACIO",
    all: "Para ti",
    following: "Siguiendo",
    popular: "Popular",
    stories: "Historias",
    addStory: "Añadir",
    create: "¿Qué hay de nuevo?",
    createButton: "Crear publicación",
    feed: "Tu feed",
    suggestions: "Recomendaciones para ti",
    seeAll: "Ver todo",
    like: "Me gusta",
    liked: "Te gusta",
    share: "Compartir",
    edit: "Editar perfil",
    posts: "Publicaciones",
    followers: "Seguidores",
    followingStat: "Siguiendo",
    about: "Acerca de",
    profileTab: "Publicaciones",
    mediaTab: "Medios",
    savedTab: "Guardados",
    empty: "Todavía no hay nada aquí.",
    emptyTitle: "Todavía está vacío",
    settings: "Configuración de cuenta",
    language: "Idioma",
    privacy: "Privacidad",
    security: "Seguridad",
    appearance: "Apariencia",
    account: "Cuenta",
    back: "Volver",
    noPosts: "Todavía no hay publicaciones",
    noSuggestions: "No hay nuevas recomendaciones.",
    wallet: "Tu cartera",
    coming: "PRÓXIMAMENTE",
    premiumTitle: "Más posibilidades",
    premiumText: "Descubre las funciones avanzadas de CITY.",
    explore: "Explorar",
    profileIntro: "TU ESPACIO EN CITY",
    ownProfile: "Tu perfil",
    otherProfile: "Perfil de usuario",
    createFirst: "Comparte tu primera publicación",
    noMedia: "Todavía no hay medios.",
    noSaved: "Todavía no hay publicaciones guardadas.",
    navigation: "NAVEGACIÓN",
    discover: "DESCUBRIR",
    cityPremium: "CITY PREMIUM",
    premiumDescription: "Más posibilidades para tu espacio.",
    profileActions: "GESTIÓN DEL PERFIL",
    profileCover: "CITY / YOUR WORLD",
    viewProfile: "Mi perfil",
    settingsTitle: "Ajustes",
    quickAccess: "Acceso rápido",
    noActivity: "Las novedades de tu comunidad aparecerán aquí.",
  },
};

const mainNavigation = [
  { href: "/feed", icon: "⌂", key: "feed" },
  { href: "/explore", icon: "◈", key: "explore" },
  { href: "/search", icon: "⌕", key: "search" },
  { href: "/profile", icon: "◎", key: "profile" },
  { href: "/friends", icon: "♧", key: "friends" },
  { href: "/messages", icon: "✉", key: "messages" },
  { href: "/notifications", icon: "♢", key: "notifications" },
  { href: "/communities", icon: "♧", key: "communities" },
  { href: "/events", icon: "▦", key: "events" },
  { href: "/marketplace", icon: "◇", key: "marketplace" },
  { href: "/creators", icon: "✦", key: "creators" },
  { href: "/wallet", icon: "◈", key: "wallet" },
];

const settingsLinks = [
  { href: "/settings/profile", icon: "◎", key: "account" },
  { href: "/settings/privacy", icon: "♧", key: "privacy" },
  { href: "/settings/security", icon: "◇", key: "security" },
  { href: "/settings/appearance", icon: "◐", key: "appearance" },
  { href: "/settings/language", icon: "文", key: "language" },
] as const;

export function WorkspacePage({ slug }: { slug: string[] }) {
  const { locale } = useLanguage();
  const t = copy[locale];

  const [feedTab, setFeedTab] = useState<FeedTab>("all");
  const [profileTab, setProfileTab] = useState<ProfileTab>("posts");

  const key = slug[0] || "explore";
  const page = pages[key] || pages.explore;
  const detail = slug.length > 1 ? slug.slice(1).join("/") : null;

  const isFeed = key === "feed";
  const isProfile = key === "profile";
  const isCreate = key === "create";
  const isSettings = key === "settings";
  const isPremium = key === "premium";
  const isWallet = key === "wallet";
  const isMessages = key === "messages";
  const isNotifications = key === "notifications";

  const title =
    isSettings && detail
      ? ({
          profile: t.account,
          privacy: t.privacy,
          security: t.security,
          appearance: t.appearance,
          language: t.language,
        }[detail] || page.title[locale])
      : detail && isProfile
        ? `@${detail}`
        : page.title[locale];

  const isOwnProfile = isProfile && !detail;

  const shortcuts = [
    { href: "/stories", icon: "◉", label: t.stories },
    { href: "/create", icon: "＋", label: t.createButton },
    { href: "/marketplace", icon: "◇", label: pages.marketplace.title[locale] },
  ];

  const activeTab = [
    { value: "all" as const, label: t.all },
    { value: "following" as const, label: t.following },
    { value: "popular" as const, label: t.popular },
  ];

  return (
    <div className={`vc-workspace ${isFeed ? "vc-feed-page" : ""}`}>
      {!isFeed && (
        <header className="vc-page-heading">
          <div>
            <span className="vc-eyebrow">{t.section}</span>
            <h1>
              <span className="vc-heading-icon">{page.icon}</span>
              {title}
            </h1>
            <p>{page.description[locale]}</p>
          </div>
        </header>
      )}

      <div className={isFeed ? "vc-three-column vc-feed-layout" : "vc-content-layout"}>
        {/* LEFT NAVIGATION */}
        <aside className="vc-left-column">
          <div className="vc-sidebar-card vc-navigation-card">
            <div className="vc-sidebar-heading">
              <span className="vc-eyebrow">{t.navigation}</span>
            </div>

            <nav className="vc-main-navigation">
              {mainNavigation.map((item) => {
                const definition = pages[item.key];
                const active =
                  key === item.key ||
                  (item.key === "settings" && isSettings);

                return (
                  <Link
                    href={item.href}
                    key={item.href}
                    className={`vc-nav-item ${active ? "is-active" : ""}`}
                  >
                    <span className="vc-nav-icon">{item.icon}</span>
                    <span>{definition.title[locale]}</span>
                    {active && <span className="vc-nav-indicator" />}
                  </Link>
                );
              })}
            </nav>

            <div className="vc-sidebar-divider" />

            <Link href="/settings" className="vc-nav-item">
              <span className="vc-nav-icon">⚙</span>
              <span>{t.settingsTitle}</span>
            </Link>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="vc-main-column">
          {isFeed && (
            <>
              <div className="vc-feed-topline">
                <div>
                  <span className="vc-eyebrow">CITY / COMMUNITY</span>
                  <h1>{t.feed}</h1>
                </div>
                <Link href="/create" className="vc-create-button">
                  <span>＋</span>
                  {t.createButton}
                </Link>
              </div>

              {/* STORIES */}
              <section className="vc-panel vc-stories-panel">
                <div className="vc-section-heading">
                  <div>
                    <span className="vc-eyebrow">CITY MOMENTS</span>
                    <h2>{t.stories}</h2>
                  </div>
                  <Link href="/stories" className="vc-text-link">
                    {t.seeAll} ↗
                  </Link>
                </div>

                <div className="vc-stories-list">
                  <Link href="/stories" className="vc-story-item vc-story-add">
                    <span className="vc-story-ring">
                      <span className="vc-story-avatar">＋</span>
                    </span>
                    <span>{t.addStory}</span>
                  </Link>
                </div>
              </section>

              {/* COMPOSER */}
              <Link href="/create" className="vc-composer">
                <span className="vc-composer-avatar">◎</span>
                <span className="vc-composer-placeholder">{t.create}</span>
                <span className="vc-composer-action">＋</span>
              </Link>

              {/* FEED FILTERS + REAL POSTS */}
              <section className="vc-feed-section">
                <div className="vc-feed-toolbar">
                  <div>
                    <span className="vc-eyebrow">YOUR COMMUNITY</span>
                    <h2>{t.feed}</h2>
                  </div>

                  <div className="vc-tabs" role="tablist" aria-label={t.feed}>
                    {activeTab.map((tab) => (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={feedTab === tab.value}
                        key={tab.value}
                        className={feedTab === tab.value ? "is-active" : ""}
                        onClick={() => setFeedTab(tab.value)}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="vc-feed-posts-container">
                  <FeedPosts tab={feedTab} locale={locale} />
                </div>
              </section>
            </>
          )}

          {/* PROFILE */}
          {isProfile && (
            <section className="vc-profile-page">
              <div className="vc-profile-cover">
                <div className="vc-cover-grid" />
                <div className="vc-cover-glow" />
                <span className="vc-cover-label">{t.profileCover}</span>
                <span className="vc-cover-mark">C.</span>
              </div>

              <div className="vc-profile-identity">
                <div className="vc-profile-avatar-wrap">
                  <div className="vc-profile-avatar">
                    <span>◎</span>
                  </div>
                  <span className="vc-online-indicator" />
                </div>

                <div className="vc-profile-identity-content">
                  <div className="vc-profile-title-row">
                    <div>
                      <span className="vc-eyebrow">{t.profileIntro}</span>
                      <h2>{detail || t.ownProfile}</h2>
                      <p className="vc-profile-handle">
                        {detail ? `@${detail}` : t.ownProfile}
                      </p>
                    </div>

                    {isOwnProfile ? (
                      <Link
                        href="/settings/profile"
                        className="vc-outline-button"
                      >
                        <span>✎</span>
                        {t.edit}
                      </Link>
                    ) : (
                      <div className="vc-profile-action-placeholder">
                        {t.otherProfile}
                      </div>
                    )}
                  </div>

                  <div className="vc-profile-about">
                    <span className="vc-about-icon">✦</span>
                    <span>{t.about}</span>
                  </div>

                  <div className="vc-profile-stats">
                    <div className="vc-stat">
                      <strong>—</strong>
                      <span>{t.posts}</span>
                    </div>
                    <div className="vc-stat">
                      <strong>—</strong>
                      <span>{t.followers}</span>
                    </div>
                    <div className="vc-stat">
                      <strong>—</strong>
                      <span>{t.followingStat}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="vc-profile-content">
                <div className="vc-profile-content-heading">
                  <div>
                    <span className="vc-eyebrow">{t.profileActions}</span>
                    <h3>{t.ownProfile}</h3>
                  </div>
                </div>

                <div className="vc-profile-tabs">
                  {[
                    ["posts", t.profileTab],
                    ["media", t.mediaTab],
                    ["saved", t.savedTab],
                  ].map(([value, label]) => (
                    <button
                      type="button"
                      key={value}
                      className={profileTab === value ? "is-active" : ""}
                      onClick={() => setProfileTab(value as ProfileTab)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="vc-empty-state vc-profile-empty">
                  <div className="vc-empty-symbol">
                    {profileTab === "media"
                      ? "▧"
                      : profileTab === "saved"
                        ? "♧"
                        : "◎"}
                  </div>
                  <h3>
                    {profileTab === "media"
                      ? t.noMedia
                      : profileTab === "saved"
                        ? t.noSaved
                        : t.noPosts}
                  </h3>
                  <p>{t.empty}</p>
                  {isOwnProfile && profileTab === "posts" && (
                    <Link href="/create" className="vc-primary-button">
                      ＋ {t.createFirst}
                    </Link>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* CREATE */}
          {isCreate && <MediaSelectionStep locale={locale} />}

          {/* MESSAGES AND NOTIFICATIONS */}
          {(isMessages || isNotifications) && (
            <div className="vc-panel vc-empty-state vc-general-empty">
              <div className="vc-empty-symbol">{page.icon}</div>
              <h2>{page.title[locale]}</h2>
              <p>{t.noActivity}</p>
            </div>
          )}

          {/* SETTINGS */}
          {isSettings && (
            <section className="vc-settings-area">
              {detail && (
                <Link href="/settings" className="vc-back-link">
                  ← {t.back}
                </Link>
              )}

              <div className="vc-settings-grid">
                {settingsLinks.map((item) => (
                  <Link
                    className="vc-settings-card"
                    href={item.href}
                    key={item.href}
                  >
                    <span className="vc-settings-icon">{item.icon}</span>
                    <div>
                      <strong>{t[item.key]}</strong>
                      <small>{t.explore} ↗</small>
                    </div>
                    <span className="vc-settings-arrow">↗</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* WALLET */}
          {isWallet && (
            <section className="vc-wallet-panel">
              <span className="vc-eyebrow">CITY / V-COINS</span>
              <div className="vc-wallet-symbol">◈</div>
              <h2>{t.wallet}</h2>
              <p>{page.description[locale]}</p>
              <Link href="/orders" className="vc-primary-button">
                {pages.orders.title[locale]} ↗
              </Link>
            </section>
          )}

          {/* PREMIUM */}
          {isPremium && (
            <section className="vc-premium-panel">
              <div className="vc-premium-orbit vc-orbit-one" />
              <div className="vc-premium-orbit vc-orbit-two" />
              <span className="vc-premium-label">✦ CITY PREMIUM</span>
              <h2>{t.premiumTitle}</h2>
              <p>{t.premiumText}</p>
              <span className="vc-coming-badge">{t.coming}</span>
            </section>
          )}

          {/* GENERAL DISCOVERY PAGES */}
          {!isFeed &&
            !isProfile &&
            !isCreate &&
            !isMessages &&
            !isNotifications &&
            !isSettings &&
            !isWallet &&
            !isPremium && (
              <section className="vc-discovery-area">
                <div className="vc-discovery-toolbar">
                  <div className="vc-tabs">
                    {activeTab.map((tab) => (
                      <button
                        type="button"
                        key={tab.value}
                        className={feedTab === tab.value ? "is-active" : ""}
                        onClick={() => setFeedTab(tab.value)}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="vc-feature-grid">
                  {shortcuts.map((shortcut, index) => (
                    <Link
                      href={shortcut.href}
                      className="vc-feature-card"
                      key={shortcut.href}
                    >
                      <div className={`vc-feature-art art-${index}`}>
                        <span>{shortcut.icon}</span>
                        <span className="vc-feature-art-glow" />
                      </div>
                      <div className="vc-feature-info">
                        <strong>{shortcut.label}</strong>
                        <span>↗</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
        </main>

        {/* RIGHT SIDEBAR */}
        <aside className="vc-right-column">
          {isProfile ? (
            <div className="vc-sidebar-card vc-profile-side-card">
              <span className="vc-eyebrow">{t.quickAccess}</span>
              <Link href="/settings/profile" className="vc-side-link">
                <span>◎</span>
                {t.edit}
                <span>↗</span>
              </Link>
              <Link href="/settings/appearance" className="vc-side-link">
                <span>◐</span>
                {t.appearance}
                <span>↗</span>
              </Link>
              <Link href="/settings" className="vc-side-link">
                <span>⚙</span>
                {t.settingsTitle}
                <span>↗</span>
              </Link>
            </div>
          ) : (
            <>
              <div className="vc-premium-card">
                <div className="vc-premium-card-glow" />
                <span className="vc-premium-label">✦ {t.cityPremium}</span>
                <div className="vc-premium-card-icon">✦</div>
                <h3>{t.premiumTitle}</h3>
                <p>{t.premiumDescription}</p>
                <Link href="/premium" className="vc-premium-link">
                  Premium <span>↗</span>
                </Link>
              </div>

              <div className="vc-sidebar-card vc-discover-card">
                <span className="vc-eyebrow">{t.discover}</span>
                {shortcuts.map((shortcut) => (
                  <Link
                    href={shortcut.href}
                    className="vc-side-link"
                    key={shortcut.href}
                  >
                    <span>{shortcut.icon}</span>
                    {shortcut.label}
                    <span>↗</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </aside>
      </div>

      <style jsx global>{`
        .vc-workspace {
          --vc-navy: #102b50;
          --vc-blue: #1762c4;
          --vc-blue-bright: #3184ed;
          --vc-blue-soft: #eaf3ff;
          --vc-silver: #aab8ca;
          --vc-ink: #172b45;
          --vc-muted: #74849a;
          --vc-border: rgba(67, 105, 154, 0.15);
          --vc-card: rgba(255, 255, 255, 0.78);
          --vc-surface: #f3f7fc;
          --vc-shadow: 0 15px 40px rgba(27, 62, 105, 0.07);
          width: 100%;
          min-width: 0;
          color: var(--vc-ink);
          font-family: inherit;
        }

        .vc-workspace,
        .vc-workspace * {
          box-sizing: border-box;
        }

        .vc-workspace a {
          color: inherit;
          text-decoration: none;
        }

        .vc-workspace button {
          font: inherit;
        }

        .vc-page-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin: 0 0 25px;
        }

        .vc-page-heading h1,
        .vc-feed-topline h1 {
          margin: 7px 0 5px;
          color: var(--vc-ink);
          font-size: clamp(25px, 3vw, 34px);
          font-weight: 800;
          letter-spacing: -1.2px;
        }

        .vc-page-heading p {
          margin: 0;
          color: var(--vc-muted);
          font-size: 13px;
        }

        .vc-heading-icon {
          margin-right: 10px;
          color: var(--vc-blue);
        }

        .vc-eyebrow {
          display: inline-block;
          color: var(--vc-muted);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.7px;
          text-transform: uppercase;
        }

        .vc-three-column,
        .vc-content-layout {
          display: grid;
          grid-template-columns: minmax(175px, 215px) minmax(0, 1fr) minmax(210px, 260px);
          align-items: start;
          gap: 22px;
        }

        .vc-left-column,
        .vc-right-column,
        .vc-main-column {
          min-width: 0;
        }

        .vc-sidebar-card,
        .vc-panel,
        .vc-composer,
        .vc-settings-card,
        .vc-wallet-panel {
          border: 1px solid var(--vc-border);
          border-radius: 19px;
          background: var(--vc-card);
          box-shadow: var(--vc-shadow);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
        }

        .vc-navigation-card {
          position: sticky;
          top: 20px;
          padding: 17px 11px;
        }

        .vc-sidebar-heading {
          padding: 2px 10px 12px;
        }

        .vc-main-navigation {
          display: grid;
          gap: 4px;
        }

        .vc-nav-item {
          position: relative;
          display: flex;
          min-height: 41px;
          align-items: center;
          gap: 11px;
          padding: 9px 10px;
          border-radius: 11px;
          color: #64758c !important;
          font-size: 12px;
          font-weight: 600;
          transition: background 180ms ease, color 180ms ease, transform 180ms ease;
        }

        .vc-nav-item:hover {
          transform: translateX(2px);
          background: #edf4fd;
          color: var(--vc-blue) !important;
        }

        .vc-nav-item.is-active {
          background: linear-gradient(110deg, #e5f0ff, #f3f8ff);
          color: var(--vc-blue) !important;
          font-weight: 800;
        }

        .vc-nav-icon {
          display: grid;
          width: 25px;
          height: 25px;
          flex: 0 0 25px;
          place-items: center;
          border-radius: 8px;
          background: rgba(49, 112, 190, 0.08);
          font-size: 15px;
        }

        .vc-nav-indicator {
          width: 5px;
          height: 5px;
          margin-left: auto;
          border-radius: 50%;
          background: var(--vc-blue-bright);
        }

        .vc-sidebar-divider {
          height: 1px;
          margin: 12px 8px;
          background: var(--vc-border);
        }

        .vc-feed-topline {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin: 0 0 17px;
        }

        .vc-feed-topline h1 {
          margin-bottom: 0;
        }

        .vc-create-button,
        .vc-primary-button {
          display: inline-flex;
          min-height: 40px;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 0 16px;
          border: 1px solid rgba(255, 255, 255, 0.24);
          border-radius: 11px;
          background: linear-gradient(115deg, #1455a5, #3184ed);
          box-shadow: 0 8px 20px rgba(34, 105, 190, 0.2);
          color: #fff !important;
          font-size: 11px;
          font-weight: 750;
          transition: transform 180ms ease, box-shadow 180ms ease;
        }

        .vc-create-button:hover,
        .vc-primary-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 11px 25px rgba(34, 105, 190, 0.28);
        }

        .vc-create-button > span {
          font-size: 17px;
        }

        .vc-stories-panel {
          padding: 17px 18px 14px;
          margin-bottom: 14px;
        }

        .vc-section-heading,
        .vc-feed-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .vc-section-heading {
          margin-bottom: 15px;
        }

        .vc-section-heading h2,
        .vc-feed-toolbar h2 {
          margin: 4px 0 0;
          color: var(--vc-ink);
          font-size: 16px;
          font-weight: 800;
        }

        .vc-text-link {
          color: var(--vc-blue) !important;
          font-size: 10px;
          font-weight: 750;
        }

        .vc-stories-list {
          display: flex;
          gap: 15px;
          overflow-x: auto;
          padding: 2px 1px 5px;
        }

        .vc-story-item {
          display: flex;
          min-width: 66px;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          color: var(--vc-muted) !important;
          font-size: 10px;
          font-weight: 650;
        }

        .vc-story-ring {
          display: grid;
          width: 58px;
          height: 58px;
          place-items: center;
          padding: 3px;
          border-radius: 50%;
          background: conic-gradient(from 25deg, #8eb9ed, #1762c4, #c0cddd, #8eb9ed);
          transition: transform 200ms ease;
        }

        .vc-story-item:hover .vc-story-ring {
          transform: scale(1.07);
        }

        .vc-story-avatar {
          display: grid;
          width: 100%;
          height: 100%;
          place-items: center;
          border: 3px solid white;
          border-radius: 50%;
          background: #edf4fc;
          color: var(--vc-blue);
          font-size: 23px;
        }

        .vc-composer {
          display: flex;
          min-height: 64px;
          align-items: center;
          gap: 12px;
          padding: 12px 15px;
          margin-bottom: 21px;
          transition: border-color 180ms ease, transform 180ms ease;
        }

        .vc-composer:hover {
          transform: translateY(-2px);
          border-color: rgba(49, 112, 190, 0.35);
        }

        .vc-composer-avatar {
          display: grid;
          width: 38px;
          height: 38px;
          flex: 0 0 38px;
          place-items: center;
          border-radius: 50%;
          background: linear-gradient(145deg, #e5effc, #d5e4f6);
          color: var(--vc-blue);
          font-size: 20px;
        }

        .vc-composer-placeholder {
          flex: 1;
          color: #8998ab;
          font-size: 12px;
        }

        .vc-composer-action {
          display: grid;
          width: 31px;
          height: 31px;
          place-items: center;
          border-radius: 9px;
          background: #eaf2fc;
          color: var(--vc-blue);
          font-size: 19px;
        }

        .vc-feed-section {
          min-width: 0;
        }

        .vc-feed-toolbar {
          align-items: flex-end;
          margin-bottom: 13px;
        }

        .vc-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          padding: 3px;
          border: 1px solid var(--vc-border);
          border-radius: 11px;
          background: rgba(255, 255, 255, 0.72);
          backdrop-filter: blur(12px);
        }

        .vc-tabs button {
          padding: 7px 11px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: var(--vc-muted);
          cursor: pointer;
          font-size: 10px;
          font-weight: 700;
          transition: color 160ms ease, background 160ms ease;
        }

        .vc-tabs button:hover {
          color: var(--vc-blue);
        }

        .vc-tabs button.is-active {
          background: #e4efff;
          color: #155eb8;
        }

        .vc-feed-posts-container {
          display: grid;
          min-width: 0;
          gap: 15px;
        }

        /* FeedPosts component cards */
        .vc-feed-posts-container > * {
          min-width: 0;
        }

        .vc-feed-posts-container .vc-post-card {
          overflow: hidden;
          border: 1px solid var(--vc-border);
          border-radius: 18px;
          background: var(--vc-card);
          box-shadow: var(--vc-shadow);
          backdrop-filter: blur(16px);
        }

        .vc-feed-posts-container .vc-post-header,
        .vc-feed-posts-container .vc-post-content,
        .vc-feed-posts-container .vc-post-actions {
          padding-right: 17px;
          padding-left: 17px;
        }

        .vc-feed-posts-container .vc-post-header {
          padding-top: 16px;
        }

        .vc-feed-posts-container .vc-post-actions {
          padding-top: 11px;
          padding-bottom: 13px;
          border-top: 1px solid var(--vc-border);
        }

        .vc-feed-posts-container img,
        .vc-feed-posts-container video {
          max-width: 100%;
        }

        .vc-empty-state {
          display: flex;
          min-height: 245px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 30px 20px;
          text-align: center;
        }

        .vc-feed-empty {
          border: 1px dashed rgba(49, 112, 190, 0.2);
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.5);
        }

        .vc-empty-symbol {
          display: grid;
          width: 54px;
          height: 54px;
          place-items: center;
          margin-bottom: 13px;
          border: 1px solid rgba(49, 112, 190, 0.12);
          border-radius: 17px;
          background: linear-gradient(145deg, #edf4fc, #fff);
          color: var(--vc-blue);
          font-size: 24px;
        }

        .vc-empty-state h3,
        .vc-empty-state h2 {
          margin: 0 0 7px;
          color: var(--vc-ink);
          font-size: 16px;
          font-weight: 800;
        }

        .vc-empty-state p {
          margin: 0 0 17px;
          color: var(--vc-muted);
          font-size: 11px;
          line-height: 1.6;
        }

        .vc-premium-card {
          position: relative;
          overflow: hidden;
          padding: 19px;
          border: 1px solid rgba(151, 181, 218, 0.3);
          border-radius: 18px;
          background: linear-gradient(145deg, #102b50, #1d4b7c 75%, #28649e);
          box-shadow: 0 14px 35px rgba(20, 55, 96, 0.15);
          color: white;
        }

        .vc-premium-card-glow {
          position: absolute;
          top: -60px;
          right: -55px;
          width: 150px;
          height: 150px;
          border-radius: 50%;
          background: rgba(140, 190, 245, 0.22);
          filter: blur(35px);
          pointer-events: none;
        }

        .vc-premium-label {
          position: relative;
          color: #c5ddf8;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .vc-premium-card-icon {
          display: grid;
          width: 38px;
          height: 38px;
          place-items: center;
          margin: 20px 0 12px;
          border: 1px solid rgba(197, 221, 248, 0.4);
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.09);
          color: #d7eaff;
          font-size: 18px;
        }

        .vc-premium-card h3 {
          position: relative;
          margin: 0 0 8px;
          font-size: 17px;
          font-weight: 800;
        }

        .vc-premium-card p {
          position: relative;
          margin: 0 0 17px;
          color: rgba(255, 255, 255, 0.72);
          font-size: 11px;
          line-height: 1.6;
        }

        .vc-premium-link {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 12px;
          border-top: 1px solid rgba(255, 255, 255, 0.14);
          color: #d5e8ff !important;
          font-size: 11px;
          font-weight: 750;
        }

        .vc-discover-card,
        .vc-profile-side-card {
          display: grid;
          gap: 7px;
          padding: 16px 13px;
          margin-top: 14px;
        }

        .vc-discover-card > .vc-eyebrow,
        .vc-profile-side-card > .vc-eyebrow {
          margin: 0 7px 5px;
        }

        .vc-side-link {
          display: flex;
          min-height: 37px;
          align-items: center;
          gap: 9px;
          padding: 7px;
          border-radius: 9px;
          color: #66778d !important;
          font-size: 10px;
          font-weight: 650;
          transition: background 160ms ease, color 160ms ease;
        }

        .vc-side-link:hover {
          background: #edf4fd;
          color: var(--vc-blue) !important;
        }

        .vc-side-link > span:first-child {
          color: var(--vc-blue);
          font-size: 15px;
        }

        .vc-side-link > span:last-child {
          margin-left: auto;
          color: #9aaabd;
        }

        /* PROFILE */
        .vc-profile-page {
          overflow: hidden;
          border: 1px solid var(--vc-border);
          border-radius: 19px;
          background: var(--vc-card);
          box-shadow: var(--vc-shadow);
          backdrop-filter: blur(18px);
        }

        .vc-profile-cover {
          position: relative;
          display: flex;
          height: 205px;
          align-items: flex-start;
          justify-content: flex-end;
          overflow: hidden;
          padding: 20px;
          background:
            radial-gradient(ellipse at 78% 15%, rgba(166, 204, 246, 0.34), transparent 30%),
            radial-gradient(ellipse at 20% 90%, rgba(72, 143, 222, 0.38), transparent 42%),
            linear-gradient(115deg, #102746 0%, #174577 55%, #2869a4 100%);
        }

        .vc-cover-grid {
          position: absolute;
          inset: 0;
          opacity: 0.17;
          background-image:
            linear-gradient(rgba(255,255,255,.15) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.15) 1px, transparent 1px);
          background-size: 35px 35px;
          mask-image: linear-gradient(90deg, transparent, black);
        }

        .vc-cover-glow {
          position: absolute;
          top: -100px;
          right: 12%;
          width: 270px;
          height: 270px;
          border: 1px solid rgba(205, 226, 249, 0.3);
          border-radius: 50%;
          box-shadow: 0 0 70px rgba(143, 190, 241, 0.15);
        }

        .vc-cover-label {
          position: relative;
          z-index: 1;
          color: rgba(255, 255, 255, 0.7);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .vc-cover-mark {
          position: absolute;
          right: 35px;
          bottom: -44px;
          color: rgba(255, 255, 255, 0.055);
          font-size: 190px;
          font-weight: 900;
          line-height: 1;
          letter-spacing: -15px;
        }

        .vc-profile-identity {
          position: relative;
          display: flex;
          gap: 20px;
          padding: 0 24px 23px;
        }

        .vc-profile-avatar-wrap {
          position: relative;
          flex: 0 0 112px;
          width: 112px;
          height: 112px;
          margin-top: -48px;
        }

        .vc-profile-avatar {
          display: grid;
          width: 112px;
          height: 112px;
          place-items: center;
          border: 5px solid white;
          border-radius: 50%;
          background: linear-gradient(145deg, #dceafa, #edf4fc 55%, #cbdced);
          box-shadow: 0 7px 25px rgba(20, 55, 96, 0.14);
          color: var(--vc-blue);
          font-size: 43px;
        }

        .vc-online-indicator {
          position: absolute;
          right: 7px;
          bottom: 8px;
          width: 17px;
          height: 17px;
          border: 3px solid white;
          border-radius: 50%;
          background: #aebdce;
        }

        .vc-profile-identity-content {
          flex: 1;
          min-width: 0;
          padding-top: 15px;
        }

        .vc-profile-title-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
        }

        .vc-profile-title-row h2 {
          margin: 5px 0 3px;
          color: var(--vc-ink);
          font-size: 25px;
          font-weight: 850;
          letter-spacing: -0.8px;
          overflow-wrap: anywhere;
        }

        .vc-profile-handle {
          margin: 0;
          color: var(--vc-muted);
          font-size: 11px;
        }

        .vc-outline-button {
          display: inline-flex;
          min-height: 35px;
          align-items: center;
          gap: 7px;
          padding: 0 12px;
          border: 1px solid rgba(49, 112, 190, 0.23);
          border-radius: 9px;
          color: var(--vc-blue) !important;
          font-size: 10px;
          font-weight: 750;
          white-space: nowrap;
          transition: background 160ms ease, border-color 160ms ease;
        }

        .vc-outline-button:hover {
          border-color: var(--vc-blue);
          background: #edf4fd;
        }

        .vc-profile-action-placeholder {
          color: var(--vc-muted);
          font-size: 10px;
        }

        .vc-profile-about {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 15px;
          color: var(--vc-muted);
          font-size: 11px;
        }

        .vc-about-icon {
          color: #8ba9cc;
        }

        .vc-profile-stats {
          display: flex;
          flex-wrap: wrap;
          gap: 27px;
          margin-top: 18px;
          padding-top: 14px;
          border-top: 1px solid var(--vc-border);
        }

        .vc-stat {
          display: flex;
          align-items: baseline;
          gap: 6px;
        }

        .vc-stat strong {
          color: var(--vc-ink);
          font-size: 16px;
          font-weight: 850;
        }

        .vc-stat span {
          color: var(--vc-muted);
          font-size: 10px;
        }

        .vc-profile-content {
          padding: 0 24px 22px;
        }

        .vc-profile-content-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 17px;
          border-top: 1px solid var(--vc-border);
        }

        .vc-profile-content-heading h3 {
          margin: 5px 0 0;
          color: var(--vc-ink);
          font-size: 15px;
          font-weight: 800;
        }

        .vc-profile-tabs {
          display: flex;
          gap: 23px;
          margin-top: 16px;
          border-bottom: 1px solid var(--vc-border);
        }

        .vc-profile-tabs button {
          position: relative;
          padding: 0 1px 12px;
          border: 0;
          background: transparent;
          color: var(--vc-muted);
          cursor: pointer;
          font-size: 11px;
          font-weight: 700;
          transition: color 160ms ease;
        }

        .vc-profile-tabs button:hover,
        .vc-profile-tabs button.is-active {
          color: var(--vc-blue);
        }

        .vc-profile-tabs button.is-active::after {
          position: absolute;
          right: 0;
          bottom: -1px;
          left: 0;
          height: 2px;
          border-radius: 2px;
          background: var(--vc-blue-bright);
          content: "";
        }

        .vc-profile-empty {
          min-height: 225px;
        }

        /* OTHER PAGES */
        .vc-settings-area,
        .vc-discovery-area {
          min-width: 0;
        }

        .vc-back-link {
          display: inline-block;
          margin-bottom: 15px;
          color: var(--vc-blue) !important;
          font-size: 11px;
          font-weight: 700;
        }

        .vc-settings-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .vc-settings-card {
          display: flex;
          min-height: 84px;
          align-items: center;
          gap: 12px;
          padding: 15px;
          transition: transform 180ms ease, border-color 180ms ease;
        }

        .vc-settings-card:hover {
          transform: translateY(-2px);
          border-color: rgba(49, 112, 190, 0.3);
        }

        .vc-settings-icon {
          display: grid;
          width: 39px;
          height: 39px;
          flex: 0 0 39px;
          place-items: center;
          border-radius: 11px;
          background: #eaf2fc;
          color: var(--vc-blue);
          font-size: 19px;
        }

        .vc-settings-card > div {
          display: grid;
          gap: 5px;
        }

        .vc-settings-card strong {
          color: var(--vc-ink);
          font-size: 12px;
        }

        .vc-settings-card small {
          color: var(--vc-muted);
          font-size: 10px;
        }

        .vc-settings-arrow {
          margin-left: auto;
          color: var(--vc-muted);
          font-size: 13px;
        }

        .vc-wallet-panel {
          position: relative;
          overflow: hidden;
          padding: 27px;
          background:
            radial-gradient(circle at 95% 10%, rgba(135, 178, 229, 0.16), transparent 27%),
            linear-gradient(145deg, #fff, #f0f5fc);
        }

        .vc-wallet-symbol {
          display: grid;
          width: 55px;
          height: 55px;
          place-items: center;
          margin: 24px 0 15px;
          border: 1px solid rgba(117, 157, 205, 0.3);
          border-radius: 16px;
          background: #edf4fc;
          color: #3978bd;
          font-size: 28px;
        }

        .vc-wallet-panel h2 {
          margin: 0 0 8px;
          color: var(--vc-ink);
          font-size: 23px;
        }

        .vc-wallet-panel p {
          margin: 0 0 19px;
          color: var(--vc-muted);
          font-size: 12px;
        }

        .vc-premium-panel {
          position: relative;
          min-height: 300px;
          overflow: hidden;
          padding: 35px;
          border: 1px solid rgba(151, 181, 218, 0.35);
          border-radius: 19px;
          background: linear-gradient(135deg, #102b50, #2869a4);
          color: white;
        }

        .vc-premium-panel h2 {
          position: relative;
          max-width: 360px;
          margin: 35px 0 10px;
          font-size: clamp(26px, 4vw, 40px);
          letter-spacing: -1px;
        }

        .vc-premium-panel p {
          position: relative;
          max-width: 360px;
          color: rgba(255,255,255,.7);
          font-size: 13px;
          line-height: 1.7;
        }

        .vc-coming-badge {
          position: relative;
          display: inline-block;
          margin-top: 18px;
          padding: 8px 12px;
          border: 1px solid rgba(205, 226, 249, .35);
          border-radius: 30px;
          color: #d7eaff;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.3px;
        }

        .vc-premium-orbit {
          position: absolute;
          right: -70px;
          width: 280px;
          height: 280px;
          border: 1px solid rgba(205, 226, 249, .19);
          border-radius: 50%;
        }

        .vc-orbit-one {
          top: -100px;
        }

        .vc-orbit-two {
          top: -50px;
          right: -20px;
        }

        .vc-discovery-toolbar {
          margin-bottom: 15px;
        }

        .vc-feature-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .vc-feature-card {
          overflow: hidden;
          border: 1px solid var(--vc-border);
          border-radius: 16px;
          background: var(--vc-card);
          box-shadow: var(--vc-shadow);
          transition: transform 180ms ease, border-color 180ms ease;
        }

        .vc-feature-card:hover {
          transform: translateY(-3px);
          border-color: rgba(49, 112, 190, 0.3);
        }

        .vc-feature-art {
          position: relative;
          display: grid;
          height: 105px;
          place-items: center;
          overflow: hidden;
          background: linear-gradient(135deg, #153b68, #4b88c9);
          color: white;
          font-size: 35px;
        }

        .vc-feature-art.art-1 {
          background: linear-gradient(135deg, #244c7a, #7d9fca);
        }

        .vc-feature-art.art-2 {
          background: linear-gradient(135deg, #667f9e, #b6c6d9);
        }

        .vc-feature-art-glow {
          position: absolute;
          right: -20px;
          bottom: -65px;
          width: 130px;
          height: 130px;
          border: 1px solid rgba(255,255,255,.2);
          border-radius: 50%;
        }

        .vc-feature-info {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 13px;
        }

        .vc-feature-info strong {
          color: var(--vc-ink);
          font-size: 12px;
        }

        .vc-feature-info > span {
          color: var(--vc-blue);
        }

        .vc-general-empty {
          border: 1px dashed var(--vc-border);
          border-radius: 16px;
          background: rgba(255,255,255,.45);
        }

        /* RESPONSIVE */
        @media (max-width: 1150px) {
          .vc-three-column,
          .vc-content-layout {
            grid-template-columns: 175px minmax(0, 1fr);
          }

          .vc-right-column {
            display: none;
          }
        }

        @media (max-width: 760px) {
          .vc-three-column,
          .vc-content-layout {
            display: block;
          }

          .vc-left-column {
            display: none;
          }

          .vc-page-heading {
            margin-bottom: 17px;
          }

          .vc-feed-topline {
            align-items: flex-start;
          }

          .vc-feed-topline h1 {
            font-size: 25px;
          }

          .vc-create-button {
            min-height: 35px;
            padding: 0 10px;
            font-size: 10px;
          }

          .vc-stories-panel {
            padding: 14px;
          }

          .vc-feed-toolbar {
            align-items: flex-start;
            flex-direction: column;
          }

          .vc-tabs {
            max-width: 100%;
          }

          .vc-tabs button {
            padding: 7px 9px;
          }

          .vc-profile-cover {
            height: 155px;
          }

          .vc-profile-identity {
            display: block;
            padding: 0 17px 19px;
          }

          .vc-profile-avatar-wrap {
            width: 91px;
            height: 91px;
            margin-top: -43px;
          }

          .vc-profile-avatar {
            width: 91px;
            height: 91px;
            font-size: 34px;
          }

          .vc-profile-identity-content {
            padding-top: 12px;
          }

          .vc-profile-title-row h2 {
            font-size: 22px;
          }

          .vc-profile-content {
            padding: 0 17px 18px;
          }

          .vc-profile-stats {
            gap: 19px;
          }

          .vc-stat {
            flex-direction: column;
            gap: 3px;
          }

          .vc-settings-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 430px) {
          .vc-profile-title-row {
            flex-direction: column;
          }

          .vc-profile-stats {
            justify-content: space-between;
            gap: 9px;
          }

          .vc-profile-tabs {
            gap: 17px;
          }

          .vc-profile-tabs button {
            font-size: 10px;
          }

          .vc-feature-grid {
            gap: 9px;
          }

          .vc-feature-art {
            height: 85px;
          }

          .vc-feed-topline {
            flex-direction: column;
          }
        }

        /* DARK THEME */
        :root.dark .vc-workspace,
        [data-theme="dark"] .vc-workspace {
          --vc-ink: #edf4fc;
          --vc-muted: #9eafc4;
          --vc-border: rgba(160, 190, 224, 0.15);
          --vc-card: rgba(17, 34, 55, 0.88);
          --vc-surface: #0b192b;
          --vc-shadow: 0 12px 35px rgba(0, 0, 0, 0.2);
        }

        :root.dark .vc-workspace .vc-nav-item,
        [data-theme="dark"] .vc-workspace .vc-nav-item {
          color: #adbed2 !important;
        }

        :root.dark .vc-workspace .vc-nav-item:hover,
        [data-theme="dark"] .vc-workspace .vc-nav-item:hover {
          background: #1b3553;
          color: #c5e0ff !important;
        }

        :root.dark .vc-workspace .vc-nav-item.is-active,
        [data-theme="dark"] .vc-workspace .vc-nav-item.is-active {
          background: #1c3c62;
          color: #c5e0ff !important;
        }

        :root.dark .vc-workspace .vc-tabs,
        [data-theme="dark"] .vc-workspace .vc-tabs {
          background: #12243a;
        }

        :root.dark .vc-workspace .vc-tabs button.is-active,
        [data-theme="dark"] .vc-workspace .vc-tabs button.is-active {
          background: #264a72;
          color: #d7eaff;
        }

        :root.dark .vc-workspace .vc-composer-avatar,
        :root.dark .vc-workspace .vc-composer-action,
        :root.dark .vc-workspace .vc-nav-icon,
        :root.dark .vc-workspace .vc-settings-icon,
        [data-theme="dark"] .vc-workspace .vc-composer-avatar,
        [data-theme="dark"] .vc-workspace .vc-composer-action,
        [data-theme="dark"] .vc-workspace .vc-nav-icon,
        [data-theme="dark"] .vc-workspace .vc-settings-icon {
          background: #243d5b;
          color: #c1dcf8;
        }

        :root.dark .vc-workspace .vc-general-empty,
        [data-theme="dark"] .vc-workspace .vc-general-empty {
          background: rgba(18, 34, 55, 0.55);
        }

        :root.dark .vc-workspace .vc-profile-avatar,
        [data-theme="dark"] .vc-workspace .vc-profile-avatar {
          border-color: #172c45;
          background: linear-gradient(145deg, #263f5e, #1b304a);
          color: #c1dcf8;
        }

        :root.dark .vc-workspace .vc-online-indicator,
        [data-theme="dark"] .vc-workspace .vc-online-indicator {
          border-color: #172c45;
        }

        :root.dark .vc-workspace .vc-story-avatar,
        [data-theme="dark"] .vc-workspace .vc-story-avatar {
          border-color: #172c45;
          background: #263d59;
          color: #c5dcf4;
        }

        :root.dark .vc-workspace .vc-settings-card,
        :root.dark .vc-workspace .vc-wallet-panel,
        :root.dark .vc-workspace .vc-feature-card,
        [data-theme="dark"] .vc-workspace .vc-settings-card,
        [data-theme="dark"] .vc-workspace .vc-wallet-panel,
        [data-theme="dark"] .vc-workspace .vc-feature-card {
          background: #142943;
        }

        :root.dark .vc-workspace .vc-wallet-panel,
        [data-theme="dark"] .vc-workspace .vc-wallet-panel {
          background: linear-gradient(145deg, #142943, #1b3857);
        }

        :root.dark .vc-workspace .vc-side-link:hover,
        [data-theme="dark"] .vc-workspace .vc-side-link:hover {
          background: #243d5b;
        }

        :root.dark .vc-workspace .vc-outline-button:hover,
        [data-theme="dark"] .vc-workspace .vc-outline-button:hover {
          background: #233d5b;
        }

        :root.dark .vc-workspace .vc-feed-posts-container .vc-post-card,
        [data-theme="dark"] .vc-workspace .vc-feed-posts-container .vc-post-card {
          background: rgba(17, 34, 55, 0.94);
          border-color: rgba(160, 190, 224, 0.15);
        }

        /* ACCESSIBILITY */
        .vc-workspace a:focus-visible,
        .vc-workspace button:focus-visible {
          outline: 3px solid rgba(49, 132, 237, 0.55);
          outline-offset: 3px;
        }

        @media (prefers-reduced-motion: reduce) {
          .vc-workspace *,
          .vc-workspace *::before,
          .vc-workspace *::after {
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
          }
        }
      `}</style>
    </div>
  );
}