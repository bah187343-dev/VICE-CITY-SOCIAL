"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import "./create.css";

type Category = {
  id: string;
  name: string;
  slug: string;
};

type ListingType = "physical" | "digital" | "service";
type PriceType = "fixed" | "negotiable" | "free";

const copy = {
  fr: {
    eyebrow: "VICE CITY MARKETPLACE",
    title: "Publie ton annonce.",
    subtitle: "Présente ton produit ou ton service à la communauté VICE CITY.",
    back: "Retour au Marketplace",
    basics: "Informations principales",
    titleLabel: "Titre de l'annonce",
    titlePlaceholder: "Ex. : MacBook Pro 14 pouces",
    description: "Description",
    descriptionPlaceholder: "Décris ton produit ou ton service avec précision...",
    type: "Type d'annonce",
    physical: "Produit physique",
    digital: "Produit numérique",
    service: "Service",
    category: "Catégorie",
    categoryPlaceholder: "Choisir une catégorie",
    condition: "État du produit",
    new: "Neuf",
    likeNew: "Comme neuf",
    good: "Bon état",
    used: "Utilisé",
    location: "Localisation",
    city: "Ville",
    country: "Pays",
    pricing: "Prix et disponibilité",
    priceType: "Type de prix",
    fixed: "Prix fixe",
    negotiable: "Prix négociable",
    free: "Gratuit",
    price: "Prix en roubles",
    pricePlaceholder: "Ex. : 15000",
    quantity: "Quantité disponible",
    photos: "Photos de l'annonce",
    photosHint: "JPG, PNG ou WebP. Maximum 6 photos, 10 Mo chacune.",
    remove: "Retirer",
    premium: "VICE CITY PREMIUM est nécessaire pour publier une annonce.",
    premiumButton: "Découvrir Premium",
    publish: "Publier l'annonce",
    publishing: "Publication en cours...",
    save: "Créer mon annonce",
    draft: "Enregistrer le brouillon",
    draftSaved: "Brouillon enregistr\u00e9. Tu pourras le publier plus tard.",
    error: "Une erreur est survenue. Réessaie.",
    login: "Connecte-toi pour publier une annonce.",
    invalidPrice: "Indique un prix valide en roubles.",
    invalidTitle: "Le titre doit contenir entre 3 et 150 caractères.",
    invalidDescription: "La description doit contenir entre 1 et 10 000 caractères.",
    invalidPhotos: "Chaque photo doit être au format JPG, PNG ou WebP et faire au maximum 10 Mo.",
    photoPermission: "Ton annonce a été enregistrée en brouillon, mais les autorisations de stockage des photos ne sont pas encore configurées. Tes informations sont conservées. Réessaie après la configuration des permissions.",
    saved: "Annonce publiée avec succès !",
    noCategories: "Aucune catégorie disponible",
    noCondition: "Sans objet",
    contactInfo: "Les acheteurs te contacteront via la messagerie VICE CITY. Les achats et paiements sont organisés directement entre les membres, hors plateforme.",
    rub: "RUB",
    serviceCondition: "Sans objet pour un service",
  },
  ru: {
    eyebrow: "VICE CITY MARKETPLACE",
    title: "Создай объявление.",
    subtitle: "Представь свой товар или услугу сообществу VICE CITY.",
    back: "Назад в Marketplace",
    basics: "Основная информация",
    titleLabel: "Название объявления",
    titlePlaceholder: "Например: MacBook Pro 14",
    description: "Описание",
    descriptionPlaceholder: "Подробно опиши товар или услугу...",
    type: "Тип объявления",
    physical: "Физический товар",
    digital: "Цифровой товар",
    service: "Услуга",
    category: "Категория",
    categoryPlaceholder: "Выбрать категорию",
    condition: "Состояние товара",
    new: "Новое",
    likeNew: "Как новое",
    good: "Хорошее",
    used: "Б/у",
    location: "Местоположение",
    city: "Город",
    country: "Страна",
    pricing: "Цена и наличие",
    priceType: "Тип цены",
    fixed: "Фиксированная цена",
    negotiable: "Договорная цена",
    free: "Бесплатно",
    price: "Цена в рублях",
    pricePlaceholder: "Например: 15000",
    quantity: "Доступное количество",
    photos: "Фотографии объявления",
    photosHint: "JPG, PNG или WebP. Максимум 6 фото, до 10 МБ каждое.",
    remove: "Удалить",
    premium: "Для публикации объявления необходим VICE CITY PREMIUM.",
    premiumButton: "Открыть Premium",
    publish: "Опубликовать объявление",
    publishing: "Публикация...",
    save: "Создать объявление",
    draft: "\u0421\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u044c \u0447\u0435\u0440\u043d\u043e\u0432\u0438\u043a",
    draftSaved: "\u0427\u0435\u0440\u043d\u043e\u0432\u0438\u043a \u0441\u043e\u0445\u0440\u0430\u043d\u0451\u043d. \u0415\u0433\u043e \u043c\u043e\u0436\u043d\u043e \u043e\u043f\u0443\u0431\u043b\u0438\u043a\u043e\u0432\u0430\u0442\u044c \u043f\u043e\u0437\u0436\u0435.",
    error: "Произошла ошибка. Попробуй ещё раз.",
    login: "Войди в аккаунт, чтобы опубликовать объявление.",
    invalidPrice: "Укажи корректную цену в рублях.",
    invalidTitle: "Название должно содержать от 3 до 150 символов.",
    invalidDescription: "Описание должно содержать от 1 до 10 000 символов.",
    invalidPhotos: "Фото должны быть в формате JPG, PNG или WebP и не превышать 10 МБ.",
    photoPermission: "Объявление сохранено как черновик, но разрешения на загрузку фотографий ещё не настроены. Данные сохранены. Повтори попытку после настройки разрешений.",
    saved: "Объявление успешно опубликовано!",
    noCategories: "Нет доступных категорий",
    noCondition: "Не применимо",
    contactInfo: "Покупатели смогут связаться с тобой через сообщения VICE CITY. Покупка и оплата происходят напрямую между участниками, вне платформы.",
    rub: "RUB",
    serviceCondition: "Не применяется к услугам",
  },
};

export default function MarketplaceCreatePage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const t = copy[locale === "ru" ? "ru" : "fr"];

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [pendingListingId, setPendingListingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [listingType, setListingType] = useState<ListingType>("physical");
  const [categoryId, setCategoryId] = useState("");
  const [condition, setCondition] = useState("new");
  const [priceType, setPriceType] = useState<PriceType>("fixed");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const supabase = createClient();
        const result = await supabase
          .from("marketplace_categories")
          .select("id,name,slug")
          .eq("is_active", true)
          .order("sort_order", { ascending: true });

        if (result.error) throw result.error;
        if (active) setCategories((result.data ?? []) as Category[]);
      } catch {
        if (active) setError(t.error);
      } finally {
        if (active) setLoadingCategories(false);
      }
    }

    void loadCategories();
    return () => { active = false; };
  }, [t.error]);

  function handlePhotos(files: FileList | null) {
    if (!files) return;

    const selected = Array.from(files);
    if (selected.length > 6) {
      setError(t.invalidPhotos);
      return;
    }

    const valid = selected.every((file) =>
      ["image/jpeg", "image/png", "image/webp"].includes(file.type) &&
      file.size <= 10 * 1024 * 1024
    );

    if (!valid) {
      setError(t.invalidPhotos);
      return;
    }

    setError("");
    setPhotos(selected);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const mode = submitter?.value === "draft" ? "draft" : "publish";

    if (title.trim().length < 3 || title.trim().length > 150) {
      setError(t.invalidTitle);
      return;
    }

    if (description.trim().length < 1 || description.trim().length > 10000) {
      setError(t.invalidDescription);
      return;
    }

    const numericPrice = priceType === "fixed" ? Number(price) : 0;

    if (priceType === "fixed" && (!Number.isFinite(numericPrice) || numericPrice <= 0)) {
      setError(t.invalidPrice);
      return;
    }

    const numericQuantity = Math.max(0, Math.floor(Number(quantity) || 0));

    setSubmitting(true);

    try {
      const supabase = createClient();
      const { data: authData, error: authError } = await supabase.auth.getUser();

      if (authError || !authData.user) {
        setError(t.login);
        setSubmitting(false);
        return;
      }

      if (mode === "publish") {
        const premiumResult = await supabase.rpc("user_has_active_premium", {
          target_user: authData.user.id,
        });

        if (premiumResult.error) throw premiumResult.error;

        if (!premiumResult.data) {
          router.push("/store/premium?returnTo=%2Fmarketplace%2Fcreate");
          return;
        }
      }

      let listingId = pendingListingId;

      if (!listingId) {
        const insertResult = await supabase
          .from("marketplace_listings")
          .insert({
            seller_id: authData.user.id,
            category_id: categoryId || null,
            title: title.trim(),
            description: description.trim(),
            listing_type: listingType,
            condition: listingType === "service" ? "not_applicable" : condition,
            price_type: priceType,
            price_minor: Math.round(numericPrice * 100),
            currency: "RUB",
            accepts_vcoins: false,
            price_vcoins: null,
            quantity_available: numericQuantity,
            status: "draft",
            city: city.trim() || null,
            country: country.trim() || null,
          })
          .select("id")
          .single();

        if (insertResult.error) throw insertResult.error;
        listingId = insertResult.data.id;
        setPendingListingId(listingId);
      }

      if (pendingListingId) {
        const updateResult = await supabase
          .from("marketplace_listings")
          .update({
            category_id: categoryId || null,
            title: title.trim(),
            description: description.trim(),
            listing_type: listingType,
            condition: listingType === "service" ? "not_applicable" : condition,
            price_type: priceType,
            price_minor: Math.round(numericPrice * 100),
            currency: "RUB",
            accepts_vcoins: false,
            price_vcoins: null,
            quantity_available: numericQuantity,
            status: "draft",
            city: city.trim() || null,
            country: country.trim() || null,
          })
          .eq("id", listingId)
          .eq("seller_id", authData.user.id);

        if (updateResult.error) throw updateResult.error;
      }

      if (mode === "draft") {
        setNotice(t.draftSaved);
        return;
      }
      if (photos.length > 0) {
        const mediaRows = [];

        for (let index = 0; index < photos.length; index += 1) {
          const file = photos[index];
          const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
          const path = `${authData.user.id}/${listingId}/${index + 1}-${safeName}`;

          const uploadResult = await supabase.storage
            .from("marketplace")
            .upload(path, file, {
              contentType: file.type,
              upsert: true,
            });

          if (uploadResult.error) {
            throw new Error("STORAGE_PERMISSION");
          }

          const { data: publicData } = supabase.storage
            .from("marketplace")
            .getPublicUrl(uploadResult.data.path);

          mediaRows.push({
            listing_id: listingId,
            media_type: "image",
            asset_url: publicData.publicUrl,
            thumbnail_url: publicData.publicUrl,
            sort_order: index,
          });
        }

        const mediaResult = await supabase
          .from("marketplace_listing_media")
          .insert(mediaRows);

        if (mediaResult.error) throw new Error("STORAGE_PERMISSION");
      }

      const publishResult = await supabase
        .from("marketplace_listings")
        .update({
          status: "published",
          published_at: new Date().toISOString(),
          currency: "RUB",
          accepts_vcoins: false,
          price_vcoins: null,
        })
        .eq("id", listingId)
        .eq("seller_id", authData.user.id);

      if (publishResult.error) throw publishResult.error;

      setPendingListingId(null);
      router.push(`/marketplace/${listingId}`);
      router.refresh();
    } catch (caught) {
      if (caught instanceof Error && caught.message === "STORAGE_PERMISSION") {
        setError(t.photoPermission);
      } else {
        setError(t.error);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="vc-market market-create">
      <div className="market-create-top">
        <Link href="/marketplace" className="market-create-back">← {t.back}</Link>
        <span className="market-create-eyebrow">{t.eyebrow}</span>
      </div>

      <header className="market-create-hero">
        <div>
          <span className="market-create-kicker">01 / PUBLISH</span>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>
        <div className="market-create-emblem" aria-hidden="true">
          <span>VC</span>
          <strong>MARKET</strong>
        </div>
      </header>

      <form className="market-create-form" onSubmit={handleSubmit}>
        <section className="market-form-section">
          <div className="market-form-heading">
            <span>01</span>
            <div><h2>{t.basics}</h2><p>{t.eyebrow}</p></div>
          </div>

          <label className="market-field">
            <span>{t.titleLabel} *</span>
            <input
              required
              minLength={3}
              maxLength={150}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t.titlePlaceholder}
            />
          </label>

          <label className="market-field">
            <span>{t.description} *</span>
            <textarea
              required
              minLength={1}
              maxLength={10000}
              rows={7}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={t.descriptionPlaceholder}
            />
            <small>{description.length}/10000</small>
          </label>

          <div className="market-field">
            <span>{t.type} *</span>
            <div className="market-choice-grid">
              {([
                ["physical", t.physical],
                ["digital", t.digital],
                ["service", t.service],
              ] as const).map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  className={listingType === value ? "selected" : ""}
                  onClick={() => setListingType(value)}
                >
                  <span>{value === "physical" ? "◇" : value === "digital" ? "▧" : "✦"}</span>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="market-field">
            <span>{t.category}</span>
            <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
              <option value="">{loadingCategories ? "..." : t.categoryPlaceholder}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            {!loadingCategories && categories.length === 0 && <small>{t.noCategories}</small>}
          </label>

          {listingType !== "service" && (
            <label className="market-field">
              <span>{t.condition}</span>
              <select value={condition} onChange={(event) => setCondition(event.target.value)}>
                <option value="new">{t.new}</option>
                <option value="like_new">{t.likeNew}</option>
                <option value="good">{t.good}</option>
                <option value="used">{t.used}</option>
              </select>
            </label>
          )}
        </section>

        <section className="market-form-section">
          <div className="market-form-heading">
            <span>02</span>
            <div><h2>{t.location}</h2><p>VICE CITY / LOCATION</p></div>
          </div>
          <div className="market-form-two">
            <label className="market-field">
              <span>{t.city}</span>
              <input value={city} onChange={(event) => setCity(event.target.value)} maxLength={120} />
            </label>
            <label className="market-field">
              <span>{t.country}</span>
              <input value={country} onChange={(event) => setCountry(event.target.value)} maxLength={120} />
            </label>
          </div>
        </section>

        <section className="market-form-section">
          <div className="market-form-heading">
            <span>03</span>
            <div><h2>{t.pricing}</h2><p>RUB / RUSSIAN RUBLE</p></div>
          </div>

          <div className="market-field">
            <span>{t.priceType} *</span>
            <div className="market-choice-grid market-price-choices">
              {([
                ["fixed", t.fixed],
                ["negotiable", t.negotiable],
                ["free", t.free],
              ] as const).map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  className={priceType === value ? "selected" : ""}
                  onClick={() => setPriceType(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {priceType === "fixed" && (
            <label className="market-field">
              <span>{t.price} *</span>
              <div className="market-price-input">
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder={t.pricePlaceholder}
                />
                <strong>₽</strong>
              </div>
            </label>
          )}

          <label className="market-field market-quantity-field">
            <span>{t.quantity}</span>
            <input
              type="number"
              min="0"
              step="1"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
            />
          </label>

          <p className="market-contact-notice">ⓘ {t.contactInfo}</p>
        </section>

        <section className="market-form-section">
          <div className="market-form-heading">
            <span>04</span>
            <div><h2>{t.photos}</h2><p>IMAGE GALLERY</p></div>
          </div>

          <label className="market-upload-zone">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(event) => handlePhotos(event.target.files)}
            />
            <span className="market-upload-icon">＋</span>
            <strong>{t.photos}</strong>
            <small>{t.photosHint}</small>
          </label>

          {photos.length > 0 && (
            <div className="market-selected-files">
              {photos.map((file, index) => (
                <div key={`${file.name}-${index}`}>
                  <span>{file.name}</span>
                  <button
                    type="button"
                    onClick={() => setPhotos((current) => current.filter((_, i) => i !== index))}
                  >
                    {t.remove}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {notice && <div className="market-create-notice" role="status">{notice}</div>}
        {error && <div className="market-create-error" role="alert">{error}</div>}

        <div className="market-create-submit">
          <div>
            <strong>VICE CITY PREMIUM</strong>
            <p>{t.premium}</p>
            <Link href="/store/premium">{t.premiumButton} ↗</Link>
          </div>
            <button type="submit" name="intent" value="publish" disabled={submitting}>
            {submitting ? t.publishing : t.publish}
            <span aria-hidden="true">↗</span>
          </button>

          <button
            type="submit"
            name="intent"
            value="draft"
            className="market-create-draft-button"
            disabled={submitting}
          >
            {t.draft}
          </button>
        </div>
      </form>
    </main>
  );
}