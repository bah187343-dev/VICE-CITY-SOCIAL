"use client";
import type { Locale } from "@/components/LanguageProvider";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/vc-button";

export type FeedProfile = {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  is_verified: boolean;
  role: string;
};

export type FeedMedia = {
  id: string;
  media_url: string;
  media_type: string;
  position: number;
};

export type FeedTextStyle = {
  background: string;
  fontFamily: "inter" | "serif" | "rounded" | "mono" | "elegant";
  fontSize: "small" | "medium" | "large" | "xlarge";
};

export const DEFAULT_FEED_TEXT_STYLE: FeedTextStyle = {
  background: "#FFFFFF",
  fontFamily: "inter",
  fontSize: "medium",
};

const ALLOWED_BACKGROUNDS = [
  "#FFFFFF", "#F1F5F9", "#DCEBFF", "#BDE0FE",
  "#A8DADC", "#C7F9CC", "#FDE68A", "#FED7AA",
  "#FBCFE8", "#E9D5FF", "#DDD6FE", "#C4B5FD",
  "#1E293B", "#172554", "#312E81", "#581C87",
  "#881337",
];

function safeTextStyle(value: unknown): FeedTextStyle {
  if (!value || typeof value !== "object") {
    return DEFAULT_FEED_TEXT_STYLE;
  }

  const style = value as Partial<FeedTextStyle>;

  return {
    background: ALLOWED_BACKGROUNDS.includes(style.background ?? "")
      ? style.background!
      : DEFAULT_FEED_TEXT_STYLE.background,
    fontFamily: ["inter", "serif", "rounded", "mono", "elegant"].includes(
      style.fontFamily ?? ""
    )
      ? style.fontFamily!
      : DEFAULT_FEED_TEXT_STYLE.fontFamily,
    fontSize: ["small", "medium", "large", "xlarge"].includes(
      style.fontSize ?? ""
    )
      ? style.fontSize!
      : DEFAULT_FEED_TEXT_STYLE.fontSize,
  };
}

function contrastColor(hex: string) {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);

  return (r * 299 + g * 587 + b * 114) / 1000 > 145
    ? "#172033"
    : "#FFFFFF";
}

export type FeedPostData = {
  id: string;
  author_id: string;
  content: string;
  text_style?: FeedTextStyle | null;
  visibility: string;
  comments_enabled: boolean;
  likes_enabled: boolean;
  is_pinned: boolean;
  created_at: string;
  author: FeedProfile;
  media: FeedMedia[];
  likes_count: number;
  comments_count: number;
  liked_by_me: boolean;
};

type CommentRow = {
  id: string;
  author_id: string;
  content: string;
  created_at: string;
};

type Props = {
  post: FeedPostData;
  locale: Locale;
  onLike: (post: FeedPostData) => void;
  onDeleted: () => void;
};

type CommentItem = CommentRow & {
  profile?: FeedProfile;
};

function timeAgo(date: string, locale: Locale) {
  const seconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  );

  if (seconds < 60) {
    return locale === "ru" ? "только что" : "À l’instant";
  }

  if (seconds < 3600) {
    const n = Math.floor(seconds / 60);
    return locale === "ru" ? `${n} мин. назад` : `Il y a ${n} min`;
  }

  if (seconds < 86400) {
    const n = Math.floor(seconds / 3600);
    return locale === "ru" ? `${n} ч. назад` : `Il y a ${n} h`;
  }

  return new Date(date).toLocaleDateString(
    locale,
    {
      day: "numeric",
      month: "short",
    }
  );
}

export default function FeedPost({
  post,
  locale,
  onLike,
  onDeleted,
}: Props) {
  const isRu = locale === "ru";
  const supabase = useMemo(() => createClient(), []);

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentText, setCommentText] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareError, setShareError] = useState("");
  const [commentsCount, setCommentsCount] = useState(post.comments_count);

  const textStyle = safeTextStyle(post.text_style);
  const textColor = contrastColor(textStyle.background);

  const isAuthor = currentUserId !== null &&
    currentUserId === post.author_id;

  useEffect(() => {
    let active = true;

    async function loadCurrentUser() {
      const { data } = await supabase.auth.getUser();

      if (active) {
        setCurrentUserId(data.user?.id ?? null);
      }
    }

    void loadCurrentUser();

    return () => {
      active = false;
    };
  }, [supabase]);
async function loadComments() {
    setCommentError("");

    const [commentsResult, countResult] = await Promise.all([
      supabase
        .from("comments")
        .select("id, author_id, content, created_at")
        .eq("post_id", post.id)
        .is("deleted_at", null)
        .order("created_at", { ascending: true })
        .limit(30),

      supabase
        .from("comments")
        .select("id", { count: "exact", head: true })
        .eq("post_id", post.id)
        .is("deleted_at", null),
    ]);

    if (commentsResult.error) {
      setCommentError(
        isRu
          ? "Не удалось загрузить комментарии."
          : "Impossible de charger les commentaires."
      );
      return;
    }

    if (countResult.error) {
      setCommentError(countResult.error.message);
      return;
    }

    const commentRows = (commentsResult.data ?? []) as CommentRow[];
    const authorIds = [
      ...new Set(commentRows.map((item) => item.author_id)),
    ];

    let profiles: FeedProfile[] = [];

    if (authorIds.length > 0) {
      const result = await supabase
        .from("profiles")
        .select(
          "id, username, display_name, avatar_url, is_verified, role"
        )
        .in("id", authorIds);

      if (result.error) {
        setCommentError(result.error.message);
        return;
      }

      profiles = (result.data ?? []) as FeedProfile[];
    }

    setComments(
      commentRows.map((item) => ({
        ...item,
        profile: profiles.find(
          (profile) => profile.id === item.author_id
        ),
      }))
    );

    setCommentsCount(countResult.count ?? 0);
  }

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = commentText.trim();

    if (!text || commentLoading) return;

    setCommentLoading(true);
    setCommentError("");

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        throw new Error(
          isRu
            ? "Войдите в аккаунт."
            : "Connecte-toi pour commenter."
        );
      }

      const { error } = await supabase.from("comments").insert({
        post_id: post.id,
        author_id: authData.user.id,
        content: text,
      });

      if (error) throw error;

      setCommentText("");
      await loadComments();
    } catch (err) {
      setCommentError(
        err instanceof Error
          ? err.message
          : isRu
            ? "Произошла ошибка."
            : "Une erreur est survenue."
      );
    } finally {
      setCommentLoading(false);
    }
  }

  async function deletePost() {
    if (!isAuthor || deleteLoading) return;

    const confirmed = window.confirm(
      isRu
        ? "Удалить публикацию?"
        : "Supprimer cette publication ?"
    );

    if (!confirmed) return;

    setDeleteLoading(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        throw new Error(
          isRu
            ? "Необходимо войти в аккаунт."
            : "Tu dois être connecté."
        );
      }

      if (authData.user.id !== post.author_id) {
        throw new Error(
          isRu
            ? "Ты можешь удалить только свою публикацию."
            : "Tu peux uniquement supprimer tes propres publications."
        );
      }

      const { error } = await supabase
        .from("posts")
        .delete()
        .eq("id", post.id)
        .eq("author_id", authData.user.id);

      if (error) throw error;

      setMenuOpen(false);
      onDeleted();
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : isRu
            ? "Не удалось удалить публикацию."
            : "Impossible de supprimer la publication."
      );
    } finally {
      setDeleteLoading(false);
    }
  }

  async function copyPostLink() {
    const url = `${window.location.origin}/feed#${post.id}`;

    await navigator.clipboard.writeText(url);
    setMenuOpen(false);
    setShareError("");
  }

  async function sharePost() {
    setShareError("");

    const url = `${window.location.origin}/feed#${post.id}`;
    const title = post.author?.display_name || "VICE CITY";
    const shareData = {
      title: `VICE CITY — ${title}`,
      text: post.content.slice(0, 180),
      url,
    };

    try {
      if (typeof navigator.share === "function") {
        await navigator.share(shareData);
        return;
      }

      await copyPostLink();
    } catch (err) {
      // Annulation du partage natif : ne pas afficher une erreur.
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      try {
        await copyPostLink();
      } catch {
        setShareError(
          isRu
            ? "Не удалось поделиться публикацией."
            : "Impossible de partager la publication."
        );
      }
    }
  }

  const displayName =
    post.author?.display_name ||
    post.author?.username ||
    "VICE CITY";

  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <article className="vc-post" id={post.id}>
      <div className="vc-post-header">
        <Link
          href={`/profile/${post.author?.username ?? ""}`}
          className="vc-post-author"
        >
          {post.author?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="vc-post-avatar"
              src={post.author.avatar_url}
              alt=""
            />
          ) : (
            <div className="vc-post-avatar vc-post-avatar-fallback">
              {initials}
            </div>
          )}

          <div className="vc-post-author-info">
            <div className="vc-post-name">
              {displayName}

              {post.author?.is_verified && (
                <span className="vc-verified" title="Verified">
                  ✓
                </span>
              )}

              {post.author?.role === "creator" && (
                <span className="vc-creator-label">CREATOR</span>
              )}
            </div>

            <div className="vc-post-meta">
              @{post.author?.username ?? "member"} ·{" "}
              {timeAgo(post.created_at, locale)}

              {post.visibility === "followers" && (
                <span>
                  {" · "}
                  {isRu ? "Подписчики" : "Abonnés"}
                </span>
              )}
            </div>
          </div>
        </Link>

        <div className="vc-post-menu-wrap">
          <Button
            variant="ghost"
            size="sm"
            className="vc-icon-button"
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label={
              isRu ? "Меню публикации" : "Menu de publication"
            }
            aria-expanded={menuOpen}
          >
            ···
          </Button>

          {menuOpen && (
            <div className="vc-post-menu">
              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={() => void copyPostLink().catch(() => {
                  setShareError(
                    isRu
                      ? "Не удалось скопировать ссылку."
                      : "Impossible de copier le lien."
                  );
                })}
              >
                {isRu ? "Копировать ссылку" : "Copier le lien"}
              </Button>

              {isAuthor && (
                <Button
                  variant="danger"
                  size="sm"
                  type="button"
                  className="vc-danger-action"
                  onClick={() => void deletePost()}
                  disabled={deleteLoading}
                >
                  {deleteLoading
                    ? isRu
                      ? "Удаление..."
                      : "Suppression..."
                    : isRu
                      ? "Удалить"
                      : "Supprimer"}
                </Button>
              )}

              <Button
                variant="ghost"
                size="sm"
                type="button"
                onClick={() => setMenuOpen(false)}
              >
                {isRu ? "Закрыть" : "Fermer"}
              </Button>
            </div>
          )}
        </div>
      </div>

      {shareError && (
        <p className="vc-feed-error" role="alert">
          {shareError}
        </p>
      )}

      {post.is_pinned && (
        <div className="vc-pinned-label">
          ◆ {isRu ? "Закреплено" : "Publication épinglée"}
        </div>
      )}

      {post.content && (
        <div
          className={`vc-post-content vc-styled-post-text font-${textStyle.fontFamily} size-${textStyle.fontSize}`}
          style={{
            backgroundColor: textStyle.background,
            color: textColor,
          }}
        >
          {post.content}
        </div>
      )}

      {post.media.length > 0 && (
        <div
          className={`vc-post-media media-count-${Math.min(
            post.media.length,
            4
          )}`}
        >
          {post.media.map((media) => (
            <div className="vc-post-media-item" key={media.id}>
              {media.media_type.toLowerCase().includes("video") ? (
                <video
                  src={media.media_url}
                  controls
                  preload="metadata"
                  playsInline
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={media.media_url}
                  alt=""
                  loading="lazy"
                />
              )}
            </div>
          ))}
        </div>
      )}

      <div className="vc-post-stats">
        <span>
          ♥ {post.likes_count} {isRu ? "Нравится" : "J’aime"}
        </span>

        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => {
            const next = !showComments;
            setShowComments(next);

            if (next) void loadComments();
          }}
          disabled={!post.comments_enabled}
        >
          {commentsCount}{" "}
          {isRu ? "комментариев" : "commentaires"}
        </Button>
      </div>

      <div className="vc-post-actions">
        <Button
          variant="ghost"
          size="md"
          type="button"
          className={
            post.liked_by_me
              ? "vc-post-action is-liked"
              : "vc-post-action"
          }
          onClick={() => onLike(post)}
          disabled={!post.likes_enabled}
        >
          <span>{post.liked_by_me ? "♥" : "♡"}</span>
          {isRu ? "Нравится" : "J’aime"}
        </Button>

        <Button
          variant="ghost"
          size="md"
          type="button"
          className="vc-post-action"
          onClick={() => {
            const next = !showComments;
            setShowComments(next);

            if (next) void loadComments();
          }}
          disabled={!post.comments_enabled}
        >
          <span>▢</span>
          {isRu ? "Комментировать" : "Commenter"}
        </Button>

        <Button
          variant="ghost"
          size="md"
          type="button"
          className="vc-post-action"
          onClick={() => void sharePost()}
        >
          <span>↗</span>
          {isRu ? "Поделиться" : "Partager"}
        </Button>
      </div>

      {showComments && post.comments_enabled && (
        <section className="vc-comments">
          <form
            className="vc-comment-form"
            onSubmit={submitComment}
          >
            <input
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder={
                isRu
                  ? "Написать комментарий..."
                  : "Écrire un commentaire..."
              }
              maxLength={2000}
              disabled={commentLoading}
            />

            <Button
              variant="primary"
              size="sm"
              type="submit"
              disabled={!commentText.trim() || commentLoading}
            >
              {commentLoading
                ? isRu
                  ? "Отправка..."
                  : "Envoi..."
                : isRu
                  ? "Отправить"
                  : "Envoyer"}
            </Button>
          </form>

          {commentError && (
            <p className="vc-feed-error" role="alert">
              {commentError}
            </p>
          )}

          <div className="vc-comment-list">
            {comments.map((comment) => (
              <div className="vc-comment" key={comment.id}>
                <div className="vc-comment-avatar">
                  {comment.profile?.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={comment.profile.avatar_url}
                      alt=""
                    />
                  ) : (
                    (
                      comment.profile?.display_name || "?"
                    )
                      .slice(0, 1)
                      .toUpperCase()
                  )}
                </div>

                <div className="vc-comment-body">
                  <strong>
                    {comment.profile?.display_name ||
                      comment.profile?.username ||
                      (isRu ? "Участник" : "Membre")}
                  </strong>

                  <p>{comment.content}</p>

                  <small>
                    {timeAgo(comment.created_at, locale)}
                  </small>
                </div>
              </div>
            ))}

            {comments.length === 0 && (
              <p className="vc-comments-empty">
                {isRu
                  ? "Пока нет комментариев."
                  : "Aucun commentaire pour le moment."}
              </p>
            )}

            {commentsCount > comments.length && (
              <p className="vc-comments-empty">
                {isRu
                  ? `Показаны последние 30 из ${commentsCount} комментариев.`
                  : `Affichage des 30 premiers commentaires sur ${commentsCount}.`}
              </p>
            )}
          </div>
        </section>
      )}
    </article>
  );
}