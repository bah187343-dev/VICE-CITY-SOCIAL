"use client";

import "./feed.css";
import { useLanguage } from "@/components/LanguageProvider";
import FeedList from "@/components/feed/FeedList";

export default function FeedPage() {
  const { locale } = useLanguage();
  const isRu = locale === "ru";

  return (
    <main className="vc-feed-page">
      <div className="vc-feed-layout">
        <header className="vc-feed-header">
          <div>
            <div className="vc-feed-eyebrow">
              <span className="vc-feed-live-dot" />
              VICE CITY SOCIAL
            </div>

            <h1>{isRu ? "Лента" : "Fil d’actualité"}</h1>

            <p>
              {isRu
                ? "Открывайте для себя публикации сообщества."
                : "Découvre les publications de ta communauté."}
            </p>
          </div>

          <a className="vc-feed-explore" href="/explore">
            <span>✦</span>
            {isRu ? "Обзор" : "Découvrir"}
          </a>
        </header>

        <FeedList />
      </div>
    </main>
  );
}