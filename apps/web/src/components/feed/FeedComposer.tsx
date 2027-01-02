"use client";
import type { Locale } from "@/components/LanguageProvider";

import {
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/vc-button";

type Props = {
  onCreated: () => void;
  locale: Locale;
};

type TextStyle = {
  background: string;
  fontFamily: "inter" | "serif" | "rounded" | "mono" | "elegant";
  fontSize: "small" | "medium" | "large" | "xlarge";
};

type SelectedMedia = {
  file: File;
  url: string;
};

const MAX_FILES = 10;
const MAX_FILE_SIZE = 100 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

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

function getExtension(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension && /^[a-z0-9]{1,8}$/.test(extension)) {
    return extension;
  }

  const fallback: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/avif": "avif",
    "image/gif": "gif",
    "video/mp4": "mp4",
    "video/webm": "webm",
    "video/quicktime": "mov",
  };

  return fallback[file.type] ?? "bin";
}

export default function FeedComposer({ onCreated, locale }: Props) {
  const isRu = locale === "ru";
  const supabase = useMemo(() => createClient(), []);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [content, setContent] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [style, setStyle] = useState<TextStyle>(DEFAULT_STYLE);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const previews = useMemo<SelectedMedia[]>(
    () =>
      selectedFiles.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    [selectedFiles]
  );

  useEffect(() => {
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [previews]);

  const previewColor = contrastColor(style.background);

  function addFiles(fileList: FileList | null) {
    if (!fileList || loading) return;

    const incoming = Array.from(fileList);

    if (selectedFiles.length + incoming.length > MAX_FILES) {
      setError(
        isRu
          ? `Максимум ${MAX_FILES} файлов в одной публикации.`
          : `Maximum ${MAX_FILES} fichiers par publication.`
      );
      return;
    }

    for (const file of incoming) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(
          isRu
            ? `Неподдерживаемый формат: ${file.name}`
            : `Format non pris en charge : ${file.name}`
        );
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(
          isRu
            ? `Файл ${file.name} превышает 100 МБ.`
            : `Le fichier ${file.name} dépasse 100 Mo.`
        );
        return;
      }
    }

    setError("");
    setSelectedFiles((previous) => [...previous, ...incoming]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function removeFile(index: number) {
    if (loading) return;

    setSelectedFiles((previous) =>
      previous.filter((_, fileIndex) => fileIndex !== index)
    );
  }

  async function submitPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const text = content.trim();

    if ((!text && selectedFiles.length === 0) || loading) return;

    if (text.length > 5000) {
      setError(
        isRu
          ? "Максимум 5000 символов."
          : "Maximum 5 000 caractères."
      );
      return;
    }

    setLoading(true);
    setError("");

    let createdPostId: string | null = null;
    const uploadedPaths: string[] = [];

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        throw new Error(
          isRu
            ? "Войдите в аккаунт, чтобы опубликовать."
            : "Connecte-toi pour publier."
        );
      }

      const userId = authData.user.id;

      const { data: post, error: insertError } = await supabase
        .from("posts")
        .insert({
          author_id: userId,
          content: text,
          visibility,
          text_style: style,
        })
        .select("id")
        .single();

      if (insertError) throw insertError;
      if (!post?.id) throw new Error("Post ID unavailable.");

      createdPostId = post.id;

      if (selectedFiles.length > 0) {
        const mediaRows: {
          post_id: string;
          media_url: string;
          media_type: string;
          position: number;
        }[] = [];

        for (let index = 0; index < selectedFiles.length; index += 1) {
          const file = selectedFiles[index];
          const extension = getExtension(file);
          const safeName = `${Date.now()}-${index}.${extension}`;
          const storagePath = `${post.id}/${safeName}`;

          const { error: uploadError } = await supabase.storage
            .from("post-media")
            .upload(storagePath, file, {
              cacheControl: "3600",
              contentType: file.type,
              upsert: false,
            });

          if (uploadError) throw uploadError;

          uploadedPaths.push(storagePath);

          mediaRows.push({
            post_id: post.id,
            // Le chemin est stocké, pas une URL publique :
            // le bucket post-media est privé.
            media_url: storagePath,
            media_type: file.type.startsWith("video/")
              ? "video"
              : "image",
            position: index,
          });
        }

        const { error: mediaInsertError } = await supabase
          .from("post_media")
          .insert(mediaRows);

        if (mediaInsertError) throw mediaInsertError;
      }

      setContent("");
      setVisibility("public");
      setStyle(DEFAULT_STYLE);
      setCustomizeOpen(false);
      setSelectedFiles([]);
      setError("");

      onCreated();
    } catch (err) {
      // Nettoyage des fichiers déjà envoyés si la publication échoue.
      if (uploadedPaths.length > 0) {
        await supabase.storage
          .from("post-media")
          .remove(uploadedPaths);
      }

      // Suppression du post incomplet.
      if (createdPostId) {
        await supabase
          .from("posts")
          .delete()
          .eq("id", createdPostId);
      }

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
          {isRu
            ? "Поделитесь своими мыслями..."
            : "Quoi de neuf dans ta ville ?"}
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
        disabled={loading}
      />

      {previews.length > 0 && (
        <div
          className="vc-composer-media-preview"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
            gap: 12,
            marginTop: 14,
          }}
        >
          {previews.map((preview, index) => {
            const isVideo = preview.file.type.startsWith("video/");

            return (
              <div
                key={`${preview.file.name}-${index}`}
                style={{
                  position: "relative",
                  minWidth: 0,
                  overflow: "hidden",
                  borderRadius: 14,
                  background: "#10251f",
                  border: "1px solid rgba(183, 151, 92, .35)",
                }}
              >
                {isVideo ? (
                  <video
                    src={preview.url}
                    controls
                    preload="metadata"
                    style={{
                      display: "block",
                      width: "100%",
                      aspectRatio: "1 / 1",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <img
                    src={preview.url}
                    alt={preview.file.name}
                    style={{
                      display: "block",
                      width: "100%",
                      aspectRatio: "1 / 1",
                      objectFit: "cover",
                    }}
                  />
                )}

                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  disabled={loading}
                  aria-label={isRu ? "Удалить файл" : "Retirer le fichier"}
                  style={{
                    position: "absolute",
                    top: 7,
                    right: 7,
                    width: 30,
                    height: 30,
                    border: 0,
                    borderRadius: 999,
                    background: "rgba(10, 20, 17, .85)",
                    color: "#fff",
                    cursor: "pointer",
                    fontSize: 18,
                  }}
                >
                  ×
                </button>

                <div
                  style={{
                    padding: "6px 8px",
                    color: "#fff",
                    fontSize: 11,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {preview.file.name}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="vc-composer-customize">
        <Button
          variant="secondary"
          size="md"
          type="button"
          className={`vc-style-toggle ${customizeOpen ? "active" : ""}`}
          onClick={() => setCustomizeOpen((value) => !value)}
          aria-expanded={customizeOpen}
        >
          <span className="vc-style-toggle-icon">Aa</span>
          {isRu ? "Оформление текста" : "Personnaliser le texte"}
          <span className="vc-style-toggle-arrow">
            {customizeOpen ? "−" : "+"}
          </span>
        </Button>

        {customizeOpen && (
          <div className="vc-style-editor">
            <div className="vc-style-section">
              <div className="vc-style-heading">
                <strong>
                  {isRu ? "Цвет фона" : "Couleur d’arrière-plan"}
                </strong>
                <span>17 {isRu ? "цветов" : "couleurs"}</span>
              </div>

              <div className="vc-color-palette">
                {COLORS.map((color) => (
                  <Button
                    variant="ghost"
                    size="sm"
                    key={color}
                    type="button"
                    className={`vc-color-swatch ${
                      style.background === color ? "selected" : ""
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() =>
                      setStyle((current) => ({
                        ...current,
                        background: color,
                      }))
                    }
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
                  <Button
                    variant="secondary"
                    size="sm"
                    key={font.id}
                    type="button"
                    className={`vc-style-option font-${font.id} ${
                      style.fontFamily === font.id ? "selected" : ""
                    }`}
                    onClick={() =>
                      setStyle((current) => ({
                        ...current,
                        fontFamily: font.id,
                      }))
                    }
                    aria-pressed={style.fontFamily === font.id}
                  >
                    {isRu ? font.ru : font.fr}
                  </Button>
                ))}
              </div>
            </div>

            <div className="vc-style-section">
              <div className="vc-style-heading">
                <strong>
                  {isRu ? "Размер текста" : "Taille du texte"}
                </strong>
              </div>
              <div className="vc-style-options">
                {SIZE_OPTIONS.map((size) => (
                  <Button
                    variant="secondary"
                    size="sm"
                    key={size.id}
                    type="button"
                    className={`vc-style-option size-${size.id} ${
                      style.fontSize === size.id ? "selected" : ""
                    }`}
                    onClick={() =>
                      setStyle((current) => ({
                        ...current,
                        fontSize: size.id,
                      }))
                    }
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
                style={{
                  backgroundColor: style.background,
                  color: previewColor,
                }}
              >
                {content.trim() ||
                  (isRu
                    ? "Ваш текст появится здесь..."
                    : "Ton texte apparaîtra ici...")}
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              type="button"
              className="vc-style-reset"
              onClick={() => setStyle(DEFAULT_STYLE)}
            >
              {isRu ? "Сбросить оформление" : "Réinitialiser le style"}
            </Button>
          </div>
        )}
      </div>

      <div
        className="vc-composer-media-actions"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 10,
          marginTop: 14,
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_TYPES.join(",")}
          multiple
          hidden
          disabled={loading}
          onChange={(event) => addFiles(event.target.files)}
        />

        <Button
          variant="secondary"
          size="md"
          type="button"
          disabled={loading || selectedFiles.length >= MAX_FILES}
          onClick={() => fileInputRef.current?.click()}
        >
          <span>▧</span>
          {isRu ? "Фото и видео" : "Photos et vidéos"}
        </Button>

        <span style={{ fontSize: 12, opacity: 0.7 }}>
          {selectedFiles.length}/{MAX_FILES} · 100 Mo / fichier
        </span>
      </div>

      <div className="vc-composer-footer">
        <div className="vc-composer-tools">
          <label className="vc-visibility-control">
            <span>◉</span>
            <select
              value={visibility}
              onChange={(event) => setVisibility(event.target.value)}
              aria-label={isRu ? "Видимость" : "Visibilité"}
              disabled={loading}
            >
              <option value="public">
                {isRu ? "Все" : "Public"}
              </option>
              <option value="followers">
                {isRu ? "Подписчики" : "Abonnés"}
              </option>
            </select>
          </label>

          <span className="vc-character-count">
            {content.length}/5000
          </span>
        </div>

        <Button
          variant="primary"
          size="md"
          className="vc-publish-button"
          type="submit"
          disabled={
            (!content.trim() && selectedFiles.length === 0) || loading
          }
        >
          {loading
            ? isRu
              ? "Публикация..."
              : "Publication..."
            : isRu
              ? "Опубликовать"
              : "Publier"}
          <span>↗</span>
        </Button>
      </div>

      {error && (
        <p className="vc-feed-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}