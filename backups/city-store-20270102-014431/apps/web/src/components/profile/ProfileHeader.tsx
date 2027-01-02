
"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import {
  BadgeCheck,
  CalendarDays,
  UserRound,
  Users,
  FileText,
  UserPlus,
  UserCheck,
  MessageCircle,
} from "lucide-react";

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
  createdAt: string;
  locale: "fr" | "ru";

  cosmetics?: EquippedCosmetic[];

  // Options facultatives pour les profils publics
  stats?: ProfileStats;
  isOwner?: boolean;
  isFollowing?: boolean;
  followLoading?: boolean;
  canFollow?: boolean;
  onFollow?: () => void;
  onMessage?: () => void;
};

function getAsset(item?: EquippedCosmetic): string | null {
  return item?.asset_url || item?.preview_url || null;
}

function getString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim()
    ? value.trim()
    : undefined;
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

function formatNumber(value: number, locale: "fr" | "ru") {
  return new Intl.NumberFormat(
    locale === "fr" ? "fr-FR" : "ru-RU"
  ).format(value);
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
  onFollow = () => {},
  onMessage = () => {},
}: ProfileHeaderProps) {
  const fr = locale === "fr";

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

  const themeMetadata = equippedTheme?.metadata;

  const nestedTheme =
    themeMetadata?.theme &&
    typeof themeMetadata.theme === "object" &&
    !Array.isArray(themeMetadata.theme)
      ? (themeMetadata.theme as Record<string, unknown>)
      : themeMetadata;

  const themeStyle = {
    "--vc-profile-theme-bg": getString(nestedTheme?.background),
    "--vc-profile-theme-panel": getString(nestedTheme?.panel),
    "--vc-profile-theme-text": getString(nestedTheme?.text),
    "--vc-profile-theme-primary": getString(nestedTheme?.primaryAccent),
    "--vc-profile-theme-secondary": getString(
      nestedTheme?.secondaryAccent
    ),
  } as CSSProperties;

  const joined = new Date(createdAt).toLocaleDateString(
    fr ? "fr-FR" : "ru-RU",
    {
      month: "long",
      year: "numeric",
    }
  );

  const statItems = stats
    ? [
        {
          label: fr ? "Publications" : "Публикации",
          value: stats.publications,
          icon: FileText,
        },
        {
          label: fr ? "Abonnés" : "Подписчики",
          value: stats.followers,
          icon: Users,
        },
        {
          label: fr ? "Abonnements" : "Подписки",
          value: stats.following,
          icon: UserRound,
        },
      ]
    : [];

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
            "linear-gradient(125deg,#073d38 0%,#087e72 48%,#c6a15d 100%)",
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
              aria-label={effect?.name || "Profile decoration"}
              title={effect?.name}
            >
              <CosmeticImage
                src={effectAsset}
                alt=""
                className="vc-profile-effect-decoration-image"
              />
            </div>
          )}

          {pedestalAsset && (
            <div className="vc-profile-pedestal" aria-hidden="true">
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
                  alt={displayName}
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
                title={
                  fr
                    ? "Profil officiellement vérifié"
                    : "Официально подтверждённый профиль"
                }
                aria-label={
                  fr
                    ? "Profil officiellement vérifié"
                    : "Официально подтверждённый профиль"
                }
              >
                <BadgeCheck size={21} />
              </span>
            )}
          </div>

          <p className="vc-profile-username">@{username}</p>

          {biography && (
            <p className="vc-profile-biography">{biography}</p>
          )}

          <div className="vc-profile-joined">
            <CalendarDays size={15} />
            <span>
              {fr ? "Membre depuis" : "Участник с"} {joined}
            </span>
          </div>

          {badgeAsset && (
            <div className="vc-profile-store-badge vc-profile-store-badge-premium">
              <span className="vc-profile-store-badge-icon">
                <CosmeticImage
                  src={badgeAsset}
                  alt=""
                  className="vc-profile-store-badge-image"
                />
              </span>

              <span className="vc-profile-badge-name">
                {badge?.name || badge?.slug || "Badge"}
              </span>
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
              >
                {isFollowing ? (
                  <UserCheck size={17} />
                ) : (
                  <UserPlus size={17} />
                )}

                {followLoading
                  ? fr
                    ? "Chargement..."
                    : "Загрузка..."
                  : isFollowing
                    ? fr
                      ? "Abonné"
                      : "Вы подписаны"
                    : fr
                      ? "Suivre"
                      : "Подписаться"}
              </button>
            )}

            {!isOwner && (
              <button
                type="button"
                className="vc-profile-action-button is-secondary"
                onClick={onMessage}
              >
                <MessageCircle size={17} />
                {fr ? "Message" : "Написать"}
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
              <div className="vc-profile-stat" key={item.label}>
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
