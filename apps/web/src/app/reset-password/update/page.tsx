"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { Locale } from "@vice-city/shared/i18n";

type PasswordContent = {
  kicker: string;
  title: string;
  description: string;
  password: string;
  confirmation: string;
  passwordPlaceholder: string;
  confirmationPlaceholder: string;
  requirement: string;
  length: string;
  lowercase: string;
  uppercase: string;
  number: string;
  mismatch: string;
  invalid: string;
  unexpected: string;
  submit: string;
  loading: string;
  show: string;
  hide: string;
  back: string;
  footer: string;
};

const content: Record<Locale, PasswordContent> = {
  ru: {
    kicker: "CITY / БЕЗОПАСНОСТЬ",
    title: "Новый пароль",
    description: "Создай новый пароль для своего аккаунта.",
    password: "Новый пароль",
    confirmation: "Подтвердить пароль",
    passwordPlaceholder: "Минимум 12 символов",
    confirmationPlaceholder: "Повтори пароль",
    requirement: "Требования к паролю",
    length: "Не менее 12 символов",
    lowercase: "Строчная буква",
    uppercase: "Заглавная буква",
    number: "Хотя бы одна цифра",
    mismatch: "Пароли не совпадают.",
    invalid: "Ссылка недействительна или истекла. Запроси новую.",
    unexpected: "Не удалось изменить пароль. Попробуй ещё раз.",
    submit: "Изменить пароль",
    loading: "Сохранение...",
    show: "Показать пароль",
    hide: "Скрыть пароль",
    back: "Вернуться ко входу",
    footer: "ТВОЙ ГОРОД. ТВОИ ПРАВИЛА.",
  },
  fr: {
    kicker: "CITY / SÉCURITÉ",
    title: "Nouveau mot de passe",
    description: "Choisis un nouveau mot de passe pour retrouver ton compte.",
    password: "Nouveau mot de passe",
    confirmation: "Confirmer le mot de passe",
    passwordPlaceholder: "12 caractères minimum",
    confirmationPlaceholder: "Répète ton mot de passe",
    requirement: "Critères de sécurité",
    length: "Au moins 12 caractères",
    lowercase: "Une lettre minuscule",
    uppercase: "Une lettre majuscule",
    number: "Au moins un chiffre",
    mismatch: "Les deux mots de passe ne correspondent pas.",
    invalid: "Le lien est invalide ou expiré. Demande un nouveau lien.",
    unexpected: "Impossible de modifier le mot de passe. Réessaie.",
    submit: "Modifier mon mot de passe",
    loading: "Enregistrement...",
    show: "Afficher le mot de passe",
    hide: "Masquer le mot de passe",
    back: "Retour à la connexion",
    footer: "TA VILLE. TES RÈGLES.",
  },
  en: {
    kicker: "CITY / SECURITY",
    title: "New password",
    description: "Choose a new password to regain access to your account.",
    password: "New password",
    confirmation: "Confirm password",
    passwordPlaceholder: "At least 12 characters",
    confirmationPlaceholder: "Repeat your password",
    requirement: "Security requirements",
    length: "At least 12 characters",
    lowercase: "One lowercase letter",
    uppercase: "One uppercase letter",
    number: "At least one number",
    mismatch: "The passwords do not match.",
    invalid: "This link is invalid or expired. Request a new one.",
    unexpected: "Unable to update your password. Please try again.",
    submit: "Update password",
    loading: "Saving...",
    show: "Show password",
    hide: "Hide password",
    back: "Back to login",
    footer: "YOUR CITY. YOUR RULES.",
  },
  es: {
    kicker: "CITY / SEGURIDAD",
    title: "Nueva contraseña",
    description: "Elige una nueva contraseña para recuperar tu cuenta.",
    password: "Nueva contraseña",
    confirmation: "Confirmar contraseña",
    passwordPlaceholder: "Mínimo 12 caracteres",
    confirmationPlaceholder: "Repite tu contraseña",
    requirement: "Requisitos de seguridad",
    length: "Al menos 12 caracteres",
    lowercase: "Una letra minúscula",
    uppercase: "Una letra mayúscula",
    number: "Al menos un número",
    mismatch: "Las contraseñas no coinciden.",
    invalid: "El enlace no es válido o ha caducado. Solicita uno nuevo.",
    unexpected: "No se pudo actualizar la contraseña. Inténtalo de nuevo.",
    submit: "Cambiar contraseña",
    loading: "Guardando...",
    show: "Mostrar contraseña",
    hide: "Ocultar contraseña",
    back: "Volver al inicio de sesión",
    footer: "TU CIUDAD. TUS REGLAS.",
  },
};

export default function UpdatePasswordPage() {
  const { locale } = useLanguage();
  const t = content[locale];

  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const requirements = [
    {
      label: t.length,
      valid: password.length >= 12,
    },
    {
      label: t.lowercase,
      valid: /[a-z]/.test(password),
    },
    {
      label: t.uppercase,
      valid: /[A-Z]/.test(password),
    },
    {
      label: t.number,
      valid: /[0-9]/.test(password),
    },
  ];

  const passwordIsValid = requirements.every(
    (requirement) => requirement.valid
  );

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage("");

    if (!passwordIsValid) {
      setMessage(t.invalid);
      return;
    }

    if (password !== confirmation) {
      setMessage(t.mismatch);
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        setMessage(t.invalid);
        return;
      }

      window.location.assign("/login?password_updated=1");
    } catch {
      setMessage(t.unexpected);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="city-auth-page relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12"
      style={{
        background: "var(--city-bg)",
        color: "var(--city-text)",
      }}
    >
      {/* BACKGROUND */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -left-40 top-10 h-96 w-96 rounded-full blur-[130px]"
          style={{
            background: "var(--city-red)",
            opacity: 0.13,
          }}
        />

        <div
          className="absolute -bottom-40 -right-32 h-96 w-96 rounded-full blur-[130px]"
          style={{
            background: "var(--city-gold)",
            opacity: 0.09,
          }}
        />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(var(--city-border-strong) 1px, transparent 1px), linear-gradient(90deg, var(--city-border-strong) 1px, transparent 1px)",
            backgroundSize: "42px 42px",
          }}
        />
      </div>

      {/* CONTENT */}

      <div className="relative z-10 w-full max-w-[460px]">

        {/* BRAND */}

        <div className="mb-9 text-center">
          <Link
            href="/"
            aria-label="CITY"
            className="inline-flex items-center gap-3"
          >
            <span
              className="grid h-12 w-12 place-items-center rounded-2xl text-2xl font-black text-white"
              style={{
                background: "linear-gradient(145deg,#a93652,#641a30)",
                border: "1px solid var(--city-border-strong)",
                boxShadow: "0 8px 25px rgba(132,36,61,.2)",
              }}
            >
              C
            </span>

            <span
              className="text-2xl font-black tracking-[0.24em]"
              style={{ color: "var(--city-text)" }}
            >
              CITY
            </span>
          </Link>
        </div>

        {/* PASSWORD CARD */}

        <section
          className="overflow-hidden rounded-[26px]"
          style={{
            background: "var(--city-surface)",
            border: "1px solid var(--city-border-strong)",
            boxShadow: "var(--city-shadow-lg)",
          }}
        >
          <div
            className="h-[3px] w-full"
            style={{
              background:
                "linear-gradient(90deg,transparent,#84243d,#d7b875,#84243d,transparent)",
            }}
          />

          <div className="p-7 sm:p-9">

            {/* TITLE */}

            <div className="mb-8">
              <div
                className="mb-4 grid h-14 w-14 place-items-center rounded-2xl text-2xl"
                style={{
                  background:
                    "color-mix(in srgb,var(--city-red) 12%,var(--city-surface))",
                  border: "1px solid var(--city-border-strong)",
                  color: "var(--city-gold)",
                }}
                aria-hidden="true"
              >
                ◈
              </div>

              <div
                className="mb-3 text-[10px] font-black uppercase tracking-[0.25em]"
                style={{ color: "var(--city-gold)" }}
              >
                {t.kicker}
              </div>

              <h1
                className="text-3xl font-bold tracking-tight sm:text-[34px]"
                style={{ color: "var(--city-text)" }}
              >
                {t.title}
              </h1>

              <p
                className="mt-3 text-sm leading-7"
                style={{ color: "var(--city-muted)" }}
              >
                {t.description}
              </p>
            </div>

            {/* FORM */}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* NEW PASSWORD */}

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-[11px] font-bold"
                  style={{ color: "var(--city-soft)" }}
                >
                  {t.password}
                </label>

                <div
                  className="flex min-h-[50px] items-center gap-3 rounded-xl px-4"
                  style={{
                    background: "var(--city-bg)",
                    border: "1px solid var(--city-border)",
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{ color: "var(--city-gold)" }}
                  >
                    ◈
                  </span>

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={12}
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setMessage("");
                    }}
                    placeholder={t.passwordPlaceholder}
                    className="w-full min-w-0 bg-transparent py-3 text-sm outline-none"
                    style={{ color: "var(--city-text)" }}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((current) => !current)
                    }
                    className="shrink-0 text-[10px] font-semibold"
                    style={{ color: "var(--city-gold)" }}
                    aria-label={showPassword ? t.hide : t.show}
                  >
                    {showPassword ? "◉" : "◎"}
                  </button>
                </div>
              </div>

              {/* PASSWORD REQUIREMENTS */}

              <div
                className="rounded-xl p-4"
                style={{
                  background: "var(--city-bg)",
                  border: "1px solid var(--city-border)",
                }}
              >
                <div
                  className="mb-3 text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: "var(--city-soft)" }}
                >
                  {t.requirement}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {requirements.map((requirement) => (
                    <div
                      key={requirement.label}
                      className="flex items-center gap-2 text-[10px]"
                      style={{
                        color: requirement.valid
                          ? "#46ae80"
                          : "var(--city-muted)",
                      }}
                    >
                      <span>
                        {requirement.valid ? "✓" : "○"}
                      </span>
                      <span>{requirement.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* CONFIRM PASSWORD */}

              <div>
                <label
                  htmlFor="confirmation"
                  className="mb-2 block text-[11px] font-bold"
                  style={{ color: "var(--city-soft)" }}
                >
                  {t.confirmation}
                </label>

                <div
                  className="flex min-h-[50px] items-center gap-3 rounded-xl px-4"
                  style={{
                    background: "var(--city-bg)",
                    border: "1px solid var(--city-border)",
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{ color: "var(--city-gold)" }}
                  >
                    ◈
                  </span>

                  <input
                    id="confirmation"
                    type={showConfirmation ? "text" : "password"}
                    required
                    minLength={12}
                    autoComplete="new-password"
                    value={confirmation}
                    onChange={(event) => {
                      setConfirmation(event.target.value);
                      setMessage("");
                    }}
                    placeholder={t.confirmationPlaceholder}
                    className="w-full min-w-0 bg-transparent py-3 text-sm outline-none"
                    style={{ color: "var(--city-text)" }}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmation((current) => !current)
                    }
                    className="shrink-0 text-[10px] font-semibold"
                    style={{ color: "var(--city-gold)" }}
                    aria-label={
                      showConfirmation ? t.hide : t.show
                    }
                  >
                    {showConfirmation ? "◉" : "◎"}
                  </button>
                </div>

                {confirmation.length > 0 && (
                  <p
                    className="mt-2 text-[10px]"
                    style={{
                      color:
                        password === confirmation
                          ? "#46ae80"
                          : "#d47b87",
                    }}
                  >
                    {password === confirmation
                      ? "✓"
                      : "!"}{" "}
                    {password === confirmation
                      ? t.length
                      : t.mismatch}
                  </p>
                )}
              </div>

              {/* ERROR */}

              {message && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="rounded-xl p-4 text-sm leading-6"
                  style={{
                    border: "1px solid rgba(190,65,82,.3)",
                    background: "rgba(190,65,82,.09)",
                    color: "#dc8490",
                  }}
                >
                  {message}
                </div>
              )}

              {/* SUBMIT */}

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-[50px] w-full items-center justify-center gap-3 rounded-xl px-5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  background: "linear-gradient(110deg,#84243d,#a93652)",
                  border: "1px solid rgba(234,213,163,.25)",
                  boxShadow: "0 8px 23px rgba(132,36,61,.2)",
                }}
              >
                {loading ? t.loading : t.submit}
                {!loading && <span aria-hidden="true">↗</span>}
              </button>
            </form>

            {/* BACK TO LOGIN */}

            <div
              className="mt-7 border-t pt-6 text-center"
              style={{ borderColor: "var(--city-border)" }}
            >
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-sm font-bold transition-opacity hover:opacity-70"
                style={{ color: "var(--city-gold)" }}
              >
                <span aria-hidden="true">←</span>
                {t.back}
              </Link>
            </div>
          </div>
        </section>

        {/* FOOTER */}

        <footer className="mt-7 flex flex-col items-center gap-2 text-center">
          <span
            className="text-[9px] font-bold tracking-[0.2em]"
            style={{ color: "var(--city-muted)" }}
          >
            {t.footer}
          </span>

          <span
            className="text-[10px]"
            style={{ color: "var(--city-muted)" }}
          >
            © 2026 CITY
          </span>
        </footer>
      </div>
    </main>
  );
}