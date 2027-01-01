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
    loading: "Chargement du profilÃ¢â‚¬Â¦",
    unavailable: "Ce profil est indisponible",
    unavailableText: "Le profil nÃ¢â‚¬â„¢existe pas ou nÃ¢â‚¬â„¢est pas accessible.",
    back: "Retour",
    overview: "AperÃƒÂ§u",
    publications: "Publications",
    noPosts: "Aucune publication ÃƒÂ  afficher pour le moment.",
    memberSince: "Membre depuis",
    retry: "RÃƒÂ©essayer",
    cosmeticsError: "Les personnalisations du profil n'ont pas pu ÃƒÂªtre chargÃƒÂ©es.",
  },
  ru: {
    loading: "Ãâ€”ÃÂ°ÃÂ³Ã‘â‚¬Ã‘Æ’ÃÂ·ÃÂºÃÂ° ÃÂ¿Ã‘â‚¬ÃÂ¾Ã‘â€žÃÂ¸ÃÂ»Ã‘ÂÃ¢â‚¬Â¦",
    unavailable: "ÃÅ¸Ã‘â‚¬ÃÂ¾Ã‘â€žÃÂ¸ÃÂ»Ã‘Å’ ÃÂ½ÃÂµÃÂ´ÃÂ¾Ã‘ÂÃ‘â€šÃ‘Æ’ÃÂ¿ÃÂµÃÂ½",
    unavailableText: "ÃÅ¸Ã‘â‚¬ÃÂ¾Ã‘â€žÃÂ¸ÃÂ»Ã‘Å’ ÃÂ½ÃÂµ Ã‘ÂÃ‘Æ’Ã‘â€°ÃÂµÃ‘ÂÃ‘â€šÃÂ²Ã‘Æ’ÃÂµÃ‘â€š ÃÂ¸ÃÂ»ÃÂ¸ ÃÂ½ÃÂµÃÂ´ÃÂ¾Ã‘ÂÃ‘â€šÃ‘Æ’ÃÂ¿ÃÂµÃÂ½.",
    back: "ÃÂÃÂ°ÃÂ·ÃÂ°ÃÂ´",
    overview: "ÃÅ¾ÃÂ±ÃÂ·ÃÂ¾Ã‘â‚¬",
    publications: "ÃÅ¸Ã‘Æ’ÃÂ±ÃÂ»ÃÂ¸ÃÂºÃÂ°Ã‘â€ ÃÂ¸ÃÂ¸",
    noPosts: "ÃÅ¸ÃÂ¾ÃÂºÃÂ° ÃÂ½ÃÂµÃ‘â€š ÃÂ¿Ã‘Æ’ÃÂ±ÃÂ»ÃÂ¸ÃÂºÃÂ°Ã‘â€ ÃÂ¸ÃÂ¹.",
    memberSince: "ÃÂ£Ã‘â€¡ÃÂ°Ã‘ÂÃ‘â€šÃÂ½ÃÂ¸ÃÂº Ã‘Â",
    retry: "ÃÅ¸ÃÂ¾ÃÂ²Ã‘â€šÃÂ¾Ã‘â‚¬ÃÂ¸Ã‘â€šÃ‘Å’",
    cosmeticsError: "ÃÂÃÂµ Ã‘Æ’ÃÂ´ÃÂ°ÃÂ»ÃÂ¾Ã‘ÂÃ‘Å’ ÃÂ·ÃÂ°ÃÂ³Ã‘â‚¬Ã‘Æ’ÃÂ·ÃÂ¸Ã‘â€šÃ‘Å’ ÃÂ¾Ã‘â€žÃÂ¾Ã‘â‚¬ÃÂ¼ÃÂ»ÃÂµÃÂ½ÃÂ¸ÃÂµ ÃÂ¿Ã‘â‚¬ÃÂ¾Ã‘â€žÃÂ¸ÃÂ»Ã‘Â.",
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
      // elle permet de lire les ÃƒÂ©quipements publics sans exposer
      // directement les tables privÃƒÂ©es inventory/equipped.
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
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        void loadProfile();
      }
    });

    return () => {
      active = false;
    };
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
            {language === "ru" ? "ÃËœÃÂ·ÃÂ¼ÃÂµÃÂ½ÃÂ¸Ã‘â€šÃ‘Å’ ÃÂ¿Ã‘â‚¬ÃÂ¾Ã‘â€žÃÂ¸ÃÂ»Ã‘Å’" : "Modifier le profil"}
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
                  ? "ÃÅ¸ÃÂ¾ÃÂ»Ã‘Å’ÃÂ·ÃÂ¾ÃÂ²ÃÂ°Ã‘â€šÃÂµÃÂ»Ã‘Å’ ÃÂ¿ÃÂ¾ÃÂºÃÂ° ÃÂ½ÃÂµ ÃÂ´ÃÂ¾ÃÂ±ÃÂ°ÃÂ²ÃÂ¸ÃÂ» ÃÂ¾ÃÂ¿ÃÂ¸Ã‘ÂÃÂ°ÃÂ½ÃÂ¸ÃÂµ."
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