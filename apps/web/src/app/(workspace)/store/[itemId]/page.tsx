"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Coins,
  Frame,
  Image as ImageIcon,
  Palette,
  ShieldCheck,
  Sparkles,
  WandSparkles,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import "./detail.css";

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
  metadata: Record<string, unknown> | null;
};

const typeInfo: Record<string, {
  fr: string;
  ru: string;
  icon: typeof ImageIcon;
}> = {
  cover: { fr: "Couverture de profil", ru: "Обложка профиля", icon: ImageIcon },
  avatar_frame: { fr: "Cadre d'avatar", ru: "Рамка аватара", icon: Frame },
  badge: { fr: "Badge", ru: "Значок", icon: BadgeCheck },
  theme: { fr: "Thème", ru: "Тема", icon: Palette },
  effect: { fr: "Effet visuel", ru: "Визуальный эффект", icon: WandSparkles },
};

export default function StoreItemDetailPage() {
  const params = useParams<{ itemId: string }>();
  const router = useRouter();
  const { locale } = useLanguage();
  const fr = locale === "fr";
  const supabase = useMemo(() => createClient(), []);

  const [item, setItem] = useState<StoreItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  const itemId = params.itemId;

  useEffect(() => {
    let cancelled = false;

    async function loadItem() {
      const { data, error } = await supabase
        .from("city_store_items")
        .select(
          "id,slug,item_type,name,description,asset_url,preview_url,price_vcoins,is_active,is_featured,is_default,display_order,metadata"
        )
        .eq("id", itemId)
        .eq("is_active", true)
        .maybeSingle();

      if (cancelled) return;

      if (error || !data) {
        setItem(null);
        setUnavailable(true);
      } else {
        setItem(data as StoreItem);
        setUnavailable(false);
      }

      setLoading(false);
    }

    if (itemId) {
      void loadItem();
    }

    return () => {
      cancelled = true;
    };
  }, [supabase, itemId]);

  if (loading) {
    return (
      <main className="city-detail-page">
        <div className="city-detail-loading">
          <div className="city-detail-spinner" />
          {fr ? "Chargement de l'article..." : "Загрузка товара..."}
        </div>
      </main>
    );
  }

  if (unavailable || !item) {
    return (
      <main className="city-detail-page">
        <div className="city-detail-unavailable">
          <div className="city-detail-unavailable-icon">
            <ShieldCheck size={30} />
          </div>
          <h1>{fr ? "Article indisponible" : "Товар недоступен"}</h1>
          <p>
            {fr
              ? "Cet article n'existe pas ou n'est plus disponible dans le CITY Store."
              : "Этот товар не существует или больше недоступен в CITY Store."}
          </p>
          <button type="button" onClick={() => router.push("/store")}>
            <ArrowLeft size={17} />
            {fr ? "Retour au Store" : "Вернуться в магазин"}
          </button>
        </div>
      </main>
    );
  }

  const info = typeInfo[item.item_type] ?? {
    fr: "Personnalisation",
    ru: "Персонализация",
    icon: Sparkles,
  };

  const TypeIcon = info.icon;
  const imageUrl = item.preview_url || item.asset_url;
  const rarity = typeof item.metadata?.rarity === "string"
    ? item.metadata.rarity
    : null;
  const background = typeof item.metadata?.background === "string"
    ? item.metadata.background
    : null;

  const price = new Intl.NumberFormat(fr ? "fr-FR" : "ru-RU").format(
    item.price_vcoins
  );

  return (
    <main className="city-detail-page">
      <div className="city-detail-container">
        <button
          type="button"
          className="city-detail-back"
          onClick={() => router.push("/store")}
        >
          <ArrowLeft size={17} />
          {fr ? "Retour au catalogue" : "Назад в каталог"}
        </button>

        <div className="city-detail-layout">
          <section className="city-detail-preview-panel">
            <div className="city-detail-preview-top">
              <span>
                <Sparkles size={15} />
                {fr ? "APERÇU DE L'ARTICLE" : "ПРЕДПРОСМОТР ТОВАРА"}
              </span>

              {item.is_featured && (
                <span className="city-detail-featured">
                  <Sparkles size={13} />
                  {fr ? "À LA UNE" : "РЕКОМЕНДУЕМ"}
                </span>
              )}
            </div>

            <div className="city-detail-image-area">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={item.name}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 850px) 100vw, 58vw"
                  className="city-detail-image"
                />
              ) : (
                <div
                  className="city-detail-image-fallback"
                  style={background ? { background } : undefined}
                >
                  <TypeIcon size={64} strokeWidth={1.2} />
                  <span>{item.name}</span>
                </div>
              )}
            </div>

            <p className="city-detail-preview-caption">
              {fr
                ? "Prévisualisation de l'article enregistré dans le catalogue."
                : "Предпросмотр товара из каталога."}
            </p>
          </section>

          <section className="city-detail-information">
            <div className="city-detail-eyebrow">
              <TypeIcon size={15} />
              {fr ? info.fr : info.ru}
            </div>

            <h1>{item.name}</h1>

            <p className="city-detail-description">
              {item.description ||
                (fr
                  ? "Aucune description supplémentaire."
                  : "Дополнительное описание отсутствует.")}
            </p>

            <div className="city-detail-tags">
              {item.is_default && (
                <span className="city-detail-tag default">
                  <ShieldCheck size={14} />
                  {fr ? "Article par défaut" : "Стандартный товар"}
                </span>
              )}

              {rarity && (
                <span className="city-detail-tag rarity">
                  <Sparkles size={14} />
                  {rarity}
                </span>
              )}
            </div>

            <div className="city-detail-separator" />

            <div className="city-detail-price-label">
              {fr ? "Prix de l'article" : "Цена товара"}
            </div>

            <div className="city-detail-price">
              {item.price_vcoins === 0 ? (
                <span className="city-detail-free">
                  {fr ? "Gratuit" : "Бесплатно"}
                </span>
              ) : (
                <>
                  <Coins size={24} />
                  <strong>{price}</strong>
                  <span>V-Coins</span>
                </>
              )}
            </div>

            <div className="city-detail-notice">
              <ShieldCheck size={19} />
              <p>
                {fr
                  ? "Les achats seront activés via un service sécurisé après finalisation du système de transaction."
                  : "Покупки будут доступны через защищённый сервис после завершения системы транзакций."}
              </p>
            </div>

            <div className="city-detail-facts">
              <div>
                <span>{fr ? "Catégorie" : "Категория"}</span>
                <strong>{fr ? info.fr : info.ru}</strong>
              </div>
              <div>
                <span>{fr ? "Disponibilité" : "Доступность"}</span>
                <strong>{fr ? "Disponible" : "Доступен"}</strong>
              </div>
              <div>
                <span>{fr ? "Référence" : "Артикул"}</span>
                <strong>{item.slug}</strong>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}