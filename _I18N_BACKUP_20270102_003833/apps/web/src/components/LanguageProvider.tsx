"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";

export const SUPPORTED_LOCALES = [
  "fr", "ru", "en", "ar", "es", "pt", "bs", "tr",
] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, string> = {
  fr: "Français",
  ru: "Русский",
  en: "English",
  ar: "العربية",
  es: "Español",
  pt: "Português",
  bs: "Bosanski",
  tr: "Türkçe",
};

export const LOCALE_TAGS: Record<Locale, string> = {
  fr: "fr-FR",
  ru: "ru-RU",
  en: "en-GB",
  ar: "ar",
  es: "es-ES",
  pt: "pt-PT",
  bs: "bs-BA",
  tr: "tr-TR",
};

type Dictionary = {
  home: string;
  feed: string;
  explore: string;
  communities: string;
  messages: string;
  events: string;
  marketplace: string;
  store: string;
  wallet: string;
  profile: string;
  settings: string;
  premium: string;
  search: string;
  notifications: string;
  menu: string;
  logout: string;
  account: string;
  language: string;
  light: string;
  dark: string;
  welcome: string;
  subtitle: string;
  create: string;
  saved: string;
};

const translations: Record<Locale, Dictionary> = {
  fr: {
    home: "Accueil", feed: "Fil d’actualité", explore: "Découvrir",
    communities: "Communautés", messages: "Messages", events: "Événements",
    marketplace: "Marketplace", store: "CITY Store", wallet: "Portefeuille",
    profile: "Mon profil", settings: "Paramètres", premium: "Premium",
    search: "Rechercher", notifications: "Notifications", menu: "Navigation",
    logout: "Déconnexion", account: "Mon espace", language: "Langue",
    light: "Clair", dark: "Sombre", welcome: "Bienvenue sur VICE CITY",
    subtitle: "Votre espace personnel", create: "Publier", saved: "Enregistrés",
  },
  ru: {
    home: "Главная", feed: "Лента", explore: "Обзор",
    communities: "Сообщества", messages: "Сообщения", events: "События",
    marketplace: "Маркетплейс", store: "CITY Store", wallet: "Кошелёк",
    profile: "Мой профиль", settings: "Настройки", premium: "Premium",
    search: "Поиск", notifications: "Уведомления", menu: "Навигация",
    logout: "Выйти", account: "Моё пространство", language: "Язык",
    light: "Светлая тема", dark: "Тёмная тема",
    welcome: "Добро пожаловать в VICE CITY",
    subtitle: "Твоё личное пространство", create: "Создать",
    saved: "Сохранённое",
  },
  en: {
    home: "Home", feed: "Feed", explore: "Explore",
    communities: "Communities", messages: "Messages", events: "Events",
    marketplace: "Marketplace", store: "CITY Store", wallet: "Wallet",
    profile: "My profile", settings: "Settings", premium: "Premium",
    search: "Search", notifications: "Notifications", menu: "Navigation",
    logout: "Log out", account: "My space", language: "Language",
    light: "Light", dark: "Dark", welcome: "Welcome to VICE CITY",
    subtitle: "Your personal space", create: "Create post",
    saved: "Saved",
  },
  ar: {
    home: "الرئيسية", feed: "آخر الأخبار", explore: "استكشف",
    communities: "المجتمعات", messages: "الرسائل", events: "الفعاليات",
    marketplace: "السوق", store: "CITY Store", wallet: "المحفظة",
    profile: "ملفي الشخصي", settings: "الإعدادات", premium: "Premium",
    search: "بحث", notifications: "الإشعارات", menu: "التنقل",
    logout: "تسجيل الخروج", account: "مساحتي", language: "اللغة",
    light: "فاتح", dark: "داكن", welcome: "مرحباً بك في VICE CITY",
    subtitle: "مساحتك الشخصية", create: "إنشاء منشور",
    saved: "المحفوظات",
  },
  es: {
    home: "Inicio", feed: "Noticias", explore: "Explorar",
    communities: "Comunidades", messages: "Mensajes", events: "Eventos",
    marketplace: "Marketplace", store: "CITY Store", wallet: "Cartera",
    profile: "Mi perfil", settings: "Configuración", premium: "Premium",
    search: "Buscar", notifications: "Notificaciones", menu: "Navegación",
    logout: "Cerrar sesión", account: "Mi espacio", language: "Idioma",
    light: "Claro", dark: "Oscuro", welcome: "Bienvenido a VICE CITY",
    subtitle: "Tu espacio personal", create: "Crear publicación",
    saved: "Guardados",
  },
  pt: {
    home: "Início", feed: "Feed", explore: "Explorar",
    communities: "Comunidades", messages: "Mensagens", events: "Eventos",
    marketplace: "Marketplace", store: "CITY Store", wallet: "Carteira",
    profile: "O meu perfil", settings: "Definições", premium: "Premium",
    search: "Pesquisar", notifications: "Notificações", menu: "Navegação",
    logout: "Terminar sessão", account: "O meu espaço", language: "Idioma",
    light: "Claro", dark: "Escuro", welcome: "Bem-vindo à VICE CITY",
    subtitle: "O teu espaço pessoal", create: "Criar publicação",
    saved: "Guardados",
  },
  bs: {
    home: "Početna", feed: "Novosti", explore: "Istraži",
    communities: "Zajednice", messages: "Poruke", events: "Događaji",
    marketplace: "Marketplace", store: "CITY Store", wallet: "Novčanik",
    profile: "Moj profil", settings: "Postavke", premium: "Premium",
    search: "Pretraži", notifications: "Obavještenja", menu: "Navigacija",
    logout: "Odjava", account: "Moj prostor", language: "Jezik",
    light: "Svijetla tema", dark: "Tamna tema",
    welcome: "Dobro došli u VICE CITY",
    subtitle: "Vaš lični prostor", create: "Kreiraj objavu",
    saved: "Sačuvano",
  },
  tr: {
    home: "Ana sayfa", feed: "Akış", explore: "Keşfet",
    communities: "Topluluklar", messages: "Mesajlar", events: "Etkinlikler",
    marketplace: "Pazar yeri", store: "CITY Store", wallet: "Cüzdan",
    profile: "Profilim", settings: "Ayarlar", premium: "Premium",
    search: "Ara", notifications: "Bildirimler", menu: "Gezinme",
    logout: "Çıkış yap", account: "Alanım", language: "Dil",
    light: "Açık", dark: "Koyu", welcome: "VICE CITY'ye hoş geldin",
    subtitle: "Kişisel alanın", create: "Gönderi oluştur",
    saved: "Kaydedilenler",
  },
};

type TranslationKey = keyof Dictionary;

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
};

const STORAGE_KEY = "vice-city-language";
const LOCALE_EVENT = "vice-city-language-change";

function isLocale(value: string | null): value is Locale {
  return SUPPORTED_LOCALES.includes(value as Locale);
}

function getLocaleSnapshot(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY);
  return isLocale(saved) ? saved : "fr";
}

function getServerLocale(): Locale {
  return "fr";
}

function subscribeLocale(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LOCALE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LOCALE_EVENT, callback);
  };
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    getLocaleSnapshot,
    getServerLocale
  );

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  const setLocale = (value: Locale) => {
    if (!isLocale(value)) return;
    localStorage.setItem(STORAGE_KEY, value);
    window.dispatchEvent(new Event(LOCALE_EVENT));
  };

  const t = (key: TranslationKey) => translations[locale][key];

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage doit être utilisé dans LanguageProvider");
  }

  return context;
}