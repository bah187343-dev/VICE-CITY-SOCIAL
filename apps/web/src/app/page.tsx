"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  LANGUAGE_OPTIONS,
  type Locale,
} from "@vice-city/shared/i18n";

type Feature = {
  icon: string;
  title: string;
  description: string;
};

type LandingContent = {
  nav: [string, string, string];
  login: string;
  register: string;
  badge: string;
  titleFirst: string;
  titleSecond: string;
  subtitle: string;
  primary: string;
  secondary: string;
  featuresTitle: string;
  featuresSubtitle: string;
  features: Feature[];
  communityTitle: string;
  communitySubtitle: string;
  communityButton: string;
  footer: string;
  copyright: string;
  language: string;
  theme: string;
  preview: string;
  previewTitle: string;
  previewSubtitle: string;
  stories: string;
  feed: string;
  online: string;
};

const content: Record<Locale, LandingContent> = {
  ru: {
    nav: ["Возможности", "Сообщество", "О нас"],
    login: "Войти",
    register: "Регистрация",
    badge: "ТВОЁ НОВОЕ ПРОСТРАНСТВО",
    titleFirst: "ТВОЙ ГОРОД.",
    titleSecond: "ТВОИ ПРАВИЛА.",
    subtitle: "Общайся. Делись. Открывай новое.",
    primary: "Присоединиться",
    secondary: "Открыть возможности",
    featuresTitle: "ВСЁ В ОДНОМ МЕСТЕ",
    featuresSubtitle: "Твой мир. Твои люди. Твои моменты.",
    features: [
      { icon: "◎", title: "Профили", description: "Покажи свой стиль." },
      { icon: "✳", title: "Истории", description: "Делись моментами." },
      { icon: "◇", title: "Сообщения", description: "Будь на связи." },
      { icon: "▦", title: "Сообщества", description: "Находи своих." },
      { icon: "◈", title: "Медиа", description: "Фото и видео." },
      { icon: "✦", title: "Твой мир", description: "Создай своё пространство." },
    ],
    communityTitle: "ТВОЯ ИСТОРИЯ. ТВОЙ CITY.",
    communitySubtitle: "Всё начинается с тебя.",
    communityButton: "Создать аккаунт",
    footer: "ТВОЙ ГОРОД. ТВОИ ПРАВИЛА.",
    copyright: "Все права защищены.",
    language: "Язык",
    theme: "Сменить тему",
    preview: "CITY / ПРЕДПРОСМОТР",
    previewTitle: "ТВОЯ ЛЕНТА",
    previewSubtitle: "Твои моменты. Твои люди.",
    stories: "ИСТОРИИ",
    feed: "ЛЕНТА",
    online: "ТВОЁ ПРОСТРАНСТВО",
  },

  fr: {
    nav: ["Fonctionnalités", "Communauté", "À propos"],
    login: "Connexion",
    register: "Inscription",
    badge: "TON NOUVEL ESPACE",
    titleFirst: "TA VILLE.",
    titleSecond: "TES RÈGLES.",
    subtitle: "Échange. Partage. Découvre.",
    primary: "Rejoindre CITY",
    secondary: "Découvrir les fonctions",
    featuresTitle: "TOUT AU MÊME ENDROIT",
    featuresSubtitle: "Ton univers. Tes proches. Tes moments.",
    features: [
      { icon: "◎", title: "Profils", description: "Affirme ton style." },
      { icon: "✳", title: "Stories", description: "Partage tes moments." },
      { icon: "◇", title: "Messages", description: "Reste connecté." },
      { icon: "▦", title: "Communautés", description: "Trouve ton groupe." },
      { icon: "◈", title: "Médias", description: "Photos et vidéos." },
      { icon: "✦", title: "Ton univers", description: "Crée ton espace." },
    ],
    communityTitle: "TON HISTOIRE. TON CITY.",
    communitySubtitle: "Tout commence avec toi.",
    communityButton: "Créer mon compte",
    footer: "TA VILLE. TES RÈGLES.",
    copyright: "Tous droits réservés.",
    language: "Langue",
    theme: "Changer de thème",
    preview: "CITY / APERÇU",
    previewTitle: "TON FIL",
    previewSubtitle: "Tes moments. Tes proches.",
    stories: "STORIES",
    feed: "ACTUALITÉ",
    online: "TON ESPACE",
  },

  en: {
    nav: ["Features", "Community", "About"],
    login: "Log in",
    register: "Sign up",
    badge: "YOUR NEW SPACE",
    titleFirst: "YOUR CITY.",
    titleSecond: "YOUR RULES.",
    subtitle: "Connect. Share. Discover.",
    primary: "Join CITY",
    secondary: "Explore features",
    featuresTitle: "EVERYTHING IN ONE PLACE",
    featuresSubtitle: "Your world. Your people. Your moments.",
    features: [
      { icon: "◎", title: "Profiles", description: "Express your style." },
      { icon: "✳", title: "Stories", description: "Share your moments." },
      { icon: "◇", title: "Messages", description: "Stay connected." },
      { icon: "▦", title: "Communities", description: "Find your people." },
      { icon: "◈", title: "Media", description: "Photos and videos." },
      { icon: "✦", title: "Your world", description: "Create your space." },
    ],
    communityTitle: "YOUR STORY. YOUR CITY.",
    communitySubtitle: "It all starts with you.",
    communityButton: "Create account",
    footer: "YOUR CITY. YOUR RULES.",
    copyright: "All rights reserved.",
    language: "Language",
    theme: "Change theme",
    preview: "CITY / PREVIEW",
    previewTitle: "YOUR FEED",
    previewSubtitle: "Your moments. Your people.",
    stories: "STORIES",
    feed: "FEED",
    online: "YOUR SPACE",
  },

  es: {
    nav: ["Funciones", "Comunidad", "Nosotros"],
    login: "Entrar",
    register: "Registrarse",
    badge: "TU NUEVO ESPACIO",
    titleFirst: "TU CIUDAD.",
    titleSecond: "TUS REGLAS.",
    subtitle: "Conecta. Comparte. Descubre.",
    primary: "Unirse a CITY",
    secondary: "Descubrir funciones",
    featuresTitle: "TODO EN UN SOLO LUGAR",
    featuresSubtitle: "Tu mundo. Tu gente. Tus momentos.",
    features: [
      { icon: "◎", title: "Perfiles", description: "Expresa tu estilo." },
      { icon: "✳", title: "Historias", description: "Comparte momentos." },
      { icon: "◇", title: "Mensajes", description: "Mantente conectado." },
      { icon: "▦", title: "Comunidades", description: "Encuentra tu grupo." },
      { icon: "◈", title: "Contenido", description: "Fotos y vídeos." },
      { icon: "✦", title: "Tu mundo", description: "Crea tu espacio." },
    ],
    communityTitle: "TU HISTORIA. TU CITY.",
    communitySubtitle: "Todo comienza contigo.",
    communityButton: "Crear cuenta",
    footer: "TU CIUDAD. TUS REGLAS.",
    copyright: "Todos los derechos reservados.",
    language: "Idioma",
    theme: "Cambiar tema",
    preview: "CITY / VISTA PREVIA",
    previewTitle: "TU FEED",
    previewSubtitle: "Tus momentos. Tu gente.",
    stories: "HISTORIAS",
    feed: "ACTUALIDAD",
    online: "TU ESPACIO",
  },
};

export default function Home() {
  const { locale, setLocale } = useLanguage();

  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const c = content[locale];

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("city-theme");
    const initialTheme = savedTheme === "light" ? "light" : "dark";

    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";

    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("city-theme", nextTheme);
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <main className="vc-page">
      {/* BACKGROUND */}

      <div className="vc-background" aria-hidden="true">
        <div className="vc-orb vc-orb-one" />
        <div className="vc-orb vc-orb-two" />
        <div className="vc-orb vc-orb-three" />
        <div className="vc-grid" />
      </div>

      {/* HEADER */}

      <header className="vc-header">
        <Link href="/" className="vc-brand" aria-label="CITY home">
          <span className="vc-brand-symbol">C</span>
          <span className="vc-brand-name">CITY</span>
        </Link>

        <nav
          id="vc-primary-navigation"
          className={`vc-nav ${menuOpen ? "vc-nav-open" : ""}`}
          aria-label="Main navigation"
        >
          <a href="#features" onClick={closeMenu}>
            {c.nav[0]}
          </a>
          <a href="#community" onClick={closeMenu}>
            {c.nav[1]}
          </a>
          <a href="#about" onClick={closeMenu}>
            {c.nav[2]}
          </a>
        </nav>

        <div className="vc-header-actions">
          <button
            type="button"
            className="vc-theme-toggle"
            onClick={toggleTheme}
            aria-label={c.theme}
            title={c.theme}
            aria-pressed={theme === "light"}
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>

          <label className="vc-language">
            <span aria-hidden="true">◎</span>
            <select
              aria-label={c.language}
              value={locale}
              onChange={(event) =>
                setLocale(event.target.value as Locale)
              }
            >
              {LANGUAGE_OPTIONS.map((language) => (
                <option key={language.code} value={language.code}>
                  {language.nativeName}
                </option>
              ))}
            </select>
          </label>

          <Link href="/login" className="vc-login">
            {c.login}
          </Link>

          <Link
            href="/register"
            className="vc-button vc-button-small"
          >
            {c.register}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <button
          type="button"
          className="vc-menu-toggle"
          onClick={() => setMenuOpen((current) => !current)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          aria-controls="vc-primary-navigation"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </header>

      {/* HERO */}

      <section className="vc-hero">
        <div className="vc-hero-copy">
          <div className="vc-eyebrow">
            <span className="vc-live-dot" />
            {c.badge}
          </div>

          <h1>
            {c.titleFirst}
            <span>{c.titleSecond}</span>
          </h1>

          <p className="vc-hero-description">
            {c.subtitle}
          </p>

          <div className="vc-hero-actions">
            <Link href="/register" className="vc-button">
              {c.primary}
              <span aria-hidden="true">↗</span>
            </Link>

            <a href="#features" className="vc-text-link">
              {c.secondary}
              <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div className="vc-hero-footnote">
            <div className="vc-avatar-stack" aria-hidden="true">
              <span>C</span>
              <span>U</span>
              <span>✦</span>
            </div>
            <p>{c.online}</p>
          </div>
        </div>

        {/* CITY PREVIEW */}

        <div className="vc-hero-visual">
          <div className="vc-visual-glow" />
          <div className="vc-visual-ring vc-ring-one" />
          <div className="vc-visual-ring vc-ring-two" />

          <div className="vc-main-card">
            <div className="vc-card-top">
              <div className="vc-card-brand">
                <span className="vc-mini-logo">C</span>
                <span>CITY</span>
              </div>

              <span className="vc-card-menu">•••</span>
            </div>

            <div className="vc-card-art">
              <div className="vc-art-sun" />
              <div className="vc-art-mountain vc-mountain-one" />
              <div className="vc-art-mountain vc-mountain-two" />
              <div className="vc-art-building vc-building-one" />
              <div className="vc-art-building vc-building-two" />
              <div className="vc-art-building vc-building-three" />
              <div className="vc-art-road" />

              <div className="vc-art-caption">
                YOUR
                <br />
                <strong>WORLD.</strong>
              </div>
            </div>

            <div className="vc-card-bottom">
              <div>
                <span className="vc-card-label">{c.preview}</span>
                <strong>{c.previewTitle}</strong>
                <small>{c.previewSubtitle}</small>
              </div>

              <span className="vc-card-arrow">↗</span>
            </div>
          </div>

          <div className="vc-floating-card vc-float-top">
            <span className="vc-float-icon">✳</span>
            <div>
              <strong>{c.stories}</strong>
              <small>24 / 7</small>
            </div>
          </div>

          <div className="vc-floating-card vc-float-bottom">
            <span className="vc-float-icon vc-float-pink">◈</span>
            <div>
              <strong>{c.feed}</strong>
              <small>CITY</small>
            </div>
          </div>

          <div className="vc-side-note">CITY / 001</div>
        </div>
      </section>

      {/* MARQUEE */}

      <div className="vc-marquee" aria-hidden="true">
        <div className="vc-marquee-track">
          {Array.from({ length: 4 }).map((_, index) => (
            <span key={index}>
              CITY <b>✦</b> {c.subtitle} <b>✦</b>
            </span>
          ))}
        </div>
      </div>

      {/* FEATURES */}

      <section id="features" className="vc-section">
        <div className="vc-section-heading">
          <div>
            <span className="vc-section-kicker">
              01 / CITY EXPERIENCE
            </span>
            <h2>{c.featuresTitle}</h2>
          </div>

          <p>{c.featuresSubtitle}</p>
        </div>

        <div className="vc-feature-grid">
          {c.features.map((feature, index) => (
            <article
              className="vc-feature-card"
              key={feature.title}
            >
              <div className="vc-feature-top">
                <span className="vc-feature-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="vc-feature-symbol">
                  {feature.icon}
                </span>
              </div>

              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <div className="vc-feature-line" />
            </article>
          ))}
        </div>
      </section>

      {/* COMMUNITY */}

      <section id="community" className="vc-community">
        <div className="vc-community-inner">
          <div className="vc-community-decoration">C.</div>

          <span className="vc-section-kicker">
            CITY / YOUR WORLD
          </span>

          <h2>{c.communityTitle}</h2>
          <p>{c.communitySubtitle}</p>

          <Link
            href="/register"
            className="vc-button vc-button-light"
          >
            {c.communityButton}
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      {/* ABOUT */}

      <section id="about" className="vc-about">
        <div className="vc-about-mark">C</div>

        <div>
          <span className="vc-section-kicker">
            CITY / EST. 2026
          </span>

          <h2>{c.footer}</h2>
          <p>{c.subtitle}</p>
        </div>

        <Link
          href="/register"
          className="vc-about-link"
          aria-label={c.register}
        >
          ↗
        </Link>
      </section>

      {/* FOOTER */}

      <footer className="vc-footer">
        <Link href="/" className="vc-footer-brand">
          CITY
        </Link>

        <span>
          © 2026 CITY. {c.copyright}
        </span>

        <div>
          <Link href="/login">{c.login}</Link>
          <Link href="/register">{c.register}</Link>
        </div>
      </footer>
    </main>
  );
}