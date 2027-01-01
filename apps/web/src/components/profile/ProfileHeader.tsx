"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { BadgeCheck, CalendarDays, UserRound } from "lucide-react";

export type EquippedCosmetic = {
  slot: string;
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

  const coverAsset = getAsset(cover);
  const frameAsset = getAsset(frame);
  const badgeAsset = getAsset(badge);
  const effectAsset = getAsset(effect);
  const pedestalAsset = getAsset(pedestal);

  const coverMetadata = cover?.metadata;
  const coverBackground = getString(coverMetadata?.background);

  const themeMetadata = equippedTheme?.metadata;
  const nestedTheme =
    themeMetadata?.theme &&
    typeof themeMetadata.theme === "object" &&
    !Array.isArray(themeMetadata.theme)
      ? themeMetadata.theme as Record<string, unknown>
      : themeMetadata;

  const themeStyle = {
    "--vc-profile-theme-bg": getString(nestedTheme?.background),
    "--vc-profile-theme-panel": getString(nestedTheme?.panel),
    "--vc-profile-theme-text": getString(nestedTheme?.text),
    "--vc-profile-theme-primary": getString(nestedTheme?.primaryAccent),
    "--vc-profile-theme-secondary": getString(nestedTheme?.secondaryAccent),
  } as CSSProperties;

  const joined = new Date(createdAt).toLocaleDateString(
    locale === "ru" ? "ru-RU" : "fr-FR",
    { month: "long", year: "numeric" }
  );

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
          background: coverBackground ||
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
                title={locale === "ru" ? "\u041e\u0444\u0438\u0446\u0438\u0430\u043b\u044c\u043d\u043e \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043d\u043d\u044b\u0439 \u043f\u0440\u043e\u0444\u0438\u043b\u044c" : "Profil officiellement v\u00e9rifi\u00e9"}
                aria-label={locale === "ru" ? "\u041e\u0444\u0438\u0446\u0438\u0430\u043b\u044c\u043d\u043e \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043d\u043d\u044b\u0439 \u043f\u0440\u043e\u0444\u0438\u043b\u044c" : "Profil officiellement v\u00e9rifi\u00e9"}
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
              {locale === "ru" ? "\u0423\u0447\u0430\u0441\u0442\u043d\u0438\u043a \u0441" : "Membre depuis"} {joined}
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
        </div>
      </div>
    </section>
  );
}