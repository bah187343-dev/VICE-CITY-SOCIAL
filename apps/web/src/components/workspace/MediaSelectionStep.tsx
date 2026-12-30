"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, PointerEvent } from "react";
import type { Locale } from "@vice-city/shared/i18n";

type ContentType = "post" | "story" | "short" | "text";
type Ratio = "original" | "1:1" | "4:5" | "16:9";
type Filter = "none" | "mono" | "vintage" | "warm" | "cool";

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
    title: "Создать публикацию", subtitle: "Шаг 1 из 3 · Выберите формат и медиа",
    post: "Публикация", story: "История", short: "Короткое видео", text: "Текст",
    gallery: "Выбрать файлы", camera: "Камера", empty: "Выберите фотографии или видео",
    limit: "Можно выбрать до 10 файлов.", next: "Продолжить", back: "Назад",
    editor: "Редактор", step2: "Шаг 2 из 3 · Редактирование",
    format: "Формат", original: "Оригинал", square: "Квадрат 1:1",
    portrait: "Портрет 4:5", landscape: "Альбом 16:9",
    rotate: "Повернуть", zoom: "Масштаб", filter: "Фильтр",
    none: "Оригинал", mono: "Ч/Б", vintage: "Винтаж", warm: "Тёплый", cool: "Холодный",
    intensity: "Интенсивность", brightness: "Яркость", contrast: "Контраст",
    saturation: "Насыщенность", addText: "Текст на фото", textPlaceholder: "Введите текст...",
    stickers: "Стикеры", draw: "Рисование", undo: "Отменить", redo: "Повторить",
    clear: "Очистить рисунок", export: "Скачать фото", mute: "Без звука",
    unmute: "Со звуком", start: "Начало", end: "Конец", videoNote: "Обрезка видео будет применена на этапе обработки публикации.",
    remove: "Удалить", previous: "Предыдущий", following: "Следующий",
    noMedia: "Сначала выберите медиафайл.", selected: "Выбрано файлов",
    textOnly: "Текстовая публикация", choose: "Выберите формат публикации",
    unsupported: "Этот формат не поддерживается браузером.",
  },
  fr: {
    title: "Créer une publication", subtitle: "Étape 1 sur 3 · Choisissez le format et les médias",
    post: "Publication", story: "Story", short: "Vidéo courte", text: "Texte",
    gallery: "Choisir des fichiers", camera: "Caméra", empty: "Choisissez des photos ou vidéos",
    limit: "Vous pouvez choisir jusqu’à 10 fichiers.", next: "Continuer", back: "Retour",
    editor: "Éditeur", step2: "Étape 2 sur 3 · Modification",
    format: "Format", original: "Original", square: "Carré 1:1",
    portrait: "Portrait 4:5", landscape: "Paysage 16:9",
    rotate: "Rotation", zoom: "Zoom", filter: "Filtre",
    none: "Original", mono: "Noir et blanc", vintage: "Vintage", warm: "Chaud", cool: "Froid",
    intensity: "Intensité", brightness: "Luminosité", contrast: "Contraste",
    saturation: "Saturation", addText: "Texte sur la photo", textPlaceholder: "Écrivez votre texte...",
    stickers: "Autocollants", draw: "Dessin", undo: "Annuler", redo: "Rétablir",
    clear: "Effacer le dessin", export: "Télécharger la photo", mute: "Couper le son",
    unmute: "Activer le son", start: "Début", end: "Fin", videoNote: "Le découpage vidéo sera appliqué lors du traitement de la publication.",
    remove: "Supprimer", previous: "Précédent", following: "Suivant",
    noMedia: "Choisissez d’abord un fichier média.", selected: "Fichiers sélectionnés",
    textOnly: "Publication texte", choose: "Choisissez un format de publication",
    unsupported: "Ce format n’est pas pris en charge par le navigateur.",
  },
  en: {
    title: "Create a post", subtitle: "Step 1 of 3 · Choose a format and media",
    post: "Post", story: "Story", short: "Short video", text: "Text",
    gallery: "Choose files", camera: "Camera", empty: "Choose photos or videos",
    limit: "You can select up to 10 files.", next: "Continue", back: "Back",
    editor: "Editor", step2: "Step 2 of 3 · Editing",
    format: "Format", original: "Original", square: "Square 1:1",
    portrait: "Portrait 4:5", landscape: "Landscape 16:9",
    rotate: "Rotate", zoom: "Zoom", filter: "Filter",
    none: "Original", mono: "B&W", vintage: "Vintage", warm: "Warm", cool: "Cool",
    intensity: "Intensity", brightness: "Brightness", contrast: "Contrast",
    saturation: "Saturation", addText: "Text on photo", textPlaceholder: "Enter text...",
    stickers: "Stickers", draw: "Drawing", undo: "Undo", redo: "Redo",
    clear: "Clear drawing", export: "Download photo", mute: "Mute",
    unmute: "Unmute", start: "Start", end: "End", videoNote: "Video trimming will be applied during post processing.",
    remove: "Remove", previous: "Previous", following: "Next",
    noMedia: "Choose a media file first.", selected: "Files selected",
    textOnly: "Text-only post", choose: "Choose a publication format",
    unsupported: "This format is not supported by your browser.",
  },
  es: {
    title: "Crear publicación", subtitle: "Paso 1 de 3 · Elige formato y archivos",
    post: "Publicación", story: "Historia", short: "Vídeo corto", text: "Texto",
    gallery: "Elegir archivos", camera: "Cámara", empty: "Elige fotos o vídeos",
    limit: "Puedes seleccionar hasta 10 archivos.", next: "Continuar", back: "Volver",
    editor: "Editor", step2: "Paso 2 de 3 · Edición",
    format: "Formato", original: "Original", square: "Cuadrado 1:1",
    portrait: "Vertical 4:5", landscape: "Horizontal 16:9",
    rotate: "Girar", zoom: "Zoom", filter: "Filtro",
    none: "Original", mono: "Blanco y negro", vintage: "Vintage", warm: "Cálido", cool: "Frío",
    intensity: "Intensidad", brightness: "Brillo", contrast: "Contraste",
    saturation: "Saturación", addText: "Texto en la foto", textPlaceholder: "Escribe tu texto...",
    stickers: "Pegatinas", draw: "Dibujar", undo: "Deshacer", redo: "Rehacer",
    clear: "Borrar dibujo", export: "Descargar foto", mute: "Silenciar",
    unmute: "Activar sonido", start: "Inicio", end: "Fin", videoNote: "El recorte del vídeo se aplicará durante el procesamiento de la publicación.",
    remove: "Eliminar", previous: "Anterior", following: "Siguiente",
    noMedia: "Primero elige un archivo.", selected: "Archivos seleccionados",
    textOnly: "Publicación de texto", choose: "Elige un formato de publicación",
    unsupported: "Este formato no es compatible con el navegador.",
  },
};

const initialSnapshot: Snapshot = {
  ratio: "original", rotation: 0, zoom: 1, brightness: 100,
  contrast: 100, saturation: 100, filter: "none", intensity: 100,
  text: "", stickers: [], strokes: [],
};

const filterCss = (filter: Filter, intensity: number) => {
  const amount = intensity / 100;
  if (filter === "mono") return `grayscale(${amount})`;
  if (filter === "vintage") return `sepia(${amount * 0.65})`;
  if (filter === "warm") return `sepia(${amount * 0.35}) saturate(${1 + amount * 0.25})`;
  if (filter === "cool") return `saturate(${1 + amount * 0.15}) hue-rotate(${amount * 12}deg)`;
  return "none";
};

export function MediaSelectionStep({ locale }: { locale: Locale }) {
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
  const [error, setError] = useState("");
  const [penColor, setPenColor] = useState("#1D4ED8");
  const [penWidth, setPenWidth] = useState(4);

  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const active = items[activeIndex];

  useEffect(() => {
    return () => {
      items.forEach((item) => URL.revokeObjectURL(item.url));
    };
  // URLs are released when the component unmounts.
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
    settings.strokes.forEach((stroke) => {
      if (stroke.points.length < 1) return;
      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.moveTo(stroke.points[0].x * rect.width, stroke.points[0].y * rect.height);
      stroke.points.slice(1).forEach((point) => ctx.lineTo(point.x * rect.width, point.y * rect.height));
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
    const remaining = Math.max(0, 10 - items.length);
    const accepted = files.filter((file) =>
      file.type.startsWith("image/") || file.type.startsWith("video/")
    ).slice(0, remaining);
    if (!accepted.length) {
      setError("Choisis un fichier image ou vidéo. / Choose image or video files.");
      return;
    }
    const newItems = accepted.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      file,
      url: URL.createObjectURL(file),
      kind: file.type.startsWith("video/") ? "video" as const : "image" as const,
    }));
    setItems((previous) => [...previous, ...newItems]);
    setError("");
  };

  const removeItem = (id: string) => {
    setItems((previous) => {
      const target = previous.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.url);
      const next = previous.filter((item) => item.id !== id);
      setActiveIndex(Math.max(0, Math.min(activeIndex, next.length - 1)));
      return next;
    });
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    setItems((previous) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= previous.length) return previous;
      const next = [...previous];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
    setActiveIndex((index) => Math.max(0, Math.min(items.length - 1, index + direction)));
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
    update({ strokes: [...settings.strokes, { points: [point], color: penColor, width: penWidth }] });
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
      strokes[strokes.length - 1] = { ...last, points: [...last.points, point] };
      return { ...previous, strokes };
    });
  };

  const exportImage = async () => {
    if (!active || active.kind !== "image") return;
    const image = new Image();
    image.src = active.url;
    try {
      await image.decode();
      const sourceRatio = image.naturalWidth / image.naturalHeight;
      let targetRatio = sourceRatio;
      if (settings.ratio === "1:1") targetRatio = 1;
      if (settings.ratio === "4:5") targetRatio = 4 / 5;
      if (settings.ratio === "16:9") targetRatio = 16 / 9;
      let sw = image.naturalWidth;
      let sh = image.naturalHeight;
      if (sourceRatio > targetRatio) sw = sh * targetRatio;
      else sh = sw / targetRatio;

      const canvas = document.createElement("canvas");
      const rotated = Math.abs(settings.rotation % 180) === 90;
      const outW = Math.round(rotated ? sh : sw);
      const outH = Math.round(rotated ? sw : sh);
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.translate(outW / 2, outH / 2);
      ctx.rotate((settings.rotation * Math.PI) / 180);
      ctx.scale(settings.zoom, settings.zoom);
      const filter = [
        `brightness(${settings.brightness}%)`,
        `contrast(${settings.contrast}%)`,
        `saturate(${settings.saturation}%)`,
        filterCss(settings.filter, settings.intensity),
      ].join(" ");
      ctx.filter = filter;
      ctx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, -sw / 2, -sh / 2, sw, sh);
      ctx.filter = "none";

      settings.strokes.forEach((stroke) => {
        if (!stroke.points.length) return;
        ctx.beginPath();
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.width * (outW / 400);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.moveTo(stroke.points[0].x * outW, stroke.points[0].y * outH);
        stroke.points.slice(1).forEach((point) => ctx.lineTo(point.x * outW, point.y * outH));
        ctx.stroke();
      });

      if (settings.text.trim()) {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "rgba(0,0,0,.7)";
        ctx.lineWidth = Math.max(2, outW / 250);
        ctx.textAlign = "center";
        ctx.font = `bold ${Math.max(20, outW / 16)}px Arial`;
        ctx.strokeText(settings.text, outW / 2, outH * 0.85, outW * 0.9);
        ctx.fillText(settings.text, outW / 2, outH * 0.85, outW * 0.9);
      }

      settings.stickers.forEach((sticker, index) => {
        ctx.font = `${Math.max(28, outW / 10)}px Arial`;
        ctx.textAlign = "center";
        ctx.fillText(sticker, outW * (0.25 + (index % 3) * 0.25), outH * (0.25 + Math.floor(index / 3) * 0.18));
      });

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
      if (!blob) throw new Error("Export failed");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `city-edited-${Date.now()}.jpg`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError(t.unsupported);
    }
  };

  const ratioStyle = settings.ratio === "1:1" ? "1 / 1"
    : settings.ratio === "4:5" ? "4 / 5"
    : settings.ratio === "16:9" ? "16 / 9" : "4 / 3";

  const inputStyle = "w-full accent-[#1D4ED8]";
  const buttonStyle = "rounded-lg border border-[var(--workspace-border,#dbe2ea)] px-3 py-2 text-sm transition hover:border-[#1D4ED8] disabled:opacity-40";
  const primaryStyle = "rounded-lg bg-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-40";

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6 p-4">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1D4ED8]">CITY · CREATE</p>
        <h1 className="text-2xl font-bold">{editing ? t.editor : t.title}</h1>
        <p className="text-sm text-[var(--workspace-muted,#64748b)]">{editing ? t.step2 : t.subtitle}</p>
      </header>

      {!editing ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(["post", "story", "short", "text"] as ContentType[]).map((type) => (
              <button key={type} type="button" onClick={() => setContentType(type)}
                className={`${buttonStyle} ${contentType === type ? "border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]" : ""}`}>
                {t[type]}
              </button>
            ))}
          </div>

          {contentType === "text" ? (
            <div className="rounded-xl border border-dashed p-8 text-center text-sm text-[var(--workspace-muted,#64748b)]">
              {t.textOnly} · {t.choose}
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-3">
                <button type="button" className={primaryStyle} onClick={() => galleryRef.current?.click()}>{t.gallery}</button>
                <button type="button" className={buttonStyle} onClick={() => cameraRef.current?.click()}>{t.camera}</button>
                <input ref={galleryRef} hidden type="file" accept="image/*,video/*" multiple onChange={addFiles} />
                <input ref={cameraRef} hidden type="file" accept="image/*,video/*" capture="environment" onChange={addFiles} />
              </div>
              <p className="text-sm text-[var(--workspace-muted,#64748b)]">{t.empty}. {t.limit}</p>
              {items.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                  {items.map((item, index) => (
                    <div key={item.id} className="overflow-hidden rounded-xl border">
                      <button type="button" className="relative block aspect-square w-full bg-black"
                        onClick={() => setActiveIndex(index)}>
                        {item.kind === "image" ? <img src={item.url} alt="" className="h-full w-full object-cover" />
                          : <video src={item.url} className="h-full w-full object-cover" muted />}
                        {activeIndex === index && <span className="absolute inset-0 border-4 border-[#1D4ED8]" />}
                      </button>
                      <div className="flex items-center justify-between gap-1 p-2">
                        <span className="text-xs">{index + 1} · {item.kind}</span>
                        <div className="flex gap-1">
                          <button type="button" aria-label="Move left" className={buttonStyle} onClick={() => moveItem(index, -1)} disabled={index === 0}>←</button>
                          <button type="button" aria-label="Move right" className={buttonStyle} onClick={() => moveItem(index, 1)} disabled={index === items.length - 1}>→</button>
                          <button type="button" aria-label={t.remove} className={buttonStyle} onClick={() => removeItem(item.id)}>×</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed p-12 text-center text-sm text-[var(--workspace-muted,#64748b)]">
                  <div className="mb-3 text-4xl">＋</div>{t.empty}
                </div>
              )}
              <p className="text-sm">{t.selected}: {items.length}/10</p>
            </>
          )}

          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end">
            <button type="button" className={primaryStyle} disabled={contentType !== "text" && items.length === 0}
              onClick={() => {
                if (contentType !== "text" && !items.length) return;
                setSettings(initialSnapshot);
                setHistory([]);
                setFuture([]);
                setEditing(true);
              }}>{t.next}</button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button type="button" className={buttonStyle} onClick={() => setEditing(false)}>← {t.back}</button>
              <span className="text-sm text-[var(--workspace-muted,#64748b)]">{items.length ? `${activeIndex + 1}/${items.length}` : t.textOnly}</span>
              <div className="flex gap-2">
                <button type="button" className={buttonStyle} onClick={undo} disabled={!history.length}>{t.undo}</button>
                <button type="button" className={buttonStyle} onClick={redo} disabled={!future.length}>{t.redo}</button>
              </div>
            </div>

            {active ? (
              <div className="mx-auto w-full max-w-2xl space-y-3">
                <div ref={previewRef} className="relative mx-auto flex w-full items-center justify-center overflow-hidden rounded-xl bg-black"
                  style={{ aspectRatio: ratioStyle, maxHeight: "65vh" }}>
                  {active.kind === "image" ? (
                    <img src={active.url} alt="Preview" className="h-full w-full object-contain transition"
                      style={{
                        transform: `rotate(${settings.rotation}deg) scale(${settings.zoom})`,
                        filter: `brightness(${settings.brightness}%) contrast(${settings.contrast}%) saturate(${settings.saturation}%) ${filterCss(settings.filter, settings.intensity)}`,
                      }} />
                  ) : (
                    <video ref={videoRef} src={active.url} controls muted={muted}
                      className="h-full w-full object-contain" onLoadedMetadata={(event) => {
                        setVideoEnd(event.currentTarget.duration || 0);
                      }} />
                  )}
                  {active.kind === "image" && (
                    <>
                      {settings.text && <div className="pointer-events-none absolute bottom-8 left-3 right-3 text-center text-2xl font-bold text-white" style={{ textShadow: "0 2px 5px #000" }}>{settings.text}</div>}
                      {settings.stickers.map((sticker, index) => <span key={`${sticker}-${index}`} className="pointer-events-none absolute text-4xl" style={{ left: `${20 + (index % 3) * 25}%`, top: `${15 + Math.floor(index / 3) * 18}%` }}>{sticker}</span>)}
                      <canvas ref={overlayRef} className="absolute inset-0 h-full w-full touch-none"
                        style={{ cursor: drawing ? "crosshair" : "default" }}
                        onPointerDown={startDrawing}
                        onPointerMove={continueDrawing}
                        onPointerUp={() => setDrawing(false)}
                        onPointerCancel={() => setDrawing(false)} />
                    </>
                  )}
                </div>
                {items.length > 1 && (
                  <div className="flex items-center justify-between">
                    <button type="button" className={buttonStyle} disabled={activeIndex === 0} onClick={() => setActiveIndex((v) => v - 1)}>← {t.previous}</button>
                    <button type="button" className={buttonStyle} disabled={activeIndex === items.length - 1} onClick={() => setActiveIndex((v) => v + 1)}>{t.following} →</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border p-10 text-center">{t.textOnly}</div>
            )}
          </div>

          <aside className="space-y-5 rounded-xl border p-4">
            {active?.kind === "image" && (
              <>
                <div className="space-y-2">
                  <h2 className="font-semibold">{t.format}</h2>
                  <select className="w-full rounded-lg border bg-transparent p-2 text-sm" value={settings.ratio}
                    onChange={(e) => update({ ratio: e.target.value as Ratio })}>
                    <option value="original">{t.original}</option>
                    <option value="1:1">{t.square}</option>
                    <option value="4:5">{t.portrait}</option>
                    <option value="16:9">{t.landscape}</option>
                  </select>
                  <button type="button" className={buttonStyle} onClick={() => update({ rotation: (settings.rotation + 90) % 360 })}>{t.rotate} ↻</button>
                </div>

                <div className="space-y-3">
                  <label className="block text-sm">{t.zoom}: {settings.zoom.toFixed(1)}×
                    <input className={inputStyle} type="range" min="1" max="3" step="0.1" value={settings.zoom} onChange={(e) => update({ zoom: Number(e.target.value) })} />
                  </label>
                  <label className="block text-sm">{t.brightness}: {settings.brightness}%
                    <input className={inputStyle} type="range" min="50" max="150" value={settings.brightness} onChange={(e) => update({ brightness: Number(e.target.value) })} />
                  </label>
                  <label className="block text-sm">{t.contrast}: {settings.contrast}%
                    <input className={inputStyle} type="range" min="50" max="150" value={settings.contrast} onChange={(e) => update({ contrast: Number(e.target.value) })} />
                  </label>
                  <label className="block text-sm">{t.saturation}: {settings.saturation}%
                    <input className={inputStyle} type="range" min="0" max="200" value={settings.saturation} onChange={(e) => update({ saturation: Number(e.target.value) })} />
                  </label>
                </div>

                <div className="space-y-2">
                  <h2 className="font-semibold">{t.filter}</h2>
                  <select className="w-full rounded-lg border bg-transparent p-2 text-sm" value={settings.filter}
                    onChange={(e) => update({ filter: e.target.value as Filter })}>
                    <option value="none">{t.none}</option>
                    <option value="mono">{t.mono}</option>
                    <option value="vintage">{t.vintage}</option>
                    <option value="warm">{t.warm}</option>
                    <option value="cool">{t.cool}</option>
                  </select>
                  <label className="block text-sm">{t.intensity}: {settings.intensity}%
                    <input className={inputStyle} type="range" min="0" max="100" value={settings.intensity} onChange={(e) => update({ intensity: Number(e.target.value) })} />
                  </label>
                </div>

                <div className="space-y-2">
                  <h2 className="font-semibold">{t.addText}</h2>
                  <input className="w-full rounded-lg border bg-transparent p-2 text-sm" value={settings.text}
                    placeholder={t.textPlaceholder} onChange={(e) => update({ text: e.target.value })} maxLength={120} />
                </div>

                <div className="space-y-2">
                  <h2 className="font-semibold">{t.stickers}</h2>
                  <div className="flex flex-wrap gap-2">
                    {["❤️", "🔥", "⭐", "✨", "😂", "🏀", "🎉", "💙"].map((sticker) => (
                      <button type="button" key={sticker} className={buttonStyle}
                        onClick={() => update({ stickers: [...settings.stickers, sticker] })}>{sticker}</button>
                    ))}
                    <button type="button" className={buttonStyle} onClick={() => update({ stickers: [] })}>{t.clear}</button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="font-semibold">{t.draw}</h2>
                  <div className="flex items-center gap-3">
                    <input type="color" value={penColor} onChange={(e) => setPenColor(e.target.value)} aria-label="Pen color" />
                    <input className="w-24" type="range" min="1" max="16" value={penWidth} onChange={(e) => setPenWidth(Number(e.target.value))} />
                    <button type="button" className={buttonStyle} onClick={() => update({ strokes: [] })}>{t.clear}</button>
                  </div>
                </div>

                <button type="button" className={`${primaryStyle} w-full`} onClick={exportImage}>{t.export}</button>
              </>
            )}

            {active?.kind === "video" && (
              <div className="space-y-4">
                <h2 className="font-semibold">{t.editor}</h2>
                <button type="button" className={buttonStyle} onClick={() => setMuted((value) => !value)}>
                  {muted ? t.unmute : t.mute}
                </button>
                <label className="block text-sm">{t.start}: {videoStart.toFixed(1)}s
                  <input className={inputStyle} type="range" min="0" max={Math.max(0, videoEnd)} step="0.1" value={videoStart}
                    onChange={(e) => setVideoStart(Math.min(Number(e.target.value), videoEnd))} />
                </label>
                <label className="block text-sm">{t.end}: {videoEnd.toFixed(1)}s
                  <input className={inputStyle} type="range" min="0" max={Math.max(0, videoEnd)} step="0.1" value={videoEnd}
                    onChange={(e) => setVideoEnd(Math.max(Number(e.target.value), videoStart))} />
                </label>
                <p className="text-xs text-[var(--workspace-muted,#64748b)]">{t.videoNote}</p>
              </div>
            )}

            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <button type="button" className={`${buttonStyle} w-full`} onClick={() => setEditing(false)}>← {t.back}</button>
          </aside>
        </div>
      )}
    </section>
  );
}