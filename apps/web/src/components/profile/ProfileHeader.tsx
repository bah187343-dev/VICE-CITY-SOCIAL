
"use client";

import Image from "next/image";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CSSProperties } from "react";

import {
  BadgeCheck,
  CalendarDays,
  FileText,
  MessageCircle,
  UserCheck,
  UserPlus,
  UserRound,
  Users,
} from "lucide-react";

export type ProfileLocale = "fr" | "ru" | "en" | "es";

export type EquippedCosmetic = {
  slot: string;
  item_type: string;
  slug: string;
  name: string;
  asset_url: string | null;
  preview_url: string | null;
  metadata?: Record<string, unknown> | null;
};

export type ProfileStats = {
  followers: number;
  following: number;
  publications: number;
};

type ProfileHeaderProps = {
  displayName: string;
  username: string;
  biography: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  isVerified: boolean;
  createdAt: string | null;
  locale: ProfileLocale;

  cosmetics?: EquippedCosmetic[];

  stats?: ProfileStats;
  isOwner?: boolean;
  isFollowing?: boolean;
  followLoading?: boolean;
  canFollow?: boolean;
  onFollow?: () => void;
  onMessage?: () => void;
};

const translations: Record<
  ProfileLocale,
  {
    memberSince: string;
    publications: string;
    followers: string;
    following: string;
    follow: string;
    followingButton: string;
    loading: string;
    message: string;
    verified: string;
    badge: string;
    avatar: string;
  }
> = {
  fr: {
    memberSince: "Membre depuis",
    publications: "Publications",
    followers: "Abonnés",
    following: "Abonnements",
    follow: "Suivre",
    followingButton: "Abonné",
    loading: "Chargement...",
    message: "Message",
    verified: "Profil officiellement vérifié",
    badge: "Badge CITY STORE",
    avatar: "Avatar de profil",
  },

  ru: {
    memberSince: "Участник с",
    publications: "Публикации",
    followers: "Подписчики",
    following: "Подписки",
    follow: "Подписаться",
    followingButton: "Вы подписаны",
    loading: "Загрузка...",
    message: "Написать",
    verified: "Официально подтверждённый профиль",
    badge: "Значок CITY STORE",
    avatar: "Аватар профиля",
  },

  en: {
    memberSince: "Member since",
    publications: "Posts",
    followers: "Followers",
    following: "Following",
    follow: "Follow",
    followingButton: "Following",
    loading: "Loading...",
    message: "Message",
    verified: "Officially verified profile",
    badge: "CITY STORE badge",
    avatar: "Profile avatar",
  },

  es: {
    memberSince: "Miembro desde",
    publications: "Publicaciones",
    followers: "Seguidores",
    following: "Siguiendo",
    follow: "Seguir",
    followingButton: "Siguiendo",
    loading: "Cargando...",
    message: "Mensaje",
    verified: "Perfil verificado oficialmente",
    badge: "Insignia CITY STORE",
    avatar: "Avatar del perfil",
  },
};

const dateLocales: Record<ProfileLocale, string> = {
  fr: "fr-FR",
  ru: "ru-RU",
  en: "en-GB",
  es: "es-ES",
};

function getAsset(item?: EquippedCosmetic): string | null {
  return item?.asset_url || item?.preview_url || null;
}

function getString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim()
    ? value.trim()
    : undefined;
}

function getThemeMetadata(
  metadata?: Record<string, unknown> | null
): Record<string, unknown> | undefined {
  if (!metadata) return undefined;

  const nested = metadata.theme;

  if (
    nested &&
    typeof nested === "object" &&
    !Array.isArray(nested)
  ) {
    return nested as Record<string, unknown>;
  }

  return metadata;
}

function CosmeticImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="240px"
      className={className}
      unoptimized
    />
  );
}

function formatNumber(
  value: number,
  locale: ProfileLocale
): string {
  return new Intl.NumberFormat(dateLocales[locale]).format(
    Number.isFinite(value) ? value : 0
  );
}

function formatJoinedDate(
  createdAt: string | null,
  locale: ProfileLocale
): string {
  if (!createdAt) return "—";

  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(dateLocales[locale], {
    month: "long",
    year: "numeric",
  }).format(date);
}

export function ProfileHeader({
  displayName,
  username,
  biography,
  avatarUrl,
  coverUrl,
  isVerified,
  createdAt,
  locale,
  cosmetics = [],
  stats,
  isOwner = true,
  isFollowing = false,
  followLoading = false,
  canFollow = false,
  onFollow,
  onMessage,
}: ProfileHeaderProps) {
  const t = translations[locale];

  const [badgeNameVisible, setBadgeNameVisible] = useState(false);
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!badgeNameVisible) return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        badgeRef.current &&
        !badgeRef.current.contains(event.target as Node)
      ) {
        setBadgeNameVisible(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setBadgeNameVisible(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [badgeNameVisible]);

  const cover = cosmetics.find((item) => item.slot === "cover");
  const frame = cosmetics.find((item) => item.slot === "avatar_frame");
  const badge = cosmetics.find((item) => item.slot === "badge");
  const effect = cosmetics.find((item) => item.slot === "effect");
  const pedestal = cosmetics.find((item) => item.slot === "pedestal");
  const equippedTheme = cosmetics.find((item) => item.slot === "theme");

  const coverAsset = getAsset(cover);
  const frameAsset = getAsset(frame);
  const badgeAsset = getAsset(badge);
  const effectAsset = getAsset(effect);
  const pedestalAsset = getAsset(pedestal);

  const coverBackground = getString(cover?.metadata?.background);
  const themeMetadata = getThemeMetadata(equippedTheme?.metadata);

  const themeStyle = useMemo(
    () =>
      ({
        "--vc-profile-theme-bg": getString(themeMetadata?.background),
        "--vc-profile-theme-panel": getString(themeMetadata?.panel),
        "--vc-profile-theme-text": getString(themeMetadata?.text),
        "--vc-profile-theme-primary": getString(
          themeMetadata?.primaryAccent
        ),
        "--vc-profile-theme-secondary": getString(
          themeMetadata?.secondaryAccent
        ),
      }) as CSSProperties,
    [themeMetadata]
  );

  const joined = formatJoinedDate(createdAt, locale);

  const statItems = stats
    ? [
        {
          label: t.publications,
          value: stats.publications,
          icon: FileText,
        },
        {
          label: t.followers,
          value: stats.followers,
          icon: Users,
        },
        {
          label: t.following,
          value: stats.following,
          icon: UserRound,
        },
      ]
    : [];

  const badgeName =
    badge?.name ||
    badge?.slug ||
    t.badge;

  return (
    <section
      className={`vc-profile-hero vc-profile-premium ${
        equippedTheme ? "has-equipped-theme" : ""
      }`}
      style={themeStyle}
      data-equipped-cosmetics={cosmetics.length}
    >
      <div
        className="vc-profile-cover vc-profile-cover-premium"
        style={{
          background:
            coverBackground ||
            "linear-gradient(125deg, #073d38 0%, #087e72 48%, #c6a15d 100%)",
          backgroundImage: coverAsset
            ? `url("${coverAsset}")`
            : coverUrl
              ? `url("${coverUrl}")`
              : undefined,
        }}
      >
        <div className="vc-profile-cover-shade" />
        <div className="vc-profile-cover-label">VICE CITY</div>
        <div className="vc-profile-cover-bottom-line" />
      </div>

      <div className="vc-profile-identity vc-profile-identity-premium">
        <div className="vc-profile-avatar-stage">
          {effectAsset && (
            <div
              className="vc-profile-effect-decoration"
              aria-hidden="true"
              title={effect?.name || undefined}
            >
              <CosmeticImage
                src={effectAsset}
                alt=""
                className="vc-profile-effect-decoration-image"
              />
            </div>
          )}

          {pedestalAsset && (
            <div
              className="vc-profile-pedestal"
              aria-hidden="true"
            >
              <CosmeticImage
                src={pedestalAsset}
                alt=""
                className="vc-profile-pedestal-image"
              />
            </div>
          )}

          <div className="vc-profile-avatar-wrap vc-profile-avatar-wrap-premium">
            <div
              className={`vc-profile-avatar-frame ${
                frameAsset ? "has-cosmetic-frame" : ""
              }`}
            >
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={`${t.avatar} — ${displayName}`}
                  fill
                  sizes="148px"
                  className="vc-profile-avatar-image"
                  unoptimized
                />
              ) : (
                <div className="vc-profile-avatar-fallback">
                  <UserRound size={54} />
                </div>
              )}

              {frameAsset && (
                <CosmeticImage
                  src={frameAsset}
                  alt=""
                  className="vc-profile-frame-image"
                />
              )}
            </div>
          </div>
        </div>

        <div className="vc-profile-identity-copy vc-profile-identity-copy-premium">
          <div className="vc-profile-name-line">
            <h1>{displayName}</h1>

            {isVerified && (
              <span
                className="vc-profile-verified"
                title={t.verified}
                aria-label={t.verified}
              >
                <BadgeCheck size={21} />
              </span>
            )}
          </div>

          <p className="vc-profile-username">@{username}</p>

          {biography && (
            <p className="vc-profile-biography">
              {biography}
            </p>
          )}

          <div className="vc-profile-joined">
            <CalendarDays size={15} />
            <span>
              {t.memberSince} {joined}
            </span>
          </div>

          {badgeAsset && (
            <div
              className="vc-profile-store-badge vc-profile-store-badge-premium"
              ref={badgeRef}
            >
              <button
                type="button"
                className="vc-profile-store-badge-icon"
                onClick={() =>
                  setBadgeNameVisible((visible) => !visible)
                }
                aria-label={badgeName}
                aria-expanded={badgeNameVisible}
                aria-haspopup="true"
                title={badgeName}
              >
                <CosmeticImage
                  src={badgeAsset}
                  alt=""
                  className="vc-profile-store-badge-image"
                />
              </button>

              {badgeNameVisible && (
                <span
                  className="vc-profile-badge-name"
                  role="status"
                >
                  {badgeName}
                </span>
              )}
            </div>
          )}

          <div className="vc-profile-actions">
            {canFollow && (
              <button
                type="button"
                className={`vc-profile-action-button ${
                  isFollowing ? "is-following" : "is-primary"
                }`}
                onClick={onFollow}
                disabled={followLoading}
                aria-pressed={isFollowing}
              >
                {isFollowing ? (
                  <UserCheck size={17} />
                ) : (
                  <UserPlus size={17} />
                )}

                {followLoading
                  ? t.loading
                  : isFollowing
                    ? t.followingButton
                    : t.follow}
              </button>
            )}

            {!isOwner && (
              <button
                type="button"
                className="vc-profile-action-button is-secondary"
                onClick={onMessage}
              >
                <MessageCircle size={17} />
                {t.message}
              </button>
            )}
          </div>
        </div>
      </div>

      {stats && (
        <div className="vc-profile-stats">
          {statItems.map((item) => {
            const Icon = item.icon;

            return (
              <div
                className="vc-profile-stat"
                key={item.label}
              >
                <span className="vc-profile-stat-icon">
                  <Icon size={17} />
                </span>

                <span className="vc-profile-stat-value">
                  {formatNumber(item.value, locale)}
                </span>

                <span className="vc-profile-stat-label">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
