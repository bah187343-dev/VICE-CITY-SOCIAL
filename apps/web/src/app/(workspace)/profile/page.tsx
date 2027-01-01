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
  ShoppingBag,
  UserRound,
  Users,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import {
  ProfileHeader,
  type EquippedCosmetic,
} from "@/components/profile/ProfileHeader";
import "./profile.css";
import "./profile-public.css";
import "./profile-premium.css";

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

type RpcResult = {
  data: unknown;
  error: { message?: string; code?: string } | null;
};

const copy = {
  fr: {
    eyebrow: "TON ESPACE PERSONNEL",
    title: "Mon profil",
    intro: "Ton identité, ton univers et tes personnalisations VICE CITY.",
    edit: "Modifier mon profil",
    store: "Découvrir le Store",
    about: "À propos de moi",
    information: "Informations du compte",
    memberSince: "Membre depuis",
    visibility: "Visibilité",
    public: "Public",
    private: "Privé",
    role: "Rôle",
    status: "Statut du compte",
    active: "Actif",
    pending: "En attente",
    suspended: "Suspendu",
    rejected: "Refusé",
    user: "Membre",
    member: "Membre",
    admin: "Administrateur",
    super_admin: "Super administrateur",
    moderator: "Modérateur",
    platform: "Espace social",
    personal: "Profil personnel",
    cosmetics: "Mon équipement",
    cosmeticsHint: "Tes objets CITY STORE actuellement équipés.",
    noBio: "Tu n'as pas encore ajouté de biographie.",
    noCosmetics: "Aucune personnalisation équipée pour le moment.",
    cosmeticsError: "Les personnalisations n'ont pas pu être chargées.",
    emptyTitle: "Ton univers commence ici",
    emptyText: "Personnalise ton identité et donne à ton profil un style qui te ressemble.",
    manage: "Personnaliser mon profil",
    retry: "Réessayer",
    loading: "Chargement de ton espace...",
    noProfile: "Aucun profil n'est associé à ce compte.",
    loadError: "Impossible de charger ton profil.",
    verified: "Compte vérifié",
  },
  ru: {
    eyebrow: "ТВОЁ ЛИЧНОЕ ПРОСТРАНСТВО",
    title: "Мой профиль",
    intro: "Твоя личность, твой стиль и твои настройки VICE CITY.",
    edit: "Редактировать профиль",
    store: "Открыть магазин",
    about: "Обо мне",
    information: "Информация об аккаунте",
    memberSince: "Участник с",
    visibility: "Видимость",
    public: "Открытый",
    private: "Закрытый",
    role: "Роль",
    status: "Статус аккаунта",
    active: "Активен",
    pending: "Ожидает подтверждения",
    suspended: "Приостановлен",
    rejected: "Отклонён",
    user: "Участник",
    member: "Участник",
    admin: "Администратор",
    super_admin: "Главный администратор",
    moderator: "Модератор",
    platform: "Социальная сеть",
    personal: "Личный профиль",
    cosmetics: "Моё оформление",
    cosmeticsHint: "Предметы CITY STORE, которые сейчас используются.",
    noBio: "Ты ещё не добавил описание профиля.",
    noCosmetics: "Пока нет активных элементов оформления.",
    cosmeticsError: "Не удалось загрузить оформление профиля.",
    emptyTitle: "Создай свой уникальный стиль",
    emptyText: "Настрой свой профиль и сделай его отражением своей индивидуальности.",
    manage: "Настроить профиль",
    retry: "Повторить",
    loading: "Загрузка личного пространства...",
    noProfile: "Для этой учётной записи профиль не найден.",
    loadError: "Не удалось загрузить профиль.",
    verified: "Подтверждённый аккаунт",
  },
} as const;

export default function ProfilePage() {
  const { locale } = useLanguage();
  const language = locale === "ru" ? "ru" : "fr";
  const t = copy[language];
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [cosmetics, setCosmetics] = useState<EquippedCosmetic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cosmeticsError, setCosmeticsError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      setLoading(true);
      setError("");
      setCosmeticsError(false);

      try {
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

        if (profileError || !data) {
          console.error("[VICE CITY] Own profile error:", profileError);
          setError(t.loadError);
          setLoading(false);
          return;
        }

        const currentProfile = data as Profile;
        setProfile(currentProfile);

        const rpcClient = supabase as unknown as {
          rpc: (
            functionName: string,
            args: { target_profile_id: string }
          ) => PromiseLike<RpcResult>;
        };

        const rpcResult = await rpcClient.rpc(
          "get_profile_equipped_cosmetics",
          { target_profile_id: currentProfile.id }
        );

        if (cancelled) return;

        if (rpcResult.error) {
          console.error(
            "[VICE CITY] Equipped cosmetics error:",
            rpcResult.error
          );
          setCosmeticsError(true);
          setCosmetics([]);
        } else {
          const rows = Array.isArray(rpcResult.data)
            ? rpcResult.data
            : [];
          setCosmetics(rows as EquippedCosmetic[]);
        }

        setLoading(false);
      } catch (loadError) {
        console.error("[VICE CITY] Profile loading failed:", loadError);
        if (!cancelled) {
          setError(t.loadError);
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [supabase, router, t.loadError]);

  const name =
    profile?.display_name ||
    profile?.username ||
    "VICE CITY";

  const roleLabels: Record<string, string> = {
    user: t.user,
    member: t.member,
    admin: t.admin,
    super_admin: t.super_admin,
    moderator: t.moderator,
  };

  const statusLabels: Record<string, string> = {
    active: t.active,
    pending: t.pending,
    suspended: t.suspended,
    rejected: t.rejected,
  };

  const joinedDate = profile?.created_at
    ? new Intl.DateTimeFormat(language === "fr" ? "fr-FR" : "ru-RU", {
        month: "long",
        year: "numeric",
      }).format(new Date(profile.created_at))
    : "—";

  if (loading) {
    return (
      <main className="vc-profile-premium-state">
        <div className="vc-profile-premium-loader" />
        <p>{t.loading}</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="vc-profile-premium-state is-error">
        <ShieldCheck size={34} />
        <h2>{t.loadError}</h2>
        <p>{error}</p>
        <button type="button" onClick={() => window.location.reload()}>
          <RefreshCw size={16} />
          {t.retry}
        </button>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="vc-profile-premium-state">
        <UserRound size={36} />
        <h2>{t.noProfile}</h2>
        <Link href="/settings/profile">{t.manage}</Link>
      </main>
    );
  }

  return (
    <main className="vc-profile-premium-page">
      <header className="vc-profile-premium-heading">
        <div className="vc-profile-premium-heading-copy">
          <span className="vc-profile-premium-eyebrow">
            <span />
            {t.eyebrow}
          </span>
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </div>

        <div className="vc-profile-premium-actions">
          <Link href="/store" className="vc-profile-store-link">
            <ShoppingBag size={17} />
            {t.store}
          </Link>
          <Link href="/settings/profile" className="vc-profile-edit-link">
            <Edit3 size={17} />
            {t.edit}
          </Link>
        </div>
      </header>

      <section className="vc-profile-premium-main">
        <div className="vc-profile-premium-section-label">
          <Sparkles size={16} />
          <span>VICE CITY IDENTITY</span>
        </div>

        <div className="vc-profile-premium-public-header">
          <ProfileHeader
            displayName={profile.display_name || profile.username || "VICE CITY"}
            username={profile.username || ""}
            biography={profile.biography}
            avatarUrl={profile.avatar_url}
            coverUrl={profile.cover_url}
            isVerified={profile.is_verified === true}
            createdAt={profile.created_at || new Date().toISOString()}
            locale={language}
            cosmetics={cosmetics}
          />
        </div>

        <div className="vc-profile-premium-details">
          <section className="vc-profile-premium-panel vc-profile-about">
            <div className="vc-profile-panel-heading">
              <div className="vc-profile-panel-icon">
                <UserRound size={19} />
              </div>
              <div>
                <span>01 / IDENTITY</span>
                <h2>{t.about}</h2>
              </div>
            </div>
            <p className="vc-profile-about-text">
              {profile.biography || t.noBio}
            </p>
            {profile.is_verified && (
              <div className="vc-profile-verified-note">
                <BadgeCheck size={17} />
                {t.verified}
              </div>
            )}
          </section>

          <section className="vc-profile-premium-panel">
            <div className="vc-profile-panel-heading">
              <div className="vc-profile-panel-icon">
                <ShieldCheck size={19} />
              </div>
              <div>
                <span>02 / ACCOUNT</span>
                <h2>{t.information}</h2>
              </div>
            </div>

            <div className="vc-profile-data-grid">
              <div className="vc-profile-data-item">
                <CalendarDays size={18} />
                <div>
                  <small>{t.memberSince}</small>
                  <strong>{joinedDate}</strong>
                </div>
              </div>

              <div className="vc-profile-data-item">
                {profile.visibility === "private" ? (
                  <Lock size={18} />
                ) : (
                  <Globe size={18} />
                )}
                <div>
                  <small>{t.visibility}</small>
                  <strong>
                    {profile.visibility === "private" ? t.private : t.public}
                  </strong>
                </div>
              </div>

              <div className="vc-profile-data-item">
                <Users size={18} />
                <div>
                  <small>{t.role}</small>
                  <strong>
                    {profile.role
                      ? roleLabels[profile.role] || profile.role
                      : t.member}
                  </strong>
                </div>
              </div>

              <div className="vc-profile-data-item">
                <ShieldCheck size={18} />
                <div>
                  <small>{t.status}</small>
                  <strong>
                    {profile.status
                      ? statusLabels[profile.status] || profile.status
                      : t.active}
                  </strong>
                </div>
              </div>
            </div>
          </section>
        </div>

        <section className="vc-profile-premium-panel vc-profile-equipment">
          <div className="vc-profile-equipment-heading">
            <div className="vc-profile-panel-heading">
              <div className="vc-profile-panel-icon">
                <Sparkles size={19} />
              </div>
              <div>
                <span>03 / PERSONALIZATION</span>
                <h2>{t.cosmetics}</h2>
                <p>{t.cosmeticsHint}</p>
              </div>
            </div>
            <Link href="/settings/profile">
              <Edit3 size={15} />
              {t.manage}
            </Link>
          </div>

          {cosmeticsError ? (
            <div className="vc-profile-cosmetics-message">
              <p>{t.cosmeticsError}</p>
            </div>
          ) : cosmetics.length === 0 ? (
            <div className="vc-profile-cosmetics-empty">
              <div><Sparkles size={23} /></div>
              <p>{t.noCosmetics}</p>
              <Link href="/store">
                <ShoppingBag size={15} />
                {t.store}
              </Link>
            </div>
          ) : (
            <div className="vc-profile-cosmetics-list">
              {cosmetics.map((cosmetic, index) => {
                const item = cosmetic as EquippedCosmetic & {
                  name?: string;
                  item_name?: string;
                  item_type?: string;
                  asset_url?: string | null;
                  preview_url?: string | null;
                };
                const label =
                  item.name ||
                  item.item_name ||
                  item.slug ||
                  item.slot ||
                  `CITY ITEM ${index + 1}`;

                return (
                  <div
                    className="vc-profile-cosmetic-chip"
                    key={`${item.slot}-${item.slug || index}`}
                  >
                    <span className="vc-profile-cosmetic-chip-icon">
                      <Sparkles size={16} />
                    </span>
                    <span>
                      <small>{item.slot?.replaceAll("_", " ") || "CITY STORE"}</small>
                      <strong>{label}</strong>
                    </span>
                    <BadgeCheck size={16} />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <footer className="vc-profile-premium-footer">
          <div>
            <ShieldCheck size={17} />
            <span>{t.personal}</span>
          </div>
          <Link href="/settings/profile">{t.manage}</Link>
        </footer>
      </section>
    </main>
  );
}