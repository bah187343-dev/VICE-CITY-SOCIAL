 "use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { login } from "@/app/auth/actions";
import { useLanguage } from "@/components/providers/LanguageProvider";

const translations = {
  ru: {
    account: "CITY / АККАУНТ",
    title: "С возвращением!",
    subtitle: "Войди в свой аккаунт CITY и продолжай общение.",
    email: "Электронная почта",
    emailPlaceholder: "ты@example.com",
    password: "Пароль",
    passwordPlaceholder: "Твой пароль",
    showPassword: "Показать пароль",
    hidePassword: "Скрыть пароль",
    forgot: "Забыли пароль?",
    submit: "Войти в CITY",
    noAccount: "Ещё нет аккаунта?",
    register: "Создать аккаунт",
    slogan: "ТВОЙ ГОРОД. ТВОИ ПРАВИЛА.",
    rights: "© 2026 CITY. Все права защищены.",
    back: "← Вернуться на главную",
    homeLabel: "CITY — Главная",
    loading: "Загрузка...",
    welcomeEyebrow: "ТВОЁ ПРОСТРАНСТВО",
    welcomeTitle: "Твой город начинается здесь.",
    welcomeText: "Общайся, делись моментами и находи людей, близких тебе по духу.",
    featureOne: "Общение и сообщества",
    featureTwo: "Твой профиль и стиль",
    featureThree: "Всё важное — в одном месте",
    passwordUpdated: "Пароль успешно изменён!",
    passwordUpdatedDescription: "Теперь ты можешь войти с новым паролем.",
    registered: "Регистрация завершена",
    registeredDescription: "Проверь свою электронную почту, чтобы подтвердить аккаунт.",
    errors: {
      invalid_data: "Проверь адрес электронной почты и пароль.",
      login_failed: "Неверные данные или аккаунт недоступен.",
      auth_callback_failed: "Ссылка для входа устарела или недействительна.",
      default: "Произошла ошибка. Попробуй ещё раз.",
    },
  },
  fr: {
    account: "CITY / COMPTE",
    title: "Content de te revoir.",
    subtitle: "Connecte-toi à ton espace CITY et reprends là où tu en étais.",
    email: "Adresse e-mail",
    emailPlaceholder: "toi@exemple.com",
    password: "Mot de passe",
    passwordPlaceholder: "Ton mot de passe",
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
    forgot: "Mot de passe oublié ?",
    submit: "Se connecter",
    noAccount: "Pas encore de compte ?",
    register: "Créer un compte",
    slogan: "TON UNIVERS. TES RÈGLES.",
    rights: "© 2026 CITY. Tous droits réservés.",
    back: "← Retour à l'accueil",
    homeLabel: "CITY - Accueil",
    loading: "Chargement...",
    welcomeEyebrow: "TON ESPACE",
    welcomeTitle: "Ta ville commence ici.",
    welcomeText: "Échange, partage tes moments et retrouve des personnes qui te ressemblent.",
    featureOne: "Échanges et communautés",
    featureTwo: "Ton profil, ton style",
    featureThree: "Tout l'essentiel au même endroit",
    passwordUpdated: "Mot de passe modifié avec succès !",
    passwordUpdatedDescription: "Tu peux maintenant te connecter avec ton nouveau mot de passe.",
    registered: "Inscription enregistrée",
    registeredDescription: "Vérifie ta boîte e-mail pour confirmer ton compte.",
    errors: {
      invalid_data: "Vérifie ton adresse e-mail et ton mot de passe.",
      login_failed: "Identifiants incorrects ou compte non accessible.",
      auth_callback_failed: "Le lien de connexion a expiré ou est invalide.",
      default: "Une erreur est survenue. Réessaie.",
    },
  },
  en: {
    account: "CITY / ACCOUNT",
    title: "Welcome back.",
    subtitle: "Sign in to your CITY space and pick up where you left off.",
    email: "Email address",
    emailPlaceholder: "you@example.com",
    password: "Password",
    passwordPlaceholder: "Your password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    forgot: "Forgot password?",
    submit: "Sign in",
    noAccount: "Don't have an account yet?",
    register: "Create an account",
    slogan: "YOUR CITY. YOUR RULES.",
    rights: "© 2026 CITY. All rights reserved.",
    back: "← Back to homepage",
    homeLabel: "CITY - Home",
    loading: "Loading...",
    welcomeEyebrow: "YOUR SPACE",
    welcomeTitle: "Your city starts here.",
    welcomeText: "Connect, share your moments, and find people who share your interests.",
    featureOne: "Conversations and communities",
    featureTwo: "Your profile, your style",
    featureThree: "Everything that matters in one place",
    passwordUpdated: "Password successfully updated!",
    passwordUpdatedDescription: "You can now sign in with your new password.",
    registered: "Registration completed",
    registeredDescription: "Check your email inbox to confirm your account.",
    errors: {
      invalid_data: "Check your email address and password.",
      login_failed: "Incorrect credentials or account unavailable.",
      auth_callback_failed: "The login link has expired or is invalid.",
      default: "Something went wrong. Please try again.",
    },
  },
  es: {
    account: "CITY / CUENTA",
    title: "¡Qué bueno verte de nuevo!",
    subtitle: "Inicia sesión en tu espacio CITY y continúa donde lo dejaste.",
    email: "Correo electrónico",
    emailPlaceholder: "tu@ejemplo.com",
    password: "Contraseña",
    passwordPlaceholder: "Tu contraseña",
    showPassword: "Mostrar contraseña",
    hidePassword: "Ocultar contraseña",
    forgot: "¿Olvidaste tu contraseña?",
    submit: "Iniciar sesión",
    noAccount: "¿Todavía no tienes una cuenta?",
    register: "Crear una cuenta",
    slogan: "TU CIUDAD. TUS REGLAS.",
    rights: "© 2026 CITY. Todos los derechos reservados.",
    back: "← Volver al inicio",
    homeLabel: "CITY - Inicio",
    loading: "Cargando...",
    welcomeEyebrow: "TU ESPACIO",
    welcomeTitle: "Tu ciudad empieza aquí.",
    welcomeText: "Conecta, comparte tus momentos y encuentra personas con tus mismos intereses.",
    featureOne: "Conversaciones y comunidades",
    featureTwo: "Tu perfil, tu estilo",
    featureThree: "Todo lo importante en un solo lugar",
    passwordUpdated: "¡Contraseña actualizada correctamente!",
    passwordUpdatedDescription: "Ahora puedes iniciar sesión con tu nueva contraseña.",
    registered: "Registro completado",
    registeredDescription: "Revisa tu correo electrónico para confirmar tu cuenta.",
    errors: {
      invalid_data: "Comprueba tu correo electrónico y contraseña.",
      login_failed: "Credenciales incorrectas o cuenta no disponible.",
      auth_callback_failed: "El enlace de inicio de sesión ha caducado o no es válido.",
      default: "Ha ocurrido un error. Inténtalo de nuevo.",
    },
  },
} as const;

function LoginFallback() {
  return (
    <main
      className="city-auth-page flex min-h-screen items-center justify-center px-5 py-12"
      style={{ background: "var(--city-bg)", color: "var(--city-muted)" }}
    >
      <div className="text-sm">Loading...</div>
    </main>
  );
}

function LoginContent() {
  const { locale } = useLanguage();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);

  const language =
    locale in translations ? (locale as keyof typeof translations) : "ru";
  const t = translations[language];

  const error = searchParams.get("error");
  const registered = searchParams.get("registered");
  const passwordUpdated = searchParams.get("password_updated");

  const errorMessage = error
    ? t.errors[error as keyof typeof t.errors] ?? t.errors.default
    : null;

  return (
    <main
      className="city-auth-page relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8 sm:px-6 lg:py-12"
      style={{ background: "var(--city-bg)", color: "var(--city-text)" }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -left-44 top-0 h-[34rem] w-[34rem] rounded-full blur-[140px]"
          style={{ background: "#2563eb", opacity: 0.16 }}
        />
        <div
          className="absolute -bottom-48 right-[-8rem] h-[38rem] w-[38rem] rounded-full blur-[150px]"
          style={{ background: "#c5a96c", opacity: 0.10 }}
        />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(var(--city-border-strong) 1px, transparent 1px), linear-gradient(90deg, var(--city-border-strong) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
      </div>

      <div className="relative z-10 grid w-full max-w-[1050px] items-center gap-8 lg:grid-cols-[1.02fr_.98fr] lg:gap-12">
        <section className="hidden px-3 py-8 lg:block">
          <Link href="/" aria-label={t.homeLabel} className="mb-16 inline-flex items-center gap-3">
            <span
              className="grid h-12 w-12 place-items-center rounded-2xl text-2xl font-black text-white"
              style={{
                background: "linear-gradient(145deg,#2563eb,#102b63)",
                border: "1px solid rgba(255,255,255,.18)",
                boxShadow: "0 12px 32px rgba(37,99,235,.25)",
              }}
            >
              V
            </span>
            <span className="text-2xl font-black tracking-[0.24em]" style={{ color: "var(--city-text)" }}>
              VICE CITY
            </span>
          </Link>

          <div
            className="mb-5 inline-flex items-center gap-2 rounded-full px-3 py-2 text-[10px] font-bold tracking-[0.2em]"
            style={{
              color: "var(--city-gold)",
              background: "rgba(197,169,108,.08)",
              border: "1px solid rgba(197,169,108,.2)",
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: "#c5a96c" }} />
            {t.welcomeEyebrow}
          </div>

          <h1 className="max-w-[520px] text-5xl font-semibold leading-[1.08] tracking-[-0.045em]">
            {t.welcomeTitle}
          </h1>
          <p className="mt-5 max-w-[460px] text-base leading-7" style={{ color: "var(--city-muted)" }}>
            {t.welcomeText}
          </p>

          <div className="mt-10 space-y-4">
            {[t.featureOne, t.featureTwo, t.featureThree].map((feature) => (
              <div key={feature} className="flex items-center gap-3 text-sm" style={{ color: "var(--city-soft)" }}>
                <span
                  className="grid h-7 w-7 place-items-center rounded-full text-xs"
                  style={{
                    color: "#9fc1ff",
                    background: "rgba(37,99,235,.13)",
                    border: "1px solid rgba(96,165,250,.2)",
                  }}
                >
                  ✓
                </span>
                {feature}
              </div>
            ))}
          </div>

          <div
            className="mt-14 max-w-[450px] rounded-3xl p-5"
            style={{
              background: "linear-gradient(135deg,rgba(37,99,235,.12),rgba(197,169,108,.05))",
              border: "1px solid var(--city-border)",
            }}
          >
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ background: "#c5a96c" }} />
              <span className="text-[10px] font-bold tracking-[0.2em]" style={{ color: "var(--city-gold)" }}>
                VICE CITY SOCIAL
              </span>
            </div>
            <p className="mt-3 text-sm leading-6" style={{ color: "var(--city-muted)" }}>
              {t.slogan}
            </p>
          </div>
        </section>

        <div className="mx-auto w-full max-w-[460px]">
          <div className="mb-7 text-center lg:hidden">
            <Link href="/" aria-label={t.homeLabel} className="inline-flex items-center gap-3">
              <span
                className="grid h-12 w-12 place-items-center rounded-2xl text-2xl font-black text-white"
                style={{
                  background: "linear-gradient(145deg,#2563eb,#102b63)",
                  border: "1px solid rgba(255,255,255,.18)",
                  boxShadow: "0 12px 32px rgba(37,99,235,.25)",
                }}
              >
                V
              </span>
              <span className="text-2xl font-black tracking-[0.24em]" style={{ color: "var(--city-text)" }}>
                VICE CITY
              </span>
            </Link>
          </div>

          <section
            className="overflow-hidden rounded-[28px]"
            style={{
              background: "var(--city-surface)",
              border: "1px solid var(--city-border-strong)",
              boxShadow: "var(--city-shadow-lg)",
            }}
          >
            <div
              className="h-[3px] w-full"
              style={{ background: "linear-gradient(90deg,#173b82,#3984ff,#c5a96c)" }}
            />
            <div className="p-6 sm:p-9">
              <div className="mb-8">
                <div
                  className="mb-3 text-[10px] font-black uppercase tracking-[0.25em]"
                  style={{ color: "var(--city-gold)" }}
                >
                  {t.account}
                </div>
                <h2 className="text-3xl font-bold tracking-tight sm:text-[34px]" style={{ color: "var(--city-text)" }}>
                  {t.title}
                </h2>
                <p className="mt-2 text-sm leading-6" style={{ color: "var(--city-muted)" }}>
                  {t.subtitle}
                </p>
              </div>

              {passwordUpdated === "1" && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mb-5 rounded-xl p-4 text-sm leading-6"
                  style={{
                    border: "1px solid rgba(52,160,110,.25)",
                    background: "rgba(52,160,110,.09)",
                    color: "#47b889",
                  }}
                >
                  <div className="mb-1 font-bold">{t.passwordUpdated}</div>
                  {t.passwordUpdatedDescription}
                </div>
              )}

              {registered === "1" && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mb-5 rounded-xl p-4 text-sm leading-6"
                  style={{
                    border: "1px solid rgba(52,160,110,.25)",
                    background: "rgba(52,160,110,.09)",
                    color: "#47b889",
                  }}
                >
                  <div className="mb-1 font-bold">{t.registered}</div>
                  {t.registeredDescription}
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl p-4 text-sm leading-6"
                  style={{
                    border: "1px solid rgba(190,65,82,.3)",
                    background: "rgba(190,65,82,.09)",
                    color: "#dc8490",
                  }}
                >
                  {errorMessage}
                </div>
              )}

              <form action={login} className="space-y-5">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-[11px] font-bold"
                    style={{ color: "var(--city-soft)" }}
                  >
                    {t.email}
                  </label>
                  <div
                    className="flex min-h-[52px] items-center gap-3 rounded-xl px-4 transition-all"
                    style={{ background: "var(--city-bg)", border: "1px solid var(--city-border)" }}
                  >
                    <span aria-hidden="true" className="text-base" style={{ color: "var(--city-gold)" }}>
                      ✉
                    </span>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder={t.emailPlaceholder}
                      className="w-full min-w-0 bg-transparent py-3 text-sm outline-none"
                      style={{ color: "var(--city-text)" }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-[11px] font-bold"
                    style={{ color: "var(--city-soft)" }}
                  >
                    {t.password}
                  </label>
                  <div
                    className="flex min-h-[52px] items-center gap-3 rounded-xl px-4 transition-all"
                    style={{ background: "var(--city-bg)", border: "1px solid var(--city-border)" }}
                  >
                    <span aria-hidden="true" className="text-base" style={{ color: "var(--city-gold)" }}>
                      ◈
                    </span>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      placeholder={t.passwordPlaceholder}
                      className="w-full min-w-0 bg-transparent py-3 text-sm outline-none"
                      style={{ color: "var(--city-text)" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? t.hidePassword : t.showPassword}
                      title={showPassword ? t.hidePassword : t.showPassword}
                      className="shrink-0 rounded-lg px-1 py-2 text-xs font-semibold transition-opacity hover:opacity-70"
                      style={{ color: "var(--city-muted)" }}
                    >
                      {showPassword ? "Masquer" : "Afficher"}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold transition-opacity hover:opacity-70"
                    style={{ color: "var(--city-gold)" }}
                  >
                    {t.forgot}
                  </Link>
                </div>

                <button
                  type="submit"
                  className="flex min-h-[52px] w-full items-center justify-center gap-3 rounded-xl px-5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
                  style={{
                    background: "linear-gradient(110deg,#173b82,#2563eb 62%,#347cf0)",
                    border: "1px solid rgba(147,197,253,.28)",
                    boxShadow: "0 10px 26px rgba(37,99,235,.22)",
                  }}
                >
                  {t.submit}
                  <span aria-hidden="true">↗</span>
                </button>
              </form>

              <div className="mt-7 border-t pt-6 text-center" style={{ borderColor: "var(--city-border)" }}>
                <p className="text-sm" style={{ color: "var(--city-muted)" }}>
                  {t.noAccount}
                </p>
                <Link
                  href="/register"
                  className="mt-2 inline-flex items-center gap-2 text-sm font-bold transition-opacity hover:opacity-70"
                  style={{ color: "var(--city-gold)" }}
                >
                  {t.register}
                  <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </section>

          <footer className="mt-6 flex flex-col items-center gap-2 text-center">
            <span className="text-[9px] font-bold tracking-[0.2em]" style={{ color: "var(--city-muted)" }}>
              {t.slogan}
            </span>
            <span className="text-[10px]" style={{ color: "var(--city-muted)" }}>
              {t.rights}
            </span>
            <Link
              href="/"
              className="mt-1 text-[11px] transition-opacity hover:opacity-70"
              style={{ color: "var(--city-gold)" }}
            >
              {t.back}
            </Link>
          </footer>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginContent />
    </Suspense>
  );
}
