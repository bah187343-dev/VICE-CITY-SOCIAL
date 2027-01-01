"use client";

import { useLanguage } from "@/components/LanguageProvider";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "../marketplace.css";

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
  city: string | null;
  country: string | null;
  published_at: string | null;
  created_at: string;
};

type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
};

type Media = {
  id: string;
  asset_url: string;
  thumbnail_url: string | null;
  media_type: string;
};

export default function MarketplaceDetailPage() {
  const params = useParams<{ listingId: string }>();
  const { locale } = useLanguage();
  const ru = locale === "ru";

  const [item, setItem] = useState<Listing | null>(null);
  const [seller, setSeller] = useState<Profile | null>(null);
  const [media, setMedia] = useState<Media[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadListing() {
      setLoading(true);
      setError(false);

      try {
        const supabase = createClient();

        const result = await supabase
          .from("marketplace_listings")
          .select("*")
          .eq("id", params.listingId)
          .eq("status", "published")
          .maybeSingle();

        if (result.error) throw result.error;

        if (!result.data) {
          if (active) setItem(null);
          return;
        }

        const listing = result.data as Listing;

        const [profileResult, mediaResult] = await Promise.all([
          supabase
            .from("profiles")
            .select("id,username,display_name,avatar_url")
            .eq("id", listing.seller_id)
            .maybeSingle(),
          supabase
            .from("marketplace_listing_media")
            .select("id,asset_url,thumbnail_url,media_type")
            .eq("listing_id", listing.id)
            .order("sort_order"),
        ]);

        if (!active) return;

        setItem(listing);
        setSeller((profileResult.data as Profile | null) ?? null);
        setMedia((mediaResult.data ?? []) as Media[]);
        setSelectedImage(0);
      } catch (caught) {
        console.error("Marketplace detail error:", caught);
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadListing();

    return () => {
      active = false;
    };
  }, [params.listingId]);

  if (loading) {
    return (
      <div className="vc-market market-detail-state">
        <span className="market-spinner" />
        {ru ? "Загрузка объявления..." : "Chargement de l'annonce..."}
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="vc-market market-detail-state">
        <div className="market-detail-state-symbol">VC</div>
        <h2>{ru ? "Объявление недоступно" : "Annonce indisponible"}</h2>
        <p>
          {ru
            ? "Объявление не найдено или больше недоступно."
            : "Cette annonce est introuvable ou n'est plus disponible."}
        </p>
        <Link href="/marketplace" className="market-back-link">
          {ru ? "Вернуться в Marketplace" : "Retour au Marketplace"} ↗
        </Link>
      </div>
    );
  }

  const sellerName =
    seller?.display_name ||
    seller?.username ||
    (ru ? "Продавец" : "Vendeur");

  const kind =
    item.listing_type === "digital"
      ? ru ? "Цифровой товар" : "Produit numérique"
      : item.listing_type === "service"
        ? ru ? "Услуга" : "Service"
        : ru ? "Физический товар" : "Produit physique";

  const price =
    item.price_type === "negotiable"
      ? ru ? "Цена договорная" : "Prix négociable"
      : item.price_type === "free" || item.price_minor <= 0
        ? ru ? "Бесплатно" : "Gratuit"
        : new Intl.NumberFormat(ru ? "ru-RU" : "fr-FR", {
            style: "currency",
            currency: "RUB",
            maximumFractionDigits: 2,
          }).format(item.price_minor / 100);

  const location = [item.city, item.country].filter(Boolean).join(", ");

  const conditionLabels: Record<string, { fr: string; ru: string }> = {
    new: { fr: "Neuf", ru: "Новое" },
    like_new: { fr: "Comme neuf", ru: "Как новое" },
    good: { fr: "Bon état", ru: "Хорошее состояние" },
    fair: { fr: "État correct", ru: "Удовлетворительное состояние" },
    used: { fr: "Occasion", ru: "Б/у" },
    not_applicable: { fr: "Non applicable", ru: "Не применимо" },
  };

  const condition = item.condition
    ? conditionLabels[item.condition]
      ? ru
        ? conditionLabels[item.condition].ru
        : conditionLabels[item.condition].fr
      : item.condition
    : null;

  const publishedDate = item.published_at || item.created_at;
  const formattedDate = publishedDate
    ? new Intl.DateTimeFormat(ru ? "ru-RU" : "fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(publishedDate))
    : null;

  return (
    <main className="vc-market market-detail-page">
      <div className="market-detail-breadcrumb">
        <Link href="/marketplace">Marketplace</Link>
        <span>/</span>
        <span>{ru ? "Объявление" : "Annonce"}</span>
      </div>

      <div className="market-detail-layout">
        <section className="market-detail-gallery">
          <div className="market-detail-main-image">
            {media.length > 0 ? (
              <img
                src={media[selectedImage]?.asset_url || media[0].asset_url}
                alt={item.title}
              />
            ) : (
              <div className="market-image-placeholder">
                <span>VC</span>
                <small>{ru ? "Нет изображения" : "Aucune image disponible"}</small>
              </div>
            )}
            <span className="market-detail-image-mark">VICE CITY / MARKET</span>
          </div>

          {media.length > 1 && (
            <div className="market-detail-thumbs">
              {media.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  className={selectedImage === index ? "active" : ""}
                  onClick={() => setSelectedImage(index)}
                  aria-label={
                    ru
                      ? `Показать изображение ${index + 1}`
                      : `Afficher l'image ${index + 1}`
                  }
                >
                  <img src={image.thumbnail_url || image.asset_url} alt="" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="market-detail-info">
          <span className="market-eyebrow">
            <span className="market-eyebrow-dot" />
            {kind}
          </span>

          <h1>{item.title}</h1>

          <div className="market-detail-price">{price}</div>
          <span className="market-detail-currency-note">
            {ru ? "Российский рубль (RUB)" : "Rouble russe (RUB)"}
          </span>

          <div className="market-detail-meta">
            <span>
              <span aria-hidden="true">⌖</span>{" "}
              {location || (ru ? "Местоположение не указано" : "Localisation non précisée")}
            </span>
            {condition && (
              <span>{ru ? "Состояние" : "État"} : {condition}</span>
            )}
            {formattedDate && (
              <span>{ru ? "Опубликовано" : "Publié le"} : {formattedDate}</span>
            )}
          </div>

          <div className="market-detail-divider" />

          <h2>{ru ? "Описание" : "Description"}</h2>
          <p className="market-detail-description">
            {item.description || (ru ? "Описание не добавлено." : "Aucune description fournie.")}
          </p>

          <div className="market-detail-divider" />

          <div className="market-seller-panel">
            <div className="market-seller-heading">
              {ru ? "Информация о продавце" : "Informations sur le vendeur"}
            </div>

            <div className="market-seller-profile">
              {seller?.avatar_url ? (
                <img src={seller.avatar_url} alt="" />
              ) : (
                <span className="market-avatar-fallback">
                  {sellerName.slice(0, 1).toUpperCase()}
                </span>
              )}

              <div>
                <strong>{sellerName}</strong>
                {seller?.username && <span>@{seller.username}</span>}
              </div>

              {seller?.username && (
                <Link href={`/profile/${seller.username}`}>
                  {ru ? "Профиль" : "Voir le profil"} ↗
                </Link>
              )}
            </div>

            <p>
              {ru
                ? "Свяжитесь с продавцом через сообщения VICE CITY. Покупка и оплата организуются напрямую между участниками, вне платформы."
                : "Contacte le vendeur via la messagerie VICE CITY. L'achat et le paiement sont organisés directement entre les membres, hors plateforme."}
            </p>
          </div>

          <Link className="market-contact-button" href="/messages">
            {ru ? "Написать продавцу" : "Contacter le vendeur"}
            <span aria-hidden="true">↗</span>
          </Link>

          <Link className="market-back-link" href="/marketplace">
            ← {ru ? "Все объявления" : "Toutes les annonces"}
          </Link>
        </section>
      </div>
    </main>
  );
}