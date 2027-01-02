
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  LockKeyhole,
  RefreshCw,
  UserRound,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";

import {
  ProfileHeader,
  type EquippedCosmetic,
  type ProfileStats,
  type ProfileLocale,
} from "@/components/profile/ProfileHeader";

import {
  ProfileTabs,
  type ProfileTab,
} from "@/components/profile/ProfileTabs";

import "./../profile-public.css";

type Locale = ProfileLocale;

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
  created_at: string | null;
};

type RpcResult = {
  data: unknown;
  error: { message?: string; code?: string } | null;
};

const copy: Record<
  Locale,
  {
    loading: string;
    unavailable: string;
    unavailableText: string;
    back: string;
    overview: string;
    publications: string;
    noPosts: string;
    memberSince: string;
    retry: string;
    cosmeticsError: string;
    followError: string;
    follow: string;
    following: string;
    edit: string;
    noBio: string;
  }
> = {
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
    follow: "Suivre",
    following: "Abonné",
    edit: "Modifier le profil",
    noBio: "Aucune biographie pour le moment.",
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
    follow: "Подписаться",
    following: "Вы подписаны",
    edit: "Редактировать профиль",
    noBio: "Пользователь пока не добавил описание.",
  },

  en: {
    loading: "Loading profile…",
    unavailable: "This profile is unavailable",
    unavailableText: "This profile does not exist or cannot be accessed.",
    back: "Back",
    overview: "Overview",
    publications: "Posts",
    noPosts: "There are no posts to display yet.",
    memberSince: "Member since",
    retry: "Try again",
    cosmeticsError: "Profile customizations could not be loaded.",
    followError: "Unable to update your follow status.",
    follow: "Follow",
    following: "Following",
    edit: "Edit profile",
    noBio: "No biography yet.",
  },

  es: {
    loading: "Cargando perfil…",
    unavailable: "Este perfil no está disponible",
    unavailableText: "El perfil no existe o no se puede acceder a él.",
    back: "Volver",
    overview: "Resumen",
    publications: "Publicaciones",
    noPosts: "Todavía no hay publicaciones.",
    memberSince: "Miembro desde",
    retry: "Reintentar",
    cosmeticsError: "No se pudieron cargar las personalizaciones del perfil.",
    followError: "No se pudo actualizar la suscripción.",
    follow: "Seguir",
    following: "Siguiendo",
    edit: "Editar perfil",
    noBio: "Todavía no hay una biografía.",
  },
};

const EMPTY_STATS: ProfileStats = {
  followers: 0,
  following: 0,
  publications: 0,
};

function getLocale(value: string): Locale {
  if (value === "ru" || value === "en" || value === "es") {
    return value;
  }

  return "fr";
}

const dateLocales: Record<Locale, string> = {
  fr: "fr-FR",
  ru: "ru-RU",
  en: "en-GB",
  es: "es-ES",
};

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const { locale } = useLanguage();

  const language = getLocale(locale);
  const t = copy[language];

  const supabase = useMemo(() => createClient(), []);
  const requestId = useRef(0);
  const followRequestRef = useRef(false);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [cosmetics, setCosmetics] = useState<EquippedCosmetic[]>([]);
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");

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
    const currentRequest = ++requestId.current;
    const isCurrentRequest = () => requestId.current === currentRequest;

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
          .eq("username", params.username)
          .maybeSingle(),
      ]);

      if (!isCurrentRequest()) return;

      if (profileResult.error || !profileResult.data) {
        console.error(
          "[VICE CITY] Profile loading error:",
          profileResult.error
        );

        setProfile(null);
        setCosmetics([]);
        setStats(EMPTY_STATS);
        setUnavailable(true);
        return;
      }

      const result = profileResult.data as Profile;
      const userId = authResult.data.user?.id ?? null;
      const owner = userId === result.id;

      if (result.visibility === "private" && !owner) {
        setProfile(null);
        setCosmetics([]);
        setStats(EMPTY_STATS);
        setCurrentUserId(userId);
        setIsOwner(false);
        setIsFollowing(false);
        setUnavailable(true);
        return;
      }

      setCurrentUserId(userId);
      setIsOwner(owner);
      setProfile(result);

      const [
        followersResult,
        followingResult,
        postsResult,
      ] = await Promise.all([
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

      if (!isCurrentRequest()) return;

      setStats({
        followers: followersResult.count ?? 0,
        following: followingResult.count ?? 0,
        publications: postsResult.count ?? 0,
      });

      if (userId && !owner) {
        const followStatusResult = await supabase
          .from("follows")
          .select("id")
          .eq("follower_id", userId)
          .eq("following_id", result.id)
          .maybeSingle();

        if (!isCurrentRequest()) return;

        setIsFollowing(Boolean(followStatusResult.data));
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
        {
          target_profile_id: result.id,
        }
      );

      if (!isCurrentRequest()) return;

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
      if (!isCurrentRequest()) return;

      console.error("[VICE CITY] Unexpected profile error:", error);

      setProfile(null);
      setCosmetics([]);
      setStats(EMPTY_STATS);
      setUnavailable(true);
    } finally {
      if (isCurrentRequest()) {
        setLoading(false);
      }
    }
  }, [params.username, supabase]);

  useEffect(() => {
    void loadProfile();

    return () => {
      requestId.current += 1;
    };
  }, [loadProfile]);

  const toggleFollow = async () => {
    if (
      !profile ||
      !currentUserId ||
      isOwner ||
      followRequestRef.current
    ) {
      return;
    }

    followRequestRef.current = true;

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
      followRequestRef.current = false;
      setFollowLoading(false);
    }
  };

  const joinedDate = (() => {
    if (!profile?.created_at) return "—";

    const date = new Date(profile.created_at);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat(dateLocales[language], {
      month: "long",
      year: "numeric",
    }).format(date);
  })();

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
          type="button"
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
          type="button"
          className="vc-public-back"
          onClick={() => router.back()}
        >
          <ArrowLeft size={17} />
          {t.back}
        </button>

        {isOwner && (
          <button
            type="button"
            className="vc-public-button"
            onClick={() => router.push("/settings/profile")}
          >
            {t.edit}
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
        <div
          className="vc-profile-cosmetics-error"
          role="alert"
        >
          {followError}
        </div>
      )}

      {cosmeticsError && (
        <div
          className="vc-profile-cosmetics-error"
          role="status"
        >
          <span>{t.cosmeticsError}</span>

          <button
            type="button"
            onClick={() => void loadProfile()}
          >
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
              {profile.biography || t.noBio}
            </p>

            <div className="vc-public-meta">
              {t.memberSince} {joinedDate}
            </div>
          </div>
        </section>
      ) : (
        <section className="vc-public-posts">
          <div className="vc-public-empty">
            {t.noPosts}
          </div>
        </section>
      )}
    </main>
  );
}
