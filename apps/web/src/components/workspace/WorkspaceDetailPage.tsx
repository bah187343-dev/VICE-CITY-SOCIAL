"use client";

import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";

type Props = {
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
};

export function WorkspaceDetailPage({
  title,
  description,
  backHref,
  backLabel,
}: Props) {
  const { locale } = useLanguage();

  const messages = {
    ru: {
      unavailable: "Этот раздел пока не содержит данных.",
      back: "Назад",
    },
    fr: {
      unavailable: "Cette section ne contient pas encore de données.",
      back: "Retour",
    },
    en: {
      unavailable: "This section does not contain any data yet.",
      back: "Back",
    },
    es: {
      unavailable: "Esta sección todavía no contiene datos.",
      back: "Volver",
    },
  };

  const language =
    messages[locale as keyof typeof messages] ?? messages.ru;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <Link
        href={backHref}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--primary)] hover:underline"
      >
        ← {backLabel || language.back}
      </Link>

      <section className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-[var(--foreground)]">
          {title}
        </h1>

        <p className="mt-2 text-sm text-[var(--muted)]">
          {description}
        </p>

        <div className="mt-8 rounded-xl border border-dashed border-[var(--line)] p-8 text-center">
          <p className="text-sm text-[var(--muted)]">
            {language.unavailable}
          </p>
        </div>
      </section>
    </main>
  );
}