"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, PointerEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Locale } from "@vice-city/shared/i18n";

type ContentType = "post" | "story" | "short" | "text";
type Ratio = "original" | "1:1" | "4:5" | "16:9";
type Filter = "none" | "mono" | "vintage" | "warm" | "cool";
type Visibility = "public" | "followers" | "private";

type MediaItem = {
  id: string;
  file: File;
  url: string;
  kind: "image" | "video";
};

type Point = { x: number; y: number };
type Stroke = { points: Point[]; color: string; width: number };

type Snapshot = {
  ratio: Ratio;
  rotation: number;
  zoom: number;
  brightness: number;
  contrast: number;
  saturation: number;
  filter: Filter;
  intensity: number;
  text: string;
  stickers: string[];
  strokes: Stroke[];
};

const translations: Record<Locale, Record<string, string>> = {
  ru: {
    title: "Создать публикацию",
    subtitle: "Поделитесь моментом с сообществом VICE CITY",
    post: "Публикация",
    story: "История",
    short: "Короткое видео",
    text: "Текст",
    gallery: "Выбрать файлы",
    camera: "Камера",
    empty: "Добавьте фотографии или видео",
    limit: "До 10 файлов · Максимум 100 МБ на файл",
    next: "Продолжить",
    back: "Назад",
    editor: "Редактор",
    step2: "Шаг 2 из 3 · Редактирование",
    format: "Формат",
    original: "Оригинал",
    square: "Квадрат 1:1",
    portrait: "Портрет 4:5",
    landscape: "Альбом 16:9",
    rotate: "Повернуть",
    zoom: "Масштаб",
    filter: "Фильтр",
    none: "Оригинал",
    mono: "Ч/Б",
    vintage: "Винтаж",
    warm: "Тёплый",
    cool: "Холодный",
    intensity: "Интенсивность",
    brightness: "Яркость",
    contrast: "Контраст",
    saturation: "Насыщенность",
    addText: "Текст на фото",
    textPlaceholder: "Введите текст...",
    stickers: "Стикеры",
    draw: "Рисование",
    undo: "Отменить",
    redo: "Повторить",
    clear: "Очистить",
    export: "Скачать фото",
    mute: "Без звука",
    unmute: "Со звуком",
    start: "Начало",
    end: "Конец",
    videoNote: "Оригинальное видео будет загружено без обрезки.",
    remove: "Удалить",
    previous: "Предыдущий",
    following: "Следующий",
    selected: "Выбрано файлов",
    textOnly: "Текстовая публикация",
    choose: "Выберите формат публикации",
    unsupported: "Этот формат пока недоступен.",
    caption: "Описание публикации",
    captionPlaceholder: "Что хотите рассказать?",
    visibility: "Кто увидит публикацию?",
    public: "Все пользователи",
    followers: "Мои подписчики",
    private: "Только я",
    comments: "Разрешить комментарии",
    likes: "Разрешить отметки «Нравится»",
    publish: "Опубликовать",
    publishing: "Публикация...",
    publishTitle: "Настройки публикации",
    step3: "Шаг 3 из 3 · Публикация",
    login: "Войдите в аккаунт, чтобы опубликовать.",
    emptyPost: "Добавьте текст или медиафайл.",
    uploadError: "Не удалось загрузить медиафайл. Попробуйте ещё раз.",
    publishError: "Не удалось создать публикацию.",
    invalidFile: "Поддерживаются изображения и видео размером до 100 МБ.",
    notReady: "Истории и короткие видео будут подключены отдельным режимом публикации.",
    characters: "символов",
    dragHint: "Выберите файлы с устройства или сделайте снимок",
    ready: "Всё готово к публикации",
  },
  fr: {
    title: "Créer une publication",
    subtitle: "Partagez un moment avec la communauté VICE CITY",
    post: "Publication",
    story: "Story",
    short: "Vidéo courte",
    text: "Texte",
    gallery: "Choisir des fichiers",
    camera: "Caméra",
    empty: "Ajoutez des photos ou des vidéos",
    limit: "Jusqu'à 10 fichiers · 100 Mo maximum par fichier",
    next: "Continuer",
    back: "Retour",
    editor: "Éditeur",
    step2: "Étape 2 sur 3 · Modification",
    format: "Format",
    original: "Original",
    square: "Carré 1:1",
    portrait: "Portrait 4:5",
    landscape: "Paysage 16:9",
    rotate: "Rotation",
    zoom: "Zoom",
    filter: "Filtre",
    none: "Original",
    mono: "Noir et blanc",
    vintage: "Vintage",
    warm: "Chaud",
    cool: "Froid",
    intensity: "Intensité",
    brightness: "Luminosité",
    contrast: "Contraste",
    saturation: "Saturation",
    addText: "Texte sur la photo",
    textPlaceholder: "Écrivez votre texte...",
    stickers: "Autocollants",
    draw: "Dessin",
    undo: "Annuler",
    redo: "Rétablir",
    clear: "Effacer",
    export: "Télécharger la photo",
    mute: "Couper le son",
    unmute: "Activer le son",
    start: "Début",
    end: "Fin",
    videoNote: "La vidéo originale sera publiée sans découpage.",
    remove: "Supprimer",
    previous: "Précédent",
    following: "Suivant",
    selected: "Fichiers sélectionnés",
    textOnly: "Publication texte",
    choose: "Choisissez un format de publication",
    unsupported: "Ce format n'est pas encore disponible.",
    caption: "Description de la publication",
    captionPlaceholder: "Que souhaitez-vous partager ?",
    visibility: "Qui peut voir cette publication ?",
    public: "Tout le monde",
    followers: "Mes abonnés",
    private: "Moi uniquement",
    comments: "Autoriser les commentaires",
    likes: "Autoriser les mentions J'aime",
    publish: "Publier",
    publishing: "Publication...",
    publishTitle: "Paramètres de publication",
    step3: "Étape 3 sur 3 · Publication",
    login: "Connectez-vous pour publier.",
    emptyPost: "Ajoutez un texte ou un fichier média.",
    uploadError: "Impossible de téléverser le média. Réessayez.",
    publishError: "Impossible de créer la publication.",
    invalidFile: "Images et vidéos acceptées, jusqu'à 100 Mo par fichier.",
    notReady: "Les stories et les vidéos courtes auront leur propre mode de publication.",
    characters: "caractères",
    dragHint: "Choisissez des fichiers ou prenez une photo",
    ready: "Tout est prêt pour la publication",
  },
  en: {
    title: "Create a post",
    subtitle: "Share a moment with the VICE CITY community",
    post: "Post",
    story: "Story",
    short: "Short video",
    text: "Text",
    gallery: "Choose files",
    camera: "Camera",
    empty: "Add photos or videos",
    limit: "Up to 10 files · 100 MB maximum per file",
    next: "Continue",
    back: "Back",
    editor: "Editor",
    step2: "Step 2 of 3 · Editing",
    format: "Format",
    original: "Original",
    square: "Square 1:1",
    portrait: "Portrait 4:5",
    landscape: "Landscape 16:9",
    rotate: "Rotate",
    zoom: "Zoom",
    filter: "Filter",
    none: "Original",
    mono: "B&W",
    vintage: "Vintage",
    warm: "Warm",
    cool: "Cool",
    intensity: "Intensity",
    brightness: "Brightness",
    contrast: "Contrast",
    saturation: "Saturation",
    addText: "Text on photo",
    textPlaceholder: "Enter your text...",
    stickers: "Stickers",
    draw: "Drawing",
    undo: "Undo",
    redo: "Redo",
    clear: "Clear",
    export: "Download photo",
    mute: "Mute",
    unmute: "Unmute",
    start: "Start",
    end: "End",
    videoNote: "The original video will be uploaded without trimming.",
    remove: "Remove",
    previous: "Previous",
    following: "Next",
    selected: "Files selected",
    textOnly: "Text-only post",
    choose: "Choose a publication format",
    unsupported: "This format is not available yet.",
    caption: "Post description",
    captionPlaceholder: "What would you like to share?",
    visibility: "Who can see this post?",
    public: "Everyone",
    followers: "My followers",
    private: "Only me",
    comments: "Allow comments",
    likes: "Allow likes",
    publish: "Publish",
    publishing: "Publishing...",
    publishTitle: "Post settings",
    step3: "Step 3 of 3 · Publish",
    login: "Sign in to publish.",
    emptyPost: "Add text or a media file.",
    uploadError: "Could not upload the media. Please try again.",
    publishError: "Could not create the post.",
    invalidFile: "Images and videos up to 100 MB are supported.",
    notReady: "Stories and short videos will have their own publishing flow.",
    characters: "characters",
    dragHint: "Choose files from your device or take a photo",
    ready: "Ready to publish",
  },
  es: {
    title: "Crear publicación",
    subtitle: "Comparte un momento con la comunidad VICE CITY",
    post: "Publicación",
    story: "Historia",
    short: "Vídeo corto",
    text: "Texto",
    gallery: "Elegir archivos",
    camera: "Cámara",
    empty: "Añade fotos o vídeos",
    limit: "Hasta 10 archivos · Máximo 100 MB por archivo",
    next: "Continuar",
    back: "Volver",
    editor: "Editor",
    step2: "Paso 2 de 3 · Edición",
    format: "Formato",
    original: "Original",
    square: "Cuadrado 1:1",
    portrait: "Vertical 4:5",
    landscape: "Horizontal 16:9",
    rotate: "Girar",
    zoom: "Zoom",
    filter: "Filtro",
    none: "Original",
    mono: "Blanco y negro",
    vintage: "Vintage",
    warm: "Cálido",
    cool: "Frío",
    intensity: "Intensidad",
    brightness: "Brillo",
    contrast: "Contraste",
    saturation: "Saturación",
    addText: "Texto en la foto",
    textPlaceholder: "Escribe tu texto...",
    stickers: "Pegatinas",
    draw: "Dibujar",
    undo: "Deshacer",
    redo: "Rehacer",
    clear: "Borrar",
    export: "Descargar foto",
    mute: "Silenciar",
    unmute: "Activar sonido",
    start: "Inicio",
    end: "Fin",
    videoNote: "El vídeo original se publicará sin recortes.",
    remove: "Eliminar",
    previous: "Anterior",
    following: "Siguiente",
    selected: "Archivos seleccionados",
    textOnly: "Publicación de texto",
    choose: "Elige un formato de publicación",
    unsupported: "Este formato todavía no está disponible.",
    caption: "Descripción de la publicación",
    captionPlaceholder: "¿Qué quieres compartir?",
    visibility: "¿Quién puede ver esta publicación?",
    public: "Todo el mundo",
    followers: "Mis seguidores",
    private: "Solo yo",
    comments: "Permitir comentarios",
    likes: "Permitir Me gusta",
    publish: "Publicar",
    publishing: "Publicando...",
    publishTitle: "Configuración de publicación",
    step3: "Paso 3 de 3 · Publicación",
    login: "Inicia sesión para publicar.",
    emptyPost: "Añade texto o un archivo multimedia.",
    uploadError: "No se pudo subir el archivo. Inténtalo de nuevo.",
    publishError: "No se pudo crear la publicación.",
    invalidFile: "Se admiten imágenes y vídeos de hasta 100 MB.",
    notReady: "Las historias y los vídeos cortos tendrán su propio modo de publicación.",
    characters: "caracteres",
    dragHint: "Elige archivos o toma una foto",
    ready: "Todo listo para publicar",
  },
};

const initialSnapshot: Snapshot = {
  ratio: "original",
  rotation: 0,
  zoom: 1,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  filter: "none",
  intensity: 100,
  text: "",
  stickers: [],
  strokes: [],
};

const MAX_FILES = 10;
const MAX_FILE_SIZE = 100 * 1024 * 1024;

const supportedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

const filterCss = (filter: Filter, intensity: number) => {
  const amount = intensity / 100;

  if (filter === "mono") return `grayscale(${amount})`;
  if (filter === "vintage") return `sepia(${amount * 0.65})`;
  if (filter === "warm") {
    return `sepia(${amount * 0.35}) saturate(${1 + amount * 0.25})`;
  }
  if (filter === "cool") {
    return `saturate(${1 + amount * 0.15}) hue-rotate(${amount * 12}deg)`;
  }

  return "none";
};

async function createEditedImageFile(
  item: MediaItem,
  settings: Snapshot,
): Promise<File> {
  const image = new Image();
  image.src = item.url;

  await image.decode();

  const sourceRatio = image.naturalWidth / image.naturalHeight;

  let targetRatio = sourceRatio;

  if (settings.ratio === "1:1") targetRatio = 1;
  if (settings.ratio === "4:5") targetRatio = 4 / 5;
  if (settings.ratio === "16:9") targetRatio = 16 / 9;

  let sw = image.naturalWidth;
  let sh = image.naturalHeight;

  if (sourceRatio > targetRatio) {
    sw = sh * targetRatio;
  } else {
    sh = sw / targetRatio;
  }

  const rotated = Math.abs(settings.rotation % 180) === 90;
  const outputWidth = Math.round(rotated ? sh : sw);
  const outputHeight = Math.round(rotated ? sw : sh);

  const canvas = document.createElement("canvas");
  canvas.width = outputWidth;
  canvas.height = outputHeight;

  const ctx = canvas.getContext("2d");

  if (!ctx) throw new Error("Canvas unavailable");

  ctx.translate(outputWidth / 2, outputHeight / 2);
  ctx.rotate((settings.rotation * Math.PI) / 180);
  ctx.scale(settings.zoom, settings.zoom);

  ctx.filter = [
    `brightness(${settings.brightness}%)`,
    `contrast(${settings.contrast}%)`,
    `saturate(${settings.saturation}%)`,
    filterCss(settings.filter, settings.intensity),
  ].join(" ");

  ctx.drawImage(
    image,
    (image.naturalWidth - sw) / 2,
    (image.naturalHeight - sh) / 2,
    sw,
    sh,
    -sw / 2,
    -sh / 2,
    sw,
    sh,
  );

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.filter = "none";

  settings.strokes.forEach((stroke) => {
    if (!stroke.points.length) return;

    ctx.beginPath();
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width * (outputWidth / 400);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.moveTo(
      stroke.points[0].x * outputWidth,
      stroke.points[0].y * outputHeight,
    );

    stroke.points.slice(1).forEach((point) => {
      ctx.lineTo(point.x * outputWidth, point.y * outputHeight);
    });

    ctx.stroke();
  });

  if (settings.text.trim()) {
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "rgba(0,0,0,.7)";
    ctx.lineWidth = Math.max(2, outputWidth / 250);
    ctx.textAlign = "center";
    ctx.font = `bold ${Math.max(20, outputWidth / 16)}px Arial`;
    ctx.strokeText(
      settings.text,
      outputWidth / 2,
      outputHeight * 0.85,
      outputWidth * 0.9,
    );
    ctx.fillText(
      settings.text,
      outputWidth / 2,
      outputHeight * 0.85,
      outputWidth * 0.9,
    );
  }

  settings.stickers.forEach((sticker, index) => {
    ctx.font = `${Math.max(28, outputWidth / 10)}px Arial`;
    ctx.textAlign = "center";
    ctx.fillText(
      sticker,
      outputWidth * (0.25 + (index % 3) * 0.25),
      outputHeight * (0.25 + Math.floor(index / 3) * 0.18),
    );
  });

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", 0.92);
  });

  if (!blob) throw new Error("Image export failed");

  const baseName = item.file.name.replace(/\.[^.]+$/, "") || "city-image";

  return new File([blob], `${baseName}.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
}

export function MediaSelectionStep({ locale }: { locale: Locale }) {
  const router = useRouter();
  const t = translations[locale] ?? translations.en;

  const [contentType, setContentType] = useState<ContentType>("post");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [editing, setEditing] = useState(false);

  const [settings, setSettings] = useState<Snapshot>(initialSnapshot);
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [future, setFuture] = useState<Snapshot[]>([]);

  const [drawing, setDrawing] = useState(false);
  const [muted, setMuted] = useState(true);
  const [videoStart, setVideoStart] = useState(0);
  const [videoEnd, setVideoEnd] = useState(0);

  const [caption, setCaption] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("public");
  const [commentsEnabled, setCommentsEnabled] = useState(true);
  const [likesEnabled, setLikesEnabled] = useState(true);

  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");

  const [penColor, setPenColor] = useState("#2563EB");
  const [penWidth, setPenWidth] = useState(4);

  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const itemsRef = useRef<MediaItem[]>(items);

  const active = items[activeIndex];

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, []);

  useEffect(() => {
    const canvas = overlayRef.current;
    const container = previewRef.current;

    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);

    settings.strokes.forEach((stroke) => {
      if (!stroke.points.length) return;

      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.moveTo(
        stroke.points[0].x * rect.width,
        stroke.points[0].y * rect.height,
      );

      stroke.points.slice(1).forEach((point) => {
        ctx.lineTo(point.x * rect.width, point.y * rect.height);
      });

      ctx.stroke();
    });
  }, [settings.strokes, activeIndex, editing]);

  const update = (patch: Partial<Snapshot>) => {
    setHistory((previous) => [...previous.slice(-19), settings]);
    setFuture([]);
    setSettings((previous) => ({ ...previous, ...patch }));
  };

  const undo = () => {
    if (!history.length) return;

    setFuture((previous) => [settings, ...previous]);
    setSettings(history[history.length - 1]);
    setHistory((previous) => previous.slice(0, -1));
  };

  const redo = () => {
    if (!future.length) return;

    setHistory((previous) => [...previous, settings]);
    setSettings(future[0]);
    setFuture((previous) => previous.slice(1));
  };

  const addFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (!files.length) return;

    const remaining = MAX_FILES - items.length;

    const accepted = files.filter((file) => {
      return (
        supportedMimeTypes.includes(file.type) &&
        file.size <= MAX_FILE_SIZE
      );
    });

    if (!accepted.length) {
      setError(t.invalidFile);
      return;
    }

    const newItems: MediaItem[] = accepted
      .slice(0, remaining)
      .map((file) => ({
        id: crypto.randomUUID(),
        file,
        url: URL.createObjectURL(file),
        kind: file.type.startsWith("video/") ? "video" : "image",
      }));

    if (!newItems.length) {
      setError(t.limit);
      return;
    }

    setItems((previous) => [...previous, ...newItems]);
    setError("");
  };

  const removeItem = (id: string) => {
    const target = items.find((item) => item.id === id);

    if (target) URL.revokeObjectURL(target.url);

    const next = items.filter((item) => item.id !== id);

    setItems(next);
    setActiveIndex(Math.max(0, Math.min(activeIndex, next.length - 1)));
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;

    if (nextIndex < 0 || nextIndex >= items.length) return;

    const selectedId = items[activeIndex]?.id;
    const next = [...items];

    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];

    setItems(next);

    if (selectedId) {
      setActiveIndex(next.findIndex((item) => item.id === selectedId));
    }
  };

  const startDrawing = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = overlayRef.current;
    const rect = canvas?.getBoundingClientRect();

    if (!canvas || !rect) return;

    canvas.setPointerCapture(event.pointerId);

    const point = {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    };

    update({
      strokes: [
        ...settings.strokes,
        { points: [point], color: penColor, width: penWidth },
      ],
    });

    setDrawing(true);
  };

  const continueDrawing = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;

    const canvas = overlayRef.current;
    const rect = canvas?.getBoundingClientRect();

    if (!rect) return;

    const point = {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    };

    setSettings((previous) => {
      const strokes = [...previous.strokes];
      const last = strokes[strokes.length - 1];

      if (!last) return previous;

      strokes[strokes.length - 1] = {
        ...last,
        points: [...last.points, point],
      };

      return { ...previous, strokes };
    });
  };

  const exportImage = async () => {
    if (!active || active.kind !== "image") return;

    try {
      const file = await createEditedImageFile(active, settings);
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");

      link.href = url;
      link.download = file.name;
      link.click();

      URL.revokeObjectURL(url);
    } catch {
      setError(t.uploadError);
    }
  };

  const publishPost = async () => {
    if (publishing) return;

    if (contentType === "story" || contentType === "short") {
      setError(t.notReady);
      return;
    }

    if (!caption.trim() && items.length === 0) {
      setError(t.emptyPost);
      return;
    }

    setPublishing(true);
    setError("");

    const supabase = createClient();
    const uploadedPaths: string[] = [];
    let createdPostId: string | null = null;

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        throw new Error("AUTH_REQUIRED");
      }

      const { data: post, error: postError } = await supabase
        .from("posts")
        .insert({
          author_id: authData.user.id,
          content: caption.trim(),
          visibility,
          comments_enabled: commentsEnabled,
          likes_enabled: likesEnabled,
        })
        .select("id")
        .single();

      if (postError || !post) {
        throw new Error(postError?.message || "POST_INSERT_FAILED");
      }

      createdPostId = post.id;

      const mediaRows: {
        post_id: string;
        media_url: string;
        media_type: "image" | "video";
        position: number;
      }[] = [];

      for (let index = 0; index < items.length; index += 1) {
        const item = items[index];

        const file =
          item.kind === "image"
            ? await createEditedImageFile(item, settings)
            : item.file;

        const originalExtension =
          item.file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
          (item.kind === "image" ? "jpg" : "mp4");

        const extension = item.kind === "image" ? "jpg" : originalExtension;
        const path = `${post.id}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("post-media")
          .upload(path, file, {
            cacheControl: "3600",
            contentType: file.type,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(uploadError.message || "MEDIA_UPLOAD_FAILED");
        }

        uploadedPaths.push(path);

        mediaRows.push({
          post_id: post.id,
          media_url: path,
          media_type: item.kind,
          position: index,
        });
      }

      if (mediaRows.length) {
        const { error: mediaError } = await supabase
          .from("post_media")
          .insert(mediaRows);

        if (mediaError) {
          throw new Error(mediaError.message || "MEDIA_RECORD_FAILED");
        }
      }

      router.push("/feed");
      router.refresh();
    } catch (caught) {
      if (uploadedPaths.length) {
        await supabase.storage.from("post-media").remove(uploadedPaths);
      }

      if (createdPostId) {
        await supabase.from("posts").delete().eq("id", createdPostId);
      }

      const message =
        caught instanceof Error ? caught.message : "UNKNOWN_ERROR";

      setError(message === "AUTH_REQUIRED" ? t.login : t.publishError);
    } finally {
      setPublishing(false);
    }
  };

  const ratioStyle =
    settings.ratio === "1:1"
      ? "1 / 1"
      : settings.ratio === "4:5"
        ? "4 / 5"
        : settings.ratio === "16:9"
          ? "16 / 9"
          : "4 / 3";

  const buttonStyle =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--city-border,#dbe4f0)] px-4 py-2.5 text-sm font-medium transition duration-200 hover:border-blue-500 hover:bg-blue-500/5 disabled:cursor-not-allowed disabled:opacity-40";

  const primaryStyle =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition duration-200 hover:bg-blue-700 hover:shadow-blue-600/30 disabled:cursor-not-allowed disabled:opacity-50";

  const panelStyle =
    "rounded-3xl border border-[var(--city-border,#dbe4f0)] bg-[var(--city-surface,#ffffff)] shadow-xl shadow-slate-950/5";

  return (
    <section className="mx-auto w-full max-w-7xl space-y-7 px-4 py-7 text-[var(--city-text,#172033)] sm:px-6 lg:py-10">
      {/* Header */}
      <header className="relative overflow-hidden rounded-3xl border border-blue-500/15 bg-gradient-to-br from-blue-600/10 via-[var(--city-surface,#fff)] to-slate-400/10 p-6 shadow-lg shadow-blue-950/5 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-600">
              VICE CITY · CREATE
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {editing ? t.editor : t.title}
            </h1>
            <p className="max-w-xl text-sm text-[var(--city-muted,#64748b)] sm:text-base">
              {editing ? t.step2 : t.subtitle}
            </p>
          </div>

          <div className="hidden h-16 w-16 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-3xl text-blue-600 sm:flex">
            ✦
          </div>
        </div>

        <div className="relative mt-7 grid grid-cols-3 gap-2 sm:max-w-lg sm:gap-3">
          {[
            { number: "01", label: t.title, active: !editing },
            { number: "02", label: t.editor, active: editing },
            { number: "03", label: t.publishTitle, active: editing },
          ].map((step) => (
            <div
              key={step.number}
              className={`rounded-xl border p-3 ${
                step.active
                  ? "border-blue-500/40 bg-blue-500/10"
                  : "border-[var(--city-border,#dbe4f0)] bg-[var(--city-surface,#fff)]/60"
              }`}
            >
              <p className="text-[10px] font-bold tracking-widest text-blue-600">
                {step.number}
              </p>
              <p className="mt-1 truncate text-xs font-semibold sm:text-sm">
                {step.label}
              </p>
            </div>
          ))}
        </div>
      </header>

      {!editing ? (
        <div className="space-y-6">
          {/* Content type */}
          <div className={`${panelStyle} p-5 sm:p-6`}>
            <div className="mb-4">
              <h2 className="text-lg font-bold">{t.choose}</h2>
              <p className="mt-1 text-sm text-[var(--city-muted,#64748b)]">
                {t.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(["post", "story", "short", "text"] as ContentType[]).map(
                (type) => {
                  const unavailable = type === "story" || type === "short";

                  return (
                    <button
                      key={type}
                      type="button"
                      disabled={unavailable}
                      onClick={() => setContentType(type)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        contentType === type
                          ? "border-blue-500 bg-blue-500/10 text-blue-600 shadow-md shadow-blue-600/5"
                          : "border-[var(--city-border,#dbe4f0)] hover:border-blue-400"
                      } ${unavailable ? "cursor-not-allowed opacity-45" : ""}`}
                    >
                      <span className="mb-3 block text-2xl">
                        {type === "post"
                          ? "▧"
                          : type === "story"
                            ? "◉"
                            : type === "short"
                              ? "▶"
                              : "T"}
                      </span>
                      <span className="block text-sm font-bold">{t[type]}</span>
                      {unavailable && (
                        <span className="mt-1 block text-[10px] text-[var(--city-muted,#64748b)]">
                          {t.notReady}
                        </span>
                      )}
                    </button>
                  );
                },
              )}
            </div>
          </div>

          {contentType === "text" ? (
            <div className={`${panelStyle} p-6 sm:p-10`}>
              <div className="mx-auto max-w-xl space-y-3 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-3xl text-blue-600">
                  T
                </div>
                <h2 className="text-xl font-bold">{t.textOnly}</h2>
                <p className="text-sm text-[var(--city-muted,#64748b)]">
                  {t.captionPlaceholder}
                </p>
                <button
                  type="button"
                  className={primaryStyle}
                  onClick={() => {
                    setSettings(initialSnapshot);
                    setHistory([]);
                    setFuture([]);
                    setEditing(true);
                  }}
                >
                  {t.next}
                </button>
              </div>
            </div>
          ) : (
            <div className={`${panelStyle} space-y-5 p-5 sm:p-6`}>
              <div>
                <h2 className="text-lg font-bold">{t.gallery}</h2>
                <p className="mt-1 text-sm text-[var(--city-muted,#64748b)]">
                  {t.dragHint}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  className={primaryStyle}
                  onClick={() => galleryRef.current?.click()}
                >
                  <span className="text-lg">＋</span>
                  {t.gallery}
                </button>

                <button
                  type="button"
                  className={buttonStyle}
                  onClick={() => cameraRef.current?.click()}
                >
                  ◉ {t.camera}
                </button>

                <input
                  ref={galleryRef}
                  hidden
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={addFiles}
                />

                <input
                  ref={cameraRef}
                  hidden
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={addFiles}
                />
              </div>

              <p className="text-xs text-[var(--city-muted,#64748b)]">
                {t.limit}
              </p>

              {items.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                  {items.map((item, index) => (
                    <div
                      key={item.id}
                      className={`overflow-hidden rounded-2xl border bg-black/5 transition ${
                        activeIndex === index
                          ? "border-blue-500 ring-2 ring-blue-500/20"
                          : "border-[var(--city-border,#dbe4f0)]"
                      }`}
                    >
                      <button
                        type="button"
                        className="relative block aspect-square w-full overflow-hidden bg-black"
                        onClick={() => setActiveIndex(index)}
                      >
                        {item.kind === "image" ? (
                          <img
                            src={item.url}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <video
                            src={item.url}
                            className="h-full w-full object-cover"
                            muted
                          />
                        )}

                        {item.kind === "video" && (
                          <span className="absolute bottom-2 right-2 rounded-lg bg-black/70 px-2 py-1 text-xs text-white">
                            ▶ VIDEO
                          </span>
                        )}

                        {activeIndex === index && (
                          <span className="absolute left-2 top-2 rounded-full bg-blue-600 px-2 py-1 text-[10px] font-bold text-white">
                            SELECTED
                          </span>
                        )}
                      </button>

                      <div className="flex items-center justify-between gap-1 p-2">
                        <span className="truncate text-xs font-medium">
                          {index + 1} · {item.kind}
                        </span>

                        <div className="flex gap-1">
                          <button
                            type="button"
                            aria-label="Move left"
                            className="rounded-lg border px-2 py-1 text-xs disabled:opacity-30"
                            onClick={() => moveItem(index, -1)}
                            disabled={index === 0}
                          >
                            ←
                          </button>

                          <button
                            type="button"
                            aria-label="Move right"
                            className="rounded-lg border px-2 py-1 text-xs disabled:opacity-30"
                            onClick={() => moveItem(index, 1)}
                            disabled={index === items.length - 1}
                          >
                            →
                          </button>

                          <button
                            type="button"
                            aria-label={t.remove}
                            className="rounded-lg border border-red-500/20 px-2 py-1 text-xs text-red-500 hover:bg-red-500/10"
                            onClick={() => removeItem(item.id)}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => galleryRef.current?.click()}
                  className="flex min-h-64 w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-blue-500/25 bg-blue-500/[0.03] p-8 text-center transition hover:border-blue-500/60 hover:bg-blue-500/[0.06]"
                >
                  <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-4xl text-blue-600">
                    ＋
                  </span>
                  <span className="font-semibold">{t.empty}</span>
                  <span className="mt-2 text-sm text-[var(--city-muted,#64748b)]">
                    {t.gallery}
                  </span>
                </button>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--city-border,#dbe4f0)] pt-4">
                <p className="text-sm font-medium text-[var(--city-muted,#64748b)]">
                  {t.selected}:{" "}
                  <span className="font-bold text-blue-600">
                    {items.length}/{MAX_FILES}
                  </span>
                </p>

                <button
                  type="button"
                  className={primaryStyle}
                  disabled={items.length === 0}
                  onClick={() => {
                    setSettings(initialSnapshot);
                    setHistory([]);
                    setFuture([]);
                    setEditing(true);
                  }}
                >
                  {t.next} →
                </button>
              </div>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600"
            >
              {error}
            </p>
          )}
        </div>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.75fr)]">
          {/* Editor preview */}
          <div className={`${panelStyle} min-w-0 space-y-5 p-4 sm:p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                className={buttonStyle}
                onClick={() => setEditing(false)}
              >
                ← {t.back}
              </button>

              <span className="rounded-full bg-blue-500/10 px-3 py-1.5 text-xs font-bold text-blue-600">
                {items.length ? `${activeIndex + 1}/${items.length}` : t.textOnly}
              </span>

              <div className="flex gap-2">
                <button
                  type="button"
                  className={buttonStyle}
                  onClick={undo}
                  disabled={!history.length}
                >
                  ↶ {t.undo}
                </button>

                <button
                  type="button"
                  className={buttonStyle}
                  onClick={redo}
                  disabled={!future.length}
                >
                  ↷ {t.redo}
                </button>
              </div>
            </div>

            {active ? (
              <div className="mx-auto w-full max-w-2xl space-y-4">
                <div
                  ref={previewRef}
                  className="relative mx-auto flex w-full items-center justify-center overflow-hidden rounded-2xl bg-black shadow-2xl shadow-black/20"
                  style={{ aspectRatio: ratioStyle, maxHeight: "68vh" }}
                >
                  {active.kind === "image" ? (
                    <img
                      src={active.url}
                      alt="Preview"
                      className="h-full w-full object-contain"
                      style={{
                        transform: `rotate(${settings.rotation}deg) scale(${settings.zoom})`,
                        filter: `brightness(${settings.brightness}%) contrast(${settings.contrast}%) saturate(${settings.saturation}%) ${filterCss(settings.filter, settings.intensity)}`,
                      }}
                    />
                  ) : (
                    <video
                      ref={videoRef}
                      src={active.url}
                      controls
                      muted={muted}
                      className="h-full w-full object-contain"
                      onLoadedMetadata={(event) => {
                        setVideoEnd(event.currentTarget.duration || 0);
                      }}
                    />
                  )}

                  {active.kind === "image" && (
                    <>
                      {settings.text && (
                        <div
                          className="pointer-events-none absolute bottom-8 left-3 right-3 text-center text-2xl font-bold text-white"
                          style={{ textShadow: "0 2px 5px #000" }}
                        >
                          {settings.text}
                        </div>
                      )}

                      {settings.stickers.map((sticker, index) => (
                        <span
                          key={`${sticker}-${index}`}
                          className="pointer-events-none absolute text-4xl"
                          style={{
                            left: `${20 + (index % 3) * 25}%`,
                            top: `${15 + Math.floor(index / 3) * 18}%`,
                          }}
                        >
                          {sticker}
                        </span>
                      ))}

                      <canvas
                        ref={overlayRef}
                        className="absolute inset-0 h-full w-full touch-none"
                        style={{
                          cursor: drawing ? "crosshair" : "default",
                        }}
                        onPointerDown={startDrawing}
                        onPointerMove={continueDrawing}
                        onPointerUp={() => setDrawing(false)}
                        onPointerCancel={() => setDrawing(false)}
                      />
                    </>
                  )}
                </div>

                {items.length > 1 && (
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      className={buttonStyle}
                      disabled={activeIndex === 0}
                      onClick={() => setActiveIndex((value) => value - 1)}
                    >
                      ← {t.previous}
                    </button>

                    <button
                      type="button"
                      className={buttonStyle}
                      disabled={activeIndex === items.length - 1}
                      onClick={() => setActiveIndex((value) => value + 1)}
                    >
                      {t.following} →
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl bg-blue-500/[0.04] p-8 text-center">
                <span className="mb-3 text-5xl font-bold text-blue-600">T</span>
                <h2 className="text-xl font-bold">{t.textOnly}</h2>
                <p className="mt-2 text-sm text-[var(--city-muted,#64748b)]">
                  {t.captionPlaceholder}
                </p>
              </div>
            )}
          </div>

          {/* Settings and publishing */}
          <aside className="space-y-5">
            {active?.kind === "image" && (
              <div className={`${panelStyle} space-y-5 p-5`}>
                <div>
                  <h2 className="font-bold">{t.editor}</h2>
                  <p className="mt-1 text-xs text-[var(--city-muted,#64748b)]">
                    Modifications will be applied to uploaded images.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold">
                    {t.format}
                  </label>
                  <select
                    className="w-full rounded-xl border border-[var(--city-border,#dbe4f0)] bg-transparent p-3 text-sm"
                    value={settings.ratio}
                    onChange={(event) =>
                      update({ ratio: event.target.value as Ratio })
                    }
                  >
                    <option value="original">{t.original}</option>
                    <option value="1:1">{t.square}</option>
                    <option value="4:5">{t.portrait}</option>
                    <option value="16:9">{t.landscape}</option>
                  </select>

                  <button
                    type="button"
                    className={buttonStyle}
                    onClick={() =>
                      update({ rotation: (settings.rotation + 90) % 360 })
                    }
                  >
                    ↻ {t.rotate}
                  </button>
                </div>

                <div className="space-y-4">
                  {(
                    [
                      ["zoom", t.zoom, 1, 3, 0.1],
                      ["brightness", t.brightness, 50, 150, 1],
                      ["contrast", t.contrast, 50, 150, 1],
                      ["saturation", t.saturation, 0, 200, 1],
                    ] as const
                  ).map(([key, label, min, max, step]) => (
                    <label key={key} className="block space-y-2 text-sm">
                      <span className="flex justify-between font-medium">
                        {label}
                        <span className="text-blue-600">
                          {settings[key]}
                          {key === "zoom" ? "×" : "%"}
                        </span>
                      </span>
                      <input
                        className="w-full accent-blue-600"
                        type="range"
                        min={min}
                        max={max}
                        step={step}
                        value={settings[key]}
                        onChange={(event) =>
                          update({ [key]: Number(event.target.value) })
                        }
                      />
                    </label>
                  ))}
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-semibold">{t.filter}</h3>
                  <select
                    className="w-full rounded-xl border border-[var(--city-border,#dbe4f0)] bg-transparent p-3 text-sm"
                    value={settings.filter}
                    onChange={(event) =>
                      update({ filter: event.target.value as Filter })
                    }
                  >
                    <option value="none">{t.none}</option>
                    <option value="mono">{t.mono}</option>
                    <option value="vintage">{t.vintage}</option>
                    <option value="warm">{t.warm}</option>
                    <option value="cool">{t.cool}</option>
                  </select>

                  <label className="block space-y-2 text-sm">
                    <span className="flex justify-between">
                      {t.intensity}
                      <span className="text-blue-600">
                        {settings.intensity}%
                      </span>
                    </span>
                    <input
                      className="w-full accent-blue-600"
                      type="range"
                      min="0"
                      max="100"
                      value={settings.intensity}
                      onChange={(event) =>
                        update({ intensity: Number(event.target.value) })
                      }
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-semibold">{t.addText}</h3>
                  <input
                    className="w-full rounded-xl border border-[var(--city-border,#dbe4f0)] bg-transparent p-3 text-sm outline-none focus:border-blue-500"
                    value={settings.text}
                    placeholder={t.textPlaceholder}
                    onChange={(event) => update({ text: event.target.value })}
                    maxLength={120}
                  />
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-semibold">{t.stickers}</h3>
                  <div className="flex flex-wrap gap-2">
                    {["❤️", "🔥", "⭐", "✨", "😂", "🏀", "🎉", "💙"].map(
                      (sticker) => (
                        <button
                          type="button"
                          key={sticker}
                          className="rounded-xl border border-[var(--city-border,#dbe4f0)] p-2 text-xl transition hover:border-blue-500 hover:bg-blue-500/5"
                          onClick={() =>
                            update({
                              stickers: [...settings.stickers, sticker],
                            })
                          }
                        >
                          {sticker}
                        </button>
                      ),
                    )}
                    <button
                      type="button"
                      className={buttonStyle}
                      onClick={() => update({ stickers: [] })}
                    >
                      {t.clear}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-semibold">{t.draw}</h3>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="color"
                      value={penColor}
                      onChange={(event) => setPenColor(event.target.value)}
                      aria-label="Pen color"
                    />
                    <input
                      className="w-24 accent-blue-600"
                      type="range"
                      min="1"
                      max="16"
                      value={penWidth}
                      onChange={(event) =>
                        setPenWidth(Number(event.target.value))
                      }
                    />
                    <button
                      type="button"
                      className={buttonStyle}
                      onClick={() => update({ strokes: [] })}
                    >
                      {t.clear}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className={`${buttonStyle} w-full`}
                  onClick={exportImage}
                >
                  ↓ {t.export}
                </button>
              </div>
            )}

            {active?.kind === "video" && (
              <div className={`${panelStyle} space-y-4 p-5`}>
                <h2 className="font-bold">{t.editor}</h2>

                <button
                  type="button"
                  className={buttonStyle}
                  onClick={() => setMuted((value) => !value)}
                >
                  {muted ? t.unmute : t.mute}
                </button>

                <label className="block space-y-2 text-sm">
                  {t.start}: {videoStart.toFixed(1)}s
                  <input
                    className="w-full accent-blue-600"
                    type="range"
                    min="0"
                    max={Math.max(0, videoEnd)}
                    step="0.1"
                    value={videoStart}
                    onChange={(event) =>
                      setVideoStart(
                        Math.min(Number(event.target.value), videoEnd),
                      )
                    }
                  />
                </label>

                <label className="block space-y-2 text-sm">
                  {t.end}: {videoEnd.toFixed(1)}s
                  <input
                    className="w-full accent-blue-600"
                    type="range"
                    min="0"
                    max={Math.max(0, videoEnd)}
                    step="0.1"
                    value={videoEnd}
                    onChange={(event) =>
                      setVideoEnd(
                        Math.max(Number(event.target.value), videoStart),
                      )
                    }
                  />
                </label>

                <p className="text-xs text-[var(--city-muted,#64748b)]">
                  {t.videoNote}
                </p>
              </div>
            )}

            {/* Publication form */}
            <div className={`${panelStyle} space-y-5 p-5`}>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  {t.step3}
                </p>
                <h2 className="mt-1 text-xl font-bold">{t.publishTitle}</h2>
                <p className="mt-1 text-sm text-[var(--city-muted,#64748b)]">
                  {t.ready}
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">{t.caption}</label>
                <textarea
                  className="min-h-36 w-full resize-y rounded-2xl border border-[var(--city-border,#dbe4f0)] bg-transparent p-4 text-sm outline-none transition placeholder:text-[var(--city-muted,#94a3b8)] focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  placeholder={t.captionPlaceholder}
                  maxLength={5000}
                />
                <p className="text-right text-xs text-[var(--city-muted,#64748b)]">
                  {caption.length}/5000 {t.characters}
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">{t.visibility}</label>
                <select
                  className="w-full rounded-xl border border-[var(--city-border,#dbe4f0)] bg-transparent p-3 text-sm outline-none focus:border-blue-500"
                  value={visibility}
                  onChange={(event) =>
                    setVisibility(event.target.value as Visibility)
                  }
                >
                  <option value="public">{t.public}</option>
                  <option value="followers">{t.followers}</option>
                  <option value="private">{t.private}</option>
                </select>
              </div>

              <div className="space-y-3 rounded-2xl bg-blue-500/[0.04] p-4">
                <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                  <span className="font-medium">{t.comments}</span>
                  <input
                    type="checkbox"
                    checked={commentsEnabled}
                    onChange={(event) =>
                      setCommentsEnabled(event.target.checked)
                    }
                    className="h-4 w-4 accent-blue-600"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                  <span className="font-medium">{t.likes}</span>
                  <input
                    type="checkbox"
                    checked={likesEnabled}
                    onChange={(event) => setLikesEnabled(event.target.checked)}
                    className="h-4 w-4 accent-blue-600"
                  />
                </label>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              <button
                type="button"
                className={`${primaryStyle} w-full py-3.5`}
                onClick={publishPost}
                disabled={
                  publishing ||
                  (!caption.trim() && items.length === 0) ||
                  contentType === "story" ||
                  contentType === "short"
                }
              >
                {publishing ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    {t.publishing}
                  </>
                ) : (
                  <>✦ {t.publish}</>
                )}
              </button>

              <button
                type="button"
                className={`${buttonStyle} w-full`}
                onClick={() => setEditing(false)}
                disabled={publishing}
              >
                ← {t.back}
              </button>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}