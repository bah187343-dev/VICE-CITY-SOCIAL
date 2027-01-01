"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  Coins,
  TrendingUp,
  Clock3,
  ShieldCheck,
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  LockKeyhole,
  RefreshCw,
  CircleDollarSign,
  Sparkles,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import "./wallet.css";

type WalletRecord = {
  id: string;
  user_id: string;
  purchased_balance: number;
  earned_balance: number;
  reserved_purchased: number;
  reserved_earned: number;
};

type WalletTransaction = {
  id: string;
  transaction_type: string;
  purchased_delta: number;
  earned_delta: number;
  reserved_purchased_delta: number;
  reserved_earned_delta: number;
  reference_type: string | null;
  reference_id: string | null;
  description: string | null;
  created_at: string;
};

type CoinPackage = {
  id: string;
  package_code: string;
  name: string;
  description: string | null;
  coin_amount: number;
  bonus_coins: number;
  premium_bonus: number;
  premium_plus_bonus: number;
  price_minor: number;
  currency: string;
  is_active: boolean;
  display_order: number;
};

function numberValue(value: number | null | undefined) {
  return Number(value ?? 0);
}

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatTransactionType(value: string, fr: boolean) {
  const labels: Record<string, { fr: string; ru: string }> = {
    purchase: { fr: "Achat de V-Coins", ru: "Покупка V-Coins" },
    store_purchase: { fr: "Achat CITY Store", ru: "Покупка в CITY Store" },
    earning: { fr: "V-Coins gagnés", ru: "Заработанные V-Coins" },
    reward: { fr: "Récompense", ru: "Награда" },
    refund: { fr: "Remboursement", ru: "Возврат" },
    reservation: { fr: "Réservation", ru: "Резервирование" },
    release: { fr: "Libération de réserve", ru: "Освобождение резерва" },
  };

  return labels[value]?.[fr ? "fr" : "ru"] ??
    value.replaceAll("_", " ");
}

export default function WalletPage() {
  const { locale } = useLanguage();
  const fr = locale === "fr";
  const supabase = useMemo(() => createClient(), []);

  const [wallet, setWallet] = useState<WalletRecord | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [packages, setPackages] = useState<CoinPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadWallet() {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (cancelled) return;

      if (authError || !authData.user) {
        setAccessDenied(true);
        setLoading(false);
        return;
      }

      const userId = authData.user.id;

      const [walletResult, transactionResult, packageResult] =
        await Promise.all([
          supabase
            .from("wallets")
            .select(
              "id,user_id,purchased_balance,earned_balance,reserved_purchased,reserved_earned"
            )
            .eq("user_id", userId)
            .maybeSingle(),

          supabase
            .from("wallet_transactions")
            .select(
              "id,transaction_type,purchased_delta,earned_delta,reserved_purchased_delta,reserved_earned_delta,reference_type,reference_id,description,created_at"
            )
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .limit(15),

          supabase
            .from("coin_packages")
            .select(
              "id,package_code,name,description,coin_amount,bonus_coins,premium_bonus,premium_plus_bonus,price_minor,currency,is_active,display_order"
            )
            .eq("is_active", true)
            .order("display_order", { ascending: true }),
        ]);

      if (cancelled) return;

      if (walletResult.error) {
        setLoadError(true);
      } else {
        setWallet((walletResult.data as WalletRecord | null) ?? null);
      }

      if (transactionResult.error) {
        setLoadError(true);
      } else {
        setTransactions(
          (transactionResult.data ?? []) as WalletTransaction[]
        );
      }

      if (!packageResult.error) {
        setPackages((packageResult.data ?? []) as CoinPackage[]);
      }

      setLoading(false);
    }

    void loadWallet();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

  const purchased = numberValue(wallet?.purchased_balance);
  const earned = numberValue(wallet?.earned_balance);
  const reservedPurchased = numberValue(wallet?.reserved_purchased);
  const reservedEarned = numberValue(wallet?.reserved_earned);

  const totalReserved = reservedPurchased + reservedEarned;
  const totalBalance = purchased + earned;
  const availableBalance = Math.max(0, totalBalance - totalReserved);

  const formatCoins = (value: number) =>
    new Intl.NumberFormat(fr ? "fr-FR" : "ru-RU", {
      maximumFractionDigits: 0,
    }).format(value);

  const formatCurrency = (minor: number, currency: string) => {
    try {
      return new Intl.NumberFormat(fr ? "fr-FR" : "ru-RU", {
        style: "currency",
        currency: currency || "EUR",
      }).format(numberValue(minor) / 100);
    } catch {
      return `${(numberValue(minor) / 100).toFixed(2)} ${currency}`;
    }
  };

  if (loading) {
    return (
      <main className="wallet-page">
        <div className="wallet-loading">
          <div className="wallet-spinner" />
          <span>
            {fr ? "Chargement du portefeuille..." : "Загрузка кошелька..."}
          </span>
        </div>
      </main>
    );
  }

  if (accessDenied) {
    return (
      <main className="wallet-page">
        <div className="wallet-empty-state">
          <LockKeyhole size={34} />
          <h1>{fr ? "Connexion requise" : "Требуется авторизация"}</h1>
          <p>
            {fr
              ? "Connecte-toi pour consulter ton portefeuille V-Coins."
              : "Войди в аккаунт, чтобы посмотреть кошелёк V-Coins."}
          </p>
          <a href="/login">{fr ? "Se connecter" : "Войти"}</a>
        </div>
      </main>
    );
  }

  return (
    <main className="wallet-page">
      <div className="wallet-container">
        <header className="wallet-header">
          <div>
            <div className="wallet-eyebrow">
              <Wallet size={15} />
              {fr ? "TON ESPACE FINANCIER" : "ТВОИ ФИНАНСЫ"}
            </div>
            <h1>{fr ? "Portefeuille" : "Кошелёк"}</h1>
            <p>
              {fr
                ? "Gère tes V-Coins et consulte toutes tes opérations."
                : "Управляй V-Coins и просматривай историю операций."}
            </p>
          </div>

          <div className="wallet-header-symbol">
            <Coins size={29} />
          </div>
        </header>

        {loadError && (
          <div className="wallet-error">
            <RefreshCw size={17} />
            {fr
              ? "Certaines informations n'ont pas pu être chargées. Les soldes affichés peuvent être incomplets."
              : "Не удалось загрузить часть данных. Баланс может отображаться не полностью."}
          </div>
        )}

        <section className="wallet-balance-panel">
          <div className="wallet-balance-top">
            <span>
              <Sparkles size={15} />
              {fr ? "SOLDE DISPONIBLE" : "ДОСТУПНЫЙ БАЛАНС"}
            </span>
            <span className="wallet-secure-label">
              <ShieldCheck size={14} />
              {fr ? "Portefeuille sécurisé" : "Защищённый кошелёк"}
            </span>
          </div>

          <div className="wallet-main-balance">
            <strong>{formatCoins(availableBalance)}</strong>
            <span>V-Coins</span>
          </div>

          <div className="wallet-balance-caption">
            {fr
              ? "Montant disponible après déduction des réserves."
              : "Доступная сумма после вычета резервов."}
          </div>

          <div className="wallet-balance-footer">
            <div>
              <span>{fr ? "Solde total" : "Общий баланс"}</span>
              <strong>{formatCoins(totalBalance)} VC</strong>
            </div>
            <div>
              <span>{fr ? "Montant réservé" : "Зарезервировано"}</span>
              <strong>{formatCoins(totalReserved)} VC</strong>
            </div>
          </div>
        </section>

        <section className="wallet-stat-grid">
          <article className="wallet-stat-card">
            <div className="wallet-stat-icon purchased">
              <CreditCard size={21} />
            </div>
            <div className="wallet-stat-label">
              {fr ? "V-Coins achetés" : "Купленные V-Coins"}
            </div>
            <strong>{formatCoins(purchased)}</strong>
            <span>
              {fr
                ? `${formatCoins(reservedPurchased)} réservés`
                : `${formatCoins(reservedPurchased)} в резерве`}
            </span>
          </article>

          <article className="wallet-stat-card">
            <div className="wallet-stat-icon earned">
              <TrendingUp size={21} />
            </div>
            <div className="wallet-stat-label">
              {fr ? "V-Coins gagnés" : "Заработанные V-Coins"}
            </div>
            <strong>{formatCoins(earned)}</strong>
            <span>
              {fr
                ? `${formatCoins(reservedEarned)} réservés`
                : `${formatCoins(reservedEarned)} в резерве`}
            </span>
          </article>

          <article className="wallet-stat-card">
            <div className="wallet-stat-icon reserved">
              <LockKeyhole size={21} />
            </div>
            <div className="wallet-stat-label">
              {fr ? "V-Coins réservés" : "Зарезервированные V-Coins"}
            </div>
            <strong>{formatCoins(totalReserved)}</strong>
            <span>
              {fr ? "Non disponibles actuellement" : "Сейчас недоступны"}
            </span>
          </article>
        </section>

        <section className="wallet-section">
          <div className="wallet-section-heading">
            <div>
              <span className="wallet-section-kicker">
                {fr ? "ACTIVITÉ DU COMPTE" : "АКТИВНОСТЬ АККАУНТА"}
              </span>
              <h2>{fr ? "Historique des transactions" : "История операций"}</h2>
            </div>
            <Clock3 size={21} />
          </div>

          {transactions.length === 0 ? (
            <div className="wallet-transactions-empty">
              <div>
                <ArrowDownLeft size={24} />
              </div>
              <strong>
                {fr ? "Aucune transaction pour le moment" : "Пока нет операций"}
              </strong>
              <p>
                {fr
                  ? "Tes opérations V-Coins apparaîtront ici."
                  : "Здесь будут отображаться операции с V-Coins."}
              </p>
            </div>
          ) : (
            <div className="wallet-transaction-list">
              {transactions.map((transaction) => {
                const purchasedDelta = numberValue(transaction.purchased_delta);
                const earnedDelta = numberValue(transaction.earned_delta);
                const totalDelta = purchasedDelta + earnedDelta;
                const reserveDelta =
                  numberValue(transaction.reserved_purchased_delta) +
                  numberValue(transaction.reserved_earned_delta);

                const positive = totalDelta > 0;
                const negative = totalDelta < 0;

                return (
                  <article className="wallet-transaction" key={transaction.id}>
                    <div className={`wallet-transaction-icon ${
                      positive ? "positive" : negative ? "negative" : "neutral"
                    }`}>
                      {positive ? (
                        <ArrowDownLeft size={19} />
                      ) : negative ? (
                        <ArrowUpRight size={19} />
                      ) : (
                        <RefreshCw size={18} />
                      )}
                    </div>

                    <div className="wallet-transaction-main">
                      <strong>
                        {transaction.description ||
                          formatTransactionType(transaction.transaction_type, fr)}
                      </strong>
                      <span>
                        {formatDate(transaction.created_at, locale)}
                      </span>
                      {(purchasedDelta !== 0 || earnedDelta !== 0) && (
                        <small>
                          {fr ? "Achetés" : "Купленные"}: {purchasedDelta > 0 ? "+" : ""}
                          {formatCoins(purchasedDelta)} · {fr ? "Gagnés" : "Заработанные"}:{" "}
                          {earnedDelta > 0 ? "+" : ""}
                          {formatCoins(earnedDelta)}
                        </small>
                      )}
                      {reserveDelta !== 0 && (
                        <small>
                          {fr ? "Variation des réserves" : "Изменение резерва"}:{" "}
                          {reserveDelta > 0 ? "+" : ""}
                          {formatCoins(reserveDelta)}
                        </small>
                      )}
                    </div>

                    <div className={`wallet-transaction-amount ${
                      positive ? "positive" : negative ? "negative" : "neutral"
                    }`}>
                      {totalDelta > 0 ? "+" : ""}
                      {formatCoins(totalDelta)} VC
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="wallet-section wallet-packages-section">
          <div className="wallet-section-heading">
            <div>
              <span className="wallet-section-kicker">
                {fr ? "RECHARGEMENT" : "ПОПОЛНЕНИЕ"}
              </span>
              <h2>{fr ? "Packages V-Coins" : "Пакеты V-Coins"}</h2>
              <p>
                {fr
                  ? "Les offres disponibles dans la configuration actuelle."
                  : "Предложения, доступные в текущих настройках."}
              </p>
            </div>
            <CircleDollarSign size={22} />
          </div>

          {packages.length === 0 ? (
            <div className="wallet-packages-empty">
              {fr
                ? "Aucun package actif pour le moment."
                : "Пока нет активных пакетов."}
            </div>
          ) : (
            <div className="wallet-package-grid">
              {packages.map((coinPackage) => {
                const base = numberValue(coinPackage.coin_amount);
                const bonus = numberValue(coinPackage.bonus_coins);
                const total = base + bonus;

                return (
                  <article className="wallet-package-card" key={coinPackage.id}>
                    <div className="wallet-package-icon">
                      <Coins size={23} />
                    </div>

                    <span className="wallet-package-name">
                      {coinPackage.name}
                    </span>

                    <strong className="wallet-package-total">
                      {formatCoins(total)}
                    </strong>
                    <span className="wallet-package-unit">V-Coins</span>

                    {bonus > 0 && (
                      <span className="wallet-package-bonus">
                        +{formatCoins(bonus)}{" "}
                        {fr ? "bonus inclus" : "бонус"}
                      </span>
                    )}

                    <div className="wallet-package-price">
                      {formatCurrency(
                        numberValue(coinPackage.price_minor),
                        coinPackage.currency
                      )}
                    </div>

                    {coinPackage.description && (
                      <p>{coinPackage.description}</p>
                    )}

                    <button type="button" disabled>
                      <LockKeyhole size={15} />
                      {fr ? "Bientôt disponible" : "Скоро"}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="wallet-footer-note">
          <ShieldCheck size={18} />
          <p>
            {fr
              ? "Les soldes et transactions sont lus directement depuis ton portefeuille Supabase. Les paiements et rechargements ne sont pas encore activés."
              : "Баланс и операции загружаются напрямую из кошелька Supabase. Платежи и пополнение пока не активированы."}
          </p>
        </footer>
      </div>
    </main>
  );
}