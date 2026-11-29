/**
 * galleryService.ts
 *
 * Satu-satunya sumber akses data Gallery Customer ke Supabase.
 *
 * Alur keamanan data:
 *   auth.uid()
 *     → bookings.user_id
 *     → galleries.booking_id
 *     → gallery_photos.gallery_id
 *
 * Customer hanya dapat mengakses gallery miliknya sendiri.
 * Customer baru tanpa booking/gallery akan mendapat [].
 * Tidak ada fallback ke dummy data.
 */

import { supabase } from "@/lib/supabase";

// ─── 1. TIPE SUPABASE (sesuai kolom database, snake_case) ────────────────────

/**
 * Representasi satu baris dari tabel `galleries` di Supabase.
 */
export interface GalleryRow {
  id: string;
  booking_id: string;
  name: string;
  category: string;
  cover_photo: string | null;
  status: "proses" | "siap_diunduh" | "selesai";
  photographer: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Representasi satu baris dari tabel `gallery_photos` di Supabase.
 */
export interface GalleryPhotoRow {
  id: string;
  gallery_id: string;
  name: string;
  url: string;
  is_favorite: boolean;
  created_at: string;
}

// ─── 2. TIPE INTERNAL FRONTEND (camelCase, dipakai oleh komponen) ─────────────

/**
 * Tipe foto yang dipakai oleh komponen frontend.
 * Hasil mapping dari GalleryPhotoRow.
 */
export interface GalleryPhoto {
  id: string;
  galleryId: string;
  name: string;
  url: string;
  isFavorite: boolean;
  createdAt: string;
}

export interface FavoritePhoto extends GalleryPhoto {
  galleryName: string;
}

export interface FavoriteGalleryGroup {
  galleryId: string;
  galleryName: string;
  photos: FavoritePhoto[];
}

/**
 * Tipe album gallery yang dipakai oleh komponen frontend.
 * Hasil mapping dari GalleryRow + jumlah foto dihitung dari gallery_photos.
 *
 * Field `photos` bersifat opsional — hanya tersedia jika di-fetch
 * secara eksplisit via getAlbumPhotos(galleryId).
 */
export interface GalleryAlbum {
  id: string;
  bookingId: string;
  name: string;
  category: string;
  /** Dipetakan dari kolom cover_photo */
  coverPhoto: string | null;
  status: "proses" | "siap_diunduh" | "selesai";
  /** Dipetakan dari kolom photographer */
  fotografer: string | null;
  createdAt: string;
  updatedAt: string;
  /**
   * Dihitung dari jumlah record di gallery_photos.
   * Bukan nilai hardcoded. Default 0 jika belum di-fetch.
   */
  photoCount: number;
  /**
   * Array foto — hanya ada jika di-fetch via getAlbumPhotos().
   */
  photos?: GalleryPhoto[];
}

// ─── 3. FUNGSI MAPPING (snake_case DB → camelCase Frontend) ──────────────────

/**
 * Memetakan satu baris GalleryRow → GalleryAlbum.
 */
function mapGalleryRowToAlbum(row: GalleryRow, photoCount = 0): GalleryAlbum {
  return {
    id: row.id,
    bookingId: row.booking_id,
    name: row.name,
    category: row.category,
    coverPhoto: row.cover_photo,
    status: row.status,
    fotografer: row.photographer,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    photoCount,
  };
}

/**
 * Memetakan satu baris GalleryPhotoRow → GalleryPhoto.
 */
function mapPhotoRowToPhoto(row: GalleryPhotoRow): GalleryPhoto {
  return {
    id: row.id,
    galleryId: row.gallery_id,
    name: row.name,
    url: row.url,
    isFavorite: row.is_favorite,
    createdAt: row.created_at,
  };
}

// ─── 4. FUNGSI UTAMA ──────────────────────────────────────────────────────────

/**
 * Mengambil semua album gallery milik customer yang sedang login.
 *
 * Keamanan:
 *   Filter via relasi bookings.user_id = userId → galleries.booking_id
 *   Customer lain tidak dapat mengakses gallery ini.
 *
 * Customer baru tanpa booking/gallery → return [].
 * Tidak ada dummy data yang dikembalikan.
 *
 * @param userId - ID user yang sedang login (dari auth context)
 */
export async function getUserGalleries(userId: string): Promise<GalleryAlbum[]> {
  if (!userId) return [];

  try {
    // Langkah 1: Dapatkan semua booking_id milik user
    const { data: bookingData, error: bookingError } = await supabase
      .from("bookings")
      .select("id")
      .eq("user_id", userId);

    if (bookingError) {
      console.error("[galleryService] Gagal mengambil booking user:", bookingError.message);
      return [];
    }

    if (!bookingData || bookingData.length === 0) {
      // Customer belum punya booking → otomatis belum punya gallery
      return [];
    }

    const bookingIds = bookingData.map((b: { id: string }) => b.id);

    // Langkah 2: Ambil gallery yang booking_id-nya termasuk milik user
    const { data: galleryData, error: galleryError } = await supabase
      .from("galleries")
      .select("*")
      .in("booking_id", bookingIds)
      .order("created_at", { ascending: false });

    if (galleryError) {
      console.error("[galleryService] Gagal mengambil gallery user:", galleryError.message);
      return [];
    }

    if (!galleryData || galleryData.length === 0) {
      return [];
    }

    // Langkah 3: Hitung jumlah foto per gallery dari tabel gallery_photos
    const galleryIds = galleryData.map((g: { id: string }) => g.id);

    const { data: photoCountData, error: photoCountError } = await supabase
      .from("gallery_photos")
      .select("gallery_id")
      .in("gallery_id", galleryIds);

    if (photoCountError) {
      console.error("[galleryService] Gagal menghitung foto gallery:", photoCountError.message);
      // Tetap lanjutkan, photoCount akan default 0
    }

    // Buat map: gallery_id → jumlah foto
    const photoCountMap: Record<string, number> = {};
    if (photoCountData) {
      for (const row of photoCountData as { gallery_id: string }[]) {
        photoCountMap[row.gallery_id] = (photoCountMap[row.gallery_id] || 0) + 1;
      }
    }

    // Langkah 4: Petakan GalleryRow → GalleryAlbum dengan photoCount yang benar
    return (galleryData as GalleryRow[]).map((row) =>
      mapGalleryRowToAlbum(row, photoCountMap[row.id] || 0)
    );
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat mengambil gallery:", err);
    return [];
  }
}

/**
 * Mengambil satu album gallery berdasarkan ID,
 * sekaligus memverifikasi album tersebut milik customer yang sedang login.
 *
 * Keamanan:
 *   Validasi via: bookings.user_id = userId → galleries.booking_id
 *   Album milik customer lain → return null (akses ditolak).
 *   Mencegah customer A melihat gallery customer B hanya dengan menebak ID.
 *
 * @param userId  - ID user yang sedang login
 * @param albumId - ID gallery yang ingin diakses
 */
export async function getUserAlbumById(
  userId: string,
  albumId: string
): Promise<GalleryAlbum | null> {
  if (!userId || !albumId) return null;

  try {
    // Langkah 1: Dapatkan semua booking_id milik user
    const { data: bookingData, error: bookingError } = await supabase
      .from("bookings")
      .select("id")
      .eq("user_id", userId);

    if (bookingError) {
      console.error("[galleryService] Gagal memverifikasi booking user:", bookingError.message);
      return null;
    }

    if (!bookingData || bookingData.length === 0) {
      return null;
    }

    const bookingIds = bookingData.map((b: { id: string }) => b.id);

    // Langkah 2: Ambil gallery dengan id = albumId DAN booking_id milik user
    // Jika album tidak ada atau milik orang lain → tidak ada data yang dikembalikan
    const { data: galleryData, error: galleryError } = await supabase
      .from("galleries")
      .select("*")
      .eq("id", albumId)
      .in("booking_id", bookingIds)
      .single();

    if (galleryError || !galleryData) {
      return null;
    }

    // Langkah 3: Hitung jumlah foto untuk album ini dari gallery_photos
    const { count, error: countError } = await supabase
      .from("gallery_photos")
      .select("id", { count: "exact", head: true })
      .eq("gallery_id", albumId);

    if (countError) {
      console.error("[galleryService] Gagal menghitung foto album:", countError.message);
    }

    return mapGalleryRowToAlbum(galleryData as GalleryRow, count ?? 0);
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat mengambil detail album:", err);
    return null;
  }
}

/**
 * Mengambil semua foto dari satu album gallery berdasarkan gallery_id.
 *
 * Data diambil dari tabel `gallery_photos`,
 * BUKAN dari kolom `photos` di tabel `galleries` (kolom tersebut tidak ada).
 *
 * Catatan keamanan:
 *   Pastikan pemanggil sudah memvalidasi kepemilikan album via
 *   getUserAlbumById() sebelum memanggil fungsi ini.
 *
 * @param galleryId - ID gallery (dari tabel galleries)
 */
export async function getAlbumPhotos(galleryId: string, userId: string): Promise<GalleryPhoto[]> {
  if (!galleryId || !userId) return [];

  try {
    const ownedAlbum = await getUserAlbumById(userId, galleryId);
    if (!ownedAlbum) return [];

    const { data, error } = await supabase
      .from("gallery_photos")
      .select("id, gallery_id, name, url, is_favorite, created_at")
      .eq("gallery_id", galleryId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("[galleryService] Gagal mengambil foto album:", error.message);
      return [];
    }

    if (!data || data.length === 0) {
      return [];
    }

    const favoritePhotoIds = new Set(
      await getUserFavoritePhotoIds(userId, data.map((photo) => photo.id))
    );

    return (data as GalleryPhotoRow[]).map((row) => ({
      ...mapPhotoRowToPhoto(row),
      isFavorite: favoritePhotoIds.has(row.id),
    }));
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat mengambil foto album:", err);
    return [];
  }
}

export async function getUserFavoritePhotoIds(
  userId: string,
  photoIds?: string[]
): Promise<string[]> {
  if (!userId) return [];

  try {
    let query = supabase
      .from("favorites")
      .select("gallery_photo_id")
      .eq("user_id", userId);

    if (photoIds && photoIds.length > 0) {
      query = query.in("gallery_photo_id", photoIds);
    }

    const { data, error } = await query;
    if (error) {
      console.error("[galleryService] Gagal mengambil daftar favorite foto:", error.message);
      return [];
    }

    return (data || []).map((favorite) => favorite.gallery_photo_id);
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat mengambil daftar favorite foto:", err);
    return [];
  }
}

export async function getUserFavoritePhotos(userId: string): Promise<FavoriteGalleryGroup[]> {
  if (!userId) return [];

  try {
    const { data: bookingData, error: bookingError } = await supabase
      .from("bookings")
      .select("id")
      .eq("user_id", userId);

    if (bookingError) throw bookingError;
    const bookingIds = (bookingData || []).map((booking) => booking.id);
    if (bookingIds.length === 0) return [];

    const { data: galleryData, error: galleryError } = await supabase
      .from("galleries")
      .select("id, name")
      .in("booking_id", bookingIds);

    if (galleryError) throw galleryError;
    const galleries = galleryData || [];
    if (galleries.length === 0) return [];

    const galleryIds = galleries.map((gallery) => gallery.id);
    const galleryNameMap = new Map(galleries.map((gallery) => [gallery.id, gallery.name]));

    const { data: favoriteData, error: favoriteError } = await supabase
      .from("favorites")
      .select("gallery_photo_id")
      .eq("user_id", userId);

    if (favoriteError) throw favoriteError;
    const favoriteIds = (favoriteData || []).map((favorite) => favorite.gallery_photo_id);
    if (favoriteIds.length === 0) return [];

    const { data: photoData, error: photoError } = await supabase
      .from("gallery_photos")
      .select("id, gallery_id, name, url, is_favorite, created_at")
      .in("gallery_id", galleryIds)
      .in("id", favoriteIds)
      .order("created_at", { ascending: false });

    if (photoError) throw photoError;

    const groups: Map<string, FavoriteGalleryGroup> = new Map();
    (photoData || []).forEach((row) => {
      const galleryName = galleryNameMap.get(row.gallery_id);
      if (!galleryName) return;

      const group: FavoriteGalleryGroup = groups.get(row.gallery_id) || {
        galleryId: row.gallery_id,
        galleryName,
        photos: [],
      };
      group.photos.push({
        ...mapPhotoRowToPhoto(row as GalleryPhotoRow),
        isFavorite: true,
        galleryName,
      });
      groups.set(row.gallery_id, group);
    });

    return Array.from(groups.values());
  } catch (err) {
    console.error("[galleryService] Gagal mengambil foto favorit customer:", err);
    throw err;
  }
}

export async function updateGalleryPhotoFavorite(
  userId: string,
  galleryId: string,
  photoId: string,
  isFavorite: boolean
): Promise<{ success: boolean; error?: string }> {
  if (!userId || !galleryId || !photoId) {
    return { success: false, error: "Foto tidak valid." };
  }

  try {
    const { data: photo, error: photoError } = await supabase
      .from("gallery_photos")
      .select("id")
      .eq("id", photoId)
      .eq("gallery_id", galleryId)
      .maybeSingle();

    if (photoError || !photo) {
      return { success: false, error: "Foto tidak ditemukan atau akses ditolak." };
    }

    const { error } = isFavorite
      ? await supabase
          .from("favorites")
          .insert({ user_id: userId, gallery_photo_id: photo.id })
      : await supabase
          .from("favorites")
          .delete()
          .eq("user_id", userId)
          .eq("gallery_photo_id", photo.id);

    if (error) {
      console.error("[galleryService] Gagal memperbarui favorite foto:", error.message);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat memperbarui favorite foto:", err);
    return { success: false, error: "Terjadi kesalahan saat memperbarui favorite foto." };
  }
}

export interface AdminGalleryListItem {
  id: string;
  bookingId: string;
  name: string;
  category: string;
  coverPhoto: string | null;
  status: "proses" | "siap_diunduh" | "selesai";
  photographer: string | null;
  customerName: string;
  bookingCode: string;
  packageName: string;
  bookingDate: string | null;
  photoCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminGalleryDetail extends AdminGalleryListItem {
  customerEmail: string | null;
  customerPhone: string | null;
  notes: string | null;
}

function normalizeGalleryStatus(value?: string | null): "proses" | "siap_diunduh" | "selesai" {
  switch (value) {
    case "siap_diunduh":
      return "siap_diunduh";
    case "selesai":
      return "selesai";
    case "proses":
    default:
      return "proses";
  }
}

async function ensureAdminAccess(): Promise<boolean> {
  try {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user) return false;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .maybeSingle();

    if (profileError || !profile) return false;
    return profile.role === "admin_transaksi" || profile.role === "super_admin";
  } catch (err) {
    console.error("[galleryService] Gagal memvalidasi akses admin:", err);
    return false;
  }
}

function extractStoragePathFromPublicUrl(url: string): string | null {
  if (!url) return null;

  const bucketName = "gallery-photos";
  const marker = `/storage/v1/object/public/${bucketName}/`;
  const index = url.indexOf(marker);

  if (index === -1) return null;

  const path = url.slice(index + marker.length);
  return decodeURIComponent(path);
}

async function ensureGalleryCoverPhoto(galleryId: string, photoUrl: string): Promise<{ updated: boolean; error?: string }> {
  try {
    const { data: galleryData, error: galleryError } = await supabase
      .from("galleries")
      .select("id, cover_photo")
      .eq("id", galleryId)
      .maybeSingle();

    if (galleryError) {
      console.error("[galleryService] Gagal mengambil gallery saat mengecek cover_photo:", galleryError.message);
      return { updated: false, error: galleryError.message };
    }

    if (!galleryData) {
      return { updated: false, error: "Gallery tidak ditemukan untuk update cover_photo." };
    }

    const currentCover = typeof galleryData.cover_photo === "string" ? galleryData.cover_photo.trim() : "";
    if (currentCover) {
      return { updated: false };
    }

    const { error: updateError } = await supabase
      .from("galleries")
      .update({
        cover_photo: photoUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", galleryId);

    if (updateError) {
      console.error("[galleryService] Gagal update cover_photo gallery:", updateError.message);
      return { updated: false, error: updateError.message };
    }

    return { updated: true };
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat update cover_photo gallery:", err);
    return { updated: false, error: "Terjadi kesalahan saat memperbarui cover gallery." };
  }
}

export async function uploadGalleryPhoto(payload: {
  galleryId: string;
  file: File;
}) {
  if (!payload?.galleryId) {
    return { success: false, error: "Gallery ID tidak valid." };
  }

  if (!payload?.file) {
    return { success: false, error: "File foto belum dipilih." };
  }

  const isAdmin = await ensureAdminAccess();
  if (!isAdmin) {
    return {
      success: false,
      error: "Akses ditolak. Hanya admin_transaksi dan super_admin yang dapat mengelola foto gallery.",
    };
  }

  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  const allowedExtensions = ["jpg", "jpeg", "png", "webp"];
  const fileExtension = (payload.file.name.split(".").pop() || "").toLowerCase();

  if (!allowedTypes.includes(payload.file.type) && !allowedExtensions.includes(fileExtension)) {
    return { success: false, error: "Format file tidak valid. Gunakan JPG, JPEG, PNG, atau WEBP." };
  }

  if (payload.file.size > 10 * 1024 * 1024) {
    return { success: false, error: "Ukuran file terlalu besar. Maksimal 10 MB per foto." };
  }

  const { data: galleryData, error: galleryError } = await supabase
    .from("galleries")
    .select("id, cover_photo")
    .eq("id", payload.galleryId)
    .maybeSingle();

  if (galleryError || !galleryData) {
    return { success: false, error: "Gallery tidak ditemukan." };
  }

  const uniqueSuffix = typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const sanitizedName = payload.file.name.replace(/[^a-zA-Z0-9.\-_]/g, "-").toLowerCase();
  const storagePath = `gallery/${payload.galleryId}/${uniqueSuffix}-${sanitizedName}`;

  try {
    const { error: uploadError } = await supabase.storage
      .from("gallery-photos")
      .upload(storagePath, payload.file, {
        cacheControl: "3600",
        upsert: false,
        contentType: payload.file.type || "image/jpeg",
      });

    if (uploadError) {
      console.error("[galleryService] Gagal upload foto ke storage:", uploadError.message);
      return { success: false, error: `Upload gagal: ${uploadError.message}` };
    }

    const { data: publicUrlData } = supabase.storage
      .from("gallery-photos")
      .getPublicUrl(storagePath);

    const publicUrl = publicUrlData?.publicUrl;

    if (!publicUrl) {
      await supabase.storage.from("gallery-photos").remove([storagePath]);
      return { success: false, error: "Gagal menghasilkan URL publik foto." };
    }

    const { data, error: insertError } = await supabase
      .from("gallery_photos")
      .insert({
        gallery_id: payload.galleryId,
        name: payload.file.name,
        url: publicUrl,
        is_favorite: false,
      })
      .select()
      .single();

    if (insertError || !data) {
      console.error("[galleryService] Gagal insert metadata gallery_photos:", insertError?.message);
      await supabase.storage.from("gallery-photos").remove([storagePath]);
      return {
        success: false,
        error: insertError?.message || "Upload foto berhasil, tetapi gagal menyimpan data gallery.",
      };
    }

    const coverResult = await ensureGalleryCoverPhoto(payload.galleryId, publicUrl);
    if (coverResult.error) {
      console.error("[galleryService] Foto berhasil disimpan, tetapi cover_photo tidak berhasil diperbarui:", coverResult.error);
    }

    return {
      success: true,
      data: data as GalleryPhotoRow,
      coverUpdated: coverResult.updated,
      coverUpdateError: coverResult.error ?? null,
    };
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat upload foto gallery:", err);
    return { success: false, error: "Terjadi kesalahan saat upload foto." };
  }
}

export async function deleteGalleryPhoto(photoId: string, photoUrl?: string) {
  if (!photoId) {
    return { success: false, error: "Foto tidak valid." };
  }

  const isAdmin = await ensureAdminAccess();
  if (!isAdmin) {
    return {
      success: false,
      error: "Akses ditolak. Hanya admin_transaksi dan super_admin yang dapat menghapus foto gallery.",
    };
  }

  let storagePath: string | null = null;

  if (photoUrl) {
    storagePath = extractStoragePathFromPublicUrl(photoUrl);
  }

  if (photoUrl && !storagePath) {
    return { success: false, error: "URL foto tidak valid untuk penghapusan Storage." };
  }

  try {
    if (storagePath) {
      const { error: storageError } = await supabase.storage
        .from("gallery-photos")
        .remove([storagePath]);

      if (storageError) {
        console.error("[galleryService] Gagal hapus file foto dari Storage:", storageError.message);
        return { success: false, error: `Gagal menghapus file dari Storage: ${storageError.message}` };
      }
    }

    const { error: deleteError } = await supabase
      .from("gallery_photos")
      .delete()
      .eq("id", photoId);

    if (deleteError) {
      console.error("[galleryService] Gagal hapus row gallery_photos:", deleteError.message);
      return { success: false, error: deleteError.message };
    }

    return { success: true };
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat hapus foto gallery:", err);
    return { success: false, error: "Terjadi kesalahan saat menghapus foto." };
  }
}

export async function getGalleryByBookingId(bookingId: string): Promise<GalleryRow | null> {
  if (!bookingId) return null;

  try {
    const { data, error } = await supabase
      .from("galleries")
      .select("*")
      .eq("booking_id", bookingId)
      .maybeSingle();

    if (error) {
      console.error("[galleryService] Gagal mengambil gallery by booking_id:", error.message);
      return null;
    }

    return data as GalleryRow | null;
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat mengambil gallery by booking_id:", err);
    return null;
  }
}

export async function createAdminGallery(payload: {
  booking_id: string;
  name: string;
  category: string;
  photographer?: string | null;
  status?: "proses" | "siap_diunduh" | "selesai";
}) {
  if (!payload?.booking_id) return { success: false, error: "Booking ID tidak valid." };

  const isAdmin = await ensureAdminAccess();
  if (!isAdmin) {
    return { success: false, error: "Akses ditolak. Hanya admin_transaksi dan super_admin yang dapat membuat gallery." };
  }

  const existing = await getGalleryByBookingId(payload.booking_id);
  if (existing) {
    return { success: false, error: "Booking ini sudah memiliki gallery." };
  }

  try {
    const { data, error } = await supabase
      .from("galleries")
      .insert({
        booking_id: payload.booking_id,
        name: payload.name,
        category: payload.category,
        photographer: payload.photographer || null,
        status: payload.status || "proses",
        cover_photo: null,
      })
      .select()
      .single();

    if (error) {
      console.error("[galleryService] Gagal membuat gallery admin:", error.message);
      return { success: false, error: error.message };
    }

    return { success: true, data: data as GalleryRow };
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat membuat gallery admin:", err);
    return { success: false, error: "Terjadi kesalahan saat membuat gallery." };
  }
}

export async function updateAdminGallery(
  galleryId: string,
  payload: {
    name?: string;
    category?: string;
    photographer?: string | null;
    status?: "proses" | "siap_diunduh" | "selesai";
  }
) {
  if (!galleryId) return { success: false, error: "Gallery ID tidak valid." };

  const isAdmin = await ensureAdminAccess();
  if (!isAdmin) {
    return { success: false, error: "Akses ditolak. Hanya admin_transaksi dan super_admin yang dapat mengedit gallery." };
  }

  try {
    const { data, error } = await supabase
      .from("galleries")
      .update({
        name: payload.name,
        category: payload.category,
        photographer: payload.photographer,
        status: payload.status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", galleryId)
      .select()
      .single();

    if (error) {
      console.error("[galleryService] Gagal update gallery admin:", error.message);
      return { success: false, error: error.message };
    }

    return { success: true, data: data as GalleryRow };
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat update gallery admin:", err);
    return { success: false, error: "Terjadi kesalahan saat memperbarui gallery." };
  }
}

export async function deleteAdminGallery(galleryId: string) {
  if (!galleryId) return { success: false, error: "Gallery ID tidak valid." };

  const isAdmin = await ensureAdminAccess();
  if (!isAdmin) {
    return { success: false, error: "Akses ditolak. Hanya admin_transaksi dan super_admin yang dapat menghapus gallery." };
  }

  try {
    const { error } = await supabase
      .from("galleries")
      .delete()
      .eq("id", galleryId);

    if (error) {
      console.error("[galleryService] Gagal hapus gallery admin:", error.message);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat hapus gallery admin:", err);
    return { success: false, error: "Terjadi kesalahan saat menghapus gallery." };
  }
}

export async function getAdminGalleries(): Promise<AdminGalleryListItem[]> {
  const isAdmin = await ensureAdminAccess();
  if (!isAdmin) {
    return [];
  }

  try {
    const { data: galleryData, error: galleryError } = await supabase
      .from("galleries")
      .select("*")
      .order("created_at", { ascending: false });

    if (galleryError || !galleryData || galleryData.length === 0) {
      if (galleryError) {
        console.error("[galleryService] Gagal mengambil data gallery admin:", galleryError.message);
      }
      return [];
    }

    const bookingIds = [...new Set(galleryData.map((gallery) => gallery.booking_id).filter(Boolean))];

    const { data: bookingData, error: bookingError } = await supabase
      .from("bookings")
      .select("id, booking_code, booking_date, user_id, customer_name, email, phone, notes, packages(title)")
      .in("id", bookingIds);

    if (bookingError) {
      console.error("[galleryService] Gagal mengambil data booking untuk gallery admin:", bookingError.message);
    }

    const bookingMap = new Map<string, NonNullable<typeof bookingData>[number]>();
    (bookingData || []).forEach((booking) => bookingMap.set(booking.id, booking));

    const userIds = [...new Set((bookingData || []).map((booking) => booking.user_id).filter(Boolean))];
    const profileMap = new Map<string, {
      id: string;
      full_name: string | null;
      phone: string | null;
      email: string | null;
    }>();

    if (userIds.length > 0) {
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, phone, email")
        .in("id", userIds);

      if (profileError) {
        console.error("[galleryService] Gagal mengambil data profile untuk gallery admin:", profileError.message);
      }

      (profileData || []).forEach((profile) => profileMap.set(profile.id, profile));
    }

    const galleryIds = galleryData.map((gallery) => gallery.id);
    const { data: photoData, error: photoError } = await supabase
      .from("gallery_photos")
      .select("gallery_id")
      .in("gallery_id", galleryIds);

    if (photoError) {
      console.error("[galleryService] Gagal menghitung foto gallery admin:", photoError.message);
    }

    const photoCountMap: Record<string, number> = {};
    (photoData || []).forEach((photo) => {
      photoCountMap[photo.gallery_id] = (photoCountMap[photo.gallery_id] || 0) + 1;
    });

    return galleryData.map((gallery) => {
      const booking = bookingMap.get(gallery.booking_id);
      const profile = booking?.user_id ? profileMap.get(booking.user_id) : null;
      const packageRelation = Array.isArray(booking?.packages)
        ? booking.packages[0]
        : booking?.packages;

      return {
        id: gallery.id,
        bookingId: gallery.booking_id,
        name: gallery.name,
        category: gallery.category,
        coverPhoto: gallery.cover_photo,
        status: normalizeGalleryStatus(gallery.status),
        photographer: gallery.photographer,
        customerName: profile?.full_name || booking?.customer_name || "Customer belum diisi",
        bookingCode: booking?.booking_code || "-",
        packageName: packageRelation?.title || "Paket Kustom",
        bookingDate: booking?.booking_date || null,
        photoCount: photoCountMap[gallery.id] || 0,
        createdAt: gallery.created_at,
        updatedAt: gallery.updated_at,
      };
    });
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat mengambil gallery admin:", err);
    return [];
  }
}

export async function getAdminGalleryById(galleryId: string): Promise<AdminGalleryDetail | null> {
  if (!galleryId) return null;

  const isAdmin = await ensureAdminAccess();
  if (!isAdmin) {
    return null;
  }

  try {
    const { data: galleryData, error } = await supabase
      .from("galleries")
      .select("*")
      .eq("id", galleryId)
      .maybeSingle();

    if (error) {
      console.error("[galleryService] Gagal mengambil gallery admin detail:", error.message);
      return null;
    }

    if (!galleryData) return null;

    const bookingResult = await supabase
      .from("bookings")
      .select("id, booking_code, booking_date, user_id, customer_name, email, phone, notes, packages(title)")
      .eq("id", galleryData.booking_id)
      .maybeSingle();

    const booking = bookingResult.data;
    const profileResult = booking?.user_id
      ? await supabase.from("profiles").select("id, full_name, phone, email").eq("id", booking.user_id).maybeSingle()
      : { data: null };

    const profile = profileResult.data;
    const packageRelation = Array.isArray(booking?.packages)
      ? booking.packages[0]
      : booking?.packages;
    const photoCountResult = await supabase
      .from("gallery_photos")
      .select("id", { count: "exact", head: true })
      .eq("gallery_id", galleryId);

    return {
      id: galleryData.id,
      bookingId: galleryData.booking_id,
      name: galleryData.name,
      category: galleryData.category,
      coverPhoto: galleryData.cover_photo,
      status: normalizeGalleryStatus(galleryData.status),
      photographer: galleryData.photographer,
      customerName: profile?.full_name || booking?.customer_name || "Customer belum diisi",
      bookingCode: booking?.booking_code || "-",
      packageName: packageRelation?.title || "Paket Kustom",
      bookingDate: booking?.booking_date || null,
      photoCount: photoCountResult.count || 0,
      createdAt: galleryData.created_at,
      updatedAt: galleryData.updated_at,
      customerEmail: profile?.email || booking?.email || null,
      customerPhone: profile?.phone || booking?.phone || null,
      notes: booking?.notes || null,
    };
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat mengambil detail gallery admin:", err);
    return null;
  }
}

export async function getAdminGalleryPhotos(galleryId: string): Promise<GalleryPhoto[]> {
  if (!galleryId) return [];

  const isAdmin = await ensureAdminAccess();
  if (!isAdmin) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from("gallery_photos")
      .select("id, gallery_id, name, url, is_favorite, created_at")
      .eq("gallery_id", galleryId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("[galleryService] Gagal mengambil foto gallery admin:", error.message);
      return [];
    }

    return (data || []).map((row) => mapPhotoRowToPhoto(row as GalleryPhotoRow));
  } catch (err) {
    console.error("[galleryService] Error tidak terduga saat mengambil foto gallery admin:", err);
    return [];
  }
}
