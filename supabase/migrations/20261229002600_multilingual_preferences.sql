-- =========================================================
-- VICE CITY SOCIAL
-- Migration 026 : Multilingual preferences
-- =========================================================

-- Add Spanish and preserve the four supported languages.
ALTER TABLE public.user_settings
DROP CONSTRAINT IF EXISTS user_settings_language_check;

ALTER TABLE public.user_settings
ADD CONSTRAINT user_settings_language_supported_check
CHECK (language IN ('ru', 'fr', 'en', 'es'));

-- Russian is the fallback language for new accounts.
ALTER TABLE public.user_settings
ALTER COLUMN language SET DEFAULT 'ru';

-- Indicates whether the user explicitly selected a language.
-- FALSE means the application may detect the browser language.
ALTER TABLE public.user_settings
ADD COLUMN IF NOT EXISTS language_is_set BOOLEAN NOT NULL DEFAULT FALSE;

COMMENT ON COLUMN public.user_settings.language_is_set IS
'TRUE when the user explicitly selected a language; FALSE allows automatic language detection.';
