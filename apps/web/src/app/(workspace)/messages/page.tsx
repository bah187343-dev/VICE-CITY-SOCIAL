"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search, Plus, MessageCircle, ArrowLeft, X,
  Check, Pin, VolumeX, Users, LoaderCircle
} from "lucide-react";
import { Button } from "@/components/vc-button";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import "./messages.css";

type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  is_verified?: boolean;
  status?: string;
};

type Conversation = {
  id: string;
  conversation_type: string;
  title: string | null;
  avatar_url: string | null;
  last_message_at: string | null;
  created_at: string;
};

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string | null;
  message_type: string;
  created_at: string;
};

type ConversationItem = {
  conversation: Conversation;
  members: Profile[];
  lastMessage: Message | null;
  unread: boolean;
  pinned: boolean;
  muted: boolean;
};

const db = () => createClient();

function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase() || "?";
}

function timeLabel(value: string | null, locale: string) {
  if (!value) return "";
  const date = new Date(value);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();

  if (sameDay) {
    return date.toLocaleTimeString(locale, {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (date.toDateString() === yesterday.toDateString()) {
    return locale === "ru" ? "Вчера" : "Hier";
  }

  return date.toLocaleDateString(locale, {
    day: "2-digit",
    month: "2-digit",
  });
}

function Avatar({
  src,
  name,
  size = "normal",
}: {
  src: string | null;
  name: string;
  size?: "normal" | "large" | "small";
}) {
  return (
    <div className={`vc-dm-avatar vc-dm-avatar--${size}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" />
      ) : (
        <span>{initials(name)}</span>
      )}
    </div>
  );
}

export default function MessagesPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const ru = locale === "ru";

  const [userId, setUserId] = useState("");
  const [items, setItems] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "groups" | "archived">("all");
  const [showNew, setShowNew] = useState(false);
  const [people, setPeople] = useState<Profile[]>([]);
  const [peopleLoading, setPeopleLoading] = useState(false);
  const [peopleSearch, setPeopleSearch] = useState("");
  const [starting, setStarting] = useState("");
  const [error, setError] = useState("");

  const loadConversations = useCallback(async () => {
    const client = db();

    const { data: auth } = await client.auth.getUser();
    const user = auth?.user;

    if (!user) {
      setLoading(false);
      return;
    }

    setUserId(user.id);

    const { data: memberships, error: memberError } = await client
      .from("conversation_members")
      .select("conversation_id,last_read_at")
      .eq("user_id", user.id);

    if (memberError) {
      setError(ru ? "Не удалось загрузить сообщения." : "Impossible de charger les messages.");
      setLoading(false);
      return;
    }

    const ids = (memberships ?? []).map((m: { conversation_id: string }) => m.conversation_id);

    if (!ids.length) {
      setItems([]);
      setLoading(false);
      return;
    }

    const [
      conversationsResult,
      membersResult,
      settingsResult,
      messagesResult,
    ] = await Promise.all([
      client.from("conversations")
        .select("id,conversation_type,title,avatar_url,last_message_at,created_at")
        .in("id", ids)
        .order("last_message_at", { ascending: false, nullsFirst: false }),

      client.from("conversation_members")
        .select("conversation_id,user_id,last_read_at")
        .in("conversation_id", ids),

      client.from("conversation_user_settings")
        .select("conversation_id,user_id,is_muted,is_archived,is_pinned")
        .eq("user_id", user.id)
        .in("conversation_id", ids),

      client.from("messages")
        .select("id,conversation_id,sender_id,content,message_type,created_at")
        .in("conversation_id", ids)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(300),
    ]);

    if (conversationsResult.error) {
      setError(ru ? "Ошибка загрузки диалогов." : "Erreur lors du chargement des discussions.");
      setLoading(false);
      return;
    }

    const members = membersResult.data ?? [];
    const profileIds = [...new Set(members.map((m: { user_id: string }) => m.user_id))];

    const { data: profiles } = profileIds.length
      ? await client.from("profiles")
          .select("id,username,display_name,avatar_url,is_verified,status")
          .in("id", profileIds)
      : { data: [] };

    const profileMap = new Map<string, Profile>(
      (profiles ?? []).map((p: Profile) => [p.id, p])
    );

    const membershipMap = new Map<string, { conversation_id: string; last_read_at: string | null }>(
      (memberships ?? []).map((m: { conversation_id: string; last_read_at: string | null }) => [m.conversation_id, m] as const)
    );

    const messageMap = new Map<string, Message>();
    for (const message of messagesResult.data ?? []) {
      if (!messageMap.has(message.conversation_id)) {
        messageMap.set(message.conversation_id, message);
      }
    }

    const settingsMap = new Map<string, { conversation_id: string; is_muted: boolean; is_archived: boolean; is_pinned: boolean }>(
      (settingsResult.data ?? []).map((s: { conversation_id: string; is_muted: boolean; is_archived: boolean; is_pinned: boolean }) => [s.conversation_id, s] as const)
    );

    const result: ConversationItem[] = (conversationsResult.data ?? []).map((conversation: Conversation) => {
      const conversationMembers = members
        .filter((m: { conversation_id: string; user_id: string }) => m.conversation_id === conversation.id)
        .map((m: { conversation_id: string; user_id: string }) => profileMap.get(m.user_id))
        .filter(Boolean) as Profile[];

      const lastMessage = messageMap.get(conversation.id) ?? null;
      const membership = membershipMap.get(conversation.id);
      const settings = settingsMap.get(conversation.id);

      const unread = Boolean(
        lastMessage &&
        lastMessage.sender_id !== user.id &&
        (!membership?.last_read_at ||
          new Date(lastMessage.created_at) > new Date(membership.last_read_at))
      );

      return {
        conversation,
        members: conversationMembers,
        lastMessage,
        unread,
        pinned: Boolean(settings?.is_pinned),
        muted: Boolean(settings?.is_muted),
      };
    });

    result.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.conversation.last_message_at ?? b.conversation.created_at).getTime()
        - new Date(a.conversation.last_message_at ?? a.conversation.created_at).getTime();
    });

    setItems(result);
    setLoading(false);
  }, [ru]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadConversations();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadConversations]);

  const openNewMessage = async () => {
    setShowNew(true);
    setPeopleSearch("");
    setPeople([]);
    setPeopleLoading(true);

    const client = db();
    const { data: auth } = await client.auth.getUser();

    if (!auth.user) {
      setPeopleLoading(false);
      return;
    }

    const { data } = await client
      .from("profiles")
      .select("id,username,display_name,avatar_url,is_verified,status")
      .eq("status", "active")
      .neq("id", auth.user.id)
      .order("display_name", { ascending: true })
      .limit(30);

    setPeople(data ?? []);
    setPeopleLoading(false);
  };

  const searchPeople = async (value: string) => {
    setPeopleSearch(value);

    if (!value.trim()) {
      return;
    }

    setPeopleLoading(true);

    const client = db();
    const { data: auth } = await client.auth.getUser();

    if (!auth.user) {
      setPeopleLoading(false);
      return;
    }

    const term = value.trim().replace(/[,%()]/g, " ");

    const { data } = await client
      .from("profiles")
      .select("id,username,display_name,avatar_url,is_verified,status")
      .eq("status", "active")
      .neq("id", auth.user.id)
      .or(`username.ilike.%${term}%,display_name.ilike.%${term}%`)
      .limit(25);

    setPeople(data ?? []);
    setPeopleLoading(false);
  };

  const startConversation = async (targetId: string) => {
    setStarting(targetId);
    setError("");

    const client = db();
    const { data, error: rpcError } = await client.rpc(
      "get_or_create_direct_conversation",
      { target_user: targetId }
    );

    if (rpcError || !data) {
      setError(ru ? "Не удалось открыть диалог." : "Impossible d'ouvrir la discussion.");
      setStarting("");
      return;
    }

    router.push(`/messages/${data}`);
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const otherMembers = item.members.filter((member) => member.id !== userId);
      const conversationName = item.conversation.conversation_type === "group"
        ? item.conversation.title ?? ""
        : otherMembers.map((p) => p.display_name || p.username).join(" ");

      const matchesSearch = !search.trim() ||
        conversationName.toLowerCase().includes(search.toLowerCase()) ||
        otherMembers.some((p) => p.username.toLowerCase().includes(search.toLowerCase()));

      if (!matchesSearch) return false;

      const archived = false; // Les discussions archivées restent gérées par leurs paramètres.
      if (filter === "unread" && !item.unread) return false;
      if (filter === "groups" && item.conversation.conversation_type !== "group") return false;
      if (filter === "archived" && !archived) return false;
      if (filter === "all" && archived) return false;

      return true;
    });
  }, [items, search, filter, userId]);

  const titleFor = (item: ConversationItem) => {
    if (item.conversation.conversation_type === "group") {
      return item.conversation.title || (ru ? "Группа" : "Groupe");
    }

    const other = item.members.find((member) => member.id !== userId);
    return other?.display_name || other?.username || (ru ? "Пользователь" : "Utilisateur");
  };

  const avatarFor = (item: ConversationItem) => {
    if (item.conversation.conversation_type === "group") {
      return item.conversation.avatar_url;
    }

    return item.members.find((member) => member.id !== userId)?.avatar_url ?? null;
  };

  const snippetFor = (item: ConversationItem) => {
    if (!item.lastMessage) return ru ? "Начните общение" : "Commencez la conversation";
    if (item.lastMessage.sender_id === userId) {
      return `${ru ? "Вы: " : "Vous : "}${item.lastMessage.content ?? ""}`;
    }
    return item.lastMessage.content || (ru ? "Вложение" : "Pièce jointe");
  };

  return (
    <main className="vc-messages-page">
      <section className="vc-inbox">
        <header className="vc-inbox-header">
          <div className="vc-inbox-heading">
            <div>
              <span className="vc-inbox-eyebrow">VICE CITY</span>
              <h1>{ru ? "Сообщения" : "Messages"}</h1>
            </div>
            <Button variant="primary" size="sm"
              className="vc-new-message"
              onClick={openNewMessage}
              aria-label={ru ? "Новое сообщение" : "Nouveau message"}
            >
              <Plus size={21} />
            </Button>
          </div>

          <label className="vc-inbox-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={ru ? "Поиск" : "Rechercher"}
            />
            {search && (
              <Button variant="ghost" onClick={() => setSearch("")} aria-label="Effacer">
                <X size={16} />
              </Button>
            )}
          </label>

          <div className="vc-inbox-filters">
            {[
              ["all", ru ? "Все" : "Tout"],
              ["unread", ru ? "Непрочитанные" : "Non lus"],
              ["groups", ru ? "Группы" : "Groupes"],
            ].map(([value, label]) => (
              <Button variant="ghost"
                key={value}
                className={filter === value ? "active" : ""}
                onClick={() => setFilter(value as typeof filter)}
              >
                {label}
              </Button>
            ))}
          </div>
        </header>

        <div className="vc-inbox-list">
          {loading ? (
            <div className="vc-inbox-loading">
              <LoaderCircle className="vc-spin" size={25} />
              <span>{ru ? "Загрузка..." : "Chargement..."}</span>
            </div>
          ) : error ? (
            <div className="vc-inbox-empty">
              <MessageCircle size={30} />
              <p>{error}</p>
              <Button variant="secondary" size="sm" onClick={() => void loadConversations()}>
                {ru ? "Повторить" : "Réessayer"}
              </Button>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="vc-inbox-empty">
              <div className="vc-empty-icon"><MessageCircle size={27} /></div>
              <h3>{ru ? "Пока нет сообщений" : "Pas encore de messages"}</h3>
              <p>
                {search
                  ? (ru ? "Ничего не найдено." : "Aucune discussion trouvée.")
                  : (ru ? "Начните общение с кем-нибудь." : "Commencez une conversation avec quelqu'un.")}
              </p>
              {!search && (
                <Button variant="primary" size="md" onClick={openNewMessage}>
                  <Plus size={16} /> {ru ? "Новое сообщение" : "Nouveau message"}
                </Button>
              )}
            </div>
          ) : (
            filteredItems.map((item) => {
              const name = titleFor(item);

              return (
                <Button variant="ghost"
                  className={`vc-conversation-row ${item.unread ? "is-unread" : ""}`}
                  key={item.conversation.id}
                  onClick={() => router.push(`/messages/${item.conversation.id}`)}
                >
                  <Avatar src={avatarFor(item)} name={name} />
                  <div className="vc-conversation-copy">
                    <div className="vc-conversation-topline">
                      <strong>{name}</strong>
                      <time>{timeLabel(
                        item.lastMessage?.created_at ?? item.conversation.last_message_at,
                        locale
                      )}</time>
                    </div>
                    <div className="vc-conversation-bottomline">
                      <span>{snippetFor(item)}</span>
                      <div className="vc-conversation-indicators">
                        {item.pinned && <Pin size={13} />}
                        {item.muted && <VolumeX size={13} />}
                        {item.unread && <i />}
                      </div>
                    </div>
                  </div>
                </Button>
              );
            })
          )}
        </div>
      </section>

      <section className="vc-inbox-preview">
        <div className="vc-preview-content">
          <div className="vc-preview-icon"><MessageCircle size={34} /></div>
          <h2>{ru ? "Ваши сообщения" : "Vos messages"}</h2>
          <p>
            {ru
              ? "Выберите переписку, чтобы продолжить общение."
              : "Sélectionnez une conversation pour reprendre vos échanges."}
          </p>
          <Button variant="primary" size="md" onClick={openNewMessage}>
            <Plus size={17} /> {ru ? "Новое сообщение" : "Nouveau message"}
          </Button>
        </div>
      </section>

      {showNew && (
        <div className="vc-new-overlay" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setShowNew(false);
        }}>
          <section className="vc-new-modal">
            <header>
              <Button variant="ghost" onClick={() => setShowNew(false)} aria-label="Fermer">
                <ArrowLeft size={20} />
              </Button>
              <h2>{ru ? "Новое сообщение" : "Nouveau message"}</h2>
              <Button variant="ghost" onClick={() => setShowNew(false)} aria-label="Fermer">
                <X size={19} />
              </Button>
            </header>

            <label className="vc-new-search">
              <span>{ru ? "Кому:" : "À :"}</span>
              <input
                autoFocus
                value={peopleSearch}
                onChange={(event) => void searchPeople(event.target.value)}
                placeholder={ru ? "Имя пользователя..." : "Nom d'utilisateur..."}
              />
            </label>

            <div className="vc-people-list">
              {peopleLoading ? (
                <div className="vc-inbox-loading">
                  <LoaderCircle className="vc-spin" size={23} />
                </div>
              ) : people.length === 0 ? (
                <p className="vc-people-empty">
                  {ru ? "Пользователи не найдены." : "Aucun utilisateur trouvé."}
                </p>
              ) : people.map((person) => (
                <Button variant="ghost"
                  key={person.id}
                  className="vc-person-row"
                  disabled={Boolean(starting)}
                  onClick={() => void startConversation(person.id)}
                >
                  <Avatar src={person.avatar_url} name={person.display_name || person.username} />
                  <span>
                    <strong>{person.display_name || person.username}</strong>
                    <small>@{person.username}</small>
                  </span>
                  {starting === person.id
                    ? <LoaderCircle className="vc-spin" size={18} />
                    : <span className="vc-person-arrow">›</span>}
                </Button>
              ))}
            </div>

            {error && <p className="vc-modal-error">{error}</p>}
          </section>
        </div>
      )}
    </main>
  );
}