"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  getTranslations,
  resolveLocale,
  type Locale,
} from "@vice-city/shared/i18n";

type LanguageContextType = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
};

const STORAGE_KEY = "vice-city-language";

const LanguageContext = createContext<LanguageContextType | null>(null);

function translate(key: string, locale: Locale): string {
  const dictionary: unknown = getTranslations(locale);

  const result = key.split(".").reduce<unknown>((current, part) => {
    if (
      current !== null &&
      typeof current === "object" &&
      part in current
    ) {
      return (current as Record<string, unknown>)[part];
    }

    return undefined;
  }, dictionary);

  return typeof result === "string" ? result : key;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("ru");

  useEffect(() => {
    const savedLanguage = window.localStorage.getItem(STORAGE_KEY);

    const detectedLanguage = savedLanguage
      ? resolveLocale(savedLanguage)
      : resolveLocale(window.navigator.language);

    setLocaleState(detectedLanguage);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);

    try {
      window.localStorage.setItem(STORAGE_KEY, nextLocale);
    } catch {
      // Le changement de langue reste actif pendant cette session.
    }
  }, []);

  const t = useCallback(
    (key: string) => translate(key, locale),
    [locale]
  );

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      "useLanguage doit être utilisé à l'intérieur de LanguageProvider."
    );
  }

  return context;
}
