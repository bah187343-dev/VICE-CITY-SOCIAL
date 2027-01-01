"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import FeedComposer from "./FeedComposer";
import { Button } from "@/components/vc-button";
import FeedPost, { FeedPostData, FeedProfile, DEFAULT_FEED_TEXT_STYLE } from "./FeedPost";

type FeedMode = "for-you" | "latest" | "trending" | "following";

type FollowRow = { following_id: string };
type PostRow = {
  id: string;
  author_id: string;
  content: string;
  text_style: FeedPostData["text_style"];
  visibility: string;
  comments_enabled: boolean;
  likes_enabled: boolean;
  is_pinned: boolean;
  created_at: string;
};
type MediaRow = {
  id: string;
  post_id: string;
  media_url: string;
  media_type: string;
  position: number;
};
type LikeRow = { post_id: string; user_id: string };
type CommentCountRow = { id: string; post_id: string };

export default function FeedList() {
  const { locale } = useLanguage();
  const isRu = locale === "ru";

  const [posts, setPosts] = useState<FeedPostData[]>([]);
  const [mode, setMode] = useState<FeedMode>("for-you");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);

  const supabase = useMemo(() => createClient(), []);

  const loadFeed = useCallback(async (reset = false) => {
    if (reset) {
      setLoading(true);
      setError("");
    } else {
      setLoadingMore(true);
    }

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        throw new Error(isRu ? "Войдите в аккаунт." : "Connecte-toi pour accéder au fil.");
      }

      const currentUserId = authData.user.id;
      setUserId(currentUserId);

      const { data: followsData, error: followsError } = await supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", currentUserId);

      if (followsError) throw followsError;

      const followed = ((followsData ?? []) as FollowRow[]).map((item) => item.following_id);
      setFollowingIds(followed);

      const currentPage = reset ? 0 : page;
      const start = currentPage * 20;

      const { data: postRows, error: postsError } = await supabase
        .from("posts")
        .select("id, author_id, content, text_style, visibility, comments_enabled, likes_enabled, is_pinned, created_at")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .range(start, start + 19);

      if (postsError) throw postsError;

      const rows = (postRows ?? []) as PostRow[];

      setHasMore(rows.length === 20);

      if (!rows.length) {
        if (reset) setPosts([]);
        setPage(currentPage + 1);
        return;
      }

      const postIds = rows.map((item) => item.id);
      const authorIds = [...new Set(rows.map((item) => item.author_id))];

      const [profilesResult, mediaResult, likesResult, commentsResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, username, display_name, avatar_url, is_verified, role")
          .in("id", authorIds),
        supabase
          .from("post_media")
          .select("id, post_id, media_url, media_type, position")
          .in("post_id", postIds)
          .order("position", { ascending: true }),
        supabase
          .from("post_likes")
          .select("post_id, user_id")
          .in("post_id", postIds),
        supabase
          .from("comments")
          .select("id, post_id")
          .in("post_id", postIds)
          .is("deleted_at", null),
      ]);

      if (profilesResult.error) throw profilesResult.error;
      if (mediaResult.error) throw mediaResult.error;
      if (likesResult.error) throw likesResult.error;
      if (commentsResult.error) throw commentsResult.error;

      const profiles = (profilesResult.data ?? []) as FeedProfile[];
      const media = (mediaResult.data ?? []) as MediaRow[];
      const likes = (likesResult.data ?? []) as LikeRow[];
      const comments = (commentsResult.data ?? []) as CommentCountRow[];

      const mapped: FeedPostData[] = rows.map((row) => ({
        ...row,
        text_style: row.text_style ?? DEFAULT_FEED_TEXT_STYLE,
        author: profiles.find((profile) => profile.id === row.author_id) ?? {
          id: row.author_id,
          username: "member",
          display_name: isRu ? "Участник VICE CITY" : "Membre VICE CITY",
          avatar_url: null,
          is_verified: false,
          role: "user",
        },
        media: media
          .filter((item) => item.post_id === row.id)
          .map((item) => ({
            id: item.id,
            media_url: item.media_url,
            media_type: item.media_type,
            position: item.position,
          })),
        likes_count: likes.filter((like) => like.post_id === row.id).length,
        comments_count: comments.filter((comment) => comment.post_id === row.id).length,
        liked_by_me: likes.some((like) => like.post_id === row.id && like.user_id === currentUserId),
      }));

      setPosts((previous) => reset ? mapped : [...previous, ...mapped]);
      setPage(currentPage + 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isRu
            ? "Не удалось загрузить ленту."
            : "Impossible de charger le fil."
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [supabase, page, isRu]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadFeed(true);
    // Initial feed load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function toggleLike(post: FeedPostData) {
    if (!userId || !post.likes_enabled) return;

    setPosts((previous) =>
      previous.map((item) =>
        item.id === post.id
          ? {
              ...item,
              liked_by_me: !item.liked_by_me,
              likes_count: Math.max(0, item.likes_count + (item.liked_by_me ? -1 : 1)),
            }
          : item
      )
    );

    const result = post.liked_by_me
      ? await supabase.from("post_likes").delete().eq("post_id", post.id).eq("user_id", userId)
      : await supabase.from("post_likes").insert({ post_id: post.id, user_id: userId });

    if (result.error) {
      setError(result.error.message);
      await loadFeed(true);
    }
  }

  const visiblePosts = useMemo(() => {
    let result = [...posts];

    if (mode === "following") {
      result = result.filter((post) => followingIds.includes(post.author_id));
    }

    if (mode === "latest" || mode === "following") {
      result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } else if (mode === "trending") {
      result.sort((a, b) =>
        (b.likes_count + b.comments_count * 2) - (a.likes_count + a.comments_count * 2)
      );
    } else {
      // Classement fixe de la plateforme : aucun réglage utilisateur.
      const referenceTime = result.reduce(
        (latest, post) => Math.max(latest, new Date(post.created_at).getTime()),
        0
      );

      const score = (post: FeedPostData) => {
        const ageHours = Math.max(
          0,
          (referenceTime - new Date(post.created_at).getTime()) / 3600000
        );
        const freshness = 100 / (1 + ageHours / 12);
        const engagement = Math.min(100, post.likes_count * 3 + post.comments_count * 5);
        return freshness * 0.7 + engagement * 0.3;
      };

      result.sort((a, b) => {
        if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
        return score(b) - score(a);
      });
    }

    return result;
  }, [posts, mode, followingIds]);

  const modes: { id: FeedMode; label: string; icon: string }[] = [
    { id: "for-you", label: isRu ? "Для вас" : "Pour toi", icon: "✦" },
    { id: "latest", label: isRu ? "Сначала новые" : "Plus récents", icon: "◷" },
    { id: "trending", label: isRu ? "Популярное" : "Tendances", icon: "↗" },
    { id: "following", label: isRu ? "Подписки" : "Abonnements", icon: "◎" },
  ];

  return (
    <div className="vc-feed-columns">
      <section className="vc-feed-main">
        <FeedComposer locale={locale} onCreated={() => void loadFeed(true)} />

        <div className="vc-feed-toolbar">
          <div className="vc-feed-tabs" role="tablist">
            {modes.map((item) => (
              <Button variant="ghost" size="md"
                key={item.id}
                type="button"
                role="tab"
                aria-selected={mode === item.id}
                className={mode === item.id ? "vc-feed-tab active" : "vc-feed-tab"}
                onClick={() => setMode(item.id)}
              >
                <span>{item.icon}</span>
                {item.label}
              </Button>
            ))}
          </div>
        </div>

        {error && <div className="vc-feed-error">{error}</div>}

        {loading ? (
          <div className="vc-feed-loading">
            <div className="vc-loading-orb" />
            <span>{isRu ? "Загрузка публикаций..." : "Chargement des publications..."}</span>
          </div>
        ) : visiblePosts.length > 0 ? (
          <div className="vc-feed-post-list">
            {visiblePosts.map((post) => (
              <FeedPost
                key={post.id}
                post={post}
                locale={locale}
                onLike={toggleLike}
                onDeleted={() => void loadFeed(true)}
              />
            ))}
          </div>
        ) : (
          <div className="vc-feed-empty">
            <div className="vc-feed-empty-icon">✦</div>
            <h3>
              {mode === "following"
                ? isRu ? "Пока нет публикаций от подписок" : "Aucune publication de tes abonnements"
                : isRu ? "Здесь пока тихо" : "Le fil est encore calme"}
            </h3>
            <p>
              {isRu
                ? "Будьте первым, кто поделится публикацией с сообществом."
                : "Sois le premier à partager quelque chose avec la communauté."}
            </p>
          </div>
        )}

        {!loading && hasMore && posts.length > 0 && (
          <Button variant="secondary" size="md"
            type="button"
            className="vc-load-more"
            disabled={loadingMore}
            onClick={() => void loadFeed(false)}
          >
            {loadingMore
              ? isRu ? "Загрузка..." : "Chargement..."
              : isRu ? "Показать ещё" : "Charger plus"}
          </Button>
        )}
      </section>

      <aside className="vc-feed-sidebar">
        <div className="vc-feed-side-card vc-feed-side-highlight">
          <span className="vc-side-kicker">VICE CITY</span>
          <h3>{isRu ? "Твой город. Твои истории." : "Ta ville. Tes histoires."}</h3>
          <p>
            {isRu
              ? "Делитесь идеями, открытиями и моментами с сообществом."
              : "Partage tes idées, découvertes et moments avec la communauté."}
          </p>
        </div>

        <div className="vc-feed-side-card">
          <div className="vc-side-card-title">
            <strong>{isRu ? "Активность ленты" : "Activité du fil"}</strong>
            <span>●</span>
          </div>
          <div className="vc-side-stat">
            <span>{isRu ? "Загружено публикаций" : "Publications chargées"}</span>
            <strong>{posts.length}</strong>
          </div>
          <div className="vc-side-stat">
            <span>{isRu ? "Подписок" : "Abonnements"}</span>
            <strong>{followingIds.length}</strong>
          </div>
        </div>

        <div className="vc-feed-side-note">
          <span>◆</span>
          {isRu
            ? "VICE CITY — пространство для настоящих людей и настоящих публикаций."
            : "VICE CITY — un espace pour de vraies personnes et de vraies publications."}
        </div>
      </aside>
    </div>
  );
}
