
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Conversation = {
  id: string;
  conversation_type: string;
  title: string | null;
  avatar_url: string | null;
  last_message_at: string | null;
  created_at: string;
};

function formatDate(value: string | null) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();

  if (sameDay) {
    return new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (date.toDateString() === yesterday.toDateString()) {
    return "Hier";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

function initials(value: string) {
  return (
    value
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "C"
  );
}

function getMessagePreview(message: {
  content: string | null;
  message_type: string;
  deleted_at: string | null;
} | undefined) {
  if (!message) return "Aucun message pour le moment";

  if (message.deleted_at) return "Message supprimé";

  switch (message.message_type) {
    case "image":
      return "📷 Photo";
    case "video":
      return "🎬 Vidéo";
    case "file":
      return "📎 Fichier";
    case "voice":
      return "🎤 Message vocal";
    case "system":
      return message.content || "Notification système";
    default:
      return message.content || "Message";
  }
}

export default async function MessagesPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // Conversations auxquelles l'utilisateur appartient.
  const { data: memberships, error: membershipsError } = await supabase
    .from("conversation_members")
    .select("conversation_id,user_id,last_read_at,member_role")
    .eq("user_id", user.id);

  if (membershipsError) {
    console.error("Messages memberships:", membershipsError.message);
  }

  const conversationIds = [
    ...new Set((memberships ?? []).map((item) => item.conversation_id)),
  ];

  let conversations: Conversation[] = [];
  let latestMessages: {
    id: string;
    conversation_id: string;
    sender_id: string;
    content: string | null;
    message_type: string;
    deleted_at: string | null;
    created_at: string;
  }[] = [];

  let allMembers: {
    conversation_id: string;
    user_id: string;
    member_role: string;
  }[] = [];

  let profiles: {
    id: string;
    username: string | null;
    display_name: string | null;
    avatar_url: string | null;
    is_verified: boolean | null;
  }[] = [];

  if (conversationIds.length > 0) {
    const [
      conversationsResult,
      messagesResult,
      membersResult,
    ] = await Promise.all([
      supabase
        .from("conversations")
        .select(
          "id,conversation_type,title,avatar_url,last_message_at,created_at"
        )
        .in("id", conversationIds)
        .order("last_message_at", { ascending: false, nullsFirst: false }),

      supabase
        .from("messages")
        .select(
          "id,conversation_id,sender_id,content,message_type,deleted_at,created_at"
        )
        .in("conversation_id", conversationIds)
        .order("created_at", { ascending: false })
        .limit(200),

      supabase
        .from("conversation_members")
        .select("conversation_id,user_id,member_role")
        .in("conversation_id", conversationIds),
    ]);

    if (conversationsResult.error) {
      console.error(
        "Messages conversations:",
        conversationsResult.error.message
      );
    }

    if (messagesResult.error) {
      console.error(
        "Messages latest messages:",
        messagesResult.error.message
      );
    }

    if (membersResult.error) {
      console.error(
        "Messages participants:",
        membersResult.error.message
      );
    }

    conversations = (conversationsResult.data ?? []) as Conversation[];

    latestMessages = (messagesResult.data ?? []) as typeof latestMessages;

    allMembers = (membersResult.data ?? []) as typeof allMembers;

    const participantIds = [
      ...new Set(allMembers.map((member) => member.user_id)),
    ];

    if (participantIds.length > 0) {
      const profilesResult = await supabase
        .from("profiles")
        .select("id,username,display_name,avatar_url,is_verified")
        .in("id", participantIds);

      if (profilesResult.error) {
        console.error(
          "Messages profiles:",
          profilesResult.error.message
        );
      }

      profiles = (profilesResult.data ?? []) as typeof profiles;
    }
  }

  const profileById = new Map(
    profiles.map((profile) => [profile.id, profile])
  );

  const latestMessageByConversation = new Map<
    string,
    (typeof latestMessages)[number]
  >();

  for (const message of latestMessages) {
    if (!latestMessageByConversation.has(message.conversation_id)) {
      latestMessageByConversation.set(
        message.conversation_id,
        message
      );
    }
  }

  const membershipByConversation = new Map(
    (memberships ?? []).map((membership) => [
      membership.conversation_id,
      membership,
    ])
  );

  const conversationCards = conversations.map((conversation) => {
    const participants = allMembers.filter(
      (member) => member.conversation_id === conversation.id
    );

    const otherMembers = participants.filter(
      (member) => member.user_id !== user.id
    );

    const otherProfiles = otherMembers
      .map((member) => profileById.get(member.user_id))
      .filter(Boolean);

    const isGroup = conversation.conversation_type === "group";

    const firstOtherProfile = otherProfiles[0];

    const displayName = isGroup
      ? conversation.title || "Groupe VICE CITY"
      : firstOtherProfile?.display_name ||
        firstOtherProfile?.username ||
        "Membre VICE CITY";

    const avatarUrl = isGroup
      ? conversation.avatar_url
      : firstOtherProfile?.avatar_url;

    const lastMessage = latestMessageByConversation.get(
      conversation.id
    );

    const membership = membershipByConversation.get(
      conversation.id
    );

    const lastMessageIsUnread =
      !!lastMessage &&
      lastMessage.sender_id !== user.id &&
      (!membership?.last_read_at ||
        new Date(lastMessage.created_at).getTime() >
          new Date(membership.last_read_at).getTime());

    const preview = getMessagePreview(lastMessage);

    const senderPrefix =
      lastMessage?.sender_id === user.id ? "Vous : " : "";

    return {
      id: conversation.id,
      displayName,
      avatarUrl,
      isGroup,
      participantCount: participants.length,
      verified: !isGroup && !!firstOtherProfile?.is_verified,
      preview: `${senderPrefix}${preview}`,
      date: formatDate(
        lastMessage?.created_at || conversation.last_message_at
      ),
      unread: lastMessageIsUnread,
      sortDate:
        lastMessage?.created_at ||
        conversation.last_message_at ||
        conversation.created_at,
    };
  });

  conversationCards.sort(
    (a, b) =>
      new Date(b.sortDate).getTime() -
      new Date(a.sortDate).getTime()
  );

  return (
    <main className="min-h-screen bg-[#100b10] px-4 py-6 text-white sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1250px]">

        {/* HEADER */}
        <header className="mb-9 flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d9b66d]/30 bg-[#d9b66d]/10 text-2xl text-[#e7c982]">
              ◇
            </div>

            <div>
              <p className="text-sm font-black tracking-[0.2em]">
                VICE CITY
              </p>
              <p className="text-[9px] font-semibold tracking-[0.3em] text-[#d9b66d]">
                PRIVATE MESSAGING
              </p>
            </div>
          </div>

          <Link
            href="/marketplace"
            className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-bold text-white/65 transition hover:border-[#d9b66d]/30 hover:text-[#e7c982]"
          >
            Marketplace →
          </Link>
        </header>

        {/* TITLE */}
        <section className="mb-8">
          <p className="text-[10px] font-bold tracking-[0.3em] text-[#d9b66d]">
            YOUR CONNECTIONS
          </p>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
                Messages<span className="text-[#d9b66d]">.</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-white/45">
                Tes conversations privées et tes échanges avec
                les membres de la communauté VICE CITY.
              </p>
            </div>

            <div className="rounded-2xl border border-[#d9b66d]/20 bg-[#d9b66d]/[0.06] px-5 py-3">
              <p className="text-2xl font-black text-[#e7c982]">
                {conversationCards.length}
              </p>
              <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-white/40">
                Conversation{conversationCards.length > 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </section>

        {/* INBOX */}
        <section className="overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#1a131b]">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-6 py-5">
            <div>
              <h2 className="text-base font-black">
                Boîte de réception
              </h2>
              <p className="mt-1 text-[11px] text-white/35">
                Tes discussions récentes
              </p>
            </div>

            <span className="rounded-full border border-[#d9b66d]/20 bg-[#d9b66d]/[0.06] px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#e7c982]">
              Privé
            </span>
          </div>

          {membershipsError ? (
            <div className="px-6 py-16 text-center">
              <p className="text-sm font-bold text-red-300">
                Impossible de charger tes conversations.
              </p>
              <p className="mt-2 text-xs text-white/40">
                Vérifie ta connexion et réessaie.
              </p>
            </div>
          ) : conversationCards.length === 0 ? (
            <div className="px-6 py-20 text-center sm:px-12">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] border border-[#d9b66d]/20 bg-[#d9b66d]/[0.06] text-4xl text-[#d9b66d]">
                ✉
              </div>

              <h3 className="mt-7 text-2xl font-black">
                Ta boîte est encore vide.
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/40">
                Lorsque tu commenceras à échanger avec un membre
                de VICE CITY, tes conversations apparaîtront ici.
              </p>

              <Link
                href="/marketplace"
                className="mt-8 inline-flex rounded-xl bg-[#a52d4c] px-6 py-4 text-xs font-black transition hover:bg-[#bd385b]"
              >
                Découvrir le Marketplace →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {conversationCards.map((conversation) => (
                <Link
                  key={conversation.id}
                  href={`/messages/${conversation.id}`}
                  className="group flex items-center gap-4 px-5 py-5 transition hover:bg-white/[0.035] sm:px-6"
                >
                  {/* AVATAR */}
                  <div className="relative shrink-0">
                    {conversation.avatarUrl ? (
                      <img
                        src={conversation.avatarUrl}
                        alt=""
                        className="h-14 w-14 rounded-2xl border border-white/10 object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#a52d4c]/25 bg-[#a52d4c]/15 text-lg font-black text-[#e7c982]">
                        {initials(conversation.displayName)}
                      </div>
                    )}

                    {conversation.unread && (
                      <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-[3px] border-[#1a131b] bg-[#d9b66d]" />
                    )}
                  </div>

                  {/* CONTENT */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-black text-white transition group-hover:text-[#e7c982]">
                        {conversation.displayName}
                      </h3>

                      {conversation.verified && (
                        <span className="text-xs text-[#d9b66d]">
                          ✓
                        </span>
                      )}

                      {conversation.isGroup && (
                        <span className="rounded-full border border-white/10 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white/40">
                          Groupe · {conversation.participantCount}
                        </span>
                      )}
                    </div>

                    <p
                      className={`mt-2 truncate text-xs ${
                        conversation.unread
                          ? "font-bold text-white/85"
                          : "text-white/40"
                      }`}
                    >
                      {conversation.preview}
                    </p>
                  </div>

                  {/* DATE + ARROW */}
                  <div className="flex shrink-0 flex-col items-end gap-3">
                    <span className="text-[10px] text-white/30">
                      {conversation.date}
                    </span>

                    <span className="text-sm text-[#d9b66d]/50 transition group-hover:translate-x-1 group-hover:text-[#e7c982]">
                      →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-10 border-t border-white/[0.07] py-7 text-center">
          <p className="text-[9px] font-bold tracking-[0.3em] text-[#d9b66d]/55">
            VICE CITY / PRIVATE MESSAGING
          </p>
          <p className="mt-2 text-[10px] text-white/25">
            Your city. Your people. Your conversations.
          </p>
        </footer>
      </div>
    </main>
  );
}
