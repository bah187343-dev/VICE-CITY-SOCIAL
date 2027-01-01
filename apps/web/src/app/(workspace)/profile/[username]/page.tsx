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
    loading: "Chargement du profil\u2026",
    unavailable: "Ce profil est indisponible",
    unavailableText: "Le profil n\u2019existe pas ou n\u2019est pas accessible.",
    back: "Retour",
    overview: "Aper\u00e7u",
    publications: "Publications",
    noPosts: "Aucune publication \u00e0 afficher pour le moment.",
    memberSince: "Membre depuis",
    retry: "R\u00e9essayer",
    cosmeticsError: "Les personnalisations du profil n\u2019ont pas pu \u00eatre charg\u00e9es.",
  },
  ru: {
    loading: "\u0417\u0430\u0433\u0440\u0443\u0437\u043a\u0430 \u043f\u0440\u043e\u0444\u0438\u043b\u044f\u2026",
    unavailable: "\u041f\u0440\u043e\u0444\u0438\u043b\u044c \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u0435\u043d",
    unavailableText: "\u041f\u0440\u043e\u0444\u0438\u043b\u044c \u043d\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442 \u0438\u043b\u0438 \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u0435\u043d.",
    back: "\u041d\u0430\u0437\u0430\u0434",
    overview: "\u041e\u0431\u0437\u043e\u0440",
    publications: "\u041f\u0443\u0431\u043b\u0438\u043a\u0430\u0446\u0438\u0438",
    noPosts: "\u041f\u043e\u043a\u0430 \u043d\u0435\u0442 \u043f\u0443\u0431\u043b\u0438\u043a\u0430\u0446\u0438\u0439.",
    memberSince: "\u0423\u0447\u0430\u0441\u0442\u043d\u0438\u043a \u0441",
    retry: "\u041f\u043e\u0432\u0442\u043e\u0440\u0438\u0442\u044c",
    cosmeticsError: "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044c \u043e\u0444\u043e\u0440\u043c\u043b\u0435\u043d\u0438\u0435 \u043f\u0440\u043e\u0444\u0438\u043b\u044f.",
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
            {language === "ru" ? "\u0418\u0437\u043c\u0435\u043d\u0438\u0442\u044c \u043f\u0440\u043e\u0444\u0438\u043b\u044c" : "Modifier le profil"}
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
                (language === "ru" ? "\u041f\u043e\u043b\u044c\u0437\u043e\u0432\u0430\u0442\u0435\u043b\u044c \u043f\u043e\u043a\u0430 \u043d\u0435 \u0434\u043e\u0431\u0430\u0432\u0438\u043b \u043e\u043f\u0438\u0441\u0430\u043d\u0438\u0435." : "Aucune biographie pour le moment.")}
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