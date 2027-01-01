"use client";
import { useLanguage } from "@/components/LanguageProvider";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "../marketplace.css";

type Listing = {
  id: string; seller_id: string; category_id: string | null; title: string;
  description: string; listing_type: string; condition: string | null;
  price_type: string; price_minor: number; currency: string;
  accepts_vcoins: boolean; price_vcoins: number | null; city: string | null;
  country: string | null; published_at: string | null; created_at: string;
};
type Profile = { id: string; username: string | null; display_name: string | null; avatar_url: string | null };
type Media = { id: string; asset_url: string; thumbnail_url: string | null; media_type: string };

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
    const load = async () => {
      try {
        const supabase = createClient();
        const result = await supabase.from("marketplace_listings").select("*").eq("id", params.listingId).maybeSingle();
        if (result.error) throw result.error;
        if (!result.data) {
          if (active) setItem(null);
          return;
        }
        const listing = result.data as Listing;
        const [profileResult, mediaResult] = await Promise.all([
          supabase.from("profiles").select("id,username,display_name,avatar_url").eq("id", listing.seller_id).maybeSingle(),
          supabase.from("marketplace_listing_media").select("id,asset_url,thumbnail_url,media_type").eq("listing_id", listing.id).order("sort_order"),
        ]);
        if (!active) return;
        setItem(listing);
        setSeller((profileResult.data as Profile | null) ?? null);
        setMedia((mediaResult.data ?? []) as Media[]);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [params.listingId]);

  const price = item?.price_minor
    ? (() => { try { return new Intl.NumberFormat(ru ? "ru-RU" : "fr-FR", { style: "currency", currency: item.currency || "EUR" }).format(item.price_minor / 100); } catch { return `${item.price_minor / 100} ${item.currency}`; } })()
    : (ru ? "Бесплатно" : "Gratuit");

  const title = ru ? "Объявление" : "Annonce";
  if (loading) return <div className="vc-market market-detail-state">{ru ? "Загрузка..." : "Chargement..."}</div>;
  if (error || !item) return <div className="vc-market market-detail-state"><h2>{ru ? "Объявление недоступно" : "Annonce indisponible"}</h2><Link href="/marketplace">{ru ? "Вернуться в Marketplace" : "Retour au Marketplace"}</Link></div>;

  const sellerName = seller?.display_name || seller?.username || (ru ? "Продавец" : "Vendeur");
  const kind = item.listing_type === "digital" ? (ru ? "Цифровой товар" : "Produit numérique") : item.listing_type === "service" ? (ru ? "Услуга" : "Service") : (ru ? "Физический товар" : "Produit physique");

  return (
    <div className="vc-market">
      <div className="market-detail-breadcrumb"><Link href="/marketplace">Marketplace</Link><span>/</span><span>{title}</span></div>
      <div className="market-detail-layout">
        <section className="market-detail-gallery">
          <div className="market-detail-main-image">
            {media.length ? <img src={media[selectedImage]?.asset_url} alt={item.title} /> : <div className="market-image-placeholder"><span>VC</span><small>{ru ? "Нет изображения" : "Aucune image disponible"}</small></div>}
          </div>
          {media.length > 1 && <div className="market-detail-thumbs">{media.map((image, index) => <button key={image.id} className={selectedImage === index ? "active" : ""} onClick={() => setSelectedImage(index)}><img src={image.thumbnail_url || image.asset_url} alt="" /></button>)}</div>}
        </section>

        <section className="market-detail-info">
          <span className="market-eyebrow"><span className="market-eyebrow-dot" />{kind}</span>
          <h1>{item.title}</h1>
          <div className="market-detail-price">{item.price_type === "negotiable" ? (ru ? "Цена договорная" : "Prix négociable") : price}</div>
          {item.accepts_vcoins && <div className="market-vcoin-detail">◈ {ru ? "Продавец принимает V-Coins — условия уточняются напрямую." : "Le vendeur accepte les V-Coins — modalités à convenir directement."}</div>}
          <div className="market-detail-meta">
            <span>⌖ {item.city || item.country || (ru ? "Местоположение не указано" : "Localisation non précisée")}</span>
            {item.condition && <span>{ru ? "Состояние" : "État"} : {item.condition}</span>}
          </div>
          <div className="market-detail-divider" />
          <h2>{ru ? "Описание" : "Description"}</h2>
          <p className="market-detail-description">{item.description || (ru ? "Описание не добавлено." : "Aucune description fournie.")}</p>
          <div className="market-detail-divider" />
          <div className="market-seller-panel">
            <div className="market-seller-heading">{ru ? "Продавец" : "Vendeur"}</div>
            <div className="market-seller-profile">
              {seller?.avatar_url ? <img src={seller.avatar_url} alt="" /> : <span className="market-avatar-fallback">{sellerName.slice(0, 1).toUpperCase()}</span>}
              <div><strong>{sellerName}</strong>{seller?.username && <span>@{seller.username}</span>}</div>
              <Link href={seller?.username ? `/profile/${seller.username}` : "/messages"}>{ru ? "Профиль" : "Voir le profil"} ↗</Link>
            </div>
            <p>{ru ? "Свяжись с продавцом через профиль или личные сообщения. Покупка и оплата проходят вне платформы." : "Contacte le vendeur via son profil ou la messagerie. L'achat et le paiement se règlent directement entre vous, hors plateforme."}</p>
          </div>
          <Link className="market-contact-button" href={seller?.username ? `/profile/${seller.username}` : "/messages"}>{ru ? "Связаться с продавцом" : "Contacter le vendeur"} <span>↗</span></Link>
          <Link className="market-back-link" href="/marketplace">← {ru ? "Все объявления" : "Toutes les annonces"}</Link>
        </section>
      </div>
    </div>
  );
}