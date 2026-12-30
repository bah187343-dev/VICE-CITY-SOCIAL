
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  LANGUAGE_OPTIONS,
  type Locale,
} from "@vice-city/shared/i18n";

const translations: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    description: string;
    register: string;
    login: string;
    theme: string;
    language: string;
    footer: string;
  }
> = {
  ru: {
    eyebrow: "ТВОЁ ЦИФРОВОЕ ПРОСТРАНСТВО",
    title: "ТВОЙ МИР. ТВОИ ПРАВИЛА.",
    description:
      "Общайся, делись моментами и открывай новые возможности вместе с CITY.",
    register: "Создать аккаунт",
    login: "Войти",
    theme: "Сменить тему",
    language: "Язык",
    footer: "ТВОЙ ГОРОД. ТВОИ ПРАВИЛА.",
  },
  fr: {
    eyebrow: "TON ESPACE NUMÉRIQUE",
    title: "TON MONDE. TES RÈGLES.",
    description:
      "Échange, partage tes moments et découvre de nouvelles possibilités avec CITY.",
    register: "Créer un compte",
    login: "Se connecter",
    theme: "Changer de thème",
    language: "Langue",
    footer: "TA VILLE. TES RÈGLES.",
  },
  en: {
    eyebrow: "YOUR DIGITAL SPACE",
    title: "YOUR WORLD. YOUR RULES.",
    description:
      "Connect, share your moments and discover new possibilities with CITY.",
    register: "Create an account",
    login: "Log in",
    theme: "Change theme",
    language: "Language",
    footer: "YOUR CITY. YOUR RULES.",
  },
  es: {
    eyebrow: "TU ESPACIO DIGITAL",
    title: "TU MUNDO. TUS REGLAS.",
    description:
      "Conecta, comparte tus momentos y descubre nuevas posibilidades con CITY.",
    register: "Crear una cuenta",
    login: "Iniciar sesión",
    theme: "Cambiar tema",
    language: "Idioma",
    footer: "TU CIUDAD. TUS REGLAS.",
  },
};

type Theme = "dark" | "light";

export default function Home() {
  const { locale, setLocale } = useLanguage();
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  const t = translations[locale];

  useEffect(() => {
    const saved = window.localStorage.getItem("city-theme");
    const initial: Theme = saved === "light" ? "light" : "dark";

    setTheme(initial);
    document.documentElement.dataset.theme = initial;
    setMounted(true);
  }, []);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";

    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("city-theme", next);
  }

  return (
    <main className="city-landing">
      <div className="city-background" aria-hidden="true">
        <div className="city-glow city-glow-one" />
        <div className="city-glow city-glow-two" />
        <div className="city-grid" />
      </div>

      <header className="city-header">
        <Link href="/" className="city-logo" aria-label="CITY home">
          <span className="city-logo-symbol">C</span>
          <span className="city-logo-name">CITY</span>
        </Link>

        <div className="city-header-controls">
          <label className="city-language">
            <span className="sr-only">{t.language}</span>
            <select
              value={locale}
              aria-label={t.language}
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

          <button
            type="button"
            className="city-theme-toggle"
            onClick={toggleTheme}
            aria-label={t.theme}
            aria-pressed={theme === "light"}
            title={t.theme}
          >
            {mounted ? (theme === "dark" ? "☀" : "☾") : "◐"}
          </button>
        </div>
      </header>

      <section className="city-main">
        <div className="city-content">
          <div className="city-eyebrow">
            <span className="city-status-dot" />
            {t.eyebrow}
          </div>

          <div className="city-emblem" aria-hidden="true">
            <span>C</span>
            <div className="city-emblem-orbit" />
          </div>

          <h1>{t.title}</h1>

          <p className="city-description">{t.description}</p>

          <div className="city-actions">
            <Link href="/register" className="city-button city-button-primary">
              {t.register}
              <span aria-hidden="true">↗</span>
            </Link>

            <Link href="/login" className="city-button city-button-secondary">
              {t.login}
            </Link>
          </div>

          <div className="city-bottom-mark">
            <span />
            <span>CITY / 2026</span>
            <span />
          </div>
        </div>
      </section>

      <footer className="city-footer">
        <span>© 2026 CITY</span>
        <span className="city-footer-slogan">{t.footer}</span>
        <span>EST. 2026</span>
      </footer>

      <style jsx global>{`
        :root,
        :root[data-theme="dark"] {
          color-scheme: dark;
          --city-bg: #071426;
          --city-bg-secondary: #0b1c33;
          --city-surface: rgba(15, 35, 60, 0.88);
          --city-text: #f4f7fc;
          --city-muted: #9aacc3;
          --city-border: rgba(163, 190, 225, 0.15);
          --city-blue: #3985f6;
          --city-blue-bright: #62a3ff;
          --city-gold: #d5b875;
          --city-glow: rgba(45, 115, 225, 0.19);
          --city-grid-line: rgba(145, 180, 225, 0.045);
          --city-button-text: #ffffff;
        }

        :root[data-theme="light"] {
          color-scheme: light;
          --city-bg: #f4f7fc;
          --city-bg-secondary: #ffffff;
          --city-surface: rgba(255, 255, 255, 0.9);
          --city-text: #10233d;
          --city-muted: #667991;
          --city-border: rgba(24, 55, 92, 0.13);
          --city-blue: #2164c5;
          --city-blue-bright: #347fe8;
          --city-gold: #ad8b45;
          --city-glow: rgba(48, 113, 207, 0.11);
          --city-grid-line: rgba(30, 75, 130, 0.045);
          --city-button-text: #ffffff;
        }

        * {
          box-sizing: border-box;
        }

        html,
        body {
          min-height: 100%;
          margin: 0;
        }

        body {
          background: var(--city-bg);
          color: var(--city-text);
          transition:
            background 0.3s ease,
            color 0.3s ease;
        }

        .city-landing {
          position: relative;
          display: flex;
          min-height: 100svh;
          flex-direction: column;
          overflow: hidden;
          isolation: isolate;
          background: var(--city-bg);
          color: var(--city-text);
          transition:
            background 0.3s ease,
            color 0.3s ease;
        }

        .city-background {
          position: absolute;
          z-index: -1;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .city-glow {
          position: absolute;
          width: 520px;
          height: 520px;
          border-radius: 50%;
          background: var(--city-glow);
          filter: blur(100px);
        }

        .city-glow-one {
          top: 5%;
          left: 10%;
        }

        .city-glow-two {
          right: 5%;
          bottom: 0;
          width: 400px;
          height: 400px;
          opacity: 0.65;
        }

        .city-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(var(--city-grid-line) 1px, transparent 1px),
            linear-gradient(90deg, var(--city-grid-line) 1px, transparent 1px);
          background-size: 55px 55px;
          mask-image: linear-gradient(to bottom, black, transparent 85%);
        }

        .city-header {
          display: flex;
          width: min(100% - 64px, 1320px);
          height: 88px;
          align-items: center;
          justify-content: space-between;
          margin: 0 auto;
          border-bottom: 1px solid var(--city-border);
        }

        .city-logo {
          display: inline-flex;
          align-items: center;
          gap: 11px;
          color: var(--city-text);
          text-decoration: none;
        }

        .city-logo-symbol {
          display: grid;
          width: 39px;
          height: 39px;
          place-items: center;
          border: 1px solid var(--city-gold);
          border-radius: 11px;
          background: linear-gradient(
            145deg,
            var(--city-blue),
            var(--city-bg-secondary)
          );
          color: white;
          font-size: 24px;
          font-weight: 900;
          box-shadow: 0 0 25px var(--city-glow);
        }

        .city-logo-name {
          font-size: 19px;
          font-weight: 900;
          letter-spacing: 5px;
        }

        .city-header-controls {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .city-language select {
          min-height: 38px;
          padding: 0 12px;
          border: 1px solid var(--city-border);
          border-radius: 9px;
          outline: none;
          background: var(--city-surface);
          color: var(--city-text);
          font-size: 12px;
          cursor: pointer;
        }

        .city-language option {
          background: var(--city-bg-secondary);
          color: var(--city-text);
        }

        .city-theme-toggle {
          display: grid;
          width: 39px;
          height: 39px;
          place-items: center;
          border: 1px solid var(--city-border);
          border-radius: 10px;
          background: var(--city-surface);
          color: var(--city-gold);
          font-size: 18px;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .city-theme-toggle:hover {
          transform: translateY(-2px);
          border-color: var(--city-blue);
        }

        .city-main {
          display: grid;
          flex: 1;
          place-items: center;
          padding: 65px 24px;
        }

        .city-content {
          width: min(100%, 760px);
          text-align: center;
          animation: city-enter 0.8s ease both;
        }

        .city-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 9px 14px;
          border: 1px solid var(--city-border);
          border-radius: 30px;
          background: var(--city-surface);
          color: var(--city-muted);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .city-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--city-blue-bright);
          box-shadow: 0 0 12px var(--city-blue);
        }

        .city-emblem {
          position: relative;
          display: grid;
          width: 112px;
          height: 112px;
          place-items: center;
          margin: 42px auto 30px;
          border: 1px solid var(--city-gold);
          border-radius: 30px;
          background: linear-gradient(
            145deg,
            var(--city-blue),
            var(--city-bg-secondary) 75%
          );
          box-shadow:
            0 0 70px var(--city-glow),
            inset 0 0 25px rgba(255, 255, 255, 0.06);
          transform: rotate(-5deg);
        }

        .city-emblem > span {
          color: white;
          font-size: 77px;
          font-weight: 950;
          letter-spacing: -9px;
          transform: rotate(5deg);
        }

        .city-emblem-orbit {
          position: absolute;
          inset: -10px;
          border: 1px solid var(--city-border);
          border-radius: 35px;
          transform: rotate(15deg);
        }

        .city-content h1 {
          margin: 0;
          color: var(--city-text);
          font-size: clamp(36px, 6vw, 66px);
          font-weight: 950;
          letter-spacing: -3px;
          line-height: 1.12;
        }

        .city-description {
          max-width: 510px;
          margin: 23px auto 0;
          color: var(--city-muted);
          font-size: 15px;
          line-height: 1.9;
        }

        .city-actions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 13px;
          margin-top: 37px;
        }

        .city-button {
          display: inline-flex;
          min-height: 52px;
          align-items: center;
          justify-content: center;
          gap: 14px;
          padding: 0 24px;
          border: 1px solid transparent;
          border-radius: 11px;
          font-size: 13px;
          font-weight: 800;
          text-decoration: none;
          transition:
            transform 0.2s ease,
            box-shadow 0.2s ease,
            background 0.2s ease;
        }

        .city-button:hover {
          transform: translateY(-3px);
        }

        .city-button-primary {
          background: linear-gradient(
            110deg,
            var(--city-blue),
            var(--city-blue-bright)
          );
          color: var(--city-button-text);
          box-shadow: 0 10px 30px var(--city-glow);
        }

        .city-button-primary:hover {
          box-shadow: 0 14px 36px var(--city-glow);
        }

        .city-button-primary span {
          color: var(--city-gold);
          font-size: 18px;
        }

        .city-button-secondary {
          border-color: var(--city-border);
          background: var(--city-surface);
          color: var(--city-text);
        }

        .city-button-secondary:hover {
          border-color: var(--city-blue);
        }

        .city-bottom-mark {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          margin-top: 55px;
          color: var(--city-muted);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 3px;
        }

        .city-bottom-mark span:first-child,
        .city-bottom-mark span:last-child {
          width: 34px;
          height: 1px;
          background: var(--city-gold);
          opacity: 0.7;
        }

        .city-footer {
          display: flex;
          width: min(100% - 64px, 1320px);
          min-height: 65px;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin: 0 auto;
          border-top: 1px solid var(--city-border);
          color: var(--city-muted);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .city-footer-slogan {
          color: var(--city-gold);
        }

        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          clip-path: inset(50%);
        }

        @keyframes city-enter {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 600px) {
          .city-header,
          .city-footer {
            width: calc(100% - 36px);
          }

          .city-header {
            height: 72px;
          }

          .city-logo-symbol {
            width: 35px;
            height: 35px;
            font-size: 21px;
          }

          .city-logo-name {
            font-size: 16px;
          }

          .city-main {
            padding: 55px 20px;
          }

          .city-emblem {
            width: 92px;
            height: 92px;
            margin-top: 35px;
          }

          .city-emblem > span {
            font-size: 64px;
          }

          .city-content h1 {
            font-size: clamp(34px, 9vw, 48px);
            letter-spacing: -2px;
          }

          .city-description {
            font-size: 13px;
          }

          .city-actions {
            flex-direction: column;
            align-items: stretch;
          }

          .city-footer {
            min-height: 60px;
            font-size: 8px;
            letter-spacing: 0.6px;
          }

          .city-footer-slogan {
            display: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .city-content {
            animation: none;
          }

          .city-button,
          .city-theme-toggle {
            transition: none;
          }
        }
      `}</style>
    </main>
  );
}
