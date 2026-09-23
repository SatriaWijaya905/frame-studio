-- Store customer-specific gallery photo favorites.
-- A favorite is readable and writable only when the photo belongs to one of
-- the authenticated customer's galleries through bookings.user_id.

CREATE TABLE IF NOT EXISTS public.favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    gallery_photo_id UUID NOT NULL REFERENCES public.gallery_photos(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT favorites_user_gallery_photo_unique UNIQUE (user_id, gallery_photo_id)
);

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own gallery favorites" ON public.favorites;
CREATE POLICY "Users can view their own gallery favorites"
ON public.favorites
FOR SELECT
TO authenticated
USING (
    auth.uid() = user_id
    AND EXISTS (
        SELECT 1
        FROM public.gallery_photos
        JOIN public.galleries ON galleries.id = gallery_photos.gallery_id
        JOIN public.bookings ON bookings.id = galleries.booking_id
        WHERE gallery_photos.id = favorites.gallery_photo_id
          AND bookings.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Users can add their own gallery favorites" ON public.favorites;
CREATE POLICY "Users can add their own gallery favorites"
ON public.favorites
FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
        SELECT 1
        FROM public.gallery_photos
        JOIN public.galleries ON galleries.id = gallery_photos.gallery_id
        JOIN public.bookings ON bookings.id = galleries.booking_id
        WHERE gallery_photos.id = favorites.gallery_photo_id
          AND bookings.user_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Users can delete their own gallery favorites" ON public.favorites;
CREATE POLICY "Users can delete their own gallery favorites"
ON public.favorites
FOR DELETE
TO authenticated
USING (
    auth.uid() = user_id
    AND EXISTS (
        SELECT 1
        FROM public.gallery_photos
        JOIN public.galleries ON galleries.id = gallery_photos.gallery_id
        JOIN public.bookings ON bookings.id = galleries.booking_id
        WHERE gallery_photos.id = favorites.gallery_photo_id
          AND bookings.user_id = auth.uid()
    )
);

grant select, insert, delete on public.favorites to authenticated;
