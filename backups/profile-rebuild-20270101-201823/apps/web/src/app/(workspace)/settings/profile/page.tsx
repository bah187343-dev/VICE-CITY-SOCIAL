"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import "./profile.css";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";

type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  biography: string | null;
  avatar_url: string | null;
  is_verified: boolean;
};

const translations = {
  fr: {
    title: "Paramètres du profil",
    subtitle: "Personnalise les informations de ton compte.",
    photo: "Photo de profil",
    change: "Choisir une photo",
    upload: "Enregistrer la photo",
    uploading: "Envoi en cours...",
    formats: "JPG, PNG, WEBP ou AVIF · 7 Mo maximum",
    name: "Nom affiché",
    username: "Nom d'utilisateur",
    bio: "Biographie",
    save: "Enregistrer les modifications",
    saving: "Enregistrement...",
    verified: "Compte vérifié",
    verifiedInfo: "Cette certification est gérée par l'administration.",
    cover: "Bannière du profil",
    coverInfo: "Les bannières sont disponibles exclusivement dans la CITY Store.",
    success: "Photo de profil mise à jour !",
    saved: "Profil mis à jour !",
    loading: "Chargement du profil...",
    error: "Une erreur est survenue.",
    invalid: "Format d'image non accepté.",
    large: "L'image ne doit pas dépasser 7 Mo.",
    usernameError: "Le pseudo doit contenir 3 à 24 caractères : lettres, chiffres et underscores.",
    noProfile: "Profil introuvable.",
  },
  ru: {
    title: "Настройки профиля",
    subtitle: "Настрой информацию своего аккаунта.",
    photo: "Фото профиля",
    change: "Выбрать фотографию",
    upload: "Сохранить фотографию",
    uploading: "Загрузка...",
    formats: "JPG, PNG, WEBP или AVIF · максимум 7 МБ",
    name: "Отображаемое имя",
    username: "Имя пользователя",
    bio: "О себе",
    save: "Сохранить изменения",
    saving: "Сохранение...",
    verified: "Подтверждённый аккаунт",
    verifiedInfo: "Статус подтверждения управляется администрацией.",
    cover: "Обложка профиля",
    coverInfo: "Обложки доступны исключительно в CITY Store.",
    success: "Фото профиля обновлено!",
    saved: "Профиль обновлён!",
    loading: "Загрузка профиля...",
    error: "Произошла ошибка.",
    invalid: "Неподдерживаемый формат изображения.",
    large: "Размер изображения не должен превышать 7 МБ.",
    usernameError: "Имя пользователя должно содержать 3–24 символа: буквы, цифры и подчёркивания.",
    noProfile: "Профиль не найден.",
  },
};

export default function ProfileSettingsPage() {
  const supabase = createClient();
  const fileInput = useRef<HTMLInputElement>(null);

  const { locale } = useLanguage();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [biography, setBiography] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const t = translations[locale];

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);
useEffect(() => {
    let active = true;

    async function loadProfile() {
      setLoading(true);

      const { data: authData, error: authError } = await supabase.auth.getUser();

      if (authError || !authData.user) {
        window.location.href = "/login";
        return;
      }

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("id, username, display_name, biography, avatar_url, is_verified")
        .eq("id", authData.user.id)
        .maybeSingle();

      if (!active) return;

      if (profileError || !data) {
        setError(t.noProfile);
        setLoading(false);
        return;
      }

      const current = data as Profile;
      setProfile(current);
      setDisplayName(current.display_name || "");
      setUsername(current.username || "");
      setBiography(current.biography || "");
      setAvatarUrl(current.avatar_url || "");
      setLoading(false);
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [supabase, t.noProfile]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setError("");
    setMessage("");

    const file = event.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];

    if (!allowed.includes(file.type)) {
      setError(t.invalid);
      event.target.value = "";
      return;
    }

    if (file.size > 7 * 1024 * 1024) {
      setError(t.large);
      event.target.value = "";
      return;
    }

    setPreviewUrl(URL.createObjectURL(file));
    setSelectedFile(file);
  }

  async function uploadAvatar() {
    if (!selectedFile || !profile) return;

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();

      if (authError || !authData.user || authData.user.id !== profile.id) {
        throw new Error("Session utilisateur invalide.");
      }

      const extension = selectedFile.type === "image/jpeg"
        ? "jpg"
        : selectedFile.type.split("/")[1];

      const filePath = `${authData.user.id}/avatar-${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("profile-media")
        .upload(filePath, selectedFile, {
          cacheControl: "3600",
          contentType: selectedFile.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from("profile-media")
        .getPublicUrl(filePath);

      const publicUrl = publicData.publicUrl;

      const { data: updated, error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("id", authData.user.id)
        .select("id")
        .maybeSingle();

      if (updateError) throw updateError;
      if (!updated) throw new Error("Impossible de mettre à jour le profil.");

      setAvatarUrl(publicUrl);
      setProfile({ ...profile, avatar_url: publicUrl });
      setSelectedFile(null);
      setPreviewUrl("");
      if (fileInput.current) fileInput.current.value = "";
      setMessage(t.success);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    } finally {
      setUploading(false);
    }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;

    setSaving(true);
    setError("");
    setMessage("");

    const normalizedUsername = username.trim().toLowerCase();

    if (!/^[a-zA-Z0-9_]{3,24}$/.test(normalizedUsername)) {
      setError(t.usernameError);
      setSaving(false);
      return;
    }

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();

      if (authError || !authData.user || authData.user.id !== profile.id) {
        throw new Error("Session utilisateur invalide.");
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          display_name: displayName.trim(),
          username: normalizedUsername,
          biography: biography.trim(),
        })
        .eq("id", authData.user.id);

      if (updateError) throw updateError;

      setUsername(normalizedUsername);
      setProfile({
        ...profile,
        display_name: displayName.trim(),
        username: normalizedUsername,
        biography: biography.trim(),
      });

      setMessage(t.saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <main className="profile-settings"><p>{t.loading}</p></main>;
  }

  if (!profile) {
    return <main className="profile-settings"><p>{error || t.noProfile}</p></main>;
  }

  const displayedAvatar = previewUrl || avatarUrl;

  return (
    <main className="profile-settings">
      <header className="settings-heading">
        <div>
          <span className="settings-eyebrow">VICE CITY / ACCOUNT</span>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>
      </header>

      <section className="settings-card avatar-settings">
        <div className="avatar-preview">
          {displayedAvatar ? (
            <div
              className="avatar-image"
              style={{ backgroundImage: `url("${displayedAvatar}")` }}
            />
          ) : (
            <div className="avatar-placeholder">
              {(displayName || username || "V").charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div className="avatar-content">
          <h2>{t.photo}</h2>
          <p>{t.formats}</p>

          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleFileChange}
            hidden
          />

          <div className="avatar-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
            >
              {t.change}
            </button>

            {selectedFile && (
              <button
                type="button"
                className="primary-button"
                onClick={uploadAvatar}
                disabled={uploading}
              >
                {uploading ? t.uploading : t.upload}
              </button>
            )}
          </div>
        </div>
      </section>

      {message && <div className="settings-message success-message">{message}</div>}
      {error && <div className="settings-message error-message">{error}</div>}

      <form className="settings-card settings-form" onSubmit={saveProfile}>
        <div className="form-section-heading">
          <h2>{locale === "fr" ? "Informations personnelles" : "Личная информация"}</h2>
        </div>

        <label>
          <span>{t.name}</span>
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            maxLength={60}
          />
        </label>

        <label>
          <span>{t.username}</span>
          <div className="username-input">
            <span>@</span>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              minLength={3}
              maxLength={24}
            />
          </div>
        </label>

        <label>
          <span>{t.bio}</span>
          <textarea
            value={biography}
            onChange={(event) => setBiography(event.target.value)}
            maxLength={300}
            rows={4}
          />
          <small>{biography.length}/300</small>
        </label>

        <button className="primary-button save-profile-button" type="submit" disabled={saving}>
          {saving ? t.saving : t.save}
        </button>
      </form>

      <section className="settings-card information-card">
        <div className="verified-row">
          <div>
            <h2>{t.verified}</h2>
            <p>{t.verifiedInfo}</p>
          </div>
          <span className={profile.is_verified ? "verified-status active" : "verified-status"}>
            {profile.is_verified ? "✓ Verified" : "—"}
          </span>
        </div>
      </section>

      <section className="settings-card information-card">
        <h2>{t.cover}</h2>
        <p>{t.coverInfo}</p>
      </section>
    </main>
  );
}
