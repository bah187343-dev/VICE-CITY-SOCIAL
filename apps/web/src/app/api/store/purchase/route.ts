import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const body = await request.json();
    const itemId = body?.itemId;
    const idempotencyKey = body?.idempotencyKey;

    if (
      typeof itemId !== "string" ||
      !UUID_PATTERN.test(itemId) ||
      typeof idempotencyKey !== "string" ||
      idempotencyKey.length < 8 ||
      idempotencyKey.length > 120
    ) {
      return NextResponse.json({ error: "Invalid purchase request." }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin.rpc("purchase_city_store_item", {
      target_user: user.id,
      target_item_id: itemId,
      target_idempotency_key: idempotencyKey
    });

    if (error) {
      const message = error.message || "Purchase failed.";
      const status = /insufficient available/i.test(message) ? 409 : 400;
      return NextResponse.json({ error: message }, { status });
    }

    return NextResponse.json({ success: true, inventoryId: data });
  } catch {
    return NextResponse.json({ error: "Unable to process the purchase." }, { status: 500 });
  }
}
