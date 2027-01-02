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
  const tx = (fr: string, ru: string, en: string, es: string) =>
    locale === "fr" ? fr : locale === "ru" ? ru : locale === "en" ? en : es;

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
      setError(tx("Communauté introuvable ou accès non autorisé.", "Сообщество не найдено или доступ запрещён.", "Community not found or access denied.", "Comunidad no encontrada o acceso denegado."));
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
  }, [supabase, params.communityId, locale]);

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
    if (!community || !window.confirm(tx("Retirer ce membre ?", "Удалить этого участника?", "Remove this member?", "¿Eliminar a este miembro?"))) return;
    setBusy(true);
    const { error: deleteError } = await supabase.from("community_members")
      .delete().eq("community_id", community.id).eq("user_id", memberId);
    if (deleteError) setError(deleteError.message);
    else await load();
    setBusy(false);
  }

  if (loading) return <main className="vc-communities"><div className="vc-community-state">{tx("Chargement...", "Загрузка...", "Loading...", "Cargando...")}</div></main>;
  if (!community) return <main className="vc-communities"><Link href="/communities" className="vc-community-back"><ArrowLeft size={17} /> {tx("Communautés", "Сообщества", "Communities", "Comunidades")}</Link><div className="vc-community-state error">{error}</div></main>;

  const owner = profiles[community.owner_id];
  const full = community.max_members !== null && members.length >= community.max_members;

  return (
    <main className="vc-communities vc-community-detail-page">
      <Link href="/communities" className="vc-community-back"><ArrowLeft size={17} /> {tx("Toutes les communautés", "Все сообщества", "All communities", "Todas las comunidades")}</Link>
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
            <p>{tx("Créée par", "Создатель", "Created by", "Creada por")} {owner?.display_name || owner?.username || "VICE CITY"}</p>
          </div>
        </div>
      </section>

      <div className="vc-community-detail-grid">
        <section className="vc-community-detail-main">
          <div className="vc-community-panel">
            <span className="vc-community-kicker">{tx("À PROPOS", "О СООБЩЕСТВЕ", "ABOUT", "ACERCA DE")}</span>
            <h2>{tx("Bienvenue dans notre espace.", "Добро пожаловать в наше пространство.", "Welcome to our space.", "Te damos la bienvenida a nuestro espacio.")}</h2>
            <p className="vc-community-long-description">{community.description || (tx("Aucune description pour le moment.", "Пока нет описания.", "No description yet.", "Todavía no hay descripción."))}</p>
            <div className="vc-community-detail-tags">
              <span><Users size={15} /> {members.length} {tx("membres", "участников", "members", "miembros")}</span>
              <span><Lock size={15} /> {community.visibility === "public" ? (tx("Publique", "Публичное", "Public", "Pública")) : community.visibility === "private" ? (tx("Privée", "Закрытое", "Private", "Privada")) : (tx("Secrète", "Секретное", "Secret", "Secreta"))}</span>
              <span>{community.membership_type === "paid" ? `${community.membership_price.toLocaleString()} V-Coins` : (tx("Gratuite", "Бесплатное", "Free", "Gratuita"))}</span>
            </div>
          </div>

          {isManager && requests.length > 0 && (
            <div className="vc-community-panel">
              <span className="vc-community-kicker">{tx("ADMINISTRATION", "УПРАВЛЕНИЕ", "MANAGEMENT", "ADMINISTRACIÓN")}</span>
              <h2>{tx("Demandes d'adhésion", "Заявки на вступление", "Membership requests", "Solicitudes de membresía")}</h2>
              <div className="vc-community-request-list">
                {requests.map((request) => (
                  <div className="vc-community-request" key={request.id}>
                    <div><strong>{profiles[request.user_id]?.display_name || profiles[request.user_id]?.username || request.user_id.slice(0, 8)}</strong><p>{request.message || (tx("Aucun message.", "Без сообщения.", "No message.", "Sin mensaje."))}</p></div>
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
            <span className="vc-community-kicker">{tx("LE CERCLE", "УЧАСТНИКИ", "THE CIRCLE", "EL CÍRCULO")}</span>
            <h2>{tx("Membres", "Участники", "Members", "Miembros")} <span className="vc-community-inline-count">{members.length}</span></h2>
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
                      <small>{member.member_role === "owner" ? (tx("Propriétaire", "Владелец", "Owner", "Propietario")) : member.member_role === "admin" ? "Admin" : member.member_role === "moderator" ? (tx("Modérateur", "Модератор", "Moderator", "Moderador")) : (tx("Membre", "Участник", "Member", "Miembro"))}</small>
                    </div>
                    {isManager && member.user_id !== userId && member.member_role !== "owner" && (
                      <button type="button" className="vc-community-remove" disabled={busy} onClick={() => void removeMember(member.user_id)}>{tx("Retirer", "Удалить", "Remove", "Eliminar")}</button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <aside className="vc-community-detail-aside">
          <div className="vc-community-panel vc-community-join-panel">
            <span className="vc-community-kicker">{tx("REJOINDRE LE CERCLE", "ВСТУПИТЬ В СООБЩЕСТВО", "JOIN THE CIRCLE", "ÚNETE AL CÍRCULO")}</span>
            <h2>{isMember ? (tx("Tu es membre.", "Ты участник.", "You are a member.", "Ya eres miembro.")) : (tx("Ton prochain cercle t'attend.", "Твоё новое сообщество ждёт.", "Your next circle is waiting for you.", "Tu próximo círculo te está esperando."))}</h2>
            {isMember ? (
              <div className="vc-community-success"><ShieldCheck size={19} /> {tx("Adhésion active", "Участие активно", "Membership active", "Membresía activa")}</div>
            ) : pendingRequest ? (
              <div className="vc-community-pending">{tx("Ta demande est en attente de validation.", "Твоя заявка ожидает подтверждения.", "Your request is awaiting approval.", "Tu solicitud está pendiente de aprobación.")}</div>
            ) : community.membership_type === "paid" ? (
              <div className="vc-community-warning">{tx("L'adhésion payante sera disponible lorsque le paiement sécurisé sera activé.", "Платное членство станет доступно после подключения безопасной оплаты.", "Paid membership will be available once secure payments are enabled.", "La membresía de pago estará disponible cuando se habiliten los pagos seguros.")}</div>
            ) : community.visibility === "secret" ? (
              <div className="vc-community-warning">{tx("Cette communauté est accessible uniquement sur invitation.", "Это сообщество доступно только по приглашению.", "This community is available by invitation only.", "Esta comunidad solo está disponible por invitación.")}</div>
            ) : (
              <>
                {community.requires_approval && <p>{tx("Le responsable doit approuver ta demande.", "Администратор должен одобрить твою заявку.", "The community manager must approve your request.", "El administrador debe aprobar tu solicitud.")}</p>}
                {community.requires_approval && <textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1000} placeholder={tx("Message facultatif (1 000 caractères max.)", "Сообщение (необязательно, до 1000 символов)", "Optional message (max. 1,000 characters)", "Mensaje opcional (máx. 1.000 caracteres)")} />}
                <button type="button" className="vc-community-primary vc-community-join-button" disabled={busy || full} onClick={() => void join()}>
                  {busy ? (tx("Patiente...", "Подождите...", "Please wait...", "Espera...")) : full ? (tx("Communauté complète", "Сообщество заполнено", "Community is full", "La comunidad está llena")) : community.requires_approval ? (tx("Envoyer une demande", "Отправить заявку", "Send a request", "Enviar solicitud")) : (tx("Rejoindre gratuitement", "Вступить бесплатно", "Join for free", "Unirse gratis"))}
                </button>
              </>
            )}
            {error && <div className="vc-community-form-error">{error}</div>}
            {community.max_members && <small>{members.length}/{community.max_members} {tx("places occupées", "мест занято", "spots taken", "plazas ocupadas")}</small>}
          </div>
          <div className="vc-community-panel vc-community-owner-panel">
            <Crown size={20} />
            <div><strong>{tx("Responsable", "Администратор", "Manager", "Administrador")}</strong><p>{owner?.display_name || owner?.username || "VICE CITY"}</p></div>
            {owner?.username && <Link href={`/profile/${owner.username}`}>{tx("Profil", "Профиль", "Profile", "Perfil")}</Link>}
          </div>
          {isManager && <div className="vc-community-manager-note"><Settings2 size={16} /> {tx("Tu gères cette communauté.", "Ты управляешь этим сообществом.", "You manage this community.", "Gestionas esta comunidad.")}</div>}
        </aside>
      </div>
    </main>
  );
}