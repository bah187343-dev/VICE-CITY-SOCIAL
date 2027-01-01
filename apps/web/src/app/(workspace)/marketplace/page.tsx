"use client";
import { useLanguage } from "@/components/LanguageProvider";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "./marketplace.css";

type Listing = {
  id: string;
  seller_id: string;
  category_id: string | null;
  title: string;
  description: string;
  listing_type: string;
  condition: string | null;
  price_type: string;
  price_minor: number;
  currency: string;
  accepts_vcoins: boolean;
  price_vcoins: number | null;
  city: string | null;
  country: string | null;
  published_at: string | null;
  created_at: string;
};

type Category = {
  id: string;
  name: string;
  slug: string;
};

const categoryNames: Record<string, { fr: string; ru: string }> = {
  electronics: { fr: "Électronique", ru: "Электроника" },
  "phones-accessories": { fr: "Téléphones et accessoires", ru: "Телефоны и аксессуары" },
  computers: { fr: "Informatique", ru: "Компьютеры и техника" },
  fashion: { fr: "Mode et vêtements", ru: "Одежда и мода" },
  "home-decoration": { fr: "Maison et décoration", ru: "Дом и интерьер" },
  "beauty-care": { fr: "Beauté et soins", ru: "Красота и уход" },
  "sports-leisure": { fr: "Sports et loisirs", ru: "Спорт и отдых" },
  vehicles: { fr: "Véhicules", ru: "Транспорт" },
  "education-courses": { fr: "Éducation et cours", ru: "Образование и курсы" },
  "professional-services": { fr: "Services professionnels", ru: "Профессиональные услуги" },
  "other-services": { fr: "Services divers", ru: "Другие услуги" },
  "digital-products": { fr: "Produits numériques", ru: "Цифровые товары" },
};

function getCategoryLabel(category: Category, locale: "fr" | "ru") {
  return categoryNames[category.slug]?.[locale] ?? category.name;
}

type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
};

type Media = {
  id: string;
  listing_id: string;
  asset_url: string;
  thumbnail_url: string | null;
  media_type: string;
};

const copy = {
  fr: {
    eyebrow: "VICE CITY MARKETPLACE",
    publish: "Publier une annonce",
    title: "Le marché de ta communauté.",
    subtitle: "Découvre des produits, des services et des opportunités proposés par les membres de VICE CITY.",
    search: "Rechercher un produit, un service...",
    all: "Tout",
    physical: "Produits physiques",
    digital: "Produits numériques",
    service: "Services",
    categories: "Catégories",
    results: "annonces disponibles",
    empty: "Aucune annonce trouvée.",
    emptyHint: "Essaie un autre mot-clé ou une autre catégorie.",
    loading: "Chargement des annonces...",
    error: "Impossible de charger les annonces pour le moment.",
    seller: "Vendeur",
    contact: "Voir le profil",
    negotiable: "Prix négociable",
    free: "Gratuit",
    vcoins: "V-Coins acceptés",
    location: "Localisation non précisée",
    published: "Publié le",
    condition: "État",
    physicalLabel: "Produit physique",
    digitalLabel: "Produit numérique",
    serviceLabel: "Service",
    introLabel: "Espace communautaire",
    noImage: "Aucune image disponible",
    premium: "Publication réservée aux membres Premium",
  },
  ru: {
    eyebrow: "VICE CITY MARKETPLACE",
    publish: "Создать объявление",
    title: "Рынок твоего сообщества.",
    subtitle: "Открывай товары, услуги и возможности от участников VICE CITY.",
    search: "Поиск товара или услуги...",
    all: "Все",
    physical: "Физические товары",
    digital: "Цифровые товары",
    service: "Услуги",
    categories: "Категории",
    results: "объявлений",
    empty: "Объявлений не найдено.",
    emptyHint: "Попробуй изменить запрос или категорию.",
    loading: "Загрузка объявлений...",
    error: "Не удалось загрузить объявления.",
    seller: "Продавец",
    contact: "Открыть профиль",
    negotiable: "Цена договорная",
    free: "Бесплатно",
    vcoins: "Принимаются V-Coins",
    location: "Местоположение не указано",
    published: "Опубликовано",
    condition: "Состояние",
    physicalLabel: "Физический товар",
    digitalLabel: "Цифровой товар",
    serviceLabel: "Услуга",
    introLabel: "Сообщество",
    noImage: "Изображение отсутствует",
    premium: "Публикация доступна участникам Premium",
  },
};

function formatPrice(value: number, currency: string, locale: string) {
  if (!value) return locale === "ru" ? "Бесплатно" : "Gratuit";
  try {
    return new Intl.NumberFormat(locale === "ru" ? "ru-RU" : "fr-FR", {
      style: "currency",
      currency: currency || "EUR",
    }).format(value / 100);
  } catch {
    return `${(value / 100).toFixed(2)} ${currency || "EUR"}`;
  }
}

export default function MarketplacePage() {
  const { locale } = useLanguage();
  const t = copy[locale === "ru" ? "ru" : "fr"];
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryError, setCategoryError] = useState(false);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [media, setMedia] = useState<Record<string, Media>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(false);
      setCategoryError(false);
      try {
        const supabase = createClient();
        const [listingResult, categoryResult] = await Promise.all([
          supabase
            .from("marketplace_listings")
            .select("*")
            .eq("status", "published")
            .order("published_at", { ascending: false, nullsFirst: false }),
          supabase
            .from("marketplace_categories")
            .select("id,name,slug")
            .eq("is_active", true)
            .order("sort_order", { ascending: true }),
        ]);

        if (active) setCategoryError(Boolean(categoryResult.error));
        if (categoryResult.error) {
          console.error("Marketplace categories loading error:", categoryResult.error);
        }
        if (listingResult.error) throw listingResult.error;
        const rows = (listingResult.data ?? []) as Listing[];
        const cats = (categoryResult.error ? [] : categoryResult.data ?? []) as Category[];

        const sellerIds = [...new Set(rows.map((item) => item.seller_id))];
        const listingIds = rows.map((item) => item.id);

        const [profileResult, mediaResult] = await Promise.all([
          sellerIds.length
            ? supabase.from("profiles").select("id,username,display_name,avatar_url").in("id", sellerIds)
            : Promise.resolve({ data: [], error: null }),
          listingIds.length
            ? supabase.from("marketplace_listing_media").select("id,listing_id,asset_url,thumbnail_url,media_type").in("listing_id", listingIds).order("sort_order")
            : Promise.resolve({ data: [], error: null }),
        ]);

        if (!active) return;

        const profileMap: Record<string, Profile> = {};
        ((profileResult.data ?? []) as Profile[]).forEach((profile) => {
          profileMap[profile.id] = profile;
        });

        const mediaMap: Record<string, Media> = {};
        ((mediaResult.data ?? []) as Media[]).forEach((item: Media) => {
          if (!mediaMap[item.listing_id]) mediaMap[item.listing_id] = item;
        });

        setListings(rows);
        setCategories(cats);
        setProfiles(profileMap);
        setMedia(mediaMap);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return listings.filter((item) => {
      const matchesType = type === "all" || item.listing_type === type;
      const matchesCategory = category === "all" || item.category_id === category;
      const matchesSearch = !term || `${item.title} ${item.description} ${item.city ?? ""} ${item.country ?? ""}`.toLowerCase().includes(term);
      return matchesType && matchesCategory && matchesSearch;
    });
  }, [listings, search, type, category]);

  const typeLabel = (value: string) => {
    if (value === "digital") return t.digitalLabel;
    if (value === "service") return t.serviceLabel;
    return t.physicalLabel;
  };

  return (
    <div className="vc-market">
            <section className="market-page-heading">
        <div className="market-page-heading-copy">
          <span className="market-eyebrow">
            <span className="market-eyebrow-dot" />
            {t.eyebrow}
          </span>
          <h1>Marketplace</h1>
        </div>

        <Link href="/marketplace/create" className="market-publish-button">
          <span>＋</span>
          {t.publish}
          <strong>↗</strong>
        </Link>
      </section>
<section className="market-toolbar">
        <div className="market-search">
          <span aria-hidden="true">⌕</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search} aria-label={t.search} />
          {search && <button onClick={() => setSearch("")} aria-label="Clear search">×</button>}
        </div>
        <div className="market-type-filters">
          {[
            ["all", t.all],
            ["physical", t.physical],
            ["digital", t.digital],
            ["service", t.service],
          ].map(([value, label]) => (
            <button key={value} className={type === value ? "active" : ""} onClick={() => setType(value)}>{label}</button>
          ))}
        </div>
      </section>

      <section className="market-section">
        <div className="market-section-heading">
          <div><span className="market-section-kicker">{t.categories}</span><h2>{t.results}</h2></div>
          <span className="market-result-count">{filtered.length}</span>
        </div>

        {categoryError && (
          <p className="market-category-error" role="status">
            {locale === "ru"
              ? "Не удалось загрузить категории. Объявления остаются доступными."
              : "Impossible de charger les catégories. Les annonces restent accessibles."}
          </p>
        )}

        {categories.length > 0 && (
          <div className="market-categories">
            <button className={category === "all" ? "active" : ""} onClick={() => setCategory("all")}>{t.all}</button>
            {categories.map((item) => (
              <button key={item.id} className={category === item.id ? "active" : ""} onClick={() => setCategory(item.id)}>{getCategoryLabel(item, locale === "ru" ? "ru" : "fr")}</button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="market-state"><span className="market-spinner" />{t.loading}</div>
        ) : error ? (
          <div className="market-state market-state-error">{t.error}</div>
        ) : filtered.length === 0 ? (
          <div className="market-empty">
            <div className="market-empty-icon">⌕</div>
            <h3>{t.empty}</h3>
            <p>{t.emptyHint}</p>
            <button onClick={() => { setSearch(""); setType("all"); setCategory("all"); }}>{t.all}</button>
          </div>
        ) : (
          <div className="market-grid">
            {filtered.map((item) => {
              const seller = profiles[item.seller_id];
              const image = media[item.id];
              const sellerName = seller?.display_name || seller?.username || t.seller;
              return (
                <article className="market-card" key={item.id}>
                  <Link href={`/marketplace/${item.id}`} className="market-card-image">
                    {image ? <img src={image.thumbnail_url || image.asset_url} alt={item.title} /> : <div className="market-image-placeholder"><span>VC</span><small>{t.noImage}</small></div>}
                    <span className="market-type-tag">{typeLabel(item.listing_type)}</span>
                  </Link>
                  <div className="market-card-body">
                    <div className="market-card-topline">
                      <span>{item.city || item.country || t.location}</span>
                      {item.condition && <span>{item.condition}</span>}
                    </div>
                    <Link href={`/marketplace/${item.id}`} className="market-card-title">{item.title}</Link>
                    <p className="market-card-description">{item.description}</p>
                    <div className="market-card-price-row">
                      <strong>{item.price_type === "negotiable" ? t.negotiable : formatPrice(item.price_minor, item.currency, locale)}</strong>
                      {item.accepts_vcoins && <span className="market-vcoin-tag">◈ {t.vcoins}</span>}
                    </div>
                    <div className="market-card-footer">
                      <Link href={seller?.username ? `/profile/${seller.username}` : "/messages"} className="market-seller">
                        {seller?.avatar_url ? <img src={seller.avatar_url} alt="" /> : <span className="market-avatar-fallback">{sellerName.slice(0, 1).toUpperCase()}</span>}
                        <span>{sellerName}</span>
                      </Link>
                      <Link href={`/marketplace/${item.id}`} className="market-view-link">↗</Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="market-premium-banner">
        <div className="premium-banner-symbol">✦</div>
        <div><span>VICE CITY PREMIUM</span><h3>{t.premium}</h3></div>
      </section>
    </div>
  );
}