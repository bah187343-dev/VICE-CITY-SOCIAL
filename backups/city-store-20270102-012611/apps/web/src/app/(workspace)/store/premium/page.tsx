"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  Coins,
  Crown,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Wallet,
  Zap,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import "./premium.css";

type WalletData = {
  purchased_balance: number;
  earned_balance: number;
  reserved_purchased: number;
  reserved_earned: number;
};

type SubscriptionData = {
  status: string;
  current_period_end: string | null;
};

const PRICE = 10000;
const DURATION_DAYS = 30;

export default function PremiumPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const fr = locale === "fr";
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [balance, setBalance] = useState(0);
  const [now, setNow] = useState(0);
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [insufficient, setInsufficient] = useState(false);

  const loadAccount = useCallback(async () => {
    const { data: authData, error: authError } =
      await supabase.auth.getUser();

    setNow(Date.now());
    setError("");

    if (authError || !authData.user) {
      router.replace("/login");
      return;
    }

    const [walletResult, subscriptionResult] = await Promise.all([
      supabase
        .from("wallets")
        .select(
          "purchased_balance,earned_balance,reserved_purchased,reserved_earned"
        )
        .eq("user_id", authData.user.id)
        .maybeSingle(),

      supabase
        .from("user_subscriptions")
        .select("status,current_period_end")
        .eq("user_id", authData.user.id)
        .eq("plan_id", "a7792add-2fa2-4424-a0d7-a1513b358b7a")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    if (walletResult.error) {
      setError(
        fr
          ? "Impossible de consulter ton portefeuille."
          : "Не удалось загрузить кошелёк."
      );
    } else {
      const wallet = walletResult.data as WalletData | null;

      const purchased = Number(wallet?.purchased_balance ?? 0);
      const earned = Number(wallet?.earned_balance ?? 0);
      const reservedPurchased = Number(wallet?.reserved_purchased ?? 0);
      const reservedEarned = Number(wallet?.reserved_earned ?? 0);

      setBalance(
        Math.max(0, purchased - reservedPurchased) +
        Math.max(0, earned - reservedEarned)
      );
    }

    if (subscriptionResult.error) {
      setSubscription(null);
    } else {
      setSubscription(subscriptionResult.data as SubscriptionData | null);
    }

    setLoading(false);
  }, [supabase, router, fr]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAccount();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [loadAccount]);

  const activeSubscription =
    now > 0 &&
    subscription?.status === "active" &&
    !!subscription.current_period_end &&
    new Date(subscription.current_period_end).getTime() > now;

  const formattedBalance = new Intl.NumberFormat(
    fr ? "fr-FR" : "ru-RU"
  ).format(balance);

  const formattedPrice = new Intl.NumberFormat(
    fr ? "fr-FR" : "ru-RU"
  ).format(PRICE);

  const endDate = subscription?.current_period_end
    ? new Intl.DateTimeFormat(fr ? "fr-FR" : "ru-RU", {
        dateStyle: "long",
      }).format(new Date(subscription.current_period_end))
    : "";

  async function purchasePremium() {
    if (processing || loading) return;

    if (balance < PRICE) {
      setInsufficient(true);
      return;
    }

    setProcessing(true);
    setError("");
    setSuccess(false);
    setInsufficient(false);

    try {
      const storageKey = "vice-city-premium-purchase-idempotency";
      let idempotencyKey = window.sessionStorage.getItem(storageKey);
      if (!idempotencyKey) {
        idempotencyKey = crypto.randomUUID();
        window.sessionStorage.setItem(storageKey, idempotencyKey);
      }

      const response = await fetch("/api/premium/purchase", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idempotencyKey }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = String(result.error ?? result.message ?? "");

        if (
          response.status === 409 ||
          message.toLowerCase().includes("insufficient") ||
          message.toLowerCase().includes("insuffisant")
        ) {
          setInsufficient(true);
        } else {
          setError(
            message ||
            (fr
              ? "L'achat n'a pas pu être effectué. Réessaie."
              : "Не удалось выполнить покупку. Попробуй ещё раз.")
          );
        }

        return;
      }

      window.sessionStorage.removeItem(storageKey);
      setSuccess(true);
      await loadAccount();
    } catch {
      setError(
        fr
          ? "Une erreur réseau est survenue. Vérifie ta connexion."
          : "Произошла ошибка сети. Проверь подключение."
      );
    } finally {
      setProcessing(false);
    }
  }

  return (
    <main className="premium-page">
      <div className="premium-container">
        <button
          type="button"
          className="premium-back"
          onClick={() => router.push("/store")}
        >
          <ArrowLeft size={17} />
          {fr ? "Retour au CITY Store" : "Назад в CITY Store"}
        </button>

        <section className="premium-hero">
          <div className="premium-hero-glow" />

          <div className="premium-hero-content">
            <div className="premium-eyebrow">
              <Crown size={15} />
              {fr ? "ABONNEMENT OFFICIEL" : "ОФИЦИАЛЬНАЯ ПОДПИСКА"}
            </div>

            <div className="premium-title-row">
              <div>
                <h1>VICE CITY <span>PREMIUM</span></h1>
                <p>
                  {fr
                    ? "Développe ta présence. Publie. Fais découvrir tes projets."
                    : "Развивай своё присутствие. Публикуй. Показывай свои проекты."}
                </p>
              </div>

              <div className="premium-crown">
                <Crown size={39} strokeWidth={1.5} />
                <Sparkles size={16} />
              </div>
            </div>

            <div className="premium-hero-bottom">
              <span>
                <CheckCircle2 size={15} />
                {fr ? "Accès pendant 30 jours" : "Доступ на 30 дней"}
              </span>
              <span>
                <ShieldCheck size={15} />
                {fr ? "Activation sécurisée" : "Безопасная активация"}
              </span>
            </div>
          </div>
        </section>

        <div className="premium-layout">
          <section className="premium-benefits">
            <div className="premium-section-heading">
              <span>{fr ? "TON ACCÈS PREMIUM" : "ТВОЙ PREMIUM ДОСТУП"}</span>
              <h2>
                {fr ? "Plus de possibilités pour publier." : "Больше возможностей для публикаций."}
              </h2>
              <p>
                {fr
                  ? "L'abonnement active les outils de publication de VICE CITY."
                  : "Подписка открывает возможности публикации в VICE CITY."}
              </p>
            </div>

            <div className="premium-benefit-list">
              <article className="premium-benefit">
                <div className="premium-benefit-icon">
                  <Zap size={21} />
                </div>
                <div>
                  <h3>{fr ? "Marketplace" : "Marketplace"}</h3>
                  <p>
                    {fr
                      ? "Publie tes annonces de produits physiques, numériques et services."
                      : "Публикуй объявления о физических и цифровых товарах и услугах."}
                  </p>
                </div>
                <Check size={18} />
              </article>

              <article className="premium-benefit">
                <div className="premium-benefit-icon">
                  <CalendarDays size={21} />
                </div>
                <div>
                  <h3>{fr ? "Événements" : "Мероприятия"}</h3>
                  <p>
                    {fr
                      ? "Présente tes soirées, conférences, rencontres et compétitions."
                      : "Создавай публикации о вечеринках, конференциях, встречах и соревнованиях."}
                  </p>
                </div>
                <Check size={18} />
              </article>

              <article className="premium-benefit">
                <div className="premium-benefit-icon">
                  <ShieldCheck size={21} />
                </div>
                <div>
                  <h3>{fr ? "Visibilité préservée" : "Сохранение публикаций"}</h3>
                  <p>
                    {fr
                      ? "À expiration, tes publications sont masquées, pas supprimées. Elles réapparaissent après renouvellement."
                      : "После окончания подписки публикации скрываются, но не удаляются. После продления они снова становятся видимыми."}
                  </p>
                </div>
                <Check size={18} />
              </article>
            </div>

            <div className="premium-contact-note">
              <LockKeyhole size={17} />
              <p>
                {fr
                  ? "Les échanges entre acheteurs, vendeurs et organisateurs restent directs via la messagerie VICE CITY."
                  : "Общение между покупателями, продавцами и организаторами проходит напрямую через сообщения VICE CITY."}
              </p>
            </div>
          </section>

          <aside className="premium-purchase-card">
            <div className="premium-card-top">
              <span>{fr ? "FORMULE UNIQUE" : "ЕДИНЫЙ ТАРИФ"}</span>
              <BadgeCheck size={20} />
            </div>

            <h2>PREMIUM</h2>
            <p className="premium-duration">
              {fr ? `${DURATION_DAYS} jours d'accès` : `${DURATION_DAYS} дней доступа`}
            </p>

            <div className="premium-price">
              <Coins size={25} />
              <strong>{formattedPrice}</strong>
              <span>V-Coins</span>
            </div>

            <div className="premium-equivalent">
              {fr ? "Équivalent à 500 RUB" : "Эквивалент 500 RUB"}
            </div>

            <div className="premium-card-divider" />

            <div className="premium-wallet-row">
              <div>
                <span>{fr ? "Solde disponible" : "Доступный баланс"}</span>
                <strong>
                  <Wallet size={16} />
                  {loading ? "—" : formattedBalance} V-Coins
                </strong>
              </div>
              <button
                type="button"
                onClick={() => router.push("/wallet")}
                className="premium-wallet-link"
              >
                {fr ? "Recharger" : "Пополнить"}
                <ArrowRight size={14} />
              </button>
            </div>

            {loading ? (
              <div className="premium-loading">
                <LoaderCircle size={19} />
                {fr ? "Chargement du compte..." : "Загрузка аккаунта..."}
              </div>
            ) : activeSubscription ? (
              <div className="premium-active">
                <CheckCircle2 size={19} />
                <div>
                  <strong>
                    {fr ? "Abonnement actif" : "Подписка активна"}
                  </strong>
                  <span>
                    {fr ? "Valable jusqu'au " : "Действует до "}
                    {endDate}
                  </span>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="premium-buy-button"
                onClick={purchasePremium}
                disabled={processing || loading}
              >
                {processing ? (
                  <>
                    <LoaderCircle size={18} className="premium-button-spinner" />
                    {fr ? "Activation en cours..." : "Активация..."}
                  </>
                ) : (
                  <>
                    <Crown size={18} />
                    {fr ? "Activer Premium" : "Подключить Premium"}
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            )}

            {insufficient && (
              <div className="premium-message premium-warning">
                <p>
                  {fr
                    ? "Ton solde disponible est insuffisant. Il te faut 10 000 V-Coins."
                    : "Недостаточно средств. Необходимо 10 000 V-Coins."}
                </p>
                <button type="button" onClick={() => router.push("/wallet")}>
                  {fr ? "Obtenir des V-Coins" : "Получить V-Coins"}
                  <ArrowRight size={14} />
                </button>
              </div>
            )}

            {error && (
              <div className="premium-message premium-error">
                {error}
              </div>
            )}

            {success && (
              <div className="premium-message premium-success">
                <CheckCircle2 size={18} />
                {fr
                  ? "VICE CITY PREMIUM a été activé avec succès."
                  : "VICE CITY PREMIUM успешно активирован."}
              </div>
            )}

            <p className="premium-secure-note">
              <LockKeyhole size={13} />
              {fr
                ? "Paiement débité de ton portefeuille V-Coins."
                : "Оплата списывается с твоего кошелька V-Coins."}
            </p>
          </aside>
        </div>

        <footer className="premium-footer">
          <ShieldCheck size={16} />
          {fr
            ? "Un abonnement de 30 jours. Renouvellement par nouvel achat, sans prélèvement automatique."
            : "Подписка на 30 дней. Продление новой покупкой, без автоматического списания."}
        </footer>
      </div>
    </main>
  );
}