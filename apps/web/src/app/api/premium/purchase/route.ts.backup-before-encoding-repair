import { NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient as createSupabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonResponse(
  body: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}

export async function POST(request: Request) {
  try {
    // Protection contre les requêtes cross-origin.
    const origin = request.headers.get("origin");

    if (origin && origin !== new URL(request.url).origin) {
      return jsonResponse(
        { success: false, error: "Requête non autorisée." },
        403
      );
    }

    // Vérification de la session réelle côté serveur.
    const supabase = await createSupabaseServer();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return jsonResponse(
        { success: false, error: "Connecte-toi pour acheter Premium." },
        401
      );
    }

    // Validation de la clé d'idempotence fournie par le client.
    const body = await request.json().catch(() => null);

    const idempotencyKey =
      body && typeof body.idempotencyKey === "string"
        ? body.idempotencyKey
        : "";

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!uuidPattern.test(idempotencyKey)) {
      return jsonResponse(
        { success: false, error: "Clé de transaction invalide." },
        400
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      console.error("[premium/purchase] Configuration serveur manquante.");

      return jsonResponse(
        { success: false, error: "Service Premium temporairement indisponible." },
        503
      );
    }

    // Client privilégié exclusivement côté serveur.
    const admin = createSupabaseAdmin(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
          detectSessionInUrl: false,
        },
      }
    );

    // L'identifiant utilisateur vient exclusivement de la session vérifiée.
    const { data: subscriptionId, error: purchaseError } =
      await admin.rpc("purchase_premium_subscription", {
        target_user: user.id,
        target_idempotency_key: idempotencyKey,
      });

    if (purchaseError) {
      console.error("[premium/purchase] Échec RPC :", {
        code: purchaseError.code,
      });

      const message = purchaseError.message.toLowerCase();

      if (
        message.includes("insufficient") ||
        message.includes("insuffisant") ||
        message.includes("insufficient_balance")
      ) {
        return jsonResponse(
          {
            success: false,
            code: "INSUFFICIENT_BALANCE",
            error: "Ton solde de V-Coins est insuffisant.",
          },
          409
        );
      }

      return jsonResponse(
        {
          success: false,
          code: "PREMIUM_PURCHASE_FAILED",
          error: "L'achat Premium n'a pas pu être effectué.",
        },
        500
      );
    }

    if (typeof subscriptionId !== "string" || !subscriptionId) {
      return jsonResponse(
        { success: false, error: "Réponse invalide du service Premium." },
        502
      );
    }

    return jsonResponse({
      success: true,
      subscriptionId,
      message: "VICE CITY PREMIUM activé avec succès.",
    });
  } catch (error) {
    console.error("[premium/purchase] Erreur serveur :", error);

    return jsonResponse(
      { success: false, error: "Une erreur interne est survenue." },
      500
    );
  }
}