"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  { path: "/settings", ru: "Общие", fr: "Général", en: "General", es: "General" },
  { path: "/settings/profile", ru: "Профиль", fr: "Profil", en: "Profile", es: "Perfil" },
  { path: "/settings/privacy", ru: "Конфиденциальность", fr: "Confidentialité", en: "Privacy", es: "Privacidad" },
  { path: "/settings/security", ru: "Безопасность", fr: "Sécurité", en: "Security", es: "Seguridad" },
  { path: "/settings/appearance", ru: "Внешний вид", fr: "Apparence", en: "Appearance", es: "Apariencia" },
  { path: "/settings/language", ru: "Язык", fr: "Langue", en: "Language", es: "Idioma" },
  { path: "/settings/notifications", ru: "Уведомления", fr: "Notifications", en: "Notifications", es: "Notificaciones" },
];

const descriptions: Record<string, Record<string, string>> = {
  "/settings": {
    ru: "Управляйте настройками своей учётной записи CITY.",
    fr: "Gérez les préférences générales de votre compte CITY.",
    en: "Manage your general CITY account preferences.",
    es: "Administra las preferencias generales de tu cuenta CITY.",
  },
  "/settings/profile": {
    ru: "Настройки информации вашего профиля.",
    fr: "Gérez les informations de votre profil.",
    en: "Manage your profile information.",
    es: "Administra la información de tu perfil.",
  },
  "/settings/privacy": {
    ru: "Контролируйте видимость и доступ к вашим данным.",
    fr: "Contrôlez la visibilité et l'accès à vos données.",
    en: "Control visibility and access to your data.",
    es: "Controla la visibilidad y el acceso a tus datos.",
  },
  "/settings/security": {
    ru: "Настройки безопасности вашей учётной записи.",
    fr: "Gérez la sécurité de votre compte.",
    en: "Manage your account security.",
    es: "Administra la seguridad de tu cuenta.",
  },
  "/settings/appearance": {
    ru: "Настройте внешний вид CITY.",
    fr: "Personnalisez l'apparence de CITY.",
    en: "Customize the appearance of CITY.",
    es: "Personaliza la apariencia de CITY.",
  },
  "/settings/language": {
    ru: "Выберите язык интерфейса.",
    fr: "Choisissez la langue de l'interface.",
    en: "Choose your interface language.",
    es: "Elige el idioma de la interfaz.",
  },
  "/settings/notifications": {
    ru: "Управляйте уведомлениями.",
    fr: "Gérez vos notifications.",
    en: "Manage your notifications.",
    es: "Administra tus notificaciones.",
  },
};

export default function SettingsSectionPage() {
  const pathname = usePathname();
  const locale = typeof document !== "undefined"
    ? document.documentElement.lang
    : "ru";

  const language = ["ru", "fr", "en", "es"].includes(locale)
    ? locale
    : "ru";

  const current = sections.find(item => item.path === pathname) ?? sections[0];

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 md:px-8">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold text-blue-600">CITY / SETTINGS</p>
        <h1 className="text-3xl font-bold tracking-tight">
          {current[language as "ru" | "fr" | "en" | "es"]}
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {descriptions[current.path][language]}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-[230px_1fr]">
        <nav className="flex flex-col gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2">
          {sections.map(item => (
            <Link
              key={item.path}
              href={item.path}
              className={`rounded-lg px-3 py-3 text-sm transition ${
                pathname === item.path
                  ? "bg-blue-600 text-white"
                  : "text-[var(--foreground)] hover:bg-[var(--surface-hover)]"
              }`}
            >
              {item[language as "ru" | "fr" | "en" | "es"]}
            </Link>
          ))}
        </nav>

        <section className="min-h-64 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6">
          <h2 className="text-lg font-semibold">
            {current[language as "ru" | "fr" | "en" | "es"]}
          </h2>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            {descriptions[current.path][language]}
          </p>
          <p className="mt-6 rounded-lg border border-[var(--line)] bg-[var(--surface-hover)] p-4 text-sm text-[var(--muted)]">
            {language === "fr"
              ? "Les options détaillées de cette section seront connectées aux paramètres réels de votre compte."
              : language === "en"
              ? "Detailed options in this section will be connected to your real account settings."
              : language === "es"
              ? "Las opciones detalladas se conectarán a la configuración real de tu cuenta."
              : "Подробные настройки этого раздела будут подключены к вашей учётной записи."}
          </p>
        </section>
      </div>
    </main>
  );
}