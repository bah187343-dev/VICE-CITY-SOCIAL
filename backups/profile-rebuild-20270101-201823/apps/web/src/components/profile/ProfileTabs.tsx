"use client";

type ProfileTabsProps = {
  activeTab: "overview" | "publications";
  onChange: (tab: "overview" | "publications") => void;
  locale: "fr" | "ru";
};

export default function ProfileTabs({
  activeTab,
  onChange,
  locale,
}: ProfileTabsProps) {
  const fr = locale === "fr";

  return (
    <div className="vc-public-tabs" role="tablist">
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "overview"}
        className={activeTab === "overview" ? "active" : ""}
        onClick={() => onChange("overview")}
      >
        {fr ? "Aperçu" : "Обзор"}
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTab === "publications"}
        className={activeTab === "publications" ? "active" : ""}
        onClick={() => onChange("publications")}
      >
        {fr ? "Publications" : "Публикации"}
      </button>
    </div>
  );
}
