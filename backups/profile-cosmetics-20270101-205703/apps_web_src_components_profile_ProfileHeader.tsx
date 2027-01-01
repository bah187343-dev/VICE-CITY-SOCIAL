"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { BadgeCheck, CalendarDays, UserRound } from "lucide-react";

export type EquippedCosmetic = {
  slot: "cover" | "avatar_frame" | "badge" | "theme" | "effect" | "pedestal" | string;
  item_type: string;
  slug: string;
  name: string;
  asset_url: string | null;
  preview_url: string | null;
  metadata?: Record<string, unknown> | null;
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
};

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
      sizes="220px"
      className={className}
      unoptimized
    />
  );
}

function getAsset(item?: EquippedCosmetic) {
  return item?.asset_url || item?.preview_url || null;
}

function getString(
  value: unknown,
  fallback?: string,
): string | undefined {
  return typeof value === "string" && value.trim()
    ? value
    : fallback;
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
}: ProfileHeaderProps) {
  const cover = cosmetics.find((item) => item.slot === "cover");
  const frame = cosmetics.find((item) => item.slot === "avatar_frame");
  const badge = cosmetics.find((item) => item.slot === "badge");
  const effect = cosmetics.find((item) => item.slot === "effect");
  const pedestal = cosmetics.find((item) => item.slot === "pedestal");
  const equippedTheme = cosmetics.find((item) => item.slot === "theme");

  const coverMetadata = cover?.metadata;
  const coverBackground = getString(coverMetadata?.background);

  const themeMetadata = equippedTheme?.metadata;
  const nestedTheme =
    themeMetadata?.theme &&
    typeof themeMetadata.theme === "object" &&
    !Array.isArray(themeMetadata.theme)
      ? themeMetadata.theme as Record<string, unknown>
      : themeMetadata;

  const themeStyle: CSSProperties = {
    "--vc-profile-theme-bg": getString(nestedTheme?.background),
    "--vc-profile-theme-panel": getString(nestedTheme?.panel),
    "--vc-profile-theme-text": getString(nestedTheme?.text),
    "--vc-profile-theme-primary": getString(nestedTheme?.primaryAccent),
    "--vc-profile-theme-secondary": getString(nestedTheme?.secondaryAccent),
  } as CSSProperties;

  const joined = new Date(createdAt).toLocaleDateString(
    locale === "ru" ? "ru-RU" : "fr-FR",
    { month: "long", year: "numeric" },
  );

  const coverAsset = getAsset(cover);
  const frameAsset = getAsset(frame);
  const badgeAsset = getAsset(badge);
  const effectAsset = getAsset(effect);
  const pedestalAsset = getAsset(pedestal);

  return (
    <section
      className={`vc-profile-hero vc-profile-premium ${equippedTheme ? "has-equipped-theme" : ""}`}
      style={themeStyle}
    >
      <div
        className="vc-profile-cover vc-profile-cover-premium"
        style={{
          background: coverBackground || "linear-gradient(125deg,#073d38 0%,#087e72 48%,#c6a15b 100%)",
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
            <div className="vc-profile-effect-orbit" aria-hidden="true">
              <CosmeticImage
                src={effectAsset}
                alt=""
                className="vc-profile-effect-orbit-image"
              />
            </div>
          )}

          <div className="vc-profile-pedestal" aria-hidden="true">
            {pedestalAsset ? (
              <CosmeticImage
                src={pedestalAsset}
                alt=""
                className="vc-profile-pedestal-image"
              />
            ) : (
              <>
                <span className="vc-profile-pedestal-top" />
                <span className="vc-profile-pedestal-body" />
                <span className="vc-profile-pedestal-foot" />
              </>
            )}
          </div>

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
                  locale === "ru"
                    ? "Официально подтверждённый профиль"
                    : "Profil officiellement vérifié"
                }
                aria-label={
                  locale === "ru"
                    ? "Официально подтверждённый профиль"
                    : "Profil officiellement vérifié"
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
              {locale === "ru" ? "Участник с" : "Membre depuis"} {joined}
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
              <span>{badge?.name}</span>
              <span className="vc-profile-store-badge-label">CITY STORE</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
