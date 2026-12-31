"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/providers/LanguageProvider";

type ItemType = "cover" | "avatar_frame" | "badge" | "theme" | "effect";

type Item = {
  id: string;
  slug: string;
  item_type: ItemType;
  name: string;
  description: string | null;
  asset_url: string | null;
  preview_url: string | null;
  price_vcoins: number;
  is_featured: boolean;
  is_default: boolean;
  metadata: Record<string, unknown> | null;
};

type Inventory = {
  id: string;
  item_id: string;
};

type Equipped = {
  slot: string;
  inventory_id: string;
};

type Props = {
  items: Item[];
  inventory: Inventory[];
  equipped: Equipped[];
  detailItem?: Item;
};

const translations = {
  ru: {
    title: "CITY STORE",
    subtitle: "Твоя индивидуальность. Твои правила.",
    description: "Официальный магазин цифровых предметов VICE CITY.",
    all: "Все предметы",
    cover: "Обложки",
    avatar_frame: "Рамки аватара",
    badge: "Значки",
    theme: "Темы",
    effect: "Эффекты",
    owned: "Моя коллекция",
    equip: "Использовать",
    equipped: "Установлено",
    buy: "Приобрести",
    free: "Бесплатно",
    featured: "Избранное",
    coins: "V-Coins",
    back: "Назад в магазин",
    empty: "Здесь пока нет предметов.",
    success: "Покупка успешно завершена!",
    equipSuccess: "Предмет успешно установлен!",
    error: "Не удалось выполнить операцию.",
    loading: "Обработка...",
    unavailable: "Недоступно",
    default: "Базовый предмет",
    secure: "Безопасные покупки через CITY Wallet",
    search: "Поиск предметов...",
    results: "Найдено предметов",
    allItems: "Каталог CITY",
    ownedOnly: "Только мои предметы",
    noResults: "Ничего не найдено",
    view: "Подробнее",
    new: "CITY COLLECTION",
    price: "Стоимость",
    included: "Включено в каталог",
    yourItem: "Уже в коллекции",
    goProfile: "Настроить профиль",
    available: "В наличии",
    collection: "Цифровая коллекция",
    premium: "Премиальная подборка",
    explore: "Исследовать каталог",
    categories: "Категории",
    catalog: "Каталог",
    ownedCount: "В коллекции",
    storeNote: "Цифровые предметы для твоего профиля",
    noDescription: "Описание этого предмета пока не добавлено.",
    themeDark: "Тёмная тема",
    themeLight: "Светлая тема",
    appearance: "Внешний вид",
    defaultCover: "Базовая обложка",
    itemDetails: "Информация о предмете",
    secureNote: "Покупка обрабатывается через защищённую систему CITY.",
    type: "Категория",
    status: "Статус",
    ownedStatus: "Приобретено",
    notOwned: "Не приобретено",
    footer: "VICE CITY · DIGITAL CULTURE",
  },
  fr: {
    title: "CITY STORE",
    subtitle: "Ton identité. Tes règles.",
    description: "La boutique officielle des objets numériques VICE CITY.",
    all: "Tous les articles",
    cover: "Couvertures",
    avatar_frame: "Cadres d’avatar",
    badge: "Badges",
    theme: "Thèmes",
    effect: "Effets",
    owned: "Ma collection",
    equip: "Équiper",
    equipped: "Équipé",
    buy: "Acheter",
    free: "Gratuit",
    featured: "À la une",
    coins: "V-Coins",
    back: "Retour à la boutique",
    empty: "Aucun article disponible pour le moment.",
    success: "Achat effectué avec succès !",
    equipSuccess: "Article équipé avec succès !",
    error: "Impossible d’effectuer cette opération.",
    loading: "Traitement...",
    unavailable: "Indisponible",
    default: "Article de base",
    secure: "Achats sécurisés via CITY Wallet",
    search: "Rechercher un article...",
    results: "Articles trouvés",
    allItems: "Catalogue CITY",
    ownedOnly: "Uniquement ma collection",
    noResults: "Aucun résultat",
    view: "Voir les détails",
    new: "CITY COLLECTION",
    price: "Prix",
    included: "Inclus dans le catalogue",
    yourItem: "Déjà dans ta collection",
    goProfile: "Personnaliser mon profil",
    available: "Disponible",
    collection: "Collection numérique",
    premium: "Sélection premium",
    explore: "Explorer le catalogue",
    categories: "Catégories",
    catalog: "Catalogue",
    ownedCount: "Dans ma collection",
    storeNote: "Des objets numériques pour ton profil",
    noDescription: "Aucune description disponible pour cet article.",
    themeDark: "Thème sombre",
    themeLight: "Thème clair",
    appearance: "Apparence",
    defaultCover: "Couverture de base",
    itemDetails: "Informations sur l’article",
    secureNote: "L’achat est traité par le système sécurisé CITY.",
    type: "Catégorie",
    status: "Statut",
    ownedStatus: "Acquis",
    notOwned: "Non acquis",
    footer: "VICE CITY · DIGITAL CULTURE",
  },
  en: {
    title: "CITY STORE",
    subtitle: "Your identity. Your rules.",
    description: "The official VICE CITY digital goods store.",
    all: "All items",
    cover: "Covers",
    avatar_frame: "Avatar frames",
    badge: "Badges",
    theme: "Themes",
    effect: "Effects",
    owned: "My collection",
    equip: "Equip",
    equipped: "Equipped",
    buy: "Purchase",
    free: "Free",
    featured: "Featured",
    coins: "V-Coins",
    back: "Back to store",
    empty: "No items available yet.",
    success: "Purchase completed successfully!",
    equipSuccess: "Item equipped successfully!",
    error: "The operation could not be completed.",
    loading: "Processing...",
    unavailable: "Unavailable",
    default: "Default item",
    secure: "Secure purchases through CITY Wallet",
    search: "Search items...",
    results: "Items found",
    allItems: "CITY Catalog",
    ownedOnly: "My collection only",
    noResults: "No results found",
    view: "View details",
    new: "CITY COLLECTION",
    price: "Price",
    included: "Included in the catalog",
    yourItem: "Already in your collection",
    goProfile: "Customize profile",
    available: "Available",
    collection: "Digital collection",
    premium: "Premium selection",
    explore: "Explore the catalog",
    categories: "Categories",
    catalog: "Catalog",
    ownedCount: "In your collection",
    storeNote: "Digital items for your profile",
    noDescription: "No description has been added for this item yet.",
    themeDark: "Dark theme",
    themeLight: "Light theme",
    appearance: "Appearance",
    defaultCover: "Default cover",
    itemDetails: "Item information",
    secureNote: "Purchases are processed through the secure CITY system.",
    type: "Category",
    status: "Status",
    ownedStatus: "Owned",
    notOwned: "Not owned",
    footer: "VICE CITY · DIGITAL CULTURE",
  },
  es: {
    title: "CITY STORE",
    subtitle: "Tu identidad. Tus reglas.",
    description: "La tienda oficial de artículos digitales VICE CITY.",
    all: "Todos los artículos",
    cover: "Portadas",
    avatar_frame: "Marcos de avatar",
    badge: "Insignias",
    theme: "Temas",
    effect: "Efectos",
    owned: "Mi colección",
    equip: "Equipar",
    equipped: "Equipado",
    buy: "Comprar",
    free: "Gratis",
    featured: "Destacado",
    coins: "V-Coins",
    back: "Volver a la tienda",
    empty: "Todavía no hay artículos disponibles.",
    success: "¡Compra realizada correctamente!",
    equipSuccess: "¡Artículo equipado correctamente!",
    error: "No se pudo completar la operación.",
    loading: "Procesando...",
    unavailable: "No disponible",
    default: "Artículo básico",
    secure: "Compras seguras mediante CITY Wallet",
    search: "Buscar artículos...",
    results: "Artículos encontrados",
    allItems: "Catálogo CITY",
    ownedOnly: "Solo mi colección",
    noResults: "No se encontraron resultados",
    view: "Ver detalles",
    new: "CITY COLLECTION",
    price: "Precio",
    included: "Incluido en el catálogo",
    yourItem: "Ya está en tu colección",
    goProfile: "Personalizar perfil",
    available: "Disponible",
    collection: "Colección digital",
    premium: "Selección premium",
    explore: "Explorar el catálogo",
    categories: "Categorías",
    catalog: "Catálogo",
    ownedCount: "En tu colección",
    storeNote: "Artículos digitales para tu perfil",
    noDescription: "Todavía no hay una descripción para este artículo.",
    themeDark: "Tema oscuro",
    themeLight: "Tema claro",
    appearance: "Apariencia",
    defaultCover: "Portada básica",
    itemDetails: "Información del artículo",
    secureNote: "La compra se procesa mediante el sistema seguro CITY.",
    type: "Categoría",
    status: "Estado",
    ownedStatus: "Adquirido",
    notOwned: "No adquirido",
    footer: "VICE CITY · DIGITAL CULTURE",
  },
} as const;

type Locale = keyof typeof translations;
type Category = "all" | ItemType;
type StoreTheme = "dark" | "light";

const categoryOrder: Category[] = [
  "all",
  "cover",
  "avatar_frame",
  "badge",
  "theme",
  "effect",
];

const formatCoins = (value: number) =>
  new Intl.NumberFormat("ru-RU").format(value);

const categoryIcon: Record<Category, string> = {
  all: "✦",
  cover: "▰",
  avatar_frame: "◇",
  badge: "✧",
  theme: "◐",
  effect: "✺",
};

export function StoreExperience({
  items,
  inventory,
  equipped,
  detailItem,
}: Props) {
  const router = useRouter();
  const { locale } = useLanguage();

  const language = (locale in translations ? locale : "ru") as Locale;
  const t = translations[language];

  const [category, setCategory] = useState<Category>("all");
  const [search, setSearch] = useState("");
  const [ownedOnly, setOwnedOnly] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [theme, setTheme] = useState<StoreTheme>("dark");

  const owned = useMemo(
    () => new Map(inventory.map((entry) => [entry.item_id, entry])),
    [inventory]
  );

  const equippedBySlot = useMemo(() => {
    const result: Record<string, string> = {};

    for (const entry of equipped) {
      const inventoryItem = inventory.find(
        (item) => item.id === entry.inventory_id
      );

      if (inventoryItem) result[entry.slot] = inventoryItem.item_id;
    }

    return result;
  }, [equipped, inventory]);

  const visibleItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return items
      .filter((item) => {
        const matchesCategory =
          category === "all" || item.item_type === category;

        const matchesSearch =
          !query ||
          item.name.toLocaleLowerCase().includes(query) ||
          (item.description || "").toLocaleLowerCase().includes(query);

        const matchesOwned = !ownedOnly || owned.has(item.id);

        return matchesCategory && matchesSearch && matchesOwned;
      })
      .sort((a, b) => {
        if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
        return a.price_vcoins - b.price_vcoins;
      });
  }, [items, category, search, ownedOnly, owned]);

  function notify(text: string, type: "success" | "error") {
    setMessage(text);
    setMessageType(type);
  }

  async function purchase(item: Item) {
    if (busy) return;

    setBusy(item.id);
    setMessage("");

    try {
      const response = await fetch("/api/store/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: item.id,
          idempotencyKey: crypto.randomUUID(),
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || t.error);
      }

      notify(t.success, "success");
      router.refresh();
    } catch (error) {
      notify(error instanceof Error ? error.message : t.error, "error");
    } finally {
      setBusy(null);
    }
  }

  async function equip(item: Item) {
    if (busy) return;

    const inventoryItem = owned.get(item.id);
    if (!inventoryItem) return;

    setBusy(item.id);
    setMessage("");

    try {
      const supabase = createClient();

      const { error } = await supabase.rpc("equip_city_store_item", {
        target_inventory_id: inventoryItem.id,
      });

      if (error) throw error;

      notify(t.equipSuccess, "success");
      router.refresh();
    } catch {
      notify(t.error, "error");
    } finally {
      setBusy(null);
    }
  }

  function isEquipped(item: Item) {
    return equippedBySlot[item.item_type] === item.id;
  }

  function action(item: Item) {
    const inventoryItem = owned.get(item.id);
    const loading = busy === item.id;
    const equippedNow = isEquipped(item);

    const base =
      "inline-flex min-h-11 w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-bold transition duration-200 disabled:cursor-not-allowed disabled:opacity-50";

    if (loading) {
      return (
        <button disabled className={`${base} bg-[#6f5360] text-white`}>
          {t.loading}
        </button>
      );
    }

    if (inventoryItem && equippedNow) {
      return (
        <button disabled className={`${base} border border-[#b99a61]/40 bg-[#b99a61]/10 text-[#c8aa70]`}>
          ✓ {t.equipped}
        </button>
      );
    }

    if (inventoryItem) {
      return (
        <button
          onClick={() => equip(item)}
          className={`${base} bg-[#8d304b] text-white hover:bg-[#a43b59]`}
        >
          {t.equip}
        </button>
      );
    }

    return (
      <button
        onClick={() => purchase(item)}
        className={`${base} bg-gradient-to-r from-[#b99a61] to-[#d8bd83] text-[#21151a] hover:brightness-110`}
      >
        {item.price_vcoins === 0
          ? t.free
          : `${t.buy} · ${formatCoins(item.price_vcoins)} ${t.coins}`}
      </button>
    );
  }

  function preview(item: Item, large = false) {
    const background =
      typeof item.metadata?.background === "string"
        ? item.metadata.background
        : null;

    const image = item.preview_url || item.asset_url;

    return (
      <div
        className={`group relative isolate flex items-center justify-center overflow-hidden ${
          large ? "min-h-[280px] sm:min-h-[380px]" : "aspect-[4/3]"
        }`}
        style={{
          background:
            background ||
            "radial-gradient(circle at 50% 20%, #713047 0%, #321923 42%, #110d12 100%)",
        }}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={item.name}
            className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="relative flex flex-col items-center gap-3 text-center">
            <span className="text-5xl font-black tracking-[0.2em] text-[#d3b77b]/90">
              CITY
            </span>
            <span className="text-[9px] font-semibold tracking-[0.45em] text-[#e5d7c0]/65">
              DIGITAL COLLECTION
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-white/[0.03]" />

        {item.is_featured && (
          <span className="absolute left-3 top-3 rounded-full border border-[#d6b879]/40 bg-black/55 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#e2c98e] backdrop-blur">
            ✦ {t.featured}
          </span>
        )}

        {item.is_default && (
          <span className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[9px] font-semibold text-white/85 backdrop-blur">
            {t.default}
          </span>
        )}

        {owned.has(item.id) && (
          <span className="absolute bottom-3 left-3 rounded-full border border-[#d6b879]/40 bg-black/65 px-3 py-1 text-[10px] font-semibold text-[#e2c98e] backdrop-blur">
            ✓ {t.yourItem}
          </span>
        )}
      </div>
    );
  }

  function categoryLabel(value: Category) {
    return t[value];
  }

  function categoryCount(value: Category) {
    return value === "all"
      ? items.length
      : items.filter((item) => item.item_type === value).length;
  }

  const ownedCount = inventory.length;
  const featuredCount = items.filter((item) => item.is_featured).length;

  const shell =
    theme === "dark"
      ? "bg-[#100b10] text-[#f3ede5]"
      : "bg-[#f5efe7] text-[#281a20]";

  const panel =
    theme === "dark"
      ? "border-white/[0.08] bg-[#1a1118]"
      : "border-[#7a3445]/15 bg-white";

  const muted = theme === "dark" ? "text-[#b9aeb2]" : "text-[#76666a]";
  const field =
    theme === "dark"
      ? "border-white/10 bg-black/25 text-white placeholder:text-white/35"
      : "border-[#7a3445]/20 bg-white text-[#281a20] placeholder:text-[#76666a]";

  if (detailItem !== undefined) {
    const item = detailItem;

    return (
      <main className={`min-h-screen ${shell}`}>
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/store"
              className={`text-sm font-semibold transition hover:text-[#c5a66c] ${muted}`}
            >
              ← {t.back}
            </Link>
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className={`rounded-full border px-4 py-2 text-xs font-semibold ${panel}`}
            >
              {t.appearance}: {theme === "dark" ? t.themeLight : t.themeDark}
            </button>
          </div>

          {message && (
            <div
              role="status"
              className={`mb-5 rounded-xl border px-4 py-3 text-sm ${
                messageType === "success"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                  : "border-red-500/30 bg-red-500/10 text-red-500"
              }`}
            >
              {message}
            </div>
          )}

          <div className={`grid overflow-hidden rounded-3xl border lg:grid-cols-[1.15fr_0.85fr] ${panel}`}>
            <div>{preview(item, true)}</div>
            <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
              <div className="mb-5 text-[10px] font-bold uppercase tracking-[0.3em] text-[#c5a66c]">
                {t.itemDetails}
              </div>
              <div className="mb-3 text-3xl font-black tracking-tight sm:text-4xl">
                {item.name}
              </div>
              <p className={`mb-8 text-sm leading-7 ${muted}`}>
                {item.description || t.noDescription}
              </p>

              <div className={`mb-6 space-y-4 rounded-2xl border p-5 ${panel}`}>
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className={muted}>{t.type}</span>
                  <span className="font-semibold">{t[item.item_type]}</span>
                </div>
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className={muted}>{t.status}</span>
                  <span className="font-semibold">
                    {owned.has(item.id) ? t.ownedStatus : t.notOwned}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-current/10 pt-4">
                  <span className={muted}>{t.price}</span>
                  <span className="text-xl font-black text-[#c5a66c]">
                    {item.price_vcoins === 0
                      ? t.free
                      : `${formatCoins(item.price_vcoins)} ${t.coins}`}
                  </span>
                </div>
              </div>

              {action(item)}

              <Link
                href="/profile/settings"
                className={`mt-4 text-center text-sm font-semibold ${muted} transition hover:text-[#c5a66c]`}
              >
                {t.goProfile} →
              </Link>
              <p className={`mt-7 text-center text-xs leading-5 ${muted}`}>
                {t.secureNote}
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={`min-h-screen ${shell}`}>
      <div className="mx-auto max-w-7xl px-4 pb-14 pt-5 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link href="/store" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#c5a66c]/40 bg-[#6e263e]/20 text-lg font-black text-[#c5a66c]">
              C
            </span>
            <span>
              <span className="block text-sm font-black tracking-[0.24em]">
                VICE CITY
              </span>
              <span className={`block text-[9px] tracking-[0.3em] ${muted}`}>
                OFFICIAL STORE
              </span>
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full border px-4 py-2 text-xs ${panel}`}>
              ◈ {formatCoins(ownedCount)} · {t.ownedCount}
            </span>
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition hover:border-[#c5a66c]/60 ${panel}`}
            >
              {theme === "dark" ? "☼" : "☾"}{" "}
              {theme === "dark" ? t.themeLight : t.themeDark}
            </button>
          </div>
        </header>

        <section className="relative isolate mb-8 overflow-hidden rounded-[28px] border border-[#c5a66c]/20 bg-[#1b1018] px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_20%,rgba(151,57,79,0.42),transparent_48%),radial-gradient(ellipse_at_10%_100%,rgba(184,148,91,0.14),transparent_45%)]" />
          <div className="pointer-events-none absolute -right-20 -top-32 -z-10 h-96 w-96 rounded-full border border-[#d2b579]/10" />
          <div className="pointer-events-none absolute -right-8 -top-20 -z-10 h-72 w-72 rounded-full border border-[#d2b579]/10" />

          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#c5a66c]/30 bg-black/20 px-4 py-2 text-[9px] font-bold tracking-[0.28em] text-[#d8bd83]">
              ✦ {t.new}
            </div>
            <h1 className="text-4xl font-black tracking-tight text-[#f6eee5] sm:text-6xl">
              CITY <span className="text-[#c5a66c]">STORE</span>
            </h1>
            <p className="mt-4 text-lg font-semibold text-[#f0dfd6] sm:text-xl">
              {t.subtitle}
            </p>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#c5b5b6]">
              {t.description}
            </p>
            <a
              href="#city-catalog"
              className="mt-7 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#b99a61] to-[#ddc58e] px-6 py-3 text-xs font-black uppercase tracking-[0.14em] text-[#24171c] transition hover:brightness-110"
            >
              {t.explore} <span className="ml-3">↓</span>
            </a>
          </div>

          <div className="mt-9 grid max-w-xl grid-cols-3 gap-3 border-t border-white/10 pt-6 sm:mt-12">
            <div>
              <div className="text-2xl font-black text-[#d6b879]">
                {items.length}
              </div>
              <div className="mt-1 text-[10px] uppercase tracking-wider text-[#bbaeb0]">
                {t.allItems}
              </div>
            </div>
            <div>
              <div className="text-2xl font-black text-[#d6b879]">
                {ownedCount}
              </div>
              <div className="mt-1 text-[10px] uppercase tracking-wider text-[#bbaeb0]">
                {t.ownedCount}
              </div>
            </div>
            <div>
              <div className="text-2xl font-black text-[#d6b879]">
                {featuredCount}
              </div>
              <div className="mt-1 text-[10px] uppercase tracking-wider text-[#bbaeb0]">
                {t.featured}
              </div>
            </div>
          </div>
        </section>

        {message && (
          <div
            role="status"
            className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
              messageType === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                : "border-red-500/30 bg-red-500/10 text-red-500"
            }`}
          >
            {message}
          </div>
        )}

        <section id="city-catalog">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.28em] text-[#b99a61]">
                {t.collection}
              </div>
              <h2 className="text-2xl font-black sm:text-3xl">{t.catalog}</h2>
              <p className={`mt-2 text-sm ${muted}`}>{t.storeNote}</p>
            </div>
            <div className={`text-xs ${muted}`}>
              {visibleItems.length} / {items.length} · {t.results}
            </div>
          </div>

          <div className={`mb-6 rounded-2xl border p-3 sm:p-4 ${panel}`}>
            <div className="grid gap-3 md:grid-cols-[1fr_auto]">
              <label className="relative block">
                <span className="sr-only">{t.search}</span>
                <span className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 ${muted}`}>
                  ⌕
                </span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t.search}
                  className={`h-12 w-full rounded-xl border pl-11 pr-4 text-sm outline-none transition focus:border-[#b99a61] ${field}`}
                />
              </label>

              <label className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 text-xs font-semibold ${field}`}>
                <input
                  type="checkbox"
                  checked={ownedOnly}
                  onChange={(event) => setOwnedOnly(event.target.checked)}
                  className="h-4 w-4 accent-[#9b5364]"
                />
                {t.ownedOnly}
              </label>
            </div>

            <div className="mt-4">
              <div className={`mb-3 text-[10px] font-bold uppercase tracking-[0.2em] ${muted}`}>
                {t.categories}
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {categoryOrder.map((value) => (
                  <button
                    key={value}
                    onClick={() => setCategory(value)}
                    className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold transition ${
                      category === value
                        ? "border-[#b99a61] bg-[#7b3048] text-white shadow-lg shadow-[#7b3048]/15"
                        : `${panel} ${muted} hover:border-[#b99a61]/50`
                    }`}
                  >
                    <span>{categoryIcon[value]}</span>
                    {categoryLabel(value)}
                    <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px]">
                      {categoryCount(value)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {visibleItems.length === 0 ? (
            <div className={`rounded-3xl border px-6 py-20 text-center ${panel}`}>
              <div className="mb-4 text-4xl text-[#b99a61]">✧</div>
              <h3 className="text-lg font-bold">{t.noResults}</h3>
              <p className={`mt-2 text-sm ${muted}`}>{t.empty}</p>
              {(search || ownedOnly || category !== "all") && (
                <button
                  onClick={() => {
                    setSearch("");
                    setOwnedOnly(false);
                    setCategory("all");
                  }}
                  className="mt-5 text-sm font-bold text-[#bd9e68] hover:underline"
                >
                  {t.allItems}
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleItems.map((item) => (
                <article
                  key={item.id}
                  className={`group overflow-hidden rounded-2xl border transition duration-300 hover:-translate-y-1 hover:border-[#b99a61]/50 hover:shadow-xl hover:shadow-black/10 ${panel}`}
                >
                  {preview(item)}

                  <div className="p-4">
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <h3 className="min-h-10 text-base font-extrabold leading-5">
                        {item.name}
                      </h3>
                      {item.is_featured && (
                        <span className="shrink-0 text-sm text-[#c5a66c]">✦</span>
                      )}
                    </div>

                    <p className={`mb-4 line-clamp-2 min-h-10 text-xs leading-5 ${muted}`}>
                      {item.description || t.noDescription}
                    </p>

                    <div className="mb-4 flex items-center justify-between gap-2 border-t border-current/10 pt-3">
                      <span className={`text-[10px] uppercase tracking-wider ${muted}`}>
                        {t[item.item_type]}
                      </span>
                      <span className="text-sm font-black text-[#c5a66c]">
                        {item.price_vcoins === 0
                          ? t.free
                          : `${formatCoins(item.price_vcoins)} ${t.coins}`}
                      </span>
                    </div>

                    <div className="grid grid-cols-[0.8fr_1.2fr] gap-2">
                      <Link
                        href={`/store/${item.id}`}
                        className={`inline-flex min-h-11 items-center justify-center rounded-xl border px-2 text-xs font-bold transition hover:border-[#b99a61]/60 ${field}`}
                      >
                        {t.view}
                      </Link>
                      {action(item)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className={`mt-12 border-t border-current/10 pt-6 ${muted}`}>
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <div>
              <div className="text-xs font-black tracking-[0.25em] text-[#c5a66c]">
                {t.footer}
              </div>
              <p className="mt-2 text-xs">{t.secure}</p>
            </div>
            <Link
              href="/profile/settings"
              className="text-xs font-bold transition hover:text-[#c5a66c]"
            >
              {t.goProfile} →
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
