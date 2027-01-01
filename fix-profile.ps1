$ErrorActionPreference = "Stop"

$root = "C:\Users\bah18\OneDrive\Documents\VICE-CITY-REBUILD\VICE-CITY-REBUILD"

$files = @(
    "apps\web\src\app\(workspace)\profile\[username]\page.tsx",
    "apps\web\src\components\profile\ProfileHeader.tsx",
    "apps\web\src\app\(workspace)\profile\profile-public.css"
)

$backupDir = Join-Path $root ("backups\profile-cosmetics-" + (Get-Date -Format "yyyyMMdd-HHmmss"))
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null

foreach ($file in $files) {
    $source = Join-Path $root $file
    if (-not (Test-Path -LiteralPath $source)) {
        throw "Fichier introuvable : $source"
    }

    $destination = Join-Path $backupDir ($file -replace '[\\/:*?"<>|]', '_')
    Copy-Item -LiteralPath $source -Destination $destination -Force
}

$utf8 = New-Object System.Text.UTF8Encoding($false)

# --------------------------------------------------
# 1. PUBLIC PROFILE PAGE
# --------------------------------------------------

$page = @'
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, LockKeyhole, UserRound, RefreshCw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import {
  ProfileHeader,
  type EquippedCosmetic,
} from "@/components/profile/ProfileHeader";
import { ProfileTabs } from "@/components/profile/ProfileTabs";
import "./../profile-public.css";

type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  biography: string | null;
  avatar_url: string | null;
  cover_url: string | null;
  role: string | null;
  status: string | null;
  visibility: string | null;
  is_verified: boolean | null;
  created_at: string;
};

type RpcResult = {
  data: unknown;
  error: { message?: string; code?: string } | null;
};

const copy = {
  fr: {
    loading: "Chargement du profilâ€¦",
    unavailable: "Ce profil est indisponible",
    unavailableText: "Le profil nâ€™existe pas ou nâ€™est pas accessible.",
    back: "Retour",
    overview: "AperÃ§u",
    publications: "Publications",
    noPosts: "Aucune publication Ã  afficher pour le moment.",
    memberSince: "Membre depuis",
    retry: "RÃ©essayer",
    cosmeticsError: "Les personnalisations du profil n'ont pas pu Ãªtre chargÃ©es.",
  },
  ru: {
    loading: "Ð—Ð°Ð³Ñ€ÑƒÐ·ÐºÐ° Ð¿Ñ€Ð¾Ñ„Ð¸Ð»Ñâ€¦",
    unavailable: "ÐŸÑ€Ð¾Ñ„Ð¸Ð»ÑŒ Ð½ÐµÐ´Ð¾ÑÑ‚ÑƒÐ¿ÐµÐ½",
    unavailableText: "ÐŸÑ€Ð¾Ñ„Ð¸Ð»ÑŒ Ð½Ðµ ÑÑƒÑ‰ÐµÑÑ‚Ð²ÑƒÐµÑ‚ Ð¸Ð»Ð¸ Ð½ÐµÐ´Ð¾ÑÑ‚ÑƒÐ¿ÐµÐ½.",
    back: "ÐÐ°Ð·Ð°Ð´",
    overview: "ÐžÐ±Ð·Ð¾Ñ€",
    publications: "ÐŸÑƒÐ±Ð»Ð¸ÐºÐ°Ñ†Ð¸Ð¸",
    noPosts: "ÐŸÐ¾ÐºÐ° Ð½ÐµÑ‚ Ð¿ÑƒÐ±Ð»Ð¸ÐºÐ°Ñ†Ð¸Ð¹.",
    memberSince: "Ð£Ñ‡Ð°ÑÑ‚Ð½Ð¸Ðº Ñ",
    retry: "ÐŸÐ¾Ð²Ñ‚Ð¾Ñ€Ð¸Ñ‚ÑŒ",
    cosmeticsError: "ÐÐµ ÑƒÐ´Ð°Ð»Ð¾ÑÑŒ Ð·Ð°Ð³Ñ€ÑƒÐ·Ð¸Ñ‚ÑŒ Ð¾Ñ„Ð¾Ñ€Ð¼Ð»ÐµÐ½Ð¸Ðµ Ð¿Ñ€Ð¾Ñ„Ð¸Ð»Ñ.",
  },
} as const;

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const { locale } = useLanguage();
  const language = locale === "ru" ? "ru" : "fr";
  const t = copy[language];

  const [profile, setProfile] = useState<Profile | null>(null);
  const [cosmetics, setCosmetics] = useState<EquippedCosmetic[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "publications">("overview");
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [cosmeticsError, setCosmeticsError] = useState(false);

  const loadProfile = useCallback(async () => {
    const supabase = createClient();

    setLoading(true);
    setUnavailable(false);
    setCosmeticsError(false);

    try {
      const [authResult, profileResult] = await Promise.all([
        supabase.auth.getUser(),
        supabase
          .from("profiles")
          .select(
            "id, username, display_name, biography, avatar_url, cover_url, role, status, visibility, is_verified, created_at"
          )
          .eq("username", decodeURIComponent(params.username))
          .maybeSingle(),
      ]);

      const result = profileResult.data;

      if (profileResult.error || !result) {
        console.error("[VICE CITY] Profile loading error:", profileResult.error);
        setProfile(null);
        setCosmetics([]);
        setUnavailable(true);
        setLoading(false);
        return;
      }

      const owner = authResult.data.user?.id === result.id;

      if (result.visibility === "private" && !owner) {
        setProfile(null);
        setCosmetics([]);
        setUnavailable(true);
        setLoading(false);
        return;
      }

      setIsOwner(owner);
      setProfile(result as Profile);

      // La fonction RPC est SECURITY DEFINER :
      // elle permet de lire les Ã©quipements publics sans exposer
      // directement les tables privÃ©es inventory/equipped.
      const rpcClient = supabase as unknown as {
        rpc: (
          functionName: string,
          args: { target_profile_id: string }
        ) => PromiseLike<RpcResult>;
      };

      const rpcResult = await rpcClient.rpc(
        "get_profile_equipped_cosmetics",
        { target_profile_id: result.id }
      );

      if (rpcResult.error) {
        console.error(
          "[VICE CITY] Equipped cosmetics RPC error:",
          rpcResult.error
        );

        setCosmetics([]);
        setCosmeticsError(true);
      } else {
        const rows = Array.isArray(rpcResult.data)
          ? rpcResult.data
          : [];

        console.info(
          `[VICE CITY] ${rows.length} cosmetic(s) loaded for @${result.username}`,
          rows
        );

        setCosmetics(rows as EquippedCosmetic[]);
      }
    } catch (error) {
      console.error("[VICE CITY] Unexpected profile error:", error);
      setProfile(null);
      setCosmetics([]);
      setUnavailable(true);
    } finally {
      setLoading(false);
    }
  }, [params.username]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  if (loading) {
    return (
      <main className="vc-public-state">
        <span className="vc-public-loader" />
        <p>{t.loading}</p>
      </main>
    );
  }

  if (unavailable || !profile) {
    return (
      <main className="vc-public-state">
        <div className="vc-public-state-icon">
          <LockKeyhole size={28} />
        </div>
        <h1>{t.unavailable}</h1>
        <p>{t.unavailableText}</p>
        <button
          className="vc-public-button"
          onClick={() => router.back()}
        >
          <ArrowLeft size={17} />
          {t.back}
        </button>
      </main>
    );
  }

  return (
    <main className="vc-public-page">
      <div className="vc-public-topline">
        <button
          className="vc-public-back"
          onClick={() => router.back()}
        >
          <ArrowLeft size={17} />
          {t.back}
        </button>

        {isOwner && (
          <button
            className="vc-public-button"
            onClick={() => router.push("/settings/profile")}
          >
            {language === "ru" ? "Ð˜Ð·Ð¼ÐµÐ½Ð¸Ñ‚ÑŒ Ð¿Ñ€Ð¾Ñ„Ð¸Ð»ÑŒ" : "Modifier le profil"}
          </button>
        )}
      </div>

      <ProfileHeader
        displayName={profile.display_name || profile.username}
        username={profile.username}
        biography={profile.biography}
        avatarUrl={profile.avatar_url}
        coverUrl={profile.cover_url}
        isVerified={profile.is_verified === true}
        createdAt={profile.created_at}
        locale={language}
        cosmetics={cosmetics}
      />

      {cosmeticsError && (
        <div className="vc-profile-cosmetics-error" role="status">
          <span>{t.cosmeticsError}</span>
          <button onClick={() => void loadProfile()}>
            <RefreshCw size={14} />
            {t.retry}
          </button>
        </div>
      )}

      <ProfileTabs
        activeTab={activeTab}
        onChange={setActiveTab}
        locale={language}
      />

      {activeTab === "overview" ? (
        <section className="vc-public-overview">
          <div className="vc-public-panel">
            <div className="vc-public-panel-heading">
              <UserRound size={19} />
              <h2>{t.overview}</h2>
            </div>

            <p className="vc-public-bio">
              {profile.biography ||
                (language === "ru"
                  ? "ÐŸÐ¾Ð»ÑŒÐ·Ð¾Ð²Ð°Ñ‚ÐµÐ»ÑŒ Ð¿Ð¾ÐºÐ° Ð½Ðµ Ð´Ð¾Ð±Ð°Ð²Ð¸Ð» Ð¾Ð¿Ð¸ÑÐ°Ð½Ð¸Ðµ."
                  : "Aucune biographie pour le moment.")}
            </p>

            <div className="vc-public-meta">
              {t.memberSince}{" "}
              {new Date(profile.created_at).toLocaleDateString(
                language === "ru" ? "ru-RU" : "fr-FR",
                { month: "long", year: "numeric" }
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="vc-public-posts">
          <div className="vc-public-empty">{t.noPosts}</div>
        </section>
      )}
    </main>
  );
}
'@

# --------------------------------------------------
# 2. PROFILE HEADER â€” REAL EQUIPPED COSMETICS
# --------------------------------------------------

$header = @'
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
                title={
                  locale === "ru"
                    ? "ÐžÑ„Ð¸Ñ†Ð¸Ð°Ð»ÑŒÐ½Ð¾ Ð¿Ð¾Ð´Ñ‚Ð²ÐµÑ€Ð¶Ð´Ñ‘Ð½Ð½Ñ‹Ð¹ Ð¿Ñ€Ð¾Ñ„Ð¸Ð»ÑŒ"
                    : "Profil officiellement vÃ©rifiÃ©"
                }
                aria-label={
                  locale === "ru"
                    ? "ÐžÑ„Ð¸Ñ†Ð¸Ð°Ð»ÑŒÐ½Ð¾ Ð¿Ð¾Ð´Ñ‚Ð²ÐµÑ€Ð¶Ð´Ñ‘Ð½Ð½Ñ‹Ð¹ Ð¿Ñ€Ð¾Ñ„Ð¸Ð»ÑŒ"
                    : "Profil officiellement vÃ©rifiÃ©"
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
              {locale === "ru" ? "Ð£Ñ‡Ð°ÑÑ‚Ð½Ð¸Ðº Ñ" : "Membre depuis"} {joined}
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
              <span className="vc-profile-store-badge-label">
                CITY STORE
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
'@

# --------------------------------------------------
# 3. CSS OVERRIDES â€” KEEP EXISTING DESIGN
# --------------------------------------------------

$cssOverrides = @'

/* ==================================================
   VICE CITY â€” EQUIPPED COSMETICS FIX
   ================================================== */

/* The equipped theme now controls the profile surface. */
.vc-profile-premium.has-equipped-theme {
  background:
    radial-gradient(
      ellipse at 10% 100%,
      color-mix(in srgb, var(--vc-profile-theme-primary, #147e73) 13%, transparent),
      transparent 48%
    ),
    var(--vc-profile-theme-bg, var(--vc-profile-theme-panel, #fbfaf6));
  color: var(--vc-profile-theme-text, #173b36);
}

.vc-profile-premium.has-equipped-theme .vc-profile-identity-copy-premium {
  color: var(--vc-profile-theme-text, #173b36);
}

.vc-profile-premium.has-equipped-theme .vc-profile-username {
  color: var(--vc-profile-theme-primary, #66877d);
}

.vc-profile-premium.has-equipped-theme .vc-profile-joined {
  color: var(--vc-profile-theme-secondary, #9b8356);
}

/* Cosmetic effect: displayed as a real decoration, not forced into an orbit. */
.vc-profile-effect-decoration {
  position: absolute;
  z-index: 6;
  left: 50%;
  bottom: 3px;
  transform: translateX(-50%);
  width: 190px;
  height: 38px;
  pointer-events: none;
  overflow: visible;
}

.vc-profile-effect-decoration-image {
  object-fit: contain;
  filter: drop-shadow(0 3px 8px rgba(8, 55, 48, .22));
}

/* A pedestal exists only when an actual pedestal cosmetic is equipped. */
.vc-profile-pedestal {
  position: absolute;
  z-index: 2;
  left: 50%;
  bottom: 0;
  width: 158px;
  height: 76px;
  transform: translateX(-50%);
  pointer-events: none;
}

.vc-profile-pedestal-image {
  object-fit: contain;
}

/* Ensure the cosmetic frame remains above the avatar image. */
.vc-profile-avatar-frame.has-cosmetic-frame {
  border-color: transparent;
}

.vc-profile-frame-image {
  z-index: 5;
  pointer-events: none;
  object-fit: contain;
}

/* Visible feedback if the cosmetics RPC fails. */
.vc-profile-cosmetics-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin: 14px 0;
  padding: 12px 16px;
  border: 1px solid rgba(190, 145, 75, .35);
  border-radius: 14px;
  background: rgba(190, 145, 75, .09);
  color: var(--vc-ink, #17312e);
  font-size: 13px;
}

.vc-profile-cosmetics-error button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 11px;
  border: 1px solid rgba(190, 145, 75, .4);
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.dark .vc-profile-cosmetics-error {
  color: #e7eee9;
  background: rgba(190, 145, 75, .12);
}

@media (max-width: 700px) {
  .vc-profile-effect-decoration {
    bottom: 0;
    width: 160px;
    height: 32px;
  }

  .vc-profile-cosmetics-error {
    align-items: flex-start;
  }
}
'@

# --------------------------------------------------
# WRITE FILES
# --------------------------------------------------

$pagePath = Join-Path $root $files[0]
$headerPath = Join-Path $root $files[1]
$cssPath = Join-Path $root $files[2]

[System.IO.File]::WriteAllText($pagePath, $page, $utf8)
[System.IO.File]::WriteAllText($headerPath, $header, $utf8)

$currentCss = [System.IO.File]::ReadAllText($cssPath)
if ($currentCss -notmatch "EQUIPPED COSMETICS FIX") {
    [System.IO.File]::WriteAllText(
        $cssPath,
        $currentCss + "`r`n" + $cssOverrides,
        $utf8
    )
}

Write-Host ""
Write-Host "Les trois fichiers du profil ont ete corriges." -ForegroundColor Green
Write-Host "Sauvegardes : $backupDir" -ForegroundColor Cyan
Write-Host ""
Write-Host "Prochaine etape : verification TypeScript et ESLint." -ForegroundColor Yellow
