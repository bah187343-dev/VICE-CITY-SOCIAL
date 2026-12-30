-- =========================================================
-- VICE CITY SOCIAL
-- Migration 027 : Secure profile media storage
-- =========================================================

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES (
    'profile-media',
    'profile-media',
    TRUE,
    8388608,
    ARRAY[
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/avif'
    ]
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public image reading.
DROP POLICY IF EXISTS "profile_media_public_read"
ON storage.objects;

CREATE POLICY "profile_media_public_read"
ON storage.objects
FOR SELECT
TO public
USING (
    bucket_id = 'profile-media'
);

-- Authenticated users can upload only into their own folder.
DROP POLICY IF EXISTS "profile_media_insert_own"
ON storage.objects;

CREATE POLICY "profile_media_insert_own"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'profile-media'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::TEXT
);

-- Users can update only their own files.
DROP POLICY IF EXISTS "profile_media_update_own"
ON storage.objects;

CREATE POLICY "profile_media_update_own"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'profile-media'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::TEXT
)
WITH CHECK (
    bucket_id = 'profile-media'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::TEXT
);

-- Users can delete only their own files.
DROP POLICY IF EXISTS "profile_media_delete_own"
ON storage.objects;

CREATE POLICY "profile_media_delete_own"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'profile-media'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::TEXT
);