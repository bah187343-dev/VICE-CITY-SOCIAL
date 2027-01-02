
"use client";

export type ProfileTab = "overview" | "publications";

export type ProfileTabsProps = {
  activeTab: ProfileTab;
  onChange: (tab: ProfileTab) => void;
  locale: "fr" | "ru" | "en" | "es";
};

const translations = {
  fr: {
    overview: "Aperçu",
    publications: "Publications",
    navigation: "Sections du profil",
  },
  ru: {
    overview: "Обзор",
    publications: "Публикации",
    navigation: "Разделы профиля",
  },
  en: {
    overview: "Overview",
    publications: "Publications",
    navigation: "Profile sections",
  },
  es: {
    overview: "Resumen",
    publications: "Publicaciones",
    navigation: "Secciones del perfil",
  },
} as const;

export function ProfileTabs({
  activeTab,
  onChange,
  locale,
}: ProfileTabsProps) {
  const labels = translations[locale];

  return (
    <nav
      className="vc-profile-tabs"
      aria-label={labels.navigation}
    >
      <button
        type="button"
        className={activeTab === "overview" ? "active" : ""}
        aria-current={activeTab === "overview" ? "page" : undefined}
        aria-pressed={activeTab === "overview"}
        onClick={() => onChange("overview")}
      >
        {labels.overview}
      </button>

      <button
        type="button"
        className={activeTab === "publications" ? "active" : ""}
        aria-current={activeTab === "publications" ? "page" : undefined}
        aria-pressed={activeTab === "publications"}
        onClick={() => onChange("publications")}
      >
        {labels.publications}
      </button>
    </nav>
  );
}
