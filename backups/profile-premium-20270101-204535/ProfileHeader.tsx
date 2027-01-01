"use client";

import Image from "next/image";
import { BadgeCheck, CalendarDays, UserRound } from "lucide-react";

export type EquippedCosmetic = {
  slot: "cover" | "avatar_frame" | "badge" | "theme" | "effect" | string;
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

function CosmeticImage({ src, alt, className }: { src: string; alt: string; className: string }) {
  return <Image src={src} alt={alt} fill sizes="64px" className={className} unoptimized />;
}

export function ProfileHeader({
  displayName, username, biography, avatarUrl, coverUrl, isVerified, createdAt, locale, cosmetics = [],
}: ProfileHeaderProps) {
  const cover = cosmetics.find((item) => item.slot === "cover");
  const frame = cosmetics.find((item) => item.slot === "avatar_frame");
  const badge = cosmetics.find((item) => item.slot === "badge");
  const effect = cosmetics.find((item) => item.slot === "effect");
  const coverMetadata = cover?.metadata as Record<string, unknown> | null | undefined;
  const coverStyle = typeof coverMetadata?.background === "string"
    ? coverMetadata.background
    : undefined;
  const joined = new Date(createdAt).toLocaleDateString(locale === "ru" ? "ru-RU" : "fr-FR", { month: "long", year: "numeric" });

  return (
    <section className="vc-profile-hero">
      <div
        className="vc-profile-cover"
        style={{
          backgroundImage: cover?.asset_url ? `url("${cover.asset_url}")` : coverUrl ? `url("${coverUrl}")` : undefined,
          background: !cover?.asset_url && !coverUrl ? coverStyle || "linear-gradient(125deg,#0b4b46,#0e8177 48%,#c7a45b)" : undefined,
        }}
      >
        <div className="vc-profile-cover-shade" />
        {effect?.asset_url && <div className="vc-profile-effect"><CosmeticImage src={effect.asset_url} alt="" className="vc-profile-effect-image" /></div>}
        <div className="vc-profile-cover-label">VICE CITY</div>
      </div>

      <div className="vc-profile-identity">
        <div className="vc-profile-avatar-wrap">
          <div className={`vc-profile-avatar-frame ${frame?.asset_url ? "has-cosmetic-frame" : ""}`}>
            {avatarUrl ? <Image src={avatarUrl} alt={displayName} fill sizes="144px" className="vc-profile-avatar-image" /> : <UserRound size={54} />}
            {frame?.asset_url && <CosmeticImage src={frame.asset_url} alt="" className="vc-profile-frame-image" />}
          </div>
        </div>

        <div className="vc-profile-identity-copy">
          <div className="vc-profile-name-line">
            <h1>{displayName}</h1>
            {isVerified && <span className="vc-profile-verified" title={locale === "ru" ? "ÐŸÐ¾Ð´Ñ‚Ð²ÐµÑ€Ð¶Ð´Ñ‘Ð½Ð½Ñ‹Ð¹ Ð¿Ñ€Ð¾Ñ„Ð¸Ð»ÑŒ" : "Profil vÃ©rifiÃ©"}><BadgeCheck size={21} /></span>}
          </div>
          <p className="vc-profile-username">@{username}</p>
          {biography && <p className="vc-profile-biography">{biography}</p>}
          <div className="vc-profile-joined"><CalendarDays size={15} />{locale === "ru" ? "Ð£Ñ‡Ð°ÑÑ‚Ð½Ð¸Ðº Ñ" : "Membre depuis"} {joined}</div>
          {badge?.asset_url && (
            <div className="vc-profile-store-badge">
              <CosmeticImage src={badge.asset_url} alt={badge.name} className="vc-profile-store-badge-image" />
              <span>{badge.name}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

