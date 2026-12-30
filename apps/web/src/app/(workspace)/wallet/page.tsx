import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { WalletExperience } from "@/components/store/WalletExperience";


export default async function WalletPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [walletResult, transactionsResult] = await Promise.all([
    supabaseAdmin
      .from("wallets")
      .select("purchased_balance,earned_balance,reserved_purchased,reserved_earned")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabaseAdmin
      .from("wallet_transactions")
      .select("idempotency_key,transaction_type,purchased_delta,earned_delta,description,created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30)
  ]);

  return (
    <WalletExperience
      wallet={walletResult.data ?? null}
      transactions={transactionsResult.data ?? []}
    />
  );
}

