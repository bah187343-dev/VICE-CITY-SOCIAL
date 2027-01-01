"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import FeedComposer from "./FeedComposer";
import FeedPost, {
  FeedPostData,
  FeedProfile,
  DEFAULT_FEED_TEXT_STYLE,
} from "./FeedPost";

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

const PAGE_SIZE = 60;

export default function FeedList() {
  const { locale } = useLanguage();
  const isRu = locale === "ru";

  const [posts, setPosts] = useState<FeedPostData[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [followingIds, setFollowingIds] = useState<string[]>([]);
  const [authorAffinity, setAuthorAffinity] = useState<Record<string, number>>({});
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);

  const supabase = useMemo(() => createClient(), []);
  const impressionStarts = useRef<Map<string, number>>(new Map());
  const impressionUserId = useRef<string | null>(null);

  const loadFeed = useCallback(async (reset = false) => {
    if (reset) {
      setLoading(true);
      setError("");
    } else {
      setLoadingMore(true);
    }

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        throw new Error(
          isRu
            ? "Войдите в аккаунт."
            : "Connecte-toi pour accéder au fil."
        );
      }

      const currentUserId = authData.user.id;
      setUserId(currentUserId);
      impressionUserId.current = currentUserId;

      const { data: followsData, error: followsError } = await supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", currentUserId);

      if (followsError) throw followsError;

      const followed = ((followsData ?? []) as FollowRow[]).map(
        (item) => item.following_id
      );

      setFollowingIds(followed);

      // Apprentissage automatique à partir des interactions personnelles.
      const [
        likedHistoryResult,
        commentHistoryResult,
        impressionHistoryResult,
      ] = await Promise.all([
        supabase
          .from("post_likes")
          .select("post_id")
          .eq("user_id", currentUserId)
          .limit(500),

        supabase
          .from("comments")
          .select("post_id")
          .eq("author_id", currentUserId)
          .is("deleted_at", null)
          .limit(500),

        supabase
          .from("post_impressions")
          .select("post_id, dwell_ms")
          .eq("user_id", currentUserId)
          .gte("dwell_ms", 5000)
          .limit(500),
      ]);

      const likedRows = (likedHistoryResult.data ?? []) as {
        post_id: string;
      }[];

      const commentRows = (commentHistoryResult.data ?? []) as {
        post_id: string;
      }[];

      const impressionRows = (impressionHistoryResult.data ?? []) as {
        post_id: string;
        dwell_ms: number;
      }[];

      const interactions: { post_id: string; weight: number }[] = [
        ...likedRows.map((item) => ({
          post_id: item.post_id,
          weight: 5,
        })),
        ...commentRows.map((item) => ({
          post_id: item.post_id,
          weight: 7,
        })),
        ...impressionRows.map((item) => ({
          post_id: item.post_id,
          weight: Math.max(
            1,
            Math.min(6, Math.floor(item.dwell_ms / 10000))
          ),
        })),
      ];

      const historyPostIds = [
        ...new Set(interactions.map((item) => item.post_id)),
      ];

      const affinity: Record<string, number> = {};

      if (historyPostIds.length > 0) {
        const { data: historyPosts } = await supabase
          .from("posts")
          .select("id, author_id")
          .in("id", historyPostIds)
          .is("deleted_at", null);

        const historyRows = (historyPosts ?? []) as {
          id: string;
          author_id: string;
        }[];

        const authorByPost = new Map<string, string>(
          historyRows.map((post) => [post.id, post.author_id])
        );

        for (const interaction of interactions) {
          const authorId = authorByPost.get(interaction.post_id);
          if (!authorId) continue;

          affinity[authorId] =
            (affinity[authorId] ?? 0) + interaction.weight;
        }
      }

      setAuthorAffinity(affinity);

      const currentPage = reset ? 0 : page;
      const start = currentPage * PAGE_SIZE;

      const { data: postRows, error: postsError } = await supabase
        .from("posts")
        .select(
          "id, author_id, content, text_style, visibility, comments_enabled, likes_enabled, is_pinned, created_at"
        )
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .range(start, start + PAGE_SIZE - 1);

      if (postsError) throw postsError;

      const rows = (postRows ?? []) as PostRow[];

      setHasMore(rows.length === PAGE_SIZE);

      if (!rows.length) {
        if (reset) setPosts([]);
        setPage(currentPage + 1);
        return;
      }

      const postIds = rows.map((item) => item.id);
      const authorIds = [...new Set(rows.map((item) => item.author_id))];

      const [
        profilesResult,
        mediaResult,
        likesResult,
        commentsResult,
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select(
            "id, username, display_name, avatar_url, is_verified, role"
          )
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

        author: profiles.find(
          (profile) => profile.id === row.author_id
        ) ?? {
          id: row.author_id,
          username: "member",
          display_name: isRu
            ? "Участник VICE CITY"
            : "Membre VICE CITY",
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

        likes_count: likes.filter(
          (like) => like.post_id === row.id
        ).length,

        comments_count: comments.filter(
          (comment) => comment.post_id === row.id
        ).length,

        liked_by_me: likes.some(
          (like) =>
            like.post_id === row.id &&
            like.user_id === currentUserId
        ),
      }));

      setPosts((previous) =>
        reset ? mapped : [...previous, ...mapped]
      );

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

  useEffect(() => {
    if (!userId || loading) return;

    const elements = document.querySelectorAll<HTMLElement>(
      ".vc-feed-post-list [data-feed-post-id]"
    );

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const element = entry.target as HTMLElement;
          const postId = element.dataset.feedPostId;

          if (!postId) continue;

          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            if (!impressionStarts.current.has(postId)) {
              impressionStarts.current.set(postId, Date.now());
            }
            continue;
          }

          const startedAt = impressionStarts.current.get(postId);
          if (startedAt === undefined) continue;

          impressionStarts.current.delete(postId);

          const duration = Math.min(600000, Date.now() - startedAt);

          if (duration < 1000) continue;

          void supabase.rpc("record_post_impression", {
            target_post_id: postId,
            target_dwell_ms: duration,
          });
        }
      },
      {
        threshold: [0, 0.6, 1],
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
    };
  }, [posts, userId, loading, supabase]);

  // Enregistrer également les consultations encore actives au départ du fil.
  useEffect(() => {
    const activeImpressions = impressionStarts.current;

    return () => {
      const currentUserId = impressionUserId.current;
      if (!currentUserId) return;

      const now = Date.now();

      for (const [postId, startedAt] of activeImpressions.entries()) {
        const duration = Math.min(600000, now - startedAt);

        if (duration >= 1000) {
          void supabase.rpc("record_post_impression", {
            target_post_id: postId,
            target_dwell_ms: duration,
          });
        }
      }

      activeImpressions.clear();
    };
  }, [supabase]);

  async function toggleLike(post: FeedPostData) {
    if (!userId || !post.likes_enabled) return;

    setPosts((previous) =>
      previous.map((item) =>
        item.id === post.id
          ? {
              ...item,
              liked_by_me: !item.liked_by_me,
              likes_count: Math.max(
                0,
                item.likes_count + (item.liked_by_me ? -1 : 1)
              ),
            }
          : item
      )
    );

    const result = post.liked_by_me
      ? await supabase
          .from("post_likes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", userId)
      : await supabase
          .from("post_likes")
          .insert({ post_id: post.id, user_id: userId });

    if (result.error) {
      setError(result.error.message);
      await loadFeed(true);
    }
  }

  // Classement automatique : aucune pondération modifiable par l'utilisateur.
  const visiblePosts = useMemo(() => {
    const referenceTime = posts.reduce(
      (latest, post) =>
        Math.max(latest, new Date(post.created_at).getTime()),
      0
    );
    const followedSet = new Set(followingIds);

    const scorePost = (post: FeedPostData) => {
      const createdAt = new Date(post.created_at).getTime();
      const ageHours = Math.max(0, (referenceTime - createdAt) / 3_600_000);

      // La fraîcheur compte, mais les bonnes publications anciennes
      // peuvent toujours rester visibles.
      const freshness = 40 * Math.exp(-ageHours / 72);

      // Rendement décroissant pour limiter les effets de popularité artificielle.
      const engagement =
        12 *
        Math.log1p(
          Math.max(0, post.likes_count) +
            Math.max(0, post.comments_count) * 2
        );

      // Les abonnements constituent un signal de pertinence.
      const relationship = followedSet.has(post.author_id) ? 14 : 0;

      // Les épingles sont valorisées sans écraser tous les autres signaux.
      const pinned = post.is_pinned ? 8 : 0;

      // Affinité apprise grâce aux interactions passées.
      // Le plafond évite qu'un seul auteur domine le fil.
      const personalized = Math.min(
        24,
        authorAffinity[post.author_id] ?? 0
      );

      return (
        freshness +
        engagement +
        relationship +
        pinned +
        personalized
      );
    };

    const ranked = [...posts]
      .map((post) => ({
        post,
        score: scorePost(post),
        createdAt: new Date(post.created_at).getTime(),
      }))
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return b.createdAt - a.createdAt;
      });

    // Diversité : pénalise les répétitions d'un même auteur dans le fil.
    const result: FeedPostData[] = [];
    const remaining = [...ranked];
    const authorCounts = new Map<string, number>();
    let previousAuthor = "";

    while (remaining.length > 0) {
      let bestIndex = 0;
      let bestScore = Number.NEGATIVE_INFINITY;

      for (let index = 0; index < remaining.length; index += 1) {
        const candidate = remaining[index];
        const authorId = candidate.post.author_id;
        const count = authorCounts.get(authorId) ?? 0;

        let diversityPenalty = count * 13;

        if (authorId === previousAuthor) {
          diversityPenalty += 10;
        }

        const adjustedScore = candidate.score - diversityPenalty;

        if (adjustedScore > bestScore) {
          bestScore = adjustedScore;
          bestIndex = index;
        }
      }

      const [selected] = remaining.splice(bestIndex, 1);
      result.push(selected.post);

      const selectedAuthor = selected.post.author_id;
      authorCounts.set(
        selectedAuthor,
        (authorCounts.get(selectedAuthor) ?? 0) + 1
      );
      previousAuthor = selectedAuthor;
    }

    return result;
  }, [posts, followingIds, authorAffinity]);

  return (
    <div className="vc-feed-columns">
      <section className="vc-feed-main">
        <FeedComposer
          locale={locale}
          onCreated={() => void loadFeed(true)}
        />

        <div className="vc-feed-toolbar">
          <div className="vc-feed-tabs">
            <div className="vc-feed-tab active">
              <span>✦</span>
              {isRu ? "Умная лента" : "Fil intelligent"}
            </div>
            <span className="vc-feed-auto-label">
              {isRu ? "АВТОМАТИЧЕСКИ" : "AUTOMATIQUE"}
            </span>
          </div>
        </div>

        {error && <div className="vc-feed-error">{error}</div>}

        {loading ? (
          <div className="vc-feed-loading">
            <div className="vc-loading-orb" />
            <span>
              {isRu
                ? "Подбираем публикации для вас..."
                : "Sélection intelligente des publications..."}
            </span>
          </div>
        ) : visiblePosts.length > 0 ? (
          <div className="vc-feed-post-list">
            {visiblePosts.map((post) => (
              <div key={post.id} data-feed-post-id={post.id}>
                <FeedPost
                  post={post}
                  locale={locale}
                  onLike={toggleLike}
                  onDeleted={() => void loadFeed(true)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="vc-feed-empty">
            <div className="vc-feed-empty-icon">✦</div>
            <h3>
              {isRu ? "Лента пока пуста" : "Ton fil commence ici"}
            </h3>
            <p>
              {isRu
                ? "Будьте первым, кто поделится публикацией с сообществом."
                : "Sois le premier à partager quelque chose avec la communauté."}
            </p>
          </div>
        )}

        {!loading && hasMore && posts.length > 0 && (
          <button
            type="button"
            className="vc-load-more"
            disabled={loadingMore}
            onClick={() => void loadFeed(false)}
          >
            {loadingMore
              ? isRu
                ? "Загрузка..."
                : "Chargement..."
              : isRu
                ? "Показать ещё"
                : "Charger plus"}
          </button>
        )}
      </section>

      <aside className="vc-feed-sidebar">
        <div className="vc-feed-side-card vc-feed-side-highlight">
          <span className="vc-side-kicker">VICE CITY</span>
          <h3>
            {isRu
              ? "Твой город. Твои истории."
              : "Ta ville. Tes histoires."}
          </h3>
          <p>
            {isRu
              ? "Делитесь идеями, открытиями и моментами с сообществом."
              : "Partage tes idées, découvertes et moments avec la communauté."}
          </p>
        </div>

        <div className="vc-feed-side-card">
          <div className="vc-side-card-title">
            <strong>
              {isRu ? "Активность ленты" : "Activité du fil"}
            </strong>
            <span>●</span>
          </div>

          <div className="vc-side-stat">
            <span>
              {isRu ? "Загружено публикаций" : "Publications chargées"}
            </span>
            <strong>{posts.length}</strong>
          </div>

          <div className="vc-side-stat">
            <span>
              {isRu ? "Подписок" : "Abonnements"}
            </span>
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