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

const copy = {
  ru: {
    title: "Кошелёк V-Coins", subtitle: "Твой баланс и история операций.",
    total: "Доступный баланс", purchased: "Купленные V-Coins",
    earned: "Заработанные V-Coins", reserved: "Зарезервировано",
    add: "Пополнить кошелёк", history: "История операций",
    empty: "Операций пока нет.", store: "Открыть CITY Store",
    unavailable: "Баланс пока недоступен."
  },
  fr: {
    title: "Portefeuille V-Coins", subtitle: "Ton solde et l'historique de tes opérations.",
    total: "Solde disponible", purchased: "V-Coins achetés",
    earned: "V-Coins gagnés", reserved: "Réservés",
    add: "Recharger le portefeuille", history: "Historique des opérations",
    empty: "Aucune opération pour le moment.", store: "Ouvrir CITY Store",
    unavailable: "Le solde est momentanément indisponible."
  },
  en: {
    title: "V-Coins Wallet", subtitle: "Your balance and transaction history.",
    total: "Available balance", purchased: "Purchased V-Coins",
    earned: "Earned V-Coins", reserved: "Reserved",
    add: "Add V-Coins", history: "Transaction history",
    empty: "No transactions yet.", store: "Open CITY Store",
    unavailable: "Balance is currently unavailable."
  },
  es: {
    title: "Cartera V-Coins", subtitle: "Tu saldo y el historial de operaciones.",
    total: "Saldo disponible", purchased: "V-Coins comprados",
    earned: "V-Coins ganados", reserved: "Reservados",
    add: "Recargar cartera", history: "Historial de operaciones",
    empty: "Todavía no hay operaciones.", store: "Abrir CITY Store",
    unavailable: "El saldo no está disponible en este momento."
  }
};

export function WalletExperience({
  wallet,
  transactions
}: {
  wallet: Wallet;
  transactions: Transaction[];
}) {
  const { locale } = useLanguage();
  const t = copy[(locale in copy ? locale : "ru") as keyof typeof copy];

  const purchased = Number(wallet?.purchased_balance ?? 0);
  const earned = Number(wallet?.earned_balance ?? 0);
  const reservedPurchased = Number(wallet?.reserved_purchased ?? 0);
  const reservedEarned = Number(wallet?.reserved_earned ?? 0);
  const available = Math.max(0, purchased - reservedPurchased) +
    Math.max(0, earned - reservedEarned);

  return (
    <section className="mx-auto max-w-6xl space-y-7 p-4 sm:p-8">
      <header>
        <span className="text-xs font-bold tracking-[0.25em] text-blue-600">VICE CITY / FINANCE</span>
        <h1 className="mt-2 text-3xl font-black tracking-tight">{t.title}</h1>
        <p className="mt-2 text-sm text-slate-500">{t.subtitle}</p>
      </header>

      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-700 p-7 text-white sm:p-10">
        <p className="text-sm text-blue-200">{t.total}</p>
        <div className="mt-3 flex items-baseline gap-3">
          <strong className="text-5xl font-black">{available.toLocaleString()}</strong>
          <span className="text-xl font-semibold text-blue-200">◈ V-Coins</span>
        </div>
        <div className="mt-8 grid gap-4 border-t border-white/15 pt-6 sm:grid-cols-3">
          <div>
            <p className="text-xs text-blue-200">{t.purchased}</p>
            <strong className="mt-1 block text-xl">{purchased.toLocaleString()}</strong>
          </div>
          <div>
            <p className="text-xs text-blue-200">{t.earned}</p>
            <strong className="mt-1 block text-xl">{earned.toLocaleString()}</strong>
          </div>
          <div>
            <p className="text-xs text-blue-200">{t.reserved}</p>
            <strong className="mt-1 block text-xl">{(reservedPurchased + reservedEarned).toLocaleString()}</strong>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/orders" className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800">{t.add} ↗</Link>
        <Link href="/store" className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:border-blue-400">{t.store} ↗</Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h2 className="text-lg font-bold text-slate-900">{t.history}</h2>
        {transactions.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">{t.empty}</p>
        ) : (
          <div className="mt-5 divide-y divide-slate-100">
            {transactions.map((transaction) => {
              const delta = Number(transaction.purchased_delta || 0) +
                Number(transaction.earned_delta || 0);
              return (
                <div key={transaction.idempotency_key} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-semibold text-slate-800">{transaction.description || transaction.transaction_type}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(transaction.created_at).toLocaleString(locale)}
                    </p>
                  </div>
                  <strong className={delta < 0 ? "text-red-600" : "text-emerald-600"}>
                    {delta > 0 ? "+" : ""}{delta.toLocaleString()} ◈
                  </strong>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
}
