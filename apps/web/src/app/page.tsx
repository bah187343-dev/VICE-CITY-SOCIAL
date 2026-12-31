"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { LANGUAGE_OPTIONS, type Locale } from "@vice-city/shared/i18n";

type Theme = "dark" | "light";

const copy = {
  ru: {
    nav: ["Возможности", "CITY Store", "Как это работает"],
    eyebrow: "ТВОЁ ЦИФРОВОЕ ПРОСТРАНСТВО",
    title: "ТВОЙ МИР.\nТВОИ ПРАВИЛА.",
    description: "Общайся, делись моментами, находи сообщества и открывай новые возможности в одном цифровом пространстве.",
    join: "Создать аккаунт", login: "Войти", theme: "Сменить тему", language: "Язык",
    previewLabel: "ТВОЯ CITY — ТВОЯ ИСТОРИЯ", previewTitle: "Всё, что важно, рядом.",
    previewText: "Лента, общение и сообщества — в одном месте.",
    featuresEyebrow: "ОДНО ПРОСТРАНСТВО — МНОГО ВОЗМОЖНОСТЕЙ",
    featuresTitle: "CITY объединяет то, чем ты живёшь.",
    featuresText: "Открывай знакомые и новые способы оставаться на связи.",
    features: [
      ["Лента и истории", "Делись моментами, следи за публикациями и оставайся в курсе."],
      ["Сообщения", "Общайся в личных переписках и продолжай разговоры."],
      ["Сообщества и события", "Находи людей по интересам и узнавай о событиях."],
      ["Marketplace", "Открывай объявления и связывайся с их авторами напрямую."]
    ],
    storeEyebrow: "ТВОЙ СТИЛЬ — ТВОЙ ВЫБОР", storeTitle: "Персонализируй своё пространство.",
    storeText: "В CITY Store тебя ждут цифровые элементы оформления профиля: обложки, рамки, темы и другие детали. Некоторые доступны бесплатно, другие — за V-Coins.",
    storeCta: "Открыть CITY Store", storeNote: "Официальная коллекция цифровых предметов CITY",
    stepsEyebrow: "НАЧАТЬ ПРОСТО", stepsTitle: "Три шага до CITY",
    steps: [["Создай аккаунт", "Зарегистрируйся и настрой свой профиль."], ["Найди своё", "Подписывайся, общайся и открывай сообщества."], ["Будь собой", "Делись моментами и персонализируй пространство."]],
    finalEyebrow: "ТВОЁ МЕСТО В CITY ЖДЁТ", finalTitle: "Твой следующий момент начинается здесь.",
    finalText: "Создай аккаунт и открой своё цифровое пространство.", finalCta: "Присоединиться к CITY",
    footerLine: "ТВОЙ ГОРОД. ТВОИ ПРАВИЛА.", contact: "Контакты", privacy: "Конфиденциальность", terms: "Условия использования"
  },
  fr: {
    nav: ["Fonctionnalités", "CITY Store", "Comment ça marche"],
    eyebrow: "TON ESPACE NUMÉRIQUE",
    title: "TON MONDE.\nTES RÈGLES.",
    description: "Échange, partage tes moments, découvre des communautés et explore de nouvelles possibilités dans un seul espace numérique.",
    join: "Créer un compte", login: "Se connecter", theme: "Changer de thème", language: "Langue",
    previewLabel: "TON CITY — TON HISTOIRE", previewTitle: "Tout ce qui compte, au même endroit.",
    previewText: "Fil, échanges et communautés réunis dans un seul espace.",
    featuresEyebrow: "UN ESPACE — DE NOMBREUSES POSSIBILITÉS",
    featuresTitle: "CITY rassemble ce qui fait ton quotidien.",
    featuresText: "Découvre de nouvelles façons de rester connecté.",
    features: [
      ["Fil et stories", "Partage des moments, découvre les publications et reste informé."],
      ["Messagerie", "Échange en privé et poursuis facilement tes conversations."],
      ["Communautés et événements", "Rencontre des personnes qui partagent tes centres d’intérêt."],
      ["Marketplace", "Découvre des annonces et contacte directement leurs auteurs."]
    ],
    storeEyebrow: "TON STYLE — TON CHOIX", storeTitle: "Personnalise ton espace.",
    storeText: "CITY Store propose des éléments numériques pour ton profil : couvertures, cadres, thèmes et autres personnalisations. Certains sont gratuits, d’autres disponibles contre des V-Coins.",
    storeCta: "Découvrir CITY Store", storeNote: "La collection officielle d’objets numériques CITY",
    stepsEyebrow: "C’EST SIMPLE", stepsTitle: "CITY en trois étapes",
    steps: [["Crée ton compte", "Inscris-toi et configure ton profil."], ["Trouve ton univers", "Abonne-toi, échange et découvre des communautés."], ["Exprime-toi", "Partage tes moments et personnalise ton espace."]],
    finalEyebrow: "TA PLACE DANS CITY T’ATTEND", finalTitle: "Ton prochain moment commence ici.",
    finalText: "Crée ton compte et découvre ton espace numérique.", finalCta: "Rejoindre CITY",
    footerLine: "TA VILLE. TES RÈGLES.", contact: "Contact", privacy: "Confidentialité", terms: "Conditions d’utilisation"
  },
  en: {
    nav: ["Features", "CITY Store", "How it works"],
    eyebrow: "YOUR DIGITAL SPACE",
    title: "YOUR WORLD.\nYOUR RULES.",
    description: "Connect, share your moments, discover communities and explore new possibilities in one digital space.",
    join: "Create an account", login: "Log in", theme: "Change theme", language: "Language",
    previewLabel: "YOUR CITY — YOUR STORY", previewTitle: "Everything that matters, together.",
    previewText: "Your feed, conversations and communities in one place.",
    featuresEyebrow: "ONE SPACE — MANY POSSIBILITIES",
    featuresTitle: "CITY brings your world together.",
    featuresText: "Discover new ways to stay connected.",
    features: [
      ["Feed and stories", "Share moments, follow posts and stay up to date."],
      ["Messaging", "Connect through private conversations."],
      ["Communities and events", "Find people with shared interests and discover events."],
      ["Marketplace", "Explore listings and contact their authors directly."]
    ],
    storeEyebrow: "YOUR STYLE — YOUR CHOICE", storeTitle: "Make your space your own.",
    storeText: "CITY Store offers digital profile customizations: covers, frames, themes and more. Some items are free, while others are available for V-Coins.",
    storeCta: "Explore CITY Store", storeNote: "The official CITY digital collection",
    stepsEyebrow: "GET STARTED", stepsTitle: "Three steps into CITY",
    steps: [["Create your account", "Sign up and set up your profile."], ["Find your people", "Connect, chat and discover communities."], ["Make it yours", "Share moments and personalize your space."]],
    finalEyebrow: "YOUR PLACE IN CITY IS WAITING", finalTitle: "Your next moment starts here.",
    finalText: "Create an account and discover your digital space.", finalCta: "Join CITY",
    footerLine: "YOUR CITY. YOUR RULES.", contact: "Contact", privacy: "Privacy", terms: "Terms of use"
  },
  es: {
    nav: ["Funciones", "CITY Store", "Cómo funciona"],
    eyebrow: "TU ESPACIO DIGITAL",
    title: "TU MUNDO.\nTUS REGLAS.",
    description: "Conecta, comparte tus momentos, descubre comunidades y explora nuevas posibilidades en un solo espacio digital.",
    join: "Crear una cuenta", login: "Iniciar sesión", theme: "Cambiar tema", language: "Idioma",
    previewLabel: "TU CITY — TU HISTORIA", previewTitle: "Todo lo importante, en un solo lugar.",
    previewText: "Publicaciones, conversaciones y comunidades en un mismo espacio.",
    featuresEyebrow: "UN ESPACIO — MUCHAS POSIBILIDADES",
    featuresTitle: "CITY reúne lo que forma parte de tu vida.",
    featuresText: "Descubre nuevas formas de estar conectado.",
    features: [
      ["Feed e historias", "Comparte momentos, descubre publicaciones y mantente al día."],
      ["Mensajes", "Conecta mediante conversaciones privadas."],
      ["Comunidades y eventos", "Encuentra personas con intereses comunes y descubre eventos."],
      ["Marketplace", "Explora anuncios y contacta directamente con sus autores."]
    ],
    storeEyebrow: "TU ESTILO — TU ELECCIÓN", storeTitle: "Personaliza tu espacio.",
    storeText: "CITY Store ofrece elementos digitales para tu perfil: portadas, marcos, temas y otras personalizaciones. Algunos son gratuitos y otros se pueden obtener con V-Coins.",
    storeCta: "Descubrir CITY Store", storeNote: "La colección digital oficial de CITY",
    stepsEyebrow: "ES MUY FÁCIL", stepsTitle: "CITY en tres pasos",
    steps: [["Crea tu cuenta", "Regístrate y configura tu perfil."], ["Encuentra tu comunidad", "Conecta, conversa y descubre comunidades."], ["Exprésate", "Comparte momentos y personaliza tu espacio."]],
    finalEyebrow: "TU LUGAR EN CITY TE ESPERA", finalTitle: "Tu próximo momento empieza aquí.",
    finalText: "Crea tu cuenta y descubre tu espacio digital.", finalCta: "Únete a CITY",
    footerLine: "TU CIUDAD. TUS REGLAS.", contact: "Contacto", privacy: "Privacidad", terms: "Términos de uso"
  }
} satisfies Record<Locale, any>;

const featureIcons = ["◈", "✉", "◎", "↗"];
const storeItems = [
  { icon: "▱", label: "Covers" },
  { icon: "◇", label: "Frames" },
  { icon: "◐", label: "Themes" },
  { icon: "✧", label: "Badges" }
];

export default function Home() {
  const { locale, setLocale } = useLanguage();
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);
  const t = copy[locale] ?? copy.ru;

  useEffect(() => {
    const saved = window.localStorage.getItem("city-theme");
    const initial: Theme = saved === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
    setMounted(true);
  }, []);

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("city-theme", next);
  }

  return (
    <main className="city-site">
      <div className="city-ambient" aria-hidden="true"><span /><span /><i /></div>
      <header className="city-header">
        <Link href="/" className="city-brand" aria-label="VICE CITY home">
          <span className="city-brand-mark">V</span><span className="city-brand-name">VICE <b>CITY</b></span>
        </Link>
        <nav className="city-nav" aria-label="Main navigation">
          <a href="#features">{t.nav[0]}</a><a href="#store">{t.nav[1]}</a><a href="#how">{t.nav[2]}</a>
        </nav>
        <div className="city-tools">
          <label className="sr-only" htmlFor="city-locale">{t.language}</label>
          <select id="city-locale" value={locale} onChange={(e) => setLocale(e.target.value as Locale)}>
            {LANGUAGE_OPTIONS.map((item) => <option key={item.code} value={item.code}>{item.nativeName}</option>)}
          </select>
          <button className="city-theme" onClick={toggleTheme} type="button" aria-label={t.theme} aria-pressed={theme === "light"}>{mounted ? (theme === "dark" ? "☼" : "☾") : "◐"}</button>
          <Link className="city-login" href="/login">{t.login}</Link>
          <Link className="city-signup" href="/register">{t.join}<span aria-hidden="true">↗</span></Link>
        </div>
      </header>

      <section className="city-hero">
        <div className="city-hero-copy">
          <div className="city-eyebrow"><span />{t.eyebrow}</div>
          <h1>{t.title.split("\n").map((line, index) => <span key={line}>{index === 1 ? <em>{line}</em> : line}<br /></span>)}</h1>
          <p>{t.description}</p>
          <div className="city-hero-actions"><Link href="/register" className="city-primary">{t.join}<span>↗</span></Link><Link href="/login" className="city-secondary">{t.login}</Link></div>
          <div className="city-hero-foot"><span className="city-live-dot" />{t.previewLabel}</div>
        </div>
        <div className="city-preview-wrap" aria-label="Illustrative preview of the CITY interface">
          <div className="city-preview-glow" />
          <div className="city-preview">
            <div className="preview-top"><div className="preview-brand"><span>V</span> CITY</div><div className="preview-avatar">●</div></div>
            <div className="preview-welcome"><small>{t.previewLabel}</small><h2>{t.previewTitle}</h2><p>{t.previewText}</p></div>
            <div className="preview-stories"><span className="story-add">＋</span><span /><span /><span /><span /></div>
            <div className="preview-post"><div className="preview-post-head"><i /> <b>CITY COMMUNITY</b><small>•••</small></div><div className="preview-post-art"><div className="art-lines" /><strong>YOUR<br />CITY.</strong><small>YOUR SPACE · YOUR STORY</small></div><div className="preview-post-actions"><span>♡　↗　▢</span><span>•••</span></div></div>
            <div className="preview-bottom"><span>⌂</span><span>⌕</span><span>＋</span><span>♡</span><span>◉</span></div>
          </div>
          <div className="city-float city-float-one"><span>✦</span><div><b>CITY</b><small>YOUR DIGITAL SPACE</small></div></div>
          <div className="city-float city-float-two"><span>◈</span><div><b>Make it yours</b><small>Personalize your profile</small></div></div>
        </div>
      </section>

      <section className="city-section city-features" id="features">
        <div className="city-section-heading"><div className="city-eyebrow">{t.featuresEyebrow}</div><h2>{t.featuresTitle}</h2><p>{t.featuresText}</p></div>
        <div className="city-feature-grid">
          {t.features.map((feature: string[], index: number) => <article className="city-feature-card" key={feature[0]}><div className="city-feature-icon">{featureIcons[index]}</div><span className="city-card-index">0{index + 1}</span><h3>{feature[0]}</h3><p>{feature[1]}</p><span className="city-card-line" /></article>)}
        </div>
      </section>

      <section className="city-store-section" id="store">
        <div className="city-store-copy"><div className="city-eyebrow">{t.storeEyebrow}</div><h2>{t.storeTitle}</h2><p>{t.storeText}</p><Link href="/register" className="city-primary">{t.storeCta}<span>↗</span></Link><small>{t.storeNote}</small></div>
        <div className="city-store-showcase"><div className="store-orbit store-orbit-one" /><div className="store-orbit store-orbit-two" /><div className="store-center"><span>V</span><b>CITY</b><small>STORE</small></div><div className="store-items">{storeItems.map((item, index) => <div className={`store-item store-item-${index + 1}`} key={item.label}><span>{item.icon}</span><small>{item.label}</small></div>)}</div></div>
      </section>

      <section className="city-section city-how" id="how">
        <div className="city-section-heading"><div className="city-eyebrow">{t.stepsEyebrow}</div><h2>{t.stepsTitle}</h2></div>
        <div className="city-steps">{t.steps.map((step: string[], index: number) => <article className="city-step" key={step[0]}><span className="step-number">0{index + 1}</span><div><h3>{step[0]}</h3><p>{step[1]}</p></div>{index < 2 && <span className="step-arrow" aria-hidden="true">→</span>}</article>)}</div>
      </section>

      <section className="city-final"><div className="city-final-inner"><div className="city-eyebrow">{t.finalEyebrow}</div><h2>{t.finalTitle}</h2><p>{t.finalText}</p><Link href="/register" className="city-primary">{t.finalCta}<span>↗</span></Link></div></section>

      <footer className="city-footer"><Link href="/" className="city-brand"><span className="city-brand-mark">V</span><span className="city-brand-name">VICE <b>CITY</b></span></Link><p>{t.footerLine}</p><div className="city-footer-links"><a href="mailto:contact@vicecity.social">{t.contact}</a><Link href="/privacy">{t.privacy}</Link><Link href="/terms">{t.terms}</Link></div><small>© 2026 VICE CITY</small></footer>

      <style jsx global>{`
        .city-site{--c-bg:#061326;--c-panel:#0b1c34;--c-panel2:#102541;--c-text:#f3f7ff;--c-muted:#9aabc2;--c-blue:#2878ef;--c-blue2:#59a0ff;--c-gold:#c9aa69;--c-border:rgba(167,193,226,.16);position:relative;min-height:100vh;overflow:hidden;background:var(--c-bg);color:var(--c-text);font-family:inherit}
        :root[data-theme="light"] .city-site{--c-bg:#f4f7fc;--c-panel:#fff;--c-panel2:#eaf0f8;--c-text:#10233d;--c-muted:#64758d;--c-blue:#1e63c5;--c-blue2:#4389e9;--c-gold:#a98745;--c-border:rgba(25,55,92,.14)}
        .city-ambient{position:absolute;inset:0;pointer-events:none;overflow:hidden}.city-ambient span{position:absolute;width:480px;height:480px;border-radius:50%;filter:blur(130px);background:rgba(35,111,231,.14)}.city-ambient span:first-child{top:80px;right:-180px}.city-ambient span:nth-child(2){top:850px;left:-240px;background:rgba(40,90,160,.12)}.city-ambient i{position:absolute;inset:0;background-image:linear-gradient(rgba(120,160,210,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(120,160,210,.025) 1px,transparent 1px);background-size:64px 64px;mask-image:linear-gradient(to bottom,#000,transparent 80%)}
        .city-header{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:24px;width:min(1240px,calc(100% - 64px));height:88px;margin:auto;border-bottom:1px solid var(--c-border)}
        .city-brand{display:inline-flex;align-items:center;gap:11px;color:var(--c-text);text-decoration:none;flex-shrink:0}.city-brand-mark{display:grid;place-items:center;width:39px;height:39px;border:1px solid rgba(89,160,255,.45);border-radius:11px;color:var(--c-blue2);font-size:29px;font-weight:950;line-height:1;letter-spacing:-4px;padding-right:4px;box-shadow:0 0 24px rgba(40,120,239,.12)}.city-brand-name{font-size:15px;font-weight:800;letter-spacing:2px}.city-brand-name b{color:var(--c-blue2)}
        .city-nav{display:flex;align-items:center;gap:34px}.city-nav a,.city-footer-links a{color:var(--c-muted);font-size:12px;text-decoration:none;transition:color .2s}.city-nav a:hover,.city-footer-links a:hover{color:var(--c-blue2)}
        .city-tools{display:flex;align-items:center;gap:11px}.city-tools select,.city-theme{height:39px;border:1px solid var(--c-border);border-radius:9px;background:var(--c-panel);color:var(--c-text)}.city-tools select{padding:0 10px;font-size:12px}.city-theme{width:39px;color:var(--c-gold);font-size:17px;cursor:pointer}.city-login{padding:10px 12px;color:var(--c-text);font-size:12px;text-decoration:none}.city-signup{display:inline-flex;align-items:center;gap:10px;padding:12px 16px;border-radius:9px;background:var(--c-blue);color:white;font-size:12px;font-weight:750;text-decoration:none;box-shadow:0 8px 25px rgba(40,120,239,.2)}
        .city-hero{position:relative;z-index:1;display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:60px;width:min(1160px,calc(100% - 64px));min-height:680px;margin:auto;padding:75px 0 100px}.city-hero-copy{max-width:560px}.city-eyebrow{display:inline-flex;align-items:center;gap:10px;color:var(--c-gold);font-size:9px;font-weight:850;letter-spacing:2.4px;line-height:1.6}.city-eyebrow>span{width:7px;height:7px;border-radius:50%;background:var(--c-blue2);box-shadow:0 0 13px var(--c-blue2)}.city-hero h1{margin:27px 0 20px;font-size:clamp(48px,6.2vw,78px);font-weight:950;letter-spacing:-4px;line-height:1.04}.city-hero h1 em{color:var(--c-blue2);font-style:normal}.city-hero-copy>p{max-width:470px;margin:0;color:var(--c-muted);font-size:15px;line-height:1.9}.city-hero-actions{display:flex;gap:13px;margin-top:32px}.city-primary,.city-secondary{display:inline-flex;align-items:center;justify-content:center;gap:17px;min-height:51px;padding:0 22px;border-radius:9px;font-size:12px;font-weight:800;text-decoration:none;transition:transform .2s,box-shadow .2s}.city-primary{background:linear-gradient(110deg,var(--c-blue),var(--c-blue2));color:#fff;box-shadow:0 10px 30px rgba(40,120,239,.2)}.city-primary:hover,.city-secondary:hover{transform:translateY(-2px)}.city-primary span{font-size:18px}.city-secondary{border:1px solid var(--c-border);background:var(--c-panel);color:var(--c-text)}.city-hero-foot{display:flex;align-items:center;gap:10px;margin-top:58px;color:var(--c-muted);font-size:9px;font-weight:800;letter-spacing:1.8px}.city-live-dot{width:6px;height:6px;border-radius:50%;background:#56c99a;box-shadow:0 0 10px #56c99a}
        .city-preview-wrap{position:relative;display:grid;place-items:center;min-height:480px}.city-preview-glow{position:absolute;width:370px;height:370px;border-radius:50%;background:rgba(37,115,235,.17);filter:blur(75px)}.city-preview{position:relative;width:min(100%,390px);padding:19px;border:1px solid rgba(142,178,224,.22);border-radius:23px;background:linear-gradient(145deg,rgba(18,42,72,.94),rgba(6,18,35,.96));box-shadow:0 35px 100px rgba(0,0,0,.38),inset 0 1px rgba(255,255,255,.06);transform:rotate(2deg)}:root[data-theme="light"] .city-preview{background:linear-gradient(145deg,#fff,#eaf1fa);box-shadow:0 35px 90px rgba(26,62,110,.15)}.preview-top,.preview-post-head,.preview-post-actions,.preview-bottom{display:flex;align-items:center;justify-content:space-between}.preview-brand{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:900;letter-spacing:2px}.preview-brand span{color:var(--c-blue2);font-size:24px}.preview-avatar{display:grid;place-items:center;width:29px;height:29px;border:1px solid var(--c-border);border-radius:50%;color:var(--c-blue2);font-size:12px}.preview-welcome{padding:25px 3px 17px}.preview-welcome small{color:var(--c-gold);font-size:8px;letter-spacing:1.6px}.preview-welcome h2{margin:9px 0 5px;font-size:22px;letter-spacing:-.7px}.preview-welcome p{margin:0;color:var(--c-muted);font-size:10px}.preview-stories{display:flex;gap:10px;padding:8px 2px 18px}.preview-stories span,.story-add{width:38px;height:38px;border:2px solid #4389e9;border-radius:50%;background:linear-gradient(145deg,#244c7e,#10223b)}.preview-stories span:nth-child(3){border-color:var(--c-gold)}.preview-stories span:nth-child(4){border-color:#6b80bd}.story-add{display:grid;place-items:center;color:var(--c-blue2);font-size:19px}.preview-post{padding:11px;border:1px solid var(--c-border);border-radius:13px;background:rgba(5,15,29,.45)}:root[data-theme="light"] .preview-post{background:#f5f8fc}.preview-post-head{justify-content:flex-start;gap:8px;font-size:8px;letter-spacing:.7px}.preview-post-head i{width:21px;height:21px;border-radius:50%;background:linear-gradient(135deg,#3b8cff,#c5a45f)}.preview-post-head small{margin-left:auto;color:var(--c-muted)}.preview-post-art{position:relative;display:flex;min-height:170px;flex-direction:column;justify-content:center;overflow:hidden;margin-top:10px;padding:18px;border-radius:8px;background:radial-gradient(ellipse at 75% 40%,rgba(62,133,229,.5),transparent 40%),linear-gradient(135deg,#102b4d,#050e1d 75%)}.preview-post-art strong{position:relative;color:#fff;font-size:40px;font-weight:950;letter-spacing:-2px;line-height:.95}.preview-post-art small{position:relative;margin-top:12px;color:#b9c9de;font-size:7px;letter-spacing:1.5px}.art-lines{position:absolute;right:-5px;top:-35px;width:150px;height:220px;border:1px solid rgba(122,177,242,.24);transform:skew(-20deg);box-shadow:0 0 0 15px rgba(122,177,242,.035),0 0 0 30px rgba(122,177,242,.025)}.preview-post-actions{padding:10px 2px 0;color:var(--c-muted);font-size:13px}.preview-bottom{justify-content:space-around;margin-top:16px;padding-top:12px;border-top:1px solid var(--c-border);color:var(--c-muted);font-size:16px}.preview-bottom span:nth-child(3){color:var(--c-blue2)}.city-float{position:absolute;display:flex;align-items:center;gap:10px;padding:12px 15px;border:1px solid var(--c-border);border-radius:12px;background:rgba(11,29,52,.9);box-shadow:0 15px 40px rgba(0,0,0,.2);backdrop-filter:blur(14px)}:root[data-theme="light"] .city-float{background:rgba(255,255,255,.92)}.city-float>span{display:grid;place-items:center;width:32px;height:32px;border-radius:9px;background:rgba(48,126,236,.15);color:var(--c-blue2)}.city-float b,.city-float small{display:block}.city-float b{font-size:10px}.city-float small{margin-top:3px;color:var(--c-muted);font-size:8px}.city-float-one{top:55px;right:-25px}.city-float-two{bottom:52px;left:-38px}
        .city-section{position:relative;z-index:1;width:min(1160px,calc(100% - 64px));margin:auto;padding:100px 0}.city-section-heading{max-width:650px;margin-bottom:42px}.city-section-heading h2,.city-store-copy h2,.city-final h2{margin:15px 0 12px;font-size:clamp(32px,4vw,48px);font-weight:900;letter-spacing:-2px;line-height:1.12}.city-section-heading p,.city-store-copy>p,.city-final p{max-width:570px;margin:0;color:var(--c-muted);font-size:14px;line-height:1.8}.city-feature-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:15px}.city-feature-card{position:relative;min-height:230px;overflow:hidden;padding:24px;border:1px solid var(--c-border);border-radius:14px;background:linear-gradient(145deg,rgba(17,42,72,.72),rgba(8,24,44,.7));transition:transform .25s,border-color .25s}:root[data-theme="light"] .city-feature-card{background:linear-gradient(145deg,#fff,#edf3fa)}.city-feature-card:hover{transform:translateY(-5px);border-color:rgba(75,145,240,.5)}.city-feature-icon{display:grid;place-items:center;width:43px;height:43px;border:1px solid rgba(74,143,239,.25);border-radius:11px;background:rgba(46,119,224,.12);color:var(--c-blue2);font-size:22px}.city-card-index{position:absolute;top:27px;right:24px;color:var(--c-gold);font-size:9px;letter-spacing:1px}.city-feature-card h3{margin:25px 0 9px;font-size:16px}.city-feature-card p{margin:0;color:var(--c-muted);font-size:12px;line-height:1.75}.city-card-line{position:absolute;right:24px;bottom:0;left:24px;height:2px;background:linear-gradient(90deg,var(--c-blue),transparent);opacity:.7}
        .city-store-section{position:relative;z-index:1;display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:60px;width:min(1160px,calc(100% - 64px));margin:35px auto;padding:70px 65px;border:1px solid var(--c-border);border-radius:22px;background:linear-gradient(120deg,rgba(13,34,60,.96),rgba(7,20,38,.96));overflow:hidden}:root[data-theme="light"] .city-store-section{background:linear-gradient(120deg,#fff,#eaf1fa)}.city-store-copy h2{max-width:480px}.city-store-copy>p{margin-bottom:26px}.city-store-copy>small{display:block;margin-top:15px;color:var(--c-muted);font-size:9px}.city-store-showcase{position:relative;display:grid;place-items:center;min-height:330px}.store-orbit{position:absolute;width:260px;height:260px;border:1px solid rgba(76,144,236,.25);border-radius:50%;transform:rotate(-25deg) scaleY(.55)}.store-orbit-two{width:330px;height:330px;border-color:rgba(201,170,105,.2);transform:rotate(55deg) scaleY(.48)}.store-center{position:relative;z-index:1;display:flex;width:135px;height:155px;flex-direction:column;align-items:center;justify-content:center;border:1px solid rgba(102,164,241,.35);border-radius:20px;background:linear-gradient(145deg,#173b68,#07172c);box-shadow:0 20px 60px rgba(0,0,0,.3),0 0 45px rgba(43,117,224,.17);transform:rotate(-7deg)}.store-center span{color:#70aaff;font-size:65px;font-weight:950;line-height:1;letter-spacing:-8px;padding-right:8px}.store-center b{margin-top:6px;color:#fff;font-size:12px;letter-spacing:3px}.store-center small{margin-top:4px;color:#c9aa69;font-size:8px;letter-spacing:3px}.store-item{position:absolute;z-index:2;display:grid;place-items:center;width:78px;height:78px;border:1px solid var(--c-border);border-radius:16px;background:var(--c-panel);box-shadow:0 12px 35px rgba(0,0,0,.2);transform:rotate(5deg)}.store-item span{color:var(--c-blue2);font-size:27px}.store-item small{color:var(--c-muted);font-size:8px}.store-item-1{top:18px;left:12%}.store-item-2{top:45px;right:7%}.store-item-3{right:12%;bottom:8px}.store-item-4{bottom:28px;left:7%}
        .city-how{padding-top:120px;padding-bottom:120px}.city-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:25px}.city-step{position:relative;display:flex;gap:17px;padding:24px 20px;border-top:1px solid var(--c-border)}.step-number{color:var(--c-blue2);font-size:23px;font-weight:900;letter-spacing:-1px}.city-step h3{margin:3px 0 8px;font-size:15px}.city-step p{margin:0;color:var(--c-muted);font-size:12px;line-height:1.7}.step-arrow{position:absolute;top:23px;right:0;color:var(--c-gold);font-size:18px}
        .city-final{position:relative;z-index:1;width:min(1160px,calc(100% - 64px));margin:0 auto 90px;padding:75px 30px;border:1px solid rgba(78,143,230,.22);border-radius:20px;background:radial-gradient(ellipse at 50% 110%,rgba(42,112,219,.23),transparent 55%),linear-gradient(135deg,#0d2544,#07172c);text-align:center;overflow:hidden}.city-final-inner{position:relative;z-index:1}.city-final h2{max-width:700px;margin:16px auto}.city-final p{margin:0 auto 25px}.city-footer{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:25px;width:min(1240px,calc(100% - 64px));min-height:105px;margin:auto;border-top:1px solid var(--c-border)}.city-footer>p{color:var(--c-gold);font-size:9px;font-weight:800;letter-spacing:1.5px}.city-footer-links{display:flex;gap:20px}.city-footer>small{color:var(--c-muted);font-size:9px}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
        @media(max-width:950px){.city-nav{display:none}.city-hero{gap:25px;min-height:600px}.city-hero h1{font-size:clamp(45px,7vw,65px)}.city-feature-grid{grid-template-columns:repeat(2,1fr)}.city-store-section{padding:55px 35px;gap:25px}.city-footer{flex-wrap:wrap;padding:25px 0}.city-footer>p{display:none}}
        @media(max-width:650px){.city-header{width:calc(100% - 34px);height:72px;gap:10px}.city-brand{gap:7px}.city-brand-mark{width:34px;height:34px;font-size:25px}.city-brand-name{font-size:12px;letter-spacing:1px}.city-tools{gap:6px}.city-tools select{max-width:64px;height:35px;padding:0 4px;font-size:10px}.city-theme{width:34px;height:35px}.city-login{display:none}.city-signup{gap:5px;padding:10px;font-size:10px}.city-hero{grid-template-columns:1fr;width:calc(100% - 40px);gap:5px;padding:75px 0 55px}.city-hero h1{font-size:clamp(45px,12vw,65px);letter-spacing:-3px}.city-hero-copy>p{font-size:13px}.city-hero-foot{margin-top:35px;font-size:8px}.city-preview-wrap{min-height:420px;margin-top:10px}.city-preview{width:min(90%,350px)}.city-float-one{top:30px;right:-4px}.city-float-two{bottom:22px;left:-4px}.city-section{width:calc(100% - 40px);padding:75px 0}.city-section-heading{margin-bottom:28px}.city-section-heading h2,.city-store-copy h2,.city-final h2{font-size:34px;letter-spacing:-1.5px}.city-feature-grid{grid-template-columns:1fr;gap:11px}.city-feature-card{min-height:185px}.city-feature-card h3{margin-top:18px}.city-store-section{grid-template-columns:1fr;width:calc(100% - 30px);margin:15px auto;padding:35px 22px}.city-store-showcase{min-height:290px}.city-how{padding-top:75px;padding-bottom:80px}.city-steps{grid-template-columns:1fr;gap:4px}.city-step{padding:20px 8px}.step-arrow{display:none}.city-final{width:calc(100% - 30px);margin-bottom:55px;padding:55px 20px}.city-footer{width:calc(100% - 36px);justify-content:center;gap:15px;padding:25px 0}.city-footer .city-brand{display:none}.city-footer-links{flex-wrap:wrap;justify-content:center;gap:12px 18px}.city-footer-links a{font-size:10px}.city-footer>small{width:100%;text-align:center}}
        @media(prefers-reduced-motion:reduce){.city-site *{scroll-behavior:auto!important;animation:none!important;transition:none!important}}
      `}</style>
    </main>
  );
}
