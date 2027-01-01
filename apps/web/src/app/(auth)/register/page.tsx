"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Language = "fr" | "ru";

const translations = {
  fr: {
    subtitle: "YOUR WORLD. YOUR CITY.",
    heading: "Entrez dans votre univers.",
    intro: "Créez votre compte et retrouvez votre communauté sur VICE CITY.",
    create: "Créer votre compte",
    details: "Quelques informations pour commencer.",
    first: "Prénom",
    last: "Nom",
    username: "Nom d'utilisateur",
    email: "Adresse email",
    password: "Mot de passe",
    confirm: "Confirmer le mot de passe",
    firstPlaceholder: "Votre prénom",
    lastPlaceholder: "Votre nom",
    usernamePlaceholder: "Votre identifiant",
    emailPlaceholder: "nom@exemple.com",
    passwordPlaceholder: "8 caractères minimum",
    confirmPlaceholder: "Saisissez à nouveau le mot de passe",
    terms: "J'accepte les conditions d'utilisation et la politique de confidentialité.",
    button: "Créer mon compte",
    loading: "Création en cours...",
    haveAccount: "Vous avez déjà un compte ?",
    login: "Se connecter",
    secure: "Inscription sécurisée",
    privacy: "Vos données restent protégées.",
    footer: "VICE CITY © 2027 — ALL RIGHTS RESERVED",
    required: "Veuillez remplir tous les champs.",
    invalidUsername: "3 à 24 caractères : lettres, chiffres et underscores.",
    shortPassword: "Le mot de passe doit contenir au moins 8 caractères.",
    mismatch: "Les mots de passe ne correspondent pas.",
    accept: "Veuillez accepter les conditions pour continuer.",
    success: "Compte créé ! Consultez votre boîte email pour confirmer votre adresse.",
    genericError: "Une erreur est survenue. Veuillez réessayer.",
    light: "Clair",
    dark: "Sombre",
    termsShort: "Conditions d'utilisation",
    and: "et",
    privacyShort: "confidentialité",
    account: "MEMBRE DE VICE CITY",
    welcome: "BIENVENUE DANS LA CITY"
  },
  ru: {
    subtitle: "YOUR WORLD. YOUR CITY.",
    heading: "Войди в свой мир.",
    intro: "Создай аккаунт и присоединись к своему сообществу в VICE CITY.",
    create: "Создать аккаунт",
    details: "Заполни несколько полей, чтобы начать.",
    first: "Имя",
    last: "Фамилия",
    username: "Имя пользователя",
    email: "Электронная почта",
    password: "Пароль",
    confirm: "Подтвердите пароль",
    firstPlaceholder: "Твоё имя",
    lastPlaceholder: "Твоя фамилия",
    usernamePlaceholder: "Твой логин",
    emailPlaceholder: "name@example.com",
    passwordPlaceholder: "Минимум 8 символов",
    confirmPlaceholder: "Повтори пароль",
    terms: "Я принимаю условия использования и политику конфиденциальности.",
    button: "Создать аккаунт",
    loading: "Создание аккаунта...",
    haveAccount: "Уже есть аккаунт?",
    login: "Войти",
    secure: "Безопасная регистрация",
    privacy: "Твои данные надёжно защищены.",
    footer: "VICE CITY © 2027 — ALL RIGHTS RESERVED",
    required: "Заполни все поля.",
    invalidUsername: "От 3 до 24 символов: буквы, цифры и подчёркивание.",
    shortPassword: "Пароль должен содержать не менее 8 символов.",
    mismatch: "Пароли не совпадают.",
    accept: "Прими условия для продолжения.",
    success: "Аккаунт создан! Проверь почту и подтверди адрес.",
    genericError: "Произошла ошибка. Попробуй ещё раз.",
    light: "Светлая",
    dark: "Тёмная",
    termsShort: "Условия использования",
    and: "и",
    privacyShort: "конфиденциальность",
    account: "УЧАСТВУЙ В CITY",
    welcome: "ДОБРО ПОЖАЛОВАТЬ В CITY"
  }
};

export default function RegisterPage() {
  const router = useRouter();

  const [language, setLanguage] = useState<Language>("fr");
  const [dark, setDark] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const t = translations[language];

  const c = dark
    ? {
        bg: "#101014",
        panel: "#19191f",
        field: "#222229",
        text: "#f7f5f4",
        muted: "#a6a2a4",
        border: "#37343a",
        accent: "#d0ad6c",
        primary: "#8e2944",
        glow: "rgba(142,41,68,.20)",
        decorative: "#21131b"
      }
    : {
        bg: "#f3f1ef",
        panel: "#ffffff",
        field: "#f8f7f6",
        text: "#211d20",
        muted: "#777078",
        border: "#e7e1e3",
        accent: "#a77b38",
        primary: "#761f35",
        glow: "rgba(118,31,53,.12)",
        decorative: "#f2e7e9"
      };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();

    if (
      !cleanFirst ||
      !cleanLast ||
      !cleanUsername ||
      !cleanEmail ||
      !password ||
      !confirmPassword
    ) {
      setError(t.required);
      return;
    }

    if (!/^[a-zA-Z0-9_]{3,24}$/.test(cleanUsername)) {
      setError(t.invalidUsername);
      return;
    }

    if (password.length < 8) {
      setError(t.shortPassword);
      return;
    }

    if (password !== confirmPassword) {
      setError(t.mismatch);
      return;
    }

    if (!acceptedTerms) {
      setError(t.accept);
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const displayName = `${cleanFirst} ${cleanLast}`.trim();

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            username: cleanUsername,
            display_name: displayName,
            first_name: cleanFirst,
            last_name: cleanLast
          }
        }
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session) {
        router.replace("/feed");
        router.refresh();
        return;
      }

      setSuccess(t.success);
    } catch (err) {
      console.error("VICE CITY registration error:", err);
      setError(t.genericError);
    } finally {
      setLoading(false);
    }
  }

  const fieldStyle = {
    width: "100%",
    height: "52px",
    padding: "0 15px",
    borderRadius: "11px",
    border: `1px solid ${c.border}`,
    background: c.field,
    color: c.text,
    fontSize: "14px",
    fontWeight: 500,
    outline: "none",
    boxSizing: "border-box" as const,
    transition: "border-color .2s, box-shadow .2s"
  };

  const labelStyle = {
    display: "block",
    fontSize: "12px",
    fontWeight: 750,
    color: c.text,
    marginBottom: "8px",
    letterSpacing: ".15px"
  };

  const fieldIconStyle = {
    position: "absolute" as const,
    left: "15px",
    top: "50%",
    transform: "translateY(-50%)",
    color: c.muted,
    pointerEvents: "none" as const
  };

  return (
    <main
      className="register-page"
      style={{
        minHeight: "100vh",
        background: c.bg,
        color: c.text,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "45px 22px",
        position: "relative",
        overflow: "hidden",
        fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "480px",
          height: "480px",
          borderRadius: "50%",
          background: c.glow,
          filter: "blur(100px)",
          top: "-230px",
          left: "-180px",
          pointerEvents: "none"
        }}
      />

      <div
        style={{
          position: "absolute",
          width: "400px",
          height: "400px",
          borderRadius: "50%",
          background: c.glow,
          filter: "blur(110px)",
          bottom: "-240px",
          right: "-130px",
          pointerEvents: "none"
        }}
      />

      <div className="register-shell">
        <section className="register-visual" style={{ background: c.decorative }}>
          <div className="visual-top">
            <div className="brand-lockup">
              <div className="brand-symbol">V</div>
              <span>VICE CITY</span>
            </div>

            <span className="visual-tag">
              <Sparkles size={13} />
              {t.welcome}
            </span>
          </div>

          <div className="visual-center">
            <div className="visual-orbit orbit-one" />
            <div className="visual-orbit orbit-two" />
            <div className="visual-monogram">VC</div>

            <div className="visual-copy">
              <span>{t.subtitle}</span>
              <h1>{t.heading}</h1>
              <p>{t.intro}</p>
            </div>
          </div>

          <div className="visual-bottom">
            <div className="visual-line" />
            <span>{t.account}</span>
          </div>
        </section>

        <section
          className="register-form-panel"
          style={{ background: c.panel }}
        >
          <div className="form-top">
            <div className="mobile-brand">
              <div className="brand-symbol">V</div>
              <span>VICE CITY</span>
            </div>

            <div className="top-controls">
              <div className="language-control">
                <button
                  type="button"
                  onClick={() => setLanguage("fr")}
                  className={language === "fr" ? "active" : ""}
                >
                  FR
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("ru")}
                  className={language === "ru" ? "active" : ""}
                >
                  RU
                </button>
              </div>

              <button
                type="button"
                className="theme-control"
                onClick={() => setDark(!dark)}
                aria-label="Changer le thÃ¨me"
              >
                {dark ? "â˜€" : "â˜¾"}
              </button>
            </div>
          </div>

          <div className="form-heading">
            <div className="eyebrow">
              <span />
              {t.subtitle}
            </div>

            <h2>{t.create}</h2>
            <p>{t.details}</p>
          </div>

          <form onSubmit={handleSubmit} className="register-form">
            <div className="name-grid">
              <div>
                <label htmlFor="firstName" style={labelStyle}>
                  {t.first}
                </label>
                <input
                  id="firstName"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder={t.firstPlaceholder}
                  style={fieldStyle}
                  required
                />
              </div>

              <div>
                <label htmlFor="lastName" style={labelStyle}>
                  {t.last}
                </label>
                <input
                  id="lastName"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder={t.lastPlaceholder}
                  style={fieldStyle}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="username" style={labelStyle}>
                {t.username}
              </label>
              <div className="input-with-icon">
                <UserRound size={17} style={fieldIconStyle} />
                <input
                  id="username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={t.usernamePlaceholder}
                  maxLength={24}
                  style={{ ...fieldStyle, paddingLeft: "44px" }}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="email" style={labelStyle}>
                {t.email}
              </label>
              <div className="input-with-icon">
                <Mail size={17} style={fieldIconStyle} />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  style={{ ...fieldStyle, paddingLeft: "44px" }}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="password" style={labelStyle}>
                {t.password}
              </label>
              <div className="input-with-icon">
                <LockKeyhole size={17} style={fieldIconStyle} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  style={{
                    ...fieldStyle,
                    paddingLeft: "44px",
                    paddingRight: "48px"
                  }}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Afficher ou masquer le mot de passe"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="confirmPassword" style={labelStyle}>
                {t.confirm}
              </label>
              <div className="input-with-icon">
                <LockKeyhole size={17} style={fieldIconStyle} />
                <input
                  id="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t.confirmPlaceholder}
                  style={{
                    ...fieldStyle,
                    paddingLeft: "44px",
                    paddingRight: "48px"
                  }}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label="Afficher ou masquer la confirmation"
                >
                  {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <label className="terms-row">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
              />
              <span>{t.terms}</span>
            </label>

            {error && (
              <div className="feedback error-feedback" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="feedback success-feedback" role="status">
                {success}
              </div>
            )}

            <button
              type="submit"
              className="submit-button"
              disabled={loading}
              style={{ background: c.primary }}
            >
              <span>{loading ? t.loading : t.button}</span>
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="login-prompt">
            {t.haveAccount}{" "}
            <a href="/login">{t.login}</a>
          </div>

          <div className="security-note">
            <ShieldCheck size={16} />
            <span>{t.secure}</span>
            <span className="security-divider">Â·</span>
            <span>{t.privacy}</span>
          </div>
        </section>
      </div>

      <footer className="page-footer">{t.footer}</footer>

      <style jsx>{`
        .register-shell {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 1080px;
          min-height: 700px;
          display: grid;
          grid-template-columns: 0.88fr 1.12fr;
          border: 1px solid ${c.border};
          border-radius: 25px;
          overflow: hidden;
          box-shadow: 0 28px 90px rgba(0,0,0,.10);
        }

        .register-visual {
          position: relative;
          min-height: 700px;
          padding: 34px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
        }

        .register-visual::before {
          content: "";
          position: absolute;
          inset: 0;
          background:
            linear-gradient(145deg, transparent 20%, rgba(118,31,53,.10)),
            repeating-linear-gradient(
              135deg,
              transparent,
              transparent 45px,
              rgba(118,31,53,.035) 46px,
              rgba(118,31,53,.035) 47px
            );
          pointer-events: none;
        }

        .brand-lockup,
        .mobile-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 16px;
          font-weight: 950;
          letter-spacing: 3px;
          position: relative;
          z-index: 1;
        }

        .brand-symbol {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: ${c.primary};
          color: white;
          font-size: 21px;
          font-weight: 950;
          letter-spacing: 0;
          box-shadow: 0 8px 22px ${c.glow};
        }

        .visual-tag {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          width: fit-content;
          position: relative;
          z-index: 1;
          margin-top: 40px;
          padding: 9px 12px;
          border: 1px solid ${c.border};
          border-radius: 30px;
          color: ${c.accent};
          font-size: 9px;
          font-weight: 850;
          letter-spacing: 1.2px;
        }

        .visual-center {
          position: relative;
          min-height: 350px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .visual-orbit {
          position: absolute;
          border: 1px solid ${c.primary}30;
          border-radius: 50%;
          transform: rotate(-25deg);
        }

        .orbit-one {
          width: 310px;
          height: 160px;
        }

        .orbit-two {
          width: 240px;
          height: 240px;
          border-color: ${c.accent}55;
        }

        .visual-monogram {
          position: relative;
          font-size: 112px;
          line-height: 1;
          font-weight: 950;
          letter-spacing: -13px;
          color: ${c.primary};
          text-shadow: 0 15px 40px ${c.glow};
        }

        .visual-copy {
          position: relative;
          z-index: 1;
          text-align: center;
          max-width: 350px;
          margin-top: 32px;
        }

        .visual-copy > span {
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 2.5px;
          color: ${c.accent};
        }

        .visual-copy h1 {
          font-size: clamp(26px, 3vw, 36px);
          line-height: 1.15;
          letter-spacing: -1.5px;
          font-weight: 900;
          margin: 15px 0 12px;
        }

        .visual-copy p {
          color: ${c.muted};
          font-size: 13px;
          line-height: 1.8;
          margin: 0;
        }

        .visual-bottom {
          display: flex;
          align-items: center;
          gap: 12px;
          position: relative;
          z-index: 1;
          color: ${c.muted};
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .visual-line {
          width: 35px;
          height: 2px;
          background: ${c.accent};
        }

        .register-form-panel {
          padding: 35px 48px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .form-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 38px;
        }

        .mobile-brand {
          display: none;
          font-size: 13px;
        }

        .top-controls {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-left: auto;
        }

        .language-control {
          display: flex;
          gap: 3px;
          padding: 4px;
          border: 1px solid ${c.border};
          background: ${c.field};
          border-radius: 10px;
        }

        .language-control button {
          border: none;
          border-radius: 7px;
          padding: 6px 9px;
          background: transparent;
          color: ${c.muted};
          font-size: 10px;
          font-weight: 850;
          cursor: pointer;
        }

        .language-control button.active {
          background: ${c.primary};
          color: white;
        }

        .theme-control {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          border: 1px solid ${c.border};
          background: ${c.field};
          color: ${c.text};
          font-size: 17px;
          cursor: pointer;
        }

        .form-heading {
          margin-bottom: 25px;
        }

        .eyebrow {
          display: flex;
          align-items: center;
          gap: 8px;
          color: ${c.accent};
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.8px;
          margin-bottom: 12px;
        }

        .eyebrow span {
          width: 20px;
          height: 2px;
          background: ${c.accent};
        }

        .form-heading h2 {
          font-size: clamp(25px, 3vw, 31px);
          font-weight: 900;
          letter-spacing: -1.1px;
          line-height: 1.2;
          margin: 0;
          color: ${c.text};
        }

        .form-heading p {
          color: ${c.muted};
          font-size: 13px;
          margin: 9px 0 0;
        }

        .register-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .name-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
        }

        .form-field {
          min-width: 0;
        }

        .input-with-icon {
          position: relative;
        }

        .input-with-icon input:focus,
        .name-grid input:focus {
          border-color: ${c.primary} !important;
          box-shadow: 0 0 0 3px ${c.glow};
        }

        .input-with-icon input::placeholder,
        .name-grid input::placeholder {
          color: ${c.muted};
          opacity: .78;
        }

        .password-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          display: grid;
          place-items: center;
          border: none;
          background: transparent;
          color: ${c.muted};
          cursor: pointer;
          padding: 7px;
        }

        .password-toggle:hover {
          color: ${c.text};
        }

        .terms-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          color: ${c.muted};
          font-size: 11px;
          line-height: 1.65;
          cursor: pointer;
          margin-top: 2px;
        }

        .terms-row input {
          width: 16px;
          height: 16px;
          margin: 1px 0 0;
          accent-color: ${c.primary};
          flex-shrink: 0;
        }

        .submit-button {
          min-height: 53px;
          width: 100%;
          border: none;
          border-radius: 11px;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          font-size: 13px;
          font-weight: 850;
          cursor: pointer;
          transition: transform .2s, box-shadow .2s, opacity .2s;
          box-shadow: 0 8px 22px ${c.glow};
          margin-top: 3px;
        }

        .submit-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 28px ${c.glow};
        }

        .submit-button:disabled {
          opacity: .65;
          cursor: wait;
        }

        .feedback {
          border-radius: 10px;
          padding: 12px 14px;
          font-size: 12px;
          line-height: 1.6;
        }

        .error-feedback {
          background: rgba(220,38,38,.10);
          color: ${dark ? "#ffaaaa" : "#b42318"};
          border: 1px solid rgba(220,38,38,.15);
        }

        .success-feedback {
          background: rgba(22,163,74,.10);
          color: ${dark ? "#86efac" : "#15803d"};
          border: 1px solid rgba(22,163,74,.15);
        }

        .login-prompt {
          text-align: center;
          margin-top: 25px;
          font-size: 12px;
          color: ${c.muted};
        }

        .login-prompt a {
          color: ${c.accent};
          text-decoration: none;
          font-weight: 850;
          margin-left: 4px;
        }

        .login-prompt a:hover {
          text-decoration: underline;
        }

        .security-note {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 7px;
          color: ${c.muted};
          font-size: 10px;
          margin-top: 26px;
        }

        .security-note :global(svg) {
          color: #299d68;
        }

        .security-divider {
          color: ${c.accent};
        }

        .page-footer {
          position: absolute;
          bottom: 13px;
          z-index: 1;
          color: ${c.muted};
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.3px;
          text-align: center;
        }

        @media (max-width: 850px) {
          .register-shell {
            max-width: 560px;
            min-height: auto;
            display: block;
          }

          .register-visual {
            display: none;
          }

          .register-form-panel {
            padding: 32px 38px;
          }

          .mobile-brand {
            display: flex;
          }

          .form-top {
            margin-bottom: 32px;
          }
        }

        @media (max-width: 520px) {
          .register-page {
            padding: 15px 12px 40px !important;
            align-items: flex-start !important;
          }

          .register-shell {
            border-radius: 19px;
          }

          .register-form-panel {
            padding: 23px 19px 27px;
          }

          .form-top {
            margin-bottom: 29px;
          }

          .name-grid {
            grid-template-columns: 1fr;
          }

          .register-form {
            gap: 14px;
          }

          .form-heading h2 {
            font-size: 26px;
          }

          .page-footer {
            bottom: 9px;
            font-size: 8px;
          }

          .security-note {
            line-height: 1.7;
          }
        }
      `}</style>
    </main>
  );
}
