
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, LockKeyhole, UserRound, RefreshCw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import {
  ProfileHeader,
  type EquippedCosmetic,
  type ProfileStats,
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
    loading: "Chargement du profil…",
    unavailable: "Ce profil est indisponible",
    unavailableText: "Le profil n’existe pas ou n’est pas accessible.",
    back: "Retour",
    overview: "Aperçu",
    publications: "Publications",
    noPosts: "Aucune publication à afficher pour le moment.",
    memberSince: "Membre depuis",
    retry: "Réessayer",
    cosmeticsError: "Les personnalisations du profil n’ont pas pu être chargées.",
    followError: "Impossible de modifier l’abonnement.",
  },
  ru: {
    loading: "Загрузка профиля…",
    unavailable: "Профиль недоступен",
    unavailableText: "Профиль не существует или недоступен.",
    back: "Назад",
    overview: "Обзор",
    publications: "Публикации",
    noPosts: "Пока нет публикаций.",
    memberSince: "Участник с",
    retry: "Повторить",
    cosmeticsError: "Не удалось загрузить оформление профиля.",
    followError: "Не удалось изменить подписку.",
  },
} as const;

const EMPTY_STATS: ProfileStats = {
  followers: 0,
  following: 0,
  publications: 0,
};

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

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [stats, setStats] = useState<ProfileStats>(EMPTY_STATS);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [followError, setFollowError] = useState("");

  const loadProfile = useCallback(async () => {
    const supabase = createClient();

    setLoading(true);
    setUnavailable(false);
    setCosmeticsError(false);
    setFollowError("");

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
        return;
      }

      const userId = authResult.data.user?.id ?? null;
      const owner = userId === result.id;

      if (result.visibility === "private" && !owner) {
        setProfile(null);
        setCosmetics([]);
        setUnavailable(true);
        return;
      }

      setCurrentUserId(userId);
      setIsOwner(owner);
      setProfile(result as Profile);

      const [followersResult, followingResult, postsResult] = await Promise.all([
        supabase
          .from("follows")
          .select("id", { count: "exact", head: true })
          .eq("following_id", result.id),

        supabase
          .from("follows")
          .select("id", { count: "exact", head: true })
          .eq("follower_id", result.id),

        supabase
          .from("posts")
          .select("id", { count: "exact", head: true })
          .eq("author_id", result.id)
          .is("deleted_at", null),
      ]);

      setStats({
        followers: followersResult.count ?? 0,
        following: followingResult.count ?? 0,
        publications: postsResult.count ?? 0,
      });

      if (userId && !owner) {
        const followingResult = await supabase
          .from("follows")
          .select("id")
          .eq("follower_id", userId)
          .eq("following_id", result.id)
          .maybeSingle();

        setIsFollowing(Boolean(followingResult.data));
      } else {
        setIsFollowing(false);
      }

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

  async function toggleFollow() {
    if (!profile || !currentUserId || isOwner || followLoading) return;

    const supabase = createClient();
    const wasFollowing = isFollowing;

    setFollowLoading(true);
    setFollowError("");

    try {
      if (wasFollowing) {
        const { error } = await supabase
          .from("follows")
          .delete()
          .eq("follower_id", currentUserId)
          .eq("following_id", profile.id);

        if (error) throw error;

        setIsFollowing(false);
        setStats((current) => ({
          ...current,
          followers: Math.max(0, current.followers - 1),
        }));
      } else {
        const { error } = await supabase
          .from("follows")
          .insert({
            follower_id: currentUserId,
            following_id: profile.id,
          });

        if (error) throw error;

        setIsFollowing(true);
        setStats((current) => ({
          ...current,
          followers: current.followers + 1,
        }));
      }
    } catch (error) {
      console.error("[VICE CITY] Follow action error:", error);
      setFollowError(t.followError);
    } finally {
      setFollowLoading(false);
    }
  }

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
            {language === "ru" ? "Изменить профиль" : "Modifier le profil"}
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
        stats={stats}
        isOwner={isOwner}
        isFollowing={isFollowing}
        followLoading={followLoading}
        canFollow={Boolean(currentUserId && !isOwner)}
        onFollow={() => void toggleFollow()}
        onMessage={() => router.push("/messages")}
      />

      {followError && (
        <div className="vc-profile-cosmetics-error" role="alert">
          {followError}
        </div>
      )}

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
                  ? "Пользователь пока не добавил описание."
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
