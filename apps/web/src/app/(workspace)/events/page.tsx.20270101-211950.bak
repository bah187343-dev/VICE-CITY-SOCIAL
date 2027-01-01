"use client";
import { useLanguage } from "@/components/LanguageProvider";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "./events.css";

type EventItem = {
  id: string; creator_id: string; title: string; description: string | null;
  cover_url: string | null; event_type: string; status: string;
  starts_at: string; ends_at: string; timezone: string;
  location_name: string | null; address: string | null; city: string | null;
  country: string | null; online_url: string | null; is_paid: boolean;
  ticket_price: number; currency: string; capacity: number | null;
};

type Profile = { id: string; username: string | null; display_name: string | null; avatar_url: string | null };

const copy = {
  fr: {
    eyebrow: "VICE CITY EVENTS", title: "La ville ne dort jamais.", subtitle: "Rencontre, découvre et participe aux événements de ta communauté.",
    search: "Rechercher un événement...", all: "Tous", physical: "Présentiel", online: "En ligne",
    upcoming: "À venir", count: "événements", loading: "Chargement des événements...",
    error: "Impossible de charger les événements.", empty: "Aucun événement trouvé.",
    emptyHint: "Reviens bientôt ou modifie tes filtres.", free: "Gratuit", paid: "Participation payante",
    place: "Lieu à préciser", organizer: "Organisé par", details: "Découvrir l'événement",
    premium: "Les événements sont publiés par les membres Premium.",
  },
  ru: {
    eyebrow: "VICE CITY EVENTS", title: "Город никогда не спит.", subtitle: "Знакомься, открывай и посещай события своего сообщества.",
    search: "Поиск события...", all: "Все", physical: "Очно", online: "Онлайн",
    upcoming: "Предстоящие", count: "событий", loading: "Загрузка событий...",
    error: "Не удалось загрузить события.", empty: "События не найдены.",
    emptyHint: "Попробуй изменить фильтры или зайди позже.", free: "Бесплатно", paid: "Платное участие",
    place: "Место уточняется", organizer: "Организатор", details: "Подробнее",
    premium: "Публиковать события могут участники Premium.",
  },
};

function dateLabel(value: string, locale: string) {
  return new Date(value).toLocaleDateString(locale === "ru" ? "ru-RU" : "fr-FR", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
}

function timeLabel(value: string, locale: string) {
  return new Date(value).toLocaleTimeString(locale === "ru" ? "ru-RU" : "fr-FR", {
    hour: "2-digit", minute: "2-digit",
  });
}

export default function EventsPage() {
  const { locale } = useLanguage();
  const t = copy[locale === "ru" ? "ru" : "fr"];
  const [events, setEvents] = useState<EventItem[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const supabase = createClient();
        const result = await supabase.from("events").select("*")
          .eq("status", "published").eq("visibility", "public")
          .gte("ends_at", new Date().toISOString())
          .order("starts_at", { ascending: true });
        if (result.error) throw result.error;
        const rows = (result.data ?? []) as EventItem[];
        const creatorIds = [...new Set(rows.map((event) => event.creator_id))];
        const profileResult = creatorIds.length
          ? await supabase.from("profiles").select("id,username,display_name,avatar_url").in("id", creatorIds)
          : { data: [], error: null };
        if (!active) return;
        const map: Record<string, Profile> = {};
        ((profileResult.data ?? []) as Profile[]).forEach((profile) => { map[profile.id] = profile; });
        setEvents(rows);
        setProfiles(map);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return events.filter((event) => {
      const online = event.event_type === "online";
      const matchesType = type === "all" || (type === "online" ? online : !online);
      const matchesSearch = !term || `${event.title} ${event.description ?? ""} ${event.city ?? ""} ${event.country ?? ""} ${event.location_name ?? ""}`.toLowerCase().includes(term);
      return matchesType && matchesSearch;
    });
  }, [events, search, type]);

  return (
    <div className="vc-events">
      <section className="events-hero">
        <div className="events-hero-content">
          <span className="events-eyebrow"><span />{t.eyebrow}</span>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
          <div className="events-hero-stat"><strong>{events.length.toString().padStart(2, "0")}</strong><span>{t.upcoming}</span></div>
        </div>
        <div className="events-hero-visual" aria-hidden="true">
          <div className="events-visual-ring ring-a" /><div className="events-visual-ring ring-b" />
          <div className="events-visual-center"><span>VC</span><strong>LIVE<br />YOUR<br />CITY</strong></div>
          <div className="events-floating-tag tag-top">✦ COMMUNITY</div>
          <div className="events-floating-tag tag-bottom">01 / DISCOVER</div>
        </div>
      </section>

      <section className="events-controls">
        <div className="events-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search} /></div>
        <div className="events-filters">
          {[["all", t.all], ["physical", t.physical], ["online", t.online]].map(([value, label]) => (
            <button key={value} className={type === value ? "active" : ""} onClick={() => setType(value)}>{label}</button>
          ))}
        </div>
      </section>

      <section className="events-list-section">
        <div className="events-section-heading"><div><span>{t.eyebrow}</span><h2>{t.upcoming}</h2></div><strong>{filtered.length} <small>{t.count}</small></strong></div>
        {loading ? <div className="events-state"><span className="market-spinner" />{t.loading}</div>
          : error ? <div className="events-state events-error">{t.error}</div>
          : filtered.length === 0 ? <div className="events-empty"><span>✦</span><h3>{t.empty}</h3><p>{t.emptyHint}</p></div>
          : <div className="events-grid">
            {filtered.map((event, index) => {
              const organizer = profiles[event.creator_id];
              const organizerName = organizer?.display_name || organizer?.username || t.organizer;
              return (
                <article className="event-card" key={event.id}>
                  <Link href={`/events/${event.id}`} className="event-card-cover">
                    {event.cover_url ? <img src={event.cover_url} alt={event.title} /> : <div className={`event-cover-fallback fallback-${index % 4}`}><span>VICE CITY</span><strong>{event.title.slice(0, 1).toUpperCase()}</strong></div>}
                    <span className="event-date-chip"><strong>{new Date(event.starts_at).toLocaleDateString(locale === "ru" ? "ru-RU" : "fr-FR", { day: "2-digit" })}</strong><small>{new Date(event.starts_at).toLocaleDateString(locale === "ru" ? "ru-RU" : "fr-FR", { month: "short" })}</small></span>
                    <span className="event-type-chip">{event.event_type === "online" ? t.online : t.physical}</span>
                  </Link>
                  <div className="event-card-content">
                    <div className="event-card-time">{dateLabel(event.starts_at, locale)} · {timeLabel(event.starts_at, locale)}</div>
                    <Link href={`/events/${event.id}`} className="event-card-title">{event.title}</Link>
                    <p>{event.description || ""}</p>
                    <div className="event-card-location">⌖ {event.event_type === "online" ? t.online : event.location_name || event.city || event.country || t.place}</div>
                    <div className="event-card-footer">
                      <span>{organizerName}</span>
                      <strong>{event.is_paid ? t.paid : t.free}</strong>
                    </div>
                    <Link href={`/events/${event.id}`} className="event-card-link">{t.details} <span>↗</span></Link>
                  </div>
                </article>
              );
            })}
          </div>}
      </section>

      <section className="events-premium-banner"><span>✦</span><div><small>VICE CITY PREMIUM</small><h3>{t.premium}</h3></div></section>
    </div>
  );
}