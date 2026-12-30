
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
    back: "Paramètres",
    eyebrow: "CITY IDENTITY SYSTEM",
    title: "Votre identité.",
    subtitle: "Un profil qui vous ressemble. Construisez votre présence dans l'univers CITY.",
    preview: "Aperçu du profil",
    live: "APERÇU EN DIRECT",
    identity: "Identité personnelle",
    identityDesc: "Les informations principales de votre profil.",
    displayName: "Nom affiché",
    displayNameHint: "Le nom que les autres utilisateurs verront.",
    username: "Nom d'utilisateur",
    usernameHint: "3 à 30 caractères : lettres, chiffres, points et tirets bas.",
    biography: "Biographie",
    biographyHint: "Présentez-vous en quelques mots. 500 caractères maximum.",
    avatar: "Photo de profil",
    avatarDesc: "Une image qui vous représente.",
    changeAvatar: "Modifier la photo",
    chooseAvatar: "Choisir une image",
    photoFormat: "JPG, PNG, WebP ou AVIF · 8 Mo maximum",
    appearance: "Apparence du profil",
    appearanceDesc: "Personnalisez votre espace avec les éléments de CITY Store.",
    cover: "Couverture",
    coverDesc: "Votre couverture actuelle",
    store: "Explorer CITY Store",
    coverProtected: "Les couvertures sont exclusivement disponibles dans CITY Store.",
    privacy: "Confidentialité",
    privacyDesc: "Contrôlez la visibilité de votre profil.",
    public: "Profil public",
    publicHint: "Les autres utilisateurs peuvent consulter votre profil.",
    private: "Profil privé",
    privateHint: "Votre profil est réservé à vous-même.",
    save: "Enregistrer les modifications",
    saving: "Enregistrement...",
    saved: "Votre profil a été mis à jour.",
    loading: "Chargement de votre identité...",
    authError: "Vous devez être connecté pour modifier votre profil.",
    loadError: "Impossible de charger votre profil.",
    saveError: "Impossible d'enregistrer les modifications.",
    usernameError: "Ce nom d'utilisateur est déjà utilisé.",
    invalidUsername: "Nom invalide. Utilisez 3 à 30 caractères : lettres, chiffres, . ou _.",
    required: "Le nom affiché et le nom d'utilisateur sont obligatoires.",
    fileError: "Choisissez une image JPG, PNG, WebP ou AVIF de 8 Mo maximum.",
    uploadError: "Le téléversement de la photo a échoué.",
    previewName: "Votre nom",
    previewBio: "Votre biographie apparaîtra ici.",
    member: "MEMBRE CITY",
    publicBadge: "PUBLIC",
    privateBadge: "PRIVÉ",
    characters: "caractères",
    account: "Votre compte",
    accountHint: "Votre identité sur la plateforme CITY.",
    storeHint: "Découvrez les couvertures gratuites et premium disponibles dans la boutique officielle.",
    saveHint: "Vos changements seront visibles sur votre profil après leur enregistrement.",
    noAvatar: "Ajouter une photo",
    profileStatus: "VISIBILITÉ",
    secure: "Identité protégée",
    secureHint: "Vos informations personnelles sont gérées selon vos paramètres de confidentialité.",
    cancel: "Annuler",
  },
  ru: {
    back: "Настройки",
    eyebrow: "CITY IDENTITY SYSTEM",
    title: "Ваша личность.",
    subtitle: "Профиль, который отражает вас. Создайте своё пространство во вселенной CITY.",
    preview: "Предпросмотр профиля",
    live: "ПРЕДПРОСМОТР",
    identity: "Личная информация",
    identityDesc: "Основная информация вашего профиля.",
    displayName: "Отображаемое имя",
    displayNameHint: "Имя, которое будут видеть другие пользователи.",
    username: "Имя пользователя",
    usernameHint: "От 3 до 30 символов: буквы, цифры, точки и подчёркивания.",
    biography: "О себе",
    biographyHint: "Расскажите немного о себе. Максимум 500 символов.",
    avatar: "Фото профиля",
    avatarDesc: "Изображение, которое представляет вас.",
    changeAvatar: "Изменить фото",
    chooseAvatar: "Выбрать изображение",
    photoFormat: "JPG, PNG, WebP или AVIF · максимум 8 МБ",
    appearance: "Внешний вид профиля",
    appearanceDesc: "Настройте своё пространство с помощью CITY Store.",
    cover: "Обложка",
    coverDesc: "Ваша текущая обложка",
    store: "Открыть CITY Store",
    coverProtected: "Обложки доступны исключительно в CITY Store.",
    privacy: "Конфиденциальность",
    privacyDesc: "Управляйте видимостью своего профиля.",
    public: "Публичный профиль",
    publicHint: "Другие пользователи могут просматривать ваш профиль.",
    private: "Приватный профиль",
    privateHint: "Ваш профиль доступен только вам.",
    save: "Сохранить изменения",
    saving: "Сохранение...",
    saved: "Ваш профиль успешно обновлён.",
    loading: "Загрузка вашего профиля...",
    authError: "Войдите в аккаунт, чтобы изменить профиль.",
    loadError: "Не удалось загрузить профиль.",
    saveError: "Не удалось сохранить изменения.",
    usernameError: "Это имя пользователя уже занято.",
    invalidUsername: "Недопустимое имя. Используйте от 3 до 30 символов: буквы, цифры, . или _.",
    required: "Имя и имя пользователя обязательны.",
    fileError: "Выберите JPG, PNG, WebP или AVIF размером не более 8 МБ.",
    uploadError: "Не удалось загрузить фото.",
    previewName: "Ваше имя",
    previewBio: "Здесь будет ваша биография.",
    member: "УЧАСТНИК CITY",
    publicBadge: "ПУБЛИЧНЫЙ",
    privateBadge: "ПРИВАТНЫЙ",
    characters: "символов",
    account: "Ваш аккаунт",
    accountHint: "Ваша личность на платформе CITY.",
    storeHint: "Бесплатные и премиальные обложки доступны в официальном магазине.",
    saveHint: "Изменения появятся в профиле после сохранения.",
    noAvatar: "Добавить фото",
    profileStatus: "ВИДИМОСТЬ",
    secure: "Защита профиля",
    secureHint: "Ваши личные данные управляются в соответствии с настройками конфиденциальности.",
    cancel: "Отмена",
  },
  en: {
    back: "Settings",
    eyebrow: "CITY IDENTITY SYSTEM",
    title: "Your identity.",
    subtitle: "A profile that represents you. Build your presence in the CITY universe.",
    preview: "Profile preview",
    live: "LIVE PREVIEW",
    identity: "Personal identity",
    identityDesc: "The essential information on your profile.",
    displayName: "Display name",
    displayNameHint: "The name other users will see.",
    username: "Username",
    usernameHint: "3 to 30 characters: letters, numbers, periods and underscores.",
    biography: "Biography",
    biographyHint: "Introduce yourself in a few words. 500 characters maximum.",
    avatar: "Profile picture",
    avatarDesc: "An image that represents you.",
    changeAvatar: "Change picture",
    chooseAvatar: "Choose an image",
    photoFormat: "JPG, PNG, WebP or AVIF · 8 MB maximum",
    appearance: "Profile appearance",
    appearanceDesc: "Customize your space with CITY Store items.",
    cover: "Cover",
    coverDesc: "Your current cover",
    store: "Explore CITY Store",
    coverProtected: "Profile covers are exclusively available through CITY Store.",
    privacy: "Privacy",
    privacyDesc: "Control who can view your profile.",
    public: "Public profile",
    publicHint: "Other users can view your profile.",
    private: "Private profile",
    privateHint: "Your profile is only available to you.",
    save: "Save changes",
    saving: "Saving...",
    saved: "Your profile has been successfully updated.",
    loading: "Loading your profile...",
    authError: "You must be signed in to edit your profile.",
    loadError: "Unable to load your profile.",
    saveError: "Unable to save your changes.",
    usernameError: "This username is already taken.",
    invalidUsername: "Invalid username. Use 3 to 30 characters: letters, numbers, . or _.",
    required: "Display name and username are required.",
    fileError: "Choose a JPG, PNG, WebP or AVIF image up to 8 MB.",
    uploadError: "Photo upload failed.",
    previewName: "Your name",
    previewBio: "Your biography will appear here.",
    member: "CITY MEMBER",
    publicBadge: "PUBLIC",
    privateBadge: "PRIVATE",
    characters: "characters",
    account: "Your account",
    accountHint: "Your identity on the CITY platform.",
    storeHint: "Discover free and premium covers in the official store.",
    saveHint: "Your changes will appear on your profile after saving.",
    noAvatar: "Add a picture",
    profileStatus: "VISIBILITY",
    secure: "Protected identity",
    secureHint: "Your personal information is managed according to your privacy settings.",
    cancel: "Cancel",
  },
  es: {
    back: "Ajustes",
    eyebrow: "CITY IDENTITY SYSTEM",
    title: "Tu identidad.",
    subtitle: "Un perfil que te representa. Construye tu presencia en el universo CITY.",
    preview: "Vista previa del perfil",
    live: "VISTA EN DIRECTO",
    identity: "Información personal",
    identityDesc: "La información principal de tu perfil.",
    displayName: "Nombre visible",
    displayNameHint: "El nombre que verán otros usuarios.",
    username: "Nombre de usuario",
    usernameHint: "De 3 a 30 caracteres: letras, números, puntos y guiones bajos.",
    biography: "Biografía",
    biographyHint: "Preséntate en pocas palabras. Máximo 500 caracteres.",
    avatar: "Foto de perfil",
    avatarDesc: "Una imagen que te representa.",
    changeAvatar: "Cambiar foto",
    chooseAvatar: "Elegir una imagen",
    photoFormat: "JPG, PNG, WebP o AVIF · máximo 8 MB",
    appearance: "Apariencia del perfil",
    appearanceDesc: "Personaliza tu espacio con elementos de CITY Store.",
    cover: "Portada",
    coverDesc: "Tu portada actual",
    store: "Explorar CITY Store",
    coverProtected: "Las portadas están disponibles exclusivamente en CITY Store.",
    privacy: "Privacidad",
    privacyDesc: "Controla quién puede ver tu perfil.",
    public: "Perfil público",
    publicHint: "Otros usuarios pueden consultar tu perfil.",
    private: "Perfil privado",
    privateHint: "Tu perfil solo está disponible para ti.",
    save: "Guardar cambios",
    saving: "Guardando...",
    saved: "Tu perfil se ha actualizado correctamente.",
    loading: "Cargando tu perfil...",
    authError: "Debes iniciar sesión para editar tu perfil.",
    loadError: "No se pudo cargar tu perfil.",
    saveError: "No se pudieron guardar los cambios.",
    usernameError: "Este nombre de usuario ya está en uso.",
    invalidUsername: "Nombre inválido. Usa de 3 a 30 caracteres: letras, números, . o _.",
    required: "El nombre visible y el nombre de usuario son obligatorios.",
    fileError: "Elige una imagen JPG, PNG, WebP o AVIF de hasta 8 MB.",
    uploadError: "No se pudo subir la foto.",
    previewName: "Tu nombre",
    previewBio: "Tu biografía aparecerá aquí.",
    member: "MIEMBRO CITY",
    publicBadge: "PÚBLICO",
    privateBadge: "PRIVADO",
    characters: "caracteres",
    account: "Tu cuenta",
    accountHint: "Tu identidad en la plataforma CITY.",
    storeHint: "Descubre portadas gratuitas y premium en la tienda oficial.",
    saveHint: "Los cambios aparecerán en tu perfil después de guardarlos.",
    noAvatar: "Añadir foto",
    profileStatus: "VISIBILIDAD",
    secure: "Identidad protegida",
    secureHint: "Tu información personal se gestiona según tus ajustes de privacidad.",
    cancel: "Cancelar",
  },
};

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: "user" | "image" | "shield" | "sparkles" | "arrow" | "check" | "lock" | "globe" | "camera" | "edit" | "eye";
  className?: string;
}) {
  const paths: Record<string, React.ReactNode> = {
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.5-4 3-6 7-6s6.5 2 7 6" /></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8.5" cy="9" r="1.5" /><path d="m21 15-5-5L5 20" /></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
    sparkles: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 14 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1L19 14Z" /></>,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    check: <path d="m5 12 4 4L19 6" />,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
    camera: <><path d="M4 8h3l2-3h6l2 3h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" /><circle cx="12" cy="13" r="3" /></>,
    edit: <><path d="m16 4 4 4L9 19l-5 1 1-5L16 4Z" /><path d="m14 6 4 4" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function getExtension(file: File) {
  const extensions: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
  };

  return extensions[file.type];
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
        const { data: authData, error: authError } = await supabase.auth.getUser();

        if (authError || !authData.user) {
          if (active) setError(t.authError);
          return;
        }

        const { data, error: profileError } = await supabase
          .from("profiles")
          .select("id, username, display_name, biography, avatar_url, cover_url, visibility")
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
  }, [locale, t.authError, t.loadError]);

  function handleAvatarChange(file?: File) {
    if (!file) return;

    setError("");
    setSuccess("");

    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];

    if (!validTypes.includes(file.type) || file.size > 8 * 1024 * 1024) {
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

    const { data } = supabase.storage.from("profile-media").getPublicUrl(path);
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
      const { data: authData, error: authError } = await supabase.auth.getUser();

      if (authError || !authData.user || !profile) {
        setError(t.authError);
        return;
      }

      let avatarUrl = profile.avatar_url;

      if (avatarFile) {
        avatarUrl = await uploadAvatar(supabase, authData.user.id, avatarFile);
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
        .select("id, username, display_name, biography, avatar_url, cover_url, visibility")
        .single();

      if (updateError) {
        setError(updateError.code === "23505" ? t.usernameError : t.saveError);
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
      setError(message === "UPLOAD_FAILED" ? t.uploadError : t.saveError);
    } finally {
      setSaving(false);
    }
  }

  const card =
    "rounded-[26px] border border-[var(--line)] bg-[var(--surface)] shadow-[0_12px_40px_rgba(15,23,42,0.045)]";

  const input =
    "mt-2.5 w-full rounded-2xl border border-[var(--line)] bg-[var(--background)] px-4 py-3.5 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted)]/60 hover:border-blue-500/40 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 md:px-8">
        <div className={`${card} p-8`}>
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 animate-pulse rounded-2xl bg-blue-500/10" />
            <div className="flex-1 space-y-3">
              <div className="h-4 w-44 animate-pulse rounded-full bg-[var(--surface-hover)]" />
              <div className="h-3 w-64 max-w-full animate-pulse rounded-full bg-[var(--surface-hover)]" />
            </div>
          </div>
          <p className="mt-6 text-sm text-[var(--muted)]">{t.loading}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 pb-20 pt-5 md:px-8 md:pt-8">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/settings"
          className="group inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-xs font-semibold text-[var(--muted)] transition hover:border-blue-500/40 hover:text-blue-600"
        >
          <span className="transition group-hover:-translate-x-1">←</span>
          {t.back}
        </Link>

        <div className="flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/5 px-3 py-2">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
          <span className="text-[10px] font-bold tracking-[0.18em] text-blue-600">
            CITY IDENTITY
          </span>
        </div>
      </div>

      <header className="relative mb-9 overflow-hidden rounded-[30px] border border-[var(--line)] bg-[var(--surface)] px-6 py-8 md:px-10 md:py-10">
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-blue-500/10" />
        <div className="pointer-events-none absolute -right-8 -top-20 h-56 w-56 rounded-full border border-blue-500/10" />
        <div className="pointer-events-none absolute right-20 top-0 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-4 flex items-center gap-2 text-[10px] font-bold tracking-[0.24em] text-blue-600">
            <Icon name="sparkles" className="h-4 w-4" />
            {t.eyebrow}
          </div>

          <h1 className="text-4xl font-black tracking-[-0.055em] text-[var(--foreground)] md:text-6xl">
            {t.title}
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--muted)] md:text-base">
            {t.subtitle}
          </p>
        </div>

        <div className="relative z-10 mt-7 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--background)] px-3 py-2 text-[10px] font-semibold text-[var(--muted)]">
            <Icon name="shield" className="h-3.5 w-3.5 text-blue-500" />
            {t.secure}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--background)] px-3 py-2 text-[10px] font-semibold text-[var(--muted)]">
            <Icon name="edit" className="h-3.5 w-3.5 text-blue-500" />
            {t.identity}
          </span>
        </div>
      </header>

      {error && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/25 bg-red-500/5 p-4 text-sm text-red-600">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-500/10 font-bold">!</span>
          <p className="pt-1">{error}</p>
        </div>
      )}

      {success && (
        <div role="status" className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 text-sm text-emerald-600">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/10">
            <Icon name="check" className="h-4 w-4" />
          </span>
          <p className="pt-1">{success}</p>
        </div>
      )}

      {!profile ? (
        <section className={`${card} p-8`}>
          <p className="text-sm text-[var(--muted)]">{error || t.loadError}</p>
        </section>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
            <div className="min-w-0 space-y-6">
              {/* Identity */}
              <section className={`${card} overflow-hidden`}>
                <div className="flex items-center gap-4 border-b border-[var(--line)] px-5 py-5 md:px-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600">
                    <Icon name="user" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[var(--foreground)]">{t.identity}</h2>
                    <p className="mt-1 text-xs text-[var(--muted)]">{t.identityDesc}</p>
                  </div>
                  <span className="ml-auto hidden rounded-full bg-[var(--background)] px-3 py-1.5 text-[9px] font-bold tracking-widest text-[var(--muted)] sm:inline-flex">
                    01 / 03
                  </span>
                </div>

                <div className="space-y-6 p-5 md:p-7">
                  <div className="grid gap-5 md:grid-cols-2">
                    <label className="block text-sm font-semibold text-[var(--foreground)]">
                      {t.displayName}
                      <input
                        className={input}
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
                      <div className="mt-2.5 flex items-center rounded-2xl border border-[var(--line)] bg-[var(--background)] px-4 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                        <span className="text-sm font-bold text-blue-600">@</span>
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
                      className={`${input} min-h-36 resize-y leading-7`}
                      value={biography}
                      onChange={(event) => setBiography(event.target.value)}
                      maxLength={500}
                      rows={5}
                      placeholder={t.previewBio}
                    />
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <span className="text-[11px] font-normal text-[var(--muted)]">{t.biographyHint}</span>
                      <span className="shrink-0 text-[11px] font-semibold tabular-nums text-[var(--muted)]">
                        {biography.length}/500
                      </span>
                    </div>
                  </label>
                </div>
              </section>

              {/* Avatar */}
              <section className={`${card} overflow-hidden`}>
                <div className="flex items-center gap-4 border-b border-[var(--line)] px-5 py-5 md:px-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600">
                    <Icon name="camera" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[var(--foreground)]">{t.avatar}</h2>
                    <p className="mt-1 text-xs text-[var(--muted)]">{t.avatarDesc}</p>
                  </div>
                  <span className="ml-auto hidden rounded-full bg-[var(--background)] px-3 py-1.5 text-[9px] font-bold tracking-widest text-[var(--muted)] sm:inline-flex">
                    02 / 03
                  </span>
                </div>

                <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:p-7">
                  <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-[30px] border border-[var(--line)] bg-[var(--background)] shadow-inner">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt={t.avatar} className="h-full w-full object-cover" />
                    ) : (
                      <Icon name="user" className="h-10 w-10 text-[var(--muted)]" />
                    )}
                    <span className="absolute bottom-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-xl border-2 border-[var(--surface)] bg-blue-600 text-white">
                      <Icon name="camera" className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[var(--foreground)]">{t.avatar}</h3>
                    <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{t.photoFormat}</p>
                    <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-xs font-bold text-white shadow-lg shadow-blue-600/15 transition hover:-translate-y-0.5 hover:bg-blue-700">
                      <Icon name="camera" className="h-4 w-4" />
                      {t.chooseAvatar}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="sr-only"
                        onChange={(event) => handleAvatarChange(event.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
              </section>

              {/* Cover / Store */}
              <section className={`${card} overflow-hidden`}>
                <div className="flex items-center gap-4 border-b border-[var(--line)] px-5 py-5 md:px-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600">
                    <Icon name="image" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[var(--foreground)]">{t.appearance}</h2>
                    <p className="mt-1 text-xs text-[var(--muted)]">{t.appearanceDesc}</p>
                  </div>
                </div>

                <div className="p-5 md:p-7">
                  <div className="relative h-36 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#07152e] via-[#102e60] to-[#1d4ed8] md:h-44">
                    {profile.cover_url && (
                      <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url("${profile.cover_url}")` }}
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-[#061329]/65 via-transparent to-blue-500/10" />
                    <div className="absolute -right-8 -top-24 h-64 w-64 rounded-full border border-white/15" />
                    <div className="absolute -right-2 -top-16 h-48 w-48 rounded-full border border-white/15" />
                    <div className="absolute bottom-5 left-5">
                      <p className="text-[9px] font-bold tracking-[0.35em] text-blue-200/80">VICE CITY</p>
                      <p className="mt-1 text-lg font-black tracking-tight text-white">{t.cover}</p>
                    </div>
                    <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-3 py-2 text-[9px] font-bold tracking-widest text-white backdrop-blur-md">
                      <Icon name="shield" className="h-3.5 w-3.5" />
                      CITY STORE
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--foreground)]">{t.coverDesc}</p>
                      <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{t.coverProtected}</p>
                    </div>
                    <Link
                      href="/store"
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-blue-500/25 bg-blue-500/5 px-4 py-3 text-xs font-bold text-blue-600 transition hover:border-blue-500/50 hover:bg-blue-500/10"
                    >
                      {t.store}
                      <Icon name="arrow" className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </section>

              {/* Privacy */}
              <section className={`${card} overflow-hidden`}>
                <div className="flex items-center gap-4 border-b border-[var(--line)] px-5 py-5 md:px-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600">
                    <Icon name="shield" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[var(--foreground)]">{t.privacy}</h2>
                    <p className="mt-1 text-xs text-[var(--muted)]">{t.privacyDesc}</p>
                  </div>
                  <span className="ml-auto hidden rounded-full bg-[var(--background)] px-3 py-1.5 text-[9px] font-bold tracking-widest text-[var(--muted)] sm:inline-flex">
                    03 / 03
                  </span>
                </div>

                <div className="grid gap-3 p-5 md:grid-cols-2 md:p-7">
                  <label className={`flex cursor-pointer gap-4 rounded-2xl border p-4 transition ${visibility === "public" ? "border-blue-500 bg-blue-500/5 ring-2 ring-blue-500/10" : "border-[var(--line)] hover:border-blue-500/40"}`}>
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${visibility === "public" ? "bg-blue-500/10 text-blue-600" : "bg-[var(--background)] text-[var(--muted)]"}`}>
                      <Icon name="globe" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[var(--foreground)]">{t.public}</span>
                        <input type="radio" name="visibility" value="public" checked={visibility === "public"} onChange={() => setVisibility("public")} className="h-4 w-4 accent-blue-600" />
                      </div>
                      <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{t.publicHint}</p>
                    </div>
                  </label>

                  <label className={`flex cursor-pointer gap-4 rounded-2xl border p-4 transition ${visibility === "private" ? "border-blue-500 bg-blue-500/5 ring-2 ring-blue-500/10" : "border-[var(--line)] hover:border-blue-500/40"}`}>
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${visibility === "private" ? "bg-blue-500/10 text-blue-600" : "bg-[var(--background)] text-[var(--muted)]"}`}>
                      <Icon name="lock" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[var(--foreground)]">{t.private}</span>
                        <input type="radio" name="visibility" value="private" checked={visibility === "private"} onChange={() => setVisibility("private")} className="h-4 w-4 accent-blue-600" />
                      </div>
                      <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{t.privateHint}</p>
                    </div>
                  </label>
                </div>
              </section>
            </div>

            {/* Live preview */}
            <aside className="space-y-5 xl:sticky xl:top-6">
              <section className={`${card} overflow-hidden`}>
                <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.2em] text-blue-600">{t.live}</p>
                    <h2 className="mt-1 text-sm font-bold text-[var(--foreground)]">{t.preview}</h2>
                  </div>
                  <span className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-[9px] font-bold tracking-wider text-emerald-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    LIVE
                  </span>
                </div>

                <div className="p-4">
                  <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--background)]">
                    <div className="relative h-32 overflow-hidden bg-gradient-to-br from-[#07152e] via-[#102e60] to-[#1d4ed8]">
                      {profile.cover_url && (
                        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${profile.cover_url}")` }} />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                      <div className="absolute -right-8 -top-16 h-44 w-44 rounded-full border border-white/15" />
                      <div className="absolute bottom-3 left-4 text-[9px] font-bold tracking-[0.3em] text-white/65">VICE CITY</div>
                      <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/25 px-2.5 py-1 text-[8px] font-bold tracking-wider text-white backdrop-blur">
                        {visibility === "public" ? t.publicBadge : t.privateBadge}
                      </span>
                    </div>

                    <div className="px-4 pb-5">
                      <div className="-mt-10 flex items-end justify-between">
                        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-[23px] border-[3px] border-[var(--background)] bg-[var(--surface-hover)] shadow-xl">
                          {avatarPreview ? (
                            <img src={avatarPreview} alt={t.avatar} className="h-full w-full object-cover" />
                          ) : (
                            <span className="text-3xl font-black text-blue-600">
                              {displayName.slice(0, 1).toUpperCase() || "?"}
                            </span>
                          )}
                        </div>
                        <span className="mb-1 rounded-full border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 text-[8px] font-bold tracking-wider text-[var(--muted)]">
                          {t.member}
                        </span>
                      </div>

                      <h3 className="mt-4 break-words text-xl font-black tracking-tight text-[var(--foreground)]">
                        {displayName || t.previewName}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-blue-600">
                        @{username || "username"}
                      </p>
                      <p className="mt-4 min-h-12 whitespace-pre-wrap break-words text-xs leading-6 text-[var(--muted)]">
                        {biography || t.previewBio}
                      </p>

                      <div className="mt-5 border-t border-[var(--line)] pt-4">
                        <div className="flex items-center justify-between text-[9px] font-bold tracking-widest text-[var(--muted)]">
                          <span>{t.profileStatus}</span>
                          <span className="text-blue-600">{visibility === "public" ? t.publicBadge : t.privateBadge}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section className={`${card} p-5`}>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
                    <Icon name="user" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold tracking-widest text-[var(--muted)]">{t.account}</p>
                    <p className="mt-1 truncate text-sm font-bold text-[var(--foreground)]">{displayName || t.previewName}</p>
                  </div>
                </div>
                <div className="mt-4 rounded-xl bg-[var(--background)] p-3">
                  <p className="text-[10px] font-bold tracking-wider text-[var(--muted)]">CITY ID</p>
                  <p className="mt-1 break-all text-sm font-semibold text-blue-600">@{username || "username"}</p>
                </div>
              </section>

              <section className="relative overflow-hidden rounded-[26px] border border-blue-500/20 bg-gradient-to-br from-[#07152e] via-[#102e60] to-[#1d4ed8] p-5 text-white shadow-xl shadow-blue-950/10">
                <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border border-white/10" />
                <div className="relative">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                    <Icon name="shield" className="h-5 w-5 text-blue-200" />
                  </div>
                  <h3 className="mt-5 text-base font-bold">{t.secure}</h3>
                  <p className="mt-2 text-xs leading-6 text-blue-100/75">{t.secureHint}</p>
                  <div className="mt-4 flex items-start gap-2 border-t border-white/10 pt-4 text-[10px] leading-5 text-blue-100/65">
                    <Icon name="lock" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{t.saveHint}</span>
                  </div>
                </div>
              </section>
            </aside>
          </div>

          {/* Save controls */}
          <div className="sticky bottom-3 z-20 mt-7 flex flex-col-reverse gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)]/95 p-3 shadow-[0_15px_50px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="hidden text-xs text-[var(--muted)] md:block">{t.saveHint}</p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Link
                href="/settings"
                className="rounded-xl border border-[var(--line)] px-5 py-3 text-center text-xs font-bold text-[var(--foreground)] transition hover:bg-[var(--surface-hover)]"
              >
                {t.cancel}
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-xs font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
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
          </div>
        </form>
      )}
    </main>
  );
}
