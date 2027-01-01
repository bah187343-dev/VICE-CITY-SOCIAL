"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, LockKeyhole, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import { ProfileHeader, type EquippedCosmetic } from "@/components/profile/ProfileHeader";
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

const copy = {
  fr: {
    loading: "Chargement du profil…",
    unavailable: "Ce profil est indisponible",
    unavailableText: "Le profil n’existe pas ou n’est pas accessible.",
    back: "Retour",
    overview: "Aperçu",
    publications: "Publications",
    noPosts: "Aucune publication à afficher pour le moment.",
    privateTitle: "Profil privé",
    privateText: "Cette personne a choisi de garder son profil privé.",
    memberSince: "Membre depuis",
    retry: "Réessayer",
  },
  ru: {
    loading: "Загрузка профиля…",
    unavailable: "Профиль недоступен",
    unavailableText: "Профиль не существует или недоступен.",
    back: "Назад",
    overview: "Обзор",
    publications: "Публикации",
    noPosts: "Пока нет публикаций.",
    privateTitle: "Закрытый профиль",
    privateText: "Этот пользователь сделал свой профиль закрытым.",
    memberSince: "Участник с",
    retry: "Повторить",
  },
} as const;

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const { locale } = useLanguage();
  const t = copy[locale === "ru" ? "ru" : "fr"];
  const [profile, setProfile] = useState<Profile | null>(null);
  const [cosmetics, setCosmetics] = useState<EquippedCosmetic[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "publications">("overview");
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  const loadProfile = useCallback(async () => {
    const supabase = createClient();
    setLoading(true);
    setUnavailable(false);

    const [{ data: authData }, { data: result, error }] = await Promise.all([
      supabase.auth.getUser(),
      supabase
        .from("profiles")
        .select("id, username, display_name, biography, avatar_url, cover_url, role, status, visibility, is_verified, created_at")
        .eq("username", decodeURIComponent(params.username))
        .maybeSingle(),
    ]);

    if (error || !result) {
      setProfile(null);
      setCosmetics([]);
      setUnavailable(true);
      setLoading(false);
      return;
    }

    const owner = authData.user?.id === result.id;
    if (result.visibility === "private" && !owner) {
      setProfile(null);
      setCosmetics([]);
      setUnavailable(true);
      setLoading(false);
      return;
    }

    setIsOwner(owner);
    setProfile(result as Profile);

    const rpcClient = supabase as unknown as {
      rpc: (
        functionName: string,
        args: { target_profile_id: string }
      ) => PromiseLike<{ data: unknown; error: unknown }>;
    };

    const { data: equipped } = await rpcClient.rpc(
      "get_profile_equipped_cosmetics",
      { target_profile_id: result.id }
    );
    setCosmetics(Array.isArray(equipped) ? equipped as EquippedCosmetic[] : []);

    setLoading(false);
  }, [params.username]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return loadProfile();
    });
    return () => { active = false; };
  }, [loadProfile]);

  if (loading) {
    return <main className="vc-public-state"><span className="vc-public-loader" /><p>{t.loading}</p></main>;
  }

  if (unavailable || !profile) {
    return (
      <main className="vc-public-state">
        <div className="vc-public-state-icon"><LockKeyhole size={28} /></div>
        <h1>{t.unavailable}</h1>
        <p>{t.unavailableText}</p>
        <button className="vc-public-button" onClick={() => router.back()}><ArrowLeft size={17} />{t.back}</button>
      </main>
    );
  }

  return (
    <main className="vc-public-page">
      <div className="vc-public-topline">
        <button className="vc-public-back" onClick={() => router.back()}><ArrowLeft size={17} />{t.back}</button>
        {isOwner && <button className="vc-public-button" onClick={() => router.push("/settings/profile")}>{locale === "ru" ? "Изменить профиль" : "Modifier le profil"}</button>}
      </div>

      <ProfileHeader
        displayName={profile.display_name || profile.username}
        username={profile.username}
        biography={profile.biography}
        avatarUrl={profile.avatar_url}
        coverUrl={profile.cover_url}
        isVerified={profile.is_verified === true}
        createdAt={profile.created_at}
        locale={locale === "ru" ? "ru" : "fr"}
        cosmetics={cosmetics}
      />

      <ProfileTabs activeTab={activeTab} onChange={setActiveTab} locale={locale === "ru" ? "ru" : "fr"} />

      {activeTab === "overview" ? (
        <section className="vc-public-overview">
          <div className="vc-public-panel">
            <div className="vc-public-panel-heading"><UserRound size={19} /><h2>{t.overview}</h2></div>
            <p className="vc-public-bio">{profile.biography || (locale === "ru" ? "Пользователь пока не добавил описание." : "Aucune biographie pour le moment.")}</p>
            <div className="vc-public-meta">{t.memberSince} {new Date(profile.created_at).toLocaleDateString(locale === "ru" ? "ru-RU" : "fr-FR", { month: "long", year: "numeric" })}</div>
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
