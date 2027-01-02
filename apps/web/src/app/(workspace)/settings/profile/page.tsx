"use client";

import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Check, ImagePlus, LoaderCircle, LockKeyhole, Save, ShoppingBag, Sparkles, Upload, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import { ProfileHeader, type EquippedCosmetic } from "@/components/profile/ProfileHeader";
import "./profile.css";
import "../../profile/profile-public.css";

type Profile = {
  id: string;
  created_at: string | null;
  username: string;
  display_name: string | null;
  biography: string | null;
  avatar_url: string | null;
  is_verified: boolean | null;
};

type StoreItem = {
  id: string;
  item_type: string;
  name: string;
  slug: string;
  description: string | null;
  asset_url: string | null;
  preview_url: string | null;
  metadata: Record<string, unknown> | null;
};

type InventoryEntry = { id: string; item_id: string; city_store_items: StoreItem | StoreItem[] | null };

type StoreRelation<T> = T | T[] | null;

type EquippedQueryRow = {
  slot: string;
  city_store_inventory: StoreRelation<{
    city_store_items: StoreRelation<StoreItem>;
  }>;
};

type StoreDataClient = {
  from: (table: string) => {
    select: (columns: string) => {
      eq: (column: string, value: string) => PromiseLike<{
        data: unknown;
        error: unknown;
      }>;
    };
  };
  rpc: (
    functionName: string,
    args: Record<string, string>
  ) => PromiseLike<{ data: unknown; error: unknown }>;
};

const text = {
  fr: {
    eyebrow: "Identité CITY",
    title: "Personnalise ton profil",
    intro: "Façonne ton identité avec les éléments que tu as obtenus dans le CITY STORE.",
    avatar: "Photo de profil",
    avatarHint: "JPG, PNG, WebP ou AVIF — 7 Mo maximum.",
    changeAvatar: "Changer la photo",
    displayName: "Nom affiché",
    username: "Nom d’utilisateur",
    bio: "Biographie",
    bioPlaceholder: "Présente-toi à la CITY…",
    save: "Enregistrer les modifications",
    saving: "Enregistrement…",
    verified: "Certification officielle",
    verifiedHint: "La certification est attribuée exclusivement par l’administration.",
    verifiedYes: "Profil certifié",
    verifiedNo: "Non certifié",
    cosmetics: "Mon équipement CITY STORE",
    cosmeticsHint: "Équipe les objets que tu possèdes. Ils seront visibles sur ton profil public.",
    empty: "Aucun objet dans cette catégorie.",
    equip: "Équiper",
    equipped: "Équipé",
    cover: "Couverture",
    avatar_frame: "Cadres d’avatar",
    badge: "Badges",
    theme: "Thèmes",
    effect: "Effets",
    loading: "Chargement de ton profil…",
    noProfile: "Impossible de charger ton profil.",
    saved: "Profil mis à jour.",
    uploadError: "Le téléversement a échoué.",
    saveError: "Impossible d’enregistrer les modifications.",
    equipError: "Impossible d’équiper cet objet.",
    invalidUsername: "Le nom d’utilisateur doit contenir 3 à 24 caractères : lettres, chiffres ou _.",
    fileTooLarge: "La photo ne doit pas dépasser 7 Mo.",
    invalidFile: "Format non pris en charge.",
    store: "Découvrir le CITY STORE",
    requiredCover: "Une couverture doit toujours être équipée.",
    retry: "Réessayer",
  },
  ru: {
    eyebrow: "Идентичность CITY",
    title: "Настрой свой профиль",
    intro: "Создай свой стиль с помощью предметов, полученных в CITY STORE.",
    avatar: "Фото профиля",
    avatarHint: "JPG, PNG, WebP или AVIF — максимум 7 МБ.",
    changeAvatar: "Изменить фото",
    displayName: "Отображаемое имя",
    username: "Имя пользователя",
    bio: "О себе",
    bioPlaceholder: "Расскажи о себе в CITY…",
    save: "Сохранить изменения",
    saving: "Сохранение…",
    verified: "Официальная отметка",
    verifiedHint: "Отметка выдаётся только администрацией.",
    verifiedYes: "Профиль подтверждён",
    verifiedNo: "Нет подтверждения",
    cosmetics: "Моя экипировка CITY STORE",
    cosmeticsHint: "Надевай принадлежащие тебе предметы. Они будут видны в публичном профиле.",
    empty: "В этой категории пока нет предметов.",
    equip: "Надеть",
    equipped: "Надето",
    cover: "Обложка",
    avatar_frame: "Рамки аватара",
    badge: "Значки",
    theme: "Темы",
    effect: "Эффекты",
    loading: "Загрузка профиля…",
    noProfile: "Не удалось загрузить профиль.",
    saved: "Профиль обновлён.",
    uploadError: "Не удалось загрузить фото.",
    saveError: "Не удалось сохранить изменения.",
    equipError: "Не удалось надеть предмет.",
    invalidUsername: "Имя пользователя должно содержать 3–24 символа: буквы, цифры или _.",
    fileTooLarge: "Размер фото не должен превышать 7 МБ.",
    invalidFile: "Неподдерживаемый формат.",
    store: "Открыть CITY STORE",
    requiredCover: "Обложка должна быть всегда выбрана.",
    retry: "Повторить",
  },
} as const;

const categories = ["cover", "avatar_frame", "badge", "theme", "effect"] as const;
type Category = typeof categories[number];

export default function ProfileSettingsPage() {
  const { locale } = useLanguage();
  const t = text[locale === "ru" ? "ru" : "fr"];
  const supabase = useMemo(() => createClient(), []);
  const storeDb = supabase as unknown as StoreDataClient;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [biography, setBiography] = useState("");
  const [inventory, setInventory] = useState<InventoryEntry[]>([]);
  const [equipped, setEquipped] = useState<EquippedCosmetic[]>([]);
  const [activeCategory, setActiveCategory] = useState<Category>("cover");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [equipping, setEquipping] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      setError(t.noProfile);
      setLoading(false);
      return;
    }


    const [{ data: row, error: profileError }, { data: items }, { data: worn }] = await Promise.all([
      supabase.from("profiles").select("id, username, display_name, biography, avatar_url, is_verified, created_at").eq("id", auth.user.id).maybeSingle(),
      storeDb.from("city_store_inventory")
        .select("id, item_id, city_store_items(id, item_type, name, slug, description, asset_url, preview_url, metadata)")
        .eq("user_id", auth.user.id),
      storeDb.from("city_store_equipped")
        .select("slot, city_store_inventory(city_store_items(id, item_type, name, slug, description, asset_url, preview_url, metadata))")
        .eq("user_id", auth.user.id),
    ]);

    if (profileError || !row) {
      setError(t.noProfile);
      setLoading(false);
      return;
    }

    const p = row as Profile;
    setProfile(p);
    setDisplayName(p.display_name ?? "");
    setUsername(p.username ?? "");
    setBiography(p.biography ?? "");
    setInventory(Array.isArray(items) ? items as InventoryEntry[] : []);

    const wornRows = Array.isArray(worn) ? worn as EquippedQueryRow[] : [];
    const normalized: EquippedCosmetic[] = wornRows.flatMap((entry) => {
      const inventoryRow = Array.isArray(entry.city_store_inventory)
        ? entry.city_store_inventory[0]
        : entry.city_store_inventory;

      const item = Array.isArray(inventoryRow?.city_store_items)
        ? inventoryRow.city_store_items[0]
        : inventoryRow?.city_store_items;

      return item ? [{ ...item, slot: entry.slot, item_type: item.item_type }] : [];
    });
    setEquipped(normalized);
    setLoading(false);
  }, [supabase, storeDb, t.noProfile]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return load();
    });
    return () => { active = false; };
  }, [load]);

  async function uploadAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !profile) return;
    setNotice("");
    setError("");
    if (file.size > 7 * 1024 * 1024) { setError(t.fileTooLarge); return; }
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) { setError(t.invalidFile); return; }

    setUploading(true);
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${profile.id}/avatar-${Date.now()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from("profile-media").upload(path, file, { upsert: true, contentType: file.type });
    if (uploadError) { setError(t.uploadError); setUploading(false); return; }
    const { data: publicUrl } = supabase.storage.from("profile-media").getPublicUrl(path);
    const { error: updateError } = await supabase.from("profiles").update({ avatar_url: publicUrl.publicUrl }).eq("id", profile.id);
    if (updateError) setError(t.uploadError);
    else {
      setProfile({ ...profile, avatar_url: publicUrl.publicUrl });
      setNotice(t.saved);
    }
    setUploading(false);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    setNotice("");
    setError("");
    const cleanUsername = username.trim();
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(cleanUsername)) { setError(t.invalidUsername); return; }

    setSaving(true);
    const { error: updateError } = await supabase.from("profiles").update({
      display_name: displayName.trim(),
      username: cleanUsername,
      biography: biography.trim(),
    }).eq("id", profile.id);
    if (updateError) setError(updateError.message);
    else {
      setProfile({ ...profile, display_name: displayName.trim(), username: cleanUsername, biography: biography.trim() });
      setNotice(t.saved);
    }
    setSaving(false);
  }

  async function equip(entry: InventoryEntry) {
    setError("");
    setNotice("");
    setEquipping(entry.id);
    const { error: equipError } = await storeDb.rpc("equip_city_store_item", { target_inventory_id: entry.id });
    if (equipError) setError(t.equipError);
    else {
      setNotice(t.equipped);
      await load();
    }
    setEquipping(null);
  }

  const owned = inventory.flatMap((entry) => {
    const item = Array.isArray(entry.city_store_items) ? entry.city_store_items[0] : entry.city_store_items;
    return item && item.item_type === activeCategory ? [{ entry, item }] : [];
  });

  if (loading) return <main className="vc-settings-page"><div className="vc-settings-loading"><LoaderCircle className="spin" />{t.loading}</div></main>;

  return (
    <main className="vc-settings-page">
      <header className="vc-settings-heading">
        <span className="vc-settings-eyebrow"><Sparkles size={15} />{t.eyebrow}</span>
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
      </header>

      {profile && (
        <section className="vc-settings-profile-preview">
          <div className="vc-settings-profile-preview-heading">
            <span className="vc-settings-eyebrow">
              <Sparkles size={15} />
              {locale === "ru" ? "\u041f\u0440\u0435\u0434\u043f\u0440\u043e\u0441\u043c\u043e\u0442\u0440 \u043f\u0440\u043e\u0444\u0438\u043b\u044f" : "APERÇU DE TON PROFIL"}
            </span>
            <p>
              {locale === "ru"
                ? "\u0422\u0430\u043a \u0432\u0430\u0448 \u043f\u0440\u043e\u0444\u0438\u043b\u044c \u0432\u0438\u0434\u044f\u0442 \u0434\u0440\u0443\u0433\u0438\u0435."
                : "Voici exactement comment les autres voient ton profil."}
            </p>
          </div>

          <ProfileHeader
            displayName={displayName.trim() || profile.display_name || "VICE CITY"}
            username={username.trim() || profile.username}
            biography={biography.trim() || null}
            avatarUrl={profile.avatar_url}
            coverUrl={null}
            isVerified={Boolean(profile.is_verified)}
            createdAt={profile.created_at || new Date().toISOString()}
            locale={locale === "ru" ? "ru" : "fr"}
            cosmetics={equipped}
          />
        </section>
      )}
      {error && <div className="vc-settings-alert error" role="alert">{error}</div>}
      {notice && <div className="vc-settings-alert success" role="status"><Check size={16} />{notice}</div>}

      <form className="vc-settings-card vc-settings-form" onSubmit={saveProfile}>
        <div className="vc-settings-card-heading"><UserRound /><div><h2>{t.avatar}</h2><p>{t.avatarHint}</p></div></div>
        <div className="vc-settings-avatar-row">
          <div className="vc-settings-avatar">
            {profile?.avatar_url ? <Image src={profile.avatar_url} alt="" fill sizes="88px" unoptimized /> : <UserRound size={34} />}
          </div>
          <label className="vc-settings-button secondary">
            {uploading ? <LoaderCircle className="spin" size={17} /> : <Upload size={17} />}{t.changeAvatar}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={uploadAvatar} disabled={uploading} />
          </label>
        </div>

        <div className="vc-settings-fields">
          <label><span>{t.displayName}</span><input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={60} /></label>
          <label><span>{t.username}</span><div className="vc-settings-username"><b>@</b><input value={username} onChange={(e) => setUsername(e.target.value)} maxLength={24} /></div></label>
          <label className="full"><span>{t.bio}</span><textarea value={biography} onChange={(e) => setBiography(e.target.value)} rows={4} maxLength={300} placeholder={t.bioPlaceholder} /></label>
        </div>

        <div className="vc-settings-verified">
          <div className="vc-settings-verified-icon"><BadgeCheck size={21} /></div>
          <div><strong>{t.verified}</strong><p>{t.verifiedHint}</p></div>
          <span className={profile?.is_verified ? "verified" : ""}>{profile?.is_verified ? t.verifiedYes : t.verifiedNo}</span>
        </div>

        <div className="vc-settings-form-footer">
          <button type="submit" className="vc-settings-button primary" disabled={saving}>
            {saving ? <LoaderCircle className="spin" size={17} /> : <Save size={17} />}{saving ? t.saving : t.save}
          </button>
        </div>
      </form>

      <section className="vc-settings-card vc-cosmetics-card">
        <div className="vc-settings-card-heading"><ShoppingBag /><div><h2>{t.cosmetics}</h2><p>{t.cosmeticsHint}</p></div></div>
        <div className="vc-cosmetic-tabs">
          {categories.map((category) => <button key={category} className={activeCategory === category ? "active" : ""} onClick={() => setActiveCategory(category)} type="button">{t[category]}</button>)}
        </div>
        {owned.length === 0 ? (
          <div className="vc-cosmetic-empty"><ImagePlus size={27} /><p>{t.empty}</p><Link href="/store"><ShoppingBag size={16} />{t.store}</Link></div>
        ) : (
          <div className="vc-cosmetic-grid">
            {owned.map(({ entry, item }) => {
              const isEquipped = equipped.some((cosmetic) => cosmetic.slug === item.slug);
              const imageUrl = item.preview_url || item.asset_url;
              return (
                <article className={`vc-cosmetic-item ${isEquipped ? "is-equipped" : ""}`} key={entry.id}>
                  <div className="vc-cosmetic-preview">
                    {imageUrl ? <Image src={imageUrl} alt={item.name} fill sizes="(max-width: 700px) 40vw, 180px" unoptimized /> : <Sparkles size={32} />}
                    {isEquipped && <span className="vc-cosmetic-check"><Check size={14} /></span>}
                  </div>
                  <div className="vc-cosmetic-item-info"><strong>{item.name}</strong><span>{item.description || item.slug}</span></div>
                  <button type="button" className={`vc-cosmetic-equip ${isEquipped ? "active" : ""}`} disabled={isEquipped || equipping === entry.id} onClick={() => void equip(entry)}>
                    {equipping === entry.id ? <LoaderCircle className="spin" size={15} /> : isEquipped ? <Check size={15} /> : <Sparkles size={15} />}
                    {isEquipped ? t.equipped : t.equip}
                  </button>
                </article>
              );
            })}
          </div>
        )}
        <p className="vc-cosmetic-note"><LockKeyhole size={14} />{t.requiredCover}</p>
      </section>
    </main>
  );
}
