import { Suspense } from "react";
import Link from "next/link";
import { login } from "@/app/auth/actions";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    registered?: string;
    password_updated?: string;
  }>;
};

const errorMessages: Record<string, string> = {
  invalid_data: "Vérifie ton adresse e-mail et ton mot de passe.",
  login_failed: "Identifiants incorrects ou compte non accessible.",
  auth_callback_failed: "Le lien de connexion a expiré ou est invalide.",
};

function LoginFallback() {
  return (
    <main
      className="city-auth-page flex min-h-screen items-center justify-center px-5 py-12"
      style={{
        background: "var(--city-bg)",
        color: "var(--city-text)",
      }}
    >
      <div className="text-sm" style={{ color: "var(--city-muted)" }}>
        Chargement...
      </div>
    </main>
  );
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  const errorMessage = params.error
    ? errorMessages[params.error] ??
      "Une erreur est survenue. Réessaie."
    : null;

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
          style={{ background: "var(--city-red)", opacity: 0.13 }}
        />

        <div
          className="absolute -bottom-40 -right-32 h-96 w-96 rounded-full blur-[130px]"
          style={{ background: "var(--city-gold)", opacity: 0.09 }}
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

      <div className="relative z-10 w-full max-w-[440px]">

        {/* BRAND */}

        <div className="mb-9 text-center">
          <Link
            href="/"
            aria-label="CITY - Accueil"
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

        {/* LOGIN CARD */}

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
                className="mb-3 text-[10px] font-black uppercase tracking-[0.25em]"
                style={{ color: "var(--city-gold)" }}
              >
                CITY / ACCOUNT
              </div>

              <h1
                className="text-3xl font-bold tracking-tight sm:text-[34px]"
                style={{ color: "var(--city-text)" }}
              >
                Content de te revoir.
              </h1>

              <p
                className="mt-2 text-sm leading-6"
                style={{ color: "var(--city-muted)" }}
              >
                Connecte-toi à ton espace CITY.
              </p>
            </div>

            {/* PASSWORD UPDATED SUCCESS */}

            {params.password_updated === "1" && (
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
                <div className="mb-1 font-bold">
                  Mot de passe modifié avec succès !
                </div>
                Tu peux maintenant te connecter avec ton nouveau mot de passe.
              </div>
            )}

            {/* REGISTER SUCCESS */}

            {params.registered === "1" && (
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
                <div className="mb-1 font-bold">
                  Inscription enregistrée
                </div>
                Vérifie ta boîte e-mail pour confirmer ton compte.
              </div>
            )}

            {/* LOGIN ERROR */}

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

            {/* FORM */}

            <form action={login} className="space-y-5">

              {/* EMAIL */}

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-[11px] font-bold"
                  style={{ color: "var(--city-soft)" }}
                >
                  Adresse e-mail
                </label>

                <div
                  className="flex min-h-[49px] items-center gap-3 rounded-xl px-4 transition-all"
                  style={{
                    background: "var(--city-bg)",
                    border: "1px solid var(--city-border)",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="text-base"
                    style={{ color: "var(--city-gold)" }}
                  >
                    ✉
                  </span>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="toi@exemple.com"
                    className="w-full min-w-0 bg-transparent py-3 text-sm outline-none"
                    style={{ color: "var(--city-text)" }}
                  />
                </div>
              </div>

              {/* PASSWORD */}

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-[11px] font-bold"
                  style={{ color: "var(--city-soft)" }}
                >
                  Mot de passe
                </label>

                <div
                  className="flex min-h-[49px] items-center gap-3 rounded-xl px-4 transition-all"
                  style={{
                    background: "var(--city-bg)",
                    border: "1px solid var(--city-border)",
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="text-base"
                    style={{ color: "var(--city-gold)" }}
                  >
                    ◈
                  </span>

                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="Ton mot de passe"
                    className="w-full min-w-0 bg-transparent py-3 text-sm outline-none"
                    style={{ color: "var(--city-text)" }}
                  />
                </div>
              </div>

              {/* FORGOT PASSWORD */}

              <div className="flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold transition-opacity hover:opacity-70"
                  style={{ color: "var(--city-gold)" }}
                >
                  Mot de passe oublié ?
                </Link>
              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                className="flex min-h-[49px] w-full items-center justify-center gap-3 rounded-xl px-5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
                style={{
                  background: "linear-gradient(110deg,#84243d,#a93652)",
                  border: "1px solid rgba(234,213,163,.25)",
                  boxShadow: "0 8px 23px rgba(132,36,61,.2)",
                }}
              >
                Se connecter
                <span aria-hidden="true">↗</span>
              </button>
            </form>

            {/* REGISTER */}

            <div
              className="mt-7 border-t pt-6 text-center"
              style={{ borderColor: "var(--city-border)" }}
            >
              <p
                className="text-sm"
                style={{ color: "var(--city-muted)" }}
              >
                Pas encore de compte ?
              </p>

              <Link
                href="/register"
                className="mt-2 inline-flex items-center gap-2 text-sm font-bold transition-opacity hover:opacity-70"
                style={{ color: "var(--city-gold)" }}
              >
                Créer un compte CITY
                <span aria-hidden="true">↗</span>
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
            YOUR CITY. YOUR RULES.
          </span>

          <span
            className="text-[10px]"
            style={{ color: "var(--city-muted)" }}
          >
            © 2026 CITY. Tous droits réservés.
          </span>

          <Link
            href="/"
            className="mt-1 text-[11px] transition-opacity hover:opacity-70"
            style={{ color: "var(--city-gold)" }}
          >
            ← Retour à l'accueil
          </Link>
        </footer>
      </div>
    </main>
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}