"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import { SettingsShell, SettingsCard, SettingsMessage } from "@/components/settings/SettingsShell";

export default function SecuritySettingsPage() {
  const supabase = createClient();
  const { locale } = useLanguage();
  const fr = locale === "fr";

  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (password.length < 8) {
      setError(
        fr
          ? "Le mot de passe doit contenir au moins 8 caractères."
          : "Пароль должен содержать не менее 8 символов."
      );
      return;
    }

    if (password !== confirmation) {
      setError(
        fr
          ? "Les deux mots de passe ne correspondent pas."
          : "Пароли не совпадают."
      );
      return;
    }

    setSaving(true);

    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      setError(fr ? "Session utilisateur invalide." : "Недействительная сессия.");
      setSaving(false);
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });

    if (updateError) {
      setError(updateError.message);
    } else {
      setPassword("");
      setConfirmation("");
      setMessage(
        fr
          ? "Ton mot de passe a été modifié."
          : "Твой пароль изменён."
      );
    }

    setSaving(false);
  }

  async function logout() {
    const confirmed = window.confirm(
      fr
        ? "Veux-tu vraiment te déconnecter ?"
        : "Ты действительно хочешь выйти?"
    );

    if (!confirmed) return;

    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      setError(signOutError.message);
      return;
    }

    window.location.href = "/login";
  }

  return (
    <SettingsShell title={fr ? "Sécurité" : "Безопасность"}>
      <SettingsCard
        title={fr ? "Changer le mot de passe" : "Изменить пароль"}
        description={
          fr
            ? "Choisis un mot de passe solide et unique pour protéger ton compte."
            : "Выбери надёжный и уникальный пароль для защиты аккаунта."
        }
      >
        <form onSubmit={changePassword}>
          <div className="vc-settings-field">
            <label htmlFor="new-password">
              {fr ? "Nouveau mot de passe" : "Новый пароль"}
            </label>
            <input
              id="new-password"
              className="vc-settings-input"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </div>

          <div className="vc-settings-field">
            <label htmlFor="confirm-password">
              {fr ? "Confirmer le mot de passe" : "Подтвердить пароль"}
            </label>
            <input
              id="confirm-password"
              className="vc-settings-input"
              type="password"
              autoComplete="new-password"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              minLength={8}
              required
            />
          </div>

          <button className="vc-settings-button" type="submit" disabled={saving}>
            {saving
              ? (fr ? "Modification..." : "Изменение...")
              : (fr ? "Modifier le mot de passe" : "Изменить пароль")}
          </button>
        </form>
      </SettingsCard>

      <SettingsCard
        title={fr ? "Session" : "Сессия"}
        description={
          fr
            ? "Déconnecte ton compte de cet appareil."
            : "Выйди из аккаунта на этом устройстве."
        }
      >
        <button className="vc-settings-button danger" onClick={logout}>
          {fr ? "Se déconnecter" : "Выйти из аккаунта"}
        </button>
      </SettingsCard>

      <SettingsMessage message={message} />
      <SettingsMessage message={error} error />
    </SettingsShell>
  );
}