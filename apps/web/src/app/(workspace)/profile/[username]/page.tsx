"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LockKeyhole, UserRound, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileTabs from "@/components/profile/ProfileTabs";
import "./profile-public.css";

type Profile = {
  id: string;
  username: string | null;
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

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const { locale } = useLanguage();
  const fr = locale === "fr";
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "publications">("overview");
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  const username = decodeURIComponent(params.username || "");

  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!username) {
        setUnavailable(true);
        setLoading(false);
        return;
      }

      const { data: authData } = await supabase.auth.getUser();
      if (cancelled) return;

      const currentUserId = authData.user?.id ?? null;

      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id, username, display_name, biography, avatar_url, cover_url, role, status, visibility, is_verified, created_at"
        )
        .eq("username", username)
        .maybeSingle();

      if (cancelled) return;

      if (error || !data) {
        setProfile(null);
        setUnavailable(true);
        setIsOwner(false);
        setLoading(false);
        return;
      }

      const result = data as Profile;
      const owner = currentUserId === result.id;

      if (result.visibility === "private" && !owner) {
        setProfile(null);
        setIsOwner(false);
        setUnavailable(true);
        setLoading(false);
        return;
      }

      setProfile(result);
      setIsOwner(owner);
      setUnavailable(false);
      setLoading(false);
    }

    void run();

    return () => {
      cancelled = true;
    };
  }, [supabase, username]);

  if (loading) {
    return (
      <main className="vc-public-page">
        <div className="vc-public-loading">
          <div className="vc-public-spinner" />
          <span>{fr ? "Chargement du profil..." : "Загрузка профиля..."}</span>
        </div>
      </main>
    );
  }

  if (unavailable || !profile) {
    return (
      <main className="vc-public-page">
        <div className="vc-public-state">
          <div className="vc-public-state-icon">
            <LockKeyhole size={30} />
          </div>
          <h1>{fr ? "Profil indisponible" : "Профиль недоступен"}</h1>
          <p>
            {fr
              ? "Ce profil n'existe pas, n'est pas accessible ou est privé."
              : "Этот профиль не существует, недоступен или является закрытым."}
          </p>
          <button type="button" onClick={() => router.back()}>
            <ArrowLeft size={17} />
            {fr ? "Retour" : "Назад"}
          </button>
        </div>
      </main>
    );
  }

  const displayName = profile.display_name?.trim() || profile.username || "VICE CITY";

  return (
    <main className="vc-public-page">
      <div className="vc-public-container">
        <div className="vc-public-topline">
          <div>
            <span className="vc-public-eyebrow">VICE CITY</span>
            <h2>{fr ? "Profil du membre" : "Профиль участника"}</h2>
          </div>

          {isOwner && (
            <button
              type="button"
              className="vc-public-edit"
              onClick={() => router.push("/settings/profile")}
            >
              {fr ? "Modifier mon profil" : "Редактировать профиль"}
            </button>
          )}
        </div>

        <ProfileHeader
          displayName={displayName}
          username={profile.username || username}
          biography={profile.biography}
          avatarUrl={profile.avatar_url}
          coverUrl={profile.cover_url}
          isVerified={profile.is_verified === true}
          createdAt={profile.created_at}
          locale={fr ? "fr" : "ru"}
        />

        <ProfileTabs
          activeTab={activeTab}
          onChange={setActiveTab}
          locale={fr ? "fr" : "ru"}
        />

        <section className="vc-public-tab-content">
          {activeTab === "overview" ? (
            <div className="vc-public-overview">
              <div className="vc-public-section-heading">
                <div className="vc-public-section-icon">
                  <UserRound size={19} />
                </div>
                <div>
                  <h3>{fr ? "À propos" : "О пользователе"}</h3>
                  <p>
                    {fr
                      ? "Informations publiques de ce membre."
                      : "Общедоступная информация участника."}
                  </p>
                </div>
              </div>

              <div className="vc-public-about">
                <span>{fr ? "Nom" : "Имя"}</span>
                <strong>{displayName}</strong>
              </div>

              <div className="vc-public-about">
                <span>{fr ? "Identifiant" : "Имя пользователя"}</span>
                <strong>@{profile.username || username}</strong>
              </div>

              <div className="vc-public-about">
                <span>{fr ? "Biographie" : "О себе"}</span>
                <strong>
                  {profile.biography ||
                    (fr ? "Aucune biographie renseignée." : "Биография не указана.")}
                </strong>
              </div>
            </div>
          ) : (
            <div className="vc-public-empty">
              <div className="vc-public-state-icon">
                <UserRound size={27} />
              </div>
              <h3>{fr ? "Publications" : "Публикации"}</h3>
              <p>
                {fr
                  ? "L'espace des publications sera disponible lorsque le module de fil d'actualité sera terminé."
                  : "Раздел публикаций станет доступен после завершения модуля ленты."}
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}