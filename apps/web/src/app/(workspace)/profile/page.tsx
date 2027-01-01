"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  CalendarDays,
  Edit3,
  Globe,
  Lock,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import "./profile.css";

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

export default function ProfilePage() {
  const { locale } = useLanguage();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fr = locale === "fr";

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      setLoading(true);
      setError("");

      const { data: auth, error: authError } =
        await supabase.auth.getUser();

      if (authError || !auth.user) {
        router.replace("/login");
        return;
      }

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select(
          "id, username, display_name, biography, avatar_url, cover_url, role, status, visibility, is_verified, created_at"
        )
        .eq("id", auth.user.id)
        .maybeSingle();

      if (cancelled) return;

      if (profileError) {
        setError(
          fr
            ? "Impossible de charger votre profil."
            : "Не удалось загрузить профиль."
        );
        setLoading(false);
        return;
      }

      setProfile(data as Profile | null);
      setLoading(false);
    }

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [supabase, router, fr]);

  const name =
    profile?.display_name ||
    profile?.username ||
    (fr ? "Membre VICE CITY" : "Участник VICE CITY");

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const joinedDate = profile?.created_at
    ? new Intl.DateTimeFormat(fr ? "fr-FR" : "ru-RU", {
        month: "long",
        year: "numeric",
      }).format(new Date(profile.created_at))
    : null;

  const roleLabels: Record<string, string> = fr
    ? {
        user: "Membre",
        member: "Membre",
        admin: "Administrateur",
        super_admin: "Super administrateur",
        moderator: "Modérateur",
      }
    : {
        user: "Участник",
        member: "Участник",
        admin: "Администратор",
        super_admin: "Главный администратор",
        moderator: "Модератор",
      };

  const role = profile?.role
    ? roleLabels[profile.role] || profile.role
    : fr
      ? "Membre"
      : "Участник";

  const statusLabels: Record<string, string> = fr
    ? {
        active: "Compte actif",
        pending: "En attente",
        suspended: "Suspendu",
        rejected: "Refusé",
      }
    : {
        active: "Аккаунт активен",
        pending: "Ожидает подтверждения",
        suspended: "Приостановлен",
        rejected: "Отклонён",
      };

  if (loading) {
    return (
      <div className="vc-profile-state">
        <div className="vc-profile-loader" />
        <p>{fr ? "Chargement du profil..." : "Загрузка профиля..."}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="vc-profile-state vc-profile-error">
        <h2>{fr ? "Une erreur est survenue" : "Произошла ошибка"}</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          {fr ? "Réessayer" : "Повторить"}
        </button>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="vc-profile-state">
        <UserRound size={32} />
        <h2>{fr ? "Profil introuvable" : "Профиль не найден"}</h2>
        <p>
          {fr
            ? "Aucun profil n'est associé à ce compte."
            : "Для этой учётной записи профиль не найден."}
        </p>
      </div>
    );
  }

  return (
    <main className="vc-profile-page">
      <div className="vc-profile-heading">
        <div>
          <span className="vc-profile-eyebrow">VICE CITY</span>
          <h1>{fr ? "Mon profil" : "Мой профиль"}</h1>
          <p>
            {fr
              ? "Votre identité au sein de votre espace social."
              : "Ваша страница в социальном пространстве."}
          </p>
        </div>

        <Link href="/settings/profile" className="vc-profile-edit">
          <Edit3 size={16} />
          {fr ? "Modifier le profil" : "Редактировать профиль"}
        </Link>
      </div>

      <section className="vc-profile-card">
        <div
          className={`vc-profile-cover ${profile.cover_url ? "has-cover" : ""}`}
          style={
            profile.cover_url
              ? { backgroundImage: `url("${profile.cover_url}")` }
              : undefined
          }
        >
          <div className="vc-profile-cover-overlay" />
          <span className="vc-profile-cover-brand">VICE CITY</span>
        </div>

        <div className="vc-profile-main">
          <div className="vc-profile-avatar">
            {profile.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatar_url} alt={name} />
            ) : (
              <span>{initials || "VC"}</span>
            )}
          </div>

          <div className="vc-profile-identity">
            <div className="vc-profile-name-line">
              <h2>{name}</h2>
              {profile.is_verified && (
                <BadgeCheck
                  className="vc-profile-verified"
                  size={21}
                  aria-label={fr ? "Compte vérifié" : "Подтверждённый аккаунт"}
                />
              )}
            </div>

            <span className="vc-profile-username">
              @{profile.username || "—"}
            </span>

            <div className="vc-profile-tags">
              <span>
                <UserRound size={13} />
                {role}
              </span>
              {profile.status && (
                <span>
                  <ShieldCheck size={13} />
                  {statusLabels[profile.status] || profile.status}
                </span>
              )}
            </div>
          </div>

          <Link href="/settings/profile" className="vc-profile-mobile-edit">
            <Edit3 size={17} />
          </Link>
        </div>

        <div className="vc-profile-details">
          <section className="vc-profile-bio">
            <h3>{fr ? "À propos" : "О себе"}</h3>
            <p>
              {profile.biography ||
                (fr
                  ? "Aucune biographie pour le moment."
                  : "Пока нет информации о себе.")}
            </p>
          </section>

          <div className="vc-profile-information">
            <div>
              <CalendarDays size={17} />
              <span>
                <small>{fr ? "Membre depuis" : "Участник с"}</small>
                <strong>{joinedDate || "—"}</strong>
              </span>
            </div>

            <div>
              {profile.visibility === "private" ? (
                <Lock size={17} />
              ) : (
                <Globe size={17} />
              )}
              <span>
                <small>{fr ? "Visibilité" : "Видимость"}</small>
                <strong>
                  {profile.visibility === "private"
                    ? fr
                      ? "Privé"
                      : "Закрытый"
                    : fr
                      ? "Public"
                      : "Открытый"}
                </strong>
              </span>
            </div>

            <div>
              <Users size={17} />
              <span>
                <small>{fr ? "Espace" : "Платформа"}</small>
                <strong>VICE CITY</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="vc-profile-bottom">
          <span>
            <ShieldCheck size={15} />
            {fr ? "Profil personnel" : "Личный профиль"}
          </span>
          <Link href="/settings/profile">
            {fr ? "Gérer mon profil" : "Управление профилем"}
          </Link>
        </div>
      </section>

      <section className="vc-profile-empty">
        <div className="vc-profile-empty-icon">
          <UserRound size={23} />
        </div>
        <div>
          <h3>{fr ? "Votre espace personnel" : "Ваше личное пространство"}</h3>
          <p>
            {fr
              ? "Vos publications et vos médias apparaîtront ici lorsque ces fonctionnalités seront disponibles."
              : "Ваши публикации и медиа появятся здесь, когда эти функции будут доступны."}
          </p>
        </div>
      </section>
    </main>
  );
}