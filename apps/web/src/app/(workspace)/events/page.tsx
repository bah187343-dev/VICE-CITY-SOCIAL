"use client";

import { useLanguage } from "@/components/LanguageProvider";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  CalendarDays, Clock3, MapPin, Search, Sparkles,
  ArrowUpRight, Globe2, Ticket, Users, Crown, Plus
} from "lucide-react";
import "./events.css";

type EventItem = {
  id: string;
  creator_id: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  event_type: string;
  status: string;
  starts_at: string;
  ends_at: string;
  timezone: string;
  location_name: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  online_url: string | null;
  is_paid: boolean;
  ticket_price: number;
  currency: string;
  capacity: number | null;
};

type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
};

const copy = {
  fr: {
    eyebrow: "VICE CITY EXPERIENCE",
    title: "La ville est à vous.",
    subtitle: "Découvrez les rendez-vous, les rencontres et les expériences qui font vibrer votre communauté.",
    search: "Rechercher un événement, une ville...",
    all: "Tous",
    physical: "Présentiel",
    online: "En ligne",
    upcoming: "À venir",
    count: "événements",
    loading: "Chargement des événements...",
    error: "Impossible de charger les événements.",
    empty: "Aucun événement pour le moment.",
    emptyHint: "Essayez une autre recherche ou revenez bientôt.",
    free: "Gratuit",
    paid: "Payant",
    place: "Lieu à préciser",
    organizer: "Organisateur",
    details: "Explorer l'événement",
    premium: "Les membres Premium peuvent publier leurs événements.",
    create: "Créer un événement",
    discover: "EXPLOREZ VOTRE VILLE",
    curated: "LES RENDEZ-VOUS DE LA COMMUNAUTÉ",
    date: "DATE",
    location: "LIEU",
    mode: "FORMAT",
  },
  ru: {
    eyebrow: "VICE CITY EXPERIENCE",
    title: "Город принадлежит вам.",
    subtitle: "Открывайте встречи, события и впечатления вашего сообщества.",
    search: "Поиск события или города...",
    all: "Все",
    physical: "Очно",
    online: "Онлайн",
    upcoming: "Предстоящие",
    count: "событий",
    loading: "Загрузка событий...",
    error: "Не удалось загрузить события.",
    empty: "События пока не найдены.",
    emptyHint: "Измените поиск или загляните позже.",
    free: "Бесплатно",
    paid: "Платно",
    place: "Место уточняется",
    organizer: "Организатор",
    details: "Подробнее",
    premium: "Публиковать события могут участники Premium.",
    create: "Создать событие",
    discover: "ОТКРОЙТЕ СВОЙ ГОРОД",
    curated: "СОБЫТИЯ СООБЩЕСТВА",
    date: "ДАТА",
    location: "МЕСТО",
    mode: "ФОРМАТ",
  },
};

function formatDate(value: string, locale: string) {
  return new Date(value).toLocaleDateString(
    locale === "ru" ? "ru-RU" : "fr-FR",
    { weekday: "short", day: "numeric", month: "long", year: "numeric" }
  );
}

function formatTime(value: string, locale: string) {
  return new Date(value).toLocaleTimeString(
    locale === "ru" ? "ru-RU" : "fr-FR",
    { hour: "2-digit", minute: "2-digit" }
  );
}

export default function EventsPage() {
  const { locale } = useLanguage();
  const ru = locale === "ru";
  const t = copy[ru ? "ru" : "fr"];

  const [events, setEvents] = useState<EventItem[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const supabase = createClient();
        const result = await supabase
          .from("events")
          .select("*")
          .eq("status", "published")
          .eq("visibility", "public")
          .gte("ends_at", new Date().toISOString())
          .order("starts_at", { ascending: true });

        if (result.error) throw result.error;

        const rows = (result.data ?? []) as EventItem[];
        const ids = [...new Set(rows.map((item) => item.creator_id))];

        const profileResult = ids.length
          ? await supabase
              .from("profiles")
              .select("id,username,display_name,avatar_url")
              .in("id", ids)
          : { data: [], error: null };

        if (profileResult.error) throw profileResult.error;
        if (!active) return;

        const map: Record<string, Profile> = {};
        ((profileResult.data ?? []) as Profile[]).forEach((profile) => {
          map[profile.id] = profile;
        });

        setEvents(rows);
        setProfiles(map);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();

    return events.filter((event) => {
      const isOnline = event.event_type === "online";
      const matchesType =
        type === "all" ||
        (type === "online" ? isOnline : !isOnline);

      const searchable = [
        event.title,
        event.description,
        event.city,
        event.country,
        event.location_name,
      ].filter(Boolean).join(" ").toLocaleLowerCase();

      return matchesType && (!term || searchable.includes(term));
    });
  }, [events, search, type]);

  return (
    <main className="vc-events">
      <section className="events-hero">
        <div className="events-hero-texture" />
        <div className="events-hero-content">
          <span className="events-eyebrow">
            <Sparkles size={14} /> {t.eyebrow}
          </span>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
          <div className="events-hero-bottom">
            <div className="events-hero-stat">
              <strong>{String(events.length).padStart(2, "0")}</strong>
              <span>{t.upcoming}</span>
            </div>
            <span className="events-hero-divider" />
            <span className="events-hero-note">{t.discover}</span>
          </div>
        </div>

        <div className="events-hero-art" aria-hidden="true">
          <div className="events-art-orbit events-art-orbit-one" />
          <div className="events-art-orbit events-art-orbit-two" />
          <div className="events-art-stone">
            <span>VC</span>
            <strong>LIVE<br />YOUR<br />CITY</strong>
            <small>EST. VICE CITY</small>
          </div>
          <div className="events-art-gem">✦</div>
          <span className="events-art-caption">01 / DISCOVER</span>
        </div>
      </section>

      <section className="events-discovery">
        <div className="events-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.search}
            aria-label={t.search}
          />
          {search && (
            <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
              ×
            </button>
          )}
        </div>

        <div className="events-filters">
          {[
            ["all", t.all],
            ["physical", t.physical],
            ["online", t.online],
          ].map(([value, label]) => (
            <button
              type="button"
              key={value}
              className={type === value ? "active" : ""}
              onClick={() => setType(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="events-list-section">
        <div className="events-section-heading">
          <div>
            <span>{t.curated}</span>
            <h2>{t.upcoming}</h2>
          </div>
          <div className="events-heading-actions">
            <strong>{filtered.length} <small>{t.count}</small></strong>
            <Link href="/events/create" className="events-create-button">
              <Plus size={17} />
              <span>{t.create}</span>
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="events-state">
            <span className="events-spinner" />
            {t.loading}
          </div>
        ) : error ? (
          <div className="events-state events-error">{t.error}</div>
        ) : filtered.length === 0 ? (
          <div className="events-empty">
            <span className="events-empty-icon"><CalendarDays size={28} /></span>
            <h3>{t.empty}</h3>
            <p>{t.emptyHint}</p>
          </div>
        ) : (
          <div className="events-grid">
            {filtered.map((event, index) => {
              const organizer = profiles[event.creator_id];
              const organizerName =
                organizer?.display_name || organizer?.username || t.organizer;
              const place = event.event_type === "online"
                ? t.online
                : event.location_name || event.city || event.country || t.place;

              return (
                <article className="event-card" key={event.id}>
                  <Link href={`/events/${event.id}`} className="event-card-cover">
                    {event.cover_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={event.cover_url} alt={event.title} />
                    ) : (
                      <div className={`event-cover-fallback fallback-${index % 4}`}>
                        <span>VICE CITY / EVENTS</span>
                        <strong>{event.title.slice(0, 1).toUpperCase()}</strong>
                        <small>AN EXPERIENCE TO REMEMBER</small>
                      </div>
                    )}

                    <span className="event-date-chip">
                      <strong>{new Date(event.starts_at).toLocaleDateString(ru ? "ru-RU" : "fr-FR", { day: "2-digit" })}</strong>
                      <small>{new Date(event.starts_at).toLocaleDateString(ru ? "ru-RU" : "fr-FR", { month: "short" })}</small>
                    </span>
                    <span className="event-type-chip">
                      {event.event_type === "online" ? <Globe2 size={12} /> : <MapPin size={12} />}
                      {event.event_type === "online" ? t.online : t.physical}
                    </span>
                  </Link>

                  <div className="event-card-content">
                    <div className="event-card-time">
                      <CalendarDays size={13} />
                      {formatDate(event.starts_at, locale)}
                      <span>·</span>
                      <Clock3 size={13} />
                      {formatTime(event.starts_at, locale)}
                    </div>

                    <Link href={`/events/${event.id}`} className="event-card-title">
                      {event.title}
                    </Link>

                    <p className="event-card-description">
                      {event.description || ""}
                    </p>

                    <div className="event-card-location">
                      <MapPin size={14} />
                      <span>{place}</span>
                    </div>

                    <div className="event-card-footer">
                      <span className="event-organizer-name">
                        {organizer?.avatar_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={organizer.avatar_url} alt="" />
                        ) : (
                          <span className="event-organizer-initial">
                            {organizerName.slice(0, 1).toUpperCase()}
                          </span>
                        )}
                        <span>{organizerName}</span>
                      </span>
                      <strong className={event.is_paid ? "event-paid" : "event-free"}>
                        {event.is_paid ? t.paid : t.free}
                      </strong>
                    </div>

                    <Link href={`/events/${event.id}`} className="event-card-link">
                      {t.details}
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="events-premium-banner">
        <span className="events-premium-icon"><Crown size={22} /></span>
        <div>
          <small>VICE CITY PREMIUM</small>
          <h3>{t.premium}</h3>
        </div>
        <Sparkles className="events-premium-sparkle" size={25} />
      </section>
    </main>
  );
}