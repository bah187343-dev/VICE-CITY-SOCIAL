
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type SearchParams = {
  q?: string;
  category?: string;
};

type PageProps = {
  searchParams: Promise<SearchParams>;
};

const conditionLabels: Record<string, string> = {
  new: "Neuf",
  like_new: "Comme neuf",
  good: "Bon état",
  used: "Occasion",
  not_applicable: "Non applicable",
};

const typeLabels: Record<string, string> = {
  physical: "Produit",
  digital: "Numérique",
  service: "Service",
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function formatPrice(
  price: number | null,
  currency: string | null,
  priceType: string
) {
  if (priceType === "free") return "Gratuit";
  if (priceType === "negotiable") return "Prix négociable";

  if (price === null || !Number.isFinite(price)) {
    return "Prix non disponible";
  }

  const safeCurrency = currency || "EUR";

  try {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: safeCurrency,
    }).format(price / 100);
  } catch {
    return (
      (price / 100).toFixed(2) +
      " " +
      (safeCurrency || "EUR")
    );
  }
}

function initials(name: string) {
  return name.trim().charAt(0).toUpperCase() || "C";
}

export default async function MarketplacePage({
  searchParams,
}: PageProps) {
  const params = await searchParams;

  const search = params.q?.trim().slice(0, 100) ?? "";
  const requestedCategory = params.category?.trim() ?? "";

  const selectedCategory = UUID_REGEX.test(requestedCategory)
    ? requestedCategory
    : "";

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return (
      <main className="min-h-screen bg-[#100b10] px-4 py-16 text-white sm:px-6">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-[32px] border border-[#d9b66d]/20 bg-gradient-to-br from-[#35121f] via-[#1c1019] to-[#100b10] p-8 text-center sm:p-14">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#d9b66d]/30 bg-[#d9b66d]/10 text-3xl text-[#e7c982]">
            ◇
          </div>

          <p className="mt-7 text-xs font-bold tracking-[0.3em] text-[#d9b66d]">
            VICE CITY / MARKET SPACE
          </p>

          <h1 className="mt-4 text-3xl font-black sm:text-5xl">
            Le marché de la communauté.
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-white/55">
            Découvre les annonces publiées par les membres VICE CITY
            et échange directement avec les vendeurs.
          </p>

          <Link
            href="/login"
            className="mt-8 inline-flex items-center justify-center rounded-xl bg-[#a52d4c] px-8 py-4 text-sm font-bold transition hover:bg-[#bd385b]"
          >
            Se connecter
            <span className="ml-3">→</span>
          </Link>
        </div>
      </main>
    );
  }

  const [categoriesResult, listingsResult, tierResult] =
    await Promise.all([
      supabase
        .from("marketplace_categories")
        .select("id,name,slug")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),

      (async () => {
        let query = supabase
          .from("marketplace_listings")
          .select(
            "id,seller_id,category_id,title,description,listing_type,condition,price_type,price_minor,currency,city,country,published_at,created_at"
          )
          .eq("status", "published")
          .order("published_at", { ascending: false })
          .limit(48);

        if (search) {
          query = query.ilike("title", `%${search}%`);
        }

        if (selectedCategory) {
          query = query.eq("category_id", selectedCategory);
        }

        return query;
      })(),

      supabase.rpc("get_user_subscription_tier", {
        target_user: user.id,
      }),
    ]);

  if (categoriesResult.error) {
    console.error(
      "Marketplace categories:",
      categoriesResult.error.message
    );
  }

  if (listingsResult.error) {
    console.error(
      "Marketplace listings:",
      listingsResult.error.message
    );
  }

  if (tierResult.error) {
    console.error(
      "Marketplace subscription tier:",
      tierResult.error.message
    );
  }

  const categories = categoriesResult.data ?? [];
  const listings = listingsResult.data ?? [];

  const tier = tierResult.data;
  const canPublish =
    tier === "premium" || tier === "premium_plus";

  const listingIds = listings.map((listing) => listing.id);

  const sellerIds = [
    ...new Set(listings.map((listing) => listing.seller_id)),
  ];

  const [mediaResult, sellersResult] =
    listingIds.length > 0
      ? await Promise.all([
          supabase
            .from("marketplace_listing_media")
            .select(
              "id,listing_id,media_type,asset_url,thumbnail_url,sort_order"
            )
            .in("listing_id", listingIds)
            .order("sort_order", { ascending: true }),

          supabase
            .from("profiles")
            .select(
              "id,username,display_name,avatar_url,is_verified"
            )
            .in("id", sellerIds),
        ])
      : [
          { data: [], error: null },
          { data: [], error: null },
        ];

  if (mediaResult.error) {
    console.error(
      "Marketplace media:",
      mediaResult.error.message
    );
  }

  if (sellersResult.error) {
    console.error(
      "Marketplace sellers:",
      sellersResult.error.message
    );
  }

  const media = mediaResult.data ?? [];
  const sellers = sellersResult.data ?? [];

  const getMedia = (listingId: string) =>
    media.find(
      (item) =>
        item.listing_id === listingId &&
        item.media_type === "image"
    );

  const getSeller = (sellerId: string) =>
    sellers.find((seller) => seller.id === sellerId);

  const getCategoryName = (categoryId: string | null) =>
    categories.find((category) => category.id === categoryId)?.name;

  return (
    <main className="min-h-screen bg-[#100b10] px-4 py-6 text-white sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1500px]">

        {/* HEADER */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/marketplace"
            className="group flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#d9b66d]/30 bg-[#d9b66d]/10 text-xl text-[#e7c982] transition group-hover:bg-[#d9b66d]/20">
              ◇
            </div>

            <div>
              <p className="text-sm font-black tracking-[0.2em]">
                VICE CITY
              </p>
              <p className="text-[9px] font-semibold tracking-[0.3em] text-[#d9b66d]">
                MARKET SPACE
              </p>
            </div>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/store"
              className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white/70 transition hover:border-[#d9b66d]/40 hover:text-[#e7c982]"
            >
              CITY Store
            </Link>

            {canPublish ? (
              <Link
                href="/marketplace/create"
                className="rounded-xl bg-[#a52d4c] px-4 py-2.5 text-xs font-bold transition hover:bg-[#bd385b]"
              >
                + Publier une annonce
              </Link>
            ) : (
              <Link
                href="/subscriptions"
                className="rounded-xl border border-[#d9b66d]/30 bg-[#d9b66d]/10 px-4 py-2.5 text-xs font-bold text-[#e7c982] transition hover:bg-[#d9b66d]/20"
              >
                Devenir Premium ↗
              </Link>
            )}
          </div>
        </header>

        {/* HERO */}
        <section className="relative isolate overflow-hidden rounded-[30px] border border-[#d9b66d]/20 bg-gradient-to-br from-[#401525] via-[#24121e] to-[#100b10] p-7 sm:p-11 lg:p-14">
          <div className="pointer-events-none absolute -right-28 -top-32 h-[420px] w-[420px] rounded-full bg-[#a52d4c]/20 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-48 right-1/4 h-[350px] w-[350px] rounded-full bg-[#d9b66d]/10 blur-[100px]" />

          <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d9b66d]/25 bg-black/20 px-4 py-2 text-[10px] font-bold tracking-[0.25em] text-[#e7c982]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d9b66d]" />
                LE MARCHÉ DE VICE CITY
              </div>

              <h1 className="mt-7 text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                Découvre.
                <br />
                Trouve.
                <br />
                <span className="text-[#d9b66d]">
                  Connecte-toi.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-sm leading-7 text-white/60 sm:text-base">
                Produits, créations numériques et services :
                découvre ce que les membres de la communauté
                proposent et contacte-les directement.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <span className="rounded-full border border-white/10 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white/75">
                  ◇ Produits
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white/75">
                  ✧ Numérique
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-white/75">
                  ↗ Services
                </span>
                <span className="rounded-full border border-[#d9b66d]/25 bg-[#d9b66d]/10 px-4 py-2.5 text-xs font-semibold text-[#e7c982]">
                  Sans commission
                </span>
              </div>
            </div>

            <div className="hidden min-w-[190px] rounded-2xl border border-white/10 bg-black/20 p-6 backdrop-blur sm:block">
              <p className="text-[10px] font-bold tracking-[0.2em] text-white/40">
                ANNONCES DISPONIBLES
              </p>
              <p className="mt-3 text-5xl font-black text-[#e7c982]">
                {listings.length}
              </p>
              <p className="mt-2 text-xs text-white/45">
                Résultats affichés
              </p>
            </div>
          </div>
        </section>

        {/* PUBLISH ACCESS */}
        <section className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#d9b66d]/15 bg-[#d9b66d]/[0.045] p-5 sm:flex-row sm:items-center sm:px-7">
          <div>
            <p className="text-sm font-bold text-[#e7c982]">
              {canPublish
                ? "Ton espace vendeur est disponible."
                : "Développe ta présence sur VICE CITY."}
            </p>

            <p className="mt-1 text-xs leading-5 text-white/45">
              {canPublish
                ? "Publie tes annonces et échange directement avec les acheteurs."
                : "La publication est réservée aux membres Premium et Premium Plus. La consultation reste ouverte à tous."}
            </p>
          </div>

          {canPublish ? (
            <Link
              href="/marketplace/create"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#a52d4c] px-5 py-3 text-xs font-bold transition hover:bg-[#bd385b]"
            >
              Créer une annonce →
            </Link>
          ) : (
            <Link
              href="/subscriptions"
              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[#d9b66d]/30 px-5 py-3 text-xs font-bold text-[#e7c982] transition hover:bg-[#d9b66d]/10"
            >
              Découvrir Premium →
            </Link>
          )}
        </section>

        {/* MARKETPLACE */}
        <section className="mt-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold tracking-[0.3em] text-[#d9b66d]">
                EXPLORE LA COMMUNAUTÉ
              </p>

              <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                Marketplace<span className="text-[#d9b66d]">.</span>
              </h2>

              <p className="mt-2 text-sm text-white/40">
                Trouve ce que tu recherches auprès des membres CITY.
              </p>
            </div>

            <p className="text-xs text-white/40">
              <span className="font-bold text-[#e7c982]">
                {listings.length}
              </span>{" "}
              annonce(s) affichée(s)
            </p>
          </div>

          {/* SEARCH */}
          <form
            action="/marketplace"
            method="GET"
            className="mt-7 grid gap-3 rounded-2xl border border-white/10 bg-[#1a131b] p-3 sm:grid-cols-[1fr_240px_auto]"
          >
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-[#d9b66d]/60">
                ⌕
              </span>

              <input
                type="search"
                name="q"
                defaultValue={search}
                placeholder="Que recherches-tu ?"
                className="min-h-12 w-full rounded-xl border border-white/10 bg-black/20 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#d9b66d]/50"
              />
            </div>

            <select
              name="category"
              defaultValue={selectedCategory}
              className="min-h-12 rounded-xl border border-white/10 bg-[#211722] px-4 text-sm text-white outline-none transition focus:border-[#d9b66d]/50"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="min-h-12 rounded-xl bg-[#a52d4c] px-7 text-sm font-bold transition hover:bg-[#bd385b]"
            >
              Rechercher
            </button>
          </form>

          {/* ACTIVE FILTERS */}
          {(search || selectedCategory) && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-white/40">
                Filtres actifs :
              </span>

              {search && (
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-white/70">
                  Recherche : {search}
                </span>
              )}

              {selectedCategory && (
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-white/70">
                  Catégorie :{" "}
                  {categories.find(
                    (category) => category.id === selectedCategory
                  )?.name ?? "Sélectionnée"}
                </span>
              )}

              <Link
                href="/marketplace"
                className="ml-1 font-semibold text-[#e7c982] hover:underline"
              >
                Effacer les filtres
              </Link>
            </div>
          )}
        </section>

        {/* LISTINGS */}
        <section className="mt-8">
          {listingsResult.error ? (
            <div className="rounded-[28px] border border-red-400/20 bg-red-400/[0.05] px-6 py-20 text-center">
              <h3 className="text-xl font-black text-white">
                Impossible de charger les annonces
              </h3>
              <p className="mt-3 text-sm text-white/45">
                Une erreur est survenue pendant le chargement du Marketplace.
                Réessaie dans quelques instants.
              </p>
            </div>
          ) : listings.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-white/15 bg-white/[0.025] px-6 py-24 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-[#d9b66d]/20 bg-[#d9b66d]/[0.07] text-4xl text-[#d9b66d]">
                ◇
              </div>

              <h3 className="mt-7 text-2xl font-black">
                Aucune annonce trouvée
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/40">
                Aucune annonce ne correspond à ta recherche pour le moment.
                Essaie d'autres mots-clés ou explore toutes les catégories.
              </p>

              <Link
                href="/marketplace"
                className="mt-7 inline-flex rounded-xl border border-[#d9b66d]/35 px-6 py-3 text-xs font-bold text-[#e7c982] transition hover:bg-[#d9b66d]/10"
              >
                Voir toutes les annonces
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {listings.map((listing) => {
                const itemMedia = getMedia(listing.id);
                const seller = getSeller(listing.seller_id);

                const sellerName =
                  seller?.display_name ||
                  seller?.username ||
                  "Membre CITY";

                const categoryName = getCategoryName(
                  listing.category_id
                );

                return (
                  <Link
                    key={listing.id}
                    href={`/marketplace/${listing.id}`}
                    className="group flex flex-col overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#1a131b] transition duration-300 hover:-translate-y-1 hover:border-[#d9b66d]/35 hover:shadow-[0_24px_70px_rgba(0,0,0,0.35)]"
                  >
                    {/* IMAGE */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#35121f] to-[#171019]">
                      {itemMedia ? (
                        <img
                          src={
                            itemMedia.thumbnail_url ||
                            itemMedia.asset_url
                          }
                          alt={listing.title}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-3 text-[#d9b66d]/35">
                          <span className="text-6xl">◇</span>
                          <span className="text-[9px] font-bold tracking-[0.3em]">
                            VICE CITY
                          </span>
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />

                      <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#e7c982] backdrop-blur">
                        {typeLabels[listing.listing_type] ?? "Annonce"}
                      </span>

                      {listing.price_type === "free" && (
                        <span className="absolute right-3 top-3 rounded-full bg-[#d9b66d] px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-[#171019]">
                          Gratuit
                        </span>
                      )}

                      {listing.city && (
                        <span className="absolute bottom-3 left-3 text-[10px] font-semibold text-white/85">
                          ◉ {listing.city}
                          {listing.country ? `, ${listing.country}` : ""}
                        </span>
                      )}
                    </div>

                    {/* CONTENT */}
                    <div className="flex flex-1 flex-col p-5">
                      {categoryName && (
                        <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#d9b66d]/70">
                          {categoryName}
                        </p>
                      )}

                      <h3 className="line-clamp-2 min-h-12 text-[15px] font-bold leading-6 transition group-hover:text-[#e7c982]">
                        {listing.title}
                      </h3>

                      <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-white/40">
                        {listing.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {listing.condition && (
                          <span className="rounded-full border border-white/[0.07] bg-white/[0.035] px-2.5 py-1 text-[9px] font-medium text-white/50">
                            {conditionLabels[listing.condition] ??
                              listing.condition}
                          </span>
                        )}
                      </div>

                      <div className="mt-auto pt-5">
                        <div className="border-t border-white/[0.08] pt-4">
                          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/30">
                            Prix proposé
                          </p>

                          <p className="mt-1 text-xl font-black text-[#e7c982]">
                            {formatPrice(
                              listing.price_minor === null
                                ? null
                                : Number(listing.price_minor),
                              listing.currency,
                              listing.price_type
                            )}
                          </p>
                        </div>

                        {/* SELLER */}
                        <div className="mt-4 flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            {seller?.avatar_url ? (
                              <img
                                src={seller.avatar_url}
                                alt=""
                                className="h-9 w-9 shrink-0 rounded-full border border-white/10 object-cover"
                              />
                            ) : (
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#a52d4c]/30 bg-[#a52d4c]/20 text-xs font-black text-[#e7c982]">
                                {initials(sellerName)}
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="truncate text-[11px] font-bold text-white/80">
                                {sellerName}
                                {seller?.is_verified ? (
                                  <span className="ml-1 text-[#d9b66d]">
                                    ✓
                                  </span>
                                ) : null}
                              </p>

                              <p className="text-[9px] text-white/35">
                                Vendeur
                              </p>
                            </div>
                          </div>

                          <span className="shrink-0 text-[10px] font-bold text-[#d9b66d] transition group-hover:translate-x-1">
                            Voir →
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-14 overflow-hidden rounded-[24px] border border-[#d9b66d]/15 bg-gradient-to-r from-[#29131e] to-[#171019] p-6 text-center sm:p-8">
          <p className="text-sm font-bold text-[#e7c982]">
            Les échanges restent entre acheteurs et vendeurs.
          </p>

          <p className="mx-auto mt-2 max-w-2xl text-xs leading-6 text-white/40">
            VICE CITY met les membres en relation. Les utilisateurs
            organisent librement leurs échanges par messagerie.
            Aucun paiement, aucune commande, aucune commission
            et aucune gestion de transaction ne sont assurés
            par la plateforme.
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-5 text-[9px] font-bold tracking-[0.2em] text-white/25">
            <span>COMMUNITY</span>
            <span>·</span>
            <span>CONNECTION</span>
            <span>·</span>
            <span>FREEDOM</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
