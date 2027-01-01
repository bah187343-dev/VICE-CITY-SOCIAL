"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const supabase = createClient();
  const [allowed, setAllowed] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;

    async function verifyAccess() {
      const { data: auth } = await supabase.auth.getUser();

      if (!auth.user) {
        router.replace("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", auth.user.id)
        .maybeSingle();

      if (!active) return;

      if (!profile || !["admin", "super_admin"].includes(profile.role)) {
        router.replace("/feed");
        return;
      }

      setAllowed(true);
      setChecking(false);
    }

    void verifyAccess();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  if (checking || !allowed) {
    return (
      <main style={{ minHeight: "60vh", display: "grid", placeItems: "center", color: "var(--text-muted,#718078)" }}>
        Vérification des accès administrateur...
      </main>
    );
  }

  return <>{children}</>;
}