```tsx
"use client";

import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";

type Wallet = {
  purchased_balance: number;
  earned_balance: number;
  reserved_purchased: number;
  reserved_earned: number;
} | null;

type Transaction = {
  idempotency_key: string;
  transaction_type: string;
  purchased_delta: number;
  earned_delta: number;
  description: string | null;
  created_at: string;
};

const TELEGRAM_URL = "https://t.me/S07moh24";
const STORE_URL = "/store";

const packs = [
  { rubles: 100, coins: 10000, label: "STARTER" },
  { rubles: 300, coins: 30000, label: "POPULAR" },
  { rubles: 500, coins: 50000, label: "PLUS" },
  { rubles: 1000, coins: 100000, label: "PREMIUM" },
  { rubles: 2000, coins: 200000, label: "ELITE" },
  { rubles: 5000, coins: 500000, label: "ULTIMATE" },
];

const copy = {
  ru: {
    title: "Кошелёк V-Coins",
    subtitle: "Управляй своими средствами и покупками в VICE CITY.",
    total: "Доступный баланс",
    purchased: "Купленные V-Coins",
    earned: "Заработанные V-Coins",
    reserved: "Зарезервировано",
    rechargeTitle: "Пополнение кошелька",
    rechargeSubtitle: "Выбери пакет V-Coins и свяжись с нашей службой пополнения.",
    rate: "Официальный курс CITY",
    buy: "Купить через Telegram",
    contact: "Связаться с поддержкой",
    manual: "Пополнение выполняется вручную после подтверждения оплаты администратором.",
    history: "История операций",
    empty: "Операций пока нет.",
    store: "Открыть CITY Store",
    unavailable: "Баланс пока недоступен.",
    rub: "руб.",
    coins: "V-Coins",
    purchasedNote: "Покупки",
    earnedNote: "Награды и бонусы",
    secure: "Безопасное пополнение",
    secureText: "Не отправляй пароль или код подтверждения. Для пополнения достаточно связаться с администратором.",
  },
  fr: {
    title: "Portefeuille V-Coins",
    subtitle: "Gère tes crédits et tes achats dans VICE CITY.",
    total: "Solde disponible",
    purchased: "V-Coins achetés",
    earned: "V-Coins gagnés",
    reserved: "Réservés",
    rechargeTitle: "Recharger ton portefeuille",
    rechargeSubtitle: "Choisis un pack de V-Coins et contacte notre service de recharge.",
    rate: "Taux officiel CITY",
    buy: "Acheter via Telegram",
    contact: "Contacter le support",
    manual: "Le crédit est ajouté manuellement après confirmation du paiement par l'administrateur.",
    history: "Historique des opérations",
    empty: "Aucune opération pour le moment.",
    store: "Ouvrir CITY Store",
    unavailable: "Le solde est momentanément indisponible.",
    rub: "₽",
    coins: "V-Coins",
    purchasedNote: "Achats",
    earnedNote: "Récompenses et bonus",
    secure: "Recharge sécurisée",
    secureText: "Ne communique jamais ton mot de passe ni tes codes de connexion. Contacte simplement l'administrateur.",
  },
  en: {
    title: "V-Coins Wallet",
    subtitle: "Manage your credits and purchases inside VICE CITY.",
    total: "Available balance",
    purchased: "Purchased V-Coins",
    earned: "Earned V-Coins",
    reserved: "Reserved",
    rechargeTitle: "Recharge your wallet",
    rechargeSubtitle: "Choose a V-Coins package and contact our recharge service.",
    rate: "Official CITY rate",
    buy: "Buy through Telegram",
    contact: "Contact support",
    manual: "Credits are added manually after the administrator confirms your payment.",
    history: "Transaction history",
    empty: "No transactions yet.",
    store: "Open CITY Store",
    unavailable: "Balance is currently unavailable.",
    rub: "₽",
    coins: "V-Coins",
    purchasedNote: "Purchases",
    earnedNote: "Rewards and bonuses",
    secure: "Secure recharge",
    secureText: "Never share your password or login codes. Simply contact the administrator.",
  },
  es: {
    title: "Cartera V-Coins",
    subtitle: "Gestiona tus créditos y compras en VICE CITY.",
    total: "Saldo disponible",
    purchased: "V-Coins comprados",
    earned: "V-Coins ganados",
    reserved: "Reservados",
    rechargeTitle: "Recargar tu cartera",
    rechargeSubtitle: "Elige un paquete de V-Coins y contacta con nuestro servicio de recarga.",
    rate: "Tipo de cambio oficial CITY",
    buy: "Comprar por Telegram",
    contact: "Contactar con soporte",
    manual: "Los créditos se añaden manualmente después de que el administrador confirme el pago.",
    history: "Historial de operaciones",
    empty: "Todavía no hay operaciones.",
    store: "Abrir CITY Store",
    unavailable: "El saldo no está disponible en este momento.",
    rub: "₽",
    coins: "V-Coins",
    purchasedNote: "Compras",
    earnedNote: "Recompensas y bonificaciones",
    secure: "Recarga segura",
    secureText: "Nunca compartas tu contraseña ni tus códigos de acceso. Simplemente contacta con el administrador.",
  },
};

export function WalletExperience({
  wallet,
  transactions,
}: {
  wallet: Wallet;
  transactions: Transaction[];
}) {
  const { locale } = useLanguage();
  const language = locale in copy ? locale as keyof typeof copy : "ru";
  const t = copy[language];

  const formatNumber = (value: number) =>
    new Intl.NumberFormat(language).format(value);

  const purchased = Number(wallet?.purchased_balance ?? 0);
  const earned = Number(wallet?.earned_balance ?? 0);
  const reservedPurchased = Number(wallet?.reserved_purchased ?? 0);
  const reservedEarned = Number(wallet?.reserved_earned ?? 0);

  const available =
    Math.max(0, purchased - reservedPurchased) +
    Math.max(0, earned - reservedEarned);

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-8">
      <header>
        <span className="text-xs font-black tracking-[0.3em] text-blue-600">
          VICE CITY / FINANCE
        </span>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
          {t.title}
        </h1>
        <p className="mt-2 text-sm text-slate-500">{t.subtitle}</p>
      </header>

      {!wallet && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {t.unavailable}
        </div>
      )}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-blue-950 to-blue-700 p-7 text-white shadow-xl shadow-blue-950/15 sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-blue-200">
              {t.total}
            </span>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-black tracking-[0.2em]">
              CITY WALLET
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <strong className="text-5xl font-black tracking-tight sm:text-6xl">
              {formatNumber(available)}
            </strong>
            <span className="text-xl font-bold text-blue-200">
              ◈ V-Coins
            </span>
          </div>

          <div className="mt-9 grid gap-5 border-t border-white/15 pt-6 sm:grid-cols-3">
            <div>
              <p className="text-xs text-blue-200">{t.purchased}</p>
              <strong className="mt-2 block text-2xl font-black">
                {formatNumber(purchased)}
              </strong>
              <p className="mt-1 text-xs text-blue-200/70">{t.purchasedNote}</p>
            </div>

            <div>
              <p className="text-xs text-blue-200">{t.earned}</p>
              <strong className="mt-2 block text-2xl font-black">
                {formatNumber(earned)}
              </strong>
              <p className="mt-1 text-xs text-blue-200/70">{t.earnedNote}</p>
            </div>

            <div>
              <p className="text-xs text-blue-200">{t.reserved}</p>
              <strong className="mt-2 block text-2xl font-black">
                {formatNumber(reservedPurchased + reservedEarned)}
              </strong>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div>
          <span className="text-xs font-black tracking-[0.2em] text-blue-600">
            CITY EXCHANGE
          </span>
          <h2 className="mt-2 text-2xl font-black text-slate-950">
            {t.rechargeTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {t.rechargeSubtitle}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-blue-50/80 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
            {t.rate}
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <strong className="text-3xl font-black text-slate-950">
              1 ₽
            </strong>
            <span className="text-xl text-blue-600">=</span>
            <strong className="text-3xl font-black text-blue-700">
              20 VC
            </strong>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {packs.map((pack) => (
            <article
              key={pack.rubles}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-900/5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black tracking-[0.2em] text-blue-600">
                  {pack.label}
                </span>
                {pack.rubles === 500 && (
                  <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-bold text-blue-700">
                    POPULAR
                  </span>
                )}
              </div>

              <p className="mt-5 text-3xl font-black text-slate-950">
                {formatNumber(pack.coins)}
              </p>
              <p className="mt-1 text-sm font-semibold text-blue-600">
                ◈ {t.coins}
              </p>

              <div className="my-5 border-t border-slate-100" />

              <div className="flex items-center justify-between gap-3">
                <strong className="text-xl font-black text-slate-900">
                  {formatNumber(pack.rubles)} {t.rub}
                </strong>

                <a
                  href={`${TELEGRAM_URL}?text=${encodeURIComponent(
                    language === "ru"
                      ? `Здравствуйте! Хочу купить ${formatNumber(pack.coins)} V-Coins за ${formatNumber(pack.rubles)} ₽ для VICE CITY.`
                      : language === "fr"
                        ? `Bonjour ! Je souhaite acheter ${formatNumber(pack.coins)} V-Coins pour ${formatNumber(pack.rubles)} ₽ sur VICE CITY.`
                        : language === "es"
                          ? `¡Hola! Quiero comprar ${formatNumber(pack.coins)} V-Coins por ${formatNumber(pack.rubles)} ₽ para VICE CITY.`
                          : `Hello! I would like to buy ${formatNumber(pack.coins)} V-Coins for ${formatNumber(pack.rubles)} ₽ on VICE CITY.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-blue-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-blue-800"
                >
                  {t.buy} ↗
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <span className="text-xl">ℹ️</span>
          <div>
            <p className="text-sm font-bold text-amber-900">
              {t.secure}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-amber-800">
              {t.manual} {t.secureText}
            </p>
          </div>
        </div>

        <a
          href={TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-[#229ED9] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-900/10 transition hover:bg-[#168AC0]"
        >
          <span>✈</span>
          {t.contact} @S07moh24
        </a>
      </section>

      <div>
        <Link
          href={STORE_URL}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-400 hover:text-blue-700"
        >
          ◈ {t.store} →
        </Link>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-black text-slate-950">
            {t.history}
          </h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">
            {transactions.length}
          </span>
        </div>

        {transactions.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">
            {t.empty}
          </p>
        ) : (
          <div className="mt-5 divide-y divide-slate-100">
            {transactions.map((transaction) => {
              const delta =
                Number(transaction.purchased_delta || 0) +
                Number(transaction.earned_delta || 0);

              return (
                <div
                  key={transaction.idempotency_key}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-slate-800">
                      {transaction.description || transaction.transaction_type}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(transaction.created_at).toLocaleString(language)}
                    </p>
                  </div>

                  <strong
                    className={`shrink-0 text-sm font-black ${
                      delta < 0 ? "text-red-600" : "text-emerald-600"
                    }`}
                  >
                    {delta > 0 ? "+" : ""}
                    {formatNumber(delta)} ◈
                  </strong>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
```
