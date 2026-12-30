import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { StoreExperience } from "@/components/store/StoreExperience";


export default async function StoreItemPage({
  params
}: {
  params: Promise<{ itemId: string }>;
}) {
  const { itemId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(itemId);

  let itemQuery = supabaseAdmin
    .from("city_store_items")
    .select("id,slug,item_type,name,description,asset_url,preview_url,price_vcoins,is_featured,is_default,metadata")
    .eq("is_active", true);

  itemQuery = isUuid ? itemQuery.eq("id", itemId) : itemQuery.eq("slug", itemId);

  const [itemResult, inventoryResult, equippedResult] = await Promise.all([
    itemQuery.maybeSingle(),
    supabaseAdmin.from("city_store_inventory").select("id,item_id").eq("user_id", user.id),
    supabaseAdmin.from("city_store_equipped").select("slot,inventory_id").eq("user_id", user.id)
  ]);

  return (
    <StoreExperience
      items={[]}
      inventory={inventoryResult.data ?? []}
      equipped={equippedResult.data ?? []}
      detailItem={itemResult.data ?? null}
    />
  );
}

