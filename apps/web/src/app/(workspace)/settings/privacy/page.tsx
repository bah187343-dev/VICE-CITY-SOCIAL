"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import { SettingsShell, SettingsCard, SettingsMessage } from "@/components/settings/SettingsShell";

export default function PrivacySettingsPage() {
  const supabase = createClient();
  const { locale } = useLanguage();
  const fr = locale === "fr";

  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      const { data: auth, error: authError } = await supabase.auth.getUser();

      if (authError || !auth.user) {
        window.location.href = "/login";
        return;
      }

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("id, visibility")
        .eq("id", auth.user.id)
        .maybeSingle();

      if (!active) return;

      if (profileError || !data) {
        setError(
          fr
            ? "Impossible de charger les paramètres de confidentialité."
            : "Не удалось загрузить настройки конфиденциальности."
        );
      } else {
        setUserId(auth.user.id);
        setVisibility(data.visibility === "private" ? "private" : "public");
      }

      setLoading(false);
    }

    load();

    return () => {
      active = false;
    };
  }, [supabase, fr]);

  async function save() {
    if (!userId) return;

    setSaving(true);
    setMessage("");
    setError("");

    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user || auth.user.id !== userId) {
      setError(fr ? "Session invalide." : "Недействительная сессия.");
      setSaving(false);
      return;
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ visibility })
      .eq("id", userId);

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage(
        fr
          ? "Tes paramètres de confidentialité ont été enregistrés."
          : "Настройки конфиденциальности сохранены."
      );
    }

    setSaving(false);
  }

  return (
    <SettingsShell title={fr ? "Confidentialité" : "Конфиденциальность"}>
      <SettingsCard
        title={fr ? "Visibilité du profil" : "Видимость профиля"}
        description={
          fr
            ? "Détermine qui peut accéder à ton profil."
            : "Определи, кто может просматривать твой профиль."
        }
      >
        {loading ? (
          <div className="vc-settings-loading">
            {fr ? "Chargement..." : "Загрузка..."}
          </div>
        ) : (
          <>
            <div className="vc-settings-radio-list">
              <label className="vc-settings-radio">
                <input
                  type="radio"
                  name="visibility"
                  checked={visibility === "public"}
                  onChange={() => setVisibility("public")}
                />
                <span>
                  <strong>{fr ? "Profil public" : "Публичный профиль"}</strong>
                  <small>
                    {fr
                      ? "Ton profil peut être consulté selon les règles de visibilité de VICE CITY."
                      : "Твой профиль доступен в соответствии с правилами видимости VICE CITY."}
                  </small>
                </span>
              </label>

              <label className="vc-settings-radio">
                <input
                  type="radio"
                  name="visibility"
                  checked={visibility === "private"}
                  onChange={() => setVisibility("private")}
                />
                <span>
                  <strong>{fr ? "Profil privé" : "Приватный профиль"}</strong>
                  <small>
                    {fr
                      ? "Limite l'accès à ton profil selon les règles de confidentialité de la plateforme."
                      : "Ограничивает доступ к профилю согласно правилам конфиденциальности платформы."}
                  </small>
                </span>
              </label>
            </div>

            <div style={{ marginTop: 20 }}>
              <button
                className="vc-settings-button"
                onClick={save}
                disabled={saving}
              >
                {saving
                  ? (fr ? "Enregistrement..." : "Сохранение...")
                  : (fr ? "Enregistrer" : "Сохранить")}
              </button>
            </div>
          </>
        )}
      </SettingsCard>

      <SettingsCard title={fr ? "À savoir" : "Важно"}>
        <div className="vc-settings-note">
          {fr
            ? "La visibilité du profil est enregistrée dans ton compte. Les accès effectifs restent soumis aux politiques de sécurité et aux règles de visibilité de VICE CITY."
            : "Видимость профиля сохраняется в аккаунте. Фактический доступ также регулируется политиками безопасности и правилами VICE CITY."}
        </div>
      </SettingsCard>

      <SettingsMessage message={message} />
      <SettingsMessage message={error} error />
    </SettingsShell>
  );
}