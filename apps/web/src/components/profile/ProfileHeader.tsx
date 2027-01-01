"use client";

import Image from "next/image";
import { BadgeCheck, CalendarDays, UserRound } from "lucide-react";

type ProfileHeaderProps = {
  displayName: string;
  username: string;
  biography: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  isVerified: boolean;
  createdAt: string | null;
  locale: "fr" | "ru";
};

export default function ProfileHeader({
  displayName,
  username,
  biography,
  avatarUrl,
  coverUrl,
  isVerified,
  createdAt,
  locale,
}: ProfileHeaderProps) {
  const fr = locale === "fr";

  const joined = createdAt
    ? new Intl.DateTimeFormat(fr ? "fr-FR" : "ru-RU", {
        month: "long",
        year: "numeric",
      }).format(new Date(createdAt))
    : null;

  return (
    <section className="vc-public-profile-card">
      <div className="vc-public-cover">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt=""
            fill
            unoptimized
            sizes="(max-width: 900px) 100vw, 1100px"
            className="vc-public-cover-image"
          />
        ) : (
          <div className="vc-public-cover-empty" />
        )}
      </div>

      <div className="vc-public-profile-content">
        <div className="vc-public-avatar">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={displayName}
              fill
              unoptimized
              sizes="112px"
              className="vc-public-avatar-image"
            />
          ) : (
            <UserRound size={42} />
          )}
        </div>

        <div className="vc-public-identity">
          <div className="vc-public-name-row">
            <h1>{displayName}</h1>
            {isVerified && (
              <BadgeCheck
                className="vc-public-verified"
                size={23}
                aria-label={fr ? "Compte vérifié" : "Подтверждённый аккаунт"}
              />
            )}
          </div>

          <p className="vc-public-username">@{username}</p>

          {biography && (
            <p className="vc-public-biography">{biography}</p>
          )}

          {joined && (
            <div className="vc-public-joined">
              <CalendarDays size={16} />
              <span>
                {fr ? "Membre depuis " : "На платформе с "}
                {joined}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
