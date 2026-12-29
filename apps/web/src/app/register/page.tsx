import Link from "next/link";
import { register } from "@/app/auth/actions";

const inputStyle = {
  background: "var(--city-bg)",
  border: "1px solid var(--city-border)",
  color: "var(--city-text)",
};

const labelStyle = {
  color: "var(--city-soft)",
};

export default function RegisterPage() {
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

      <div className="relative z-10 w-full max-w-[470px]">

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

        {/* REGISTER CARD */}

        <section
          className="overflow-hidden rounded-[26px]"
          style={{
            background: "var(--city-surface)",
            border: "1px solid var(--city-border-strong)",
            boxShadow: "var(--city-shadow-lg)",
          }}
        >
          {/* ACCENT */}

          <div
            className="h-[3px] w-full"
            style={{
              background:
                "linear-gradient(90deg,transparent,#84243d,#d7b875,#84243d,transparent)",
            }}
          />

          <div className="p-7 sm:p-9">

            {/* TITLE */}

            <div className="mb-7">
              <div
                className="mb-3 text-[10px] font-black uppercase tracking-[0.25em]"
                style={{ color: "var(--city-gold)" }}
              >
                CITY / JOIN THE COMMUNITY
              </div>

              <h1
                className="text-3xl font-bold tracking-tight sm:text-[34px]"
                style={{ color: "var(--city-text)" }}
              >
                Créer un compte
              </h1>

              <p
                className="mt-2 text-sm leading-6"
                style={{ color: "var(--city-muted)" }}
              >
                Ton univers. Tes connexions. Tes règles.
              </p>
            </div>

            {/* FORM */}

            <form action={register} className="space-y-5">

              {/* DISPLAY NAME */}

              <div>
                <label
                  htmlFor="displayName"
                  className="mb-2 block text-[11px] font-bold"
                  style={labelStyle}
                >
                  Nom affiché
                </label>

                <div
                  className="flex min-h-[49px] items-center gap-3 rounded-xl px-4 transition-all"
                  style={inputStyle}
                >
                  <span
                    aria-hidden="true"
                    style={{ color: "var(--city-gold)" }}
                  >
                    ◎
                  </span>

                  <input
                    id="displayName"
                    name="displayName"
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    autoComplete="name"
                    placeholder="Comment veux-tu être appelé ?"
                    className="w-full min-w-0 bg-transparent py-3 text-sm outline-none"
                    style={{ color: "var(--city-text)" }}
                  />
                </div>
              </div>

              {/* USERNAME */}

              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-[11px] font-bold"
                  style={labelStyle}
                >
                  Nom d'utilisateur
                </label>

                <div
                  className="flex min-h-[49px] items-center gap-3 rounded-xl px-4 transition-all"
                  style={inputStyle}
                >
                  <span
                    aria-hidden="true"
                    style={{ color: "var(--city-gold)" }}
                  >
                    @
                  </span>

                  <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    minLength={3}
                    maxLength={30}
                    pattern="[A-Za-z0-9_]{3,30}"
                    autoComplete="username"
                    placeholder="exemple_123"
                    className="w-full min-w-0 bg-transparent py-3 text-sm outline-none"
                    style={{ color: "var(--city-text)" }}
                  />
                </div>

                <p
                  className="mt-2 text-[10px] leading-5"
                  style={{ color: "var(--city-muted)" }}
                >
                  3 à 30 caractères : lettres, chiffres et underscores.
                </p>
              </div>

              {/* EMAIL */}

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-[11px] font-bold"
                  style={labelStyle}
                >
                  Adresse e-mail
                </label>

                <div
                  className="flex min-h-[49px] items-center gap-3 rounded-xl px-4 transition-all"
                  style={inputStyle}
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

              {/* PASSWORD */}

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-[11px] font-bold"
                  style={labelStyle}
                >
                  Mot de passe
                </label>

                <div
                  className="flex min-h-[49px] items-center gap-3 rounded-xl px-4 transition-all"
                  style={inputStyle}
                >
                  <span
                    aria-hidden="true"
                    style={{ color: "var(--city-gold)" }}
                  >
                    ◈
                  </span>

                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    minLength={12}
                    autoComplete="new-password"
                    placeholder="12 caractères minimum"
                    className="w-full min-w-0 bg-transparent py-3 text-sm outline-none"
                    style={{ color: "var(--city-text)" }}
                  />
                </div>

                <div
                  className="mt-3 rounded-lg px-3 py-2.5 text-[10px] leading-5"
                  style={{
                    background: "var(--city-bg)",
                    border: "1px solid var(--city-border)",
                    color: "var(--city-muted)",
                  }}
                >
                  Ton mot de passe doit contenir au moins 12 caractères,
                  une majuscule, une minuscule et un chiffre.
                </div>
              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                className="flex min-h-[50px] w-full items-center justify-center gap-3 rounded-xl px-5 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
                style={{
                  background: "linear-gradient(110deg,#84243d,#a93652)",
                  border: "1px solid rgba(234,213,163,.25)",
                  boxShadow: "0 8px 23px rgba(132,36,61,.2)",
                }}
              >
                Créer mon compte
                <span aria-hidden="true">↗</span>
              </button>
            </form>

            {/* LOGIN */}

            <div
              className="mt-7 border-t pt-6 text-center"
              style={{ borderColor: "var(--city-border)" }}
            >
              <p
                className="text-sm"
                style={{ color: "var(--city-muted)" }}
              >
                Tu as déjà un compte ?
              </p>

              <Link
                href="/login"
                className="mt-2 inline-flex items-center gap-2 text-sm font-bold transition-opacity hover:opacity-70"
                style={{ color: "var(--city-gold)" }}
              >
                Se connecter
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