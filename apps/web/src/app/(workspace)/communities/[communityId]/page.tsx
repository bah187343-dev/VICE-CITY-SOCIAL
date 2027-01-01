"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Users, ShieldCheck, Lock, Crown, Check, X, Settings2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import "../communities.css";

type Community = {
  id: string; name: string; slug: string; description: string | null;
  avatar_url: string | null; cover_url: string | null; owner_id: string;
  visibility: "public" | "private" | "secret"; membership_type: "free" | "paid";
  membership_price: number; requires_approval: boolean; allow_member_posts: boolean;
  max_members: number | null; is_verified: boolean; created_at: string;
};
type Member = { community_id: string; user_id: string; member_role: string; membership_status: string; joined_at: string };
type Profile = { id: string; username: string | null; display_name: string | null; avatar_url: string | null };
type JoinRequest = { id: string; user_id: string; message: string | null; created_at: string };

export default function CommunityDetailPage() {
  const params = useParams<{ communityId: string }>();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const { locale } = useLanguage();
  const fr = locale === "fr";

  const [community, setCommunity] = useState<Community | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [requests, setRequests] = useState<JoinRequest[]>([]);
  const [isMember, setIsMember] = useState(false);
  const [isManager, setIsManager] = useState(false);
  const [pendingRequest, setPendingRequest] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const { data: auth } = await supabase.auth.getUser();
    const currentUser = auth.user?.id ?? null;
    setUserId(currentUser);

    const { data: row, error: communityError } = await supabase
      .from("communities").select("*").eq("id", params.communityId).eq("is_active", true).maybeSingle();

    if (communityError || !row) {
      setCommunity(null);
      setError(fr ? "Communauté introuvable ou accès non autorisé." : "Сообщество не найдено или доступ запрещён.");
      setLoading(false);
      return;
    }

    const item = row as Community;
    setCommunity(item);

    const { data: memberRows } = await supabase.from("community_members")
      .select("community_id,user_id,member_role,membership_status,joined_at")
      .eq("community_id", item.id).eq("membership_status", "active");

    const memberList = (memberRows ?? []) as Member[];
    setMembers(memberList);
    const member = currentUser ? memberList.some((entry) => entry.user_id === currentUser) : false;
    const manager = currentUser ? await supabase.rpc("can_manage_community", {
      target_community: item.id, target_user: currentUser
    }) : { data: false };
    setIsMember(member);
    setIsManager(Boolean(manager.data));

    const profileIds = [...new Set([item.owner_id, ...memberList.map((entry) => entry.user_id)])];
    if (profileIds.length) {
      const { data: profileRows } = await supabase.from("profiles")
        .select("id,username,display_name,avatar_url").in("id", profileIds);
      const map: Record<string, Profile> = {};
      (profileRows ?? []).forEach((profile: Profile) => { map[profile.id] = profile as Profile; });
      setProfiles(map);
    }

    if (currentUser && !member) {
      const { data: ownRequest } = await supabase.from("community_join_requests")
        .select("id").eq("community_id", item.id).eq("user_id", currentUser).eq("status", "pending").maybeSingle();
      setPendingRequest(Boolean(ownRequest));
    } else {
      setPendingRequest(false);
    }

    if (currentUser && manager.data) {
      const { data: requestRows } = await supabase.from("community_join_requests")
        .select("id,user_id,message,created_at")
        .eq("community_id", item.id).eq("status", "pending").order("created_at", { ascending: true });
      setRequests((requestRows ?? []) as JoinRequest[]);
    } else {
      setRequests([]);
    }

    setLoading(false);
  }, [supabase, params.communityId, fr]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [load]);

  async function join() {
    if (!community) return;
    if (!userId) { router.push("/login"); return; }
    if (community.membership_type === "paid") return;
    setBusy(true);
    setError("");
    const { error: rpcError } = await supabase.rpc("request_community_join", {
      target_community: community.id,
      request_message: message.trim() || null,
    });
    if (rpcError) setError(rpcError.message);
    else {
      setMessage("");
      await load();
    }
    setBusy(false);
  }

  async function review(requestId: string, approve: boolean) {
    setBusy(true);
    const { error: rpcError } = await supabase.rpc("review_community_join_request", {
      target_request: requestId,
      approve,
    });
    if (rpcError) setError(rpcError.message);
    else await load();
    setBusy(false);
  }

  async function removeMember(memberId: string) {
    if (!community || !window.confirm(fr ? "Retirer ce membre ?" : "Удалить этого участника?")) return;
    setBusy(true);
    const { error: deleteError } = await supabase.from("community_members")
      .delete().eq("community_id", community.id).eq("user_id", memberId);
    if (deleteError) setError(deleteError.message);
    else await load();
    setBusy(false);
  }

  if (loading) return <main className="vc-communities"><div className="vc-community-state">{fr ? "Chargement..." : "Загрузка..."}</div></main>;
  if (!community) return <main className="vc-communities"><Link href="/communities" className="vc-community-back"><ArrowLeft size={17} /> {fr ? "Communautés" : "Сообщества"}</Link><div className="vc-community-state error">{error}</div></main>;

  const owner = profiles[community.owner_id];
  const full = community.max_members !== null && members.length >= community.max_members;

  return (
    <main className="vc-communities vc-community-detail-page">
      <Link href="/communities" className="vc-community-back"><ArrowLeft size={17} /> {fr ? "Toutes les communautés" : "Все сообщества"}</Link>
      <section className="vc-community-detail-hero">
        {community.cover_url
          ? <img className="vc-community-detail-cover" src={community.cover_url} alt="" />
          : <div className="vc-community-detail-cover vc-community-cover-placeholder"><span>V</span><i>✦</i></div>}
        <div className="vc-community-detail-overlay" />
        <div className="vc-community-detail-heading">
          <div className="vc-community-detail-avatar">
            {community.avatar_url ? <img src={community.avatar_url} alt="" /> : community.name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <div className="vc-community-detail-title-row">
              <h1>{community.name}</h1>
              {community.is_verified && <ShieldCheck size={21} />}
            </div>
            <p>{fr ? "Créée par" : "Создатель"} {owner?.display_name || owner?.username || "VICE CITY"}</p>
          </div>
        </div>
      </section>

      <div className="vc-community-detail-grid">
        <section className="vc-community-detail-main">
          <div className="vc-community-panel">
            <span className="vc-community-kicker">{fr ? "À PROPOS" : "О СООБЩЕСТВЕ"}</span>
            <h2>{fr ? "Bienvenue dans notre espace." : "Добро пожаловать в наше пространство."}</h2>
            <p className="vc-community-long-description">{community.description || (fr ? "Aucune description pour le moment." : "Пока нет описания.")}</p>
            <div className="vc-community-detail-tags">
              <span><Users size={15} /> {members.length} {fr ? "membres" : "участников"}</span>
              <span><Lock size={15} /> {community.visibility === "public" ? (fr ? "Publique" : "Публичное") : community.visibility === "private" ? (fr ? "Privée" : "Закрытое") : (fr ? "Secrète" : "Секретное")}</span>
              <span>{community.membership_type === "paid" ? `${community.membership_price.toLocaleString()} V-Coins` : (fr ? "Gratuite" : "Бесплатное")}</span>
            </div>
          </div>

          {isManager && requests.length > 0 && (
            <div className="vc-community-panel">
              <span className="vc-community-kicker">{fr ? "ADMINISTRATION" : "УПРАВЛЕНИЕ"}</span>
              <h2>{fr ? "Demandes d'adhésion" : "Заявки на вступление"}</h2>
              <div className="vc-community-request-list">
                {requests.map((request) => (
                  <div className="vc-community-request" key={request.id}>
                    <div><strong>{profiles[request.user_id]?.display_name || profiles[request.user_id]?.username || request.user_id.slice(0, 8)}</strong><p>{request.message || (fr ? "Aucun message." : "Без сообщения.")}</p></div>
                    <div className="vc-community-request-actions">
                      <button type="button" disabled={busy} onClick={() => void review(request.id, true)}><Check size={16} /></button>
                      <button type="button" disabled={busy} onClick={() => void review(request.id, false)}><X size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="vc-community-panel">
            <span className="vc-community-kicker">{fr ? "LE CERCLE" : "УЧАСТНИКИ"}</span>
            <h2>{fr ? "Membres" : "Участники"} <span className="vc-community-inline-count">{members.length}</span></h2>
            <div className="vc-community-members">
              {members.map((member) => {
                const profile = profiles[member.user_id];
                return (
                  <div className="vc-community-member" key={member.user_id}>
                    <div className="vc-community-member-avatar">
                      {profile?.avatar_url ? <img src={profile.avatar_url} alt="" /> : (profile?.display_name || profile?.username || "?").slice(0, 1).toUpperCase()}
                    </div>
                    <div className="vc-community-member-copy">
                      <strong>{profile?.display_name || profile?.username || "VICE CITY member"}</strong>
                      <small>{member.member_role === "owner" ? (fr ? "Propriétaire" : "Владелец") : member.member_role === "admin" ? "Admin" : member.member_role === "moderator" ? (fr ? "Modérateur" : "Модератор") : (fr ? "Membre" : "Участник")}</small>
                    </div>
                    {isManager && member.user_id !== userId && member.member_role !== "owner" && (
                      <button type="button" className="vc-community-remove" disabled={busy} onClick={() => void removeMember(member.user_id)}>{fr ? "Retirer" : "Удалить"}</button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <aside className="vc-community-detail-aside">
          <div className="vc-community-panel vc-community-join-panel">
            <span className="vc-community-kicker">{fr ? "REJOINDRE LE CERCLE" : "ВСТУПИТЬ В СООБЩЕСТВО"}</span>
            <h2>{isMember ? (fr ? "Tu es membre." : "Ты участник.") : (fr ? "Ton prochain cercle t'attend." : "Твоё новое сообщество ждёт.")}</h2>
            {isMember ? (
              <div className="vc-community-success"><ShieldCheck size={19} /> {fr ? "Adhésion active" : "Участие активно"}</div>
            ) : pendingRequest ? (
              <div className="vc-community-pending">{fr ? "Ta demande est en attente de validation." : "Твоя заявка ожидает подтверждения."}</div>
            ) : community.membership_type === "paid" ? (
              <div className="vc-community-warning">{fr ? "L'adhésion payante sera disponible lorsque le paiement sécurisé sera activé." : "Платное членство станет доступно после подключения безопасной оплаты."}</div>
            ) : community.visibility === "secret" ? (
              <div className="vc-community-warning">{fr ? "Cette communauté est accessible uniquement sur invitation." : "Это сообщество доступно только по приглашению."}</div>
            ) : (
              <>
                {community.requires_approval && <p>{fr ? "Le responsable doit approuver ta demande." : "Администратор должен одобрить твою заявку."}</p>}
                {community.requires_approval && <textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1000} placeholder={fr ? "Message facultatif (1 000 caractères max.)" : "Сообщение (необязательно, до 1000 символов)"} />}
                <button type="button" className="vc-community-primary vc-community-join-button" disabled={busy || full} onClick={() => void join()}>
                  {busy ? (fr ? "Patiente..." : "Подождите...") : full ? (fr ? "Communauté complète" : "Сообщество заполнено") : community.requires_approval ? (fr ? "Envoyer une demande" : "Отправить заявку") : (fr ? "Rejoindre gratuitement" : "Вступить бесплатно")}
                </button>
              </>
            )}
            {error && <div className="vc-community-form-error">{error}</div>}
            {community.max_members && <small>{members.length}/{community.max_members} {fr ? "places occupées" : "мест занято"}</small>}
          </div>
          <div className="vc-community-panel vc-community-owner-panel">
            <Crown size={20} />
            <div><strong>{fr ? "Responsable" : "Администратор"}</strong><p>{owner?.display_name || owner?.username || "VICE CITY"}</p></div>
            {owner?.username && <Link href={`/profile/${owner.username}`}>{fr ? "Profil" : "Профиль"}</Link>}
          </div>
          {isManager && <div className="vc-community-manager-note"><Settings2 size={16} /> {fr ? "Tu gères cette communauté." : "Ты управляешь этим сообществом."}</div>}
        </aside>
      </div>
    </main>
  );
}