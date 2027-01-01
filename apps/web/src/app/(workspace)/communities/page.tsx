"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Plus, Users, ShieldCheck, Lock, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import "./communities.css";

type Community = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  avatar_url: string | null;
  cover_url: string | null;
  owner_id: string;
  visibility: "public" | "private" | "secret";
  membership_type: "free" | "paid";
  membership_price: number;
  requires_approval: boolean;
  is_verified: boolean;
  created_at: string;
};

type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
};

export default function CommunitiesPage() {
  const supabase = useMemo(() => createClient(), []);
  const { locale } = useLanguage();
  const fr = locale === "fr";

  const [communities, setCommunities] = useState<Community[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [myIds, setMyIds] = useState<string[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "mine" | "free" | "paid">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data: auth } = await supabase.auth.getUser();
    const currentUserId = auth.user?.id ?? null;
    setUserId(currentUserId);

    const { data, error: queryError } = await supabase
      .from("communities")
      .select("id,name,slug,description,avatar_url,cover_url,owner_id,visibility,membership_type,membership_price,requires_approval,is_verified,created_at")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (queryError) {
      setError(fr ? "Impossible de charger les communautés." : "Не удалось загрузить сообщества.");
      setLoading(false);
      return;
    }

    const rows = (data ?? []) as Community[];
    setCommunities(rows);

    const ids = rows.map((item) => item.id);
    const ownerIds = [...new Set(rows.map((item) => item.owner_id))];

    if (ownerIds.length) {
      const { data: ownerRows } = await supabase
        .from("profiles")
        .select("id,username,display_name,avatar_url")
        .in("id", ownerIds);

      const map: Record<string, Profile> = {};
      (ownerRows ?? []).forEach((profile: Profile) => {
        map[profile.id] = profile as Profile;
      });
      setProfiles(map);
    } else {
      setProfiles({});
    }

    if (ids.length) {
      const { data: memberRows } = await supabase
        .from("community_members")
        .select("community_id,user_id")
        .in("community_id", ids)
        .eq("membership_status", "active");

      const countMap: Record<string, number> = {};
      (memberRows ?? []).forEach((member: { user_id: string; community_id: string; membership_status: string }) => {
        countMap[member.community_id] = (countMap[member.community_id] ?? 0) + 1;
      });
      setCounts(countMap);

      setMyIds(currentUserId
        ? (memberRows ?? []).filter((member: { user_id: string; community_id: string; membership_status: string }) => member.user_id === currentUserId).map((member: { user_id: string; community_id: string; membership_status: string }) => member.community_id)
        : []);
    } else {
      setCounts({});
      setMyIds([]);
    }

    setLoading(false);
  }, [supabase, fr]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [load]);

  const visible = communities.filter((community) => {
    const term = search.trim().toLowerCase();
    const matchesSearch = !term ||
      community.name.toLowerCase().includes(term) ||
      (community.description ?? "").toLowerCase().includes(term);

    const matchesFilter =
      filter === "all" ||
      (filter === "mine" && myIds.includes(community.id)) ||
      (filter === "free" && community.membership_type === "free") ||
      (filter === "paid" && community.membership_type === "paid");

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="vc-communities">
      <section className="vc-community-hero">
        <div className="vc-community-hero-text">
          <span className="vc-community-eyebrow"><Sparkles size={14} /> VICE CITY COMMUNITY</span>
          <h1>{fr ? "Trouve ton cercle." : "Найди свой круг."}</h1>
          <p>{fr
            ? "Des espaces pour partager tes passions, rencontrer des personnes et construire quelque chose ensemble."
            : "Пространства для общения, новых знакомств и общих интересов."}</p>
          <div className="vc-community-hero-actions">
            <Link href="/communities/create" className="vc-community-primary">
              <Plus size={18} /> {fr ? "Créer une communauté" : "Создать сообщество"}
            </Link>
            <span className="vc-community-hero-note">
              <ShieldCheck size={15} /> {fr ? "Tes règles, ton espace" : "Твои правила, твоё пространство"}
            </span>
          </div>
        </div>
        <div className="vc-community-hero-art" aria-hidden="true">
          <div className="vc-community-orbit orbit-one" />
          <div className="vc-community-orbit orbit-two" />
          <div className="vc-community-art-core"><Users size={52} /></div>
          <span className="vc-community-art-spark spark-one">✦</span>
          <span className="vc-community-art-spark spark-two">✧</span>
        </div>
      </section>

      <section className="vc-community-toolbar">
        <div className="vc-community-search">
          <Search size={19} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={fr ? "Rechercher une communauté..." : "Поиск сообщества..."}
          />
        </div>
        <div className="vc-community-filters">
          {([
            ["all", fr ? "Toutes" : "Все"],
            ["mine", fr ? "Mes communautés" : "Мои сообщества"],
            ["free", fr ? "Gratuites" : "Бесплатные"],
            ["paid", fr ? "Premium" : "Платные"],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={filter === value ? "active" : ""}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="vc-community-section">
        <div className="vc-community-section-heading">
          <div>
            <span className="vc-community-kicker">{fr ? "DÉCOUVERTE" : "ОТКРЫТИЯ"}</span>
            <h2>{fr ? "Explore les communautés" : "Исследуй сообщества"}</h2>
          </div>
          <span className="vc-community-total">{visible.length} {fr ? "espaces" : "сообществ"}</span>
        </div>

        {error && <div className="vc-community-state error">{error}</div>}
        {loading && <div className="vc-community-state">{fr ? "Chargement des communautés..." : "Загрузка сообществ..."}</div>}

        {!loading && !error && visible.length === 0 && (
          <div className="vc-community-empty">
            <div className="vc-community-empty-icon"><Users size={30} /></div>
            <h3>{fr ? "Aucune communauté trouvée" : "Сообщества не найдены"}</h3>
            <p>{fr ? "Essaie une autre recherche ou crée ton propre espace." : "Попробуй другой запрос или создай своё пространство."}</p>
            <Link href="/communities/create" className="vc-community-primary">
              <Plus size={17} /> {fr ? "Créer une communauté" : "Создать сообщество"}
            </Link>
          </div>
        )}

        <div className="vc-community-grid">
          {visible.map((community) => {
            const owner = profiles[community.owner_id];
            const joined = myIds.includes(community.id);
            return (
              <article className="vc-community-card" key={community.id}>
                <Link href={`/communities/${community.id}`} className="vc-community-card-cover">
                  {community.cover_url
                    ? <img src={community.cover_url} alt="" />
                    : <div className="vc-community-cover-placeholder"><span>V</span><i>✦</i></div>}
                  <span className={`vc-community-visibility ${community.visibility}`}>
                    {community.visibility === "public" ? (fr ? "Publique" : "Открытое")
                      : community.visibility === "private" ? (fr ? "Privée" : "Закрытое")
                      : (fr ? "Secrète" : "Секретное")}
                  </span>
                </Link>
                <div className="vc-community-card-content">
                  <div className="vc-community-card-avatar">
                    {community.avatar_url
                      ? <img src={community.avatar_url} alt="" />
                      : <span>{community.name.slice(0, 1).toUpperCase()}</span>}
                  </div>
                  <div className="vc-community-card-title-row">
                    <Link href={`/communities/${community.id}`} className="vc-community-card-title">
                      {community.name}
                    </Link>
                    {community.is_verified && <ShieldCheck size={17} className="vc-community-verified" />}
                  </div>
                  <p className="vc-community-card-description">
                    {community.description || (fr ? "Une communauté VICE CITY." : "Сообщество VICE CITY.")}
                  </p>
                  <div className="vc-community-card-meta">
                    <span><Users size={15} /> {counts[community.id] ?? 0}</span>
                    <span className={community.membership_type === "paid" ? "paid" : "free"}>
                      {community.membership_type === "paid"
                        ? `${community.membership_price.toLocaleString()} V-Coins`
                        : (fr ? "Gratuite" : "Бесплатно")}
                    </span>
                  </div>
                  <div className="vc-community-card-footer">
                    <span className="vc-community-owner">
                      {fr ? "Par" : "От"} {owner?.display_name || owner?.username || "VICE CITY"}
                    </span>
                    <Link href={`/communities/${community.id}`} className="vc-community-open">
                      {joined ? (fr ? "Ouvrir" : "Открыть") : (fr ? "Découvrir" : "Подробнее")}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      {!userId && <p className="vc-community-login-hint">{fr ? "Connecte-toi pour rejoindre une communauté." : "Войди, чтобы вступать в сообщества."}</p>}
    </main>
  );
}