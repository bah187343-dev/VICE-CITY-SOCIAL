"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";

export type Locale = "fr" | "ru";

const translations = {
  fr: {
    home: "Accueil",
    feed: "Fil d’actualité",
    explore: "Découvrir",
    communities: "Communautés",
    messages: "Messages",
    events: "Événements",
    marketplace: "Marketplace",
    store: "CITY Store",
    wallet: "Portefeuille",
    profile: "Mon profil",
    settings: "Paramètres",
    premium: "Premium",
    search: "Rechercher",
    notifications: "Notifications",
    menu: "Navigation",
    logout: "Déconnexion",
    account: "Mon espace",
    language: "Langue",
    light: "Clair",
    dark: "Sombre",
    welcome: "Bienvenue sur VICE CITY",
    subtitle: "Votre espace personnel",
  },
  ru: {
    home: "Главная",
    feed: "Лента",
    explore: "Обзор",
    communities: "Сообщества",
    messages: "Сообщения",
    events: "События",
    marketplace: "Маркетплейс",
    store: "CITY Store",
    wallet: "Кошелёк",
    profile: "Мой профиль",
    settings: "Настройки",
    premium: "Premium",
    search: "Поиск",
    notifications: "Уведомления",
    menu: "Навигация",
    logout: "Выйти",
    account: "Моё пространство",
    language: "Язык",
    light: "Светлая тема",
    dark: "Тёмная тема",
    welcome: "Добро пожаловать в VICE CITY",
    subtitle: "Твоё личное пространство",
  },
} as const;

type TranslationKey = keyof typeof translations.fr;

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
};

const STORAGE_KEY = "vice-city-language";
const LOCALE_EVENT = "vice-city-language-change";

function getLocaleSnapshot(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "ru" ? "ru" : "fr";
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
  }, [locale]);

  const setLocale = (value: Locale) => {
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