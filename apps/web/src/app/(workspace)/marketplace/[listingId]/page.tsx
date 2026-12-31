
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{
    listingId: string;
  }>;
  searchParams?: Promise<{
    contactError?: string;
  }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const conditionLabels: Record<string, string> = {
  new: "Neuf",
  like_new: "Comme neuf",
  good: "Bon état",
  used: "Occasion",
  not_applicable: "Non applicable",
};

const typeLabels: Record<string, string> = {
  physical: "Produit physique",
  digital: "Produit numérique",
  service: "Service",
};

const statusLabels: Record<string, string> = {
  draft: "Brouillon",
  pending_review: "En attente de validation",
  published: "En ligne",
  reserved: "Réservé",
  sold: "Vendu",
  rejected: "Refusé",
  archived: "Archivé",
  removed: "Retiré",
};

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
    return `${(price / 100).toFixed(2)} ${safeCurrency}`;
  }
}

function initials(name: string) {
  return name.trim().charAt(0).toUpperCase() || "C";
}

function formatDate(value: string | null) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default async function MarketplaceListingPage({
  params,
  searchParams,
}: PageProps) {
  const { listingId } = await params;
  const query = searchParams ? await searchParams : {};
  const contactError = query.contactError === "1";

  if (!UUID_REGEX.test(listingId)) {
    notFound();
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return (
      <main className="min-h-screen bg-[#100b10] px-4 py-20 text-white sm:px-6">
        <div className="mx-auto max-w-2xl rounded-[30px] border border-[#d9b66d]/20 bg-gradient-to-br from-[#35121f] to-[#100b10] p-8 text-center sm:p-14">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#d9b66d]/30 bg-[#d9b66d]/10 text-3xl text-[#e7c982]">
            ◇
          </div>

          <p className="mt-7 text-xs font-bold tracking-[0.3em] text-[#d9b66d]">
            VICE CITY / MARKET SPACE
          </p>

          <h1 className="mt-4 text-3xl font-black">
            Connecte-toi pour continuer.
          </h1>

          <p className="mt-4 text-sm leading-7 text-white/50">
            Connecte-toi à ton compte pour consulter les annonces
            et contacter les membres de la communauté.
          </p>

          <Link
            href="/login"
            className="mt-8 inline-flex rounded-xl bg-[#a52d4c] px-7 py-4 text-sm font-bold transition hover:bg-[#bd385b]"
          >
            Se connecter →
          </Link>
        </div>
      </main>
    );
  }

  const { data: listing, error: listingError } = await supabase
    .from("marketplace_listings")
    .select(
      "id,seller_id,category_id,title,description,listing_type,condition,price_type,price_minor,currency,city,country,status,quantity_available,published_at,created_at,updated_at"
    )
    .eq("id", listingId)
    .maybeSingle();

  if (listingError) {
    console.error(
      "Marketplace listing detail:",
      listingError.message
    );
  }

  if (!listing) {
    notFound();
  }

  const isOwner = listing.seller_id === user.id;

  if (listing.status !== "published" && !isOwner) {
    notFound();
  }

  const [mediaResult, sellerResult, categoryResult] =
    await Promise.all([
      supabase
        .from("marketplace_listing_media")
        .select(
          "id,listing_id,media_type,asset_url,thumbnail_url,sort_order"
        )
        .eq("listing_id", listing.id)
        .order("sort_order", { ascending: true }),

      supabase
        .from("profiles")
        .select(
          "id,username,display_name,avatar_url,is_verified,biography"
        )
        .eq("id", listing.seller_id)
        .maybeSingle(),

      listing.category_id
        ? supabase
            .from("marketplace_categories")
            .select("id,name,slug")
            .eq("id", listing.category_id)
            .maybeSingle()
        : Promise.resolve({
            data: null,
            error: null,
          }),
    ]);

  if (mediaResult.error) {
    console.error(
      "Marketplace listing media:",
      mediaResult.error.message
    );
  }

  if (sellerResult.error) {
    console.error(
      "Marketplace listing seller:",
      sellerResult.error.message
    );
  }

  if (categoryResult.error) {
    console.error(
      "Marketplace listing category:",
      categoryResult.error.message
    );
  }

  const media = mediaResult.data ?? [];
  const seller = sellerResult.data;

  const images = media.filter(
    (item) => item.media_type === "image"
  );

  const videos = media.filter(
    (item) => item.media_type === "video"
  );

  const sellerName =
    seller?.display_name ||
    seller?.username ||
    "Membre CITY";

  const price = formatPrice(
    listing.price_minor === null
      ? null
      : Number(listing.price_minor),
    listing.currency,
    listing.price_type
  );

  const publishedDate = formatDate(
    listing.published_at || listing.created_at
  );

  const canContactSeller =
    !isOwner && listing.status === "published";

  const statusLabel =
    statusLabels[listing.status] ?? listing.status;

  const listingIdForAction = listing.id;
  const sellerIdForAction = listing.seller_id;

  async function contactSeller() {
    "use server";

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect("/login");
    }

    // Vérifier à nouveau l'annonce avant de contacter le vendeur.
    const { data: currentListing, error: listingError } =
      await supabase
        .from("marketplace_listings")
        .select("id,seller_id,status")
        .eq("id", listingIdForAction)
        .maybeSingle();

    if (
      listingError ||
      !currentListing ||
      currentListing.status !== "published" ||
      currentListing.seller_id !== sellerIdForAction ||
      currentListing.seller_id === user.id
    ) {
      redirect(`/marketplace/${listingIdForAction}?contactError=1`);
    }

    // Créer ou récupérer la conversation privée existante.
    const { data: conversationId, error } = await supabase.rpc(
      "get_or_create_direct_conversation",
      {
        target_user: currentListing.seller_id,
      }
    );

    if (error || !conversationId) {
      console.error(
        "Marketplace contact error:",
        error?.message
      );

      redirect(`/marketplace/${listingIdForAction}?contactError=1`);
    }

    redirect(`/messages/${conversationId}`);
  }

  return (
    <main className="min-h-screen bg-[#100b10] px-4 py-6 text-white sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1400px]">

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

          <Link
            href="/store"
            className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white/70 transition hover:border-[#d9b66d]/40 hover:text-[#e7c982]"
          >
            CITY Store
          </Link>
        </header>

        {/* BREADCRUMB */}
        <div className="mb-7 flex flex-wrap items-center gap-2 text-xs text-white/35">
          <Link
            href="/marketplace"
            className="transition hover:text-[#e7c982]"
          >
            Marketplace
          </Link>
          <span>/</span>
          <span className="max-w-[220px] truncate text-white/65">
            {listing.title}
          </span>
        </div>

        {/* OWNER STATUS */}
        {isOwner && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d9b66d]/20 bg-[#d9b66d]/[0.06] p-4">
            <div>
              <p className="text-sm font-bold text-[#e7c982]">
                Tu consultes ta propre annonce.
              </p>
              <p className="mt-1 text-xs text-white/45">
                Statut actuel : {statusLabel}
              </p>
            </div>

            <span className="rounded-full border border-[#d9b66d]/25 px-3 py-1.5 text-[10px] font-bold text-[#e7c982]">
              {statusLabel}
            </span>
          </div>
        )}

        {/* MAIN CONTENT */}
        <div className="grid gap-8 lg:grid-cols-[1fr_390px] lg:items-start">

          {/* LEFT */}
          <div className="min-w-0">

            {/* GALLERY */}
            <section className="overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#1a131b]">
              {images.length > 0 ? (
                <div className="grid gap-2 p-2 sm:grid-cols-2">
                  {images.map((image, index) => (
                    <div
                      key={image.id}
                      className={`relative overflow-hidden rounded-2xl bg-[#241722] ${
                        index === 0
                          ? "aspect-[4/3] sm:row-span-2 sm:aspect-auto"
                          : "aspect-[4/3]"
                      }`}
                    >
                      <img
                        src={image.asset_url}
                        alt={`${listing.title} - photo ${index + 1}`}
                        className="h-full w-full object-cover transition duration-700 hover:scale-105"
                      />

                      {index === 0 && (
                        <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#e7c982] backdrop-blur">
                          Annonce VICE CITY
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex aspect-[16/9] flex-col items-center justify-center bg-gradient-to-br from-[#35121f] via-[#241722] to-[#100b10] text-[#d9b66d]/40">
                  <span className="text-8xl">◇</span>
                  <p className="mt-5 text-[10px] font-bold tracking-[0.3em]">
                    VICE CITY
                  </p>
                  <p className="mt-2 text-xs text-white/30">
                    Aucune photo disponible
                  </p>
                </div>
              )}
            </section>

            {/* VIDEOS */}
            {videos.length > 0 && (
              <section className="mt-5 grid gap-4 sm:grid-cols-2">
                {videos.map((video) => (
                  <div
                    key={video.id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#1a131b] p-2"
                  >
                    <video
                      src={video.asset_url}
                      poster={video.thumbnail_url || undefined}
                      controls
                      playsInline
                      className="aspect-video w-full rounded-xl bg-black object-cover"
                    />
                  </div>
                ))}
              </section>
            )}

            {/* DESCRIPTION */}
            <section className="mt-7 rounded-[26px] border border-white/[0.08] bg-[#1a131b] p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#d9b66d]/25 bg-[#d9b66d]/[0.07] px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#e7c982]">
                  {typeLabels[listing.listing_type] ?? "Annonce"}
                </span>

                {categoryResult.data?.name && (
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[9px] font-semibold text-white/55">
                    {categoryResult.data.name}
                  </span>
                )}

                {listing.condition && (
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[9px] font-semibold text-white/55">
                    {conditionLabels[listing.condition] ??
                      listing.condition}
                  </span>
                )}
              </div>

              <h1 className="mt-6 text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {listing.title}
              </h1>

              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/40">
                {publishedDate && (
                  <span>
                    Publié le {publishedDate}
                  </span>
                )}

                {listing.city && (
                  <span>
                    ◉ {listing.city}
                    {listing.country ? `, ${listing.country}` : ""}
                  </span>
                )}
              </div>

              <div className="my-7 h-px bg-white/[0.08]" />

              <h2 className="text-sm font-bold tracking-wide text-[#e7c982]">
                Description
              </h2>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-white/65">
                {listing.description || "Aucune description fournie."}
              </p>
            </section>

            {/* DETAILS */}
            <section className="mt-5 rounded-[26px] border border-white/[0.08] bg-[#1a131b] p-6 sm:p-8">
              <p className="text-[10px] font-bold tracking-[0.25em] text-[#d9b66d]">
                INFORMATIONS
              </p>

              <h2 className="mt-2 text-2xl font-black">
                Détails de l'annonce
              </h2>

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
                    Type d'annonce
                  </p>
                  <p className="mt-2 text-sm font-bold text-white/85">
                    {typeLabels[listing.listing_type] ?? "Annonce"}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
                    État
                  </p>
                  <p className="mt-2 text-sm font-bold text-white/85">
                    {listing.condition
                      ? conditionLabels[listing.condition] ??
                        listing.condition
                      : "Non renseigné"}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
                    Localisation
                  </p>
                  <p className="mt-2 text-sm font-bold text-white/85">
                    {[listing.city, listing.country]
                      .filter(Boolean)
                      .join(", ") || "Non renseignée"}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
                    Disponibilité indiquée
                  </p>
                  <p className="mt-2 text-sm font-bold text-white/85">
                    {listing.quantity_available ?? "Non renseignée"}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="space-y-5 lg:sticky lg:top-6">

            {/* PRICE */}
            <section className="rounded-[26px] border border-[#d9b66d]/20 bg-gradient-to-br from-[#351522] via-[#21131d] to-[#171019] p-6">
              <p className="text-[10px] font-bold tracking-[0.25em] text-[#d9b66d]">
                PRIX PROPOSÉ
              </p>

              {contactError && (
                <div className="mt-4 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-xs leading-6 text-red-300">
                  Impossible de démarrer cette conversation.
                  Vérifie que le vendeur possède un compte actif et
                  qu'aucun blocage ne vous empêche de communiquer.
                </div>
              )}

              <p className="mt-4 text-4xl font-black tracking-tight text-[#e7c982]">
                {price}
              </p>

              {listing.price_type === "negotiable" && (
                <p className="mt-3 text-xs text-white/45">
                  Le prix peut être discuté directement avec le vendeur.
                </p>
              )}

              <div className="my-6 h-px bg-white/10" />

              {canContactSeller ? (
                <form action={contactSeller}>
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#a52d4c] px-5 py-4 text-sm font-black transition hover:bg-[#bd385b] hover:shadow-[0_10px_35px_rgba(165,45,76,0.25)]"
                  >
                    <span>✉</span>
                    Contacter le vendeur
                    <span>→</span>
                  </button>
                </form>
              ) : isOwner ? (
                <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-4 text-center text-xs font-semibold text-white/50">
                  Tu es le propriétaire de cette annonce.
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-4 text-center text-xs font-semibold text-white/50">
                  Cette annonce n'est pas disponible.
                </div>
              )}

              <p className="mt-4 text-center text-[10px] leading-5 text-white/35">
                Contact direct entre membres.
                Aucun paiement n'est effectué sur VICE CITY.
              </p>
            </section>

            {/* SELLER */}
            <section className="rounded-[26px] border border-white/[0.08] bg-[#1a131b] p-6">
              <p className="text-[10px] font-bold tracking-[0.25em] text-[#d9b66d]">
                À PROPOS DU VENDEUR
              </p>

              <div className="mt-6 flex items-center gap-4">
                {seller?.avatar_url ? (
                  <img
                    src={seller.avatar_url}
                    alt=""
                    className="h-16 w-16 rounded-2xl border border-[#d9b66d]/20 object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#a52d4c]/30 bg-[#a52d4c]/20 text-xl font-black text-[#e7c982]">
                    {initials(sellerName)}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="break-words text-base font-black text-white">
                    {sellerName}
                    {seller?.is_verified && (
                      <span className="ml-1.5 text-[#d9b66d]">
                        ✓
                      </span>
                    )}
                  </p>

                  {seller?.username && (
                    <p className="mt-1 text-xs text-white/40">
                      @{seller.username}
                    </p>
                  )}

                  {seller?.is_verified && (
                    <p className="mt-2 text-[9px] font-bold uppercase tracking-wider text-[#d9b66d]">
                      Membre vérifié
                    </p>
                  )}
                </div>
              </div>

              {seller?.biography && (
                <p className="mt-5 border-t border-white/[0.07] pt-5 text-xs leading-6 text-white/50">
                  {seller.biography}
                </p>
              )}

              {seller?.username && (
                <Link
                  href={`/profile/${encodeURIComponent(seller.username)}`}
                  className="mt-5 flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 text-xs font-bold text-white/70 transition hover:border-[#d9b66d]/35 hover:text-[#e7c982]"
                >
                  Voir le profil →
                </Link>
              )}
            </section>

            {/* TRUST */}
            <section className="rounded-[26px] border border-[#d9b66d]/15 bg-[#d9b66d]/[0.045] p-6">
              <div className="flex items-center gap-3">
                <span className="text-xl text-[#d9b66d]">◇</span>
                <p className="text-sm font-bold text-[#e7c982]">
                  Échanges entre membres
                </p>
              </div>

              <p className="mt-3 text-xs leading-6 text-white/45">
                Contacte directement le vendeur pour discuter
                des modalités. VICE CITY ne collecte aucun paiement,
                ne passe aucune commande et ne prélève aucune commission.
              </p>
            </section>

            <Link
              href="/marketplace"
              className="flex w-full items-center justify-center rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-white/50 transition hover:border-[#d9b66d]/30 hover:text-[#e7c982]"
            >
              ← Retour au Marketplace
            </Link>
          </aside>
        </div>

        {/* FOOTER */}
        <footer className="mt-14 border-t border-white/[0.07] py-8 text-center">
          <p className="text-[10px] font-bold tracking-[0.3em] text-[#d9b66d]/60">
            VICE CITY / MARKET SPACE
          </p>
          <p className="mt-3 text-[10px] text-white/30">
            Community · Connection · Freedom
          </p>
        </footer>
      </div>
    </main>
  );
}
