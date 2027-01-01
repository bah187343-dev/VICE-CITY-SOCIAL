"use client";

import { useState } from "react";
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
  Loader2
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Locale = "fr" | "ru";

const translations = {
  fr: {
    title: "Bon retour parmi nous",
    subtitle: "Connectez-vous pour retrouver votre espace VICE CITY.",
    email: "Adresse e-mail",
    emailPlaceholder: "vous@exemple.com",
    password: "Mot de passe",
    passwordPlaceholder: "Votre mot de passe",
    forgot: "Mot de passe oubliÃ© ?",
    submit: "Se connecter",
    loading: "Connexion en cours...",
    noAccount: "Vous n'avez pas encore de compte ?",
    register: "CrÃ©er un compte",
    invalid: "Veuillez renseigner votre adresse e-mail et votre mot de passe.",
    error: "Impossible de vous connecter. VÃ©rifiez vos identifiants.",
    welcome: "Connexion rÃ©ussie !",
    light: "Activer le thÃ¨me clair",
    dark: "Activer le thÃ¨me sombre",
    secure: "Votre espace, vos Ã©changes, votre communautÃ©."
  },
  ru: {
    title: "Ð¡ Ð²Ð¾Ð·Ð²Ñ€Ð°Ñ‰ÐµÐ½Ð¸ÐµÐ¼",
    subtitle: "Ð’Ð¾Ð¹Ð´Ð¸Ñ‚Ðµ, Ñ‡Ñ‚Ð¾Ð±Ñ‹ Ð²ÐµÑ€Ð½ÑƒÑ‚ÑŒÑÑ Ð² ÑÐ²Ð¾Ñ‘ Ð¿Ñ€Ð¾ÑÑ‚Ñ€Ð°Ð½ÑÑ‚Ð²Ð¾ VICE CITY.",
    email: "Ð­Ð»ÐµÐºÑ‚Ñ€Ð¾Ð½Ð½Ð°Ñ Ð¿Ð¾Ñ‡Ñ‚Ð°",
    emailPlaceholder: "you@example.com",
    password: "ÐŸÐ°Ñ€Ð¾Ð»ÑŒ",
    passwordPlaceholder: "Ð’Ð²ÐµÐ´Ð¸Ñ‚Ðµ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ",
    forgot: "Ð—Ð°Ð±Ñ‹Ð»Ð¸ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ?",
    submit: "Ð’Ð¾Ð¹Ñ‚Ð¸",
    loading: "Ð’Ñ‹Ð¿Ð¾Ð»Ð½ÑÐµÑ‚ÑÑ Ð²Ñ…Ð¾Ð´...",
    noAccount: "Ð•Ñ‰Ñ‘ Ð½ÐµÑ‚ Ð°ÐºÐºÐ°ÑƒÐ½Ñ‚Ð°?",
    register: "Ð¡Ð¾Ð·Ð´Ð°Ñ‚ÑŒ Ð°ÐºÐºÐ°ÑƒÐ½Ñ‚",
    invalid: "Ð’Ð²ÐµÐ´Ð¸Ñ‚Ðµ ÑÐ»ÐµÐºÑ‚Ñ€Ð¾Ð½Ð½ÑƒÑŽ Ð¿Ð¾Ñ‡Ñ‚Ñƒ Ð¸ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ.",
    error: "ÐÐµ ÑƒÐ´Ð°Ð»Ð¾ÑÑŒ Ð²Ð¾Ð¹Ñ‚Ð¸. ÐŸÑ€Ð¾Ð²ÐµÑ€ÑŒÑ‚Ðµ ÑÐ²Ð¾Ð¸ Ð´Ð°Ð½Ð½Ñ‹Ðµ.",
    welcome: "Ð’Ñ…Ð¾Ð´ Ð²Ñ‹Ð¿Ð¾Ð»Ð½ÐµÐ½!",
    light: "Ð’ÐºÐ»ÑŽÑ‡Ð¸Ñ‚ÑŒ ÑÐ²ÐµÑ‚Ð»ÑƒÑŽ Ñ‚ÐµÐ¼Ñƒ",
    dark: "Ð’ÐºÐ»ÑŽÑ‡Ð¸Ñ‚ÑŒ Ñ‚Ñ‘Ð¼Ð½ÑƒÑŽ Ñ‚ÐµÐ¼Ñƒ",
    secure: "Ð’Ð°ÑˆÐµ Ð¿Ñ€Ð¾ÑÑ‚Ñ€Ð°Ð½ÑÑ‚Ð²Ð¾, Ð²Ð°ÑˆÐ¸ ÑÐ¾Ð¾Ð±Ñ‰ÐµÐ½Ð¸Ñ, Ð²Ð°ÑˆÐµ ÑÐ¾Ð¾Ð±Ñ‰ÐµÑÑ‚Ð²Ð¾."
  }
};


const styles = `
.login-page {
  --blue: #1769e8;
  --blue-hover: #0e57cc;
  --bg: #f4f7fc;
  --card: rgba(255,255,255,.94);
  --text: #17243a;
  --muted: #718096;
  --border: #e2e9f3;
  --input: #f8faff;
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
  isolation: isolate;
  background: var(--bg);
  color: var(--text);
  transition: background .25s ease, color .25s ease;
}

.login-page.dark {
  --bg: #090f1c;
  --card: rgba(17,27,45,.96);
  --text: #f0f5ff;
  --muted: #9baac0;
  --border: #293951;
  --input: #101c30;
}

.login-background {
  position: absolute;
  z-index: -1;
  width: 720px;
  height: 720px;
  border-radius: 50%;
  top: -420px;
  left: 50%;
  transform: translateX(-50%);
  background: radial-gradient(circle, rgba(35,119,255,.15), transparent 68%);
  pointer-events: none;
}

.login-header {
  width: min(1120px, calc(100% - 48px));
  margin: 0 auto;
  padding: 27px 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.wordmark {
  color: var(--text);
  text-decoration: none;
  font-size: 19px;
  font-weight: 900;
  letter-spacing: 2px;
}

.wordmark span {
  color: var(--blue);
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
  border-radius: 10px;
  background: var(--card);
}

.language-switch button {
  border: 0;
  background: transparent;
  color: var(--muted);
  padding: 7px 10px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 800;
  cursor: pointer;
}

.language-switch button.active {
  color: white;
  background: var(--blue);
}

.theme-button {
  width: 39px;
  height: 39px;
  border: 1px solid var(--border);
  border-radius: 11px;
  display: grid;
  place-items: center;
  background: var(--card);
  color: var(--text);
  cursor: pointer;
}

.login-content {
  width: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 35px 20px 55px;
}

.login-card {
  width: min(100%, 460px);
  padding: 42px;
  border: 1px solid var(--border);
  border-radius: 23px;
  background: var(--card);
  box-shadow: 0 25px 80px rgba(20,50,95,.09);
  backdrop-filter: blur(18px);
}

.dark .login-card {
  box-shadow: 0 25px 90px rgba(0,0,0,.25);
}

.card-heading {
  margin-bottom: 32px;
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--blue);
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 2px;
  margin-bottom: 19px;
}

.eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--blue);
  box-shadow: 0 0 12px rgba(23,105,232,.55);
}

.card-heading h1 {
  margin: 0;
  font-size: clamp(27px, 5vw, 34px);
  line-height: 1.2;
  letter-spacing: -1.2px;
  font-weight: 850;
}

.card-heading p {
  margin: 12px 0 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.7;
}

.field {
  margin-bottom: 22px;
}

.field label {
  display: block;
  margin-bottom: 9px;
  color: var(--text);
  font-size: 13px;
  font-weight: 750;
}

.field-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.field-heading a {
  margin-bottom: 9px;
  color: var(--blue);
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
}

.input-wrapper {
  height: 54px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 15px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--input);
  color: var(--muted);
  transition: border-color .2s, box-shadow .2s;
}

.input-wrapper:focus-within {
  border-color: var(--blue);
  box-shadow: 0 0 0 3px rgba(23,105,232,.12);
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
  font-size: 14px;
}

.input-wrapper input::placeholder {
  color: var(--muted);
  opacity: .7;
}

.password-toggle {
  border: 0;
  background: transparent;
  color: var(--muted);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.submit-button {
  width: 100%;
  min-height: 54px;
  margin-top: 7px;
  padding: 0 19px;
  border: 0;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: white;
  background: linear-gradient(110deg, #1769e8, #3189ff);
  box-shadow: 0 9px 23px rgba(23,105,232,.22);
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
  transition: transform .2s, box-shadow .2s, opacity .2s;
}

.submit-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 13px 28px rgba(23,105,232,.3);
}

.submit-button:disabled {
  opacity: .7;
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
  color: #dc4444;
  background: rgba(220,68,68,.09);
  border: 1px solid rgba(220,68,68,.2);
}

.feedback.success {
  color: #15965d;
  background: rgba(21,150,93,.09);
  border: 1px solid rgba(21,150,93,.2);
}

.register-prompt {
  margin-top: 27px;
  padding-top: 23px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  color: var(--muted);
  font-size: 13px;
}

.register-prompt a {
  color: var(--blue);
  font-weight: 800;
  text-decoration: none;
}

.bottom-caption {
  margin: 25px 0 0;
  color: var(--muted);
  text-align: center;
  font-size: 12px;
  letter-spacing: .2px;
}

@media (max-width: 520px) {
  .login-header {
    width: calc(100% - 32px);
    padding: 19px 0;
  }

  .login-content {
    padding: 30px 16px 40px;
  }

  .login-card {
    padding: 29px 23px;
    border-radius: 18px;
  }

  .card-heading {
    margin-bottom: 27px;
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

  const [locale, setLocale] = useState<Locale>("fr");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const t = translations[locale];
  const isDark = resolvedTheme === "dark";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim() || !password) {
      setError(t.invalid);
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error: authError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

      if (authError) {
        setError(authError.message);
        return;
      }

      setSuccess(t.welcome);
      router.replace("/feed");
      router.refresh();
    } catch {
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

      <header className="login-header">
        <Link href="/" className="wordmark">
          VICE <span>CITY</span>
        </Link>

        <div className="header-actions">
          <div className="language-switch">
            <button
              type="button"
              className={locale === "fr" ? "active" : ""}
              onClick={() => setLocale("fr")}
            >
              FR
            </button>
            <button
              type="button"
              className={locale === "ru" ? "active" : ""}
              onClick={() => setLocale("ru")}
            >
              RU
            </button>
          </div>

          <button
            type="button"
            className="theme-button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label={isDark ? t.light : t.dark}
            title={isDark ? t.light : t.dark}
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </div>
      </header>

      <section className="login-content">
        <div className="login-card">
          <div className="card-heading">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              VICE CITY ACCOUNT
            </div>

            <h1>{t.title}</h1>
            <p>{t.subtitle}</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">{t.email}</label>
              <div className="input-wrapper">
                <Mail size={19} />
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
                <LockKeyhole size={19} />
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
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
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
                  <Loader2 className="spinner" size={19} />
                  {t.loading}
                </>
              ) : (
                <>
                  {t.submit}
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          <div className="register-prompt">
            <span>{t.noAccount}</span>
            <Link href="/register">{t.register}</Link>
          </div>
        </div>

        <p className="bottom-caption">{t.secure}</p>
      </section>
    </main>
    </>
  );
}
