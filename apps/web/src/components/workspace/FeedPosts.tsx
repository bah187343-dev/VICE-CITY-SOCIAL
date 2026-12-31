
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Locale } from "@vice-city/shared/i18n";

type FeedTab = "all" | "following" | "popular";

type PostRow = {
  id: string;
  author_id: string;
  content: string;
  visibility: string;
  comments_enabled: boolean;
  likes_enabled: boolean;
  created_at: string;
};

type ProfileRow = {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  is_verified: boolean;
};

type MediaRow = {
  id: string;
  post_id: string;
  media_url: string;
  media_type: "image" | "video";
  position: number;
};

type CommentRow = {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
};

type FeedComment = CommentRow & {
  author: ProfileRow | null;
};

type FeedPost = PostRow & {
  author: ProfileRow | null;
  media: MediaRow[];
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
};

type LikeRow = {
  post_id: string;
  user_id: string;
};

type PostCommentCountRow = {
  post_id: string;
};

type FollowRow = {
  following_id: string;
};

type Props = {
  tab: FeedTab;
  locale: Locale;
};

const translations = {
  ru: {
    loading: "Загрузка публикаций...",
    empty: "Пока нет публикаций",
    emptyFollowing: "В твоих подписках пока нет публикаций.",
    emptyText: "Будь первым, кто поделится моментом с CITY.",
    create: "Создать публикацию",
    like: "Нравится",
    unlike: "Убрать отметку",
    comments: "комментариев",
    comment: "комментарий",
    verified: "Подтверждённый аккаунт",
    error: "Не удалось загрузить публикации.",
    retry: "Повторить",
    login: "Войди в аккаунт, чтобы поставить отметку «Нравится».",
    justNow: "Только что",
    showComments: "Показать комментарии",
    hideComments: "Скрыть комментарии",
    writeComment: "Написать комментарий...",
    send: "Отправить",
    sending: "Отправка...",
    noComments: "Комментариев пока нет.",
    commentError: "Не удалось загрузить комментарии.",
    sendError: "Не удалось отправить комментарий.",
    commentLogin: "Войди в аккаунт, чтобы комментировать.",
    member: "Участник CITY",
  },
  fr: {
    loading: "Chargement des publications...",
    empty: "Aucune publication pour le moment",
    emptyFollowing: "Aucune publication de tes abonnements pour le moment.",
    emptyText: "Sois le premier à partager un moment sur CITY.",
    create: "Créer une publication",
    like: "J’aime",
    unlike: "Retirer le J’aime",
    comments: "commentaires",
    comment: "commentaire",
    verified: "Compte vérifié",
    error: "Impossible de charger les publications.",
    retry: "Réessayer",
    login: "Connecte-toi pour aimer une publication.",
    justNow: "À l’instant",
    showComments: "Voir les commentaires",
    hideComments: "Masquer les commentaires",
    writeComment: "Écrire un commentaire...",
    send: "Envoyer",
    sending: "Envoi...",
    noComments: "Aucun commentaire pour le moment.",
    commentError: "Impossible de charger les commentaires.",
    sendError: "Impossible d’envoyer le commentaire.",
    commentLogin: "Connecte-toi pour commenter.",
    member: "Membre CITY",
  },
  en: {
    loading: "Loading posts...",
    empty: "No posts yet",
    emptyFollowing: "No posts from people you follow yet.",
    emptyText: "Be the first to share a moment on CITY.",
    create: "Create a post",
    like: "Like",
    unlike: "Unlike",
    comments: "comments",
    comment: "comment",
    verified: "Verified account",
    error: "Could not load posts.",
    retry: "Try again",
    login: "Sign in to like a post.",
    justNow: "Just now",
    showComments: "Show comments",
    hideComments: "Hide comments",
    writeComment: "Write a comment...",
    send: "Send",
    sending: "Sending...",
    noComments: "No comments yet.",
    commentError: "Could not load comments.",
    sendError: "Could not send the comment.",
    commentLogin: "Sign in to comment.",
    member: "CITY member",
  },
  es: {
    loading: "Cargando publicaciones...",
    empty: "Todavía no hay publicaciones",
    emptyFollowing: "Todavía no hay publicaciones de las personas que sigues.",
    emptyText: "Sé el primero en compartir un momento en CITY.",
    create: "Crear publicación",
    like: "Me gusta",
    unlike: "Ya no me gusta",
    comments: "comentarios",
    comment: "comentario",
    verified: "Cuenta verificada",
    error: "No se pudieron cargar las publicaciones.",
    retry: "Reintentar",
    login: "Inicia sesión para indicar que te gusta una publicación.",
    justNow: "Ahora mismo",
    showComments: "Ver comentarios",
    hideComments: "Ocultar comentarios",
    writeComment: "Escribe un comentario...",
    send: "Enviar",
    sending: "Enviando...",
    noComments: "Todavía no hay comentarios.",
    commentError: "No se pudieron cargar los comentarios.",
    sendError: "No se pudo enviar el comentario.",
    commentLogin: "Inicia sesión para comentar.",
    member: "Miembro de CITY",
  },
} satisfies Record<Locale, Record<string, string>>;

const dateLocales: Record<Locale, string> = {
  ru: "ru-RU",
  fr: "fr-FR",
  en: "en-US",
  es: "es-ES",
};

export function FeedPosts({ tab, locale }: Props) {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [busyLike, setBusyLike] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const [openComments, setOpenComments] = useState<string[]>([]);
  const [commentsByPost, setCommentsByPost] = useState<
    Record<string, FeedComment[]>
  >({});
  const [loadingComments, setLoadingComments] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>(
    {}
  );
  const [sendingComment, setSendingComment] = useState<string | null>(null);
  const [commentErrors, setCommentErrors] = useState<Record<string, string>>(
    {}
  );

  const t = translations[locale] ?? translations.fr;

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError(false);
    setNotice("");

    try {
      const supabase = createClient();

      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const currentUserId = authData.user?.id ?? null;
      setUserId(currentUserId);

      let followedIds: string[] = [];

      if (tab === "following" && currentUserId) {
        const { data: follows, error: followsError } = await supabase
          .from("follows")
          .select("following_id")
          .eq("follower_id", currentUserId);

        if (followsError) throw followsError;

        const followRows: FollowRow[] = (follows ?? []) as FollowRow[];
        followedIds = followRows.map((item: FollowRow) => item.following_id);
      }

      let query = supabase
        .from("posts")
        .select(
          "id, author_id, content, visibility, comments_enabled, likes_enabled, created_at"
        )
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(30);

      if (tab === "following") {
        const authorIds = currentUserId
          ? [...new Set([...followedIds, currentUserId])]
          : [];

        if (authorIds.length > 0) {
          query = query.in("author_id", authorIds);
        } else {
          query = query.eq("author_id", "__no_followed_users__");
        }
      }

      const { data: postData, error: postsError } = await query;

      if (postsError) throw postsError;

      const rows = (postData ?? []) as PostRow[];

      if (rows.length === 0) {
        setPosts([]);
        setCommentsByPost({});
        setOpenComments([]);
        return;
      }

      const postIds = rows.map((post) => post.id);
      const authorIds = [...new Set(rows.map((post) => post.author_id))];

      const [
        profilesResult,
        mediaResult,
        likesResult,
        commentsResult,
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, username, display_name, avatar_url, is_verified")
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

      const profileRows = (profilesResult.data ?? []) as ProfileRow[];
      const mediaRows = (mediaResult.data ?? []) as MediaRow[];

      const likeRows: LikeRow[] = (likesResult.data ?? []) as LikeRow[];
      const commentRows: PostCommentCountRow[] = (
        commentsResult.data ?? []
      ) as PostCommentCountRow[];

      const result: FeedPost[] = rows.map((post) => ({
        ...post,
        author:
          profileRows.find((profile) => profile.id === post.author_id) ?? null,
        media: mediaRows.filter((item: MediaRow) => item.post_id === post.id),
        likesCount: likeRows.filter(
          (like: LikeRow) => like.post_id === post.id
        ).length,
        commentsCount: commentRows.filter(
          (comment: PostCommentCountRow) => comment.post_id === post.id
        ).length,
        likedByMe: currentUserId
          ? likeRows.some(
              (like: LikeRow) =>
                like.post_id === post.id && like.user_id === currentUserId
            )
          : false,
      }));

      if (tab === "popular") {
        result.sort((a, b) => b.likesCount - a.likesCount);
      }

      setPosts(result);
      setCommentsByPost({});
      setOpenComments([]);
    } catch (err) {
      console.error("CITY feed error:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  async function toggleLike(post: FeedPost) {
    if (busyLike || !post.likes_enabled) return;

    if (!userId) {
      setNotice(t.login);
      return;
    }

    if (post.author_id === userId) return;

    setBusyLike(post.id);
    setNotice("");

    try {
      const supabase = createClient();

      if (post.likedByMe) {
        const { error: deleteError } = await supabase
          .from("post_likes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", userId);

        if (deleteError) throw deleteError;
      } else {
        const { error: insertError } = await supabase
          .from("post_likes")
          .insert({ post_id: post.id, user_id: userId });

        if (insertError) throw insertError;
      }

      setPosts((current) =>
        current.map((item) =>
          item.id === post.id
            ? {
                ...item,
                likedByMe: !item.likedByMe,
                likesCount: Math.max(
                  0,
                  item.likesCount + (item.likedByMe ? -1 : 1)
                ),
              }
            : item
        )
      );
    } catch (err) {
      console.error("CITY like error:", err);
      setNotice(t.error);
    } finally {
      setBusyLike(null);
    }
  }

  async function toggleComments(post: FeedPost) {
    if (!post.comments_enabled) return;

    const isOpen = openComments.includes(post.id);

    if (isOpen) {
      setOpenComments((current) =>
        current.filter((id) => id !== post.id)
      );
      return;
    }

    setOpenComments((current) => [...current, post.id]);

    if (commentsByPost[post.id]) return;

    setLoadingComments(post.id);
    setCommentErrors((current) => ({
      ...current,
      [post.id]: "",
    }));

    try {
      const supabase = createClient();

      const { data, error: commentsError } = await supabase
        .from("comments")
        .select("id, post_id, author_id, content, created_at")
        .eq("post_id", post.id)
        .is("deleted_at", null)
        .order("created_at", { ascending: true });

      if (commentsError) throw commentsError;

      const commentRows = (data ?? []) as CommentRow[];
      const authorIds = [
        ...new Set(commentRows.map((item: CommentRow) => item.author_id)),
      ];

      let profiles: ProfileRow[] = [];

      if (authorIds.length > 0) {
        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("id, username, display_name, avatar_url, is_verified")
          .in("id", authorIds);

        if (profileError) throw profileError;

        profiles = (profileData ?? []) as ProfileRow[];
      }

      const result: FeedComment[] = commentRows.map(
        (comment: CommentRow) => ({
          ...comment,
          author:
            profiles.find((profile) => profile.id === comment.author_id) ??
            null,
        })
      );

      setCommentsByPost((current) => ({
        ...current,
        [post.id]: result,
      }));
    } catch (err) {
      console.error("CITY comments error:", err);
      setCommentErrors((current) => ({
        ...current,
        [post.id]: t.commentError,
      }));
    } finally {
      setLoadingComments(null);
    }
  }

  async function submitComment(post: FeedPost) {
    const content = (commentDrafts[post.id] ?? "").trim();

    if (!content || sendingComment) return;

    if (!userId) {
      setCommentErrors((current) => ({
        ...current,
        [post.id]: t.commentLogin,
      }));
      return;
    }

    if (!post.comments_enabled) return;

    setSendingComment(post.id);
    setCommentErrors((current) => ({
      ...current,
      [post.id]: "",
    }));

    try {
      const supabase = createClient();

      const { data, error: insertError } = await supabase
        .from("comments")
        .insert({
          post_id: post.id,
          author_id: userId,
          content,
        })
        .select("id, post_id, author_id, content, created_at")
        .single();

      if (insertError) throw insertError;

      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url, is_verified")
        .eq("id", userId)
        .maybeSingle();

      if (profileError) throw profileError;

      const newComment: FeedComment = {
        ...(data as CommentRow),
        author: (profileData as ProfileRow | null) ?? null,
      };

      setCommentsByPost((current) => ({
        ...current,
        [post.id]: [...(current[post.id] ?? []), newComment],
      }));

      setPosts((current) =>
        current.map((item) =>
          item.id === post.id
            ? { ...item, commentsCount: item.commentsCount + 1 }
            : item
        )
      );

      setCommentDrafts((current) => ({
        ...current,
        [post.id]: "",
      }));

      if (!openComments.includes(post.id)) {
        setOpenComments((current) => [...current, post.id]);
      }
    } catch (err) {
      console.error("CITY comment submission error:", err);
      setCommentErrors((current) => ({
        ...current,
        [post.id]: t.sendError,
      }));
    } finally {
      setSendingComment(null);
    }
  }

  function formatDate(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff >= 0 && diff < 60_000) return t.justNow;

    return new Intl.DateTimeFormat(dateLocales[locale], {
      day: "numeric",
      month: "short",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  if (loading) {
    return (
      <div className="vc-feed-state" aria-live="polite">
        <span className="vc-feed-spinner" />
        <p>{t.loading}</p>
        <FeedStyles />
      </div>
    );
  }

  if (error) {
    return (
      <div className="vc-feed-empty">
        <p>{t.error}</p>
        <button type="button" onClick={() => void loadPosts()}>
          {t.retry}
        </button>
        <FeedStyles />
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="vc-feed-empty">
        <div className="vc-feed-empty-icon">✦</div>
        <h2>{tab === "following" ? t.emptyFollowing : t.empty}</h2>
        <p>{t.emptyText}</p>
        <Link href="/create" className="vc-feed-create-link">
          ＋ {t.create}
        </Link>
        <FeedStyles />
      </div>
    );
  }

  return (
    <div className="vc-feed-post-list">
      {notice && (
        <div className="vc-feed-notice" role="status">
          {notice}
        </div>
      )}

      {posts.map((post) => {
        const commentsOpen = openComments.includes(post.id);
        const postComments = commentsByPost[post.id] ?? [];

        return (
          <article className="vc-feed-post" key={post.id}>
            <header className="vc-feed-post-header">
              {post.author?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="vc-feed-avatar"
                  src={post.author.avatar_url}
                  alt=""
                />
              ) : (
                <div className="vc-feed-avatar vc-feed-avatar-fallback">
                  {(post.author?.display_name || post.author?.username || "C")
                    .charAt(0)
                    .toUpperCase()}
                </div>
              )}

              <div className="vc-feed-author">
                <div className="vc-feed-author-name">
                  {post.author?.display_name ||
                    post.author?.username ||
                    t.member}

                  {post.author?.is_verified && (
                    <span
                      className="vc-feed-verified"
                      title={t.verified}
                      aria-label={t.verified}
                    >
                      ✓
                    </span>
                  )}
                </div>

                {post.author?.username && (
                  <div className="vc-feed-username">
                    @{post.author.username}
                  </div>
                )}

                <time dateTime={post.created_at}>
                  {formatDate(post.created_at)}
                </time>
              </div>

              <span className="vc-feed-post-menu" aria-hidden="true">
                •••
              </span>
            </header>

            {post.content && (
              <div className="vc-feed-post-content">{post.content}</div>
            )}

            {post.media.length > 0 && (
              <div className="vc-feed-media">
                {post.media.map((item) =>
                  item.media_type === "video" ? (
                    <video
                      key={item.id}
                      src={item.media_url}
                      controls
                      playsInline
                      preload="metadata"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={item.id}
                      src={item.media_url}
                      alt=""
                      loading="lazy"
                    />
                  )
                )}
              </div>
            )}

            <div className="vc-feed-post-stats">
              <span>
                {post.likesCount} {locale === "fr" ? "J’aime" : "♥"}
              </span>

              <span>
                {post.comments_enabled
                  ? `${post.commentsCount} ${
                      post.commentsCount === 1 ? t.comment : t.comments
                    }`
                  : ""}
              </span>
            </div>

            <div className="vc-feed-post-actions">
              <button
                type="button"
                className={post.likedByMe ? "is-liked" : ""}
                disabled={
                  !post.likes_enabled ||
                  post.author_id === userId ||
                  busyLike === post.id
                }
                onClick={() => void toggleLike(post)}
                aria-label={post.likedByMe ? t.unlike : t.like}
              >
                <span>{post.likedByMe ? "♥" : "♡"}</span>
                {post.likedByMe ? t.unlike : t.like}
              </button>

              {post.comments_enabled && (
                <button
                  type="button"
                  className={commentsOpen ? "is-active" : ""}
                  onClick={() => void toggleComments(post)}
                  aria-expanded={commentsOpen}
                >
                  <span>◯</span>
                  {commentsOpen ? t.hideComments : t.showComments}
                  <span className="vc-feed-comment-count">
                    ({post.commentsCount})
                  </span>
                </button>
              )}
            </div>

            {commentsOpen && post.comments_enabled && (
              <section className="vc-feed-comments">
                <div className="vc-feed-comments-heading">
                  {t.comments}
                </div>

                {loadingComments === post.id ? (
                  <div className="vc-feed-comments-loading">
                    <span className="vc-feed-spinner" />
                  </div>
                ) : commentErrors[post.id] &&
                  !commentsByPost[post.id] ? (
                  <div className="vc-feed-comment-error">
                    {commentErrors[post.id]}
                    <button
                      type="button"
                      onClick={() => {
                        setCommentsByPost((current) => {
                          const next = { ...current };
                          delete next[post.id];
                          return next;
                        });
                        setOpenComments((current) =>
                          current.filter((id) => id !== post.id)
                        );
                        window.setTimeout(() => {
                          void toggleComments(post);
                        }, 0);
                      }}
                    >
                      {t.retry}
                    </button>
                  </div>
                ) : (
                  <>
                    {postComments.length === 0 ? (
                      <p className="vc-feed-no-comments">
                        {t.noComments}
                      </p>
                    ) : (
                      <div className="vc-feed-comment-list">
                        {postComments.map((comment) => (
                          <div
                            className="vc-feed-comment"
                            key={comment.id}
                          >
                            {comment.author?.avatar_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                className="vc-feed-comment-avatar"
                                src={comment.author.avatar_url}
                                alt=""
                              />
                            ) : (
                              <div className="vc-feed-comment-avatar vc-feed-avatar-fallback">
                                {(
                                  comment.author?.display_name ||
                                  comment.author?.username ||
                                  "C"
                                )
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>
                            )}

                            <div className="vc-feed-comment-body">
                              <div className="vc-feed-comment-author">
                                {comment.author?.display_name ||
                                  comment.author?.username ||
                                  t.member}

                                {comment.author?.is_verified && (
                                  <span
                                    className="vc-feed-verified"
                                    title={t.verified}
                                  >
                                    ✓
                                  </span>
                                )}
                              </div>

                              <p>{comment.content}</p>

                              <time dateTime={comment.created_at}>
                                {formatDate(comment.created_at)}
                              </time>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {commentErrors[post.id] && (
                      <div className="vc-feed-comment-error">
                        {commentErrors[post.id]}
                      </div>
                    )}

                    <form
                      className="vc-feed-comment-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        void submitComment(post);
                      }}
                    >
                      <textarea
                        value={commentDrafts[post.id] ?? ""}
                        onChange={(event) =>
                          setCommentDrafts((current) => ({
                            ...current,
                            [post.id]: event.target.value,
                          }))
                        }
                        placeholder={t.writeComment}
                        rows={1}
                        maxLength={5000}
                        aria-label={t.writeComment}
                      />

                      <button
                        type="submit"
                        disabled={
                          !(commentDrafts[post.id] ?? "").trim() ||
                          sendingComment === post.id
                        }
                      >
                        {sendingComment === post.id ? t.sending : t.send}
                      </button>
                    </form>
                  </>
                )}
              </section>
            )}
          </article>
        );
      })}

      <FeedStyles />
    </div>
  );
}

function FeedStyles() {
  return (
    <style jsx global>{`
      .vc-feed-state {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 48px 20px;
        color: var(--city-muted, #8494aa);
      }

      .vc-feed-spinner {
        display: inline-block;
        width: 20px;
        height: 20px;
        flex: 0 0 20px;
        border: 2px solid var(--city-border, #26364b);
        border-top-color: var(--city-accent, #2478f2);
        border-radius: 50%;
        animation: vc-spin 0.8s linear infinite;
      }

      @keyframes vc-spin {
        to {
          transform: rotate(360deg);
        }
      }

      .vc-feed-post-list {
        display: flex;
        flex-direction: column;
        gap: 18px;
        width: 100%;
      }

      .vc-feed-post {
        overflow: hidden;
        border: 1px solid var(--city-border, rgba(120, 150, 190, 0.18));
        border-radius: 20px;
        background: var(--city-surface, #0d1b2d);
        color: var(--city-text, #f2f6fc);
      }

      .vc-feed-post-header {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 17px 18px 12px;
      }

      .vc-feed-avatar {
        width: 44px;
        height: 44px;
        flex: 0 0 44px;
        border-radius: 50%;
        object-fit: cover;
        background: var(--city-raised, #12243a);
      }

      .vc-feed-avatar-fallback {
        display: grid;
        place-items: center;
        color: var(--city-accent, #4a9aff);
        font-weight: 800;
        font-size: 18px;
      }

      .vc-feed-author {
        min-width: 0;
        flex: 1;
      }

      .vc-feed-author-name {
        display: flex;
        align-items: center;
        gap: 6px;
        font-weight: 750;
        font-size: 14px;
      }

      .vc-feed-verified {
        display: inline-grid;
        place-items: center;
        width: 16px;
        height: 16px;
        flex: 0 0 16px;
        border-radius: 50%;
        color: white;
        background: var(--city-accent, #2478f2);
        font-size: 11px;
      }

      .vc-feed-username,
      .vc-feed-author time {
        display: block;
        margin-top: 2px;
        color: var(--city-muted, #8494aa);
        font-size: 11px;
      }

      .vc-feed-post-menu {
        color: var(--city-muted, #8494aa);
        letter-spacing: 2px;
      }

      .vc-feed-post-content {
        padding: 5px 18px 16px;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        line-height: 1.65;
        font-size: 14px;
      }

      .vc-feed-media {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 3px;
        overflow: hidden;
        background: #050b14;
      }

      .vc-feed-media img,
      .vc-feed-media video {
        display: block;
        width: 100%;
        max-height: 560px;
        min-height: 180px;
        object-fit: cover;
        background: #050b14;
      }

      .vc-feed-post-stats {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        padding: 13px 18px;
        color: var(--city-muted, #8494aa);
        font-size: 12px;
        border-bottom: 1px solid var(--city-border, rgba(120, 150, 190, 0.18));
      }

      .vc-feed-post-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 22px;
        padding: 11px 18px;
      }

      .vc-feed-post-actions button {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 5px 0;
        border: 0;
        background: transparent;
        color: var(--city-muted, #a5b2c4);
        font: inherit;
        font-size: 13px;
        cursor: pointer;
      }

      .vc-feed-post-actions button:disabled {
        cursor: default;
        opacity: 0.55;
      }

      .vc-feed-post-actions button span:first-child {
        font-size: 19px;
      }

      .vc-feed-post-actions button.is-liked {
        color: #ed6480;
      }

      .vc-feed-post-actions button.is-active {
        color: var(--city-accent, #4a9aff);
      }

      .vc-feed-comment-count {
        font-size: 12px;
      }

      .vc-feed-comments {
        padding: 15px 18px 17px;
        border-top: 1px solid var(--city-border, rgba(120, 150, 190, 0.18));
        background: var(--city-raised, #12243a);
      }

      .vc-feed-comments-heading {
        margin-bottom: 14px;
        font-size: 13px;
        font-weight: 750;
        color: var(--city-text, #f2f6fc);
      }

      .vc-feed-comments-loading {
        display: flex;
        justify-content: center;
        padding: 18px;
      }

      .vc-feed-no-comments {
        margin: 0 0 14px;
        color: var(--city-muted, #8494aa);
        font-size: 13px;
      }

      .vc-feed-comment-list {
        display: flex;
        flex-direction: column;
        gap: 15px;
        margin-bottom: 16px;
      }

      .vc-feed-comment {
        display: flex;
        align-items: flex-start;
        gap: 10px;
      }

      .vc-feed-comment-avatar {
        width: 34px;
        height: 34px;
        flex: 0 0 34px;
        border-radius: 50%;
        object-fit: cover;
        background: var(--city-surface, #0d1b2d);
      }

      .vc-feed-comment-body {
        min-width: 0;
        flex: 1;
        padding: 9px 12px;
        border-radius: 12px;
        background: var(--city-surface, #0d1b2d);
      }

      .vc-feed-comment-author {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 4px;
        font-size: 12px;
        font-weight: 750;
      }

      .vc-feed-comment-body p {
        margin: 0;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        font-size: 13px;
        line-height: 1.5;
      }

      .vc-feed-comment-body time {
        display: block;
        margin-top: 6px;
        color: var(--city-muted, #8494aa);
        font-size: 10px;
      }

      .vc-feed-comment-form {
        display: flex;
        align-items: flex-end;
        gap: 9px;
        margin-top: 12px;
      }

      .vc-feed-comment-form textarea {
        min-width: 0;
        flex: 1;
        resize: vertical;
        min-height: 40px;
        max-height: 130px;
        padding: 10px 12px;
        border: 1px solid var(--city-border, rgba(120, 150, 190, 0.2));
        border-radius: 12px;
        outline: none;
        background: var(--city-surface, #0d1b2d);
        color: var(--city-text, #f2f6fc);
        font: inherit;
        font-size: 13px;
      }

      .vc-feed-comment-form textarea:focus {
        border-color: var(--city-accent, #2478f2);
      }

      .vc-feed-comment-form textarea::placeholder {
        color: var(--city-muted, #8494aa);
      }

      .vc-feed-comment-form button {
        min-height: 40px;
        padding: 0 15px;
        border: 0;
        border-radius: 11px;
        background: var(--city-accent, #2478f2);
        color: white;
        font: inherit;
        font-size: 12px;
        font-weight: 750;
        cursor: pointer;
      }

      .vc-feed-comment-form button:disabled {
        cursor: not-allowed;
        opacity: 0.5;
      }

      .vc-feed-comment-error {
        margin: 10px 0;
        color: #e87979;
        font-size: 12px;
      }

      .vc-feed-comment-error button {
        margin-left: 8px;
        border: 0;
        background: transparent;
        color: var(--city-accent, #4a9aff);
        cursor: pointer;
        font: inherit;
        text-decoration: underline;
      }

      .vc-feed-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 250px;
        padding: 35px 20px;
        text-align: center;
        border: 1px dashed var(--city-border, #26364b);
        border-radius: 20px;
        background: var(--city-surface, #0d1b2d);
        color: var(--city-text, #f2f6fc);
      }

      .vc-feed-empty-icon {
        display: grid;
        place-items: center;
        width: 54px;
        height: 54px;
        margin-bottom: 12px;
        border-radius: 18px;
        background: rgba(36, 120, 242, 0.12);
        color: var(--city-accent, #4a9aff);
        font-size: 26px;
      }

      .vc-feed-empty h2 {
        margin: 0 0 8px;
        font-size: 18px;
      }

      .vc-feed-empty p {
        margin: 0 0 18px;
        color: var(--city-muted, #8494aa);
        font-size: 13px;
      }

      .vc-feed-empty button,
      .vc-feed-create-link {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 10px 16px;
        border: 0;
        border-radius: 12px;
        background: var(--city-accent, #2478f2);
        color: white;
        text-decoration: none;
        font-weight: 700;
        font-size: 13px;
        cursor: pointer;
      }

      .vc-feed-notice {
        padding: 11px 14px;
        border: 1px solid rgba(215, 184, 117, 0.35);
        border-radius: 12px;
        color: var(--city-gold, #d7b875);
        font-size: 13px;
      }

      @media (max-width: 600px) {
        .vc-feed-post {
          border-radius: 16px;
        }

        .vc-feed-post-header {
          padding: 14px 14px 10px;
        }

        .vc-feed-post-content {
          padding-inline: 14px;
        }

        .vc-feed-post-stats,
        .vc-feed-post-actions {
          padding-inline: 14px;
        }

        .vc-feed-media {
          grid-template-columns: 1fr;
        }

        .vc-feed-comments {
          padding-inline: 14px;
        }

        .vc-feed-comment-form {
          align-items: stretch;
        }

        .vc-feed-comment-form button {
          padding-inline: 11px;
        }
      }
    `}</style>
  );
}
