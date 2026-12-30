import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { StoreExperience } from "@/components/store/StoreExperience";


export default async function StorePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [itemsResult, inventoryResult, equippedResult] = await Promise.all([
    supabaseAdmin
      .from("city_store_items")
      .select("id,slug,item_type,name,description,asset_url,preview_url,price_vcoins,is_featured,is_default,metadata")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    supabaseAdmin
      .from("city_store_inventory")
      .select("id,item_id")
      .eq("user_id", user.id),
    supabaseAdmin
      .from("city_store_equipped")
      .select("slot,inventory_id")
      .eq("user_id", user.id)
  ]);

  return (
    <StoreExperience
      items={itemsResult.data ?? []}
      inventory={inventoryResult.data ?? []}
      equipped={equippedResult.data ?? []}
    />
  );
}


