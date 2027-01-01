"use client";
import { useLanguage } from "@/components/LanguageProvider";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import "../events.css";

type EventItem = {
  id: string; creator_id: string; title: string; description: string | null;
  cover_url: string | null; event_type: string; starts_at: string; ends_at: string;
  timezone: string; location_name: string | null; address: string | null;
  city: string | null; country: string | null; online_url: string | null;
  is_paid: boolean; ticket_price: number; currency: string;
  capacity: number | null; registration_deadline: string | null; allow_waitlist: boolean;
};
type Profile = { id: string; username: string | null; display_name: string | null; avatar_url: string | null };

export default function EventDetailPage() {
  const params = useParams<{ eventId: string }>();
  const { locale } = useLanguage();
  const ru = locale === "ru";
  const [event, setEvent] = useState<EventItem | null>(null);
  const [organizer, setOrganizer] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const supabase = createClient();
        const result = await supabase.from("events").select("*").eq("id", params.eventId).maybeSingle();
        if (result.error) throw result.error;
        if (!result.data) {
          if (active) setEvent(null);
          return;
        }
        const row = result.data as EventItem;
        const profileResult = await supabase.from("profiles").select("id,username,display_name,avatar_url").eq("id", row.creator_id).maybeSingle();
        if (!active) return;
        setEvent(row);
        setOrganizer((profileResult.data as Profile | null) ?? null);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [params.eventId]);

  const date = (value: string) => new Date(value).toLocaleDateString(ru ? "ru-RU" : "fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const time = (value: string) => new Date(value).toLocaleTimeString(ru ? "ru-RU" : "fr-FR", { hour: "2-digit", minute: "2-digit" });

  if (loading) return <div className="vc-events events-detail-state">{ru ? "Загрузка..." : "Chargement..."}</div>;
  if (error || !event) return <div className="vc-events events-detail-state"><h2>{ru ? "Событие недоступно" : "Événement indisponible"}</h2><Link href="/events">{ru ? "Вернуться к событиям" : "Retour aux événements"}</Link></div>;

  const organizerName = organizer?.display_name || organizer?.username || (ru ? "Организатор" : "Organisateur");
  const contactHref = organizer?.username ? `/profile/${organizer.username}` : "/messages";
  const location = [event.location_name, event.address, event.city, event.country].filter(Boolean).join(", ");

  return (
    <div className="vc-events">
      <div className="events-detail-breadcrumb"><Link href="/events">Events</Link><span>/</span><span>{ru ? "Информация о событии" : "Détails de l'événement"}</span></div>
      <div className="events-detail-layout">
        <main className="events-detail-main">
          <div className="events-detail-cover">
            {event.cover_url ? <img src={event.cover_url} alt={event.title} /> : <div className="event-cover-fallback fallback-0"><span>VICE CITY EVENTS</span><strong>{event.title.slice(0, 1).toUpperCase()}</strong></div>}
          </div>
          <span className="events-eyebrow"><span />{event.event_type === "online" ? (ru ? "Онлайн" : "En ligne") : (ru ? "Очно" : "Présentiel")}</span>
          <h1 className="events-detail-title">{event.title}</h1>
          <div className="events-detail-description">{event.description || (ru ? "Описание не добавлено." : "Aucune description fournie.")}</div>
          <div className="events-organizer-card">
            <div className="events-organizer-avatar">{organizer?.avatar_url ? <img src={organizer.avatar_url} alt="" /> : organizerName.slice(0, 1).toUpperCase()}</div>
            <div><small>{ru ? "ОРГАНИЗАТОР" : "ORGANISÉ PAR"}</small><strong>{organizerName}</strong>{organizer?.username && <span>@{organizer.username}</span>}</div>
            <Link href={contactHref}>{ru ? "Профиль" : "Voir le profil"} ↗</Link>
          </div>
        </main>

        <aside className="events-detail-sidebar">
          <div className="events-info-panel">
            <span className="events-panel-kicker">{ru ? "ИНФОРМАЦИЯ" : "INFORMATIONS"}</span>
            <div className="events-info-row"><span>◷</span><div><small>{ru ? "ДАТА" : "DATE"}</small><strong>{date(event.starts_at)}</strong><p>{time(event.starts_at)} – {time(event.ends_at)}</p></div></div>
            <div className="events-info-row"><span>⌖</span><div><small>{ru ? "МЕСТО" : "LIEU"}</small><strong>{event.event_type === "online" ? (ru ? "Онлайн-событие" : "Événement en ligne") : event.location_name || (ru ? "Уточняется" : "À préciser")}</strong><p>{event.event_type === "online" ? (ru ? "Ссылка предоставляется организатором" : "Le lien est communiqué par l'organisateur") : location || (ru ? "Adresse non précisée" : "Adresse non précisée")}</p></div></div>
            {event.capacity && <div className="events-info-row"><span>◎</span><div><small>{ru ? "ВМЕСТИМОСТЬ" : "CAPACITÉ"}</small><strong>{event.capacity} {ru ? "мест" : "places"}</strong></div></div>}
            <div className="events-info-row"><span>◈</span><div><small>{ru ? "УЧАСТИЕ" : "PARTICIPATION"}</small><strong>{event.is_paid ? (ru ? "Платное" : "Payante") : (ru ? "Бесплатное" : "Gratuite")}</strong>{event.is_paid && <p>{ru ? "Стоимость и условия уточняются у организатора." : "Prix et modalités à confirmer auprès de l'organisateur."}</p>}</div></div>
            <Link className="events-contact-button" href={contactHref}>{ru ? "Связаться с организатором" : "Contacter l'organisateur"} <span>↗</span></Link>
            <p className="events-contact-note">{ru ? "Регистрация и оплата не осуществляются на VICE CITY. Все условия согласуются напрямую с организатором." : "L'inscription et le paiement ne sont pas gérés par VICE CITY. Les modalités sont à convenir directement avec l'organisateur."}</p>
          </div>
          {event.event_type === "online" && event.online_url && <div className="events-online-note">{ru ? "Ссылка на мероприятие" : "Lien de l'événement"}<p>{ru ? "Demande le lien à l'organisateur." : "Demande le lien à l'organisateur via la messagerie."}</p></div>}
        </aside>
      </div>
      <Link href="/events" className="events-back-link">← {ru ? "Tous les événements" : "Tous les événements"}</Link>
    </div>
  );
}