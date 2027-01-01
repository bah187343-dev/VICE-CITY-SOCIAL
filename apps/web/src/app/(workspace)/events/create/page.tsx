"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Crown,
  ImagePlus,
  LoaderCircle,
  MapPin,
  Sparkles,
  Ticket,
  Users,
  X,
} from "lucide-react";

import { useLanguage } from "@/components/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import "./create.css";

type PremiumClient = {
  rpc: (
    name: string,
    args: { target_user: string }
  ) => Promise<{
    data: boolean | null;
    error: { message: string } | null;
  }>;
};

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function CreateEventPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const ru = locale === "ru";
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [premium, setPremium] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");

  const [locationName, setLocationName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");

  const [capacity, setCapacity] = useState("");
  const [isPaid, setIsPaid] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState("");

  const t = ru
    ? {
        back: "Назад к событиям",
        eyebrow: "VICE CITY EXPERIENCE",
        title: "Создайте своё событие.",
        subtitle: "Создайте впечатление, объедините сообщество и назначьте встречу своему городу.",
        premium: "Доступно участникам Premium",
        premiumText: "Для отправки события необходима активная подписка Premium.",
        activate: "Открыть Premium",
        sectionEvent: "Событие",
        sectionDate: "Дата и время",
        sectionLocation: "Место проведения",
        sectionOptions: "Дополнительная информация",
        eventTitle: "Название события",
        titlePlaceholder: "Например: VICE CITY Summer Night",
        description: "Описание",
        descriptionPlaceholder: "Расскажите о событии, атмосфере и впечатлениях участников...",
        cover: "Фотография события",
        chooseImage: "Выбрать фотографию",
        imageHint: "JPG, PNG или WebP · Максимум 10 МБ",
        removeImage: "Удалить фотографию",
        imageTypeError: "Выберите изображение JPG, PNG или WebP.",
        imageSizeError: "Размер фотографии не должен превышать 10 МБ.",
        imageUploadError: "Не удалось загрузить фотографию.",
        start: "Начало",
        end: "Окончание",
        locationName: "Название места",
        locationPlaceholder: "Например: VICE CITY Lounge",
        address: "Адрес",
        city: "Город",
        capacity: "Максимальное количество участников",
        unlimited: "Оставьте пустым без ограничения",
        paid: "Платное событие",
        paidHint: "Укажите собственную ссылку для оплаты билета. VICE CITY не принимает и не обрабатывает платежи.",
        paymentLink: "Ссылка для оплаты билета",
        paymentPlaceholder: "https://...",
        submit: "Отправить событие",
        submitting: "Отправка...",
        review: "После отправки событие будет проверено перед публикацией.",
        required: "Заполните все обязательные поля.",
        dateError: "Дата окончания должна быть позже даты начала.",
        locationError: "Укажите название места или город.",
        paymentError: "Укажите действительную ссылку для оплаты билета.",
        success: "Событие отправлено! Ожидается проверка.",
        genericError: "При создании произошла ошибка.",
        loginError: "Сессия истекла. Войдите снова.",
        capacityError: "Количество участников должно быть положительным.",
        upload: "Загрузка фотографии...",
      }
    : {
        back: "Retour aux événements",
        eyebrow: "VICE CITY EXPERIENCE",
        title: "Créez votre événement.",
        subtitle: "Imaginez une expérience, réunissez votre communauté et donnez rendez-vous à votre ville.",
        premium: "Espace réservé aux membres Premium",
        premiumText: "Un abonnement Premium actif est nécessaire pour soumettre un événement.",
        activate: "Découvrir Premium",
        sectionEvent: "L'expérience",
        sectionDate: "Date et horaires",
        sectionLocation: "Lieu et accès",
        sectionOptions: "Informations complémentaires",
        eventTitle: "Nom de l'événement",
        titlePlaceholder: "Ex. : VICE CITY Summer Night",
        description: "Description",
        descriptionPlaceholder: "Présentez votre événement, son ambiance et ce que les participants vont découvrir...",
        cover: "Photo de l'événement",
        chooseImage: "Choisir une photo",
        imageHint: "JPG, PNG ou WebP · 10 Mo maximum",
        removeImage: "Retirer la photo",
        imageTypeError: "Choisissez une image JPG, PNG ou WebP.",
        imageSizeError: "La photo ne doit pas dépasser 10 Mo.",
        imageUploadError: "Impossible de téléverser la photo.",
        start: "Début",
        end: "Fin",
        locationName: "Nom du lieu",
        locationPlaceholder: "Ex. : VICE CITY Lounge",
        address: "Adresse",
        city: "Ville",
        capacity: "Nombre maximum de participants",
        unlimited: "Laisser vide pour une capacité illimitée",
        paid: "Événement payant",
        paidHint: "Ajoutez votre propre lien de paiement du billet. VICE CITY ne reçoit et ne traite aucun paiement.",
        paymentLink: "Lien de paiement du billet",
        paymentPlaceholder: "https://...",
        submit: "Soumettre mon événement",
        submitting: "Envoi en cours...",
        review: "Après envoi, ton événement sera soumis à validation avant publication.",
        required: "Veuillez remplir tous les champs obligatoires.",
        dateError: "La date de fin doit être postérieure à la date de début.",
        locationError: "Veuillez renseigner le lieu ou la ville.",
        paymentError: "Veuillez saisir un lien de paiement valide.",
        success: "Événement soumis ! Il attend maintenant sa validation.",
        genericError: "Une erreur est survenue pendant la création.",
        loginError: "Votre session a expiré. Veuillez vous reconnecter.",
        capacityError: "La capacité doit être un nombre positif.",
        upload: "Téléversement de la photo...",
      };

  useEffect(() => {
    let active = true;

    async function checkAccess() {
      try {
        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError || !authData.user) {
          router.replace("/login");
          return;
        }

        const rpcClient = supabase as unknown as PremiumClient;
        const result = await rpcClient.rpc("user_has_active_premium", {
          target_user: authData.user.id,
        });

        if (!active) return;

        if (result.error) {
          setError(result.error.message);
          setPremium(false);
        } else {
          setPremium(result.data === true);
        }
      } catch {
        if (active) setPremium(false);
      } finally {
        if (active) setLoading(false);
      }
    }

    void checkAccess();

    return () => {
      active = false;
    };
  }, [supabase, router]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError(t.imageTypeError);
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError(t.imageSizeError);
      return;
    }

    setError("");
    setPreviewUrl(URL.createObjectURL(file));
    setSelectedImage(file);
  }

  function validateHttpUrl(value: string) {
    try {
      const parsed = new URL(value.trim());
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (submitting || !premium) return;

    if (!title.trim() || !startsAt || !endsAt) {
      setError(t.required);
      return;
    }

    const startDate = new Date(startsAt);
    const endDate = new Date(endsAt);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate <= startDate
    ) {
      setError(t.dateError);
      return;
    }

    if (!locationName.trim() && !city.trim()) {
      setError(t.locationError);
      return;
    }

    if (isPaid && !validateHttpUrl(paymentUrl)) {
      setError(t.paymentError);
      return;
    }

    const parsedCapacity = capacity.trim() ? Number(capacity) : null;

    if (
      parsedCapacity !== null &&
      (!Number.isInteger(parsedCapacity) || parsedCapacity <= 0)
    ) {
      setError(t.capacityError);
      return;
    }

    setSubmitting(true);
    let uploadedPath: string | null = null;

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        setError(t.loginError);
        return;
      }

      const user = authData.user;
      const rpcClient = supabase as unknown as PremiumClient;

      const premiumCheck = await rpcClient.rpc(
        "user_has_active_premium",
        { target_user: user.id }
      );

      if (premiumCheck.error || premiumCheck.data !== true) {
        setPremium(false);
        setError(t.premiumText);
        return;
      }

      let uploadedCoverUrl: string | null = null;

      if (selectedImage) {
        const extension =
          selectedImage.type === "image/jpeg"
            ? "jpg"
            : selectedImage.type === "image/png"
              ? "png"
              : "webp";

        uploadedPath = `${user.id}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("events")
          .upload(uploadedPath, selectedImage, {
            cacheControl: "3600",
            upsert: false,
            contentType: selectedImage.type,
          });

        if (uploadError) {
          setError(`${t.imageUploadError} ${uploadError.message}`);
          return;
        }

        const { data: publicUrlData } = supabase.storage
          .from("events")
          .getPublicUrl(uploadedPath);

        uploadedCoverUrl = publicUrlData.publicUrl;
      }

      const payload = {
        creator_id: user.id,
        title: title.trim(),
        description: description.trim() || null,
        cover_url: uploadedCoverUrl,
        visibility: "public",
        event_type: "in_person",
        status: "pending_review",
        starts_at: startDate.toISOString(),
        ends_at: endDate.toISOString(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        location_name: locationName.trim() || null,
        address: address.trim() || null,
        city: city.trim() || null,
        country: "Russia",
        online_url: null,
        is_paid: isPaid,
        ticket_price: 0,
        currency: "RUB",
        ticket_payment_url: isPaid ? paymentUrl.trim() : null,
        capacity: parsedCapacity,
        allow_waitlist: false,
      };

      const { error: insertError } = await supabase
        .from("events")
        .insert(payload);

      if (insertError) {
        if (uploadedPath) {
          await supabase.storage.from("events").remove([uploadedPath]);
          uploadedPath = null;
        }
        setError(insertError.message || t.genericError);
        return;
      }

      setSuccess(true);

      window.setTimeout(() => {
        router.push("/events");
        router.refresh();
      }, 1400);
    } catch {
      if (uploadedPath) {
        await supabase.storage.from("events").remove([uploadedPath]);
      }
      setError(t.genericError);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="vc-event-create">
        <div className="vc-event-create-loading">
          <LoaderCircle size={28} className="vc-event-create-spin" />
          <span>
            {ru
              ? "Проверка подписки Premium..."
              : "Vérification de votre abonnement Premium..."}
          </span>
        </div>
      </main>
    );
  }

  if (!premium) {
    return (
      <main className="vc-event-create">
        <div className="vc-event-create-shell">
          <Link href="/events" className="vc-event-create-back">
            <ArrowLeft size={17} /> {t.back}
          </Link>

          <section className="vc-event-premium-gate">
            <div className="vc-event-premium-icon">
              <Crown size={34} />
              <Sparkles size={17} />
            </div>
            <span className="vc-event-create-eyebrow">VICE CITY PREMIUM</span>
            <h1>{t.premium}</h1>
            <p>{t.premiumText}</p>
            {error && <p className="vc-event-create-error">{error}</p>}
            <Link href="/store/premium" className="vc-event-create-submit">
              <Crown size={17} /> {t.activate}
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="vc-event-create">
      <div className="vc-event-create-shell">
        <Link href="/events" className="vc-event-create-back">
          <ArrowLeft size={17} /> {t.back}
        </Link>

        <header className="vc-event-create-hero">
          <div className="vc-event-create-hero-content">
            <span className="vc-event-create-eyebrow">
              <Sparkles size={14} /> {t.eyebrow}
            </span>
            <h1>{t.title}</h1>
            <p>{t.subtitle}</p>
            <div className="vc-event-create-premium-label">
              <Crown size={15} /> VICE CITY PREMIUM
            </div>
          </div>
          <div className="vc-event-create-hero-art" aria-hidden="true">
            <div className="vc-event-create-orbit" />
            <div className="vc-event-create-art-stone">
              <CalendarDays size={48} />
              <strong>MAKE<br />IT<br />HAPPEN</strong>
              <small>VICE CITY EXPERIENCE</small>
            </div>
            <span className="vc-event-create-art-star">✦</span>
          </div>
        </header>

        <form className="vc-event-create-form" onSubmit={handleSubmit}>
          <section className="vc-event-form-section">
            <div className="vc-event-form-heading">
              <span className="vc-event-form-number">01</span>
              <div>
                <span>VICE CITY / EXPERIENCE</span>
                <h2>{t.sectionEvent}</h2>
              </div>
            </div>

            <div className="vc-event-form-grid">
              <label className="vc-event-field vc-event-field-full">
                <span>{t.eventTitle} *</span>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  minLength={3}
                  maxLength={150}
                  required
                  placeholder={t.titlePlaceholder}
                />
                <small>{title.length}/150</small>
              </label>

              <label className="vc-event-field vc-event-field-full">
                <span>{t.description}</span>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={10000}
                  rows={5}
                  placeholder={t.descriptionPlaceholder}
                />
                <small>{description.length}/10000</small>
              </label>

              <div className="vc-event-field vc-event-field-full">
                <span><ImagePlus size={15} /> {t.cover}</span>
                <label className="vc-event-image-picker">
                  <input
                    className="vc-event-image-file-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                  />
                  <ImagePlus size={19} />
                  <span>{t.chooseImage}</span>
                </label>
                <small className="vc-event-image-hint">{t.imageHint}</small>

                {previewUrl && (
                  <div className="vc-event-image-preview">
                    <img src={previewUrl} alt="Event cover preview" />
                    <button
                      type="button"
                      className="vc-event-image-remove"
                      onClick={() => { setPreviewUrl(""); setSelectedImage(null); }}
                      aria-label={t.removeImage}
                      title={t.removeImage}
                    >
                      <X size={17} />
                    </button>
                    <span>{selectedImage?.name}</span>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="vc-event-form-section">
            <div className="vc-event-form-heading">
              <span className="vc-event-form-number">02</span>
              <div>
                <span>VICE CITY / SCHEDULE</span>
                <h2>{t.sectionDate}</h2>
              </div>
            </div>

            <div className="vc-event-form-grid">
              <label className="vc-event-field">
                <span><CalendarDays size={15} /> {t.start} *</span>
                <input
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  required
                />
              </label>

              <label className="vc-event-field">
                <span><Clock3 size={15} /> {t.end} *</span>
                <input
                  type="datetime-local"
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                  required
                />
              </label>
            </div>
          </section>

          <section className="vc-event-form-section">
            <div className="vc-event-form-heading">
              <span className="vc-event-form-number">03</span>
              <div>
                <span>VICE CITY / LOCATION</span>
                <h2>{t.sectionLocation}</h2>
              </div>
            </div>

            <div className="vc-event-form-grid">
              <label className="vc-event-field">
                <span><MapPin size={15} /> {t.locationName}</span>
                <input
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  placeholder={t.locationPlaceholder}
                />
              </label>

              <label className="vc-event-field">
                <span>{t.address}</span>
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </label>

              <label className="vc-event-field vc-event-field-full">
                <span>{t.city} *</span>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required={!locationName.trim()}
                />
              </label>
            </div>
            <p className="vc-event-country-note">
              {ru ? "Страна: Россия" : "Pays : Russie"}
            </p>
          </section>

          <section className="vc-event-form-section">
            <div className="vc-event-form-heading">
              <span className="vc-event-form-number">04</span>
              <div>
                <span>VICE CITY / DETAILS</span>
                <h2>{t.sectionOptions}</h2>
              </div>
            </div>

            <div className="vc-event-form-grid">
              <label className="vc-event-field vc-event-field-full">
                <span><Users size={15} /> {t.capacity}</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  placeholder={t.unlimited}
                />
              </label>

              <div className="vc-event-paid-option vc-event-field-full">
                <label className="vc-event-paid-toggle">
                  <input
                    type="checkbox"
                    checked={isPaid}
                    onChange={(e) => setIsPaid(e.target.checked)}
                  />
                  <span className="vc-event-paid-check" />
                  <span>
                    <strong><Ticket size={16} /> {t.paid}</strong>
                    <small>{t.paidHint}</small>
                  </span>
                </label>

                {isPaid && (
                  <label className="vc-event-field vc-event-price-field">
                    <span>{t.paymentLink} *</span>
                    <input
                      type="url"
                      value={paymentUrl}
                      onChange={(e) => setPaymentUrl(e.target.value)}
                      placeholder={t.paymentPlaceholder}
                      required
                    />
                  </label>
                )}
              </div>
            </div>
          </section>

          {error && (
            <div className="vc-event-create-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="vc-event-create-success" role="status">
              <CheckCircle2 size={20} />
              <span>{t.success}</span>
            </div>
          )}

          <footer className="vc-event-create-footer">
            <p><Crown size={15} /> {t.review}</p>
            <button
              type="submit"
              className="vc-event-create-submit"
              disabled={submitting || success}
            >
              {submitting ? (
                <LoaderCircle size={18} className="vc-event-create-spin" />
              ) : (
                <Sparkles size={18} />
              )}
              {submitting ? t.submitting : t.submit}
            </button>
          </footer>
        </form>
      </div>
    </main>
  );
}