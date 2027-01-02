"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { useLanguage, type Locale } from "@/components/LanguageProvider";


type Theme = "light" | "dark";

type IconName =
  | "arrow" | "arrowUpRight" | "users" | "message" | "image"
  | "store" | "shield" | "sparkles" | "globe" | "heart"
  | "bookmark" | "play" | "check" | "moon" | "sun"
  | "menu" | "close" | "search" | "plus" | "bell"
  | "send" | "more" | "home" | "compass";

const translations = {
  fr: {
    nav: {
      discover: "Découvrir", features: "Fonctionnalités",
      about: "À propos", login: "Connexion",
      register: "Créer un compte",
    },
    hero: {
      eyebrow: "UN NOUVEL ESPACE SOCIAL",
      title1: "Votre espace.",
      title2: "Vos connexions.",
      title3: "Votre univers.",
      description:
        "Partagez vos moments, découvrez de nouvelles communautés et échangez avec les personnes qui comptent. Bienvenue sur VICE CITY.",
      primary: "Rejoindre VICE CITY",
      secondary: "Découvrir la plateforme",
      note: "Un espace pour partager, découvrir et se connecter.",
    },
    preview: {
      label: "APERÇU DE LA PLATEFORME",
      title: "Tout votre univers, au même endroit.",
      feed: "Fil d'actualité", stories: "Stories",
      message: "Messages", discover: "Découvrir",
      post: "Créer une publication",
      placeholder: "Quoi de neuf aujourd'hui ?",
      following: "Abonnements", popular: "Populaires",
      explore: "Explorer", community: "Communautés",
      marketplace: "Marketplace", store: "CITY Store",
      profile: "Profil", online: "Votre espace personnel",
      welcome: "Bienvenue dans votre ville.",
      content: "Un espace pensé pour vos échanges et vos découvertes.",
      comments: "Voir les commentaires",
      like: "J'aime", share: "Partager",
    },
    intro: {
      eyebrow: "BIENVENUE CHEZ VOUS",
      title: "Un réseau social qui vous ressemble.",
      description:
        "VICE CITY rassemble vos publications, vos conversations, vos communautés et vos découvertes dans une expérience simple et cohérente.",
    },
    features: {
      social: {
        title: "Partagez votre quotidien",
        description:
          "Publiez vos photos, vos vidéos et vos idées. Retrouvez les contenus des personnes que vous suivez dans un fil clair et agréable.",
      },
      messages: {
        title: "Des conversations naturelles",
        description:
          "Discutez en privé, retrouvez vos échanges et contactez directement les vendeurs depuis les annonces qui vous intéressent.",
      },
      communities: {
        title: "Rejoignez des communautés",
        description:
          "Rassemblez-vous autour de vos passions, échangez des idées et participez à des espaces organisés par leurs administrateurs.",
      },
      discovery: {
        title: "Découvrez de nouveaux univers",
        description:
          "Explorez des publications, des créateurs, des événements et des contenus qui correspondent à vos centres d'intérêt.",
      },
      marketplace: {
        title: "Un marketplace intégré",
        description:
          "Découvrez des produits et des événements proposés par les membres. Contactez directement les annonceurs.",
      },
      personalization: {
        title: "Un espace à votre image",
        description:
          "Personnalisez votre profil, choisissez votre apparence et retrouvez vos éléments numériques dans CITY Store.",
      },
    },
    community: {
      eyebrow: "LA VIE EN COMMUNAUTÉ",
      title: "Les bonnes connexions commencent ici.",
      description:
        "Créez des liens, partagez vos centres d'intérêt et participez à des communautés qui vous ressemblent.",
      card1: "Des espaces autour de vos passions",
      card2: "Des échanges organisés",
      card3: "Des communautés vivantes",
      action: "Découvrir les possibilités",
    },
    marketplace: {
      eyebrow: "DÉCOUVRIR ET ÉCHANGER",
      title: "Un espace pour les bonnes opportunités.",
      description:
        "Parcourez des annonces de produits et d'événements. Contactez les vendeurs directement dans votre messagerie.",
      tag1: "Annonces de produits",
      tag2: "Promotion d'événements",
      tag3: "Contact direct",
      action: "Explorer VICE CITY",
    },
    store: {
      eyebrow: "VOTRE IDENTITÉ NUMÉRIQUE",
      title: "Personnalisez votre univers.",
      description:
        "Découvrez CITY Store et ses éléments numériques : couvertures, cadres d'avatar, badges et personnalisations.",
      action: "Découvrir CITY Store",
    },
    final: {
      eyebrow: "VOTRE PLACE VOUS ATTEND",
      title: "Entrez dans votre nouvel univers.",
      description:
        "Créez votre compte et commencez à partager, découvrir et échanger avec votre communauté.",
      action: "Créer mon compte",
      login: "J'ai déjà un compte",
    },
    footer: {
      description:
        "Un espace pour partager, découvrir et créer des connexions.",
      platform: "Plateforme", discover: "Découvrir",
      account: "Compte", home: "Accueil",
      communities: "Communautés", marketplace: "Marketplace",
      store: "CITY Store", login: "Connexion",
      register: "Inscription", rights: "Tous droits réservés.",
      privacy: "Confidentialité",
      terms: "Conditions d'utilisation",
    },
    misc: {
      light: "Thème clair", dark: "Thème sombre",
      language: "Langue", openMenu: "Ouvrir le menu",
      closeMenu: "Fermer le menu",
    },
  },

  ru: {
    nav: {
      discover: "Обзор", features: "Возможности",
      about: "О платформе", login: "Войти",
      register: "Создать аккаунт",
    },
    hero: {
      eyebrow: "НОВОЕ ПРОСТРАНСТВО ДЛЯ ОБЩЕНИЯ",
      title1: "Твоё пространство.",
      title2: "Твои связи.",
      title3: "Твой мир.",
      description:
        "Делись моментами, открывай новые сообщества и общайся с теми, кто тебе важен. Добро пожаловать в VICE CITY.",
      primary: "Присоединиться к VICE CITY",
      secondary: "О платформе",
      note: "Пространство для общения, открытий и новых знакомств.",
    },
    preview: {
      label: "ОБЗОР ПЛАТФОРМЫ",
      title: "Весь твой мир в одном месте.",
      feed: "Лента", stories: "Истории",
      message: "Сообщения", discover: "Обзор",
      post: "Создать публикацию",
      placeholder: "Что нового сегодня?",
      following: "Подписки", popular: "Популярное",
      explore: "Интересное", community: "Сообщества",
      marketplace: "Маркетплейс", store: "CITY Store",
      profile: "Профиль", online: "Твоё личное пространство",
      welcome: "Добро пожаловать в свой город.",
      content: "Пространство для общения и новых открытий.",
      comments: "Комментарии",
      like: "Нравится", share: "Поделиться",
    },
    intro: {
      eyebrow: "ДОБРО ПОЖАЛОВАТЬ",
      title: "Социальная сеть, которая отражает тебя.",
      description:
        "VICE CITY объединяет публикации, переписки, сообщества и открытия в одном простом и удобном пространстве.",
    },
    features: {
      social: {
        title: "Делись своей жизнью",
        description:
          "Публикуй фотографии, видео и идеи. Следи за обновлениями людей, на которых подписан.",
      },
      messages: {
        title: "Удобное общение",
        description:
          "Общайся лично, возвращайся к перепискам и связывайся с продавцами прямо из объявлений.",
      },
      communities: {
        title: "Присоединяйся к сообществам",
        description:
          "Объединяйся по интересам, обменивайся идеями и участвуй в пространствах с собственными правилами.",
      },
      discovery: {
        title: "Открывай новые миры",
        description:
          "Исследуй публикации, авторов, события и контент по своим интересам.",
      },
      marketplace: {
        title: "Маркетплейс внутри платформы",
        description:
          "Находи товары и мероприятия от участников. Связывайся с авторами объявлений напрямую.",
      },
      personalization: {
        title: "Твоё личное пространство",
        description:
          "Настраивай профиль, выбирай оформление и находи цифровые элементы в CITY Store.",
      },
    },
    community: {
      eyebrow: "ЖИЗНЬ СООБЩЕСТВ",
      title: "Новые знакомства начинаются здесь.",
      description:
        "Общайся, делись интересами и участвуй в сообществах, которые тебе близки.",
      card1: "Пространства по интересам",
      card2: "Организованное общение",
      card3: "Активные сообщества",
      action: "Узнать больше",
    },
    marketplace: {
      eyebrow: "ОТКРЫВАЙ И ОБЩАЙСЯ",
      title: "Пространство новых возможностей.",
      description:
        "Просматривай объявления о товарах и мероприятиях. Связывайся с продавцами напрямую через сообщения.",
      tag1: "Товары",
      tag2: "Продвижение мероприятий",
      tag3: "Прямое общение",
      action: "Открыть VICE CITY",
    },
    store: {
      eyebrow: "ТВОЯ ЦИФРОВАЯ ИДЕНТИЧНОСТЬ",
      title: "Создай свой собственный стиль.",
      description:
        "Открой CITY Store и найди цифровые элементы: обложки, рамки аватара, значки и оформление.",
      action: "Открыть CITY Store",
    },
    final: {
      eyebrow: "ТВОЁ МЕСТО ЖДЁТ ТЕБЯ",
      title: "Открой для себя новый мир.",
      description:
        "Создай аккаунт и начни делиться, открывать новое и общаться со своим сообществом.",
      action: "Создать аккаунт",
      login: "У меня уже есть аккаунт",
    },
    footer: {
      description:
        "Пространство для общения, открытий и новых знакомств.",
      platform: "Платформа", discover: "Обзор",
      account: "Аккаунт", home: "Главная",
      communities: "Сообщества", marketplace: "Маркетплейс",
      store: "CITY Store", login: "Войти",
      register: "Регистрация", rights: "Все права защищены.",
      privacy: "Конфиденциальность",
      terms: "Условия использования",
    },
    misc: {
      light: "Светлая тема", dark: "Тёмная тема",
      language: "Язык", openMenu: "Открыть меню",
      closeMenu: "Закрыть меню",
    },
  },
  en: {
    nav: {
      discover: "Discover", features: "Features",
      about: "About", login: "Log in",
      register: "Create an account",
    },
    hero: {
      eyebrow: "A NEW SOCIAL SPACE",
      title1: "Your space.",
      title2: "Your connections.",
      title3: "Your world.",
      description:
        "Share your moments, discover new communities and connect with people who matter. Welcome to VICE CITY.",
      primary: "Join VICE CITY",
      secondary: "Discover the platform",
      note: "A space to share, discover and connect.",
    },
    preview: {
      label: "PLATFORM PREVIEW",
      title: "Your whole world, in one place.",
      feed: "News feed", stories: "Stories",
      message: "Messages", discover: "Discover",
      post: "Create a post",
      placeholder: "What's new today?",
      following: "Following", popular: "Popular",
      explore: "Explore", community: "Communities",
      marketplace: "Marketplace", store: "CITY Store",
      profile: "Profile", online: "Your personal space",
      welcome: "Welcome to your city.",
      content: "A space designed for conversations and discoveries.",
      comments: "View comments",
      like: "Like", share: "Share",
    },
    intro: {
      eyebrow: "WELCOME HOME",
      title: "A social network that feels like you.",
      description:
        "VICE CITY brings your posts, conversations, communities and discoveries together in one simple, consistent experience.",
    },
    features: {
      social: {
        title: "Share your everyday life",
        description:
          "Post your photos, videos and ideas. Find content from the people you follow in a clear and enjoyable feed.",
      },
      messages: {
        title: "Natural conversations",
        description:
          "Chat privately, revisit your conversations and contact sellers directly from listings that interest you.",
      },
      communities: {
        title: "Join communities",
        description:
          "Connect around your passions, exchange ideas and take part in spaces organised by their administrators.",
      },
      discovery: {
        title: "Discover new worlds",
        description:
          "Explore posts, creators, events and content that match your interests.",
      },
      marketplace: {
        title: "An integrated marketplace",
        description:
          "Discover products and events shared by members. Contact advertisers directly.",
      },
      personalization: {
        title: "A space that reflects you",
        description:
          "Customise your profile, choose your appearance and find your digital items in CITY Store.",
      },
    },
    community: {
      eyebrow: "COMMUNITY LIFE",
      title: "Great connections start here.",
      description:
        "Build relationships, share your interests and take part in communities that feel right for you.",
      card1: "Spaces built around your passions",
      card2: "Organised conversations",
      card3: "Active communities",
      action: "Discover what's possible",
    },
    marketplace: {
      eyebrow: "DISCOVER AND CONNECT",
      title: "A space for great opportunities.",
      description:
        "Browse product and event listings. Contact sellers directly through your messaging space.",
      tag1: "Product listings",
      tag2: "Event promotion",
      tag3: "Direct contact",
      action: "Explore VICE CITY",
    },
    store: {
      eyebrow: "YOUR DIGITAL IDENTITY",
      title: "Customise your world.",
      description:
        "Explore CITY Store and its digital items: covers, avatar frames, badges and profile customisations.",
      action: "Discover CITY Store",
    },
    final: {
      eyebrow: "YOUR PLACE IS WAITING",
      title: "Step into your new world.",
      description:
        "Create your account and start sharing, discovering and connecting with your community.",
      action: "Create my account",
      login: "I already have an account",
    },
    footer: {
      description:
        "A space to share, discover and build connections.",
      platform: "Platform", discover: "Discover",
      account: "Account", home: "Home",
      communities: "Communities", marketplace: "Marketplace",
      store: "CITY Store", login: "Log in",
      register: "Sign up", rights: "All rights reserved.",
      privacy: "Privacy",
      terms: "Terms of use",
    },
    misc: {
      light: "Light theme", dark: "Dark theme",
      language: "Language", openMenu: "Open menu",
      closeMenu: "Close menu",
    },
  },

  es: {
    nav: {
      discover: "Descubrir", features: "Funciones",
      about: "Acerca de", login: "Iniciar sesión",
      register: "Crear una cuenta",
    },
    hero: {
      eyebrow: "UN NUEVO ESPACIO SOCIAL",
      title1: "Tu espacio.",
      title2: "Tus conexiones.",
      title3: "Tu universo.",
      description:
        "Comparte tus momentos, descubre nuevas comunidades y conecta con las personas que importan. Bienvenido a VICE CITY.",
      primary: "Unirme a VICE CITY",
      secondary: "Descubrir la plataforma",
      note: "Un espacio para compartir, descubrir y conectar.",
    },
    preview: {
      label: "VISTA PREVIA DE LA PLATAFORMA",
      title: "Todo tu universo en un solo lugar.",
      feed: "Noticias", stories: "Historias",
      message: "Mensajes", discover: "Descubrir",
      post: "Crear una publicación",
      placeholder: "¿Qué hay de nuevo hoy?",
      following: "Siguiendo", popular: "Populares",
      explore: "Explorar", community: "Comunidades",
      marketplace: "Marketplace", store: "CITY Store",
      profile: "Perfil", online: "Tu espacio personal",
      welcome: "Bienvenido a tu ciudad.",
      content: "Un espacio pensado para conversar y descubrir.",
      comments: "Ver comentarios",
      like: "Me gusta", share: "Compartir",
    },
    intro: {
      eyebrow: "BIENVENIDO A CASA",
      title: "Una red social que te representa.",
      description:
        "VICE CITY reúne tus publicaciones, conversaciones, comunidades y descubrimientos en una experiencia sencilla y coherente.",
    },
    features: {
      social: {
        title: "Comparte tu día a día",
        description:
          "Publica tus fotos, vídeos e ideas. Encuentra el contenido de las personas que sigues en un feed claro y agradable.",
      },
      messages: {
        title: "Conversaciones naturales",
        description:
          "Habla en privado, vuelve a tus conversaciones y contacta directamente con los vendedores desde los anuncios que te interesan.",
      },
      communities: {
        title: "Únete a comunidades",
        description:
          "Reúnete en torno a tus pasiones, intercambia ideas y participa en espacios organizados por sus administradores.",
      },
      discovery: {
        title: "Descubre nuevos mundos",
        description:
          "Explora publicaciones, creadores, eventos y contenidos relacionados con tus intereses.",
      },
      marketplace: {
        title: "Un marketplace integrado",
        description:
          "Descubre productos y eventos publicados por los miembros. Contacta directamente con los anunciantes.",
      },
      personalization: {
        title: "Un espacio a tu imagen",
        description:
          "Personaliza tu perfil, elige su apariencia y encuentra tus elementos digitales en CITY Store.",
      },
    },
    community: {
      eyebrow: "VIDA EN COMUNIDAD",
      title: "Las buenas conexiones empiezan aquí.",
      description:
        "Crea vínculos, comparte tus intereses y participa en comunidades con las que te identifiques.",
      card1: "Espacios para tus pasiones",
      card2: "Conversaciones organizadas",
      card3: "Comunidades activas",
      action: "Descubrir las posibilidades",
    },
    marketplace: {
      eyebrow: "DESCUBRIR Y CONECTAR",
      title: "Un espacio para grandes oportunidades.",
      description:
        "Explora anuncios de productos y eventos. Contacta directamente con los vendedores mediante tus mensajes.",
      tag1: "Anuncios de productos",
      tag2: "Promoción de eventos",
      tag3: "Contacto directo",
      action: "Explorar VICE CITY",
    },
    store: {
      eyebrow: "TU IDENTIDAD DIGITAL",
      title: "Personaliza tu universo.",
      description:
        "Descubre CITY Store y sus elementos digitales: portadas, marcos de avatar, insignias y personalizaciones.",
      action: "Descubrir CITY Store",
    },
    final: {
      eyebrow: "TU LUGAR TE ESTÁ ESPERANDO",
      title: "Entra en tu nuevo universo.",
      description:
        "Crea tu cuenta y empieza a compartir, descubrir y conectar con tu comunidad.",
      action: "Crear mi cuenta",
      login: "Ya tengo una cuenta",
    },
    footer: {
      description:
        "Un espacio para compartir, descubrir y crear conexiones.",
      platform: "Plataforma", discover: "Descubrir",
      account: "Cuenta", home: "Inicio",
      communities: "Comunidades", marketplace: "Marketplace",
      store: "CITY Store", login: "Iniciar sesión",
      register: "Registrarse", rights: "Todos los derechos reservados.",
      privacy: "Privacidad",
      terms: "Condiciones de uso",
    },
    misc: {
      light: "Tema claro", dark: "Tema oscuro",
      language: "Idioma", openMenu: "Abrir menú",
      closeMenu: "Cerrar menú",
    },
  },
} as const;

function Icon({
  name,
  size = 20,
  strokeWidth = 1.8,
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
}) {
  const paths: Record<IconName, ReactNode> = {
    arrow: <path d="M5 12h14m-7-7 7 7-7 7" />,
    arrowUpRight: <path d="M7 17 17 7M7 7h10v10" />,
    users: <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2 21a7 7 0 0 1 14 0M16 5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 4 5" />
    </>,
    message: <path d="M21 11.5a8.4 8.4 0 0 1-9 8.3 9.5 9.5 0 0 1-4-.9L3 21l1.5-4.4A8 8 0 0 1 3 11.5 8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5Z" />,
    image: <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="m21 15-5-5L5 21" />
    </>,
    store: <>
      <path d="M3 9h18l-2-6H5L3 9Z" />
      <path d="M4 9v11h16V9M9 20v-6h6v6" />
    </>,
    shield: <>
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="m9 12 2 2 4-4" />
    </>,
    sparkles: <>
      <path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3Z" />
      <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L17 18l2.1-.9L19 15Z" />
    </>,
    globe: <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
    </>,
    heart: <path d="M20.8 8.7c0 5.1-8.8 11-8.8 11S3.2 13.8 3.2 8.7A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.6Z" />,
    bookmark: <path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4V4Z" />,
    play: <path d="m9 6 10 6-10 6V6Z" />,
    check: <path d="m5 12 4 4L19 6" />,
    moon: <path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" />,
    sun: <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m12.8-12.8 1.4-1.4" />
    </>,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    search: <>
      <circle cx="10.8" cy="10.8" r="7.2" />
      <path d="m16 16 5 5" />
    </>,
    plus: <path d="M12 5v14M5 12h14" />,
    bell: <>
      <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>,
    send: <path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" />,
    more: <path d="M5 12h.01M12 12h.01M19 12h.01" />,
    home: <path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7" />,
    compass: <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8 4.8-2.2Z" />
    </>,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function Brand() {
  return (
    <Link href="/" className="vc-brand" aria-label="VICE CITY">
      <span className="vc-brand-symbol">V</span>
      <span className="vc-brand-name">VICE CITY</span>
    </Link>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <div className="vc-section-label"><span />{children}</div>;
}

export default function HomePage() {
  const { locale, setLocale } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme: savedTheme, setTheme: applyTheme } = useTheme();

  const theme: Theme = savedTheme === "dark" ? "dark" : "light";
  const t = translations[locale];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);


  function toggleTheme() {
    applyTheme(theme === "light" ? "dark" : "light");
  }

  return (
    <div className={`vc-home ${theme === "dark" ? "vc-dark" : "vc-light"}`}>
      <style jsx global>{`
        :root { color-scheme: light; }
        html[data-theme="dark"] { color-scheme: dark; }

        .vc-home {
          --vc-bg: #e0f3ef;
          --vc-panel: rgba(235, 255, 251, .76);
          --vc-panel-strong: rgba(225, 249, 245, .91);
          --vc-text: #062d36;
          --vc-soft: #315d62;
          --vc-muted: #66878a;
          --vc-border: rgba(24, 115, 116, .23);
          --vc-gold: #c9a85b;
          --vc-cyan: #08cde3;
          --vc-blue: #087df5;
          --vc-shadow: 0 22px 65px rgba(0, 48, 55, .16);
          color: var(--vc-text);
          min-height: 100vh;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          font-family: Arial, Helvetica, sans-serif;
          background:
            radial-gradient(ellipse at 10% 12%, rgba(0, 190, 166, .45), transparent 35%),
            radial-gradient(ellipse at 85% 22%, rgba(12, 157, 151, .35), transparent 34%),
            radial-gradient(ellipse at 70% 75%, rgba(0, 183, 166, .28), transparent 36%),
            linear-gradient(135deg, #d9efeb 0%, #a9d8d1 38%, #e1f3ed 65%, #77c8bc 100%);
          transition: color .25s ease, background .25s ease;
        }

        .vc-home::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -2;
          pointer-events: none;
          opacity: .8;
          background:
            radial-gradient(ellipse at 22% 30%, transparent 0 18%, rgba(0, 91, 91, .16) 18.2%, transparent 19.2%),
            radial-gradient(ellipse at 72% 45%, transparent 0 22%, rgba(0, 91, 91, .14) 22.2%, transparent 23.2%),
            radial-gradient(ellipse at 45% 80%, transparent 0 20%, rgba(0, 91, 91, .13) 20.2%, transparent 21.2%),
            repeating-linear-gradient(128deg, transparent 0 115px, rgba(255,255,255,.13) 117px, transparent 120px);
          filter: blur(1px);
        }

        .vc-home::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          opacity: .58;
          background:
            linear-gradient(130deg, transparent 10%, rgba(255,255,255,.48) 10.15%, transparent 10.45%),
            linear-gradient(145deg, transparent 31%, rgba(207,174,94,.85) 31.12%, rgba(255,239,181,.9) 31.25%, transparent 31.5%),
            linear-gradient(155deg, transparent 58%, rgba(211,174,91,.65) 58.1%, transparent 58.35%),
            linear-gradient(35deg, transparent 74%, rgba(255,255,255,.42) 74.12%, transparent 74.4%);
          mix-blend-mode: screen;
        }

        .vc-home.vc-dark {
          --vc-bg: #041d29;
          --vc-panel: rgba(3, 35, 48, .79);
          --vc-panel-strong: rgba(4, 28, 43, .94);
          --vc-text: #efffff;
          --vc-soft: #b6d8d9;
          --vc-muted: #83b1b5;
          --vc-border: rgba(75, 220, 224, .24);
          --vc-gold: #e3c16d;
          --vc-cyan: #28e6f4;
          --vc-blue: #087df5;
          --vc-shadow: 0 25px 75px rgba(0, 0, 0, .35);
          background:
            radial-gradient(ellipse at 12% 12%, rgba(0, 183, 164, .38), transparent 35%),
            radial-gradient(ellipse at 86% 22%, rgba(0, 112, 121, .38), transparent 36%),
            radial-gradient(ellipse at 65% 78%, rgba(0, 150, 145, .25), transparent 35%),
            linear-gradient(135deg, #062c38, #031b2a 50%, #07514e);
        }

        .vc-home *, .vc-home *::before, .vc-home *::after {
          box-sizing: border-box;
        }

        .vc-home a { color: inherit; text-decoration: none; }
        .vc-home button, .vc-home select { font: inherit; }

        .vc-container {
          width: min(1240px, calc(100% - 64px));
          margin: 0 auto;
        }

        .vc-glass {
          background: var(--vc-panel);
          border: 1px solid var(--vc-border);
          box-shadow: var(--vc-shadow);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
        }

        .vc-header {
          position: relative;
          z-index: 20;
          padding: 14px 0 0;
        }

        .vc-header-inner {
          min-height: 66px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          padding: 10px 18px;
          border-radius: 20px;
        }

        .vc-brand {
          display: inline-flex;
          align-items: center;
          gap: 11px;
          flex-shrink: 0;
        }

        .vc-brand-symbol {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          color: white;
          font-size: 28px;
          font-weight: 1000;
          font-style: italic;
          letter-spacing: -4px;
          padding-right: 4px;
          background: linear-gradient(145deg, #16e9fa, #0875ff 65%, #1647c9);
          box-shadow: 0 0 22px rgba(0, 196, 255, .55), inset 0 1px 5px rgba(255,255,255,.65);
          text-shadow: 0 2px 8px rgba(0,0,0,.25);
        }

        .vc-brand-name {
          font-size: 16px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .vc-header-nav {
          display: flex;
          align-items: center;
          gap: 34px;
          margin-left: auto;
        }

        .vc-header-nav a {
          font-size: 13px;
          font-weight: 700;
          color: var(--vc-soft);
          transition: color .2s ease;
        }

        .vc-header-nav a:hover { color: var(--vc-cyan); }

        .vc-header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .vc-language-select, .vc-theme-button, .vc-mobile-toggle {
          border: 1px solid var(--vc-border);
          background: rgba(255,255,255,.12);
          color: var(--vc-text);
          border-radius: 12px;
          height: 40px;
          cursor: pointer;
          outline: none;
        }

        .vc-language-select {
          padding: 0 11px;
          font-size: 12px;
          font-weight: 800;
        }

        .vc-theme-button, .vc-mobile-toggle {
          width: 40px;
          display: grid;
          place-items: center;
          transition: background .2s, border-color .2s, transform .2s;
        }

        .vc-theme-button:hover, .vc-mobile-toggle:hover {
          background: rgba(0, 205, 230, .17);
          border-color: var(--vc-cyan);
          transform: translateY(-2px);
        }

        .vc-button {
          min-height: 45px;
          padding: 0 20px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-size: 13px;
          font-weight: 800;
          border: 1px solid transparent;
          cursor: pointer;
          transition: transform .2s, box-shadow .2s, background .2s;
        }

        .vc-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 9px 28px rgba(0, 147, 220, .27);
        }

        .vc-button-primary {
          color: #fff !important;
          background: linear-gradient(115deg, #0875f5, #05b9e8);
          border-color: rgba(87, 225, 255, .7);
          box-shadow: 0 7px 25px rgba(0, 131, 244, .3), inset 0 1px 0 rgba(255,255,255,.3);
        }

        .vc-button-secondary {
          color: var(--vc-text) !important;
          background: rgba(255,255,255,.09);
          border-color: rgba(56, 205, 218, .65);
          backdrop-filter: blur(12px);
        }

        .vc-button-secondary:hover {
          background: rgba(0, 205, 230, .14);
        }

        .vc-header-login {
          font-size: 13px;
          font-weight: 800;
          padding: 10px 12px;
        }

        .vc-mobile-toggle, .vc-mobile-menu { display: none; }

        .vc-hero {
          padding: 85px 0 80px;
          position: relative;
        }

        .vc-hero-grid {
          display: grid;
          grid-template-columns: .92fr 1.08fr;
          align-items: center;
          gap: 55px;
        }

        .vc-hero-copy { max-width: 570px; }

        .vc-eyebrow, .vc-section-label {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 8px 13px;
          border-radius: 999px;
          background: rgba(0, 123, 140, .12);
          border: 1px solid rgba(0, 169, 190, .25);
          color: var(--vc-soft);
          font-size: 10px;
          letter-spacing: 1.7px;
          font-weight: 900;
          text-transform: uppercase;
          margin-bottom: 22px;
        }

        .vc-eyebrow::before, .vc-section-label span {
          content: "";
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--vc-cyan);
          box-shadow: 0 0 12px var(--vc-cyan);
        }

        .vc-hero h1 {
          font-size: clamp(45px, 5.2vw, 72px);
          line-height: 1.04;
          letter-spacing: -4px;
          font-weight: 900;
          margin: 0;
          text-shadow: 0 3px 25px rgba(0, 85, 100, .12);
        }

        .vc-hero h1 span { display: block; }

        .vc-hero h1 .vc-accent-line {
          background: linear-gradient(95deg, #13e0e8, #0588ff 75%);
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          filter: drop-shadow(0 5px 15px rgba(0, 190, 235, .2));
        }

        .vc-hero-description {
          color: var(--vc-soft);
          font-size: 16px;
          line-height: 1.8;
          max-width: 490px;
          margin: 25px 0 28px;
        }

        .vc-hero-actions { display: flex; flex-wrap: wrap; gap: 12px; }

        .vc-hero-note {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--vc-soft);
          font-size: 11px;
          margin-top: 24px;
        }

        .vc-hero-note-dot {
          width: 8px;
          height: 8px;
          background: var(--vc-cyan);
          border-radius: 50%;
          box-shadow: 0 0 12px var(--vc-cyan);
        }

        .vc-preview-wrap { position: relative; min-width: 0; }

        .vc-preview-glow {
          position: absolute;
          inset: 10%;
          background: var(--vc-cyan);
          opacity: .3;
          filter: blur(75px);
          border-radius: 50%;
        }

        .vc-preview {
          position: relative;
          border-radius: 22px;
          overflow: hidden;
          transform: perspective(1200px) rotateY(-5deg) rotateX(2deg);
          background: rgba(3, 30, 45, .94);
          border: 1px solid rgba(79, 226, 238, .6);
          color: #eaffff;
          box-shadow: 0 28px 75px rgba(0, 35, 51, .42), 0 0 35px rgba(0, 206, 232, .2);
        }

        .vc-preview-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 17px 19px;
          border-bottom: 1px solid rgba(105, 224, 232, .16);
          background: rgba(0, 20, 34, .55);
        }

        .vc-preview-top-brand {
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 2px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .vc-preview-top-brand::before {
          content: "V";
          display: grid;
          place-items: center;
          width: 25px;
          height: 25px;
          border-radius: 8px;
          background: linear-gradient(135deg, #16e9fa, #0875ff);
          font-size: 16px;
          font-style: italic;
        }

        .vc-preview-top-actions {
          display: flex;
          align-items: center;
          gap: 13px;
          color: #a7dfe7;
        }

        .vc-preview-avatar {
          width: 29px;
          height: 29px;
          border-radius: 50%;
          background: linear-gradient(145deg, #16e9fa, #0875ff);
          color: white;
          display: grid;
          place-items: center;
          font-size: 11px;
          font-weight: 900;
          box-shadow: 0 0 12px rgba(0, 193, 255, .4);
        }

        .vc-preview-body {
          display: grid;
          grid-template-columns: 135px 1fr;
          min-height: 355px;
        }

        .vc-preview-sidebar {
          padding: 19px 10px;
          border-right: 1px solid rgba(105, 224, 232, .14);
          background: rgba(0, 18, 30, .45);
        }

        .vc-preview-sidebar-title {
          font-size: 8px;
          color: #6faeb9;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-weight: 800;
          padding: 0 9px;
          margin: 0 0 12px;
        }

        .vc-preview-nav {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 8px;
          border-radius: 8px;
          color: #a8cbd1;
          font-size: 9px;
          margin-bottom: 4px;
        }

        .vc-preview-nav.active {
          background: linear-gradient(100deg, #087ce9, #04a9c5);
          color: white;
          font-weight: 800;
          box-shadow: 0 5px 15px rgba(0, 147, 255, .2);
        }

        .vc-preview-main { padding: 19px 16px; min-width: 0; }

        .vc-preview-main-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .vc-preview-main-heading strong { font-size: 14px; }
        .vc-preview-main-heading span { font-size: 9px; color: #82b8c2; }

        .vc-preview-stories {
          display: flex;
          gap: 12px;
          margin-bottom: 16px;
          overflow: hidden;
        }

        .vc-preview-story {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 5px;
          font-size: 8px;
          color: #b2d8de;
          min-width: 39px;
        }

        .vc-preview-story-ring {
          width: 39px;
          height: 39px;
          border-radius: 50%;
          border: 2px solid #13d7ef;
          padding: 3px;
          box-shadow: 0 0 12px rgba(0, 211, 240, .28);
        }

        .vc-preview-story-ring span {
          width: 100%;
          height: 100%;
          display: grid;
          place-items: center;
          background: #12566b;
          border-radius: 50%;
          font-size: 10px;
          font-weight: 900;
        }

        .vc-preview-composer {
          border: 1px solid rgba(98, 210, 225, .25);
          border-radius: 10px;
          padding: 11px;
          margin-bottom: 13px;
          background: rgba(255,255,255,.06);
        }

        .vc-preview-composer-top {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #9dcbd2;
          font-size: 9px;
        }

        .vc-preview-composer-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 11px;
          padding-top: 9px;
          border-top: 1px solid rgba(98, 210, 225, .16);
          color: #8bc4ce;
          font-size: 9px;
        }

        .vc-preview-composer-bottom span {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .vc-preview-post {
          border: 1px solid rgba(98, 210, 225, .22);
          border-radius: 10px;
          overflow: hidden;
          background: rgba(255,255,255,.045);
        }

        .vc-preview-post-head {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 10px;
        }

        .vc-preview-post-user {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .vc-preview-post-user strong { font-size: 9px; }
        .vc-preview-post-user span { font-size: 8px; color: #91c0c8; }

        .vc-preview-post-image {
          margin: 0 10px;
          height: 112px;
          border-radius: 7px;
          position: relative;
          overflow: hidden;
          background:
            linear-gradient(0deg, rgba(0, 18, 38, .55), transparent 60%),
            radial-gradient(ellipse at 50% 95%, #ffb978 0, transparent 30%),
            linear-gradient(180deg, #112e57 0%, #1c6685 48%, #f5a66f 100%);
        }

        .vc-preview-post-image::before {
          content: "";
          position: absolute;
          inset: 22% 0 0;
          background:
            linear-gradient(90deg, transparent 0 8%, #0a263d 8% 12%, transparent 12% 18%, #09253a 18% 24%, transparent 24% 31%, #0a2941 31% 39%, transparent 39% 45%, #0a2941 45% 53%, transparent 53% 59%, #0a2941 59% 68%, transparent 68% 74%, #09263b 74% 81%, transparent 81% 88%, #09263b 88% 94%, transparent 94%);
          clip-path: polygon(0 45%, 8% 45%, 8% 20%, 14% 20%, 14% 55%, 22% 55%, 22% 10%, 29% 10%, 29% 50%, 38% 50%, 38% 0, 47% 0, 47% 60%, 55% 60%, 55% 22%, 64% 22%, 64% 55%, 74% 55%, 74% 12%, 83% 12%, 83% 55%, 91% 55%, 91% 28%, 100% 28%, 100% 100%, 0 100%);
          opacity: .95;
        }

        .vc-preview-post-image::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(120deg, transparent 30%, rgba(255,255,255,.15), transparent 60%);
        }

        .vc-preview-post-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px;
          color: #a9d4db;
          font-size: 8px;
        }

        .vc-preview-post-actions span {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .vc-preview-post-actions span:last-child { margin-left: auto; }

        .vc-preview-float {
          position: absolute;
          background: rgba(3, 38, 51, .91);
          border: 1px solid rgba(65, 224, 237, .45);
          color: #efffff;
          border-radius: 13px;
          box-shadow: 0 15px 40px rgba(0, 35, 55, .3);
          padding: 12px 14px;
          display: flex;
          align-items: center;
          gap: 10px;
          backdrop-filter: blur(15px);
        }

        .vc-preview-float-left { left: -23px; bottom: 25px; }
        .vc-preview-float-right { right: -20px; top: 65px; }

        .vc-float-icon {
          width: 33px;
          height: 33px;
          border-radius: 10px;
          display: grid;
          place-items: center;
          color: #27e5f3;
          background: rgba(0, 199, 224, .13);
        }

        .vc-float-text { display: flex; flex-direction: column; gap: 4px; }
        .vc-float-text strong { font-size: 10px; }
        .vc-float-text span { font-size: 9px; color: #9bcbd2; }

        .vc-section { padding: 85px 0; }

        .vc-section-soft {
          background: linear-gradient(115deg, rgba(1, 52, 62, .83), rgba(4, 90, 91, .67));
          border-top: 1px solid rgba(91, 227, 223, .24);
          border-bottom: 1px solid rgba(91, 227, 223, .24);
          color: #f0ffff;
          backdrop-filter: blur(15px);
        }

        .vc-section-heading { max-width: 730px; margin-bottom: 38px; }

        .vc-section-label {
          margin-bottom: 17px;
          color: var(--vc-soft);
        }

        .vc-section-soft .vc-section-label {
          color: #b4e8e7;
          background: rgba(0, 210, 215, .1);
        }

        .vc-section-heading h2, .vc-split-copy h2, .vc-final h2 {
          font-size: clamp(34px, 4vw, 50px);
          line-height: 1.1;
          letter-spacing: -2px;
          margin: 0;
          font-weight: 900;
        }

        .vc-section-heading p, .vc-split-copy p {
          font-size: 14px;
          line-height: 1.85;
          color: var(--vc-soft);
          margin: 17px 0 0;
          max-width: 620px;
        }

        .vc-section-soft .vc-section-heading p { color: #c0e0df; }

        .vc-feature-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
        }

        .vc-feature-card {
          background: var(--vc-panel);
          border: 1px solid var(--vc-border);
          border-radius: 17px;
          padding: 25px;
          min-height: 205px;
          box-shadow: 0 12px 32px rgba(0, 40, 50, .09);
          backdrop-filter: blur(18px);
          transition: transform .25s, box-shadow .25s, border-color .25s;
        }

        .vc-section-soft .vc-feature-card {
          background: rgba(4, 43, 55, .48);
          border-color: rgba(89, 215, 222, .23);
          color: #f0ffff;
        }

        .vc-feature-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 18px 40px rgba(0, 75, 85, .18);
          border-color: var(--vc-cyan);
        }

        .vc-feature-icon {
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          color: #04a8d7;
          background: linear-gradient(145deg, rgba(19, 222, 229, .2), rgba(0, 119, 255, .12));
          border: 1px solid rgba(0, 192, 220, .3);
          box-shadow: 0 0 20px rgba(0, 200, 220, .12);
          margin-bottom: 20px;
        }

        .vc-section-soft .vc-feature-icon { color: #40e9f5; }

        .vc-feature-card h3 {
          font-size: 15px;
          letter-spacing: -.3px;
          margin: 0 0 10px;
        }

        .vc-feature-card p {
          color: var(--vc-soft);
          font-size: 12px;
          line-height: 1.75;
          margin: 0;
        }

        .vc-section-soft .vc-feature-card p { color: #b5d7d9; }

        .vc-split {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 65px;
        }

        .vc-split-visual {
          min-height: 365px;
          border-radius: 22px;
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(57, 214, 222, .48);
          box-shadow: var(--vc-shadow);
        }

        .vc-community-visual {
          display: flex;
          align-items: center;
          justify-content: center;
          background:
            linear-gradient(120deg, rgba(0, 31, 48, .16), rgba(0, 128, 133, .2)),
            radial-gradient(ellipse at 50% 85%, #f7bd83, transparent 25%),
            linear-gradient(180deg, #123f61, #167d8c 60%, #092b3c);
        }

        .vc-community-visual::before {
          content: "";
          position: absolute;
          inset: 32% 0 0;
          background: linear-gradient(0deg, #071f34 0 35%, transparent);
          clip-path: polygon(0 60%, 8% 50%, 14% 64%, 21% 42%, 28% 62%, 35% 35%, 43% 59%, 50% 20%, 58% 59%, 67% 37%, 75% 62%, 83% 40%, 91% 58%, 100% 35%, 100% 100%, 0 100%);
        }

        .vc-community-window {
          position: relative;
          z-index: 1;
          width: 70%;
          background: rgba(3, 37, 53, .87);
          color: #f0ffff;
          border: 1px solid rgba(78, 221, 229, .55);
          border-radius: 17px;
          padding: 20px;
          box-shadow: 0 20px 60px rgba(0,0,0,.3);
          transform: rotate(-3deg);
          backdrop-filter: blur(14px);
        }

        .vc-community-window-top {
          display: flex;
          align-items: center;
          gap: 10px;
          border-bottom: 1px solid rgba(123, 221, 227, .2);
          padding-bottom: 14px;
        }

        .vc-community-avatar {
          width: 35px;
          height: 35px;
          border-radius: 50%;
          background: linear-gradient(135deg, #12dce9, #0875ff);
          color: white;
          display: grid;
          place-items: center;
          font-weight: 900;
        }

        .vc-community-window-top strong { font-size: 12px; }
        .vc-community-window-top small {
          display: block;
          color: #8bc3cb;
          font-size: 9px;
          margin-top: 3px;
        }

        .vc-community-line {
          height: 8px;
          border-radius: 10px;
          background: rgba(130, 210, 218, .25);
          margin-top: 13px;
        }

        .vc-community-line.short { width: 60%; }

        .vc-community-members {
          display: flex;
          align-items: center;
          margin-top: 22px;
        }

        .vc-community-member {
          width: 30px;
          height: 30px;
          border: 2px solid #07394a;
          border-radius: 50%;
          margin-right: -7px;
          background: linear-gradient(135deg, #14c9d8, #1478d9);
          color: white;
          display: grid;
          place-items: center;
          font-size: 8px;
          font-weight: 900;
        }

        .vc-community-members small {
          margin-left: 17px;
          font-size: 9px;
          color: #a9d8de;
        }

        .vc-split-copy { max-width: 540px; }

        .vc-check-list {
          display: grid;
          gap: 14px;
          margin: 25px 0 28px;
        }

        .vc-check-item {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 13px;
          color: var(--vc-soft);
        }

        .vc-check-item span {
          width: 24px;
          height: 24px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: rgba(0, 194, 216, .15);
          color: #009fc8;
          border: 1px solid rgba(0, 194, 216, .3);
          flex-shrink: 0;
        }

        .vc-market-visual {
          padding: 25px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
          background:
            radial-gradient(circle at 50% 50%, rgba(0, 207, 225, .25), transparent 65%),
            linear-gradient(145deg, #06384a, #087b7c);
        }

        .vc-market-card {
          background: rgba(2, 34, 48, .85);
          border: 1px solid rgba(96, 220, 229, .35);
          border-radius: 13px;
          overflow: hidden;
          min-width: 0;
          box-shadow: 0 9px 22px rgba(0,0,0,.16);
        }

        .vc-market-image {
          height: 118px;
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(circle at 50% 30%, rgba(255,255,255,.3), transparent 18%),
            linear-gradient(145deg, #0d8c99, #06314d);
        }

        .vc-market-image::after {
          content: "V";
          position: absolute;
          right: 12px;
          bottom: -27px;
          font-size: 100px;
          line-height: 1;
          font-weight: 900;
          font-style: italic;
          color: rgba(61, 225, 237, .3);
        }

        .vc-market-image.second {
          background: linear-gradient(145deg, #d3b56c, #246e72 65%, #062c42);
        }

        .vc-market-image.third {
          background: linear-gradient(145deg, #0a4665, #0db7b2);
        }

        .vc-market-image.fourth {
          background: linear-gradient(145deg, #07324b, #135d75 55%, #c5a45c);
        }

        .vc-market-details { padding: 11px; color: #eaffff; }
        .vc-market-details strong { font-size: 10px; display: block; margin-bottom: 5px; }
        .vc-market-details span { font-size: 9px; color: #9acbd1; }

        .vc-store-section { padding: 75px 0; }

        .vc-store-panel {
          position: relative;
          overflow: hidden;
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 35px;
          padding: 55px;
          border-radius: 24px;
          color: #f0ffff;
          border: 1px solid rgba(91, 227, 230, .6);
          background:
            radial-gradient(ellipse at 80% 45%, rgba(0, 225, 225, .3), transparent 40%),
            linear-gradient(115deg, rgba(2, 39, 55, .97), rgba(0, 103, 105, .93));
          box-shadow: 0 25px 70px rgba(0, 54, 65, .28);
        }

        .vc-store-panel::after {
          content: "";
          position: absolute;
          width: 420px;
          height: 420px;
          border: 1px solid rgba(223, 195, 120, .5);
          border-radius: 50%;
          right: -100px;
          top: -190px;
          box-shadow: 0 0 0 35px rgba(223, 195, 120, .07), 0 0 0 70px rgba(223, 195, 120, .04);
        }

        .vc-store-panel .vc-section-label {
          color: #b8e4e3;
          background: rgba(0, 210, 220, .1);
        }

        .vc-store-panel h2 {
          font-size: clamp(35px, 4vw, 49px);
          letter-spacing: -2px;
          line-height: 1.1;
          margin: 0;
          position: relative;
          z-index: 1;
        }

        .vc-store-panel p {
          color: #b9dfe0;
          font-size: 14px;
          line-height: 1.8;
          max-width: 460px;
          margin: 18px 0 25px;
          position: relative;
          z-index: 1;
        }

        .vc-store-objects {
          min-height: 245px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          z-index: 1;
        }

        .vc-store-object {
          width: 135px;
          height: 175px;
          border-radius: 17px;
          border: 1px solid rgba(107, 233, 239, .65);
          background: linear-gradient(145deg, rgba(20, 177, 190, .75), rgba(2, 43, 65, .96));
          position: absolute;
          box-shadow: 0 20px 50px rgba(0,0,0,.3), inset 0 1px 15px rgba(255,255,255,.16);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 50px;
          font-weight: 900;
          font-style: italic;
          color: #29e5f5;
          text-shadow: 0 0 25px rgba(0, 208, 255, .8);
        }

        .vc-store-object.one { transform: rotate(-17deg) translateX(-75px); }
        .vc-store-object.two {
          transform: rotate(12deg) translateX(65px) translateY(8px);
          background: linear-gradient(145deg, #0a5664, #031b31);
        }
        .vc-store-object.three {
          transform: translateY(-12px);
          z-index: 2;
          background: linear-gradient(145deg, #0d7790, #052b4a);
        }

        .vc-final {
          text-align: center;
          padding: 90px 0 100px;
        }

        .vc-final .vc-section-label { justify-content: center; }

        .vc-final h2 {
          max-width: 760px;
          margin: 0 auto;
          font-size: clamp(35px, 4vw, 52px);
          line-height: 1.1;
          letter-spacing: -2px;
        }

        .vc-final p {
          max-width: 570px;
          margin: 19px auto 27px;
          color: var(--vc-soft);
          line-height: 1.8;
          font-size: 14px;
        }

        .vc-final-actions {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .vc-footer {
          border-top: 1px solid rgba(74, 205, 211, .3);
          padding: 42px 0 23px;
          background: rgba(2, 28, 42, .94);
          color: #eaffff;
          backdrop-filter: blur(20px);
        }

        .vc-footer-grid {
          display: grid;
          grid-template-columns: 1.7fr 1fr 1fr 1fr;
          gap: 40px;
          padding-bottom: 35px;
        }

        .vc-footer-about p {
          color: #a3c8ce;
          font-size: 12px;
          line-height: 1.8;
          max-width: 260px;
          margin: 15px 0 0;
        }

        .vc-footer-column h4 {
          font-size: 11px;
          margin: 4px 0 17px;
          letter-spacing: .5px;
          color: #f0ffff;
        }

        .vc-footer-column a {
          display: block;
          color: #a3c8ce;
          font-size: 11px;
          margin-bottom: 12px;
          transition: color .2s;
        }

        .vc-footer-column a:hover { color: #2ce3f2; }

        .vc-footer-bottom {
          border-top: 1px solid rgba(112, 205, 211, .2);
          padding-top: 20px;
          display: flex;
          justify-content: space-between;
          gap: 20px;
          color: #8db4bc;
          font-size: 10px;
        }

        .vc-footer-legal { display: flex; gap: 22px; }
        .vc-footer-legal a:hover { color: #2ce3f2; }

        @media (max-width: 1050px) {
          .vc-header-nav { gap: 19px; }
          .vc-hero-grid { gap: 35px; }
          .vc-preview-float-left { left: -10px; }
          .vc-preview-float-right { right: -10px; }
          .vc-store-panel { padding: 42px; }
        }

        @media (max-width: 820px) {
          .vc-container { width: min(100% - 40px, 650px); }
          .vc-header { padding-top: 10px; }
          .vc-header-inner { min-height: 60px; }
          .vc-header-nav, .vc-header-login, .vc-header-register { display: none; }
          .vc-mobile-toggle { display: grid; }

          .vc-mobile-menu {
            display: flex;
            position: absolute;
            top: 75px;
            left: 20px;
            right: 20px;
            border: 1px solid var(--vc-border);
            border-radius: 16px;
            background: var(--vc-panel-strong);
            backdrop-filter: blur(22px);
            padding: 13px 18px 18px;
            flex-direction: column;
            box-shadow: var(--vc-shadow);
          }

          .vc-mobile-menu a {
            padding: 13px 4px;
            border-bottom: 1px solid var(--vc-border);
            font-size: 13px;
            font-weight: 700;
          }

          .vc-mobile-menu .vc-button { margin-top: 14px; }

          .vc-hero { padding: 65px 0 75px; }
          .vc-hero-grid { grid-template-columns: 1fr; gap: 55px; }
          .vc-hero-copy { max-width: 650px; }
          .vc-hero h1 { font-size: clamp(48px, 9vw, 70px); }
          .vc-preview-wrap { width: min(100%, 590px); margin: 0 auto; }
          .vc-section { padding: 70px 0; }
          .vc-feature-grid { grid-template-columns: repeat(2, 1fr); }
          .vc-split { grid-template-columns: 1fr; gap: 35px; }
          .vc-split-visual { min-height: 330px; }
          .vc-store-panel { grid-template-columns: 1fr; gap: 15px; padding: 40px 32px; }
          .vc-store-objects { min-height: 200px; }
          .vc-footer-grid { grid-template-columns: 1.5fr 1fr 1fr; gap: 30px; }
          .vc-footer-about { grid-column: 1 / -1; }
        }

        @media (max-width: 560px) {
          .vc-container { width: calc(100% - 34px); }
          .vc-header-inner { gap: 10px; padding: 8px 11px; }
          .vc-header-actions { gap: 6px; }
          .vc-language-select { height: 36px; padding: 0 7px; font-size: 11px; }
          .vc-theme-button, .vc-mobile-toggle { width: 36px; height: 36px; }
          .vc-brand-symbol { width: 35px; height: 35px; font-size: 24px; }
          .vc-brand-name { font-size: 13px; letter-spacing: 1.4px; }
          .vc-hero { padding: 55px 0 65px; }
          .vc-hero h1 { font-size: 43px; letter-spacing: -2.7px; }
          .vc-hero-description { font-size: 14px; line-height: 1.75; }
          .vc-hero-actions { display: grid; grid-template-columns: 1fr; }
          .vc-hero-actions .vc-button { width: 100%; }
          .vc-preview { border-radius: 15px; transform: none; }
          .vc-preview-body { grid-template-columns: 1fr; }
          .vc-preview-sidebar { display: none; }
          .vc-preview-main { padding: 15px 12px; }
          .vc-preview-float { padding: 8px; }
          .vc-preview-float-left { left: -4px; bottom: -27px; }
          .vc-preview-float-right { right: -4px; top: -25px; }
          .vc-float-text strong { font-size: 9px; }
          .vc-float-text span { font-size: 8px; }
          .vc-section { padding: 62px 0; }
          .vc-section-heading { margin-bottom: 30px; }
          .vc-section-heading h2, .vc-split-copy h2, .vc-final h2 {
            font-size: 34px;
            letter-spacing: -1.5px;
          }
          .vc-section-heading p, .vc-split-copy p { font-size: 13px; }
          .vc-feature-grid { grid-template-columns: 1fr; gap: 11px; }
          .vc-feature-card { min-height: auto; padding: 22px; }
          .vc-feature-icon { margin-bottom: 16px; }
          .vc-split-visual { min-height: 270px; }
          .vc-community-window { width: 83%; padding: 16px; }
          .vc-market-visual { padding: 12px; gap: 9px; }
          .vc-market-image { height: 90px; }
          .vc-store-section { padding: 55px 0; }
          .vc-store-panel { border-radius: 17px; padding: 30px 22px; }
          .vc-store-panel h2 { font-size: 35px; letter-spacing: -1.5px; }
          .vc-store-objects { min-height: 170px; }
          .vc-store-object { width: 100px; height: 135px; }
          .vc-final { padding: 65px 0; }
          .vc-final-actions { display: grid; grid-template-columns: 1fr; }
          .vc-footer-grid { grid-template-columns: 1fr 1fr; gap: 25px 18px; }
          .vc-footer-about { grid-column: 1 / -1; }
          .vc-footer-bottom { flex-direction: column; line-height: 1.7; }
          .vc-footer-legal { flex-wrap: wrap; gap: 12px 18px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .vc-home *, .vc-home *::before, .vc-home *::after {
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
            animation-duration: .01ms !important;
          }
        }
      `}</style>

      <header className="vc-header">
        <div className="vc-container vc-header-inner vc-glass">
          <Brand />

          <nav className="vc-header-nav" aria-label="Navigation principale">
            <a href="#discover">{t.nav.discover}</a>
            <a href="#features">{t.nav.features}</a>
            <a href="#about">{t.nav.about}</a>
          </nav>

          <div className="vc-header-actions">
            <select
              className="vc-language-select"
              aria-label={t.misc.language}
              value={locale}
              onChange={(event) => setLocale(event.target.value as Locale)}
            >
              <option value="fr">FR</option>
              <option value="ru">RU</option>
              <option value="en">EN</option>
              <option value="es">ES</option>
            </select>

            <button
              type="button"
              className="vc-theme-button"
              onClick={toggleTheme}
              aria-label={theme === "light" ? t.misc.dark : t.misc.light}
              title={theme === "light" ? t.misc.dark : t.misc.light}
            >
              <Icon name={theme === "light" ? "moon" : "sun"} size={17} />
            </button>

            <Link href="/login" className="vc-header-login">
              {t.nav.login}
            </Link>

            <Link href="/register" className="vc-button vc-button-primary vc-header-register">
              {t.nav.register}
              <Icon name="arrowUpRight" size={15} />
            </Link>

            <button
              type="button"
              className="vc-mobile-toggle"
              onClick={() => setMobileMenuOpen((value) => !value)}
              aria-label={mobileMenuOpen ? t.misc.closeMenu : t.misc.openMenu}
              aria-expanded={mobileMenuOpen}
            >
              <Icon name={mobileMenuOpen ? "close" : "menu"} size={19} />
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="vc-mobile-menu" aria-label="Navigation mobile">
            <a href="#discover" onClick={() => setMobileMenuOpen(false)}>{t.nav.discover}</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>{t.nav.features}</a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)}>{t.nav.about}</a>
            <Link href="/login" onClick={() => setMobileMenuOpen(false)}>{t.nav.login}</Link>
            <Link
              href="/register"
              className="vc-button vc-button-primary"
              onClick={() => setMobileMenuOpen(false)}
            >
              {t.nav.register}
              <Icon name="arrowUpRight" size={15} />
            </Link>
          </nav>
        )}
      </header>

      <main>
        <section className="vc-hero" id="discover">
          <div className="vc-container vc-hero-grid">
            <div className="vc-hero-copy">
              <div className="vc-eyebrow">{t.hero.eyebrow}</div>

              <h1>
                <span>{t.hero.title1}</span>
                <span>{t.hero.title2}</span>
                <span className="vc-accent-line">{t.hero.title3}</span>
              </h1>

              <p className="vc-hero-description">{t.hero.description}</p>

              <div className="vc-hero-actions">
                <Link href="/register" className="vc-button vc-button-primary">
                  {t.hero.primary}
                  <Icon name="arrowUpRight" size={16} />
                </Link>
                <a href="#features" className="vc-button vc-button-secondary">
                  <Icon name="play" size={15} />
                  {t.hero.secondary}
                </a>
              </div>

              <div className="vc-hero-note">
                <span className="vc-hero-note-dot" />
                {t.hero.note}
              </div>
            </div>

            <div className="vc-preview-wrap">
              <div className="vc-preview-glow" />

              <div className="vc-preview">
                <div className="vc-preview-top">
                  <span className="vc-preview-top-brand">VICE CITY</span>
                  <div className="vc-preview-top-actions">
                    <Icon name="search" size={15} />
                    <Icon name="bell" size={15} />
                    <span className="vc-preview-avatar">V</span>
                  </div>
                </div>

                <div className="vc-preview-body">
                  <aside className="vc-preview-sidebar">
                    <p className="vc-preview-sidebar-title">{t.preview.online}</p>
                    <div className="vc-preview-nav active"><Icon name="home" size={14} />{t.preview.feed}</div>
                    <div className="vc-preview-nav"><Icon name="compass" size={14} />{t.preview.explore}</div>
                    <div className="vc-preview-nav"><Icon name="users" size={14} />{t.preview.community}</div>
                    <div className="vc-preview-nav"><Icon name="message" size={14} />{t.preview.message}</div>
                    <div className="vc-preview-nav"><Icon name="store" size={14} />{t.preview.store}</div>
                  </aside>

                  <div className="vc-preview-main">
                    <div className="vc-preview-main-heading">
                      <strong>{t.preview.feed}</strong>
                      <span>{t.preview.following}</span>
                    </div>

                    <div className="vc-preview-stories">
                      {["V", "A", "M", "S", "K"].map((letter, index) => (
                        <div className="vc-preview-story" key={letter}>
                          <div className="vc-preview-story-ring"><span>{letter}</span></div>
                          <span>{index === 0 ? t.preview.profile : `${t.preview.stories} ${index}`}</span>
                        </div>
                      ))}
                    </div>

                    <div className="vc-preview-composer">
                      <div className="vc-preview-composer-top">
                        <span className="vc-preview-avatar">V</span>
                        {t.preview.placeholder}
                      </div>
                      <div className="vc-preview-composer-bottom">
                        <span><Icon name="image" size={12} />{t.preview.post}</span>
                        <Icon name="plus" size={13} />
                      </div>
                    </div>

                    <div className="vc-preview-post">
                      <div className="vc-preview-post-head">
                        <span className="vc-preview-avatar">C</span>
                        <div className="vc-preview-post-user">
                          <strong>VICE CITY</strong>
                          <span>{t.preview.welcome}</span>
                        </div>
                        <span style={{ marginLeft: "auto", color: "#91c0c8" }}>
                          <Icon name="more" size={16} />
                        </span>
                      </div>
                      <div className="vc-preview-post-image" />
                      <div className="vc-preview-post-actions">
                        <span><Icon name="heart" size={13} />{t.preview.like}</span>
                        <span><Icon name="message" size={13} />{t.preview.comments}</span>
                        <span><Icon name="send" size={13} />{t.preview.share}</span>
                        <span><Icon name="bookmark" size={13} /></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="vc-preview-float vc-preview-float-left">
                <span className="vc-float-icon"><Icon name="users" size={16} /></span>
                <span className="vc-float-text">
                  <strong>{t.preview.community}</strong>
                  <span>{t.community.card1}</span>
                </span>
              </div>

              <div className="vc-preview-float vc-preview-float-right">
                <span className="vc-float-icon"><Icon name="message" size={16} /></span>
                <span className="vc-float-text">
                  <strong>{t.preview.message}</strong>
                  <span>{t.preview.online}</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="vc-section vc-section-soft" id="about">
          <div className="vc-container">
            <div className="vc-section-heading">
              <SectionLabel>{t.intro.eyebrow}</SectionLabel>
              <h2>{t.intro.title}</h2>
              <p>{t.intro.description}</p>
            </div>

            <div className="vc-feature-grid" id="features">
              <article className="vc-feature-card">
                <div className="vc-feature-icon"><Icon name="image" size={21} /></div>
                <h3>{t.features.social.title}</h3>
                <p>{t.features.social.description}</p>
              </article>
              <article className="vc-feature-card">
                <div className="vc-feature-icon"><Icon name="message" size={21} /></div>
                <h3>{t.features.messages.title}</h3>
                <p>{t.features.messages.description}</p>
              </article>
              <article className="vc-feature-card">
                <div className="vc-feature-icon"><Icon name="users" size={21} /></div>
                <h3>{t.features.communities.title}</h3>
                <p>{t.features.communities.description}</p>
              </article>
              <article className="vc-feature-card">
                <div className="vc-feature-icon"><Icon name="compass" size={21} /></div>
                <h3>{t.features.discovery.title}</h3>
                <p>{t.features.discovery.description}</p>
              </article>
              <article className="vc-feature-card">
                <div className="vc-feature-icon"><Icon name="store" size={21} /></div>
                <h3>{t.features.marketplace.title}</h3>
                <p>{t.features.marketplace.description}</p>
              </article>
              <article className="vc-feature-card">
                <div className="vc-feature-icon"><Icon name="sparkles" size={21} /></div>
                <h3>{t.features.personalization.title}</h3>
                <p>{t.features.personalization.description}</p>
              </article>
            </div>
          </div>
        </section>

        <section className="vc-section">
          <div className="vc-container vc-split">
            <div className="vc-split-visual vc-community-visual">
              <div className="vc-community-window">
                <div className="vc-community-window-top">
                  <div className="vc-community-avatar">C</div>
                  <div>
                    <strong>{t.preview.community}</strong>
                    <small>VICE CITY</small>
                  </div>
                </div>
                <div className="vc-community-line" />
                <div className="vc-community-line short" />
                <div className="vc-community-line" />
                <div className="vc-community-members">
                  {["A", "M", "S", "V"].map((letter) => (
                    <span className="vc-community-member" key={letter}>{letter}</span>
                  ))}
                  <small>{t.community.card3}</small>
                </div>
              </div>
            </div>

            <div className="vc-split-copy">
              <SectionLabel>{t.community.eyebrow}</SectionLabel>
              <h2>{t.community.title}</h2>
              <p>{t.community.description}</p>
              <div className="vc-check-list">
                {[t.community.card1, t.community.card2, t.community.card3].map((item) => (
                  <div className="vc-check-item" key={item}>
                    <span><Icon name="check" size={13} /></span>{item}
                  </div>
                ))}
              </div>
              <Link href="/register" className="vc-button vc-button-primary">
                {t.community.action}<Icon name="arrowUpRight" size={15} />
              </Link>
            </div>
          </div>
        </section>

        <section className="vc-section vc-section-soft">
          <div className="vc-container vc-split">
            <div className="vc-split-copy">
              <SectionLabel>{t.marketplace.eyebrow}</SectionLabel>
              <h2>{t.marketplace.title}</h2>
              <p>{t.marketplace.description}</p>
              <div className="vc-check-list">
                {[t.marketplace.tag1, t.marketplace.tag2, t.marketplace.tag3].map((item) => (
                  <div className="vc-check-item" key={item}>
                    <span><Icon name="check" size={13} /></span>{item}
                  </div>
                ))}
              </div>
              <Link href="/register" className="vc-button vc-button-primary">
                {t.marketplace.action}<Icon name="arrowUpRight" size={15} />
              </Link>
            </div>

            <div className="vc-split-visual vc-market-visual">
              <div className="vc-market-card">
                <div className="vc-market-image" />
                <div className="vc-market-details"><strong>{t.marketplace.tag1}</strong><span>VICE CITY</span></div>
              </div>
              <div className="vc-market-card">
                <div className="vc-market-image second" />
                <div className="vc-market-details"><strong>{t.marketplace.tag2}</strong><span>VICE CITY</span></div>
              </div>
              <div className="vc-market-card">
                <div className="vc-market-image third" />
                <div className="vc-market-details"><strong>{t.marketplace.tag1}</strong><span>VICE CITY</span></div>
              </div>
              <div className="vc-market-card">
                <div className="vc-market-image fourth" />
                <div className="vc-market-details"><strong>{t.marketplace.tag2}</strong><span>VICE CITY</span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="vc-store-section">
          <div className="vc-container">
            <div className="vc-store-panel">
              <div>
                <SectionLabel>{t.store.eyebrow}</SectionLabel>
                <h2>{t.store.title}</h2>
                <p>{t.store.description}</p>
                <Link href="/register" className="vc-button vc-button-primary">
                  {t.store.action}<Icon name="arrowUpRight" size={15} />
                </Link>
              </div>
              <div className="vc-store-objects" aria-hidden="true">
                <div className="vc-store-object one">V</div>
                <div className="vc-store-object two">C</div>
                <div className="vc-store-object three">V</div>
              </div>
            </div>
          </div>
        </section>

        <section className="vc-final">
          <div className="vc-container">
            <SectionLabel>{t.final.eyebrow}</SectionLabel>
            <h2>{t.final.title}</h2>
            <p>{t.final.description}</p>
            <div className="vc-final-actions">
              <Link href="/register" className="vc-button vc-button-primary">
                {t.final.action}<Icon name="arrowUpRight" size={16} />
              </Link>
              <Link href="/login" className="vc-button vc-button-secondary">
                {t.final.login}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="vc-footer">
        <div className="vc-container">
          <div className="vc-footer-grid">
            <div className="vc-footer-about">
              <Brand />
              <p>{t.footer.description}</p>
            </div>

            <div className="vc-footer-column">
              <h4>{t.footer.platform}</h4>
              <a href="#discover">{t.footer.home}</a>
              <a href="#features">{t.nav.features}</a>
              <a href="#about">{t.nav.about}</a>
            </div>

            <div className="vc-footer-column">
              <h4>{t.footer.discover}</h4>
              <Link href="/register">{t.footer.communities}</Link>
              <Link href="/register">{t.footer.marketplace}</Link>
              <Link href="/register">{t.footer.store}</Link>
            </div>

            <div className="vc-footer-column">
              <h4>{t.footer.account}</h4>
              <Link href="/login">{t.footer.login}</Link>
              <Link href="/register">{t.footer.register}</Link>
            </div>
          </div>

          <div className="vc-footer-bottom">
            <span>© {new Date().getFullYear()} VICE CITY. {t.footer.rights}</span>
            <div className="vc-footer-legal">
              <Link href="/privacy">{t.footer.privacy}</Link>
              <Link href="/terms">{t.footer.terms}</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}