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
    title: "CITY STORE", subtitle: "Персонализируй своё пространство.",
    all: "Все", cover: "Обложки", avatar_frame: "Рамки аватара",
    badge: "Значки", theme: "Темы", effect: "Эффекты",
    owned: "Уже приобретено", equip: "Использовать",
    equipped: "Установлено", buy: "Приобрести",
    free: "Получить бесплатно", featured: "Рекомендуем",
    coins: "V-Coins", back: "Назад в магазин",
    empty: "В этой категории пока нет товаров.",
    success: "Покупка выполнена успешно.",
    equipSuccess: "Предмет установлен в профиле.",
    error: "Не удалось выполнить операцию.",
    loading: "Обработка...", unavailable: "Товар недоступен",
    description: "Описание", yourItem: "Твой предмет",
    secure: "Покупки защищены. Списываются только доступные V-Coins.",
    default: "Бесплатная обложка, доступная каждому участнику CITY."
  },
  fr: {
    title: "CITY STORE", subtitle: "Personnalise ton univers.",
    all: "Tout", cover: "Couvertures", avatar_frame: "Cadres d’avatar",
    badge: "Badges", theme: "Thèmes", effect: "Effets",
    owned: "Déjà acquis", equip: "Équiper",
    equipped: "Équipé", buy: "Acheter",
    free: "Obtenir gratuitement", featured: "À découvrir",
    coins: "V-Coins", back: "Retour à la boutique",
    empty: "Aucun article dans cette catégorie pour le moment.",
    success: "Achat effectué avec succès.",
    equipSuccess: "Article équipé sur ton profil.",
    error: "Impossible de réaliser cette opération.",
    loading: "Traitement...", unavailable: "Article indisponible",
    description: "Description", yourItem: "Ton article",
    secure: "Achats sécurisés. Seuls les V-Coins disponibles sont débités.",
    default: "Couverture gratuite disponible pour chaque membre de CITY."
  },
  en: {
    title: "CITY STORE", subtitle: "Make your space yours.",
    all: "All", cover: "Covers", avatar_frame: "Avatar frames",
    badge: "Badges", theme: "Themes", effect: "Effects",
    owned: "Already owned", equip: "Equip",
    equipped: "Equipped", buy: "Purchase",
    free: "Get for free", featured: "Featured",
    coins: "V-Coins", back: "Back to store",
    empty: "No items in this category yet.",
    success: "Purchase completed successfully.",
    equipSuccess: "Item equipped on your profile.",
    error: "The operation could not be completed.",
    loading: "Processing...", unavailable: "Item unavailable",
    description: "Description", yourItem: "Your item",
    secure: "Secure purchases. Only available V-Coins are charged.",
    default: "Free cover available to every CITY member."
  },
  es: {
    title: "CITY STORE", subtitle: "Personaliza tu espacio.",
    all: "Todo", cover: "Portadas", avatar_frame: "Marcos de avatar",
    badge: "Insignias", theme: "Temas", effect: "Efectos",
    owned: "Ya adquirido", equip: "Equipar",
    equipped: "Equipado", buy: "Comprar",
    free: "Obtener gratis", featured: "Destacado",
    coins: "V-Coins", back: "Volver a la tienda",
    empty: "Todavía no hay artículos en esta categoría.",
    success: "Compra realizada correctamente.",
    equipSuccess: "Artículo equipado en tu perfil.",
    error: "No se pudo completar la operación.",
    loading: "Procesando...", unavailable: "Artículo no disponible",
    description: "Descripción", yourItem: "Tu artículo",
    secure: "Compras seguras. Solo se descuentan los V-Coins disponibles.",
    default: "Portada gratuita disponible para todos los miembros de CITY."
  }
};

type Locale = keyof typeof translations;

const categories = ["all", "cover", "avatar_frame", "badge", "theme", "effect"] as const;

export function StoreExperience({ items, inventory, equipped, detailItem }: Props) {
  const { locale } = useLanguage();
  const t = translations[(locale in translations ? locale : "ru") as Locale];
  const router = useRouter();
  const [category, setCategory] = useState<(typeof categories)[number]>("all");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const owned = useMemo(
    () => new Map(inventory.map((entry) => [entry.item_id, entry])),
    [inventory]
  );

  const equippedBySlot = useMemo(() => {
    const result: Record<string, string> = {};
    for (const entry of equipped) {
      const ownedItem = inventory.find((item) => item.id === entry.inventory_id);
      if (ownedItem) result[entry.slot] = ownedItem.item_id;
    }
    return result;
  }, [equipped, inventory]);

  const visibleItems = items.filter(
    (item) => category === "all" || item.item_type === category
  );

  async function purchase(item: Item) {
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

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t.error);
      }

      setMessage(t.success);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.error);
    } finally {
      setBusy(null);
    }
  }

  async function equip(item: Item) {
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

      setMessage(t.equipSuccess);
      router.refresh();
    } catch {
      setMessage(t.error);
    } finally {
      setBusy(null);
    }
  }

  function action(item: Item) {
    const inventoryItem = owned.get(item.id);
    const isEquipped = equippedBySlot[item.item_type] === item.id;
    const isBusy = busy === item.id;

    if (isBusy) {
      return <button disabled className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white opacity-70">{t.loading}</button>;
    }

    if (inventoryItem && isEquipped) {
      return <button disabled className="rounded-xl border border-emerald-500/40 px-5 py-3 text-sm font-semibold text-emerald-600">{t.equipped} ✓</button>;
    }

    if (inventoryItem) {
      return <button onClick={() => equip(item)} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">{t.equip}</button>;
    }

    return (
      <button onClick={() => purchase(item)} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">
        {item.price_vcoins === 0 ? t.free : `${t.buy} · ${item.price_vcoins} ◈`}
      </button>
    );
  }

  function preview(item: Item) {
    const background =
      typeof item.metadata?.background === "string"
        ? item.metadata.background
        : "linear-gradient(135deg,#10264a,#1d4ed8,#172033)";

    return (
      <div
        className="relative flex h-44 items-center justify-center overflow-hidden rounded-2xl border border-white/10"
        style={{
          backgroundImage: item.preview_url || item.asset_url
            ? `url("${item.preview_url || item.asset_url}")`
            : background,
          backgroundSize: "cover",
          backgroundPosition: "center"
        }}
      >
        {!item.preview_url && !item.asset_url && (
          <span className="text-3xl font-black tracking-[0.3em] text-white">CITY</span>
        )}
        {item.is_featured && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-900">
            {t.featured}
          </span>
        )}
      </div>
    );
  }

  if (detailItem !== undefined) {
    if (!detailItem) {
      return (
        <section className="mx-auto max-w-5xl p-6">
          <p className="text-slate-500">{t.unavailable}</p>
          <Link href="/store" className="mt-4 inline-block text-blue-600">← {t.back}</Link>
        </section>
      );
    }

    const item = detailItem;

    return (
      <section className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
        <Link href="/store" className="text-sm font-semibold text-blue-600">← {t.back}</Link>
        <div className="grid gap-8 md:grid-cols-2">
          <div>{preview(item)}</div>
          <div className="flex flex-col justify-center">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-blue-600">VICE CITY / STORE</span>
            <h1 className="mt-3 text-3xl font-black tracking-tight">{item.name}</h1>
            <p className="mt-5 text-sm leading-7 text-slate-500">{item.description || (item.is_default ? t.default : "")}</p>
            <div className="mt-6 text-2xl font-black">{item.price_vcoins === 0 ? "FREE" : `${item.price_vcoins.toLocaleString()} ◈`}</div>
            <p className="mt-3 text-xs text-slate-500">{t.secure}</p>
            <div className="mt-7">{action(item)}</div>
            {message && <p role="status" className="mt-4 text-sm text-blue-600">{message}</p>}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl space-y-7 p-4 sm:p-8">
      <header className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-700 p-7 text-white sm:p-10">
        <span className="text-xs font-bold tracking-[0.3em] text-blue-200">VICE CITY / DIGITAL GOODS</span>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">{t.title}</h1>
        <p className="mt-3 max-w-xl text-sm text-blue-100">{t.subtitle}</p>
        <p className="mt-5 text-xs text-blue-200">{t.secure}</p>
      </header>

      <nav className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((entry) => (
          <button
            key={entry}
            onClick={() => setCategory(entry)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              category === entry
                ? "bg-blue-700 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300"
            }`}
          >
            {t[entry]}
          </button>
        ))}
      </nav>

      {message && <p role="status" className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">{message}</p>}

      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-500">{t.empty}</div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <Link href={`/store/${item.id}`} aria-label={item.name}>
                {preview(item)}
              </Link>
              <div className="p-2 pt-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-slate-900">{item.name}</h2>
                    <p className="mt-1 text-xs text-slate-500">{t[item.item_type]}</p>
                  </div>
                  <span className="shrink-0 text-sm font-black text-slate-900">
                    {item.price_vcoins === 0 ? "FREE" : `${item.price_vcoins.toLocaleString()} ◈`}
                  </span>
                </div>
                {item.description && <p className="mt-3 line-clamp-2 text-sm text-slate-500">{item.description}</p>}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <Link href={`/store/${item.id}`} className="text-sm font-semibold text-blue-600">{t.description} ↗</Link>
                  {action(item)}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
