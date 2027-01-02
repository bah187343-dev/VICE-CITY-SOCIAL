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
  const tx = (fr: string, ru: string, en: string, es: string) =>
    locale === "fr" ? fr : locale === "ru" ? ru : locale === "en" ? en : es;
  const localeTag = locale === "ru" ? "ru-RU" : locale === "en" ? "en-GB" : locale === "es" ? "es-ES" : "fr-FR";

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
        {tx("Chargement de l'annonce...", "Загрузка объявления...", "Loading listing...", "Cargando anuncio...")}
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="vc-market market-detail-state">
        <div className="market-detail-state-symbol">VC</div>
        <h2>{tx("Annonce indisponible", "Объявление недоступно", "Listing unavailable", "Anuncio no disponible")}</h2>
        <p>
          {tx("Cette annonce est introuvable ou n'est plus disponible.", "Объявление не найдено или больше недоступно.", "This listing could not be found or is no longer available.", "No se encontró este anuncio o ya no está disponible.")}
        </p>
        <Link href="/marketplace" className="market-back-link">
          {tx("Retour au Marketplace", "Вернуться в Marketplace", "Back to Marketplace", "Volver al Marketplace")} ↗
        </Link>
      </div>
    );
  }

  const sellerName =
    seller?.display_name ||
    seller?.username ||
    (tx("Vendeur", "Продавец", "Seller", "Vendedor"));

  const kind =
    item.listing_type === "digital"
      ? tx("Produit numérique", "Цифровой товар", "Digital product", "Producto digital")
      : item.listing_type === "service"
        ? tx("Service", "Услуга", "Service", "Servicio")
        : tx("Produit physique", "Физический товар", "Physical product", "Producto físico");

  const price =
    item.price_type === "negotiable"
      ? tx("Prix négociable", "Цена договорная", "Negotiable", "Precio negociable")
      : item.price_type === "free" || item.price_minor <= 0
        ? tx("Gratuit", "Бесплатно", "Free", "Gratis")
        : new Intl.NumberFormat(localeTag, {
            style: "currency",
            currency: "RUB",
            maximumFractionDigits: 2,
          }).format(item.price_minor / 100);

  const location = [item.city, item.country].filter(Boolean).join(", ");

  const conditionLabels: Record<string, { fr: string; ru: string; en: string; es: string }> = {
    new: { fr: "Neuf", ru: "Новое", en: "New", es: "Nuevo" },
    like_new: { fr: "Comme neuf", ru: "Как новое", en: "Like new", es: "Como nuevo" },
    good: { fr: "Bon état", ru: "Хорошее состояние", en: "Good condition", es: "Buen estado" },
    fair: { fr: "État correct", ru: "Удовлетворительное состояние", en: "Fair condition", es: "Estado aceptable" },
    used: { fr: "Occasion", ru: "Б/у", en: "Used", es: "Usado" },
    not_applicable: { fr: "Non applicable", ru: "Не применимо", en: "Not applicable", es: "No aplicable" },
  };

  const condition = item.condition
    ? conditionLabels[item.condition]
      ? conditionLabels[item.condition][locale]
      : item.condition
    : null;

  const publishedDate = item.published_at || item.created_at;
  const formattedDate = publishedDate
    ? new Intl.DateTimeFormat(localeTag, {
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
        <span>{tx("Annonce", "Объявление", "Listing", "Anuncio")}</span>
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
                <small>{tx("Aucune image disponible", "Нет изображения", "No image available", "No hay imagen disponible")}</small>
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
                    locale === "ru"
                      ? `Показать изображение ${index + 1}`
                      : locale === "en"
                        ? `Show image ${index + 1}`
                        : locale === "es"
                          ? `Mostrar imagen ${index + 1}`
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
            {tx("Rouble russe (RUB)", "Российский рубль (RUB)", "Russian ruble (RUB)", "Rublo ruso (RUB)")}
          </span>

          <div className="market-detail-meta">
            <span>
              <span aria-hidden="true">⌖</span>{" "}
              {location || (tx("Localisation non précisée", "Местоположение не указано", "Location not specified", "Ubicación no especificada"))}
            </span>
            {condition && (
              <span>{tx("État", "Состояние", "Condition", "Estado")} : {condition}</span>
            )}
            {formattedDate && (
              <span>{tx("Publié le", "Опубликовано", "Published on", "Publicado el")} : {formattedDate}</span>
            )}
          </div>

          <div className="market-detail-divider" />

          <h2>{tx("Description", "Описание", "Description", "Descripción")}</h2>
          <p className="market-detail-description">
            {item.description || (tx("Aucune description fournie.", "Описание не добавлено.", "No description provided.", "No se ha añadido una descripción."))}
          </p>

          <div className="market-detail-divider" />

          <div className="market-seller-panel">
            <div className="market-seller-heading">
              {tx("Informations sur le vendeur", "Информация о продавце", "Seller information", "Información del vendedor")}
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
                  {tx("Voir le profil", "Профиль", "View profile", "Ver perfil")} ↗
                </Link>
              )}
            </div>

            <p>
              {tx("Contacte le vendeur via la messagerie VICE CITY. L'achat et le paiement sont organisés directement entre les membres, hors plateforme.", "Свяжитесь с продавцом через сообщения VICE CITY. Покупка и оплата организуются напрямую между участниками, вне платформы.", "Contact the seller through VICE CITY messages. Purchases and payments are arranged directly between members, outside the platform.", "Contacta con el vendedor mediante los mensajes de VICE CITY. Las compras y los pagos se acuerdan directamente entre los miembros, fuera de la plataforma.")}
            </p>
          </div>

          <Link className="market-contact-button" href="/messages">
            {tx("Contacter le vendeur", "Написать продавцу", "Contact seller", "Contactar con el vendedor")}
            <span aria-hidden="true">↗</span>
          </Link>

          <Link className="market-back-link" href="/marketplace">
            ← {tx("Toutes les annonces", "Все объявления", "All listings", "Todos los anuncios")}
          </Link>
        </section>
      </div>
    </main>
  );
}