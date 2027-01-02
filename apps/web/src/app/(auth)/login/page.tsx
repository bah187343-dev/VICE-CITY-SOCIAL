
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Moon,
  Sun,
  ArrowRight,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";

const translations = {
  fr: {
    title: "Heureux de vous retrouver.",
    subtitle: "Connectez-vous pour retrouver votre univers VICE CITY.",
    email: "Adresse e-mail",
    emailPlaceholder: "vous@exemple.com",
    password: "Mot de passe",
    passwordPlaceholder: "Votre mot de passe",
    forgot: "Mot de passe oublié ?",
    submit: "Se connecter",
    loading: "Connexion en cours...",
    noAccount: "Vous n'avez pas encore de compte ?",
    register: "Créer un compte",
    invalid: "Veuillez renseigner votre adresse e-mail et votre mot de passe.",
    error: "Impossible de vous connecter. Vérifiez vos identifiants.",
    welcome: "Connexion réussie !",
    light: "Activer le thème clair",
    dark: "Activer le thème sombre",
    secure: "Votre espace, vos échanges, votre communauté.",
    eyebrow: "YOUR WORLD. YOUR CITY.",
    sideTitle: "Votre ville vous attend.",
    sideText:
      "Retrouvez vos amis, partagez vos moments et faites vivre votre communauté.",
    sideTag: "HEUREUX DE VOUS REVOIR",
    footer: "VICE CITY © 2027 — ALL RIGHTS RESERVED",
    security: "Connexion sécurisée",
    privacy: "Votre espace personnel vous attend.",
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
    language: "Langue",
    home: "Accueil VICE CITY",
    account: "COMPTE VICE CITY",
    edition: "THE COMMUNITY EXPERIENCE",
    bottom: "YOUR CITY. YOUR COMMUNITY.",
  },

  ru: {
    title: "Рады снова тебя видеть.",
    subtitle: "Войди, чтобы вернуться в своё пространство VICE CITY.",
    email: "Электронная почта",
    emailPlaceholder: "you@example.com",
    password: "Пароль",
    passwordPlaceholder: "Введи пароль",
    forgot: "Забыли пароль?",
    submit: "Войти",
    loading: "Выполняется вход...",
    noAccount: "Ещё нет аккаунта?",
    register: "Создать аккаунт",
    invalid: "Введите электронную почту и пароль.",
    error: "Не удалось войти. Проверьте свои данные.",
    welcome: "Вход выполнен!",
    light: "Включить светлую тему",
    dark: "Включить тёмную тему",
    secure: "Твоё пространство, твои сообщения, твоё сообщество.",
    eyebrow: "YOUR WORLD. YOUR CITY.",
    sideTitle: "Твой город ждёт тебя.",
    sideText:
      "Встречай друзей, делись моментами и развивай своё сообщество.",
    sideTag: "РАДЫ ТЕБЯ ВИДЕТЬ",
    footer: "VICE CITY © 2027 — ALL RIGHTS RESERVED",
    security: "Безопасный вход",
    privacy: "Твоё личное пространство ждёт тебя.",
    showPassword: "Показать пароль",
    hidePassword: "Скрыть пароль",
    language: "Язык",
    home: "На главную VICE CITY",
    account: "АККАУНТ VICE CITY",
    edition: "THE COMMUNITY EXPERIENCE",
    bottom: "YOUR CITY. YOUR COMMUNITY.",
  },

  en: {
    title: "It's great to see you again.",
    subtitle: "Sign in to return to your VICE CITY world.",
    email: "Email address",
    emailPlaceholder: "you@example.com",
    password: "Password",
    passwordPlaceholder: "Enter your password",
    forgot: "Forgot password?",
    submit: "Sign in",
    loading: "Signing in...",
    noAccount: "Don't have an account yet?",
    register: "Create an account",
    invalid: "Please enter your email address and password.",
    error: "Unable to sign in. Please check your credentials.",
    welcome: "Successfully signed in!",
    light: "Enable light theme",
    dark: "Enable dark theme",
    secure: "Your space, your conversations, your community.",
    eyebrow: "YOUR WORLD. YOUR CITY.",
    sideTitle: "Your city is waiting for you.",
    sideText:
      "Reconnect with friends, share your moments, and bring your community to life.",
    sideTag: "WELCOME BACK",
    footer: "VICE CITY © 2027 — ALL RIGHTS RESERVED",
    security: "Secure sign-in",
    privacy: "Your personal space is waiting for you.",
    showPassword: "Show password",
    hidePassword: "Hide password",
    language: "Language",
    home: "VICE CITY home",
    account: "VICE CITY ACCOUNT",
    edition: "THE COMMUNITY EXPERIENCE",
    bottom: "YOUR CITY. YOUR COMMUNITY.",
  },

  es: {
    title: "Qué alegría tenerte de vuelta.",
    subtitle: "Inicia sesión para volver a tu universo VICE CITY.",
    email: "Correo electrónico",
    emailPlaceholder: "tu@ejemplo.com",
    password: "Contraseña",
    passwordPlaceholder: "Introduce tu contraseña",
    forgot: "¿Olvidaste tu contraseña?",
    submit: "Iniciar sesión",
    loading: "Iniciando sesión...",
    noAccount: "¿Todavía no tienes una cuenta?",
    register: "Crear una cuenta",
    invalid: "Introduce tu correo electrónico y tu contraseña.",
    error: "No se pudo iniciar sesión. Comprueba tus credenciales.",
    welcome: "¡Sesión iniciada correctamente!",
    light: "Activar tema claro",
    dark: "Activar tema oscuro",
    secure: "Tu espacio, tus conversaciones, tu comunidad.",
    eyebrow: "YOUR WORLD. YOUR CITY.",
    sideTitle: "Tu ciudad te está esperando.",
    sideText:
      "Vuelve a encontrarte con tus amigos, comparte momentos y da vida a tu comunidad.",
    sideTag: "NOS ALEGRA VERTE DE NUEVO",
    footer: "VICE CITY © 2027 — ALL RIGHTS RESERVED",
    security: "Inicio de sesión seguro",
    privacy: "Tu espacio personal te está esperando.",
    showPassword: "Mostrar contraseña",
    hidePassword: "Ocultar contraseña",
    language: "Idioma",
    home: "Inicio de VICE CITY",
    account: "CUENTA VICE CITY",
    edition: "THE COMMUNITY EXPERIENCE",
    bottom: "YOUR CITY. YOUR COMMUNITY.",
  },
} as const;

const styles = `
.login-page {
  --text: #173d38;
  --muted: #718d83;
  --border: rgba(47,105,88,.17);
  --primary: #176f63;
  --accent: #a77d36;
  --field: rgba(245,251,247,.88);
  --panel: rgba(255,255,250,.92);
  min-height: 100vh;
  min-height: 100dvh;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  color: var(--text);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: #d7eee7;
}

.login-page.dark {
  --text: #effbf6;
  --muted: #a7c7bb;
  --border: rgba(190,226,210,.19);
  --primary: #36a895;
  --accent: #e6c982;
  --field: rgba(226,247,240,.07);
  --panel: rgba(12,39,38,.94);
}

.login-background {
  position: fixed;
  inset: 0;
  z-index: -3;
  pointer-events: none;
  background-image: url("/vice-city-register-marble.webp");
  background-size: cover;
  background-position: center 43%;
  transform: scale(1.025);
}

.login-wash {
  position: fixed;
  inset: 0;
  z-index: -2;
  pointer-events: none;
  background: rgba(237,250,244,.42);
}

.dark .login-wash {
  background: rgba(4,25,25,.69);
}

.login-grain {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  opacity: .13;
  background-image: radial-gradient(rgba(20,65,55,.4) .55px, transparent .55px);
  background-size: 5px 5px;
}

.login-header {
  width: min(1180px, calc(100% - 64px));
  margin: 0 auto;
  padding: 25px 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  z-index: 2;
}

.wordmark {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: var(--text);
  text-decoration: none;
}

.brand-mark {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 13px 13px 13px 4px;
  color: #174e43;
  background: linear-gradient(145deg,#fff8df,#d9bd7d);
  font-size: 23px;
  font-weight: 950;
  box-shadow: 0 8px 24px rgba(5,35,30,.18), inset 0 1px 1px rgba(255,255,255,.8);
}

.brand-name {
  font-size: 16px;
  font-weight: 900;
  letter-spacing: 3px;
}

.brand-name span {
  color: var(--accent);
}

.header-actions,
.language-switch {
  display: flex;
  align-items: center;
  gap: 9px;
}

.language-switch {
  padding: 4px;
  border: 1px solid var(--border);
  border-radius: 11px;
  background: var(--panel);
  backdrop-filter: blur(15px);
}

.language-switch button {
  border: 0;
  background: transparent;
  color: var(--muted);
  padding: 7px 9px;
  border-radius: 7px;
  font-size: 10px;
  font-weight: 850;
  cursor: pointer;
}

.language-switch button.active {
  color: white;
  background: var(--primary);
  box-shadow: 0 3px 9px rgba(23,111,99,.2);
}

.theme-button {
  width: 39px;
  height: 39px;
  border: 1px solid var(--border);
  border-radius: 11px;
  display: grid;
  place-items: center;
  background: var(--panel);
  color: var(--accent);
  cursor: pointer;
  backdrop-filter: blur(15px);
}

.login-content {
  width: min(1120px, calc(100% - 64px));
  flex: 1;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 25px 0 65px;
}

.login-layout {
  width: 100%;
  min-height: 630px;
  display: grid;
  grid-template-columns: .94fr 1.06fr;
  border: 1px solid rgba(255,255,255,.62);
  border-radius: 30px;
  overflow: hidden;
  background: rgba(255,255,255,.16);
  box-shadow: 0 35px 100px rgba(20,74,62,.2), 0 4px 18px rgba(255,255,255,.35) inset;
  backdrop-filter: blur(18px);
}

.login-visual {
  position: relative;
  min-width: 0;
  padding: 36px 39px 31px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
  color: #f5fffa;
  background: linear-gradient(155deg,rgba(10,76,67,.92),rgba(17,105,91,.84) 53%,rgba(12,66,61,.95));
}

.login-visual::before {
  content: "";
  position: absolute;
  width: 440px;
  height: 440px;
  border: 1px solid rgba(235,211,154,.25);
  border-radius: 50%;
  left: -190px;
  top: 17%;
  box-shadow: 0 0 0 35px rgba(235,211,154,.035),0 0 0 75px rgba(235,211,154,.025);
}

.login-visual::after {
  content: "";
  position: absolute;
  width: 350px;
  height: 350px;
  border-radius: 50%;
  right: -230px;
  bottom: -100px;
  background: rgba(185,224,208,.12);
  filter: blur(3px);
}

.visual-top,
.visual-center,
.visual-bottom {
  position: relative;
  z-index: 1;
}

.visual-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.visual-edition {
  color: rgba(239,250,242,.68);
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 1.6px;
  text-align: right;
}

.visual-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 35px 0;
}

.welcome-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid rgba(239,218,165,.38);
  background: rgba(255,255,255,.08);
  color: #f0dba9;
  border-radius: 50px;
  padding: 10px 15px;
  font-size: 9px;
  letter-spacing: 1.5px;
  font-weight: 850;
  backdrop-filter: blur(8px);
}

.visual-emblem {
  width: 230px;
  height: 230px;
  margin: 27px 0;
  position: relative;
  display: grid;
  place-items: center;
}

.emblem-ring {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(238,216,165,.38);
  transform: rotate(-25deg);
}

.ring-one { width: 215px; height: 145px; }
.ring-two { width: 170px; height: 220px; transform: rotate(38deg); border-color: rgba(218,244,229,.32); }

.emblem-core {
  width: 112px;
  height: 112px;
  display: grid;
  place-items: center;
  border-radius: 32px 32px 32px 9px;
  transform: rotate(-8deg);
  background: linear-gradient(145deg,#f8edcf,#c8a966);
  color: #155548;
  font-size: 73px;
  line-height: 1;
  font-weight: 950;
  box-shadow: 0 20px 55px rgba(0,0,0,.2),inset 0 2px 3px rgba(255,255,255,.85);
}

.emblem-spark {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f5dfaa;
  box-shadow: 0 0 16px #f5dfaa;
}

.spark-one { top: 28px; right: 27px; }
.spark-two { bottom: 35px; left: 22px; width: 5px; height: 5px; }

.visual-eyebrow {
  color: #e9d39d;
  font-size: 10px;
  font-weight: 850;
  letter-spacing: 3px;
}

.visual-center h1 {
  max-width: 390px;
  margin: 15px 0 13px;
  font-size: clamp(29px,3.2vw,42px);
  line-height: 1.1;
  letter-spacing: -1.6px;
  font-weight: 900;
}

.visual-center p {
  max-width: 350px;
  margin: 0 auto;
  color: rgba(239,250,244,.76);
  font-size: 13px;
  line-height: 1.9;
}

.visual-bottom {
  display: flex;
  align-items: center;
  gap: 12px;
  color: rgba(241,250,243,.72);
  font-size: 9px;
  letter-spacing: 1.8px;
  font-weight: 800;
}

.gold-line {
  width: 32px;
  height: 2px;
  background: #d9bd7d;
}

.visual-star {
  color: #e7d19a;
  margin-left: auto;
}

.login-form-side {
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px;
  background: var(--panel);
  backdrop-filter: blur(24px);
}

.login-card {
  width: 100%;
  max-width: 430px;
}

.card-heading {
  margin-bottom: 32px;
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--accent);
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 2px;
  margin-bottom: 17px;
}

.eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 12px rgba(167,125,54,.5);
}

.card-heading h2 {
  margin: 0;
  color: var(--text);
  font-size: clamp(28px,3vw,36px);
  line-height: 1.16;
  letter-spacing: -1.4px;
  font-weight: 900;
}

.card-heading p {
  margin: 12px 0 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.8;
}

.field {
  margin-bottom: 22px;
}

.field label {
  display: block;
  margin-bottom: 9px;
  color: var(--text);
  font-size: 12px;
  font-weight: 800;
}

.field-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.field-heading a {
  margin-bottom: 9px;
  color: var(--primary);
  font-size: 11px;
  font-weight: 800;
  text-decoration: none;
}

.field-heading a:hover,
.register-prompt a:hover {
  text-decoration: underline;
}

.input-wrapper {
  height: 53px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 15px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--field);
  color: var(--muted);
  transition: border-color .2s,box-shadow .2s,background .2s;
}

.input-wrapper:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(23,111,99,.12);
}

.input-wrapper > svg {
  flex-shrink: 0;
}

.input-wrapper input {
  width: 100%;
  min-width: 0;
  height: 100%;
  outline: none;
  border: 0;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: 13px;
}

.input-wrapper input::placeholder {
  color: var(--muted);
  opacity: .75;
}

.password-toggle {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.password-toggle:hover {
  color: var(--primary);
  background: rgba(23,111,99,.08);
}

.submit-button {
  width: 100%;
  min-height: 53px;
  margin-top: 5px;
  padding: 0 19px;
  border: 1px solid rgba(255,255,255,.24);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: white;
  background: linear-gradient(110deg,#145d53,#218a76 58%,#b18b4d);
  box-shadow: 0 9px 23px rgba(23,111,99,.2),inset 0 1px rgba(255,255,255,.25);
  font-size: 13px;
  font-weight: 850;
  cursor: pointer;
  transition: transform .2s,box-shadow .2s,opacity .2s;
}

.submit-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 13px 28px rgba(23,111,99,.27),inset 0 1px rgba(255,255,255,.3);
}

.submit-button:disabled {
  opacity: .65;
  cursor: wait;
}

.spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.feedback {
  margin: 0 0 17px;
  padding: 12px 14px;
  border-radius: 10px;
  font-size: 12px;
  line-height: 1.6;
}

.feedback.error {
  color: #a7352c;
  background: rgba(190,55,43,.09);
  border: 1px solid rgba(190,55,43,.17);
}

.dark .feedback.error {
  color: #ffc1b8;
}

.feedback.success {
  color: #176c4c;
  background: rgba(28,145,91,.09);
  border: 1px solid rgba(28,145,91,.18);
}

.dark .feedback.success {
  color: #a6f0ca;
}

.register-prompt {
  margin-top: 26px;
  padding-top: 22px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  color: var(--muted);
  font-size: 12px;
}

.register-prompt a {
  color: var(--primary);
  font-weight: 900;
  text-decoration: none;
}

.security-note {
  margin-top: 25px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  color: var(--muted);
  font-size: 10px;
}

.security-note svg {
  color: var(--primary);
}

.security-star {
  color: var(--accent);
}

.page-footer {
  position: relative;
  z-index: 1;
  padding: 0 16px 17px;
  color: #174d43;
  text-align: center;
  font-size: 9px;
  font-weight: 850;
  letter-spacing: 1.6px;
  text-shadow: 0 1px 8px rgba(255,255,255,.8);
}

.dark .page-footer {
  color: #e0eee6;
  text-shadow: 0 1px 10px rgba(0,0,0,.6);
}

@media (max-width: 900px) {
  .login-layout {
    max-width: 570px;
    min-height: 0;
    display: block;
  }

  .login-visual {
    display: none;
  }

  .login-form-side {
    padding: 45px 43px;
  }
}

@media (max-width: 520px) {
  .login-header {
    width: calc(100% - 32px);
    padding: 17px 0;
  }

  .login-content {
    width: calc(100% - 24px);
    padding: 24px 0 35px;
  }

  .login-layout {
    border-radius: 21px;
  }

  .login-form-side {
    padding: 32px 22px;
  }

  .card-heading {
    margin-bottom: 27px;
  }

  .card-heading h2 {
    font-size: 29px;
  }

  .field {
    margin-bottom: 19px;
  }

  .page-footer {
    font-size: 8px;
    letter-spacing: 1.2px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .login-page,
  .submit-button,
  .input-wrapper {
    transition: none;
  }

  .spinner {
    animation: none;
  }
}
`;

export default function LoginPage() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { locale, setLocale } = useLanguage();

  const language = locale as keyof typeof translations;
  const t = translations[language] ?? translations.fr;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isDark = resolvedTheme === "dark";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError(t.invalid);
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error: authError } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

      if (authError) {
        console.error("VICE CITY login error:", authError);
        setError(t.error);
        return;
      }

      setSuccess(t.welcome);
      router.replace("/feed");
      router.refresh();
    } catch (err) {
      console.error("VICE CITY login error:", err);
      setError(t.error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style>{styles}</style>

      <main className={`login-page ${isDark ? "dark" : "light"}`}>
        <div className="login-background" />
        <div className="login-wash" />
        <div className="login-grain" />

        <header className="login-header">
          <Link href="/" className="wordmark" aria-label={t.home}>
            <span className="brand-mark">V</span>
            <span className="brand-name">
              VICE <span>CITY</span>
            </span>
          </Link>

          <div className="header-actions">
            <div className="language-switch" aria-label={t.language}>
              {(["fr", "ru", "en", "es"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  className={language === lang ? "active" : ""}
                  onClick={() => setLocale(lang)}
                  aria-pressed={language === lang}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="theme-button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label={isDark ? t.light : t.dark}
              title={isDark ? t.light : t.dark}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>

        <section className="login-content">
          <div className="login-layout">
            <section className="login-visual">
              <div className="visual-top">
                <div className="wordmark">
                  <span className="brand-mark">V</span>
                  <span className="brand-name">
                    VICE <span>CITY</span>
                  </span>
                </div>
                <span className="visual-edition">{t.edition}</span>
              </div>

              <div className="visual-center">
                <div className="welcome-pill">
                  <Sparkles size={14} />
                  {t.sideTag}
                </div>

                <div className="visual-emblem">
                  <div className="emblem-ring ring-one" />
                  <div className="emblem-ring ring-two" />
                  <div className="emblem-core">V</div>
                  <span className="emblem-spark spark-one" />
                  <span className="emblem-spark spark-two" />
                </div>

                <span className="visual-eyebrow">{t.eyebrow}</span>
                <h1>{t.sideTitle}</h1>
                <p>{t.sideText}</p>
              </div>

              <div className="visual-bottom">
                <span className="gold-line" />
                <span>{t.bottom}</span>
                <span className="visual-star">✦</span>
              </div>
            </section>

            <section className="login-form-side">
              <div className="login-card">
                <div className="card-heading">
                  <div className="eyebrow">
                    <span className="eyebrow-dot" />
                    {t.account}
                  </div>

                  <h2>{t.title}</h2>
                  <p>{t.subtitle}</p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="field">
                    <label htmlFor="email">{t.email}</label>
                    <div className="input-wrapper">
                      <Mail size={18} />
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder={t.emailPlaceholder}
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="field">
                    <div className="field-heading">
                      <label htmlFor="password">{t.password}</label>
                      <Link href="/forgot-password">{t.forgot}</Link>
                    </div>

                    <div className="input-wrapper">
                      <LockKeyhole size={18} />
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder={t.passwordPlaceholder}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                      />

                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword((value) => !value)}
                        aria-label={
                          showPassword ? t.hidePassword : t.showPassword
                        }
                        title={
                          showPassword ? t.hidePassword : t.showPassword
                        }
                      >
                        {showPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="feedback error" role="alert">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="feedback success" role="status">
                      {success}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="submit-button"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="spinner" size={18} />
                        {t.loading}
                      </>
                    ) : (
                      <>
                        {t.submit}
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </form>

                <div className="register-prompt">
                  <span>{t.noAccount}</span>
                  <Link href="/register">{t.register}</Link>
                </div>

                <div className="security-note">
                  <ShieldCheck size={16} />
                  <span>{t.security}</span>
                  <span className="security-star">✦</span>
                  <span>{t.privacy}</span>
                </div>
              </div>
            </section>
          </div>
        </section>

        <footer className="page-footer">{t.footer}</footer>
      </main>
    </>
  );
}
