"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import { SettingsShell, SettingsCard, SettingsMessage } from "@/components/settings/SettingsShell";

type Preferences = {
  likes: boolean;
  comments: boolean;
  follows: boolean;
  messages: boolean;
  announcements: boolean;
};

const defaults: Preferences = {
  likes: true,
  comments: true,
  follows: true,
  messages: true,
  announcements: true,
};

export default function NotificationSettingsPage() {
  const supabase = createClient();
  const { locale } = useLanguage();
  const fr = locale === "fr";

  const [userId, setUserId] = useState("");
  const [preferences, setPreferences] = useState<Preferences>(defaults);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        window.location.href = "/login";
        return;
      }

      if (!active) return;

      setUserId(data.user.id);

      const key = `vice-city-notifications-${data.user.id}`;
      const stored = localStorage.getItem(key);

      if (stored) {
        try {
          const parsed = JSON.parse(stored) as Partial<Preferences>;
          setPreferences({ ...defaults, ...parsed });
        } catch {
          setPreferences(defaults);
        }
      }

      setLoading(false);
    }

    load();

    return () => {
      active = false;
    };
  }, [supabase]);

  function updatePreference(key: keyof Preferences, value: boolean) {
    const next = { ...preferences, [key]: value };
    setPreferences(next);

    if (userId) {
      localStorage.setItem(
        `vice-city-notifications-${userId}`,
        JSON.stringify(next)
      );
    }

    setMessage(
      fr
        ? "Préférence enregistrée sur cet appareil."
        : "Настройка сохранена на этом устройстве."
    );
  }

  const rows: {
    key: keyof Preferences;
    title: string;
    description: string;
  }[] = [
    {
      key: "likes",
      title: fr ? "Mentions J'aime" : "Отметки «Нравится»",
      description: fr ? "Quand quelqu'un aime tes publications." : "Когда кому-то нравятся твои публикации.",
    },
    {
      key: "comments",
      title: fr ? "Commentaires" : "Комментарии",
      description: fr ? "Quand quelqu'un commente tes publications." : "Когда кто-то комментирует твои публикации.",
    },
    {
      key: "follows",
      title: fr ? "Nouveaux abonnés" : "Новые подписчики",
      description: fr ? "Quand quelqu'un commence à te suivre." : "Когда кто-то подписывается на тебя.",
    },
    {
      key: "messages",
      title: fr ? "Messages" : "Сообщения",
      description: fr ? "Alertes liées à tes conversations." : "Уведомления о новых сообщениях.",
    },
    {
      key: "announcements",
      title: fr ? "Annonces VICE CITY" : "Объявления VICE CITY",
      description: fr ? "Informations et actualités de la plateforme." : "Новости и информация платформы.",
    },
  ];

  return (
    <SettingsShell title={fr ? "Notifications" : "Уведомления"}>
      <SettingsCard
        title={fr ? "Tes préférences" : "Твои настройки"}
        description={
          fr
            ? "Active ou désactive les catégories de notifications."
            : "Включай или отключай категории уведомлений."
        }
      >
        {loading ? (
          <div className="vc-settings-loading">
            {fr ? "Chargement..." : "Загрузка..."}
          </div>
        ) : (
          rows.map((row) => (
            <div className="vc-settings-option" key={row.key}>
              <div>
                <strong>{row.title}</strong>
                <p>{row.description}</p>
              </div>

              <label className="vc-settings-switch">
                <input
                  type="checkbox"
                  checked={preferences[row.key]}
                  onChange={(event) =>
                    updatePreference(row.key, event.target.checked)
                  }
                />
                <span />
              </label>
            </div>
          ))
        )}
      </SettingsCard>

      <div className="vc-settings-note">
        {fr
          ? "Ces préférences sont actuellement enregistrées sur cet appareil et associées à ton compte localement. Elles ne désactivent pas encore les notifications serveur ou les emails."
          : "Эти настройки пока сохраняются на устройстве и привязаны к аккаунту локально. Они ещё не отключают серверные уведомления или электронную почту."}
      </div>

      <SettingsMessage message={message} />
    </SettingsShell>
  );
}