
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { StoreExperience } from "@/components/store/StoreExperience";


type PageProps = {
  params: Promise<{
    itemId: string;
  }>;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function StoreItemPage({ params }: PageProps) {
  const { itemId } = await params;

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const itemQuery = supabaseAdmin
    .from("city_store_items")
    .select(
      "id,slug,item_type,name,description,asset_url,preview_url,price_vcoins,is_featured,is_default,metadata"
    )
    .eq("is_active", true);

  const itemResult = UUID_REGEX.test(itemId)
    ? await itemQuery.eq("id", itemId).maybeSingle()
    : await itemQuery.eq("slug", itemId).maybeSingle();

  if (itemResult.error) {
    console.error(
      "CITY Store item detail error:",
      itemResult.error.message
    );
  }

  const [inventoryResult, equippedResult] = await Promise.all([
    supabaseAdmin
      .from("city_store_inventory")
      .select("id,item_id")
      .eq("user_id", user.id),

    supabaseAdmin
      .from("city_store_equipped")
      .select("slot,inventory_id")
      .eq("user_id", user.id),
  ]);

  if (inventoryResult.error) {
    console.error(
      "CITY Store inventory error:",
      inventoryResult.error.message
    );
  }

  if (equippedResult.error) {
    console.error(
      "CITY Store equipped items error:",
      equippedResult.error.message
    );
  }

  return (
    <StoreExperience
      items={[]}
      inventory={inventoryResult.data ?? []}
      equipped={equippedResult.data ?? []}
      detailItem={itemResult.data ?? undefined}
    />
  );
}

