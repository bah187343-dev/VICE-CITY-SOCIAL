"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Coins,
  Frame,
  Image as ImageIcon,
  LockKeyhole,
  Palette,
  ShieldCheck,
  ShoppingBag,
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

type StoreInventory = {
  id: string;
  item_id: string;
};

const typeInfo: Record<
  string,
  { fr: string; ru: string; icon: typeof ImageIcon }
> = {
  cover: {
    fr: "Couverture de profil",
    ru: "Обложка профиля",
    icon: ImageIcon,
  },
  avatar_frame: {
    fr: "Cadre d'avatar",
    ru: "Рамка аватара",
    icon: Frame,
  },
  badge: {
    fr: "Badge",
    ru: "Значок",
    icon: BadgeCheck,
  },
  theme: {
    fr: "Thème",
    ru: "Тема",
    icon: Palette,
  },
  effect: {
    fr: "Effet visuel",
    ru: "Визуальный эффект",
    icon: WandSparkles,
  },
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

  const [userId, setUserId] = useState<string | null>(null);
  const [inventoryId, setInventoryId] = useState<string | null>(null);
  const [isEquipped, setIsEquipped] = useState(false);
  const [accountLoading, setAccountLoading] = useState(true);

  const [actionLoading, setActionLoading] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const itemId = params.itemId;

  const loadOwnership = useCallback(async (targetUserId: string) => {
    const { data: inventory } = await supabase
      .from("city_store_inventory")
      .select("id,item_id")
      .eq("user_id", targetUserId)
      .eq("item_id", itemId)
      .maybeSingle();

    const owned = (inventory as StoreInventory | null) ?? null;
    setInventoryId(owned?.id ?? null);

    if (!owned) {
      setIsEquipped(false);
      return;
    }

    const { data: equippedRows } = await supabase
      .from("city_store_equipped")
      .select("inventory_id")
      .eq("user_id", targetUserId)
      .eq("inventory_id", owned.id);

    setIsEquipped(Boolean(equippedRows?.length));
  }, [supabase, itemId]);

  useEffect(() => {
    let cancelled = false;

    async function loadPage() {
      setLoading(true);
      setAccountLoading(true);

      const [{ data, error }, { data: authData }] = await Promise.all([
        supabase
          .from("city_store_items")
          .select(
            "id,slug,item_type,name,description,asset_url,preview_url,price_vcoins,is_active,is_featured,is_default,display_order,metadata"
          )
          .eq("id", itemId)
          .eq("is_active", true)
          .maybeSingle(),
        supabase.auth.getUser(),
      ]);

      if (cancelled) return;

      if (error || !data) {
        setItem(null);
        setUnavailable(true);
      } else {
        setItem(data as StoreItem);
        setUnavailable(false);
      }

      const currentUserId = authData.user?.id ?? null;
      setUserId(currentUserId);

      if (currentUserId && data) {
        const { data: inventory } = await supabase
          .from("city_store_inventory")
          .select("id,item_id")
          .eq("user_id", currentUserId)
          .eq("item_id", itemId)
          .maybeSingle();

        if (cancelled) return;

        const owned = (inventory as StoreInventory | null) ?? null;
        setInventoryId(owned?.id ?? null);

        if (owned) {
          const { data: equippedRows } = await supabase
            .from("city_store_equipped")
            .select("inventory_id")
            .eq("user_id", currentUserId)
            .eq("inventory_id", owned.id);

          if (cancelled) return;
          setIsEquipped(Boolean(equippedRows?.length));
        } else {
          setIsEquipped(false);
        }
      } else {
        setInventoryId(null);
        setIsEquipped(false);
      }

      if (!cancelled) {
        setLoading(false);
        setAccountLoading(false);
      }
    }

    if (itemId) {
      void loadPage();
    }

    return () => {
      cancelled = true;
    };
  }, [supabase, itemId]);

  const handlePurchase = async () => {
    if (!item || actionLoading) return;

    if (!userId) {
      router.push("/login");
      return;
    }

    setActionLoading(true);
    setNotice(null);

    try {
      const storageKey = `vc-store-purchase:${userId}:${item.id}`;
      let idempotencyKey = window.sessionStorage.getItem(storageKey);

      if (!idempotencyKey) {
        idempotencyKey = window.crypto.randomUUID();
        window.sessionStorage.setItem(storageKey, idempotencyKey);
      }

      const { data, error } = await supabase.rpc(
        "purchase_city_store_item",
        {
          target_user: userId,
          target_item_id: item.id,
          target_idempotency_key: idempotencyKey,
        }
      );

      if (error) {
        const rawMessage = error.message.toLowerCase();

        if (
          rawMessage.includes("insufficient") ||
          rawMessage.includes("balance") ||
          rawMessage.includes("vcoin")
        ) {
          setNotice({
            type: "error",
            message: fr
              ? "Solde de V-Coins insuffisant. Recharge ton portefeuille pour continuer."
              : "Недостаточно V-Coins. Пополните кошелёк, чтобы продолжить.",
          });
        } else {
          setNotice({
            type: "error",
            message: fr
              ? `L'achat n'a pas abouti : ${error.message}`
              : `Покупка не выполнена: ${error.message}`,
          });
        }
        return;
      }

      if (!data) {
        setNotice({
          type: "error",
          message: fr
            ? "Le service n'a pas retourné de confirmation d'achat."
            : "Сервис не подтвердил покупку.",
        });
        return;
      }

      window.sessionStorage.removeItem(storageKey);

      const returnedInventoryId = String(data);
      setInventoryId(returnedInventoryId);
      setIsEquipped(false);

      await loadOwnership(userId);

      setNotice({
        type: "success",
        message: fr
          ? "Article acheté avec succès ! Il est maintenant dans ton inventaire."
          : "Товар успешно куплен! Теперь он находится в вашем инвентаре.",
      });
    } catch {
      setNotice({
        type: "error",
        message: fr
          ? "Une erreur inattendue est survenue. Réessaie."
          : "Произошла непредвиденная ошибка. Попробуйте ещё раз.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleEquip = async () => {
    if (!inventoryId || !userId || actionLoading || isEquipped) return;

    setActionLoading(true);
    setNotice(null);

    try {
      const { error } = await supabase.rpc("equip_city_store_item", {
        target_inventory_id: inventoryId,
      });

      if (error) {
        setNotice({
          type: "error",
          message: fr
            ? `Impossible d'équiper cet article : ${error.message}`
            : `Не удалось применить товар: ${error.message}`,
        });
        return;
      }

      setIsEquipped(true);

      setNotice({
        type: "success",
        message: fr
          ? "Article équipé avec succès !"
          : "Товар успешно применён!",
      });
    } catch {
      setNotice({
        type: "error",
        message: fr
          ? "Une erreur inattendue est survenue. Réessaie."
          : "Произошла непредвиденная ошибка. Попробуйте ещё раз.",
      });
    } finally {
      setActionLoading(false);
    }
  };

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

  const rarity =
    typeof item.metadata?.rarity === "string"
      ? item.metadata.rarity
      : null;

  const background =
    typeof item.metadata?.background === "string"
      ? item.metadata.background
      : null;

  const price = new Intl.NumberFormat(fr ? "fr-FR" : "ru-RU").format(
    item.price_vcoins
  );

  const actionLabel = accountLoading
    ? fr
      ? "Vérification..."
      : "Проверка..."
    : actionLoading
      ? fr
        ? "Traitement..."
        : "Обработка..."
      : !userId
        ? fr
          ? "Se connecter pour continuer"
          : "Войти, чтобы продолжить"
        : inventoryId
          ? isEquipped
            ? fr
              ? "Article déjà équipé"
              : "Уже применено"
            : fr
              ? "Équiper cet article"
              : "Применить товар"
          : item.price_vcoins === 0
            ? fr
              ? "Obtenir gratuitement"
              : "Получить бесплатно"
            : fr
              ? "Acheter cet article"
              : "Купить товар";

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

              {inventoryId && (
                <span className="city-detail-tag owned">
                  <Check size={14} />
                  {fr ? "Dans ton inventaire" : "В инвентаре"}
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

            {notice && (
              <div
                className={`city-detail-notice ${notice.type}`}
                role="status"
              >
                {notice.type === "success" ? (
                  <BadgeCheck size={19} />
                ) : notice.type === "error" ? (
                  <ShieldCheck size={19} />
                ) : (
                  <LockKeyhole size={19} />
                )}
                <p>{notice.message}</p>
              </div>
            )}

            <div className="city-detail-actions">
              {inventoryId ? (
                <button
                  type="button"
                  className={`city-detail-action-button ${isEquipped ? "is-equipped" : ""}`}
                  onClick={handleEquip}
                  disabled={accountLoading || actionLoading || isEquipped}
                >
                  {isEquipped ? (
                    <Check size={19} />
                  ) : (
                    <Sparkles size={19} />
                  )}
                  {actionLabel}
                </button>
              ) : (
                <button
                  type="button"
                  className="city-detail-action-button"
                  onClick={handlePurchase}
                  disabled={accountLoading || actionLoading}
                >
                  {!userId ? (
                    <LockKeyhole size={19} />
                  ) : item.price_vcoins === 0 ? (
                    <ShoppingBag size={19} />
                  ) : (
                    <Coins size={19} />
                  )}
                  {actionLabel}
                </button>
              )}

              <p className="city-detail-secure-caption">
                <ShieldCheck size={14} />
                {fr
                  ? "Transaction vérifiée et traitée de manière sécurisée."
                  : "Покупка проверяется и обрабатывается безопасно."}
              </p>
            </div>

            <div className="city-detail-facts">
              <div>
                <span>{fr ? "Catégorie" : "Категория"}</span>
                <strong>{fr ? info.fr : info.ru}</strong>
              </div>
              <div>
                <span>{fr ? "Disponibilité" : "Доступность"}</span>
                <strong>
                  {inventoryId
                    ? fr
                      ? "Possédé"
                      : "Приобретён"
                    : fr
                      ? "Disponible"
                      : "Доступен"}
                </strong>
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