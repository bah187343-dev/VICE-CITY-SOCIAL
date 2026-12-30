
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Locale = "ru" | "fr" | "en" | "es";

type Profile = {
  id: string;
  username: string;
  display_name: string;
  biography: string | null;
  avatar_url: string | null;
  cover_url: string | null;
  visibility: "public" | "private";
};

const translations = {
  fr: {
    eyebrow: "CITY IDENTITY",
    title: "Personnalisez votre profil",
    subtitle: "Votre identité numérique, votre espace, votre univers.",
    back: "Paramètres",
    preview: "Aperçu de votre identité",
    previewHint: "Voici comment votre identité apparaît sur CITY.",
    identity: "Identité personnelle",
    identityHint: "Les informations qui permettent aux autres de vous reconnaître.",
    displayName: "Nom affiché",
    displayNameHint: "Le nom visible sur votre profil.",
    username: "Nom d'utilisateur",
    usernameHint: "3 à 30 caractères : lettres, chiffres, points et tirets bas.",
    biography: "À propos de vous",
    biographyHint: "Présentez-vous en quelques mots. 500 caractères maximum.",
    avatar: "Photo de profil",
    avatarHint: "Choisissez une image qui vous représente.",
    changeAvatar: "Choisir une photo",
    cover: "Couverture du profil",
    coverHint: "Personnalisez votre couverture depuis la boutique officielle CITY.",
    store: "Découvrir CITY Store",
    coverProtected: "Personnalisation protégée par CITY Store",
    visibility: "Confidentialité",
    visibilityHint: "Choisissez qui peut consulter votre profil.",
    public: "Profil public",
    publicHint: "Les autres utilisateurs peuvent consulter votre profil.",
    private: "Profil privé",
    privateHint: "Votre profil est réservé à vous-même.",
    save: "Enregistrer les modifications",
    saving: "Enregistrement...",
    saved: "Votre profil a été mis à jour avec succès.",
    loading: "Préparation de votre espace...",
    authError: "Vous devez être connecté pour modifier votre profil.",
    loadError: "Impossible de charger votre profil.",
    saveError: "Impossible d'enregistrer les modifications.",
    usernameError: "Ce nom d'utilisateur est déjà utilisé.",
    invalidUsername: "Nom invalide. Utilisez 3 à 30 caractères : lettres, chiffres, . ou _.",
    required: "Le nom affiché et le nom d'utilisateur sont obligatoires.",
    fileError: "Choisissez une image JPG, PNG, WebP ou AVIF de 8 Mo maximum.",
    uploadError: "Le téléversement de la photo a échoué.",
    noAvatar: "Votre avatar",
    publicBadge: "PUBLIC",
    privateBadge: "PRIVÉ",
    characters: "caractères",
    profileSection: "VOTRE PROFIL",
    mediaSection: "APPARENCE",
    privacySection: "VISIBILITÉ",
    account: "Compte CITY",
    accountHint: "Votre identité sur la plateforme.",
    usernameAvailable: "Votre identifiant CITY",
    previewName: "Votre nom apparaîtra ici",
    previewBio: "Votre biographie apparaîtra ici.",
    member: "Membre CITY",
    photoFormat: "JPG, PNG, WebP ou AVIF · 8 Mo maximum",
    coverDefault: "Votre couverture actuelle",
    storeHint: "Les couvertures gratuites et premium sont disponibles dans la boutique.",
    saveHint: "Vos modifications seront visibles après leur enregistrement.",
  },
  ru: {
    eyebrow: "CITY IDENTITY",
    title: "Настройте свой профиль",
    subtitle: "Ваша цифровая личность, ваше пространство, ваш стиль.",
    back: "Настройки",
    preview: "Предпросмотр профиля",
    previewHint: "Так ваша личность будет отображаться на CITY.",
    identity: "Личная информация",
    identityHint: "Информация, по которой другие пользователи смогут вас узнать.",
    displayName: "Отображаемое имя",
    displayNameHint: "Имя, которое будет видно в вашем профиле.",
    username: "Имя пользователя",
    usernameHint: "От 3 до 30 символов: буквы, цифры, точки и подчёркивания.",
    biography: "О себе",
    biographyHint: "Расскажите немного о себе. Максимум 500 символов.",
    avatar: "Фото профиля",
    avatarHint: "Выберите изображение, которое вас представляет.",
    changeAvatar: "Выбрать фото",
    cover: "Обложка профиля",
    coverHint: "Настройте обложку в официальном магазине CITY.",
    store: "Открыть CITY Store",
    coverProtected: "Обложки доступны через CITY Store",
    visibility: "Конфиденциальность",
    visibilityHint: "Выберите, кто сможет просматривать ваш профиль.",
    public: "Публичный профиль",
    publicHint: "Другие пользователи смогут просматривать ваш профиль.",
    private: "Приватный профиль",
    privateHint: "Ваш профиль будет доступен только вам.",
    save: "Сохранить изменения",
    saving: "Сохранение...",
    saved: "Ваш профиль успешно обновлён.",
    loading: "Загрузка вашего пространства...",
    authError: "Войдите в аккаунт, чтобы изменить профиль.",
    loadError: "Не удалось загрузить профиль.",
    saveError: "Не удалось сохранить изменения.",
    usernameError: "Это имя пользователя уже занято.",
    invalidUsername: "Недопустимое имя. Используйте от 3 до 30 символов: буквы, цифры, . или _.",
    required: "Имя и имя пользователя обязательны.",
    fileError: "Выберите JPG, PNG, WebP или AVIF размером не более 8 МБ.",
    uploadError: "Не удалось загрузить фото.",
    noAvatar: "Ваш аватар",
    publicBadge: "ПУБЛИЧНЫЙ",
    privateBadge: "ПРИВАТНЫЙ",
    characters: "символов",
    profileSection: "ВАШ ПРОФИЛЬ",
    mediaSection: "ВНЕШНИЙ ВИД",
    privacySection: "ВИДИМОСТЬ",
    account: "Аккаунт CITY",
    accountHint: "Ваша личность на платформе.",
    usernameAvailable: "Ваш идентификатор CITY",
    previewName: "Здесь будет ваше имя",
    previewBio: "Здесь будет ваша биография.",
    member: "Участник CITY",
    photoFormat: "JPG, PNG, WebP или AVIF · максимум 8 МБ",
    coverDefault: "Текущая обложка",
    storeHint: "Бесплатные и премиальные обложки доступны в магазине.",
    saveHint: "Изменения появятся после сохранения.",
  },
  en: {
    eyebrow: "CITY IDENTITY",
    title: "Personalize your profile",
    subtitle: "Your digital identity, your space, your universe.",
    back: "Settings",
    preview: "Identity preview",
    previewHint: "This is how your identity appears on CITY.",
    identity: "Personal identity",
    identityHint: "Information that helps other people recognize you.",
    displayName: "Display name",
    displayNameHint: "The name displayed on your profile.",
    username: "Username",
    usernameHint: "3 to 30 characters: letters, numbers, periods and underscores.",
    biography: "About you",
    biographyHint: "Introduce yourself in a few words. 500 characters maximum.",
    avatar: "Profile picture",
    avatarHint: "Choose an image that represents you.",
    changeAvatar: "Choose a photo",
    cover: "Profile cover",
    coverHint: "Customize your cover through the official CITY Store.",
    store: "Explore CITY Store",
    coverProtected: "Cover customization protected by CITY Store",
    visibility: "Privacy",
    visibilityHint: "Choose who can view your profile.",
    public: "Public profile",
    publicHint: "Other users can view your profile.",
    private: "Private profile",
    privateHint: "Your profile is only available to you.",
    save: "Save changes",
    saving: "Saving...",
    saved: "Your profile has been successfully updated.",
    loading: "Preparing your space...",
    authError: "You must be signed in to edit your profile.",
    loadError: "Unable to load your profile.",
    saveError: "Unable to save your changes.",
    usernameError: "This username is already taken.",
    invalidUsername: "Invalid username. Use 3 to 30 characters: letters, numbers, . or _.",
    required: "Display name and username are required.",
    fileError: "Choose a JPG, PNG, WebP or AVIF image up to 8 MB.",
    uploadError: "Photo upload failed.",
    noAvatar: "Your avatar",
    publicBadge: "PUBLIC",
    privateBadge: "PRIVATE",
    characters: "characters",
    profileSection: "YOUR PROFILE",
    mediaSection: "APPEARANCE",
    privacySection: "VISIBILITY",
    account: "CITY account",
    accountHint: "Your identity on the platform.",
    usernameAvailable: "Your CITY identifier",
    previewName: "Your name will appear here",
    previewBio: "Your biography will appear here.",
    member: "CITY Member",
    photoFormat: "JPG, PNG, WebP or AVIF · 8 MB maximum",
    coverDefault: "Your current cover",
    storeHint: "Free and premium covers are available in the store.",
    saveHint: "Your changes will appear after saving.",
  },
  es: {
    eyebrow: "CITY IDENTITY",
    title: "Personaliza tu perfil",
    subtitle: "Tu identidad digital, tu espacio, tu universo.",
    back: "Ajustes",
    preview: "Vista previa de tu identidad",
    previewHint: "Así aparecerá tu identidad en CITY.",
    identity: "Información personal",
    identityHint: "Información que permite que otras personas te reconozcan.",
    displayName: "Nombre visible",
    displayNameHint: "El nombre que aparecerá en tu perfil.",
    username: "Nombre de usuario",
    usernameHint: "De 3 a 30 caracteres: letras, números, puntos y guiones bajos.",
    biography: "Sobre ti",
    biographyHint: "Preséntate en pocas palabras. Máximo 500 caracteres.",
    avatar: "Foto de perfil",
    avatarHint: "Elige una imagen que te represente.",
    changeAvatar: "Elegir una foto",
    cover: "Portada del perfil",
    coverHint: "Personaliza tu portada desde la tienda oficial CITY.",
    store: "Explorar CITY Store",
    coverProtected: "Personalización protegida por CITY Store",
    visibility: "Privacidad",
    visibilityHint: "Elige quién puede consultar tu perfil.",
    public: "Perfil público",
    publicHint: "Otros usuarios pueden consultar tu perfil.",
    private: "Perfil privado",
    privateHint: "Tu perfil solo estará disponible para ti.",
    save: "Guardar cambios",
    saving: "Guardando...",
    saved: "Tu perfil se ha actualizado correctamente.",
    loading: "Preparando tu espacio...",
    authError: "Debes iniciar sesión para editar tu perfil.",
    loadError: "No se pudo cargar tu perfil.",
    saveError: "No se pudieron guardar los cambios.",
    usernameError: "Este nombre de usuario ya está en uso.",
    invalidUsername: "Nombre inválido. Usa de 3 a 30 caracteres: letras, números, . o _.",
    required: "El nombre visible y el nombre de usuario son obligatorios.",
    fileError: "Elige una imagen JPG, PNG, WebP o AVIF de hasta 8 MB.",
    uploadError: "No se pudo subir la foto.",
    noAvatar: "Tu avatar",
    publicBadge: "PÚBLICO",
    privateBadge: "PRIVADO",
    characters: "caracteres",
    profileSection: "TU PERFIL",
    mediaSection: "APARIENCIA",
    privacySection: "VISIBILIDAD",
    account: "Cuenta CITY",
    accountHint: "Tu identidad en la plataforma.",
    usernameAvailable: "Tu identificador CITY",
    previewName: "Tu nombre aparecerá aquí",
    previewBio: "Tu biografía aparecerá aquí.",
    member: "Miembro de CITY",
    photoFormat: "JPG, PNG, WebP o AVIF · máximo 8 MB",
    coverDefault: "Tu portada actual",
    storeHint: "Las portadas gratuitas y premium están disponibles en la tienda.",
    saveHint: "Los cambios aparecerán después de guardarlos.",
  },
};

const inputClass =
  "mt-2.5 w-full rounded-xl border border-[var(--line)] bg-[var(--background)] px-4 py-3.5 text-sm text-[var(--foreground)] outline-none transition duration-200 placeholder:text-[var(--muted)]/60 hover:border-blue-500/40 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

const cardClass =
  "overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] shadow-sm";

function getExtension(file: File) {
  const extensions: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
  };

  return extensions[file.type];
}

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: "user" | "image" | "shield" | "sparkles" | "arrow" | "check" | "lock" | "globe" | "camera";
  className?: string;
}) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg viewBox="0 0 24 24" className={className} {...common}>
      {name === "user" && (
        <>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20c.5-4 3-6 7-6s6.5 2 7 6" />
        </>
      )}
      {name === "image" && (
        <>
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <circle cx="8.5" cy="9" r="1.5" />
          <path d="m21 15-5-5L5 20" />
        </>
      )}
      {name === "shield" && (
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      )}
      {name === "sparkles" && (
        <>
          <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
          <path d="m19 14 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1L19 14Z" />
        </>
      )}
      {name === "arrow" && <path d="M5 12h14m-6-6 6 6-6 6" />}
      {name === "check" && <path d="m5 12 4 4L19 6" />}
      {name === "lock" && (
        <>
          <rect x="4" y="10" width="16" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </>
      )}
      {name === "globe" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
        </>
      )}
      {name === "camera" && (
        <>
          <path d="M4 8h3l2-3h6l2 3h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />
          <circle cx="12" cy="13" r="3" />
        </>
      )}
    </svg>
  );
}

export default function ProfileSettingsPage() {
  const [locale, setLocale] = useState<Locale>("ru");
  const [profile, setProfile] = useState<Profile | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [biography, setBiography] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("public");

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const t = translations[locale];

  useEffect(() => {
    const currentLocale = document.documentElement.lang.toLowerCase();

    if (["ru", "fr", "en", "es"].includes(currentLocale)) {
      setLocale(currentLocale as Locale);
    }
  }, []);

  useEffect(() => {
    if (!avatarPreview.startsWith("blob:")) return;

    return () => URL.revokeObjectURL(avatarPreview);
  }, [avatarPreview]);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setLoading(true);
      setError("");

      try {
        const supabase = createClient();
        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError || !authData.user) {
          if (active) setError(t.authError);
          return;
        }

        const { data, error: profileError } = await supabase
          .from("profiles")
          .select(
            "id, username, display_name, biography, avatar_url, cover_url, visibility",
          )
          .eq("id", authData.user.id)
          .single();

        if (profileError || !data) {
          if (active) setError(t.loadError);
          return;
        }

        if (!active) return;

        const loaded = data as Profile;

        setProfile(loaded);
        setDisplayName(loaded.display_name ?? "");
        setUsername(loaded.username ?? "");
        setBiography(loaded.biography ?? "");
        setVisibility(loaded.visibility ?? "public");
        setAvatarPreview(loaded.avatar_url ?? "");
      } catch {
        if (active) setError(t.loadError);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  function validateFile(file: File) {
    return (
      ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(
        file.type,
      ) && file.size <= 8 * 1024 * 1024
    );
  }

  function handleAvatarChange(file?: File) {
    if (!file) return;

    setError("");
    setSuccess("");

    if (!validateFile(file)) {
      setError(t.fileError);
      return;
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function uploadAvatar(
    supabase: ReturnType<typeof createClient>,
    userId: string,
    file: File,
  ) {
    const extension = getExtension(file);

    if (!extension) throw new Error("INVALID_IMAGE");

    const path = `${userId}/avatar-${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("profile-media")
      .upload(path, file, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) throw new Error("UPLOAD_FAILED");

    const { data } = supabase.storage
      .from("profile-media")
      .getPublicUrl(path);

    return data.publicUrl;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanDisplayName = displayName.trim();
    const cleanUsername = username.trim().toLowerCase();
    const cleanBiography = biography.trim();

    if (!cleanDisplayName || !cleanUsername) {
      setError(t.required);
      return;
    }

    if (
      cleanUsername.length < 3 ||
      cleanUsername.length > 30 ||
      !/^[a-zA-Z0-9_.]+$/.test(cleanUsername)
    ) {
      setError(t.invalidUsername);
      return;
    }

    if (cleanDisplayName.length > 80 || cleanBiography.length > 500) {
      setError(t.saveError);
      return;
    }

    setSaving(true);

    try {
      const supabase = createClient();

      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user || !profile) {
        setError(t.authError);
        return;
      }

      let avatarUrl = profile.avatar_url;

      if (avatarFile) {
        avatarUrl = await uploadAvatar(
          supabase,
          authData.user.id,
          avatarFile,
        );
      }

      const { data, error: updateError } = await supabase
        .from("profiles")
        .update({
          display_name: cleanDisplayName,
          username: cleanUsername,
          biography: cleanBiography || null,
          avatar_url: avatarUrl,
          visibility,
        })
        .eq("id", authData.user.id)
        .select(
          "id, username, display_name, biography, avatar_url, cover_url, visibility",
        )
        .single();

      if (updateError) {
        if (updateError.code === "23505") {
          setError(t.usernameError);
        } else {
          setError(updateError.message || t.saveError);
        }

        return;
      }

      const updated = data as Profile;

      setProfile(updated);
      setDisplayName(updated.display_name);
      setUsername(updated.username);
      setBiography(updated.biography ?? "");
      setVisibility(updated.visibility);
      setAvatarPreview(updated.avatar_url ?? "");
      setAvatarFile(null);
      setSuccess(t.saved);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "";

      setError(
        message === "UPLOAD_FAILED" ? t.uploadError : t.saveError,
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 md:px-8">
        <div className={`${cardClass} p-10`}>
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 animate-pulse rounded-2xl bg-blue-500/10" />
            <div className="flex-1 space-y-3">
              <div className="h-4 w-48 animate-pulse rounded bg-[var(--surface-hover)]" />
              <div className="h-3 w-64 animate-pulse rounded bg-[var(--surface-hover)]" />
            </div>
          </div>
          <p className="mt-6 text-sm text-[var(--muted)]">{t.loading}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 md:px-8 md:pt-10">
      {/* Header */}
      <header className="mb-8">
        <Link
          href="/settings"
          className="group inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--muted)] transition hover:border-blue-500/40 hover:text-blue-600"
        >
          <span className="transition group-hover:-translate-x-1">←</span>
          {t.back}
        </Link>

        <div className="mt-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/5 px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] text-blue-600">
              <Icon name="sparkles" className="h-3.5 w-3.5" />
              {t.eyebrow}
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
              {t.title}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)] md:text-base">
              {t.subtitle}
            </p>
          </div>

          <div className="hidden items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 md:flex">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
              <Icon name="shield" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--foreground)]">
                {t.account}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                {t.accountHint}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/25 bg-red-500/5 p-4 text-sm text-red-600"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-500/10 font-bold">
            !
          </span>
          <p className="pt-1">{error}</p>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 text-sm text-emerald-600"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
            <Icon name="check" className="h-4 w-4" />
          </span>
          <p className="pt-1">{success}</p>
        </div>
      )}

      {!profile ? (
        <section className={`${cardClass} p-8`}>
          <p className="text-sm text-[var(--muted)]">{error || t.loadError}</p>
        </section>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            {/* Main column */}
            <div className="min-w-0 space-y-6">
              {/* Identity preview */}
              <section className={cardClass}>
                <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-5 md:px-7">
                  <div>
                    <div className="flex items-center gap-2">
                      <Icon name="user" className="h-4 w-4 text-blue-600" />
                      <h2 className="text-base font-bold text-[var(--foreground)]">
                        {t.preview}
                      </h2>
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {t.previewHint}
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-500/10 px-3 py-1.5 text-[10px] font-bold tracking-wider text-blue-600">
                    CITY
                  </span>
                </div>

                <div className="p-4 md:p-6">
                  <div className="relative overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--background)]">
                    <div
                      className="relative h-40 overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-blue-700 md:h-56"
                      style={
                        profile.cover_url
                          ? {
                              backgroundImage: `linear-gradient(90deg, rgba(2,8,23,.32), rgba(2,8,23,.04)), url("${profile.cover_url}")`,
                              backgroundSize: "cover",
                              backgroundPosition: "center",
                            }
                          : undefined
                      }
                    >
                      {!profile.cover_url && (
                        <>
                          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10" />
                          <div className="absolute -right-2 -top-12 h-48 w-48 rounded-full border border-white/10" />
                          <div className="absolute bottom-0 left-0 h-24 w-full bg-gradient-to-t from-black/20 to-transparent" />
                          <div className="absolute bottom-5 left-6 text-xs font-bold tracking-[0.35em] text-white/50">
                            VICE CITY
                          </div>
                        </>
                      )}

                      <div className="absolute right-4 top-4 rounded-full border border-white/20 bg-black/25 px-3 py-1.5 text-[10px] font-bold tracking-wider text-white backdrop-blur-md">
                        {visibility === "public" ? t.publicBadge : t.privateBadge}
                      </div>
                    </div>

                    <div className="relative px-5 pb-6 md:px-7">
                      <div className="-mt-14 flex flex-wrap items-end justify-between gap-4">
                        <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-[30px] border-4 border-[var(--surface)] bg-[var(--surface-hover)] shadow-xl md:h-32 md:w-32">
                          {avatarPreview ? (
                            <img
                              src={avatarPreview}
                              alt={t.avatar}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-4xl font-bold text-blue-600">
                              {displayName.slice(0, 1).toUpperCase() || "?"}
                            </span>
                          )}
                        </div>

                        <div className="mb-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-[10px] font-semibold text-[var(--muted)]">
                          {t.member}
                        </div>
                      </div>

                      <div className="mt-4">
                        <h3 className="break-words text-xl font-bold tracking-tight text-[var(--foreground)] md:text-2xl">
                          {displayName || t.previewName}
                        </h3>

                        <p className="mt-1 text-sm font-medium text-blue-600">
                          @{username || "username"}
                        </p>

                        <p className="mt-4 max-w-2xl whitespace-pre-wrap text-sm leading-6 text-[var(--muted)]">
                          {biography || t.previewBio}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Personal information */}
              <section className={cardClass}>
                <div className="border-b border-[var(--line)] px-5 py-5 md:px-7">
                  <div className="flex items-center gap-2">
                    <Icon name="user" className="h-4 w-4 text-blue-600" />
                    <h2 className="text-base font-bold text-[var(--foreground)]">
                      {t.identity}
                    </h2>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                    {t.identityHint}
                  </p>
                </div>

                <div className="space-y-5 p-5 md:p-7">
                  <div className="grid gap-5 md:grid-cols-2">
                    <label className="block text-sm font-semibold text-[var(--foreground)]">
                      {t.displayName}
                      <input
                        className={inputClass}
                        value={displayName}
                        onChange={(event) => setDisplayName(event.target.value)}
                        maxLength={80}
                        placeholder={t.previewName}
                        required
                      />
                      <span className="mt-2 block text-[11px] font-normal text-[var(--muted)]">
                        {t.displayNameHint}
                      </span>
                    </label>

                    <label className="block text-sm font-semibold text-[var(--foreground)]">
                      {t.username}
                      <div className="mt-2.5 flex items-center rounded-xl border border-[var(--line)] bg-[var(--background)] px-4 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                        <span className="text-sm font-semibold text-blue-600">
                          @
                        </span>
                        <input
                          className="w-full bg-transparent py-3.5 pl-2 text-sm text-[var(--foreground)] outline-none"
                          value={username}
                          onChange={(event) => setUsername(event.target.value)}
                          maxLength={30}
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          required
                        />
                      </div>
                      <span className="mt-2 block text-[11px] font-normal text-[var(--muted)]">
                        {t.usernameHint}
                      </span>
                    </label>
                  </div>

                  <label className="block text-sm font-semibold text-[var(--foreground)]">
                    {t.biography}
                    <textarea
                      className={`${inputClass} min-h-32 resize-y leading-6`}
                      value={biography}
                      onChange={(event) => setBiography(event.target.value)}
                      maxLength={500}
                      rows={5}
                      placeholder={t.previewBio}
                    />

                    <div className="mt-2 flex items-center justify-between gap-3">
                      <span className="text-[11px] font-normal text-[var(--muted)]">
                        {t.biographyHint}
                      </span>
                      <span className="shrink-0 text-[11px] font-medium tabular-nums text-[var(--muted)]">
                        {biography.length}/500
                      </span>
                    </div>
                  </label>
                </div>
              </section>

              {/* Appearance */}
              <section className={cardClass}>
                <div className="border-b border-[var(--line)] px-5 py-5 md:px-7">
                  <div className="flex items-center gap-2">
                    <Icon name="image" className="h-4 w-4 text-blue-600" />
                    <h2 className="text-base font-bold text-[var(--foreground)]">
                      {t.mediaSection}
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {t.avatar} &amp; {t.cover}
                  </p>
                </div>

                <div className="grid gap-7 p-5 md:grid-cols-2 md:p-7">
                  {/* Avatar */}
                  <div>
                    <div className="flex items-center gap-2">
                      <Icon name="camera" className="h-4 w-4 text-blue-600" />
                      <h3 className="text-sm font-semibold text-[var(--foreground)]">
                        {t.avatar}
                      </h3>
                    </div>

                    <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                      {t.avatarHint}
                    </p>

                    <div className="mt-4 flex items-center gap-4 rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface-hover)]">
                        {avatarPreview ? (
                          <img
                            src={avatarPreview}
                            alt={t.avatar}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Icon name="user" className="h-7 w-7 text-[var(--muted)]" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--foreground)]">
                          {t.avatar}
                        </p>
                        <p className="mt-1 text-[10px] leading-4 text-[var(--muted)]">
                          {t.photoFormat}
                        </p>
                      </div>
                    </div>

                    <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/5 px-4 py-3 text-xs font-bold text-blue-600 transition hover:border-blue-500 hover:bg-blue-500/10">
                      <Icon name="camera" className="h-4 w-4" />
                      {t.changeAvatar}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="sr-only"
                        onChange={(event) =>
                          handleAvatarChange(event.target.files?.[0])
                        }
                      />
                    </label>
                  </div>

                  {/* Cover */}
                  <div>
                    <div className="flex items-center gap-2">
                      <Icon name="image" className="h-4 w-4 text-blue-600" />
                      <h3 className="text-sm font-semibold text-[var(--foreground)]">
                        {t.cover}
                      </h3>
                    </div>

                    <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                      {t.coverHint}
                    </p>

                    <div
                      className="relative mt-4 h-[100px] overflow-hidden rounded-2xl border border-[var(--line)] bg-gradient-to-br from-slate-950 via-blue-950 to-blue-700 bg-cover bg-center"
                      style={
                        profile.cover_url
                          ? { backgroundImage: `url("${profile.cover_url}")` }
                          : undefined
                      }
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                      <span className="absolute bottom-3 left-4 text-[10px] font-bold tracking-[0.25em] text-white/80">
                        VICE CITY
                      </span>
                    </div>

                    <Link
                      href="/store"
                      className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-blue-500/30 bg-blue-500/5 px-4 py-3 text-xs font-bold text-blue-600 transition hover:border-blue-500 hover:bg-blue-500/10"
                    >
                      <span>{t.store}</span>
                      <Icon name="arrow" className="h-4 w-4" />
                    </Link>

                    <div className="mt-3 flex items-start gap-2 text-[10px] leading-4 text-[var(--muted)]">
                      <Icon name="shield" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                      <span>{t.storeHint}</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Privacy */}
              <section className={cardClass}>
                <div className="border-b border-[var(--line)] px-5 py-5 md:px-7">
                  <div className="flex items-center gap-2">
                    <Icon name="shield" className="h-4 w-4 text-blue-600" />
                    <h2 className="text-base font-bold text-[var(--foreground)]">
                      {t.visibility}
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {t.visibilityHint}
                  </p>
                </div>

                <div className="grid gap-3 p-5 md:grid-cols-2 md:p-7">
                  <label
                    className={`group flex cursor-pointer gap-4 rounded-2xl border p-4 transition duration-200 ${
                      visibility === "public"
                        ? "border-blue-500 bg-blue-500/5 ring-2 ring-blue-500/10"
                        : "border-[var(--line)] hover:border-blue-500/40"
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        visibility === "public"
                          ? "bg-blue-500/10 text-blue-600"
                          : "bg-[var(--surface-hover)] text-[var(--muted)]"
                      }`}
                    >
                      <Icon name="globe" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[var(--foreground)]">
                          {t.public}
                        </span>
                        <input
                          type="radio"
                          name="visibility"
                          value="public"
                          checked={visibility === "public"}
                          onChange={() => setVisibility("public")}
                          className="h-4 w-4 accent-blue-600"
                        />
                      </div>
                      <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                        {t.publicHint}
                      </p>
                    </div>
                  </label>

                  <label
                    className={`group flex cursor-pointer gap-4 rounded-2xl border p-4 transition duration-200 ${
                      visibility === "private"
                        ? "border-blue-500 bg-blue-500/5 ring-2 ring-blue-500/10"
                        : "border-[var(--line)] hover:border-blue-500/40"
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        visibility === "private"
                          ? "bg-blue-500/10 text-blue-600"
                          : "bg-[var(--surface-hover)] text-[var(--muted)]"
                      }`}
                    >
                      <Icon name="lock" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[var(--foreground)]">
                          {t.private}
                        </span>
                        <input
                          type="radio"
                          name="visibility"
                          value="private"
                          checked={visibility === "private"}
                          onChange={() => setVisibility("private")}
                          className="h-4 w-4 accent-blue-600"
                        />
                      </div>
                      <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                        {t.privateHint}
                      </p>
                    </div>
                  </label>
                </div>
              </section>
            </div>

            {/* Side column */}
            <aside className="space-y-5 lg:sticky lg:top-6">
              <section className={`${cardClass} p-5 md:p-6`}>
                <div className="flex items-center gap-2">
                  <Icon name="sparkles" className="h-4 w-4 text-blue-600" />
                  <h2 className="text-sm font-bold text-[var(--foreground)]">
                    {t.account}
                  </h2>
                </div>

                <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                  {t.accountHint}
                </p>

                <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[var(--background)] p-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blue-500/10 text-blue-600">
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Icon name="user" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[var(--foreground)]">
                      {displayName || t.previewName}
                    </p>
                    <p className="truncate text-xs text-[var(--muted)]">
                      @{username || "username"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-4">
                  <span className="text-xs text-[var(--muted)]">
                    {t.visibility}
                  </span>
                  <span className="rounded-full bg-blue-500/10 px-3 py-1 text-[10px] font-bold text-blue-600">
                    {visibility === "public" ? t.publicBadge : t.privateBadge}
                  </span>
                </div>
              </section>

              <section className="overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-5 text-white shadow-lg shadow-blue-950/10 md:p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                  <Icon name="sparkles" className="h-5 w-5 text-blue-200" />
                </div>

                <h3 className="mt-5 text-lg font-bold">
                  CITY Store
                </h3>

                <p className="mt-2 text-xs leading-6 text-blue-100/75">
                  {t.coverProtected}
                </p>

                <Link
                  href="/store"
                  className="mt-5 flex items-center justify-between rounded-xl bg-white px-4 py-3 text-xs font-bold text-blue-950 transition hover:bg-blue-50"
                >
                  {t.store}
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </section>

              <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
                <div className="flex items-start gap-3">
                  <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                  <p className="text-[11px] leading-5 text-[var(--muted)]">
                    {t.saveHint}
                  </p>
                </div>
              </div>
            </aside>
          </div>

          {/* Save bar */}
          <div className="mt-7 flex flex-col-reverse gap-3 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between md:px-6">
            <Link
              href="/settings"
              className="rounded-xl border border-[var(--line)] px-5 py-3.5 text-center text-sm font-semibold text-[var(--foreground)] transition hover:border-blue-500/40 hover:bg-[var(--surface-hover)]"
            >
              {t.back}
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-blue-600/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {saving ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  {t.saving}
                </>
              ) : (
                <>
                  <Icon name="check" className="h-4 w-4" />
                  {t.save}
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
