"use client";

import Link from "next/link";
import { useState } from "react";
import { MediaSelectionStep } from "@/components/workspace/MediaSelectionStep";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { Locale } from "@vice-city/shared/i18n";

type Localized = Record<Locale, string>;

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
      "Открывай новые идеи, публикации и интересных людей.",
      "Découvre des idées, des publications et de nouvelles personnes.",
      "Discover new ideas, posts and interesting people.",
      "Descubre nuevas ideas, publicaciones y personas."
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
    title: localized("Друзья", "Abonnements", "Connections", "Conexiones"),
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
    demo: "ДЕМО-ДАННЫЕ",
    coming: "СКОРО",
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
    follow: "Подписаться",
    followed: "Вы подписаны",
    trends: "Популярное в CITY",
    trending: "В тренде",
    like: "Нравится",
    liked: "Понравилось",
    message: "Написать",
    share: "Поделиться",
    copied: "Скопировано",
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
    demoLabel: "Предварительный просмотр",
    settings: "Настройки аккаунта",
    language: "Язык",
    privacy: "Конфиденциальность",
    security: "Безопасность",
    appearance: "Внешний вид",
    account: "Аккаунт",
    back: "Назад",
    preview: "Предпросмотр",
    previewTitle: "Предпросмотр публикации",
    yourPost: "Твоя публикация",
    photo: "Фото",
    video: "Видео",
    noPosts: "Пока нет публикаций",
    noSuggestions: "Новых рекомендаций пока нет.",
    people: "Люди",
    community: "Сообщество",
    members: "участников",
    wallet: "Твой кошелёк",
    balance: "Баланс",
    buyCoins: "Купить V-Coins",
    premiumTitle: "Больше возможностей",
    premiumText: "Открой расширенные функции CITY.",
    explore: "Исследовать",
    discover: "Открыть",
    noFollowing: "Ты пока ни на кого не подписан.",
  },

  fr: {
    section: "TON ESPACE",
    demo: "DONNÉES DE DÉMO",
    coming: "BIENTÔT",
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
    follow: "Suivre",
    followed: "Abonné",
    trends: "Tendances CITY",
    trending: "Tendance",
    like: "J'aime",
    liked: "Aimé",
    message: "Message",
    share: "Partager",
    copied: "Copié",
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
    demoLabel: "Aperçu",
    settings: "Paramètres du compte",
    language: "Langue",
    privacy: "Confidentialité",
    security: "Sécurité",
    appearance: "Apparence",
    account: "Compte",
    back: "Retour",
    preview: "Aperçu",
    previewTitle: "Aperçu de la publication",
    yourPost: "Ta publication",
    photo: "Photo",
    video: "Vidéo",
    noPosts: "Aucune publication pour le moment",
    noSuggestions: "Aucune nouvelle suggestion.",
    people: "Personnes",
    community: "Communauté",
    members: "membres",
    wallet: "Ton portefeuille",
    balance: "Solde",
    buyCoins: "Acheter des V-Coins",
    premiumTitle: "Plus de possibilités",
    premiumText: "Découvre les fonctions avancées de CITY.",
    explore: "Explorer",
    discover: "Découvrir",
    noFollowing: "Tu ne suis encore personne.",
  },

  en: {
    section: "YOUR SPACE",
    demo: "DEMO DATA",
    coming: "COMING SOON",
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
    follow: "Follow",
    followed: "Following",
    trends: "Trending on CITY",
    trending: "Trending",
    like: "Like",
    liked: "Liked",
    message: "Message",
    share: "Share",
    copied: "Copied",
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
    demoLabel: "Preview",
    settings: "Account settings",
    language: "Language",
    privacy: "Privacy",
    security: "Security",
    appearance: "Appearance",
    account: "Account",
    back: "Back",
    preview: "Preview",
    previewTitle: "Post preview",
    yourPost: "Your post",
    photo: "Photo",
    video: "Video",
    noPosts: "No posts yet",
    noSuggestions: "No new suggestions right now.",
    people: "People",
    community: "Community",
    members: "members",
    wallet: "Your wallet",
    balance: "Balance",
    buyCoins: "Buy V-Coins",
    premiumTitle: "More possibilities",
    premiumText: "Unlock advanced CITY features.",
    explore: "Explore",
    discover: "Discover",
    noFollowing: "You are not following anyone yet.",
  },

  es: {
    section: "TU ESPACIO",
    demo: "DATOS DE DEMOSTRACIÓN",
    coming: "PRÓXIMAMENTE",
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
    follow: "Seguir",
    followed: "Siguiendo",
    trends: "Tendencias en CITY",
    trending: "Tendencia",
    like: "Me gusta",
    liked: "Te gusta",
    message: "Mensaje",
    share: "Compartir",
    copied: "Copiado",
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
    demoLabel: "Vista previa",
    settings: "Configuración de cuenta",
    language: "Idioma",
    privacy: "Privacidad",
    security: "Seguridad",
    appearance: "Apariencia",
    account: "Cuenta",
    back: "Volver",
    preview: "Vista previa",
    previewTitle: "Vista previa de publicación",
    yourPost: "Tu publicación",
    photo: "Foto",
    video: "Vídeo",
    noPosts: "Todavía no hay publicaciones",
    noSuggestions: "No hay nuevas recomendaciones.",
    people: "Personas",
    community: "Comunidad",
    members: "miembros",
    wallet: "Tu cartera",
    balance: "Saldo",
    buyCoins: "Comprar V-Coins",
    premiumTitle: "Más posibilidades",
    premiumText: "Descubre las funciones avanzadas de CITY.",
    explore: "Explorar",
    discover: "Descubrir",
    noFollowing: "Todavía no sigues a nadie.",
  },
};

const shortcuts = [
  { href: "/profile", icon: "◎", key: "profile" },
  { href: "/messages", icon: "✉", key: "messages" },
  { href: "/stories", icon: "◉", key: "stories" },
  { href: "/communities", icon: "♧", key: "communities" },
  { href: "/events", icon: "▦", key: "events" },
  { href: "/marketplace", icon: "◇", key: "marketplace" },
] as const;

const settingsLinks = [
  { href: "/settings/profile", icon: "◎", key: "account" },
  { href: "/settings/privacy", icon: "♧", key: "privacy" },
  { href: "/settings/security", icon: "◇", key: "security" },
  { href: "/settings/appearance", icon: "◐", key: "appearance" },
  { href: "/settings/language", icon: "文", key: "language" },
] as const;

type FeedTab = "all" | "following" | "popular";

export function WorkspacePage({ slug }: { slug: string[] }) {
  const { locale } = useLanguage();
  const t = copy[locale];

  const [feedTab, setFeedTab] = useState<FeedTab>("all");
  const [profileTab, setProfileTab] = useState("posts");
  const [draft, setDraft] = useState("");
  const [previewDraft, setPreviewDraft] = useState("");

  const key = slug[0] || "explore";
  const page = pages[key] || pages.explore;
  const detail = slug.length > 1 ? slug.slice(1).join("/") : null;

  const title =
    key === "settings" && detail
      ? ({
          profile: t.account,
          privacy: t.privacy,
          security: t.security,
          appearance: t.appearance,
          language: t.language,
        }[detail] || page.title[locale])
      : detail && key === "profile"
        ? `@${detail}`
        : page.title[locale];

  const description = page.description[locale];

  const isFeed = key === "feed";
  const isProfile = key === "profile";
  const isCreate = key === "create";
  const isMessages = key === "messages";
  const isNotifications = key === "notifications";
  const isSettings = key === "settings";
  const isWallet = key === "wallet";
  const isPremium = key === "premium";

  function previewPost(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPreviewDraft(draft.trim());
  }

  return (
    <div className="workspace-page">

      {/* PAGE HEADING */}

      {!isFeed && (
        <div className="workspace-page-heading">
          <div>
            <div className="workspace-kicker">
              {t.section}
            </div>

            <h1>
              <span>{page.icon}</span> {title}
            </h1>

            <p>{description}</p>
          </div>

          
        </div>
      )}

      {/* ==================================================
          FEED
      ================================================== */}

      {isFeed && (
        <>
          <div className="workspace-feed-layout">

            <section className="workspace-feed-main">

              <div className="workspace-feed-heading">
                <div>
                  <span className="workspace-kicker">
                    CITY / COMMUNITY
                  </span>
                  <h1>{t.feed}</h1>
                </div>

                
              </div>

              {/* WELCOME */}

              <section className="workspace-welcome">
                <div>
                  <span className="workspace-kicker">
                    CITY
                  </span>

                  <h2>
                    YOUR WORLD.
                    <br />
                    <span>YOUR RULES.</span>
                  </h2>

                  <p>{description}</p>

                  <Link
                    href="/create"
                    className="workspace-primary-button"
                  >
                    ＋ {t.createButton}
                    <span>↗</span>
                  </Link>
                </div>

                <div className="workspace-welcome-art">
                  C<span>.</span>
                </div>
              </section>

              {/* STORIES */}

              <section className="workspace-stories-section">
                <div className="workspace-section-title">
                  <h2>{t.stories}</h2>
                  <Link href="/stories">
                    {t.seeAll} ↗
                  </Link>
                </div>

                <div className="workspace-stories-row">
                  <Link href="/stories" className="workspace-story-add">
                    <span>＋</span>
                    <small>{t.addStory}</small>
                  </Link>                </div>
              </section>

              {/* CREATE POST */}

              <Link
                href="/create"
                className="workspace-composer-card"
              >
                <div className="workspace-avatar">◎</div>
                <span>{t.create}</span>
                <strong>＋</strong>
              </Link>

              {/* FEED FILTER */}

              <div className="workspace-feed-toolbar">
                <h2>{t.feed}</h2>

                <div className="workspace-tabs">
                  {(
                    [
                      ["all", t.all],
                      ["following", t.following],
                      ["popular", t.popular],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      className={
                        feedTab === value
                          ? "workspace-tab-active"
                          : ""
                      }
                      onClick={() => setFeedTab(value)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* POSTS */}

              <div className="workspace-empty-panel">
                <div className="workspace-empty-icon">◎</div>
                <h2>{t.noPosts}</h2>
                <p>{t.empty}</p>
                <Link href="/create" className="workspace-primary-button">
                  ＋ {t.createButton}
                </Link>
              </div>
            </section>

            {/* RIGHT SIDEBAR */}

            <aside className="workspace-feed-sidebar">

              {/* PREMIUM */}

              <section className="workspace-premium-card">
                <span>✦ CITY PREMIUM</span>
                <h3>{t.premiumTitle}</h3>
                <p>{t.premiumText}</p>
                <Link href="/premium">
                  Premium ↗
                </Link>
              </section>

            </aside>
          </div>
        </>
      )}

      {/* ==================================================
          PROFILE
      ================================================== */}

      {isProfile && (
        <>
          <section className="workspace-profile-card">
            <div className="workspace-profile-cover">
              <span>CITY / YOUR WORLD</span>
            </div>

            <div className="workspace-profile-info">
              <div className="workspace-profile-avatar">◎</div>

              <div className="workspace-profile-actions">
                {!detail && (
                  <Link
                    href="/settings/profile"
                    className="workspace-primary-button"
                  >
                    {t.edit} ↗
                  </Link>
                )}
              </div>
              <h2>{detail || t.account}</h2>
              <span>{detail ? `@${detail}` : ""}</span>

            </div>
          </section>

          <div className="workspace-tabs workspace-profile-tabs">
            {[
              ["posts", t.profileTab],
              ["media", t.mediaTab],
              ["saved", t.savedTab],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={
                  profileTab === value
                    ? "workspace-tab-active"
                    : ""
                }
                onClick={() => setProfileTab(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="workspace-empty-panel">
            <div className="workspace-empty-icon">◎</div>
            <h2>{t.noPosts}</h2>
            <p>{t.empty}</p>
            {!detail && (
              <Link href="/create" className="workspace-primary-button">
                ＋ {t.createButton}
              </Link>
            )}
          </div>
        </>
      )}

      {/* ==================================================
          CREATE POST
      ================================================== */}

      {isCreate && <MediaSelectionStep locale={locale} />}

      {/* ==================================================
          MESSAGES AND NOTIFICATIONS
      ================================================== */}

      {(isMessages || isNotifications) && (
        <div className="workspace-empty-panel">
          <div className="workspace-empty-icon">
            {page.icon}
          </div>

          <h2>{page.title[locale]}</h2>
          <p>{t.empty}</p>
          <span>{t.demo}</span>
        </div>
      )}

      {/* ==================================================
          SETTINGS
      ================================================== */}

      {isSettings && (
        <>
          {detail && (
            <Link href="/settings" className="workspace-back-link">
              ← {t.back}
            </Link>
          )}

          <div className="workspace-settings-grid">
            {settingsLinks.map((item) => (
              <Link
                className="workspace-settings-card"
                href={item.href}
                key={item.href}
              >
                <span>{item.icon}</span>
                <strong>{t[item.key]}</strong>
                <small>{t.discover} ↗</small>
              </Link>
            ))}
          </div>
        </>
      )}

      {/* ==================================================
          WALLET
      ================================================== */}

      {isWallet && (
        <div className="workspace-wallet-card">
          <span className="workspace-kicker">CITY / V-COINS</span>
          <h2>{t.wallet}</h2>

          <div className="workspace-wallet-balance">
            <span>◈</span>
            <div>
              <small>{t.balance}</small>
              <strong>0 V-Coins</strong>
            </div>
          </div>

          <Link href="/orders" className="workspace-primary-button">
            {t.buyCoins} ↗
          </Link>
        </div>
      )}

      {/* ==================================================
          PREMIUM
      ================================================== */}

      {isPremium && (
        <div className="workspace-premium-card workspace-premium-main">
          <span>✦ CITY PREMIUM</span>
          <h2>{t.premiumTitle}</h2>
          <p>{t.premiumText}</p>
          <span className="workspace-preview-badge">{t.coming}</span>
        </div>
      )}

      {/* ==================================================
          GENERAL DISCOVERY PAGES
      ================================================== */}

      {!isFeed &&
        !isProfile &&
        !isCreate &&
        !isMessages &&
        !isNotifications &&
        !isSettings &&
        !isWallet &&
        !isPremium && (
          <>
            <div className="workspace-tabs">
              {[
                ["all", t.all],
                ["popular", t.popular],
                ["following", t.following],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={
                    feedTab === value
                      ? "workspace-tab-active"
                      : ""
                  }
                  onClick={() => setFeedTab(value as FeedTab)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="workspace-card-grid">
              {shortcuts.map((shortcut, index) => {
                const definition = pages[shortcut.key];
                const label = definition.title[locale];

                return (
                  <Link
                    href={shortcut.href}
                    className="workspace-feature-card"
                    key={shortcut.href}
                  >
                    <div
                      className={`workspace-feature-art workspace-feature-art-${index}`}
                    >
                      <span>{shortcut.icon}</span>
                    </div>

                    <div className="workspace-feature-card-info">
                      <strong>{label}</strong>
                      <small>{definition.description[locale]}</small>
                      <span>↗</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}

    </div>
  );
}