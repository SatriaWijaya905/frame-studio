/**
 * articleService.ts
 *
 * Service layer untuk manajemen artikel Frame Studio.
 *
 * Alur keamanan:
 *   - Pengunjung publik (anon)       → hanya artikel dengan status = 'published'
 *   - Admin (admin_transaksi/super_admin) → semua artikel termasuk draft
 *   - Hanya admin yang bisa insert, update, delete
 *   - Gambar disimpan di Supabase Storage bucket "artikel-images"
 *   - File base64 TIDAK disimpan ke database
 */

import { supabase } from "@/lib/supabase";

// ─── 1. TIPE DATABASE (snake_case) ────────────────────────────────────────────

export interface ArticleRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image_url: string | null;
  tags: string[];
  status: "draft" | "published";
  is_featured: boolean;
  read_time: string;
  author_id: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

// ─── 2. TIPE FRONTEND (camelCase) ─────────────────────────────────────────────

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  imageUrl: string | null;
  tags: string[];
  status: "draft" | "published";
  isFeatured: boolean;
  readTime: string;
  authorId: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleFormData {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  imageFile?: File | null;
  imageUrl?: string | null;
  tags: string[];
  status: "draft" | "published";
  isFeatured: boolean;
  readTime: string;
}

// ─── 3. KATEGORI & KONSTANTA ──────────────────────────────────────────────────

export const ARTICLE_SERVICE_CATEGORIES = [
  "Wisuda",
  "Prewedding",
  "Wedding",
  "Keluarga",
  "Personal Branding",
  "Produk & UMKM",
  "Pas Foto",
  "Korporat",
  "Event",
] as const;

export const ARTICLE_CATEGORIES = [
  "Semua",
  ...ARTICLE_SERVICE_CATEGORIES,
] as const;

export type ArticleServiceCategory = (typeof ARTICLE_SERVICE_CATEGORIES)[number];
export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

export const ARTICLE_BUCKET = "artikel-images";

export const ARTICLE_STATUS_LABELS: Record<"draft" | "published", string> = {
  draft: "Draft",
  published: "Published",
};

// ─── 4. HELPER FUNCTIONS ──────────────────────────────────────────────────────

function mapRowToArticle(row: ArticleRow): Article {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    category: row.category,
    imageUrl: row.image_url,
    tags: row.tags ?? [],
    status: row.status,
    isFeatured: row.is_featured,
    readTime: row.read_time,
    authorId: row.author_id,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function extractStoragePath(url: string): string | null {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${ARTICLE_BUCKET}/`;
  const index = url.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(url.slice(index + marker.length));
}

async function ensureAdminAccess(): Promise<boolean> {
  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return false;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile) return false;
    return (
      profile.role === "admin_transaksi" || profile.role === "super_admin"
    );
  } catch (err) {
    console.error("[articleService] Gagal validasi akses admin:", err);
    return false;
  }
}

// ─── 5. UPLOAD GAMBAR ─────────────────────────────────────────────────────────

export async function uploadArticleImage(
  file: File
): Promise<{ success: boolean; url?: string; error?: string }> {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.type)) {
    return {
      success: false,
      error: "Format file tidak valid. Gunakan JPG, JPEG, PNG, atau WEBP.",
    };
  }

  if (file.size > 5 * 1024 * 1024) {
    return {
      success: false,
      error: "Ukuran file terlalu besar. Maksimal 5 MB.",
    };
  }

  const uniqueId =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const sanitized = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "-").toLowerCase();
  const path = `articles/${uniqueId}-${sanitized}`;

  const { error: uploadError } = await supabase.storage
    .from(ARTICLE_BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    console.error("[articleService] Upload gambar gagal:", uploadError.message);
    return { success: false, error: `Upload gagal: ${uploadError.message}` };
  }

  const { data: urlData } = supabase.storage
    .from(ARTICLE_BUCKET)
    .getPublicUrl(path);

  if (!urlData?.publicUrl) {
    await supabase.storage.from(ARTICLE_BUCKET).remove([path]);
    return { success: false, error: "Gagal menghasilkan URL publik gambar." };
  }

  return { success: true, url: urlData.publicUrl };
}

async function deleteArticleImage(imageUrl: string): Promise<void> {
  const path = extractStoragePath(imageUrl);
  if (!path) return;
  const { error } = await supabase.storage
    .from(ARTICLE_BUCKET)
    .remove([path]);
  if (error) {
    console.warn("[articleService] Gagal hapus gambar dari storage:", error.message);
  }
}

// ─── 6. BACA ARTIKEL (PUBLIC) ─────────────────────────────────────────────────

/**
 * Ambil semua artikel published — dipakai halaman publik /artikel.
 * Hanya mengembalikan status = 'published', diurutkan dari terbaru.
 */
export async function getPublishedArticles(): Promise<Article[]> {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false });

    if (error) {
      console.error("[articleService] Gagal ambil artikel published:", error.message);
      return [];
    }

    return (data as ArticleRow[]).map(mapRowToArticle);
  } catch (err) {
    console.error("[articleService] Error ambil artikel published:", err);
    return [];
  }
}

/**
 * Ambil satu artikel published berdasarkan slug — halaman detail publik.
 */
export async function getPublishedArticleBySlug(
  slug: string
): Promise<Article | null> {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error) {
      console.error("[articleService] Gagal ambil artikel by slug:", error.message);
      return null;
    }

    return data ? mapRowToArticle(data as ArticleRow) : null;
  } catch (err) {
    console.error("[articleService] Error ambil artikel by slug:", err);
    return null;
  }
}

/**
 * Ambil artikel featured published (is_featured = true) — sidebar Populer.
 * Fallback ke artikel terbaru jika tidak ada yang di-featured.
 */
export async function getFeaturedArticles(limit = 3): Promise<Article[]> {
  try {
    // Coba featured dulu
    const { data: featured, error: featuredError } = await supabase
      .from("articles")
      .select("*")
      .eq("status", "published")
      .eq("is_featured", true)
      .order("published_at", { ascending: false })
      .limit(limit);

    if (!featuredError && featured && featured.length > 0) {
      return (featured as ArticleRow[]).map(mapRowToArticle);
    }

    // Fallback: artikel terbaru
    const { data: latest, error: latestError } = await supabase
      .from("articles")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(limit);

    if (latestError) {
      console.error("[articleService] Gagal ambil artikel featured:", latestError.message);
      return [];
    }

    return (latest as ArticleRow[]).map(mapRowToArticle);
  } catch (err) {
    console.error("[articleService] Error ambil artikel featured:", err);
    return [];
  }
}

// ─── 7. BACA ARTIKEL (ADMIN) ──────────────────────────────────────────────────

/**
 * Ambil SEMUA artikel (draft + published) — hanya untuk admin.
 * RLS di Supabase sudah dibatasi, jadi hanya admin yang mendapat data lengkap.
 */
export async function getAdminArticles(): Promise<Article[]> {
  try {
    const isAdmin = await ensureAdminAccess();
    if (!isAdmin) {
      console.warn("[articleService] Akses admin ditolak saat ambil semua artikel.");
      return [];
    }

    // Gunakan service-side query yang bypass RLS untuk admin
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[articleService] Gagal ambil artikel admin:", error.message);
      return [];
    }

    return (data as ArticleRow[]).map(mapRowToArticle);
  } catch (err) {
    console.error("[articleService] Error ambil artikel admin:", err);
    return [];
  }
}

/**
 * Cek apakah slug sudah dipakai — untuk validasi duplicate.
 * excludeId memungkinkan edit artikel tanpa konflik dengan slugnya sendiri.
 */
export async function isSlugTaken(
  slug: string,
  excludeId?: string
): Promise<boolean> {
  try {
    let query = supabase
      .from("articles")
      .select("id")
      .eq("slug", slug);

    if (excludeId) {
      query = query.neq("id", excludeId);
    }

    const { data, error } = await query.maybeSingle();
    if (error) return false;
    return !!data;
  } catch {
    return false;
  }
}

// ─── 8. BUAT ARTIKEL ──────────────────────────────────────────────────────────

export async function createArticle(
  form: ArticleFormData
): Promise<{ success: boolean; article?: Article; error?: string }> {
  const isAdmin = await ensureAdminAccess();
  if (!isAdmin) {
    return { success: false, error: "Akses ditolak. Hanya admin yang dapat membuat artikel." };
  }

  // Upload gambar jika ada
  let imageUrl: string | null = form.imageUrl ?? null;
  if (form.imageFile) {
    const uploadResult = await uploadArticleImage(form.imageFile);
    if (!uploadResult.success) {
      return { success: false, error: uploadResult.error };
    }
    imageUrl = uploadResult.url ?? null;
  }

  // Cek slug duplikat
  const slugTaken = await isSlugTaken(form.slug);
  if (slugTaken) {
    return { success: false, error: "Slug sudah digunakan artikel lain. Gunakan slug yang berbeda." };
  }

  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("articles")
    .insert({
      slug: form.slug,
      title: form.title,
      excerpt: form.excerpt,
      content: form.content,
      category: form.category,
      image_url: imageUrl,
      tags: form.tags,
      status: form.status,
      is_featured: form.isFeatured,
      read_time: form.readTime,
      published_at: form.status === "published" ? now : null,
    })
    .select()
    .single();

  if (error) {
    console.error("[articleService] Gagal membuat artikel:", error.message);
    if (imageUrl && form.imageFile) {
      await deleteArticleImage(imageUrl);
    }
    return { success: false, error: error.message };
  }

  return { success: true, article: mapRowToArticle(data as ArticleRow) };
}

// ─── 9. PERBARUI ARTIKEL ──────────────────────────────────────────────────────

export async function updateArticle(
  id: string,
  form: ArticleFormData
): Promise<{ success: boolean; article?: Article; error?: string }> {
  const isAdmin = await ensureAdminAccess();
  if (!isAdmin) {
    return { success: false, error: "Akses ditolak." };
  }

  // Ambil data lama untuk keperluan hapus gambar lama
  const { data: existing, error: fetchError } = await supabase
    .from("articles")
    .select("image_url, slug, status, published_at")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !existing) {
    return { success: false, error: "Artikel tidak ditemukan." };
  }

  // Cek slug duplikat (kecuali untuk artikel ini sendiri)
  const slugTaken = await isSlugTaken(form.slug, id);
  if (slugTaken) {
    return { success: false, error: "Slug sudah digunakan artikel lain." };
  }

  // Upload gambar baru jika ada
  let imageUrl: string | null = form.imageUrl ?? existing.image_url ?? null;
  if (form.imageFile) {
    const uploadResult = await uploadArticleImage(form.imageFile);
    if (!uploadResult.success) {
      return { success: false, error: uploadResult.error };
    }
    imageUrl = uploadResult.url ?? null;

    // Hapus gambar lama dari storage
    if (existing.image_url && existing.image_url !== imageUrl) {
      await deleteArticleImage(existing.image_url);
    }
  }

  // published_at: set saat pertama kali di-publish
  const wasPublished = existing.status === "published";
  const isNowPublished = form.status === "published";
  const publishedAt =
    isNowPublished && !wasPublished
      ? new Date().toISOString()
      : (existing.published_at ?? null);

  const { data, error } = await supabase
    .from("articles")
    .update({
      slug: form.slug,
      title: form.title,
      excerpt: form.excerpt,
      content: form.content,
      category: form.category,
      image_url: imageUrl,
      tags: form.tags,
      status: form.status,
      is_featured: form.isFeatured,
      read_time: form.readTime,
      published_at: publishedAt,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("[articleService] Gagal memperbarui artikel:", error.message);
    return { success: false, error: error.message };
  }

  return { success: true, article: mapRowToArticle(data as ArticleRow) };
}

// ─── 10. HAPUS ARTIKEL ────────────────────────────────────────────────────────

export async function deleteArticle(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const isAdmin = await ensureAdminAccess();
  if (!isAdmin) {
    return { success: false, error: "Akses ditolak." };
  }

  // Ambil image_url untuk dihapus dari storage
  const { data: existing } = await supabase
    .from("articles")
    .select("image_url")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("articles")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("[articleService] Gagal menghapus artikel:", error.message);
    return { success: false, error: error.message };
  }

  // Hapus gambar dari storage setelah row berhasil dihapus
  if (existing?.image_url) {
    await deleteArticleImage(existing.image_url);
  }

  return { success: true };
}

// ─── 11. KATEGORI DENGAN COUNT ───────────────────────────────────────────────

/**
 * Hitung jumlah artikel published per kategori — untuk sidebar publik.
 */
export async function getPublishedCategoryCounts(): Promise<
  Record<string, number>
> {
  try {
    const { data, error } = await supabase
      .from("articles")
      .select("category")
      .eq("status", "published");

    if (error || !data) return {};

    return (data as { category: string }[]).reduce<Record<string, number>>(
      (acc, row) => {
        acc[row.category] = (acc[row.category] ?? 0) + 1;
        return acc;
      },
      {}
    );
  } catch {
    return {};
  }
}

// ─── 12. EXPORT HELPER PEMETAAN KARTU ─────────────────────────────────────────
export {
  articleToCardData,
  FALLBACK_ARTICLE_IMAGE,
  type ArticleCardData,
} from "@/utils/article";

