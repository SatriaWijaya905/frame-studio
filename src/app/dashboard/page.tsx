"use client";

import React, { useState, useEffect } from 'react';
import StatCards from '@/components/dashboard/StatCards';
import NextBooking from '@/components/dashboard/NextBooking';
import BookingHistory from '@/components/dashboard/BookingHistory';
import GallerySection from '@/components/dashboard/GallerySection';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { mapDbBookingToBooking } from '@/utils/bookingMapper';
import type { Booking, DbBookingInput } from '@/utils/bookingMapper';
import { getUserGalleries } from '@/services/galleryService';

export default function DashboardPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [galleryCount, setGalleryCount] = useState<number>(0);
  const [previewPhotos, setPreviewPhotos] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingGallery, setIsLoadingGallery] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const userId = user.id;

    async function fetchDashboardData() {
      try {
        // 1. Ambil data booking milik customer yang sedang login
        const { data: bookingData, error: fetchError } = await supabase
          .from("bookings")
          .select(`
            *,
            packages (
              title,
              price,
              duration
            )
          `)
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (fetchError) {
          console.error("Gagal mengambil data booking:", fetchError);
          setError("Gagal memuat data booking Anda.");
        } else {
          setBookings(((bookingData || []) as DbBookingInput[]).map(mapDbBookingToBooking));
        }

        // 2. Ambil galeri khusus milik customer yang sedang login (user_id)
        const userGalleries = await getUserGalleries(userId);
        setGalleryCount(userGalleries.length);
        
        // Ambil preview foto (maksimal 4) dari album milik customer
        const photos = userGalleries
          .flatMap(album => (album.photos || []).map(p => p.url))
          .filter(Boolean)
          .slice(0, 4);
        setPreviewPhotos(photos);

      } catch (err) {
        console.error("Unexpected error fetching dashboard data:", err);
        setError("Terjadi kesalahan saat memuat data.");
        setGalleryCount(0);
        setPreviewPhotos([]);
      } finally {
        setIsLoading(false);
        setIsLoadingGallery(false);
      }
    }

    fetchDashboardData();
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-[#FAFAFA]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-[#111827] border-t-transparent" />
          <p className="text-sm text-[#6B7280]">Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 pb-12">
      {error && (
        <div className="rounded-2xl border border-red-100 bg-red-50/50 p-4 text-center">
          <p className="text-sm font-medium text-red-800">{error}</p>
        </div>
      )}
      <StatCards bookings={bookings} galleryCount={galleryCount} isLoadingGallery={isLoadingGallery} />
      <NextBooking bookings={bookings} />
      <BookingHistory bookings={bookings} />
      <GallerySection photos={previewPhotos} isLoading={isLoadingGallery} />
    </div>
  );
}
