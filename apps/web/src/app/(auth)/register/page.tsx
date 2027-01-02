
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  Check,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";

const translations = {
  fr: {
    subtitle: "YOUR WORLD. YOUR CITY.",
    heading: "Votre univers commence ici.",
    intro:
      "Rejoignez une communauté qui vous ressemble. Créez votre identité et entrez dans VICE CITY.",
    create: "Créer votre compte",
    details: "Quelques informations pour vous accueillir.",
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
    invalidUsername:
      "3 à 24 caractères : lettres, chiffres et underscores.",
    shortPassword: "Le mot de passe doit contenir au moins 8 caractères.",
    mismatch: "Les mots de passe ne correspondent pas.",
    accept: "Veuillez accepter les conditions pour continuer.",
    success:
      "Compte créé ! Consultez votre boîte email pour confirmer votre adresse.",
    genericError: "Une erreur est survenue. Veuillez réessayer.",
    account: "MEMBRE DE VICE CITY",
    welcome: "BIENVENUE DANS LA CITY",
    light: "Thème clair",
    dark: "Thème sombre",
    showPassword: "Afficher ou masquer le mot de passe",
    showConfirmation: "Afficher ou masquer la confirmation du mot de passe",
    language: "Langue",
    home: "Accueil VICE CITY",
  },

  ru: {
    subtitle: "YOUR WORLD. YOUR CITY.",
    heading: "Твой мир начинается здесь.",
    intro:
      "Присоединяйся к сообществу, которое тебе близко. Создай свою личность и войди в VICE CITY.",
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
    invalidUsername:
      "От 3 до 24 символов: буквы, цифры и подчёркивание.",
    shortPassword: "Пароль должен содержать не менее 8 символов.",
    mismatch: "Пароли не совпадают.",
    accept: "Прими условия для продолжения.",
    success: "Аккаунт создан! Проверь почту и подтверди адрес.",
    genericError: "Произошла ошибка. Попробуй ещё раз.",
    account: "СТАНЬ ЧАСТЬЮ VICE CITY",
    welcome: "ДОБРО ПОЖАЛОВАТЬ В CITY",
    light: "Светлая тема",
    dark: "Тёмная тема",
    showPassword: "Показать или скрыть пароль",
    showConfirmation: "Показать или скрыть подтверждение пароля",
    language: "Язык",
    home: "На главную VICE CITY",
  },

  en: {
    subtitle: "YOUR WORLD. YOUR CITY.",
    heading: "Your world starts here.",
    intro:
      "Join a community that feels like yours. Create your identity and step into VICE CITY.",
    create: "Create your account",
    details: "Just a few details to get you started.",
    first: "First name",
    last: "Last name",
    username: "Username",
    email: "Email address",
    password: "Password",
    confirm: "Confirm password",
    firstPlaceholder: "Your first name",
    lastPlaceholder: "Your last name",
    usernamePlaceholder: "Choose a username",
    emailPlaceholder: "name@example.com",
    passwordPlaceholder: "At least 8 characters",
    confirmPlaceholder: "Enter your password again",
    terms: "I agree to the Terms of Service and Privacy Policy.",
    button: "Create my account",
    loading: "Creating account...",
    haveAccount: "Already have an account?",
    login: "Sign in",
    secure: "Secure registration",
    privacy: "Your data stays protected.",
    footer: "VICE CITY © 2027 — ALL RIGHTS RESERVED",
    required: "Please fill in all fields.",
    invalidUsername:
      "3 to 24 characters: letters, numbers, and underscores.",
    shortPassword: "Your password must contain at least 8 characters.",
    mismatch: "The passwords do not match.",
    accept: "Please accept the terms to continue.",
    success:
      "Account created! Check your inbox to confirm your email address.",
    genericError: "Something went wrong. Please try again.",
    account: "BECOME A VICE CITY MEMBER",
    welcome: "WELCOME TO THE CITY",
    light: "Light theme",
    dark: "Dark theme",
    showPassword: "Show or hide password",
    showConfirmation: "Show or hide password confirmation",
    language: "Language",
    home: "VICE CITY home",
  },

  es: {
    subtitle: "YOUR WORLD. YOUR CITY.",
    heading: "Tu mundo empieza aquí.",
    intro:
      "Únete a una comunidad que te representa. Crea tu identidad y entra en VICE CITY.",
    create: "Crear tu cuenta",
    details: "Solo necesitamos algunos datos para empezar.",
    first: "Nombre",
    last: "Apellido",
    username: "Nombre de usuario",
    email: "Correo electrónico",
    password: "Contraseña",
    confirm: "Confirmar contraseña",
    firstPlaceholder: "Tu nombre",
    lastPlaceholder: "Tu apellido",
    usernamePlaceholder: "Elige un nombre de usuario",
    emailPlaceholder: "nombre@ejemplo.com",
    passwordPlaceholder: "Mínimo 8 caracteres",
    confirmPlaceholder: "Introduce de nuevo tu contraseña",
    terms: "Acepto los términos de servicio y la política de privacidad.",
    button: "Crear mi cuenta",
    loading: "Creando cuenta...",
    haveAccount: "¿Ya tienes una cuenta?",
    login: "Iniciar sesión",
    secure: "Registro seguro",
    privacy: "Tus datos están protegidos.",
    footer: "VICE CITY © 2027 — ALL RIGHTS RESERVED",
    required: "Por favor, completa todos los campos.",
    invalidUsername:
      "De 3 a 24 caracteres: letras, números y guiones bajos.",
    shortPassword: "La contraseña debe tener al menos 8 caracteres.",
    mismatch: "Las contraseñas no coinciden.",
    accept: "Acepta los términos para continuar.",
    success:
      "¡Cuenta creada! Revisa tu correo para confirmar tu dirección.",
    genericError: "Ha ocurrido un error. Inténtalo de nuevo.",
    account: "CONVIÉRTETE EN MIEMBRO DE VICE CITY",
    welcome: "BIENVENIDO A LA CITY",
    light: "Tema claro",
    dark: "Tema oscuro",
    showPassword: "Mostrar u ocultar contraseña",
    showConfirmation: "Mostrar u ocultar la confirmación de contraseña",
    language: "Idioma",
    home: "Inicio de VICE CITY",
  },
} as const;

export default function RegisterPage() {
  const router = useRouter();
  const { locale, setLocale } = useLanguage();

  const language = locale as keyof typeof translations;
  const t = translations[language] ?? translations.fr;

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

  const c = dark
    ? {
        panel: "rgba(12, 39, 38, .94)",
        field: "rgba(226, 247, 240, .07)",
        text: "#effbf6",
        muted: "#a7c7bb",
        border: "rgba(190, 226, 210, .19)",
        accent: "#e6c982",
        primary: "#167d70",
        glow: "rgba(27, 154, 132, .25)",
        overlay: "rgba(4, 25, 25, .66)",
      }
    : {
        panel: "rgba(255, 255, 250, .91)",
        field: "rgba(245, 251, 247, .88)",
        text: "#173d38",
        muted: "#718d83",
        border: "rgba(47, 105, 88, .17)",
        accent: "#a77d36",
        primary: "#176f63",
        glow: "rgba(24, 126, 106, .17)",
        overlay: "rgba(237, 250, 244, .37)",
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
            last_name: cleanLast,
          },
        },
      });

      if (signUpError) {
        console.error("VICE CITY registration error:", signUpError);
        setError(t.genericError);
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

  return (
    <main className="register-page" data-theme={dark ? "dark" : "light"}>
      <div className="background-image" />
      <div className="background-wash" />
      <div className="background-grain" />

      <div className="register-layout">
        <section className="brand-side">
          <div className="brand-top">
            <Link href="/" className="brand-lockup" aria-label={t.home}>
              <span className="brand-mark">V</span>
              <span className="brand-name">
                VICE <b>CITY</b>
              </span>
            </Link>
            <span className="edition">THE COMMUNITY EXPERIENCE</span>
          </div>

          <div className="brand-content">
            <div className="welcome-pill">
              <Sparkles size={14} />
              {t.welcome}
            </div>

            <div className="brand-emblem">
              <div className="emblem-ring ring-one" />
              <div className="emblem-ring ring-two" />
              <div className="emblem-core">V</div>
              <span className="emblem-spark spark-one" />
              <span className="emblem-spark spark-two" />
            </div>

            <div className="brand-copy">
              <span className="brand-eyebrow">{t.subtitle}</span>
              <h1>{t.heading}</h1>
              <p>{t.intro}</p>
            </div>
          </div>

          <div className="brand-bottom">
            <span className="gold-line" />
            <span>{t.account}</span>
            <span className="brand-bottom-dot">✦</span>
          </div>
        </section>

        <section className="form-side">
          <div className="form-card">
            <div className="form-top">
              <Link href="/" className="mobile-brand" aria-label={t.home}>
                <span className="brand-mark">V</span>
                <span className="brand-name">
                  VICE <b>CITY</b>
                </span>
              </Link>

              <div className="controls">
                <div className="language-control" aria-label={t.language}>
                  {(["fr", "ru", "en", "es"] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setLocale(lang)}
                      className={language === lang ? "active" : ""}
                      aria-pressed={language === lang}
                    >
                      {lang.toUpperCase()}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="theme-control"
                  onClick={() => setDark((value) => !value)}
                  aria-label={dark ? t.light : t.dark}
                  title={dark ? t.light : t.dark}
                >
                  {dark ? <Sun size={17} /> : <Moon size={17} />}
                </button>
              </div>
            </div>

            <div className="form-heading">
              <div className="eyebrow">
                <span /> {t.subtitle}
              </div>
              <h2>{t.create}</h2>
              <p>{t.details}</p>
            </div>

            <form onSubmit={handleSubmit} className="register-form">
              <div className="name-grid">
                <div className="field">
                  <label htmlFor="firstName">{t.first}</label>
                  <input
                    id="firstName"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder={t.firstPlaceholder}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="lastName">{t.last}</label>
                  <input
                    id="lastName"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder={t.lastPlaceholder}
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="username">{t.username}</label>
                <div className="input-wrap">
                  <UserRound size={17} />
                  <input
                    id="username"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={t.usernamePlaceholder}
                    maxLength={24}
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="email">{t.email}</label>
                <div className="input-wrap">
                  <Mail size={17} />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="password">{t.password}</label>
                <div className="input-wrap">
                  <LockKeyhole size={17} />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={t.showPassword}
                    title={t.showPassword}
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              <div className="field">
                <label htmlFor="confirmPassword">{t.confirm}</label>
                <div className="input-wrap">
                  <LockKeyhole size={17} />
                  <input
                    id="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t.confirmPlaceholder}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirm((value) => !value)}
                    aria-label={t.showConfirmation}
                    title={t.showConfirmation}
                  >
                    {showConfirm ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              <label className="terms-row">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                />
                <span className="custom-check">
                  <Check size={12} />
                </span>
                <span>{t.terms}</span>
              </label>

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
                <span>{loading ? t.loading : t.button}</span>
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <div className="login-prompt">
              {t.haveAccount} <Link href="/login">{t.login}</Link>
            </div>

            <div className="security-note">
              <ShieldCheck size={16} />
              <span>{t.secure}</span>
              <span className="separator">✦</span>
              <span>{t.privacy}</span>
            </div>
          </div>
        </section>
      </div>

      <footer className="page-footer">{t.footer}</footer>

      <style jsx>{`
        .register-page {
          --text: ${c.text};
          --muted: ${c.muted};
          --border: ${c.border};
          --accent: ${c.accent};
          --primary: ${c.primary};
          --field: ${c.field};
          min-height: 100svh;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 28px 66px;
          color: var(--text);
          font-family: Inter, ui-sans-serif, system-ui, -apple-system,
            BlinkMacSystemFont, "Segoe UI", sans-serif;
          background: #d7eee7;
        }

        .background-image,
        .background-wash,
        .background-grain {
          position: fixed;
          inset: 0;
          pointer-events: none;
        }

        .background-image {
          z-index: -3;
          background-image: url("/vice-city-register-marble.webp");
          background-size: cover;
          background-position: center 43%;
          transform: scale(1.025);
        }

        .background-wash {
          z-index: -2;
          background: ${c.overlay};
          backdrop-filter: saturate(.9);
        }

        .background-grain {
          z-index: -1;
          opacity: .13;
          background-image: radial-gradient(
            rgba(20, 65, 55, .4) .55px,
            transparent .55px
          );
          background-size: 5px 5px;
        }

        .register-layout {
          width: min(1120px, 100%);
          min-height: 730px;
          display: grid;
          grid-template-columns: .92fr 1.08fr;
          border: 1px solid rgba(255,255,255,.62);
          border-radius: 30px;
          overflow: hidden;
          background: rgba(255,255,255,.16);
          box-shadow: 0 35px 100px rgba(20, 74, 62, .2),
            0 4px 18px rgba(255,255,255,.35) inset;
          backdrop-filter: blur(18px);
        }

        .brand-side {
          min-width: 0;
          padding: 34px 38px 30px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
          color: #f5fffa;
          background: linear-gradient(
            155deg,
            rgba(10,76,67,.91),
            rgba(17,105,91,.83) 53%,
            rgba(12,66,61,.94)
          );
        }

        .brand-side::before {
          content: "";
          position: absolute;
          width: 430px;
          height: 430px;
          border: 1px solid rgba(235,211,154,.25);
          border-radius: 50%;
          left: -180px;
          top: 20%;
          box-shadow: 0 0 0 35px rgba(235,211,154,.035),
            0 0 0 75px rgba(235,211,154,.025);
        }

        .brand-side::after {
          content: "";
          position: absolute;
          width: 340px;
          height: 340px;
          border-radius: 50%;
          right: -230px;
          bottom: -90px;
          background: rgba(185,224,208,.12);
          filter: blur(3px);
        }

        .brand-top,
        .brand-bottom,
        .brand-content {
          position: relative;
          z-index: 1;
        }

        .brand-lockup,
        .mobile-brand {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          color: inherit;
          text-decoration: none;
        }

        .brand-mark {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 13px 13px 13px 4px;
          color: #174e43;
          background: linear-gradient(145deg, #fff8df, #d9bd7d);
          font-size: 23px;
          font-weight: 950;
          box-shadow: 0 8px 24px rgba(5,35,30,.2),
            inset 0 1px 1px rgba(255,255,255,.8);
        }

        .brand-name {
          font-size: 16px;
          letter-spacing: 3px;
          font-weight: 850;
        }

        .brand-name b {
          color: #e8d39e;
        }

        .edition {
          display: block;
          margin: 20px 0 0 3px;
          color: rgba(239,250,242,.68);
          font-size: 9px;
          letter-spacing: 2px;
          font-weight: 750;
        }

        .brand-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 34px 0;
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
          letter-spacing: 1.6px;
          font-weight: 850;
          backdrop-filter: blur(8px);
        }

        .brand-emblem {
          width: 230px;
          height: 230px;
          margin: 32px 0 28px;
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

        .ring-one {
          width: 215px;
          height: 145px;
        }

        .ring-two {
          width: 170px;
          height: 220px;
          transform: rotate(38deg);
          border-color: rgba(218,244,229,.32);
        }

        .emblem-core {
          width: 112px;
          height: 112px;
          display: grid;
          place-items: center;
          border-radius: 32px 32px 32px 9px;
          transform: rotate(-8deg);
          background: linear-gradient(145deg, #f8edcf, #c8a966);
          color: #155548;
          font-size: 73px;
          line-height: 1;
          font-weight: 950;
          box-shadow: 0 20px 55px rgba(0,0,0,.2),
            inset 0 2px 3px rgba(255,255,255,.85);
        }

        .emblem-spark {
          position: absolute;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #f5dfaa;
          box-shadow: 0 0 16px #f5dfaa;
        }

        .spark-one {
          top: 28px;
          right: 27px;
        }

        .spark-two {
          bottom: 35px;
          left: 22px;
          width: 5px;
          height: 5px;
        }

        .brand-eyebrow {
          color: #e9d39d;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 3px;
        }

        .brand-copy h1 {
          max-width: 390px;
          margin: 15px 0 13px;
          font-size: clamp(29px, 3.2vw, 42px);
          line-height: 1.1;
          letter-spacing: -1.6px;
          font-weight: 850;
        }

        .brand-copy p {
          max-width: 350px;
          margin: 0 auto;
          color: rgba(239,250,244,.76);
          font-size: 13px;
          line-height: 1.9;
        }

        .brand-bottom {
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

        .brand-bottom-dot {
          color: #e7d19a;
          margin-left: auto;
        }

        .form-side {
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 30px;
          background: ${c.panel};
          backdrop-filter: blur(24px);
        }

        .form-card {
          width: 100%;
          max-width: 470px;
        }

        .form-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 31px;
        }

        .mobile-brand {
          display: none;
          color: var(--text);
        }

        .mobile-brand .brand-mark {
          width: 34px;
          height: 34px;
          font-size: 19px;
        }

        .controls {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .language-control {
          display: flex;
          gap: 3px;
          padding: 4px;
          border: 1px solid var(--border);
          border-radius: 11px;
          background: var(--field);
        }

        .language-control button {
          border: 0;
          border-radius: 7px;
          padding: 7px 9px;
          background: transparent;
          color: var(--muted);
          font-size: 10px;
          font-weight: 850;
          cursor: pointer;
          transition: .2s;
        }

        .language-control button.active {
          color: #fff;
          background: var(--primary);
          box-shadow: 0 3px 9px ${c.glow};
        }

        .theme-control {
          width: 36px;
          height: 36px;
          display: grid;
          place-items: center;
          border: 1px solid var(--border);
          border-radius: 11px;
          background: var(--field);
          color: var(--accent);
          cursor: pointer;
        }

        .eyebrow {
          display: flex;
          align-items: center;
          gap: 9px;
          color: var(--accent);
          font-size: 9px;
          letter-spacing: 2px;
          font-weight: 900;
          margin-bottom: 11px;
        }

        .eyebrow span {
          width: 20px;
          height: 2px;
          background: var(--accent);
        }

        .form-heading h2 {
          margin: 0;
          color: var(--text);
          font-size: clamp(27px, 3vw, 34px);
          line-height: 1.15;
          font-weight: 900;
          letter-spacing: -1.3px;
        }

        .form-heading p {
          margin: 9px 0 0;
          color: var(--muted);
          font-size: 12px;
        }

        .register-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-top: 24px;
        }

        .name-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .field {
          min-width: 0;
        }

        .field label {
          display: block;
          margin: 0 0 7px 2px;
          color: var(--text);
          font-size: 11px;
          font-weight: 800;
        }

        .field input {
          width: 100%;
          height: 47px;
          min-width: 0;
          box-sizing: border-box;
          border: 1px solid var(--border);
          border-radius: 11px;
          outline: none;
          padding: 0 13px;
          color: var(--text);
          background: var(--field);
          font: inherit;
          font-size: 12px;
          transition: border-color .2s, box-shadow .2s, background .2s;
        }

        .field input::placeholder {
          color: var(--muted);
          opacity: .8;
        }

        .field input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px ${c.glow};
          background: ${dark ? "rgba(255,255,255,.1)" : "rgba(255,255,255,.98)"};
        }

        .input-wrap {
          position: relative;
        }

        .input-wrap > svg {
          position: absolute;
          z-index: 1;
          left: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--muted);
          pointer-events: none;
        }

        .input-wrap input {
          padding-left: 41px;
          padding-right: 43px;
        }

        .password-toggle {
          position: absolute;
          right: 8px;
          top: 50%;
          transform: translateY(-50%);
          display: grid;
          place-items: center;
          width: 32px;
          height: 32px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: var(--muted);
          cursor: pointer;
        }

        .password-toggle:hover {
          color: var(--primary);
          background: ${c.glow};
        }

        .terms-row {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          position: relative;
          color: var(--muted);
          font-size: 10px;
          line-height: 1.6;
          cursor: pointer;
          margin: 2px 0;
        }

        .terms-row input {
          position: absolute;
          width: 17px;
          height: 17px;
          opacity: 0;
          cursor: pointer;
        }

        .custom-check {
          width: 17px;
          height: 17px;
          flex: 0 0 17px;
          display: grid;
          place-items: center;
          border: 1px solid var(--border);
          border-radius: 5px;
          color: transparent;
          background: var(--field);
          transition: .2s;
        }

        .terms-row input:checked + .custom-check {
          color: white;
          border-color: var(--primary);
          background: var(--primary);
        }

        .terms-row input:focus-visible + .custom-check {
          outline: 3px solid ${c.glow};
        }

        .submit-button {
          min-height: 51px;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 2px;
          border: 1px solid rgba(255,255,255,.24);
          border-radius: 12px;
          color: white;
          background: linear-gradient(
            110deg,
            #145d53,
            #218a76 58%,
            #b18b4d
          );
          box-shadow: 0 9px 22px ${c.glow},
            inset 0 1px rgba(255,255,255,.25);
          font-size: 12px;
          font-weight: 850;
          cursor: pointer;
          transition: transform .2s, box-shadow .2s, opacity .2s;
        }

        .submit-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 14px 28px ${c.glow},
            inset 0 1px rgba(255,255,255,.3);
        }

        .submit-button:disabled {
          opacity: .6;
          cursor: wait;
        }

        .feedback {
          padding: 11px 13px;
          border-radius: 10px;
          font-size: 11px;
          line-height: 1.6;
        }

        .error {
          color: ${dark ? "#ffc1b8" : "#a7352c"};
          background: rgba(190,55,43,.09);
          border: 1px solid rgba(190,55,43,.17);
        }

        .success {
          color: ${dark ? "#a6f0ca" : "#176c4c"};
          background: rgba(28,145,91,.09);
          border: 1px solid rgba(28,145,91,.18);
        }

        .login-prompt {
          margin-top: 22px;
          text-align: center;
          color: var(--muted);
          font-size: 11px;
        }

        .login-prompt a {
          color: var(--primary);
          font-weight: 900;
          text-decoration: none;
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
          margin-top: 23px;
          color: var(--muted);
          font-size: 9px;
        }

        .security-note :global(svg) {
          color: var(--primary);
        }

        .separator {
          color: var(--accent);
        }

        .page-footer {
          position: absolute;
          bottom: 17px;
          left: 0;
          right: 0;
          text-align: center;
          color: #174d43;
          font-size: 9px;
          font-weight: 850;
          letter-spacing: 1.6px;
          text-shadow: 0 1px 8px rgba(255,255,255,.8);
        }

        @media (max-width: 900px) {
          .register-layout {
            max-width: 590px;
            min-height: 0;
            display: block;
          }

          .brand-side {
            display: none;
          }

          .form-side {
            padding: 36px 42px;
          }

          .mobile-brand {
            display: inline-flex;
          }

          .form-top {
            margin-bottom: 30px;
          }
        }

        @media (max-width: 540px) {
          .register-page {
            padding: 14px 12px 48px;
            align-items: flex-start;
          }

          .register-layout {
            border-radius: 21px;
          }

          .form-side {
            padding: 25px 19px 28px;
          }

          .form-top {
            margin-bottom: 27px;
          }

          .name-grid {
            grid-template-columns: 1fr;
            gap: 13px;
          }

          .register-form {
            gap: 13px;
            margin-top: 22px;
          }

          .form-heading h2 {
            font-size: 28px;
          }

          .field input {
            height: 48px;
          }

          .security-note {
            line-height: 1.7;
          }

          .page-footer {
            bottom: 13px;
            font-size: 8px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
