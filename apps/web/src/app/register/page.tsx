
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { register } from "@/app/auth/actions";
import { useLanguage } from "@/components/providers/LanguageProvider";

type Locale = "ru" | "fr" | "en" | "es";

const translations = {
  ru: {
    join: "CITY / ПРИСОЕДИНИТЬСЯ",
    title: "Создать аккаунт",
    subtitle: "Твой мир. Твои связи. Твои правила.",
    displayName: "Отображаемое имя",
    displayNamePlaceholder: "Как тебя называть?",
    username: "Имя пользователя",
    usernamePlaceholder: "пример_123",
    usernameHint: "От 3 до 30 символов: буквы, цифры и нижнее подчёркивание.",
    email: "Электронная почта",
    emailPlaceholder: "ты@example.com",
    password: "Пароль",
    passwordPlaceholder: "Минимум 12 символов",
    passwordHint: "Минимум 12 символов, заглавная и строчная буква, цифра.",
    strength: ["Нет пароля", "Слабый", "Средний", "Надёжный", "Отличный"],
    show: "Показать пароль",
    hide: "Скрыть пароль",
    submit: "Создать аккаунт",
    alreadyAccount: "Уже есть аккаунт?",
    login: "Войти",
    slogan: "ТВОЙ ГОРОД. ТВОИ ПРАВИЛА.",
    rights: "© 2026 CITY. Все права защищены.",
    back: "← Вернуться на главную",
    homeLabel: "CITY — Главная",
    theme: "Сменить тему",
  },
  fr: {
    join: "CITY / REJOINS LA COMMUNAUTÉ",
    title: "Créer un compte",
    subtitle: "Ton univers. Tes connexions. Tes règles.",
    displayName: "Nom affiché",
    displayNamePlaceholder: "Comment veux-tu être appelé ?",
    username: "Nom d'utilisateur",
    usernamePlaceholder: "exemple_123",
    usernameHint: "3 à 30 caractères : lettres, chiffres et underscores.",
    email: "Adresse e-mail",
    emailPlaceholder: "toi@exemple.com",
    password: "Mot de passe",
    passwordPlaceholder: "12 caractères minimum",
    passwordHint: "12 caractères minimum, une majuscule, une minuscule et un chiffre.",
    strength: ["Aucun mot de passe", "Faible", "Moyen", "Bon", "Excellent"],
    show: "Afficher le mot de passe",
    hide: "Masquer le mot de passe",
    submit: "Créer mon compte",
    alreadyAccount: "Tu as déjà un compte ?",
    login: "Se connecter",
    slogan: "TA VILLE. TES RÈGLES.",
    rights: "© 2026 CITY. Tous droits réservés.",
    back: "← Retour à l'accueil",
    homeLabel: "CITY - Accueil",
    theme: "Changer de thème",
  },
  en: {
    join: "CITY / JOIN THE COMMUNITY",
    title: "Create an account",
    subtitle: "Your world. Your connections. Your rules.",
    displayName: "Display name",
    displayNamePlaceholder: "What should we call you?",
    username: "Username",
    usernamePlaceholder: "example_123",
    usernameHint: "3 to 30 characters: letters, numbers and underscores.",
    email: "Email address",
    emailPlaceholder: "you@example.com",
    password: "Password",
    passwordPlaceholder: "At least 12 characters",
    passwordHint: "At least 12 characters, an uppercase letter, a lowercase letter and a number.",
    strength: ["No password", "Weak", "Fair", "Good", "Excellent"],
    show: "Show password",
    hide: "Hide password",
    submit: "Create my account",
    alreadyAccount: "Already have an account?",
    login: "Sign in",
    slogan: "YOUR CITY. YOUR RULES.",
    rights: "© 2026 CITY. All rights reserved.",
    back: "← Back to homepage",
    homeLabel: "CITY - Home",
    theme: "Change theme",
  },
  es: {
    join: "CITY / ÚNETE A LA COMUNIDAD",
    title: "Crear una cuenta",
    subtitle: "Tu mundo. Tus conexiones. Tus reglas.",
    displayName: "Nombre visible",
    displayNamePlaceholder: "¿Cómo quieres que te llamemos?",
    username: "Nombre de usuario",
    usernamePlaceholder: "ejemplo_123",
    usernameHint: "De 3 a 30 caracteres: letras, números y guiones bajos.",
    email: "Correo electrónico",
    emailPlaceholder: "tu@ejemplo.com",
    password: "Contraseña",
    passwordPlaceholder: "Mínimo 12 caracteres",
    passwordHint: "Mínimo 12 caracteres, una mayúscula, una minúscula y un número.",
    strength: ["Sin contraseña", "Débil", "Media", "Buena", "Excelente"],
    show: "Mostrar contraseña",
    hide: "Ocultar contraseña",
    submit: "Crear mi cuenta",
    alreadyAccount: "¿Ya tienes una cuenta?",
    login: "Iniciar sesión",
    slogan: "TU CIUDAD. TUS REGLAS.",
    rights: "© 2026 CITY. Todos los derechos reservados.",
    back: "← Volver al inicio",
    homeLabel: "CITY - Inicio",
    theme: "Cambiar tema",
  },
} as const;

type Theme = "dark" | "light";

export default function RegisterPage() {
  const { locale } = useLanguage();
  const [theme, setTheme] = useState<Theme>("dark");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const language: Locale =
    locale in translations ? (locale as Locale) : "ru";

  const t = translations[language];

  useEffect(() => {
    const saved = window.localStorage.getItem("city-theme");
    const initial: Theme = saved === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
  }, []);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("city-theme", next);
  }

  const passwordScore = [
    password.length >= 12,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const strengthLevel = password
    ? passwordScore <= 2
      ? 1
      : passwordScore === 3
        ? 2
        : passwordScore === 4
          ? 3
          : 4
    : 0;

  return (
    <main className="city-auth-page">
      <div className="city-auth-background" aria-hidden="true">
        <div className="city-auth-glow city-auth-glow-one" />
        <div className="city-auth-glow city-auth-glow-two" />
        <div className="city-auth-grid" />
      </div>

      <header className="city-auth-header">
        <Link href="/" className="city-auth-brand" aria-label={t.homeLabel}>
          <span className="city-auth-logo">V</span>
          <span>CITY</span>
        </Link>

        <button
          type="button"
          className="city-auth-theme"
          onClick={toggleTheme}
          aria-label={t.theme}
          title={t.theme}
        >
          {theme === "dark" ? "☀" : "☾"}
        </button>
      </header>

      <div className="city-auth-layout">
        <aside className="city-auth-showcase" aria-hidden="true">
          <div className="city-showcase-orbit city-showcase-orbit-one" />
          <div className="city-showcase-orbit city-showcase-orbit-two" />
          <div className="city-showcase-mark">V</div>
          <div className="city-showcase-wordmark">VICE CITY <span>SOCIAL</span></div>
          <div className="city-showcase-line" />
          <div className="city-showcase-cards">
            <div className="city-showcase-card city-showcase-card-main">
              <span className="city-showcase-avatar">V</span>
              <span className="city-showcase-card-lines"><i /><i /><i /></span>
              <span className="city-showcase-card-dot" />
            </div>
            <div className="city-showcase-card city-showcase-card-small">
              <span className="city-showcase-mini-icon">✦</span>
              <span className="city-showcase-mini-lines"><i /><i /></span>
            </div>
            <div className="city-showcase-card city-showcase-card-bottom">
              <span className="city-showcase-bars"><i /><i /><i /><i /><i /></span>
              <span className="city-showcase-bottom-label">YOUR SPACE. YOUR PEOPLE.</span>
            </div>
          </div>
        </aside>

        <section className="city-auth-card">
          <div className="city-auth-accent" />

          <div className="city-auth-card-content">
            <div className="city-auth-kicker">
              <span className="city-auth-dot" />
              {t.join}
            </div>

            <h1>{t.title}</h1>
            <p className="city-auth-subtitle">{t.subtitle}</p>

            <form action={register} className="city-register-form">
              <div className="city-form-field">
                <label htmlFor="displayName">{t.displayName}</label>
                <div className="city-input-wrap">
                  <span aria-hidden="true">◎</span>
                  <input
                    id="displayName"
                    name="displayName"
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    autoComplete="name"
                    placeholder={t.displayNamePlaceholder}
                  />
                </div>
              </div>

              <div className="city-form-field">
                <label htmlFor="username">{t.username}</label>
                <div className="city-input-wrap">
                  <span aria-hidden="true">@</span>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    minLength={3}
                    maxLength={30}
                    pattern="[A-Za-z0-9_]{3,30}"
                    autoComplete="username"
                    placeholder={t.usernamePlaceholder}
                  />
                </div>
                <small>{t.usernameHint}</small>
              </div>

              <div className="city-form-field">
                <label htmlFor="email">{t.email}</label>
                <div className="city-input-wrap">
                  <span aria-hidden="true">✉</span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={t.emailPlaceholder}
                  />
                </div>
              </div>

              <div className="city-form-field">
                <label htmlFor="password">{t.password}</label>
                <div className="city-input-wrap">
                  <span aria-hidden="true">◈</span>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={12}
                    pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{12,}"
                    autoComplete="new-password"
                    placeholder={t.passwordPlaceholder}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <button
                    type="button"
                    className="city-password-toggle"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? t.hide : t.show}
                    title={showPassword ? t.hide : t.show}
                  >
                    {showPassword ? "◉" : "◎"}
                  </button>
                </div>

                <div className="city-password-strength">
                  <div className="city-strength-bars">
                    {[1, 2, 3, 4].map((level) => (
                      <span
                        key={level}
                        className={
                          strengthLevel >= level
                            ? `active strength-${strengthLevel}`
                            : ""
                        }
                      />
                    ))}
                  </div>
                  <small>{t.strength[strengthLevel]}</small>
                </div>

                <div className="city-password-hint">{t.passwordHint}</div>
              </div>

              <button type="submit" className="city-auth-submit">
                {t.submit}
                <span aria-hidden="true">↗</span>
              </button>
            </form>

            <div className="city-auth-login">
              <span>{t.alreadyAccount}</span>
              <Link href="/login">{t.login} ↗</Link>
            </div>
          </div>
        </section>

        <footer className="city-auth-footer">
          <span>{t.slogan}</span>
          <span>{t.rights}</span>
          <Link href="/">{t.back}</Link>
        </footer>
      </div>

      <style jsx global>{`
        :root,
        :root[data-theme="dark"] {
          color-scheme: dark;
          --city-bg: #071426;
          --city-bg-secondary: #0b1c33;
          --city-surface: #0e2038;
          --city-text: #f4f7fc;
          --city-muted: #9aacc3;
          --city-border: rgba(163, 190, 225, 0.15);
          --city-blue: #3985f6;
          --city-blue-bright: #62a3ff;
          --city-gold: #d5b875;
          --city-glow: rgba(45, 115, 225, 0.18);
          --city-input: rgba(4, 17, 33, 0.55);
        }

        :root[data-theme="light"] {
          color-scheme: light;
          --city-bg: #f4f7fc;
          --city-bg-secondary: #ffffff;
          --city-surface: #ffffff;
          --city-text: #10233d;
          --city-muted: #667991;
          --city-border: rgba(24, 55, 92, 0.13);
          --city-blue: #2164c5;
          --city-blue-bright: #347fe8;
          --city-gold: #ad8b45;
          --city-glow: rgba(48, 113, 207, 0.11);
          --city-input: #f7f9fd;
        }

        .city-auth-page {
          position: relative;
          display: flex;
          min-height: 100svh;
          flex-direction: column;
          overflow: hidden;
          isolation: isolate;
          padding: 0 28px 30px;
          background: var(--city-bg);
          color: var(--city-text);
          transition: background .3s ease, color .3s ease;
        }

        .city-auth-background {
          position: absolute;
          z-index: -1;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .city-auth-glow {
          position: absolute;
          width: 430px;
          height: 430px;
          border-radius: 50%;
          background: var(--city-glow);
          filter: blur(100px);
        }

        .city-auth-glow-one {
          top: 5%;
          left: -150px;
        }

        .city-auth-glow-two {
          right: -140px;
          bottom: 0;
          opacity: .7;
        }

        .city-auth-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(120, 160, 210, .035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(120, 160, 210, .035) 1px, transparent 1px);
          background-size: 48px 48px;
          mask-image: linear-gradient(to bottom, black, transparent 90%);
        }

        .city-auth-header {
          display: flex;
          width: min(100%, 1250px);
          height: 82px;
          align-items: center;
          justify-content: space-between;
          margin: 0 auto;
          border-bottom: 1px solid var(--city-border);
        }

        .city-auth-brand {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          color: var(--city-text);
          font-size: 19px;
          font-weight: 950;
          letter-spacing: 5px;
          text-decoration: none;
        }

        .city-auth-logo {
          display: grid;
          width: 39px;
          height: 39px;
          place-items: center;
          border: 1px solid var(--city-gold);
          border-radius: 11px;
          background: linear-gradient(145deg, var(--city-blue), var(--city-bg-secondary));
          color: white;
          font-size: 24px;
          box-shadow: 0 0 25px var(--city-glow);
        }

        .city-auth-theme {
          display: grid;
          width: 40px;
          height: 40px;
          place-items: center;
          border: 1px solid var(--city-border);
          border-radius: 11px;
          background: var(--city-surface);
          color: var(--city-gold);
          font-size: 18px;
          cursor: pointer;
          transition: .2s ease;
        }

        .city-auth-theme:hover {
          border-color: var(--city-blue);
          transform: translateY(-2px);
        }

        .city-auth-layout {
          display: grid;
          width: min(100%, 1120px);
          flex: 1;
          grid-template-columns: minmax(0, 1fr) minmax(410px, 490px);
          align-items: center;
          justify-content: center;
          gap: clamp(42px, 7vw, 105px);
          margin: 0 auto;
          padding: 42px 0 25px;
        }

        .city-auth-showcase {
          position: relative;
          display: flex;
          min-height: 570px;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          overflow: hidden;
          isolation: isolate;
        }

        .city-showcase-orbit {
          position: absolute;
          z-index: -1;
          width: 430px;
          height: 430px;
          border: 1px solid var(--city-border);
          border-radius: 50%;
          pointer-events: none;
        }

        .city-showcase-orbit-one {
          top: 50%;
          left: 3%;
          transform: translateY(-50%);
        }

        .city-showcase-orbit-two {
          top: 50%;
          left: 3%;
          width: 330px;
          height: 330px;
          border-color: color-mix(in srgb, var(--city-blue) 30%, transparent);
          transform: translate(50px, -50%);
        }

        .city-showcase-mark {
          display: grid;
          width: 76px;
          height: 76px;
          place-items: center;
          border: 1px solid var(--city-gold);
          border-radius: 22px;
          background: linear-gradient(145deg, var(--city-blue), var(--city-bg-secondary));
          color: white;
          font-size: 49px;
          font-weight: 950;
          letter-spacing: -5px;
          box-shadow: 0 18px 55px var(--city-glow);
        }

        .city-showcase-wordmark {
          margin-top: 25px;
          color: var(--city-text);
          font-size: clamp(34px, 4vw, 54px);
          font-weight: 950;
          letter-spacing: -2.5px;
          line-height: 1;
        }

        .city-showcase-wordmark span {
          color: var(--city-blue-bright);
        }

        .city-showcase-line {
          width: 90px;
          height: 3px;
          margin-top: 22px;
          border-radius: 5px;
          background: linear-gradient(90deg, var(--city-blue), var(--city-gold));
        }

        .city-showcase-cards {
          position: relative;
          width: min(100%, 430px);
          height: 245px;
          margin-top: 38px;
        }

        .city-showcase-card {
          position: absolute;
          display: flex;
          align-items: center;
          border: 1px solid var(--city-border);
          border-radius: 15px;
          background: color-mix(in srgb, var(--city-surface) 88%, transparent);
          box-shadow: 0 18px 55px rgba(0, 0, 0, .13);
          backdrop-filter: blur(14px);
        }

        .city-showcase-card-main {
          top: 12px;
          left: 15px;
          width: 255px;
          height: 83px;
          gap: 13px;
          padding: 15px;
          transform: rotate(-5deg);
        }

        .city-showcase-avatar {
          display: grid;
          width: 42px;
          height: 42px;
          flex: 0 0 auto;
          place-items: center;
          border-radius: 13px;
          background: linear-gradient(145deg, var(--city-blue), #183b68);
          color: white;
          font-size: 23px;
          font-weight: 900;
        }

        .city-showcase-card-lines,
        .city-showcase-mini-lines {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: 7px;
        }

        .city-showcase-card-lines i,
        .city-showcase-mini-lines i {
          display: block;
          height: 6px;
          border-radius: 10px;
          background: var(--city-border);
        }

        .city-showcase-card-lines i:first-child { width: 75%; background: var(--city-muted); opacity: .7; }
        .city-showcase-card-lines i:nth-child(2) { width: 95%; }
        .city-showcase-card-lines i:nth-child(3) { width: 52%; }

        .city-showcase-card-dot {
          width: 8px;
          height: 8px;
          align-self: flex-start;
          border-radius: 50%;
          background: #35bd91;
          box-shadow: 0 0 12px #35bd91;
        }

        .city-showcase-card-small {
          top: 92px;
          right: 3px;
          width: 175px;
          height: 70px;
          gap: 12px;
          padding: 13px;
          transform: rotate(5deg);
        }

        .city-showcase-mini-icon {
          color: var(--city-gold);
          font-size: 24px;
        }

        .city-showcase-mini-lines i:first-child { width: 85%; }
        .city-showcase-mini-lines i:last-child { width: 55%; }

        .city-showcase-card-bottom {
          bottom: 12px;
          left: 50px;
          width: 260px;
          height: 72px;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          gap: 8px;
          padding: 13px 17px;
          transform: rotate(-2deg);
        }

        .city-showcase-bars {
          display: flex;
          height: 19px;
          align-items: flex-end;
          gap: 5px;
        }

        .city-showcase-bars i {
          width: 5px;
          border-radius: 4px;
          background: var(--city-blue-bright);
        }

        .city-showcase-bars i:nth-child(1) { height: 8px; }
        .city-showcase-bars i:nth-child(2) { height: 15px; }
        .city-showcase-bars i:nth-child(3) { height: 11px; }
        .city-showcase-bars i:nth-child(4) { height: 19px; }
        .city-showcase-bars i:nth-child(5) { height: 13px; }

        .city-showcase-bottom-label {
          color: var(--city-muted);
          font-size: 8px;
          font-weight: 850;
          letter-spacing: 1.5px;
        }

        .city-auth-card {
          width: min(100%, 490px);
          overflow: hidden;
          border: 1px solid var(--city-border);
          border-radius: 23px;
          background: var(--city-surface);
          box-shadow: 0 25px 90px rgba(0, 0, 0, .13);
          animation: city-auth-enter .55s ease both;
        }

        .city-auth-accent {
          height: 3px;
          background: linear-gradient(90deg, transparent, var(--city-blue), var(--city-gold), var(--city-blue), transparent);
        }

        .city-auth-card-content {
          padding: 34px 38px 30px;
        }

        .city-auth-kicker {
          display: flex;
          align-items: center;
          gap: 9px;
          color: var(--city-gold);
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .city-auth-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--city-blue-bright);
          box-shadow: 0 0 12px var(--city-blue);
        }

        .city-auth-card h1 {
          margin: 16px 0 7px;
          color: var(--city-text);
          font-size: 33px;
          font-weight: 850;
          letter-spacing: -1.3px;
        }

        .city-auth-subtitle {
          margin: 0 0 27px;
          color: var(--city-muted);
          font-size: 13px;
          line-height: 1.7;
        }

        .city-register-form {
          display: flex;
          flex-direction: column;
          gap: 17px;
        }

        .city-form-field label {
          display: block;
          margin-bottom: 8px;
          color: var(--city-text);
          font-size: 11px;
          font-weight: 750;
        }

        .city-input-wrap {
          display: flex;
          min-height: 49px;
          align-items: center;
          gap: 11px;
          padding: 0 14px;
          border: 1px solid var(--city-border);
          border-radius: 10px;
          background: var(--city-input);
          transition: border-color .2s ease, box-shadow .2s ease;
        }

        .city-input-wrap:focus-within {
          border-color: var(--city-blue);
          box-shadow: 0 0 0 3px var(--city-glow);
        }

        .city-input-wrap > span {
          flex-shrink: 0;
          color: var(--city-gold);
          font-size: 15px;
        }

        .city-input-wrap input {
          width: 100%;
          min-width: 0;
          padding: 13px 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: var(--city-text);
          font: inherit;
          font-size: 12px;
        }

        .city-input-wrap input::placeholder {
          color: var(--city-muted);
          opacity: .7;
        }

        .city-input-wrap input:-webkit-autofill,
        .city-input-wrap input:-webkit-autofill:hover,
        .city-input-wrap input:-webkit-autofill:focus {
          -webkit-text-fill-color: var(--city-text);
          box-shadow: 0 0 0 1000px var(--city-input) inset;
          transition: background-color 9999s ease-out;
        }

        .city-form-field > small {
          display: block;
          margin-top: 7px;
          color: var(--city-muted);
          font-size: 10px;
          line-height: 1.6;
        }

        .city-password-toggle {
          flex-shrink: 0;
          padding: 5px;
          border: 0;
          background: transparent;
          color: var(--city-muted);
          cursor: pointer;
          font-size: 17px;
        }

        .city-password-toggle:hover {
          color: var(--city-blue-bright);
        }

        .city-password-strength {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: 10px;
        }

        .city-strength-bars {
          display: flex;
          flex: 1;
          gap: 5px;
        }

        .city-strength-bars span {
          height: 4px;
          flex: 1;
          border-radius: 10px;
          background: var(--city-border);
          transition: background .2s ease;
        }

        .city-strength-bars span.active {
          background: var(--city-blue);
        }

        .city-strength-bars span.strength-1 {
          background: #d97757;
        }

        .city-strength-bars span.strength-2 {
          background: #d5a441;
        }

        .city-strength-bars span.strength-3,
        .city-strength-bars span.strength-4 {
          background: #239c79;
        }

        .city-password-strength small {
          color: var(--city-muted);
          font-size: 9px;
          white-space: nowrap;
        }

        .city-password-hint {
          margin-top: 10px;
          padding: 10px 12px;
          border: 1px solid var(--city-border);
          border-radius: 8px;
          background: var(--city-input);
          color: var(--city-muted);
          font-size: 10px;
          line-height: 1.7;
        }

        .city-auth-submit {
          display: flex;
          min-height: 51px;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 5px;
          border: 1px solid rgba(213, 184, 117, .3);
          border-radius: 10px;
          background: linear-gradient(110deg, var(--city-blue), var(--city-blue-bright));
          color: white;
          font-size: 12px;
          font-weight: 850;
          cursor: pointer;
          box-shadow: 0 8px 25px var(--city-glow);
          transition: transform .2s ease, filter .2s ease;
        }

        .city-auth-submit:hover {
          transform: translateY(-2px);
          filter: brightness(1.08);
        }

        .city-auth-submit span {
          color: var(--city-gold);
          font-size: 17px;
        }

        .city-auth-login {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin-top: 24px;
          padding-top: 21px;
          border-top: 1px solid var(--city-border);
          color: var(--city-muted);
          font-size: 11px;
        }

        .city-auth-login a {
          color: var(--city-blue-bright);
          font-weight: 800;
          text-decoration: none;
        }

        .city-auth-login a:hover {
          color: var(--city-gold);
        }

        .city-auth-footer {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 9px;
          margin-top: 24px;
          color: var(--city-muted);
          font-size: 9px;
          text-align: center;
        }

        .city-auth-footer > span:first-child {
          color: var(--city-gold);
          font-weight: 850;
          letter-spacing: 2px;
        }

        .city-auth-footer a {
          margin-top: 3px;
          color: var(--city-blue-bright);
          text-decoration: none;
        }

        .city-auth-footer a:hover {
          text-decoration: underline;
        }

        @keyframes city-auth-enter {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 900px) {
          .city-auth-layout {
            width: min(100%, 560px);
            grid-template-columns: minmax(0, 1fr);
            gap: 8px;
            padding-top: 28px;
          }

          .city-auth-showcase {
            display: none;
          }
        }

        @media (max-width: 540px) {
          .city-auth-page {
            padding: 0 15px 25px;
          }

          .city-auth-header {
            height: 70px;
          }

          .city-auth-card-content {
            padding: 27px 21px 24px;
          }

          .city-auth-card h1 {
            font-size: 29px;
          }

          .city-auth-layout {
            padding-top: 30px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .city-auth-card {
            animation: none;
          }
          .city-auth-submit,
          .city-auth-theme {
            transition: none;
          }
        }
      `}</style>
    </main>
  );
}
