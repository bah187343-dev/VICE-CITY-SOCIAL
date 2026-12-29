import { Suspense } from "react";
import Link from "next/link";
import { resetPassword } from "@/app/auth/actions";

type Props = {
  searchParams: Promise<{
    sent?: string;
    error?: string;
  }>;
};

function LoadingFallback() {
  return (
    <main
      className="flex min-h-screen items-center justify-center px-5"
      style={{
        background: "var(--city-bg)",
        color: "var(--city-text)",
      }}
    >
      <p className="text-sm" style={{ color: "var(--city-muted)" }}>
        Chargement...
      </p>
    </main>
  );
}

async function ForgotPasswordContent({ searchParams }: Props) {
  const params = await searchParams;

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

        {/* RECOVERY CARD */}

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
                  background: "color-mix(in srgb,var(--city-red) 12%,var(--city-surface))",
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
                CITY / ACCOUNT RECOVERY
              </div>

              <h1
                className="text-3xl font-bold tracking-tight sm:text-[34px]"
                style={{ color: "var(--city-text)" }}
              >
                Mot de passe oublié ?
              </h1>

              <p
                className="mt-3 text-sm leading-7"
                style={{ color: "var(--city-muted)" }}
              >
                Indique ton adresse e-mail. Nous t'enverrons
                un lien pour choisir un nouveau mot de passe.
              </p>
            </div>

            {/* SUCCESS */}

            {params.sent === "1" && (
              <div
                role="status"
                className="mb-6 rounded-xl p-4 text-sm leading-6"
                style={{
                  border: "1px solid rgba(52,160,110,.25)",
                  background: "rgba(52,160,110,.09)",
                  color: "#47b889",
                }}
              >
                <div className="mb-1 font-bold">
                  Demande prise en compte
                </div>

                Si un compte correspond à cette adresse,
                un e-mail de récupération vient d'être envoyé.
                Vérifie également tes courriers indésirables.
              </div>
            )}

            {/* ERROR */}

            {params.error && (
              <div
                role="alert"
                className="mb-6 rounded-xl p-4 text-sm leading-6"
                style={{
                  border: "1px solid rgba(190,65,82,.3)",
                  background: "rgba(190,65,82,.09)",
                  color: "#dc8490",
                }}
              >
                Impossible d'envoyer le lien pour le moment.
                Réessaie dans quelques instants.
              </div>
            )}

            {/* FORM */}

            <form action={resetPassword} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-[11px] font-bold"
                  style={{ color: "var(--city-soft)" }}
                >
                  Adresse e-mail
                </label>

                <div
                  className="flex min-h-[50px] items-center gap-3 rounded-xl px-4 transition-all"
                  style={{
                    background: "var(--city-bg)",
                    border: "1px solid var(--city-border)",
                  }}
                >
                  <span
                    aria-hidden="true"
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

              <button
                type="submit"
                className="flex min-h-[50px] w-full items-center justify-center gap-3 rounded-xl px-5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
                style={{
                  background: "linear-gradient(110deg,#84243d,#a93652)",
                  border: "1px solid rgba(234,213,163,.25)",
                  boxShadow: "0 8px 23px rgba(132,36,61,.2)",
                }}
              >
                Envoyer le lien
                <span aria-hidden="true">↗</span>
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
                Retour à la connexion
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
            Retour à l'accueil
          </Link>
        </footer>
      </div>
    </main>
  );
}

export default function ForgotPasswordPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <ForgotPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}