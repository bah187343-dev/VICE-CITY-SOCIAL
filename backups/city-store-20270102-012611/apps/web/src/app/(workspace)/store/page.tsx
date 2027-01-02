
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

const categories: Category[] = [
  { id: "cover", label: "Couvertures", icon: ImageIcon },
  { id: "avatar_frame", label: "Cadres d'avatar", icon: Frame },
  { id: "badge", label: "Badges", icon: BadgeCheck },
  { id: "theme", label: "Thèmes", icon: Palette },
  { id: "effect", label: "Effets", icon: WandSparkles },
];

export default function StorePage() {
  const { locale } = useLanguage();
  const ru = locale === "ru";
  const supabase = useMemo(() => createClient(), []);

  const [items, setItems] = useState<StoreItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");
  const [selectedItem, setSelectedItem] = useState<StoreItem | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadItems = async () => {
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
        setError(
          ru
            ? "Не удалось загрузить каталог. Проверьте подключение и права доступа."
            : "Impossible de charger le catalogue. Vérifie la connexion et les autorisations."
        );
        setItems([]);
      } else {
        setItems((data ?? []) as StoreItem[]);
      }

      setLoading(false);
    };

    void loadItems();

    return () => {
      active = false;
    };
  }, [supabase, reloadKey, ru]);

  const filteredItems = useMemo(() => {
    let result = items.filter((item) => {
      const matchesCategory =
        category === "all" || item.item_type === category;

      const query = search.trim().toLocaleLowerCase();

      const matchesSearch =
        !query ||
        item.name.toLocaleLowerCase().includes(query) ||
        (item.description ?? "").toLocaleLowerCase().includes(query) ||
        item.slug.toLocaleLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    if (sort === "price-low") {
      result = [...result].sort(
        (a, b) => a.price_vcoins - b.price_vcoins
      );
    } else if (sort === "price-high") {
      result = [...result].sort(
        (a, b) => b.price_vcoins - a.price_vcoins
      );
    } else if (sort === "featured") {
      result = [...result].sort(
        (a, b) =>
          Number(b.is_featured) - Number(a.is_featured) ||
          a.display_order - b.display_order
      );
    }

    return result;
  }, [items, category, search, sort]);

  const copy = {
    title: ru ? "CITY Store" : "CITY Store",
    subtitle: ru
      ? "Официальный каталог предметов персонализации."
      : "Le catalogue officiel des éléments de personnalisation.",
    all: ru ? "Все предметы" : "Tous les articles",
    search: ru ? "Поиск предметов..." : "Rechercher un article...",
    sort: ru ? "Сортировка" : "Trier par",
    popular: ru ? "Рекомендуемые" : "À découvrir",
    low: ru ? "Сначала дешевле" : "Prix croissant",
    high: ru ? "Сначала дороже" : "Prix décroissant",
    results: ru ? "предметов" : "articles",
    free: ru ? "Бесплатно" : "Gratuit",
    default: ru ? "По умолчанию" : "Par défaut",
    featuredBadge: ru ? "Рекомендуем" : "À la une",
    details: ru ? "Подробнее" : "Voir les détails",
    description: ru ? "Описание" : "Description",
    price: ru ? "Стоимость" : "Prix",
    close: ru ? "Закрыть" : "Fermer",
    noItems: ru ? "Ничего не найдено" : "Aucun article trouvé",
    noItemsText: ru
      ? "Попробуйте изменить поиск или категорию."
      : "Essaie de modifier ta recherche ou ta catégorie.",
    loading: ru ? "Загрузка магазина..." : "Chargement de la boutique...",
    error: ru ? "Ошибка загрузки" : "Erreur de chargement",
    retry: ru ? "Повторить" : "Réessayer",
    available: ru ? "Предмет доступен в CITY Store" : "Article disponible dans CITY Store",
    secure: ru ? "Официальный предмет" : "Article officiel",
  };

  function categoryLabel(type: string) {
    const found = categories.find((entry) => entry.id === type);

    if (found) {
      if (ru) {
        const labels: Record<string, string> = {
          cover: "Обложки",
          avatar_frame: "Рамки аватара",
          badge: "Значки",
          theme: "Темы",
          effect: "Эффекты",
        };

        return labels[type] ?? type;
      }

      return found.label;
    }

    return type.replaceAll("_", " ");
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
    return new Intl.NumberFormat(ru ? "ru-RU" : "fr-FR").format(price);
  }

  return (
    <main className="city-store">
      <header className="store-header">
        <div className="store-header-main">
          <div className="store-header-icon">
            <ShoppingBag size={21} />
          </div>

          <div>
            <span className="store-header-label">
              {ru ? "ОФИЦИАЛЬНЫЙ КАТАЛОГ" : "CATALOGUE OFFICIEL"}
            </span>
            <h1>{copy.title}</h1>
            <p>{copy.subtitle}</p>
          </div>
        </div>

        <div className="store-header-count">
          <ShoppingBag size={15} />
          <span>
            {items.length} {copy.results}
          </span>
        </div>
      </header>

      <button
        type="button"
        className="store-premium-entry"
        onClick={() => router.push("/store/premium")}
      >
        <span className="store-premium-entry-icon">
          <Crown size={23} />
        </span>
        <span className="store-premium-entry-copy">
          <strong>VICE CITY PREMIUM</strong>
          <small>
            {ru
              ? "30 дней доступа к публикациям Marketplace и Events"
              : "30 jours d'accès à la publication Marketplace et Events"}
          </small>
        </span>
        <span className="store-premium-entry-price">
          <Coins size={15} />
          10 000 V-Coins
        </span>
        <ArrowUpRight size={19} className="store-premium-entry-arrow" />
      </button>
      <section className="store-section">
        <div className="store-section-heading">
          <div>
            <span className="store-section-kicker">
              {ru ? "КОЛЛЕКЦИЯ" : "COLLECTION"}
            </span>
            <h2>{copy.all}</h2>
          </div>

          <span className="store-results-count">
            {filteredItems.length} {copy.results}
          </span>
        </div>

        <div className="store-toolbar">
          <label className="store-search">
            <Search size={18} />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={copy.search}
            />

            {search && (
              <button
                type="button"
                aria-label={copy.close}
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
              aria-label={copy.sort}
            >
              <option value="featured">{copy.popular}</option>
              <option value="price-low">{copy.low}</option>
              <option value="price-high">{copy.high}</option>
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
            {copy.all}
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
            <p>{copy.loading}</p>
          </div>
        ) : error ? (
          <div className="store-state store-error">
            <AlertCircle size={30} />
            <h3>{copy.error}</h3>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setReloadKey((value) => value + 1)}
            >
              {copy.retry}
            </button>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="store-state">
            <div className="store-empty-icon">
              <ShoppingBag size={30} />
            </div>

            <h3>{copy.noItems}</h3>
            <p>{copy.noItemsText}</p>
          </div>
        ) : (
          <div className="store-grid">
            {filteredItems.map((item) => {
              const Icon = categoryIcon(item.item_type);
              const image = item.preview_url || item.asset_url;

              return (
                <article className="store-item-card" key={item.id}>
                  <button
                    type="button"
                    className="store-item-visual"
                    onClick={() => router.push("/store/" + item.id)}
                    aria-label={`${copy.details}: ${item.name}`}
                  >
                    {image ? (
                      <div
                        className="store-item-image"
                        role="img"
                        aria-label={item.name}
                        style={{ backgroundImage: `url("${image}")` }}
                      />
                    ) : (
                      <div className="store-item-no-image">
                        <Icon size={42} strokeWidth={1.2} />
                        <span>VICE CITY</span>
                      </div>
                    )}

                    <span className="store-item-type">
                      <Icon size={13} />
                      {categoryLabel(item.item_type)}
                    </span>

                    {item.is_featured && (
                      <span className="store-item-featured">
                        <Sparkles size={12} />
                        {copy.featuredBadge}
                      </span>
                    )}
                  </button>

                  <div className="store-item-info">
                    <div className="store-item-title-row">
                      <h3>{item.name}</h3>

                      {item.is_default && (
                        <span
                          className="store-default-mark"
                          title={copy.default}
                        >
                          <ShieldCheck size={15} />
                        </span>
                      )}
                    </div>

                    <p>
                      {item.description || categoryLabel(item.item_type)}
                    </p>

                    <div className="store-item-bottom">
                      <div
                        className={`store-price ${
                          item.price_vcoins === 0 ? "is-free" : ""
                        }`}
                      >
                        {item.price_vcoins === 0 ? (
                          <span>{copy.free}</span>
                        ) : (
                          <>
                            <Coins size={16} />
                            <strong>
                              {formatPrice(item.price_vcoins)}
                            </strong>
                            <span>V-Coins</span>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        className="store-details-button"
                        onClick={() => router.push("/store/" + item.id)}
                        aria-label={`${copy.details}: ${item.name}`}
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

      {selectedItem && (
        <div
          className="store-modal-backdrop"
          onClick={() => setSelectedItem(null)}
        >
          <section
            className="store-modal"
            role="dialog"
            aria-modal="true"
            aria-label={selectedItem.name}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="store-modal-close"
              onClick={() => setSelectedItem(null)}
              aria-label={copy.close}
            >
              <X size={20} />
            </button>

            <div className="store-modal-visual">
              {selectedItem.preview_url || selectedItem.asset_url ? (
                <div
                  className="store-modal-image"
                  role="img"
                  aria-label={selectedItem.name}
                  style={{
                    backgroundImage: `url("${
                      selectedItem.preview_url || selectedItem.asset_url
                    }")`,
                  }}
                />
              ) : (
                <div className="store-item-no-image">
                  {(() => {
                    const Icon = categoryIcon(selectedItem.item_type);
                    return <Icon size={54} strokeWidth={1.1} />;
                  })()}
                  <span>VICE CITY</span>
                </div>
              )}
            </div>

            <div className="store-modal-content">
              <span className="store-section-kicker">
                {categoryLabel(selectedItem.item_type)}
              </span>

              <h2>{selectedItem.name}</h2>

              <p>
                {selectedItem.description || copy.available}
              </p>

              <div className="store-modal-price-row">
                <span>{copy.price}</span>

                <strong>
                  {selectedItem.price_vcoins === 0
                    ? copy.free
                    : `${formatPrice(selectedItem.price_vcoins)} V-Coins`}
                </strong>
              </div>

              {selectedItem.is_default && (
                <div className="store-modal-note">
                  <ShieldCheck size={16} />
                  {copy.default}
                </div>
              )}

              <button
                type="button"
                className="store-modal-done"
                onClick={() => setSelectedItem(null)}
              >
                {copy.close}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
