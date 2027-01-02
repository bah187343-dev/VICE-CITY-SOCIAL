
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
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";

import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import {
  ProfileHeader,
  type EquippedCosmetic,
  type ProfileLocale,
} from "@/components/profile/ProfileHeader";

import "./profile.css";
import "./profile-public.css";
import "./profile-premium.css";

type Locale = ProfileLocale;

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

const copy: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    intro: string;
    edit: string;
    store: string;
    about: string;
    information: string;
    memberSince: string;
    visibility: string;
    public: string;
    private: string;
    role: string;
    status: string;
    active: string;
    pending: string;
    suspended: string;
    rejected: string;
    user: string;
    member: string;
    admin: string;
    super_admin: string;
    moderator: string;
    personal: string;
    cosmetics: string;
    cosmeticsHint: string;
    noBio: string;
    noCosmetics: string;
    cosmeticsError: string;
    manage: string;
    retry: string;
    loading: string;
    noProfile: string;
    loadError: string;
    verified: string;
    account: string;
    identity: string;
    personalization: string;
    item: string;
  }
> = {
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
    personal: "Profil personnel",
    cosmetics: "Mon équipement",
    cosmeticsHint: "Tes objets CITY STORE actuellement équipés.",
    noBio: "Tu n'as pas encore ajouté de biographie.",
    noCosmetics: "Aucune personnalisation équipée pour le moment.",
    cosmeticsError: "Les personnalisations n'ont pas pu être chargées.",
    manage: "Personnaliser mon profil",
    retry: "Réessayer",
    loading: "Chargement de ton espace...",
    noProfile: "Aucun profil n'est associé à ce compte.",
    loadError: "Impossible de charger ton profil.",
    verified: "Compte vérifié",
    account: "COMPTE",
    identity: "IDENTITÉ",
    personalization: "PERSONNALISATION",
    item: "OBJET CITY STORE",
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
    personal: "Личный профиль",
    cosmetics: "Моё оформление",
    cosmeticsHint: "Предметы CITY STORE, которые сейчас используются.",
    noBio: "Ты ещё не добавил описание профиля.",
    noCosmetics: "Пока нет активных элементов оформления.",
    cosmeticsError: "Не удалось загрузить оформление профиля.",
    manage: "Настроить профиль",
    retry: "Повторить",
    loading: "Загрузка личного пространства...",
    noProfile: "Для этой учётной записи профиль не найден.",
    loadError: "Не удалось загрузить профиль.",
    verified: "Подтверждённый аккаунт",
    account: "АККАУНТ",
    identity: "ЛИЧНОСТЬ",
    personalization: "ПЕРСОНАЛИЗАЦИЯ",
    item: "ПРЕДМЕТ CITY STORE",
  },

  en: {
    eyebrow: "YOUR PERSONAL SPACE",
    title: "My profile",
    intro: "Your identity, your world and your VICE CITY customizations.",
    edit: "Edit my profile",
    store: "Explore the Store",
    about: "About me",
    information: "Account information",
    memberSince: "Member since",
    visibility: "Visibility",
    public: "Public",
    private: "Private",
    role: "Role",
    status: "Account status",
    active: "Active",
    pending: "Pending",
    suspended: "Suspended",
    rejected: "Rejected",
    user: "Member",
    member: "Member",
    admin: "Administrator",
    super_admin: "Super administrator",
    moderator: "Moderator",
    personal: "Personal profile",
    cosmetics: "My equipment",
    cosmeticsHint: "Your currently equipped CITY STORE items.",
    noBio: "You haven't added a biography yet.",
    noCosmetics: "No customizations equipped yet.",
    cosmeticsError: "Your customizations could not be loaded.",
    manage: "Customize my profile",
    retry: "Try again",
    loading: "Loading your space...",
    noProfile: "No profile is associated with this account.",
    loadError: "Unable to load your profile.",
    verified: "Verified account",
    account: "ACCOUNT",
    identity: "IDENTITY",
    personalization: "PERSONALIZATION",
    item: "CITY STORE ITEM",
  },

  es: {
    eyebrow: "TU ESPACIO PERSONAL",
    title: "Mi perfil",
    intro: "Tu identidad, tu mundo y tus personalizaciones VICE CITY.",
    edit: "Editar mi perfil",
    store: "Descubrir la tienda",
    about: "Sobre mí",
    information: "Información de la cuenta",
    memberSince: "Miembro desde",
    visibility: "Visibilidad",
    public: "Público",
    private: "Privado",
    role: "Rol",
    status: "Estado de la cuenta",
    active: "Activo",
    pending: "Pendiente",
    suspended: "Suspendido",
    rejected: "Rechazado",
    user: "Miembro",
    member: "Miembro",
    admin: "Administrador",
    super_admin: "Superadministrador",
    moderator: "Moderador",
    personal: "Perfil personal",
    cosmetics: "Mi equipamiento",
    cosmeticsHint: "Tus artículos de CITY STORE actualmente equipados.",
    noBio: "Todavía no has añadido una biografía.",
    noCosmetics: "Todavía no tienes personalizaciones equipadas.",
    cosmeticsError: "No se pudieron cargar tus personalizaciones.",
    manage: "Personalizar mi perfil",
    retry: "Reintentar",
    loading: "Cargando tu espacio...",
    noProfile: "No hay ningún perfil asociado a esta cuenta.",
    loadError: "No se pudo cargar tu perfil.",
    verified: "Cuenta verificada",
    account: "CUENTA",
    identity: "IDENTIDAD",
    personalization: "PERSONALIZACIÓN",
    item: "ARTÍCULO CITY STORE",
  },
};

function getLocale(value: string): Locale {
  if (value === "ru" || value === "en" || value === "es") {
    return value;
  }

  return "fr";
}

export default function ProfilePage() {
  const { locale } = useLanguage();
  const language = getLocale(locale);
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

        if (cancelled) return;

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
          console.error(
            "[VICE CITY] Own profile error:",
            profileError
          );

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
          {
            target_profile_id: currentProfile.id,
          }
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
        console.error(
          "[VICE CITY] Profile loading failed:",
          loadError
        );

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

  const name =
    profile?.display_name ||
    profile?.username ||
    "VICE CITY";

  const dateLocale: Record<Locale, string> = {
    fr: "fr-FR",
    ru: "ru-RU",
    en: "en-GB",
    es: "es-ES",
  };

  const joinedDate = (() => {
    if (!profile?.created_at) return "—";

    const date = new Date(profile.created_at);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat(dateLocale[language], {
      month: "long",
      year: "numeric",
    }).format(date);
  })();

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

        <button
          type="button"
          onClick={() => window.location.reload()}
        >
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

          <Link
            href="/settings/profile"
            className="vc-profile-edit-link"
          >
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
            displayName={name}
            username={profile.username || ""}
            biography={profile.biography}
            avatarUrl={profile.avatar_url}
            coverUrl={profile.cover_url}
            isVerified={profile.is_verified === true}
            createdAt={profile.created_at}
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
                <span>01 / {t.identity}</span>
                <h2>{t.about}</h2>
              </div>
            </div>

            <p className="vc-profile-about-text">
              {profile.biography || t.noBio}
            </p>

            {profile.is_verified === true && (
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
                <span>02 / {t.account}</span>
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
                    {profile.visibility === "private"
                      ? t.private
                      : t.public}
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
                <span>03 / {t.personalization}</span>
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
              <div>
                <Sparkles size={23} />
              </div>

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
                };

                const label =
                  item.name ||
                  item.item_name ||
                  item.slug ||
                  item.slot ||
                  `${t.item} ${index + 1}`;

                const slot = item.slot
                  ?.replaceAll("_", " ")
                  .toUpperCase();

                return (
                  <div
                    className="vc-profile-cosmetic-chip"
                    key={`${item.slot}-${item.slug || index}`}
                  >
                    <span className="vc-profile-cosmetic-chip-icon">
                      <Sparkles size={16} />
                    </span>

                    <span>
                      <small>{slot || "CITY STORE"}</small>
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

          <Link href="/settings/profile">
            {t.manage}
          </Link>
        </footer>
      </section>
    </main>
  );
}
