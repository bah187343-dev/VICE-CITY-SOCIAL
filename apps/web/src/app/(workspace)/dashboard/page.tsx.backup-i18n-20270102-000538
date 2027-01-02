"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  Compass,
  Heart,
  Image as ImageIcon,
  LoaderCircle,
  MessageCircle,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import "./dashboard.css";

type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  biography: string | null;
  avatar_url: string | null;
  role: string | null;
  status: string | null;
  is_verified: boolean | null;
};

type Post = {
  id: string;
  author_id: string;
  content: string | null;
  created_at: string;
  is_pinned: boolean | null;
};

type Media = {
  id: string;
  post_id: string;
  media_url: string;
  media_type: string;
  position: number | null;
};

type Author = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  is_verified: boolean | null;
};

type DashboardData = {
  profile: Profile | null;
  posts: Post[];
  media: Media[];
  authors: Author[];
  postCount: number;
  likeCount: number;
};

const EMPTY_DATA: DashboardData = {
  profile: null,
  posts: [],
  media: [],
  authors: [],
  postCount: 0,
  likeCount: 0,
};

const TEXT = {
  fr: {
    greeting: "Votre espace personnel",
    welcome: "Bienvenue",
    overview: "Voici ce qui se passe sur votre espace VICE CITY.",
    profile: "Mon profil",
    editProfile: "Modifier le profil",
    activity: "Votre activité",
    publications: "Publications",
    likes: "J'aime reçus",
    recent: "Publications récentes",
    seeAll: "Voir tout",
    shortcuts: "Accès rapide",
    feed: "Fil d’actualité",
    discover: "Découvrir",
    communities: "Communautés",
    messages: "Messages",
    events: "Événements",
    marketplace: "Marketplace",
    store: "CITY Store",
    wallet: "Portefeuille",
    settings: "Paramètres",
    premium: "Découvrir Premium",
    noPosts: "Aucune publication pour le moment",
    noPostsDescription: "Vos prochaines publications apparaîtront ici.",
    createPost: "Créer une publication",
    loading: "Chargement de votre espace…",
    loadError: "Impossible de charger votre espace.",
    retry: "Réessayer",
    noName: "Membre VICE CITY",
    verified: "Compte vérifié",
    memberSince: "Membre depuis",
    pinned: "Épinglée",
    image: "Image",
    video: "Vidéo",
    hello: "Heureux de vous revoir",
    connected: "Votre compte est connecté.",
    account: "Compte",
    exploreMore: "Explorer VICE CITY",
  },
  ru: {
    greeting: "Ваше личное пространство",
    welcome: "Добро пожаловать",
    overview: "Вот что происходит в вашем пространстве VICE CITY.",
    profile: "Мой профиль",
    editProfile: "Изменить профиль",
    activity: "Ваша активность",
    publications: "Публикации",
    likes: "Полученные лайки",
    recent: "Последние публикации",
    seeAll: "Смотреть все",
    shortcuts: "Быстрый доступ",
    feed: "Лента",
    discover: "Обзор",
    communities: "Сообщества",
    messages: "Сообщения",
    events: "События",
    marketplace: "Маркетплейс",
    store: "CITY Store",
    wallet: "Кошелёк",
    settings: "Настройки",
    premium: "Открыть Premium",
    noPosts: "Пока нет публикаций",
    noPostsDescription: "Ваши новые публикации появятся здесь.",
    createPost: "Создать публикацию",
    loading: "Загрузка вашего пространства…",
    loadError: "Не удалось загрузить ваше пространство.",
    retry: "Повторить",
    noName: "Участник VICE CITY",
    verified: "Подтверждённый аккаунт",
    memberSince: "Участник с",
    pinned: "Закреплено",
    image: "Изображение",
    video: "Видео",
    hello: "Рады снова вас видеть",
    connected: "Ваш аккаунт подключён.",
    account: "Аккаунт",
    exploreMore: "Открыть VICE CITY",
  },
} as const;

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "VC";
}

function formatDate(value: string, locale: "fr" | "ru") {
  try {
    return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "ru-RU", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

function relativeDate(value: string, locale: "fr" | "ru") {
  const date = new Date(value);
  const delta = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(delta / 60000);

  if (minutes < 1) return locale === "fr" ? "À l’instant" : "Только что";
  if (minutes < 60) {
    return locale === "fr" ? `Il y a ${minutes} min` : `${minutes} мин. назад`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return locale === "fr" ? `Il y a ${hours} h` : `${hours} ч. назад`;
  }

  return formatDate(value, locale);
}

export default function DashboardPage() {
  const { locale } = useLanguage();
  const t = TEXT[locale];
  const [data, setData] = useState<DashboardData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data: authData, error: authError } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!authData.user) {
        window.location.assign("/login");
        return;
      }

      const user = authData.user;
      setUserEmail(user.email ?? "");

      const profileResult = await supabase
        .from("profiles")
        .select(
          "id, username, display_name, biography, avatar_url, role, status, is_verified"
        )
        .eq("id", user.id)
        .maybeSingle();

      if (profileResult.error) throw profileResult.error;

      const [postsResult, countResult] = await Promise.all([
        supabase
          .from("posts")
          .select("id, author_id, content, created_at, is_pinned")
          .is("deleted_at", null)
          .order("created_at", { ascending: false })
          .limit(6),
        supabase
          .from("posts")
          .select("id", { count: "exact", head: true })
          .eq("author_id", user.id)
          .is("deleted_at", null),
      ]);

      if (postsResult.error) throw postsResult.error;
      if (countResult.error) throw countResult.error;

      const posts = (postsResult.data ?? []) as Post[];
      const postIds = posts.map((post) => post.id);
      const authorIds = [...new Set(posts.map((post) => post.author_id))];

      let media: Media[] = [];
      let authors: Author[] = [];
      let likeCount = 0;

      if (postIds.length > 0) {
        const [mediaResult, likesResult] = await Promise.all([
          supabase
            .from("post_media")
            .select("id, post_id, media_url, media_type, position")
            .in("post_id", postIds)
            .order("position", { ascending: true }),
          supabase
            .from("post_likes")
            .select("id", { count: "exact", head: true })
            .in("post_id", postIds),
        ]);

        if (mediaResult.error) throw mediaResult.error;
        if (likesResult.error) throw likesResult.error;

        media = (mediaResult.data ?? []) as Media[];
        likeCount = likesResult.count ?? 0;
      }

      if (authorIds.length > 0) {
        const authorsResult = await supabase
          .from("profiles")
          .select("id, username, display_name, avatar_url, is_verified")
          .in("id", authorIds);

        if (authorsResult.error) throw authorsResult.error;
        authors = (authorsResult.data ?? []) as Author[];
      }

      setData({
        profile: (profileResult.data as Profile | null) ?? null,
        posts,
        media,
        authors,
        postCount: countResult.count ?? 0,
        likeCount,
      });
    } catch (caught) {
      console.error("VICE CITY dashboard:", caught);
      setError(caught instanceof Error ? caught.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadDashboard();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadDashboard]);

  const profile = data.profile;
  const displayName =
    profile?.display_name ||
    profile?.username ||
    t.noName;

  const mediaByPost = useMemo(() => {
    const grouped = new Map<string, Media[]>();
    for (const item of data.media) {
      const current = grouped.get(item.post_id) ?? [];
      current.push(item);
      grouped.set(item.post_id, current);
    }
    return grouped;
  }, [data.media]);

  const authorById = useMemo(
    () => new Map(data.authors.map((author) => [author.id, author])),
    [data.authors]
  );

  const shortcuts = [
    { href: "/feed", label: t.feed, icon: Activity },
    { href: "/explore", label: t.discover, icon: Compass },
    { href: "/communities", label: t.communities, icon: Users },
    { href: "/messages", label: t.messages, icon: MessageCircle },
    { href: "/events", label: t.events, icon: CalendarDays },
    { href: "/marketplace", label: t.marketplace, icon: Search },
    { href: "/store", label: t.store, icon: Sparkles },
    { href: "/wallet", label: t.wallet, icon: Wallet },
  ];

  if (loading) {
    return (
      <div className="vc-dashboard-state">
        <LoaderCircle className="vc-spin" size={28} />
        <p>{t.loading}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="vc-dashboard-state vc-dashboard-error">
        <XCircle size={30} />
        <h2>{t.loadError}</h2>
        <p>{error}</p>
        <button type="button" onClick={() => void loadDashboard()}>
          {t.retry}
        </button>
      </div>
    );
  }

  return (
    <div className="vc-dashboard">
      <section className="vc-dashboard-heading">
        <div>
          <div className="vc-eyebrow">
            <span className="vc-eyebrow-dot" />
            {t.greeting}
          </div>
          <h1>
            {t.welcome},{" "}
            <span>{displayName.split(" ")[0]}</span>
          </h1>
          <p>{t.overview}</p>
        </div>
        <Link className="vc-primary-button" href="/feed">
          <Plus size={17} />
          {t.createPost}
        </Link>
      </section>

      <section className="vc-dashboard-hero">
        <div className="vc-hero-content">
          <div className="vc-hero-label">
            <Sparkles size={15} />
            VICE CITY
          </div>
          <h2>{t.hello}</h2>
          <p>{t.connected}</p>
          <Link href="/explore" className="vc-hero-link">
            {t.exploreMore} <ArrowRight size={16} />
          </Link>
        </div>
        <div className="vc-hero-decoration" aria-hidden="true">
          <div className="vc-hero-orbit vc-orbit-one" />
          <div className="vc-hero-orbit vc-orbit-two" />
          <div className="vc-hero-v">V</div>
          <div className="vc-hero-glow" />
        </div>
      </section>

      <div className="vc-dashboard-grid">
        <div className="vc-dashboard-main-column">
          <section className="vc-panel vc-profile-panel">
            <div className="vc-section-heading">
              <div>
                <span className="vc-section-kicker">{t.account}</span>
                <h2>{t.profile}</h2>
              </div>
              <Link href="/profile" className="vc-text-link">
                {t.editProfile} <ArrowRight size={15} />
              </Link>
            </div>

            <div className="vc-profile-summary">
              <div className="vc-avatar">
                {profile?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.avatar_url} alt={displayName} />
                ) : (
                  initials(displayName)
                )}
              </div>
              <div className="vc-profile-info">
                <div className="vc-profile-name">
                  <strong>{displayName}</strong>
                  {profile?.is_verified && (
                    <span className="vc-verified" title={t.verified}>
                      <CheckCircle2 size={16} />
                    </span>
                  )}
                </div>
                <span className="vc-profile-username">
                  {profile?.username ? `@${profile.username}` : userEmail}
                </span>
                {profile?.biography && (
                  <p className="vc-profile-bio">{profile.biography}</p>
                )}
              </div>
              {profile?.is_verified && (
                <span className="vc-profile-badge">
                  <ShieldCheck size={14} /> {t.verified}
                </span>
              )}
            </div>
          </section>

          <section className="vc-stats-grid">
            <article className="vc-stat-card">
              <div className="vc-stat-icon vc-stat-blue">
                <ImageIcon size={19} />
              </div>
              <div>
                <span>{t.publications}</span>
                <strong>{data.postCount}</strong>
              </div>
            </article>
            <article className="vc-stat-card">
              <div className="vc-stat-icon vc-stat-pink">
                <Heart size={19} />
              </div>
              <div>
                <span>{t.likes}</span>
                <strong>{data.likeCount}</strong>
              </div>
            </article>
          </section>

          <section className="vc-panel vc-posts-panel">
            <div className="vc-section-heading">
              <div>
                <span className="vc-section-kicker">{t.activity}</span>
                <h2>{t.recent}</h2>
              </div>
              <Link href="/feed" className="vc-text-link">
                {t.seeAll} <ArrowRight size={15} />
              </Link>
            </div>

            {data.posts.length === 0 ? (
              <div className="vc-empty-posts">
                <div className="vc-empty-icon">
                  <ImageIcon size={24} />
                </div>
                <h3>{t.noPosts}</h3>
                <p>{t.noPostsDescription}</p>
                <Link href="/feed" className="vc-secondary-button">
                  <Plus size={16} /> {t.createPost}
                </Link>
              </div>
            ) : (
              <div className="vc-post-list">
                {data.posts.map((post) => {
                  const author = authorById.get(post.author_id);
                  const name =
                    author?.display_name || author?.username || t.noName;
                  const postMedia = mediaByPost.get(post.id) ?? [];

                  return (
                    <article className="vc-post-card" key={post.id}>
                      <div className="vc-post-header">
                        <div className="vc-post-avatar">
                          {author?.avatar_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={author.avatar_url} alt={name} />
                          ) : (
                            initials(name)
                          )}
                        </div>
                        <div className="vc-post-author">
                          <strong>
                            {name}
                            {author?.is_verified && (
                              <CheckCircle2 size={14} />
                            )}
                          </strong>
                          <span>{relativeDate(post.created_at, locale)}</span>
                        </div>
                        {post.is_pinned && (
                          <span className="vc-pinned-label">{t.pinned}</span>
                        )}
                      </div>

                      {post.content && (
                        <p className="vc-post-content">{post.content}</p>
                      )}

                      {postMedia.length > 0 && (
                        <div className="vc-post-media">
                          {postMedia.slice(0, 4).map((item) => (
                            <div className="vc-post-media-item" key={item.id}>
                              {item.media_type === "video" ? (
                                <video
                                  src={item.media_url}
                                  controls
                                  preload="metadata"
                                />
                              ) : (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={item.media_url} alt="" loading="lazy" />
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="vc-post-footer">
                        <span>
                          <CalendarDays size={14} />
                          {formatDate(post.created_at, locale)}
                        </span>
                        <Link href="/feed">
                          {t.seeAll} <ArrowRight size={14} />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="vc-dashboard-side-column">
          <section className="vc-panel vc-shortcuts-panel">
            <div className="vc-section-heading">
              <div>
                <span className="vc-section-kicker">VICE CITY</span>
                <h2>{t.shortcuts}</h2>
              </div>
            </div>
            <div className="vc-shortcut-list">
              {shortcuts.map(({ href, label, icon: Icon }) => (
                <Link href={href} className="vc-shortcut" key={href}>
                  <span className="vc-shortcut-icon">
                    <Icon size={17} />
                  </span>
                  <span>{label}</span>
                  <ArrowRight className="vc-shortcut-arrow" size={15} />
                </Link>
              ))}
            </div>
          </section>

          <section className="vc-premium-card">
            <div className="vc-premium-icon">
              <Sparkles size={20} />
            </div>
            <span className="vc-premium-label">VICE CITY</span>
            <h3>Premium</h3>
            <p>
              {locale === "fr"
                ? "Découvrez les avantages de votre espace Premium."
                : "Откройте преимущества Premium."}
            </p>
            <Link href="/premium">
              {t.premium} <ArrowRight size={15} />
            </Link>
          </section>

          <section className="vc-panel vc-account-panel">
            <div className="vc-section-heading">
              <div>
                <span className="vc-section-kicker">{t.account}</span>
                <h2>{t.settings}</h2>
              </div>
              <Settings size={18} />
            </div>
            <Link href="/settings" className="vc-settings-link">
              <Settings size={17} />
              <span>{t.settings}</span>
              <ArrowRight size={15} />
            </Link>
            <Link href="/notifications" className="vc-settings-link">
              <Bell size={17} />
              <span>
                {locale === "fr" ? "Notifications" : "Уведомления"}
              </span>
              <ArrowRight size={15} />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}