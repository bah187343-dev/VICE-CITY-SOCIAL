export const APP_CONFIG = {
  name: "VICE CITY",
  fullName: "VICE CITY SOCIAL",
  tagline: "The city is yours.",
  minimumAge: 16,
  defaultLanguage: "ru",
  supportedLanguages: ["ru", "fr", "en", "es"] as const,
};

export const BRAND = {
  colors: {
    violet: "#7C3AED",
    pink: "#EC4899",
    blue: "#3B82F6",
    cyan: "#06B6D4",
    orange: "#F97316",
    dark: "#101018",
    light: "#F8FAFC",
  },
};

export const CURRENCY = {
  code: "VCOIN",
  symbol: "V-Coins",
  name: "V-Coins",
  decimals: 0,
  allowUserTransfers: false,
  creatorWithdrawalsEnabled: false,
};

export const PREMIUM_PLANS = {
  free: {
    id: "free",
    monthlyPrice: 0,
    yearlyPrice: 0,
  },
  premium: {
    id: "premium",
    monthlyPrice: null,
    yearlyPrice: null,
  },
  premium_plus: {
    id: "premium_plus",
    monthlyPrice: null,
    yearlyPrice: null,
  },
} as const;

export const SOCIAL_LIMITS = {
  usernameMinLength: 3,
  usernameMaxLength: 30,
  biographyMaxLength: 500,
  postMaxLength: 5000,
  commentMaxLength: 2000,
  storyDurationHours: 24,
};

export const EVENT_PROMOTION = {
  currency: "VCOIN",
  requiresModeration: true,
  supportsGeographicTargeting: true,
  supportsDailyBudget: true,
  autoStopWhenBudgetExhausted: true,
  creatorCanPromoteOwnEvent: true,
};

export const COMMUNITY_ROLES = [
  "owner",
  "admin",
  "moderator",
  "member",
] as const;

export const USER_ROLES = [
  "user",
  "creator",
  "moderator",
  "admin",
  "super_admin",
] as const;

