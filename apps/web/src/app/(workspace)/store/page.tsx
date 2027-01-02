
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  X,
  Image as ImageIcon,
  Frame,
  BadgeCheck,
  Palette,
  WandSparkles,
  Coins,
  Crown,
  SlidersHorizontal,
  ArrowUpRight,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Gem,
  Layers3,
  Check,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import "./store.css";

type StoreItem = {
  id: string;
  slug: string;
  item_type: string;
  name: string;
  description: string | null;
  asset_url: string | null;
  preview_url: string | null;
  price_vcoins: number;
  is_active: boolean;
  is_featured: boolean;
  is_default: boolean;
  display_order: number;
};

type Category = {
  id: string;
  label: string;
  icon: typeof ImageIcon;
};

type CollectionDefinition = {
  id: string;
  name: Record<string, string>;
  description: Record<string, string>;
  number: string;
};

const categories: Category[] = [
  { id: "cover", label: "Couvertures", icon: ImageIcon },
  { id: "avatar_frame", label: "Cadres d'avatar", icon: Frame },
  { id: "badge", label: "Badges", icon: BadgeCheck },
  { id: "theme", label: "Thèmes", icon: Palette },
  { id: "effect", label: "Effets", icon: WandSparkles },
];

const collectionDefinitions: CollectionDefinition[] = [
  {
    id: "royaume-des-nuees",
    number: "01",
    name: {
      fr: "Royaume des Nuées",
      ru: "Королевство облаков",
      en: "Cloud Kingdom",
      es: "Reino de las Nubes",
    },
    description: {
      fr: "Une élégance céleste, douce et lumineuse.",
      ru: "Небесная элегантность и мягкое сияние.",
      en: "Soft, luminous and celestial elegance.",
      es: "Elegancia celestial, suave y luminosa.",
    },
  },
  {
    id: "songe-opalin",
    number: "02",
    name: {
      fr: "Songe Opalin",
      ru: "Опаловая мечта",
      en: "Opaline Dream",
      es: "Sueño Opalino",
    },
    description: {
      fr: "Des reflets nacrés et une aura mystérieuse.",
      ru: "Перламутровые оттенки и загадочная аура.",
      en: "Pearlescent tones and a mysterious aura.",
      es: "Tonos nacarados y un aura misteriosa.",
    },
  },
  {
    id: "face-b",
    number: "03",
    name: {
      fr: "Face B",
      ru: "Обратная сторона",
      en: "Side B",
      es: "Cara B",
    },
    description: {
      fr: "Une signature graphique, audacieuse et singulière.",
      ru: "Смелый, выразительный и уникальный стиль.",
      en: "A bold, graphic and distinctive identity.",
      es: "Una identidad gráfica, atrevida y singular.",
    },
  },
  {
    id: "pulse-noir",
    number: "04",
    name: {
      fr: "Pulse Noir",
      ru: "Чёрный импульс",
      en: "Black Pulse",
      es: "Pulso Negro",
    },
    description: {
      fr: "Une esthétique nocturne aux accents intenses.",
      ru: "Ночная эстетика с выразительными акцентами.",
      en: "A nocturnal aesthetic with intense accents.",
      es: "Una estética nocturna de acentos intensos.",
    },
  },
  {
    id: "volee-dor",
    number: "05",
    name: {
      fr: "Volée d’Or",
      ru: "Золотой полёт",
      en: "Flight of Gold",
      es: "Vuelo Dorado",
    },
    description: {
      fr: "Des détails précieux et une présence dorée.",
      ru: "Изысканные детали и золотое сияние.",
      en: "Precious details and a golden presence.",
      es: "Detalles preciosos y una presencia dorada.",
    },
  },
];

const translations = {
  fr: {
    official: "CATALOGUE OFFICIEL",
    subtitle: "Les collections officielles de personnalisation VICE CITY.",
    all: "Tous les articles",
    collections: "LES COLLECTIONS",
    collectionsTitle: "Cinq univers. Une identité.",
    collectionsText: "Explore les collections et compose ton propre style.",
    explore: "Explorer la collection",
    selected: "Collection sélectionnée",
    clear: "Voir tout le catalogue",
    search: "Rechercher un article...",
    sort: "Trier par",
    popular: "À découvrir",
    low: "Prix croissant",
    high: "Prix décroissant",
    results: "articles",
    free: "Gratuit",
    default: "Article par défaut",
    featured: "À la une",
    details: "Voir les détails",
    close: "Fermer",
    noItems: "Aucun article trouvé",
    noItemsText: "Essaie de modifier ta recherche ou tes filtres.",
    loading: "Chargement de la boutique...",
    error: "Erreur de chargement",
    retry: "Réessayer",
    premiumText: "30 jours d'accès à la publication Marketplace et Events",
    premium: "ACCÈS PREMIUM",
    officialCollection: "COLLECTION OFFICIELLE",
    itemsInCollection: "articles dans cette collection",
    defaultDescription: "L'identité originale de VICE CITY, offerte à chaque membre.",
    freeLabel: "OFFERT",
    catalog: "LE CATALOGUE",
    catalogText: "Découvre les pièces disponibles et personnalise ton espace.",
    categoryAll: "Toutes les catégories",
  },
  ru: {
    official: "ОФИЦИАЛЬНЫЙ КАТАЛОГ",
    subtitle: "Официальные коллекции персонализации VICE CITY.",
    all: "Все предметы",
    collections: "КОЛЛЕКЦИИ",
    collectionsTitle: "Пять миров. Твой стиль.",
    collectionsText: "Выбирай коллекции и создавай собственный образ.",
    explore: "Открыть коллекцию",
    selected: "Выбранная коллекция",
    clear: "Показать весь каталог",
    search: "Поиск предметов...",
    sort: "Сортировка",
    popular: "Рекомендуемые",
    low: "Сначала дешевле",
    high: "Сначала дороже",
    results: "предметов",
    free: "Бесплатно",
    default: "По умолчанию",
    featured: "Рекомендуем",
    details: "Подробнее",
    close: "Закрыть",
    noItems: "Ничего не найдено",
    noItemsText: "Попробуйте изменить поиск или фильтры.",
    loading: "Загрузка магазина...",
    error: "Ошибка загрузки",
    retry: "Повторить",
    premiumText: "30 дней доступа к публикациям Marketplace и Events",
    premium: "ПРЕМИУМ-ДОСТУП",
    officialCollection: "ОФИЦИАЛЬНАЯ КОЛЛЕКЦИЯ",
    itemsInCollection: "предметов в коллекции",
    defaultDescription: "Оригинальный стиль VICE CITY, доступный каждому участнику.",
    freeLabel: "ПОДАРОК",
    catalog: "КАТАЛОГ",
    catalogText: "Выбирай доступные предметы и персонализируй своё пространство.",
    categoryAll: "Все категории",
  },
  en: {
    official: "OFFICIAL CATALOGUE",
    subtitle: "The official VICE CITY personalization collections.",
    all: "All items",
    collections: "THE COLLECTIONS",
    collectionsTitle: "Five worlds. One identity.",
    collectionsText: "Explore the collections and create your own style.",
    explore: "Explore collection",
    selected: "Selected collection",
    clear: "View full catalogue",
    search: "Search for an item...",
    sort: "Sort by",
    popular: "Featured",
    low: "Price: low to high",
    high: "Price: high to low",
    results: "items",
    free: "Free",
    default: "Default item",
    featured: "Featured",
    details: "View details",
    close: "Close",
    noItems: "No items found",
    noItemsText: "Try changing your search or filters.",
    loading: "Loading store...",
    error: "Loading error",
    retry: "Try again",
    premiumText: "30 days of access to Marketplace and Events publishing",
    premium: "PREMIUM ACCESS",
    officialCollection: "OFFICIAL COLLECTION",
    itemsInCollection: "items in this collection",
    defaultDescription: "The original VICE CITY identity, free for every member.",
    freeLabel: "COMPLIMENTARY",
    catalog: "THE CATALOGUE",
    catalogText: "Discover available pieces and personalize your space.",
    categoryAll: "All categories",
  },
  es: {
    official: "CATÁLOGO OFICIAL",
    subtitle: "Las colecciones oficiales de personalización de VICE CITY.",
    all: "Todos los artículos",
    collections: "LAS COLECCIONES",
    collectionsTitle: "Cinco mundos. Una identidad.",
    collectionsText: "Explora las colecciones y crea tu propio estilo.",
    explore: "Explorar colección",
    selected: "Colección seleccionada",
    clear: "Ver todo el catálogo",
    search: "Buscar un artículo...",
    sort: "Ordenar por",
    popular: "Destacados",
    low: "Precio ascendente",
    high: "Precio descendente",
    results: "artículos",
    free: "Gratis",
    default: "Artículo predeterminado",
    featured: "Destacado",
    details: "Ver detalles",
    close: "Cerrar",
    noItems: "No se encontraron artículos",
    noItemsText: "Prueba a cambiar la búsqueda o los filtros.",
    loading: "Cargando tienda...",
    error: "Error de carga",
    retry: "Reintentar",
    premiumText: "30 días de acceso para publicar en Marketplace y Events",
    premium: "ACCESO PREMIUM",
    officialCollection: "COLECCIÓN OFICIAL",
    itemsInCollection: "artículos en esta colección",
    defaultDescription: "La identidad original de VICE CITY, gratis para todos.",
    freeLabel: "GRATIS",
    catalog: "EL CATÁLOGO",
    catalogText: "Descubre los artículos disponibles y personaliza tu espacio.",
    categoryAll: "Todas las categorías",
  },
};

export default function StorePage() {
  const { locale } = useLanguage();
  const language = (["fr", "ru", "en", "es"].includes(locale) ? locale : "fr") as
    | "fr"
    | "ru"
    | "en"
    | "es";

  const t = translations[language];
  const ru = language === "ru";
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [items, setItems] = useState<StoreItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");
  const [selectedCollection, setSelectedCollection] = useState("all");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadItems() {
      setLoading(true);
      setError("");

      const { data, error: queryError } = await supabase
        .from("city_store_items")
        .select(
          "id,slug,item_type,name,description,asset_url,preview_url,price_vcoins,is_active,is_featured,is_default,display_order"
        )
        .eq("is_active", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (!active) return;

      if (queryError) {
        console.error("[CITY STORE] Supabase error:", queryError);
        setError(
          ru
            ? "Не удалось загрузить каталог. Проверьте подключение и права доступа."
            : language === "en"
              ? "The catalogue could not be loaded. Check your connection and permissions."
              : language === "es"
                ? "No se pudo cargar el catálogo. Comprueba la conexión y los permisos."
                : "Impossible de charger le catalogue. Vérifie la connexion et les autorisations."
        );
        setItems([]);
      } else {
        const catalog = (data ?? []) as StoreItem[];
        console.info(`[CITY STORE] ${catalog.length} active items loaded.`);
        setItems(catalog);
      }

      setLoading(false);
    }

    void loadItems();

    return () => {
      active = false;
    };
  }, [supabase, reloadKey, language, ru]);

  const collections = useMemo(() => {
    return collectionDefinitions
      .map((definition) => {
        const collectionItems = items.filter((item) =>
          item.slug.startsWith(`${definition.id}-`)
        );
        const cover =
          collectionItems.find((item) => item.slug.endsWith("-cover")) ??
          collectionItems[0];

        return {
          ...definition,
          items: collectionItems,
          cover,
        };
      })
      .filter((collection) => collection.items.length > 0);
  }, [items]);

  const selectedCollectionData = collections.find(
    (collection) => collection.id === selectedCollection
  );

  const filteredItems = useMemo(() => {
    let result = items.filter((item) => {
      const matchesCategory =
        category === "all" || item.item_type === category;

      const matchesCollection =
        selectedCollection === "all" ||
        item.slug.startsWith(`${selectedCollection}-`);

      const query = search.trim().toLocaleLowerCase(language);

      const matchesSearch =
        !query ||
        item.name.toLocaleLowerCase(language).includes(query) ||
        (item.description ?? "").toLocaleLowerCase(language).includes(query) ||
        item.slug.toLocaleLowerCase(language).includes(query);

      return matchesCategory && matchesCollection && matchesSearch;
    });

    if (sort === "price-low") {
      result = [...result].sort((a, b) => a.price_vcoins - b.price_vcoins);
    } else if (sort === "price-high") {
      result = [...result].sort((a, b) => b.price_vcoins - a.price_vcoins);
    } else {
      result = [...result].sort(
        (a, b) =>
          Number(b.is_featured) - Number(a.is_featured) ||
          a.display_order - b.display_order
      );
    }

    return result;
  }, [items, category, selectedCollection, search, sort, language]);

  function categoryLabel(type: string) {
    const labels: Record<string, Record<string, string>> = {
      cover: {
        fr: "Couvertures",
        ru: "Обложки",
        en: "Covers",
        es: "Portadas",
      },
      avatar_frame: {
        fr: "Cadres d'avatar",
        ru: "Рамки аватара",
        en: "Avatar frames",
        es: "Marcos de avatar",
      },
      badge: {
        fr: "Badges",
        ru: "Значки",
        en: "Badges",
        es: "Insignias",
      },
      theme: {
        fr: "Thèmes",
        ru: "Темы",
        en: "Themes",
        es: "Temas",
      },
      effect: {
        fr: "Effets",
        ru: "Эффекты",
        en: "Effects",
        es: "Efectos",
      },
    };

    return labels[type]?.[language] ?? type.replaceAll("_", " ");
  }

  function categoryIcon(type: string) {
    switch (type) {
      case "cover":
        return ImageIcon;
      case "avatar_frame":
        return Frame;
      case "badge":
        return BadgeCheck;
      case "theme":
        return Palette;
      case "effect":
        return WandSparkles;
      default:
        return Sparkles;
    }
  }

  function formatPrice(price: number) {
    return new Intl.NumberFormat(language === "ru" ? "ru-RU" : language).format(
      price
    );
  }

  function itemImage(item: StoreItem) {
    return item.asset_url || item.preview_url;
  }

  function openCollection(id: string) {
    setSelectedCollection(id);
    setCategory("all");
    setSearch("");
  }

  return (
    <main className="city-store">
      <header className="store-header">
        <div className="store-header-main">
          <div className="store-header-icon">
            <ShoppingBag size={23} />
          </div>

          <div>
            <span className="store-header-label">{t.official}</span>
            <h1>CITY Store</h1>
            <p>{t.subtitle}</p>
          </div>
        </div>

        <div className="store-header-count">
          <ShoppingBag size={15} />
          <span>
            {items.length} {t.results}
          </span>
        </div>
      </header>

      <button
        type="button"
        className="store-premium-entry"
        onClick={() => router.push("/store/premium")}
      >
        <span className="store-premium-entry-icon">
          <Crown size={24} />
        </span>

        <span className="store-premium-entry-copy">
          <strong>VICE CITY PREMIUM</strong>
          <small>{t.premiumText}</small>
        </span>

        <span className="store-premium-entry-price">
          <Coins size={16} />
          10 000 V-Coins
        </span>

        <ArrowUpRight size={19} className="store-premium-entry-arrow" />
      </button>

      {!loading && !error && collections.length > 0 && (
        <section className="store-collections-section">
          <div className="store-section-heading store-collections-heading">
            <div>
              <span className="store-section-kicker">{t.collections}</span>
              <h2>{t.collectionsTitle}</h2>
              <p className="store-section-description">{t.collectionsText}</p>
            </div>
            <span className="store-collection-total">
              <Gem size={15} />
              {collections.length.toString().padStart(2, "0")} / 05
            </span>
          </div>

          <div className="store-collections-grid">
            {collections.map((collection) => {
              const isSelected = selectedCollection === collection.id;
              const image = collection.cover
                ? itemImage(collection.cover)
                : null;

              return (
                <button
                  type="button"
                  key={collection.id}
                  className={`store-collection-card ${
                    isSelected ? "is-selected" : ""
                  }`}
                  onClick={() =>
                    openCollection(isSelected ? "all" : collection.id)
                  }
                >
                  <span className="store-collection-image">
                    {image ? (
                      <span
                        className="store-collection-image-inner"
                        style={{ backgroundImage: `url("${image}")` }}
                      />
                    ) : (
                      <span className="store-collection-image-fallback">
                        <Layers3 size={36} />
                      </span>
                    )}
                    <span className="store-collection-number">
                      {collection.number}
                    </span>
                    <span className="store-collection-image-shade" />
                    {isSelected && (
                      <span className="store-collection-selected">
                        <Check size={14} />
                      </span>
                    )}
                  </span>

                  <span className="store-collection-content">
                    <span className="store-collection-kicker">
                      {t.officialCollection}
                    </span>
                    <strong>
                      {collection.name[language] ?? collection.name.fr}
                    </strong>
                    <span className="store-collection-description">
                      {collection.description[language] ??
                        collection.description.fr}
                    </span>
                    <span className="store-collection-link">
                      {t.explore}
                      <ArrowUpRight size={15} />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="store-section" id="store-products">
        <div className="store-section-heading">
          <div>
            <span className="store-section-kicker">{t.catalog}</span>
            <h2>
              {selectedCollectionData
                ? selectedCollectionData.name[language] ??
                  selectedCollectionData.name.fr
                : t.all}
            </h2>
            <p className="store-section-description">
              {selectedCollectionData
                ? `${selectedCollectionData.items.length} ${t.itemsInCollection}`
                : t.catalogText}
            </p>
          </div>

          <span className="store-results-count">
            {filteredItems.length} {t.results}
          </span>
        </div>

        {selectedCollection !== "all" && (
          <button
            type="button"
            className="store-clear-collection"
            onClick={() => setSelectedCollection("all")}
          >
            <X size={14} />
            {t.clear}
          </button>
        )}

        <div className="store-toolbar">
          <label className="store-search">
            <Search size={18} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.search}
            />
            {search && (
              <button
                type="button"
                aria-label={t.close}
                onClick={() => setSearch("")}
              >
                <X size={16} />
              </button>
            )}
          </label>

          <label className="store-sort">
            <SlidersHorizontal size={17} />
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label={t.sort}
            >
              <option value="featured">{t.popular}</option>
              <option value="price-low">{t.low}</option>
              <option value="price-high">{t.high}</option>
            </select>
          </label>
        </div>

        <div className="store-category-row">
          <button
            type="button"
            className={`store-category ${category === "all" ? "active" : ""}`}
            onClick={() => setCategory("all")}
          >
            <Sparkles size={16} />
            {t.categoryAll}
          </button>

          {categories.map((entry) => {
            const Icon = entry.icon;

            return (
              <button
                type="button"
                key={entry.id}
                className={`store-category ${
                  category === entry.id ? "active" : ""
                }`}
                onClick={() => setCategory(entry.id)}
              >
                <Icon size={16} />
                {categoryLabel(entry.id)}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="store-state">
            <LoaderCircle className="store-spinner" size={32} />
            <p>{t.loading}</p>
          </div>
        ) : error ? (
          <div className="store-state store-error">
            <AlertCircle size={30} />
            <h3>{t.error}</h3>
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((value) => value + 1)}
            >
              <RefreshCw size={15} />
              {t.retry}
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="store-state">
            <div className="store-empty-icon">
              <ShoppingBag size={30} />
            </div>
            <h3>{t.noItems}</h3>
            <p>{t.noItemsText}</p>
          </div>
        ) : (
          <div className="store-grid">
            {filteredItems.map((item) => {
              const Icon = categoryIcon(item.item_type);
              const image = itemImage(item);

              return (
                <article className="store-item-card" key={item.id}>
                  <button
                    type="button"
                    className="store-item-visual"
                    onClick={() => router.push("/store/" + item.id)}
                    aria-label={`${t.details}: ${item.name}`}
                  >
                    {image ? (
                      <span
                        className="store-item-image"
                        role="img"
                        aria-label={item.name}
                        style={{ backgroundImage: `url("${image}")` }}
                      />
                    ) : (
                      <span className="store-item-no-image">
                        <Icon size={42} strokeWidth={1.2} />
                        <span>VICE CITY</span>
                      </span>
                    )}

                    <span className="store-item-type">
                      <Icon size={13} />
                      {categoryLabel(item.item_type)}
                    </span>

                    {item.is_featured && (
                      <span className="store-item-featured">
                        <Sparkles size={12} />
                        {t.featured}
                      </span>
                    )}

                    {item.is_default && (
                      <span className="store-item-default-ribbon">
                        <ShieldCheck size={13} />
                        {t.default}
                      </span>
                    )}
                  </button>

                  <div className="store-item-info">
                    <div className="store-item-title-row">
                      <h3>{item.name}</h3>
                      {item.is_default && (
                        <span className="store-default-mark" title={t.default}>
                          <ShieldCheck size={16} />
                        </span>
                      )}
                    </div>

                    <p>
                      {item.description ||
                        (item.is_default
                          ? t.defaultDescription
                          : categoryLabel(item.item_type))}
                    </p>

                    <div className="store-item-bottom">
                      <div
                        className={`store-price ${
                          item.price_vcoins === 0 ? "is-free" : ""
                        }`}
                      >
                        {item.price_vcoins === 0 ? (
                          <span>{t.free}</span>
                        ) : (
                          <>
                            <Coins size={16} />
                            <strong>{formatPrice(item.price_vcoins)}</strong>
                            <span>V-Coins</span>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        className="store-details-button"
                        onClick={() => router.push("/store/" + item.id)}
                        aria-label={`${t.details}: ${item.name}`}
                      >
                        <ArrowUpRight size={17} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
