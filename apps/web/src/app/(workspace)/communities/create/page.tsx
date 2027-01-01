"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Users, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import "../communities.css";

export default function CreateCommunityPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const { locale } = useLanguage();
  const fr = locale === "fr";

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private" | "secret">("public");
  const [paid, setPaid] = useState(false);
  const [price, setPrice] = useState("100");
  const [approval, setApproval] = useState(false);
  const [allowPosts, setAllowPosts] = useState(true);
  const [maxMembers, setMaxMembers] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const cleanName = name.trim();
    const cleanDescription = description.trim();
    const numericPrice = Number(price);
    const numericMax = maxMembers.trim() ? Number(maxMembers) : null;

    if (cleanName.length < 2 || cleanName.length > 80) {
      setError(fr ? "Le nom doit contenir entre 2 et 80 caractères." : "Название должно содержать от 2 до 80 символов.");
      return;
    }
    if (cleanDescription.length > 3000) {
      setError(fr ? "La description est limitée à 3 000 caractères." : "Описание ограничено 3000 символами.");
      return;
    }
    if (paid && (!Number.isSafeInteger(numericPrice) || numericPrice <= 0)) {
      setError(fr ? "Le prix doit être un nombre entier positif de V-Coins." : "Цена должна быть положительным целым числом V-Coins.");
      return;
    }
    if (numericMax !== null && (!Number.isInteger(numericMax) || numericMax <= 0)) {
      setError(fr ? "La limite de membres doit être un entier positif." : "Лимит участников должен быть положительным целым числом.");
      return;
    }

    setBusy(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        router.push("/login");
        return;
      }

      const slugBase = cleanName.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const slug = `${slugBase || "community"}-${crypto.randomUUID().slice(0, 8)}`;

      const { data, error: insertError } = await supabase
        .from("communities")
        .insert({
          name: cleanName,
          slug,
          description: cleanDescription || null,
          owner_id: auth.user.id,
          visibility,
          membership_type: paid ? "paid" : "free",
          membership_price: paid ? numericPrice : 0,
          currency: "VCOIN",
          requires_approval: approval,
          allow_member_posts: allowPosts,
          max_members: numericMax,
          is_active: true,
        })
        .select("id")
        .single();

      if (insertError) throw insertError;
      router.push(`/communities/${data.id}`);
      router.refresh();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "";
      setError(message || (fr ? "La création a échoué. Vérifie tes permissions." : "Не удалось создать сообщество. Проверь права доступа."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="vc-communities vc-community-create-page">
      <Link href="/communities" className="vc-community-back"><ArrowLeft size={17} /> {fr ? "Toutes les communautés" : "Все сообщества"}</Link>
      <section className="vc-community-form-shell">
        <div className="vc-community-form-intro">
          <span className="vc-community-eyebrow"><Sparkles size={14} /> VICE CITY COMMUNITY</span>
          <h1>{fr ? "Crée ton propre univers." : "Создай свой мир."}</h1>
          <p>{fr ? "Définis ton espace, rassemble tes membres et fais grandir ton cercle." : "Создай пространство, собери участников и развивай своё сообщество."}</p>
          <div className="vc-community-form-art"><Users size={58} /><span>✦</span></div>
        </div>

        <form className="vc-community-form" onSubmit={submit}>
          <label>{fr ? "Nom de la communauté" : "Название сообщества"}
            <input value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required placeholder={fr ? "Ex. : Design & Créativité" : "Например: Дизайн и творчество"} />
          </label>
          <label>{fr ? "Description" : "Описание"}
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={3000} rows={5} placeholder={fr ? "De quoi parle ta communauté ?" : "О чём твоё сообщество?"} />
            <small>{description.length}/3000</small>
          </label>

          <div className="vc-community-form-divider" />
          <h2>{fr ? "Accès et adhésion" : "Доступ и членство"}</h2>

          <label>{fr ? "Visibilité" : "Видимость"}
            <select value={visibility} onChange={(event) => setVisibility(event.target.value as typeof visibility)}>
              <option value="public">{fr ? "Publique — visible par tous" : "Публичное — видно всем"}</option>
              <option value="private">{fr ? "Privée — accès réservé aux membres" : "Закрытое — доступ только участникам"}</option>
              <option value="secret">{fr ? "Secrète — sur invitation uniquement" : "Секретное — только по приглашению"}</option>
            </select>
          </label>

          <div className="vc-community-choice-row">
            <button type="button" className={!paid ? "selected" : ""} onClick={() => setPaid(false)}>
              <strong>{fr ? "Gratuite" : "Бесплатное"}</strong>
              <span>{fr ? "Adhésion sans paiement" : "Вступление без оплаты"}</span>
            </button>
            <button type="button" className={paid ? "selected" : ""} onClick={() => setPaid(true)}>
              <strong>{fr ? "Payante" : "Платное"}</strong>
              <span>{fr ? "Prix en V-Coins" : "Цена в V-Coins"}</span>
            </button>
          </div>

          {paid && (
            <label>{fr ? "Prix d'adhésion (V-Coins)" : "Стоимость членства (V-Coins)"}
              <input type="number" min="1" step="1" value={price} onChange={(event) => setPrice(event.target.value)} />
              <small className="vc-community-warning">{fr ? "Les paiements d'adhésion ne sont pas encore activés. La communauté sera créée, mais les nouveaux membres ne pourront pas acheter l'accès." : "Оплата членства пока не подключена. Сообщество будет создано, но новые участники не смогут оплатить доступ."}</small>
            </label>
          )}

          <label>{fr ? "Nombre maximum de membres (facultatif)" : "Максимальное число участников (необязательно)"}
            <input type="number" min="1" step="1" value={maxMembers} onChange={(event) => setMaxMembers(event.target.value)} placeholder={fr ? "Illimité" : "Без ограничений"} />
          </label>

          <label className="vc-community-checkbox">
            <input type="checkbox" checked={approval} onChange={(event) => setApproval(event.target.checked)} />
            <span><strong>{fr ? "Valider les demandes manuellement" : "Подтверждать заявки вручную"}</strong><small>{fr ? "Tu devras accepter chaque nouvelle demande." : "Ты будешь подтверждать каждую заявку."}</small></span>
          </label>
          <label className="vc-community-checkbox">
            <input type="checkbox" checked={allowPosts} onChange={(event) => setAllowPosts(event.target.checked)} />
            <span><strong>{fr ? "Autoriser les publications des membres" : "Разрешить публикации участников"}</strong><small>{fr ? "Les membres pourront publier dans la communauté." : "Участники смогут публиковать записи в сообществе."}</small></span>
          </label>

          {error && <div className="vc-community-form-error">{error}</div>}
          <button type="submit" className="vc-community-primary vc-community-submit" disabled={busy}>
            {busy ? (fr ? "Création..." : "Создание...") : (fr ? "Créer la communauté" : "Создать сообщество")}
          </button>
        </form>
      </section>
    </main>
  );
}