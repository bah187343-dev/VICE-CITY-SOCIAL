"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
type Locale = "fr" | "ru";

const copy = {
  fr: {
    explore: "Découvrir", search: "Recherche", exploreSub: "Explore les nouveautés de VICE CITY.",
    searchSub: "Trouve des personnes, des publications, des communautés et des événements.",
    searchPlaceholder: "Un nom, un sujet, une communauté...",
    searchButton: "Rechercher", trending: "À découvrir", publications: "Publications publiques",
    people: "Profils à découvrir", communities: "Communautés", events: "Événements",
    seeAll: "Voir tout", open: "Découvrir", noPosts: "Aucune publication publique pour le moment.",
    noPeople: "Aucun profil à afficher.", noCommunities: "Aucune communauté publique pour le moment.",
    noEvents: "Aucun événement public pour le moment.", noResults: "Aucun résultat trouvé.",
    typeSomething: "Saisis quelque chose pour lancer ta recherche.",
    loading: "Chargement...", verified: "Vérifié", creator: "CRÉATEUR",
    members: "Membres", online: "En ligne", free: "Gratuit", paid: "Payant",
    readPost: "Voir la publication", profile: "Voir le profil", event: "Voir l’événement",
    community: "Voir la communauté", error: "Impossible de charger les données. Réessaie.",
    all: "Tout", peopleTab: "Profils", postsTab: "Publications",
    communitiesTab: "Communautés", eventsTab: "Événements", results: "Résultats",
    discoverPeople: "Rencontre de nouveaux profils", discoverCommunities: "Trouve ton espace",
    discoverEvents: "Ne manque rien", freshContent: "Du contenu récent partagé publiquement",
    searchHint: "Recherche dans les contenus publics accessibles sur VICE CITY.",
    by: "Par", unknown: "Membre VICE CITY"
  },
  ru: {
    explore: "Обзор", search: "Поиск", exploreSub: "Открывай новое в VICE CITY.",
    searchSub: "Ищи людей, публикации, сообщества и события.",
    searchPlaceholder: "Имя, тема, сообщество...",
    searchButton: "Найти", trending: "Открой для себя", publications: "Публичные публикации",
    people: "Интересные профили", communities: "Сообщества", events: "События",
    seeAll: "Смотреть всё", open: "Открыть", noPosts: "Пока нет публичных публикаций.",
    noPeople: "Профили не найдены.", noCommunities: "Публичных сообществ пока нет.",
    noEvents: "Публичных событий пока нет.", noResults: "Ничего не найдено.",
    typeSomething: "Введи запрос для поиска.",
    loading: "Загрузка...", verified: "Подтверждён", creator: "АВТОР",
    members: "Участники", online: "Онлайн", free: "Бесплатно", paid: "Платно",
    readPost: "Открыть публикацию", profile: "Открыть профиль", event: "Открыть событие",
    community: "Открыть сообщество", error: "Не удалось загрузить данные. Попробуй ещё раз.",
    all: "Всё", peopleTab: "Профили", postsTab: "Публикации",
    communitiesTab: "Сообщества", eventsTab: "События", results: "Результаты",
    discoverPeople: "Знакомься с новыми людьми", discoverCommunities: "Найди своё сообщество",
    discoverEvents: "Будь в курсе событий", freshContent: "Свежие публичные публикации",
    searchHint: "Поиск по общедоступному содержимому VICE CITY.",
    by: "Автор", unknown: "Участник VICE CITY"
  }
};

function getInitialLocale(): Locale {
  if (typeof window === "undefined") return "fr";
  return localStorage.getItem("vice-city-language") === "ru" ? "ru" : "fr";
}

function Avatar({ src, name }: { src?: string | null; name?: string | null }) {
  if (src) return <img className="vc-discovery-avatar" src={src} alt="" />;
  return <div className="vc-discovery-avatar vc-discovery-avatar-fallback">
    {(name || "V").trim().charAt(0).toUpperCase()}
  </div>;
}

function SectionTitle({ title, subtitle, href, more }: {
  title: string; subtitle: string; href?: string; more: string;
}) {
  return <div className="vc-discovery-section-head">
    <div><h2>{title}</h2><p>{subtitle}</p></div>
    {href && <Link href={href}>{more} <span>↗</span></Link>}
  </div>;
}

export default function DiscoveryHub({ mode }: { mode: "explore" | "search" }) {
  const [locale, setLocale] = useState<Locale>("fr");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [posts, setPosts] = useState<Row[]>([]);
  const [people, setPeople] = useState<Row[]>([]);
  const [communities, setCommunities] = useState<Row[]>([]);
  const [events, setEvents] = useState<Row[]>([]);
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  const t = copy[locale];

  useEffect(() => {
    const updateLocale = () => setLocale(getInitialLocale());
    updateLocale();
    window.addEventListener("storage", updateLocale);
    window.addEventListener("vice-city-language-change", updateLocale);
    return () => {
      window.removeEventListener("storage", updateLocale);
      window.removeEventListener("vice-city-language-change", updateLocale);
    };
  }, []);

  useEffect(() => {
    if (mode !== "explore") return;
    let cancelled = false;

    async function loadExplore() {
      setLoading(true);
      setError("");
      try {
        const supabase = createClient();

        const [postResult, peopleResult, communityResult, eventResult] = await Promise.all([
          supabase.from("posts")
            .select("id,author_id,content,text_style,created_at,visibility")
            .eq("visibility", "public")
            .is("deleted_at", null)
            .order("created_at", { ascending: false })
            .limit(12),
          supabase.from("profiles")
            .select("id,username,display_name,avatar_url,biography,is_verified,role,visibility")
            .eq("visibility", "public")
            .order("created_at", { ascending: false })
            .limit(8),
          supabase.from("communities")
            .select("id,name,slug,description,avatar_url,cover_url,visibility,membership_type,membership_price,is_verified")
            .eq("is_active", true)
            .eq("visibility", "public")
            .order("created_at", { ascending: false })
            .limit(6),
          supabase.from("events")
            .select("id,title,description,cover_url,starts_at,city,location_name,is_paid,ticket_price,currency")
            .eq("status", "published")
            .eq("visibility", "public")
            .order("starts_at", { ascending: true })
            .limit(6)
        ]);

        if (postResult.error) throw postResult.error;
        if (peopleResult.error) throw peopleResult.error;
        if (communityResult.error) throw communityResult.error;
        if (eventResult.error) throw eventResult.error;

        const postRows = (postResult.data || []) as Row[];
        const authorIds = [...new Set(postRows.map((post) => post.author_id).filter(Boolean))];
        let authorRows: Row[] = [];
        let mediaRows: Row[] = [];

        if (authorIds.length) {
          const [authors, media] = await Promise.all([
            supabase.from("profiles")
              .select("id,username,display_name,avatar_url,is_verified,role")
              .in("id", authorIds),
            supabase.from("post_media")
              .select("id,post_id,media_url,media_type,position")
              .in("post_id", postRows.map((post) => post.id))
              .order("position", { ascending: true })
          ]);
          authorRows = (authors.data || []) as Row[];
          mediaRows = (media.data || []) as Row[];
        }

        const enrichedPosts = postRows.map((post) => ({
          ...post,
          author: authorRows.find((person) => person.id === post.author_id),
          media: mediaRows.filter((media) => media.post_id === post.id)
        }));

        if (!cancelled) {
          setPosts(enrichedPosts);
          setPeople((peopleResult.data || []) as Row[]);
          setCommunities((communityResult.data || []) as Row[]);
          setEvents((eventResult.data || []) as Row[]);
        }
      } catch {
        if (!cancelled) setError(t.error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    const timer = window.setTimeout(() => void loadExplore(), 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [mode, t.error]);

  async function runSearch(event?: React.FormEvent) {
    event?.preventDefault();
    const term = query.trim();
    if (!term) {
      setSearched(false);
      return;
    }

    setLoading(true);
    setError("");
    setSearched(true);

    try {
      const supabase = createClient();
      const safeTerm = term.replace(/[,%()]/g, " ").trim();
      const pattern = `%${safeTerm}%`;

      const [peopleResult, postResult, communityResult, eventResult] = await Promise.all([
        supabase.from("profiles")
          .select("id,username,display_name,avatar_url,biography,is_verified,role,visibility")
          .eq("visibility", "public")
          .or(`username.ilike.${pattern},display_name.ilike.${pattern}`)
          .limit(12),
        supabase.from("posts")
          .select("id,author_id,content,created_at")
          .eq("visibility", "public")
          .is("deleted_at", null)
          .ilike("content", pattern)
          .order("created_at", { ascending: false })
          .limit(12),
        supabase.from("communities")
          .select("id,name,slug,description,avatar_url,cover_url,membership_type,membership_price,is_verified")
          .eq("is_active", true)
          .eq("visibility", "public")
          .or(`name.ilike.${pattern},description.ilike.${pattern}`)
          .limit(12),
        supabase.from("events")
          .select("id,title,description,cover_url,starts_at,city,location_name,is_paid,ticket_price,currency")
          .eq("status", "published")
          .eq("visibility", "public")
          .or(`title.ilike.${pattern},city.ilike.${pattern}`)
          .order("starts_at", { ascending: true })
          .limit(12)
      ]);

      if (peopleResult.error) throw peopleResult.error;
      if (postResult.error) throw postResult.error;
      if (communityResult.error) throw communityResult.error;
      if (eventResult.error) throw eventResult.error;

      const postRows = (postResult.data || []) as Row[];
      const authorIds = [...new Set(postRows.map((post) => post.author_id).filter(Boolean))];
      let authorRows: Row[] = [];

      if (authorIds.length) {
        const authors = await supabase.from("profiles")
          .select("id,username,display_name,avatar_url,is_verified,role")
          .in("id", authorIds);
        authorRows = (authors.data || []) as Row[];
      }

      if (typeof window !== "undefined") {
        // Keep the search URL shareable.
        const url = new URL(window.location.href);
        url.searchParams.set("q", term);
        window.history.replaceState({}, "", url.toString());
      }

      setPeople((peopleResult.data || []) as Row[]);
      setPosts(postRows.map((post) => ({
        ...post,
        author: authorRows.find((person) => person.id === post.author_id),
        media: []
      })));
      setCommunities((communityResult.data || []) as Row[]);
      setEvents((eventResult.data || []) as Row[]);
    } catch {
      setError(t.error);
    } finally {
      setLoading(false);
    }
  }

  const totalResults = people.length + posts.length + communities.length + events.length;
  const tabs = [
    ["all", t.all], ["people", t.peopleTab], ["posts", t.postsTab],
    ["communities", t.communitiesTab], ["events", t.eventsTab]
  ];

  const showPeople = mode === "explore" || activeTab === "all" || activeTab === "people";
  const showPosts = mode === "explore" || activeTab === "all" || activeTab === "posts";
  const showCommunities = mode === "explore" || activeTab === "all" || activeTab === "communities";
  const showEvents = mode === "explore" || activeTab === "all" || activeTab === "events";

  return <main className="vc-discovery-page">
    <div className="vc-discovery-shell">
      <header className="vc-discovery-hero">
        <div className="vc-discovery-hero-copy">
          <div className="vc-discovery-eyebrow"><span /> VICE CITY / {mode === "explore" ? "DISCOVERY" : "SEARCH"}</div>
          <h1>{mode === "explore" ? t.explore : t.search}</h1>
          <p>{mode === "explore" ? t.exploreSub : t.searchSub}</p>
        </div>
        <div className="vc-discovery-hero-art" aria-hidden="true">
          <div className="vc-discovery-orbit vc-discovery-orbit-one" />
          <div className="vc-discovery-orbit vc-discovery-orbit-two" />
          <div className="vc-discovery-monogram">V</div>
          <span className="vc-discovery-spark spark-one">✦</span>
          <span className="vc-discovery-spark spark-two">✧</span>
        </div>
      </header>

      {mode === "search" && <section className="vc-discovery-search-panel">
        <form onSubmit={runSearch}>
          <span className="vc-discovery-search-icon">⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder={t.searchPlaceholder} aria-label={t.searchPlaceholder} />
          <button type="submit" disabled={!query.trim()}>{t.searchButton} <span>↗</span></button>
        </form>
        <p>{t.searchHint}</p>
      </section>}

      {mode === "explore" && <div className="vc-discovery-feature-strip">
        <div><span className="vc-discovery-feature-icon">✧</span><strong>{t.discoverPeople}</strong><small>{t.people}</small></div>
        <div><span className="vc-discovery-feature-icon">◇</span><strong>{t.discoverCommunities}</strong><small>{t.communities}</small></div>
        <div><span className="vc-discovery-feature-icon">⌖</span><strong>{t.discoverEvents}</strong><small>{t.events}</small></div>
      </div>}

      {mode === "search" && searched && <div className="vc-discovery-result-toolbar">
        <div><span>{t.results}</span><strong>{totalResults}</strong></div>
        <nav>
          {tabs.map(([id, label]) => <button key={id} type="button"
            className={activeTab === id ? "active" : ""}
            onClick={() => setActiveTab(id)}>{label}</button>)}
        </nav>
      </div>}

      {error && <div className="vc-discovery-error">{error}</div>}

      {loading ? <div className="vc-discovery-loading"><span className="vc-discovery-spinner" />{t.loading}</div> :
        mode === "search" && !searched ? <div className="vc-discovery-empty">
          <span className="vc-discovery-empty-icon">⌕</span><h3>{t.typeSomething}</h3>
        </div> : mode === "search" && totalResults === 0 ? <div className="vc-discovery-empty">
          <span className="vc-discovery-empty-icon">◇</span><h3>{t.noResults}</h3>
        </div> : <div className="vc-discovery-content">

          {showPeople && people.length > 0 && <section className="vc-discovery-section">
            <SectionTitle title={t.people} subtitle={t.discoverPeople} more={t.seeAll} />
            <div className="vc-discovery-people-grid">
              {people.map((person) => <Link className="vc-discovery-person" href={`/profile/${person.username}`} key={person.id}>
                <Avatar src={person.avatar_url} name={person.display_name || person.username} />
                <div className="vc-discovery-person-info">
                  <strong>{person.display_name || person.username}
                    {person.is_verified && <span className="vc-discovery-verified">✓</span>}
                  </strong>
                  <small>@{person.username}</small>
                  {person.biography && <p>{person.biography}</p>}
                  {person.role === "creator" && <em>{t.creator}</em>}
                </div>
                <span className="vc-discovery-arrow">↗</span>
              </Link>)}
            </div>
          </section>}

          {showPosts && <section className="vc-discovery-section">
            <SectionTitle title={t.publications} subtitle={t.freshContent} more={t.seeAll} />
            {posts.length ? <div className="vc-discovery-post-grid">
              {posts.map((post) => <article className="vc-discovery-post" key={post.id}>
                <div className="vc-discovery-post-author">
                  <Avatar src={post.author?.avatar_url} name={post.author?.display_name || post.author?.username} />
                  <div><strong>{post.author?.display_name || post.author?.username || t.unknown}
                    {post.author?.is_verified && <span className="vc-discovery-verified">✓</span>}
                  </strong><small>@{post.author?.username || "vice-city"}</small></div>
                </div>
                <p>{post.content}</p>
                {post.media?.[0] && <Link href={`/feed#${post.id}`} className="vc-discovery-post-media">
                  {post.media[0].media_type === "video"
                    ? <video src={post.media[0].media_url} muted playsInline />
                    : <img src={post.media[0].media_url} alt="" />}
                </Link>}
                <div className="vc-discovery-post-footer">
                  <span>{new Date(post.created_at).toLocaleDateString(locale === "ru" ? "ru-RU" : "fr-FR")}</span>
                  <Link href={`/feed#${post.id}`}>{t.readPost} ↗</Link>
                </div>
              </article>)}
            </div> : <div className="vc-discovery-inline-empty">{t.noPosts}</div>}
          </section>}

          {showCommunities && <section className="vc-discovery-section">
            <SectionTitle title={t.communities} subtitle={t.discoverCommunities} more={t.seeAll} />
            {communities.length ? <div className="vc-discovery-card-grid">
              {communities.map((community) => <Link href={`/communities/${community.id}`} className="vc-discovery-community" key={community.id}>
                <div className="vc-discovery-community-cover">
                  {community.cover_url && <img src={community.cover_url} alt="" />}
                  <div className="vc-discovery-community-avatar">
                    {community.avatar_url ? <img src={community.avatar_url} alt="" /> : (community.name || "C").charAt(0)}
                  </div>
                  {community.is_verified && <span className="vc-discovery-community-check">✓</span>}
                </div>
                <div className="vc-discovery-community-body">
                  <strong>{community.name}</strong>
                  <p>{community.description || t.discoverCommunities}</p>
                  <span>{community.membership_type === "paid" ? t.paid : t.free} <b>·</b> {t.open} ↗</span>
                </div>
              </Link>)}
            </div> : <div className="vc-discovery-inline-empty">{t.noCommunities}</div>}
          </section>}

          {showEvents && <section className="vc-discovery-section">
            <SectionTitle title={t.events} subtitle={t.discoverEvents} more={t.seeAll} />
            {events.length ? <div className="vc-discovery-card-grid">
              {events.map((event) => <Link href={`/events/${event.id}`} className="vc-discovery-event" key={event.id}>
                <div className="vc-discovery-event-image">
                  {event.cover_url ? <img src={event.cover_url} alt="" /> : <div className="vc-discovery-event-placeholder">✦</div>}
                  <span>{event.is_paid ? t.paid : t.free}</span>
                </div>
                <div className="vc-discovery-event-body">
                  <small>{event.starts_at ? new Date(event.starts_at).toLocaleDateString(locale === "ru" ? "ru-RU" : "fr-FR", { day: "numeric", month: "long" }) : ""}</small>
                  <strong>{event.title}</strong>
                  <p>{event.city || event.location_name || t.events}</p>
                  <span>{t.event} ↗</span>
                </div>
              </Link>)}
            </div> : <div className="vc-discovery-inline-empty">{t.noEvents}</div>}
          </section>}
        </div>}
    </div>
  </main>;
}