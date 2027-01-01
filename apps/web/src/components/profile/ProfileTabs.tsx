"use client";

type ProfileTab = "overview" | "publications";

type ProfileTabsProps = {
  activeTab: ProfileTab;
  onChange: (tab: ProfileTab) => void;
  locale: "fr" | "ru";
};

export function ProfileTabs({ activeTab, onChange, locale }: ProfileTabsProps) {
  const labels = locale === "ru"
    ? { overview: "Обзор", publications: "Публикации" }
    : { overview: "Aperçu", publications: "Publications" };

  return (
    <nav className="vc-profile-tabs" aria-label={locale === "ru" ? "Разделы профиля" : "Sections du profil"}>
      <button type="button" className={activeTab === "overview" ? "active" : ""} onClick={() => onChange("overview")}>{labels.overview}</button>
      <button type="button" className={activeTab === "publications" ? "active" : ""} onClick={() => onChange("publications")}>{labels.publications}</button>
    </nav>
  );
}
