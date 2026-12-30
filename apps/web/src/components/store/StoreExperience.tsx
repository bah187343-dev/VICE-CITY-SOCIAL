
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/providers/LanguageProvider";

type Item = {
  id: string;
  slug: string;
  item_type: "cover" | "avatar_frame" | "badge" | "theme" | "effect";
  name: string;
  description: string | null;
  asset_url: string | null;
  preview_url: string | null;
  price_vcoins: number;
  is_featured: boolean;
  is_default: boolean;
  metadata: Record<string, unknown> | null;
};

type Inventory = { id: string; item_id: string };
type Equipped = { slot: string; inventory_id: string };

type Props = {
  items: Item[];
  inventory: Inventory[];
  equipped: Equipped[];
  detailItem?: Item | null;
};

const translations = {
  ru: {
    title: "CITY STORE",
    subtitle: "Создай пространство, которое отражает тебя.",
    description: "Описание",
    all: "Все",
    cover: "Обложки",
    avatar_frame: "Рамки аватара",
    badge: "Значки",
    theme: "Темы",
    effect: "Эффекты",
    owned: "Приобретено",
    equip: "Использовать",
    equipped: "Установлено",
    buy: "Купить",
    free: "Бесплатно",
    featured: "Рекомендуем",
    coins: "V-Coins",
    back: "Назад в магазин",
    empty: "В этой категории пока нет товаров.",
    success: "Покупка успешно завершена.",
    equipSuccess: "Предмет успешно установлен.",
    error: "Не удалось выполнить операцию.",
    loading: "Обработка...",
    unavailable: "Товар недоступен",
    default: "Бесплатная обложка, доступная каждому участнику CITY.",
    secure: "Защищённые покупки. Списываются только доступные V-Coins.",
    search: "Поиск товаров...",
    results: "товаров",
    allItems: "Все товары",
    ownedOnly: "Мои покупки",
    noResults: "Ничего не найдено.",
    view: "Подробнее",
    new: "NEW",
    price: "Стоимость",
    included: "Бесплатно для всех участников CITY",
    yourItem: "Ваш предмет",
    goProfile: "Настроить профиль",
    available: "Доступно в CITY STORE"
  },
  fr: {
    title: "CITY STORE",
    subtitle: "Crée un espace qui te ressemble.",
    description: "Détails",
    all: "Tout",
    cover: "Couvertures",
    avatar_frame: "Cadres d’avatar",
    badge: "Badges",
    theme: "Thèmes",
    effect: "Effets",
    owned: "Acquis",
    equip: "Équiper",
    equipped: "Équipé",
    buy: "Acheter",
    free: "Gratuit",
    featured: "À découvrir",
    coins: "V-Coins",
    back: "Retour à la boutique",
    empty: "Aucun article dans cette catégorie pour le moment.",
    success: "Achat effectué avec succès.",
    equipSuccess: "Article équipé avec succès.",
    error: "Impossible de réaliser cette opération.",
    loading: "Traitement...",
    unavailable: "Article indisponible",
    default: "Couverture gratuite disponible pour chaque membre de CITY.",
    secure: "Achats sécurisés. Seuls les V-Coins disponibles sont débités.",
    search: "Rechercher un article...",
    results: "articles",
    allItems: "Tous les articles",
    ownedOnly: "Mes acquisitions",
    noResults: "Aucun résultat trouvé.",
    view: "Voir les détails",
    new: "NEW",
    price: "Prix",
    included: "Gratuit pour tous les membres CITY",
    yourItem: "Ton article",
    goProfile: "Personnaliser mon profil",
    available: "Disponible dans CITY STORE"
  },
  en: {
    title: "CITY STORE",
    subtitle: "Build a space that feels like yours.",
    description: "Details",
    all: "All",
    cover: "Covers",
    avatar_frame: "Avatar frames",
    badge: "Badges",
    theme: "Themes",
    effect: "Effects",
    owned: "Owned",
    equip: "Equip",
    equipped: "Equipped",
    buy: "Purchase",
    free: "Free",
    featured: "Featured",
    coins: "V-Coins",
    back: "Back to store",
    empty: "No items in this category yet.",
    success: "Purchase completed successfully.",
    equipSuccess: "Item equipped successfully.",
    error: "The operation could not be completed.",
    loading: "Processing...",
    unavailable: "Item unavailable",
    default: "Free cover available to every CITY member.",
    secure: "Secure purchases. Only available V-Coins are charged.",
    search: "Search items...",
    results: "items",
    allItems: "All items",
    ownedOnly: "My collection",
    noResults: "No results found.",
    view: "View details",
    new: "NEW",
    price: "Price",
    included: "Free for all CITY members",
    yourItem: "Your item",
    goProfile: "Customize profile",
    available: "Available in CITY STORE"
  },
  es: {
    title: "CITY STORE",
    subtitle: "Crea un espacio que te represente.",
    description: "Detalles",
    all: "Todo",
    cover: "Portadas",
    avatar_frame: "Marcos de avatar",
    badge: "Insignias",
    theme: "Temas",
    effect: "Efectos",
    owned: "Adquirido",
    equip: "Equipar",
    equipped: "Equipado",
    buy: "Comprar",
    free: "Gratis",
    featured: "Destacado",
    coins: "V-Coins",
    back: "Volver a la tienda",
    empty: "Todavía no hay artículos en esta categoría.",
    success: "Compra realizada correctamente.",
    equipSuccess: "Artículo equipado correctamente.",
    error: "No se pudo completar la operación.",
    loading: "Procesando...",
    unavailable: "Artículo no disponible",
    default: "Portada gratuita disponible para todos los miembros de CITY.",
    secure: "Compras seguras. Solo se descuentan los V-Coins disponibles.",
    search: "Buscar artículos...",
    results: "artículos",
    allItems: "Todos los artículos",
    ownedOnly: "Mis compras",
    noResults: "No se encontraron resultados.",
    view: "Ver detalles",
    new: "NEW",
    price: "Precio",
    included: "Gratis para todos los miembros CITY",
    yourItem: "Tu artículo",
    goProfile: "Personalizar perfil",
    available: "Disponible en CITY STORE"
  }
};

type Locale = keyof typeof translations;
type Category = "all" | Item["item_type"];

const categories: Category[] = [
  "all",
  "cover",
  "avatar_frame",
  "badge",
  "theme",
  "effect"
];

const formatCoins = (value: number) =>
  new Intl.NumberFormat("ru-RU").format(value);

export function StoreExperience({
  items,
  inventory,
  equipped,
  detailItem
}: Props) {
  const { locale } = useLanguage();
  const t = translations[
    (locale in translations ? locale : "ru") as Locale
  ];

  const router = useRouter();

  const [category, setCategory] = useState<Category>("all");
  const [search, setSearch] = useState("");
  const [ownedOnly, setOwnedOnly] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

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

      if (inventoryItem) {
        result[entry.slot] = inventoryItem.item_id;
      }
    }

    return result;
  }, [equipped, inventory]);

  const visibleItems = useMemo(() => {
    return items
      .filter((item) => {
        const matchesCategory =
          category === "all" || item.item_type === category;

        const matchesSearch =
          item.name.toLowerCase().includes(search.toLowerCase()) ||
          (item.description || "").toLowerCase().includes(search.toLowerCase());

        const matchesOwned = !ownedOnly || owned.has(item.id);

        return matchesCategory && matchesSearch && matchesOwned;
      })
      .sort((a, b) => {
        if (a.is_featured !== b.is_featured) {
          return a.is_featured ? -1 : 1;
        }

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
          idempotencyKey: crypto.randomUUID()
        })
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || t.error);
      }

      notify(t.success, "success");
      router.refresh();
    } catch (error) {
      notify(
        error instanceof Error ? error.message : t.error,
        "error"
      );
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
        target_inventory_id: inventoryItem.id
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

    if (loading) {
      return (
        <button
          disabled
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white opacity-70"
        >
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          {t.loading}
        </button>
      );
    }

    if (inventoryItem && isEquipped(item)) {
      return (
        <button
          disabled
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-sm font-bold text-emerald-600"
        >
          ✓ {t.equipped}
        </button>
      );
    }

    if (inventoryItem) {
      return (
        <button
          onClick={() => equip(item)}
          className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 active:scale-[0.98]"
        >
          {t.equip}
        </button>
      );
    }

    return (
      <button
        onClick={() => purchase(item)}
        disabled={Boolean(busy)}
        className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 active:scale-[0.98] disabled:opacity-50"
      >
        {item.price_vcoins === 0
          ? t.free
          : `${t.buy} · ${formatCoins(item.price_vcoins)} ◈`}
      </button>
    );
  }

  function preview(item: Item, large = false) {
    const image = item.preview_url || item.asset_url;

    const background =
      typeof item.metadata?.background === "string"
        ? item.metadata.background
        : "linear-gradient(135deg,#0b1730,#1746a2,#07111f)";

    return (
      <div
        className={`group relative flex items-center justify-center overflow-hidden rounded-2xl border border-white/10 ${
          large ? "min-h-[320px]" : "h-52"
        }`}
        style={{
          backgroundImage: image
            ? `url("${image.replace(/"/g, '\\"')}")`
            : background,
          backgroundSize: "cover",
          backgroundPosition: "center"
        }}
      >
        {!image && (
          <div className="text-center">
            <div className="text-4xl font-black tracking-[0.35em] text-white">
              CITY
            </div>
            <div className="mt-2 text-[10px] font-semibold tracking-[0.4em] text-blue-200">
              VICE CITY SOCIAL
            </div>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10 opacity-70 transition group-hover:opacity-100" />

        {item.is_featured && (
          <span className="absolute left-3 top-3 rounded-full border border-white/30 bg-black/50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
            ✦ {t.featured}
          </span>
        )}

        {item.is_default && (
          <span className="absolute right-3 top-3 rounded-full bg-emerald-500 px-3 py-1.5 text-[10px] font-bold text-white">
            FREE
          </span>
        )}

        {owned.has(item.id) && (
          <span className="absolute bottom-3 right-3 rounded-full border border-white/20 bg-black/60 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
            ✓ {t.owned}
          </span>
        )}
      </div>
    );
  }

  function categoryLabel(type: Category) {
    return t[type];
  }

  if (detailItem !== undefined) {
    if (!detailItem) {
      return (
        <section className="mx-auto max-w-5xl px-5 py-16">
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-white/10 dark:bg-slate-950">
            <div className="text-4xl">◇</div>
            <h1 className="mt-4 text-xl font-black text-slate-900 dark:text-white">
              {t.unavailable}
            </h1>
            <Link
              href="/store"
              className="mt-6 inline-flex rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white"
            >
              ← {t.back}
            </Link>
          </div>
        </section>
      );
    }

    const item = detailItem;

    return (
      <section className="mx-auto max-w-6xl space-y-7 px-4 py-6 sm:px-8 sm:py-10">
        <Link
          href="/store"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-800"
        >
          ← {t.back}
        </Link>

        <div className="grid gap-8 overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-950 sm:p-7 md:grid-cols-2">
          <div>{preview(item, true)}</div>

          <div className="flex flex-col justify-center px-2 py-4 sm:px-5">
            <span className="text-xs font-black uppercase tracking-[0.3em] text-blue-600">
              VICE CITY / STORE
            </span>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                {categoryLabel(item.item_type)}
              </span>

              {item.is_featured && (
                <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                  ✦ {t.featured}
                </span>
              )}
            </div>

            <h1 className="mt-5 text-3xl font-black tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              {item.name}
            </h1>

            <p className="mt-5 text-sm leading-7 text-slate-500 dark:text-slate-400">
              {item.description || (item.is_default ? t.default : t.available)}
            </p>

            <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {t.price}
              </p>

              <div className="mt-2 text-3xl font-black text-slate-950 dark:text-white">
                {item.price_vcoins === 0
                  ? "FREE"
                  : `${formatCoins(item.price_vcoins)} ◈`}
              </div>

              <p className="mt-2 text-xs text-slate-500">
                {item.price_vcoins === 0 ? t.included : t.coins}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {action(item)}
              {owned.has(item.id) && (
                <Link
                  href="/profile/settings"
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-400 dark:border-white/10 dark:text-white"
                >
                  {t.goProfile}
                </Link>
              )}
            </div>

            {message && (
              <p
                role="status"
                className={`mt-5 rounded-xl p-4 text-sm font-medium ${
                  messageType === "success"
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                }`}
              >
                {message}
              </p>
            )}

            <p className="mt-6 text-xs leading-5 text-slate-400">
              🔒 {t.secure}
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl space-y-7 px-4 py-6 sm:px-7 sm:py-9">
      {/* HERO */}
      <header className="relative isolate overflow-hidden rounded-[30px] bg-[#07152e] p-7 text-white shadow-xl shadow-blue-950/10 sm:p-10 lg:p-12">
        <div className="absolute -right-20 -top-32 -z-10 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 -z-10 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.25em] text-blue-200">
            <span className="h-2 w-2 rounded-full bg-blue-400" />
            VICE CITY / DIGITAL GOODS
          </div>

          <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-6xl">
            {t.title}
            <span className="text-blue-400">.</span>
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-7 text-blue-100/70 sm:text-base">
            {t.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-xs text-blue-200/80">
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">
              ◈ {t.coins}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">
              ✦ {t.featured}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">
              🔒 {t.secure}
            </span>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-7 right-8 hidden select-none text-8xl font-black tracking-tighter text-white/[0.04] lg:block">
          CITY
        </div>
      </header>

      {/* FILTERS */}
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-black text-slate-950 dark:text-white">
              {t.allItems}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {visibleItems.length} {t.results}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative">
              <span className="sr-only">{t.search}</span>
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                ⌕
              </span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t.search}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-slate-950 dark:text-white sm:w-64"
              />
            </label>

            <button
              onClick={() => setOwnedOnly((value) => !value)}
              aria-pressed={ownedOnly}
              className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                ownedOnly
                  ? "border-blue-700 bg-blue-700 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-400 dark:border-white/10 dark:bg-slate-950 dark:text-slate-300"
              }`}
            >
              ♧ {t.ownedOnly}
            </button>
          </div>
        </div>

        <nav
          aria-label="Store categories"
          className="flex gap-2 overflow-x-auto pb-2"
        >
          {categories.map((entry) => {
            const count =
              entry === "all"
                ? items.length
                : items.filter((item) => item.item_type === entry).length;

            return (
              <button
                key={entry}
                onClick={() => setCategory(entry)}
                aria-pressed={category === entry}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ${
                  category === entry
                    ? "bg-blue-700 text-white shadow-lg shadow-blue-700/20"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700 dark:border-white/10 dark:bg-slate-950 dark:text-slate-300"
                }`}
              >
                {t[entry]}
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    category === entry
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* NOTIFICATIONS */}
      {message && (
        <div
          role="status"
          className={`flex items-center gap-3 rounded-2xl border p-4 text-sm font-semibold ${
            messageType === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300"
              : "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
          }`}
        >
          <span>{messageType === "success" ? "✓" : "!"}</span>
          {message}
          <button
            onClick={() => setMessage("")}
            className="ml-auto text-lg opacity-60 hover:opacity-100"
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}

      {/* PRODUCT GRID */}
      {visibleItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white/50 px-5 py-20 text-center dark:border-white/10 dark:bg-white/[0.02]">
          <div className="text-5xl text-slate-300">◇</div>
          <h3 className="mt-5 text-lg font-black text-slate-800 dark:text-white">
            {search || ownedOnly ? t.noResults : t.empty}
          </h3>
          <button
            onClick={() => {
              setSearch("");
              setOwnedOnly(false);
              setCategory("all");
            }}
            className="mt-5 text-sm font-bold text-blue-600 hover:text-blue-800"
          >
            {t.allItems}
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-950/5 dark:border-white/10 dark:bg-slate-950 dark:hover:border-blue-500/40"
            >
              <Link
                href={`/store/${item.id}`}
                aria-label={`${t.view}: ${item.name}`}
                className="block"
              >
                {preview(item)}
              </Link>

              <div className="p-3 pt-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600">
                      {categoryLabel(item.item_type)}
                    </p>
                    <h3 className="mt-2 truncate text-lg font-black text-slate-950 dark:text-white">
                      {item.name}
                    </h3>
                  </div>

                  <div className="shrink-0 rounded-xl bg-slate-100 px-3 py-2 text-right dark:bg-white/[0.06]">
                    <p className="text-xs font-black text-slate-900 dark:text-white">
                      {item.price_vcoins === 0
                        ? "FREE"
                        : `${formatCoins(item.price_vcoins)} ◈`}
                    </p>
                    <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                      {item.price_vcoins === 0 ? t.free : t.coins}
                    </p>
                  </div>
                </div>

                {item.description && (
                  <p className="mt-3 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    {item.description}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-white/[0.07]">
                  <Link
                    href={`/store/${item.id}`}
                    className="text-xs font-bold text-blue-600 transition hover:text-blue-800"
                  >
                    {t.view} →
                  </Link>

                  {action(item)}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <footer className="border-t border-slate-200 pt-6 text-center dark:border-white/10">
        <p className="text-xs leading-6 text-slate-400">
          VICE CITY SOCIAL · CITY STORE · {t.secure}
        </p>
      </footer>
    </section>
  );
}
