"use client";

import { useLanguage } from "@/components/LanguageProvider";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  MapPin,
  Ticket,
  Users,
  UserRound,
  Sparkles,
} from "lucide-react";
import "../events.css";

type EventItem = {
  id: string;
  creator_id: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  starts_at: string;
  ends_at: string;
  timezone: string;
  location_name: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  is_paid: boolean;
  ticket_payment_url: string | null;
  capacity: number | null;
  registration_deadline: string | null;
};

type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
};

const copy = {
  fr: {
    back: "Tous les événements",
    loading: "Chargement de l'événement...",
    unavailable: "Événement indisponible",
    unavailableText: "Cet événement n'est plus accessible ou n'existe pas.",
    description: "À propos de l'événement",
    noDescription: "Aucune description fournie.",
    organizer: "ORGANISÉ PAR",
    profile: "Voir le profil",
    information: "INFORMATIONS",
    date: "DATE ET HEURE",
    location: "LIEU",
    locationPending: "Adresse à préciser",
    capacity: "CAPACITÉ",
    places: "places",
    participation: "PARTICIPATION",
    free: "Gratuite",
    paid: "Payante",
    paymentNote: "Le paiement du billet est effectué sur le site externe indiqué par l'organisateur.",
    buyTicket: "Acheter un billet",
    contact: "Contacter l'organisateur",
    contactNote: "VICE CITY ne traite aucun paiement et ne gère pas les inscriptions. Le paiement est effectué directement auprès du prestataire choisi par l'organisateur.",
    deadline: "DATE LIMITE",
  },
  ru: {
    back: "Все события",
    loading: "Загрузка события...",
    unavailable: "Событие недоступно",
    unavailableText: "Это событие больше недоступно или не существует.",
    description: "О событии",
    noDescription: "Описание не добавлено.",
    organizer: "ОРГАНИЗАТОР",
    profile: "Посмотреть профиль",
    information: "ИНФОРМАЦИЯ",
    date: "ДАТА И ВРЕМЯ",
    location: "МЕСТО",
    locationPending: "Адрес уточняется",
    capacity: "ВМЕСТИМОСТЬ",
    places: "мест",
    participation: "УЧАСТИЕ",
    free: "Бесплатно",
    paid: "Платно",
    paymentNote: "Оплата билета производится на внешнем сайте, указанном организатором.",
    buyTicket: "Купить билет",
    contact: "Связаться с организатором",
    contactNote: "VICE CITY не обрабатывает платежи и не управляет регистрацией. Оплата производится напрямую через выбранный организатором сервис.",
    deadline: "СРОК РЕГИСТРАЦИИ",
  },
};

export default function EventDetailPage() {
  const params = useParams<{ eventId: string }>();
  const { locale } = useLanguage();
  const ru = locale === "ru";
  const t = copy[ru ? "ru" : "fr"];

  const [event, setEvent] = useState<EventItem | null>(null);
  const [organizer, setOrganizer] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const supabase = createClient();

        const result = await supabase
          .from("events")
          .select("*")
          .eq("id", params.eventId)
          .eq("status", "published")
          .eq("visibility", "public")
          .maybeSingle();

        if (result.error) throw result.error;

        if (!result.data) {
          if (active) setEvent(null);
          return;
        }

        const row = result.data as EventItem;

        const profileResult = await supabase
          .from("profiles")
          .select("id,username,display_name,avatar_url")
          .eq("id", row.creator_id)
          .maybeSingle();

        if (!active) return;

        setEvent(row);
        setOrganizer((profileResult.data as Profile | null) ?? null);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [params.eventId]);

  const date = (value: string) =>
    new Date(value).toLocaleDateString(ru ? "ru-RU" : "fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const time = (value: string) =>
    new Date(value).toLocaleTimeString(ru ? "ru-RU" : "fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });

  if (loading) {
    return (
      <main className="vc-events events-detail-state">
        <span className="events-spinner" />
        {t.loading}
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="vc-events events-detail-state">
        <div className="events-empty-icon">
          <Sparkles size={28} />
        </div>
        <h2>{t.unavailable}</h2>
        <p>{t.unavailableText}</p>
        <Link href="/events" className="events-back-link">
          <ArrowLeft size={15} /> {t.back}
        </Link>
      </main>
    );
  }

  const organizerName =
    organizer?.display_name ||
    organizer?.username ||
    (ru ? "Организатор" : "Organisateur");

  const contactHref = organizer?.username
    ? `/profile/${organizer.username}`
    : "/messages";

  const location = [
    event.location_name,
    event.address,
    event.city,
    event.country,
  ]
    .filter(Boolean)
    .join(", ");

  const paymentUrl = (() => {
    if (!event.ticket_payment_url) return null;

    try {
      const parsed = new URL(event.ticket_payment_url);
      return ["https:", "http:"].includes(parsed.protocol)
        ? parsed.href
        : null;
    } catch {
      return null;
    }
  })();

  return (
    <main className="vc-events events-detail-page">
      <Link href="/events" className="events-detail-breadcrumb">
        <ArrowLeft size={15} />
        {t.back}
        <span>/</span>
        <span>{event.title}</span>
      </Link>

      <div className="events-detail-layout">
        <section className="events-detail-main">
          <div className="events-detail-cover">
            {event.cover_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={event.cover_url} alt={event.title} />
            ) : (
              <div className="event-cover-fallback fallback-0">
                <span>VICE CITY / EVENTS</span>
                <strong>{event.title.slice(0, 1).toUpperCase()}</strong>
                <small>AN EXPERIENCE TO REMEMBER</small>
              </div>
            )}
          </div>

          <span className="events-eyebrow">
            <Sparkles size={14} /> VICE CITY EVENTS
          </span>

          <h1 className="events-detail-title">{event.title}</h1>

          <div className="events-detail-description">
            <h2>{t.description}</h2>
            <p>{event.description || t.noDescription}</p>
          </div>

          <div className="events-organizer-card">
            <div className="events-organizer-avatar">
              {organizer?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={organizer.avatar_url} alt="" />
              ) : (
                <UserRound size={22} />
              )}
            </div>

            <div className="events-organizer-info">
              <small>{t.organizer}</small>
              <strong>{organizerName}</strong>
              {organizer?.username && (
                <span>@{organizer.username}</span>
              )}
            </div>

            <Link href={contactHref}>
              {t.profile} <ArrowUpRight size={15} />
            </Link>
          </div>
        </section>

        <aside className="events-detail-sidebar">
          <div className="events-info-panel">
            <span className="events-panel-kicker">
              {t.information}
            </span>

            <div className="events-info-row">
              <span><CalendarDays size={17} /></span>
              <div>
                <small>{t.date}</small>
                <strong>{date(event.starts_at)}</strong>
                <p>
                  {time(event.starts_at)} – {time(event.ends_at)}
                </p>
              </div>
            </div>

            <div className="events-info-row">
              <span><MapPin size={17} /></span>
              <div>
                <small>{t.location}</small>
                <strong>
                  {event.location_name || event.city || t.locationPending}
                </strong>
                <p>{location || t.locationPending}</p>
              </div>
            </div>

            {event.capacity && (
              <div className="events-info-row">
                <span><Users size={17} /></span>
                <div>
                  <small>{t.capacity}</small>
                  <strong>{event.capacity} {t.places}</strong>
                </div>
              </div>
            )}

            <div className="events-info-row">
              <span><Ticket size={17} /></span>
              <div>
                <small>{t.participation}</small>
                <strong>{event.is_paid ? t.paid : t.free}</strong>
                {event.is_paid && <p>{t.paymentNote}</p>}
              </div>
            </div>

            {event.registration_deadline && (
              <div className="events-info-row">
                <span><Clock3 size={17} /></span>
                <div>
                  <small>{t.deadline}</small>
                  <strong>{date(event.registration_deadline)}</strong>
                </div>
              </div>
            )}

            {event.is_paid && paymentUrl && (
              <a
                href={paymentUrl}
                className="events-contact-button"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.buyTicket} <ArrowUpRight size={17} />
              </a>
            )}

            <Link href={contactHref} className="events-contact-button">
              {t.contact} <ArrowUpRight size={17} />
            </Link>

            <p className="events-contact-note">{t.contactNote}</p>
          </div>
        </aside>
      </div>
    </main>
  );
}