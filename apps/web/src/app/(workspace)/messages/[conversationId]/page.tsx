"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, Send, MoreHorizontal, LoaderCircle,
  Smile, ImagePlus, Check, CheckCheck
} from "lucide-react";
import { Button } from "@/components/vc-button";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import "./chat.css";

type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  is_verified?: boolean;
};

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string | null;
  message_type: string;
  created_at: string;
  edited_at: string | null;
};

const db = () => createClient();

function formatTime(value: string, locale: string) {
  return new Date(value).toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDay(value: string, locale: string, ru: boolean) {
  const date = new Date(value);
  const today = new Date();

  if (date.toDateString() === today.toDateString()) {
    return ru ? "Сегодня" : "Aujourd'hui";
  }

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === yesterday.toDateString()) {
    return ru ? "Вчера" : "Hier";
  }

  return date.toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: date.getFullYear() === today.getFullYear() ? undefined : "numeric",
  });
}

function Avatar({ src, name }: { src: string | null; name: string }) {
  return (
    <div className="vc-chat-avatar">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" />
      ) : (
        <span>{name.trim().slice(0, 1).toUpperCase() || "?"}</span>
      )}
    </div>
  );
}

export default function ConversationPage() {
  const params = useParams<{ conversationId: string }>();
  const conversationId = params.conversationId;
  const router = useRouter();
  const { locale } = useLanguage();
  const ru = locale === "ru";

  const [userId, setUserId] = useState("");
  const [other, setOther] = useState<Profile | null>(null);
  const [conversationTitle, setConversationTitle] = useState("");
  const [isGroup, setIsGroup] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const firstLoad = useRef(true);

  const loadMessages = useCallback(async (silent = false) => {
    const client = db();

    if (!silent) setLoading(true);

    const { data: auth } = await client.auth.getUser();
    const user = auth?.user;

    if (!user) {
      setLoading(false);
      router.replace("/login");
      return;
    }

    setUserId(user.id);

    const { data: membership, error: membershipError } = await client
      .from("conversation_members")
      .select("conversation_id")
      .eq("conversation_id", conversationId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (membershipError || !membership) {
      setAccessDenied(true);
      setLoading(false);
      return;
    }

    const [
      conversationResult,
      membersResult,
      messagesResult,
    ] = await Promise.all([
      client.from("conversations")
        .select("id,conversation_type,title,avatar_url")
        .eq("id", conversationId)
        .maybeSingle(),

      client.from("conversation_members")
        .select("user_id")
        .eq("conversation_id", conversationId),

      client.from("messages")
        .select("id,conversation_id,sender_id,content,message_type,created_at,edited_at")
        .eq("conversation_id", conversationId)
        .is("deleted_at", null)
        .order("created_at", { ascending: true })
        .limit(200),
    ]);

    if (conversationResult.error || !conversationResult.data) {
      setError(ru ? "Не удалось открыть переписку." : "Impossible d'ouvrir cette conversation.");
      setLoading(false);
      return;
    }

    const conversation = conversationResult.data;
    const group = conversation.conversation_type === "group";
    setIsGroup(group);
    setConversationTitle(conversation.title || (ru ? "Группа" : "Groupe"));

    const memberIds = (membersResult.data ?? [])
      .map((member: { user_id: string }) => member.user_id)
      .filter((id: string) => id !== user.id);

    if (memberIds.length) {
      const { data: profiles } = await client
        .from("profiles")
        .select("id,username,display_name,avatar_url,is_verified")
        .in("id", memberIds);

      const firstProfile = profiles?.[0] ?? null;
      setOther(firstProfile);
    } else {
      setOther(null);
    }

    if (messagesResult.error) {
      setError(ru ? "Не удалось загрузить сообщения." : "Impossible de charger les messages.");
    } else {
      const nextMessages = messagesResult.data ?? [];

      setMessages((current) => {
        if (silent && current.length === nextMessages.length &&
            current.at(-1)?.id === nextMessages.at(-1)?.id) {
          return current;
        }
        return nextMessages;
      });
    }

    setLoading(false);
    setError("");
  }, [conversationId, router, ru]);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      void loadMessages();
    }, 0);

    const interval = window.setInterval(() => {
      void loadMessages(true);
    }, 5000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [loadMessages]);

  useEffect(() => {
    if (firstLoad.current && messages.length) {
      bottomRef.current?.scrollIntoView({ behavior: "auto" });
      firstLoad.current = false;
    } else if (messages.length) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const sendMessage = async () => {
    const content = text.trim();
    if (!content || sending || !userId) return;

    setSending(true);
    setError("");

    const client = db();

    const { error: sendError } = await client
      .from("messages")
      .insert({
        conversation_id: conversationId,
        sender_id: userId,
        message_type: "text",
        content,
      });

    if (sendError) {
      setError(ru ? "Не удалось отправить сообщение." : "Le message n'a pas pu être envoyé.");
      setSending(false);
      return;
    }

    setText("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    await loadMessages(true);
    setSending(false);
    textareaRef.current?.focus();
  };

  const handleInput = (value: string) => {
    setText(value);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        `${Math.min(textareaRef.current.scrollHeight, 130)}px`;
    }
  };

  const title = isGroup
    ? conversationTitle
    : other?.display_name || other?.username || (ru ? "Сообщения" : "Messages");

  const avatar = isGroup ? null : other?.avatar_url ?? null;



  return (
    <main className="vc-chat-fullscreen">
      <header className="vc-chat-header">
        <Button variant="secondary" size="sm"
          className="vc-chat-back"
          onClick={() => router.push("/messages")}
          aria-label={ru ? "Назад" : "Retour"}
        >
          <ArrowLeft size={22} />
        </Button>

        <Avatar src={avatar} name={title} />

        <div className="vc-chat-contact">
          <strong>{title}</strong>
          <span>
            {isGroup
              ? (ru ? "Групповой чат" : "Discussion de groupe")
              : other?.username
                ? `@${other.username}`
                : (ru ? "Личные сообщения" : "Messages privés")}
          </span>
        </div>

        <Button variant="secondary" size="sm"
          className="vc-chat-more"
          aria-label={ru ? "Информация" : "Informations"}
          title={ru ? "Информация" : "Informations"}
          onClick={() => {
            if (other?.username) router.push(`/profile/${other.username}`);
          }}
        >
          <MoreHorizontal size={23} />
        </Button>
      </header>

      <section className="vc-chat-scroll" ref={scrollRef}>
        {loading ? (
          <div className="vc-chat-loading">
            <LoaderCircle size={27} className="vc-chat-spin" />
            <span>{ru ? "Загрузка переписки..." : "Chargement de la conversation..."}</span>
          </div>
        ) : accessDenied ? (
          <div className="vc-chat-state">
            <div className="vc-chat-state-icon"><ArrowLeft size={27} /></div>
            <h2>{ru ? "Нет доступа" : "Accès impossible"}</h2>
            <p>{ru ? "Вы не состоите в этой беседе." : "Vous ne faites pas partie de cette conversation."}</p>
            <Button variant="secondary" size="md" onClick={() => router.push("/messages")}>
              {ru ? "Вернуться к сообщениям" : "Retour aux messages"}
            </Button>
          </div>
        ) : error && messages.length === 0 ? (
          <div className="vc-chat-state">
            <p>{error}</p>
            <Button variant="primary" size="md" onClick={() => void loadMessages()}>
              {ru ? "Повторить" : "Réessayer"}
            </Button>
          </div>
        ) : (
          <>
            <div className="vc-chat-intro">
              <Avatar src={avatar} name={title} />
              <strong>{title}</strong>
              {!isGroup && other?.username && <span>@{other.username}</span>}
              <small>{ru ? "Это начало вашей переписки." : "C'est le début de votre conversation."}</small>
            </div>

            {messages.map((message, index) => {
              const own = message.sender_id === userId;
              const day = new Date(message.created_at).toDateString();
              const previousMessage = messages[index - 1];
              const previousMessageDay = previousMessage
                ? new Date(previousMessage.created_at).toDateString()
                : null;
              const showDay = day !== previousMessageDay;

              return (
                <div key={message.id}>
                  {showDay && (
                    <div className="vc-chat-day">
                      <span>{formatDay(message.created_at, locale, ru)}</span>
                    </div>
                  )}

                  <div className={`vc-message-line ${own ? "is-own" : "is-other"}`}>
                    {!own && isGroup && (
                      <div className="vc-chat-mini-avatar">
                        {other?.avatar_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={other.avatar_url} alt="" />
                        ) : (
                          <span>{(other?.display_name || other?.username || "?").slice(0, 1)}</span>
                        )}
                      </div>
                    )}

                    <div className="vc-message-content">
                      <div className={`vc-message-bubble ${own ? "own" : "other"}`}>
                        {message.content || (ru ? "Вложение" : "Pièce jointe")}
                      </div>

                      <div className="vc-message-meta">
                        <time>{formatTime(message.created_at, locale)}</time>
                        {message.edited_at && (
                          <span>{ru ? "изменено" : "modifié"}</span>
                        )}
                        {own && <Check size={13} />}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {messages.length === 0 && !loading && (
              <p className="vc-chat-first-message">
                {ru ? "Отправьте первое сообщение 👋" : "Envoyez votre premier message 👋"}
              </p>
            )}
            <div ref={bottomRef} />
          </>
        )}
      </section>

      {!accessDenied && (
        <footer className="vc-chat-composer-area">
          {error && <div className="vc-chat-send-error">{error}</div>}

          <div className="vc-chat-composer">
            <Button variant="ghost" size="sm"
              className="vc-chat-attach"
              type="button"
              title={ru ? "Вложения скоро появятся" : "Pièces jointes bientôt disponibles"}
              aria-label={ru ? "Вложения" : "Pièces jointes"}
              disabled
            >
              <PlusIcon />
            </Button>

            <textarea
              ref={textareaRef}
              rows={1}
              value={text}
              onChange={(event) => handleInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void sendMessage();
                }
              }}
              placeholder={ru ? "Написать сообщение..." : "Écrire un message..."}
              disabled={loading || sending}
            />

            <Button variant="primary" size="sm"
              className={`vc-chat-send ${text.trim() ? "ready" : ""}`}
              type="button"
              onClick={() => void sendMessage()}
              disabled={!text.trim() || sending || loading}
              aria-label={ru ? "Отправить" : "Envoyer"}
            >
              {sending
                ? <LoaderCircle className="vc-chat-spin" size={19} />
                : <Send size={19} />}
            </Button>
          </div>

          <div className="vc-chat-safe-space" />
        </footer>
      )}
    </main>
  );
}

function PlusIcon() {
  return <ImagePlus size={20} />;
}