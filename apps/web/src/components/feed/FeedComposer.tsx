"use client";

import { FormEvent, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/vc-button";

type Props = {
  onCreated: () => void;
  locale: "fr" | "ru";
};

type TextStyle = {
  background: string;
  fontFamily: "inter" | "serif" | "rounded" | "mono" | "elegant";
  fontSize: "small" | "medium" | "large" | "xlarge";
};

const COLORS = [
  "#FFFFFF", "#F1F5F9", "#DCEBFF", "#BDE0FE",
  "#A8DADC", "#C7F9CC", "#FDE68A", "#FED7AA",
  "#FBCFE8", "#E9D5FF", "#DDD6FE", "#C4B5FD",
  "#1E293B", "#172554", "#312E81", "#581C87",
  "#881337",
];

const DEFAULT_STYLE: TextStyle = {
  background: "#FFFFFF",
  fontFamily: "inter",
  fontSize: "medium",
};

const FONT_OPTIONS: {
  id: TextStyle["fontFamily"];
  fr: string;
  ru: string;
}[] = [
  { id: "inter", fr: "Moderne", ru: "Современный" },
  { id: "serif", fr: "Classique", ru: "Классический" },
  { id: "rounded", fr: "Arrondie", ru: "Округлый" },
  { id: "mono", fr: "Technique", ru: "Технический" },
  { id: "elegant", fr: "Élégante", ru: "Элегантный" },
];

const SIZE_OPTIONS: {
  id: TextStyle["fontSize"];
  fr: string;
  ru: string;
}[] = [
  { id: "small", fr: "Petit", ru: "Маленький" },
  { id: "medium", fr: "Normal", ru: "Обычный" },
  { id: "large", fr: "Grand", ru: "Большой" },
  { id: "xlarge", fr: "Très grand", ru: "Очень большой" },
];

function contrastColor(hex: string) {
  const value = hex.replace("#", "");
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 145 ? "#172033" : "#FFFFFF";
}

export default function FeedComposer({ onCreated, locale }: Props) {
  const isRu = locale === "ru";
  const supabase = useMemo(() => createClient(), []);

  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [style, setStyle] = useState<TextStyle>(DEFAULT_STYLE);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const previewColor = contrastColor(style.background);

  async function submitPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = content.trim();

    if (!text || loading) return;

    if (text.length > 5000) {
      setError(isRu ? "Максимум 5000 символов." : "Maximum 5 000 caractères.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();

      if (authError || !authData.user) {
        throw new Error(
          isRu ? "Войдите в аккаунт, чтобы опубликовать." : "Connecte-toi pour publier."
        );
      }

      const { error: insertError } = await supabase.from("posts").insert({
        author_id: authData.user.id,
        content: text,
        visibility,
        text_style: style,
      });

      if (insertError) throw insertError;

      setContent("");
      setVisibility("public");
      setStyle(DEFAULT_STYLE);
      setCustomizeOpen(false);
      onCreated();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isRu
            ? "Не удалось опубликовать."
            : "Impossible de publier."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="vc-composer" onSubmit={submitPost}>
      <div className="vc-composer-top">
        <div className="vc-composer-avatar">VC</div>
        <div className="vc-composer-prompt">
          {isRu ? "Поделитесь своими мыслями..." : "Quoi de neuf dans ta ville ?"}
        </div>
      </div>

      <textarea
        className="vc-composer-textarea"
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder={
          isRu
            ? "Расскажите, что у вас нового..."
            : "Partage une idée, une expérience, une actualité..."
        }
        maxLength={5000}
        rows={4}
      />

      <div className="vc-composer-customize">
        <Button variant="secondary" size="md"
          type="button"
          className={`vc-style-toggle ${customizeOpen ? "active" : ""}`}
          onClick={() => setCustomizeOpen((value) => !value)}
          aria-expanded={customizeOpen}
        >
          <span className="vc-style-toggle-icon">Aa</span>
          {isRu ? "Оформление текста" : "Personnaliser le texte"}
          <span className="vc-style-toggle-arrow">{customizeOpen ? "−" : "+"}</span>
        </Button>

        {customizeOpen && (
          <div className="vc-style-editor">
            <div className="vc-style-section">
              <div className="vc-style-heading">
                <strong>{isRu ? "Цвет фона" : "Couleur d’arrière-plan"}</strong>
                <span>17 {isRu ? "цветов" : "couleurs"}</span>
              </div>

              <div className="vc-color-palette">
                {COLORS.map((color) => (
                  <Button variant="ghost" size="sm"
                    key={color}
                    type="button"
                    className={`vc-color-swatch ${style.background === color ? "selected" : ""}`}
                    style={{ backgroundColor: color }}
                    onClick={() => setStyle((current) => ({ ...current, background: color }))}
                    aria-label={color}
                    aria-pressed={style.background === color}
                    title={color}
                  >
                    {style.background === color && <span>✓</span>}
                  </Button>
                ))}
              </div>
            </div>

            <div className="vc-style-section">
              <div className="vc-style-heading">
                <strong>{isRu ? "Шрифт" : "Police"}</strong>
              </div>
              <div className="vc-style-options">
                {FONT_OPTIONS.map((font) => (
                  <Button variant="secondary" size="sm"
                    key={font.id}
                    type="button"
                    className={`vc-style-option font-${font.id} ${style.fontFamily === font.id ? "selected" : ""}`}
                    onClick={() => setStyle((current) => ({ ...current, fontFamily: font.id }))}
                    aria-pressed={style.fontFamily === font.id}
                  >
                    {isRu ? font.ru : font.fr}
                  </Button>
                ))}
              </div>
            </div>

            <div className="vc-style-section">
              <div className="vc-style-heading">
                <strong>{isRu ? "Размер текста" : "Taille du texte"}</strong>
              </div>
              <div className="vc-style-options">
                {SIZE_OPTIONS.map((size) => (
                  <Button variant="secondary" size="sm"
                    key={size.id}
                    type="button"
                    className={`vc-style-option size-${size.id} ${style.fontSize === size.id ? "selected" : ""}`}
                    onClick={() => setStyle((current) => ({ ...current, fontSize: size.id }))}
                    aria-pressed={style.fontSize === size.id}
                  >
                    {isRu ? size.ru : size.fr}
                  </Button>
                ))}
              </div>
            </div>

            <div className="vc-style-preview-wrap">
              <span className="vc-style-preview-label">
                {isRu ? "Предварительный просмотр" : "Aperçu"}
              </span>
              <div
                className={`vc-style-preview font-${style.fontFamily} size-${style.fontSize}`}
                style={{ backgroundColor: style.background, color: previewColor }}
              >
                {content.trim() || (isRu ? "Ваш текст появится здесь..." : "Ton texte apparaîtra ici...")}
              </div>
            </div>

            <Button variant="ghost" size="sm"
              type="button"
              className="vc-style-reset"
              onClick={() => setStyle(DEFAULT_STYLE)}
            >
              {isRu ? "Сбросить оформление" : "Réinitialiser le style"}
            </Button>
          </div>
        )}
      </div>

      <div className="vc-composer-footer">
        <div className="vc-composer-tools">
          <label className="vc-visibility-control">
            <span>◉</span>
            <select
              value={visibility}
              onChange={(event) => setVisibility(event.target.value)}
              aria-label={isRu ? "Видимость" : "Visibilité"}
            >
              <option value="public">{isRu ? "Все" : "Public"}</option>
              <option value="followers">{isRu ? "Подписчики" : "Abonnés"}</option>
            </select>
          </label>
          <span className="vc-character-count">{content.length}/5000</span>
        </div>

        <Button variant="primary" size="md"
          className="vc-publish-button"
          type="submit"
          disabled={!content.trim() || loading}
        >
          {loading
            ? isRu ? "Публикация..." : "Publication..."
            : isRu ? "Опубликовать" : "Publier"}
          <span>↗</span>
        </Button>
      </div>

      {error && <p className="vc-feed-error">{error}</p>}
    </form>
  );
}
