-- =========================================================
-- VICE CITY SOCIAL
-- Migration 022 : Search and discovery
-- =========================================================

-- =========================================================
-- 1. Hashtags
-- =========================================================

CREATE TABLE IF NOT EXISTS public.hashtags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name TEXT NOT NULL UNIQUE,

    usage_count BIGINT NOT NULL DEFAULT 0
        CHECK (usage_count >= 0),

    is_blocked BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS hashtags_popular_idx
ON public.hashtags(usage_count DESC);

CREATE TABLE IF NOT EXISTS public.post_hashtags (
    post_id UUID NOT NULL
        REFERENCES public.posts(id) ON DELETE CASCADE,

    hashtag_id UUID NOT NULL
        REFERENCES public.hashtags(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (post_id, hashtag_id)
);

CREATE INDEX IF NOT EXISTS post_hashtags_hashtag_idx
ON public.post_hashtags(hashtag_id);

-- =========================================================
-- 2. User search preferences
-- =========================================================

CREATE TABLE IF NOT EXISTS public.search_preferences (
    user_id UUID PRIMARY KEY
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    save_search_history BOOLEAN NOT NULL DEFAULT TRUE,

    personalized_recommendations BOOLEAN NOT NULL DEFAULT TRUE,

    show_profile_in_search BOOLEAN NOT NULL DEFAULT TRUE,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.search_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    query TEXT NOT NULL
        CHECK (char_length(trim(query)) BETWEEN 1 AND 300),

    search_type TEXT NOT NULL DEFAULT 'all'
        CHECK (search_type IN (
            'all',
            'users',
            'posts',
            'communities',
            'events',
            'marketplace',
            'creators',
            'emojis'
        )),

    searched_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS search_history_user_idx
ON public.search_history(user_id, searched_at DESC);

-- =========================================================
-- 3. Popular searches
-- =========================================================

CREATE TABLE IF NOT EXISTS public.trending_searches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    query TEXT NOT NULL,

    search_type TEXT NOT NULL DEFAULT 'all',

    search_count BIGINT NOT NULL DEFAULT 0
        CHECK (search_count >= 0),

    period_start TIMESTAMPTZ NOT NULL,
    period_end TIMESTAMPTZ NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (period_end > period_start),

    UNIQUE (query, search_type, period_start)
);

CREATE INDEX IF NOT EXISTS trending_searches_count_idx
ON public.trending_searches(search_count DESC, period_end DESC);

-- =========================================================
-- 4. Discovery recommendations
-- =========================================================

CREATE TABLE IF NOT EXISTS public.discovery_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    entity_type TEXT NOT NULL
        CHECK (entity_type IN (
            'user',
            'post',
            'community',
            'event',
            'listing',
            'emoji_pack'
        )),

    entity_id UUID NOT NULL,

    recommendation_reason TEXT,

    score NUMERIC(10,6),

    is_sponsored BOOLEAN NOT NULL DEFAULT FALSE,

    expires_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS discovery_recommendations_user_idx
ON public.discovery_recommendations(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS discovery_recommendations_entity_idx
ON public.discovery_recommendations(entity_type, entity_id);

-- =========================================================
-- 5. Discovery interactions
-- =========================================================

CREATE TABLE IF NOT EXISTS public.discovery_interactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID REFERENCES public.profiles(id),

    entity_type TEXT NOT NULL,

    entity_id UUID NOT NULL,

    interaction_type TEXT NOT NULL
        CHECK (interaction_type IN (
            'impression',
            'click',
            'like',
            'follow',
            'share',
            'dismiss',
            'save'
        )),

    source TEXT NOT NULL DEFAULT 'discovery',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS discovery_interactions_entity_idx
ON public.discovery_interactions(entity_type, entity_id, created_at DESC);

CREATE INDEX IF NOT EXISTS discovery_interactions_user_idx
ON public.discovery_interactions(user_id, created_at DESC);

-- =========================================================
-- 6. Search and discovery RLS
-- =========================================================

ALTER TABLE public.hashtags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_hashtags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trending_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discovery_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discovery_interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "hashtags_read_active"
ON public.hashtags
FOR SELECT TO authenticated
USING (is_blocked = FALSE);

CREATE POLICY "post_hashtags_read"
ON public.post_hashtags
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.posts p
        WHERE p.id = post_id
          AND p.deleted_at IS NULL
          AND (
              p.visibility = 'public'
              OR p.author_id = (SELECT auth.uid())
              OR (
                  p.visibility = 'followers'
                  AND EXISTS (
                      SELECT 1
                      FROM public.follows f
                      WHERE f.follower_id = (SELECT auth.uid())
                        AND f.following_id = p.author_id
                  )
              )
          )
    )
);

CREATE POLICY "search_preferences_read_own"
ON public.search_preferences
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "search_preferences_insert_own"
ON public.search_preferences
FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "search_preferences_update_own"
ON public.search_preferences
FOR UPDATE TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "search_history_read_own"
ON public.search_history
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "search_history_insert_own"
ON public.search_history
FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "search_history_delete_own"
ON public.search_history
FOR DELETE TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "trending_searches_read"
ON public.trending_searches
FOR SELECT TO authenticated
USING (period_end > NOW());

CREATE POLICY "discovery_recommendations_read_own"
ON public.discovery_recommendations
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY "discovery_interactions_read_own"
ON public.discovery_interactions
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

-- Search indexing, recommendations and analytics are handled
-- by trusted backend jobs and database functions.

CREATE TRIGGER search_preferences_updated_at
BEFORE UPDATE ON public.search_preferences
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.hashtags IS
'Normalized hashtags used throughout VICE CITY.';

COMMENT ON TABLE public.search_history IS
'Private search history for each user.';

COMMENT ON TABLE public.trending_searches IS
'Aggregated popular searches by time period.';

COMMENT ON TABLE public.discovery_recommendations IS
'Personalized and sponsored discovery recommendations.';

COMMENT ON TABLE public.discovery_interactions IS
'Discovery impressions and interaction analytics.';
