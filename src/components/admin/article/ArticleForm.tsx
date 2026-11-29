"use client";

import React, { useState, useRef } from "react";
import { X, Upload, Image as ImageIcon, Loader2, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  ARTICLE_CATEGORIES,
  ARTICLE_SERVICE_CATEGORIES,
  generateSlug,
  type ArticleFormData,
  type Article,
} from "@/services/articleService";

const AVAILABLE_TAGS = [
  "Photography", "Tips", "Tutorial", "Inspiration", "Gear",
  "Studio", "Lighting", "Posing", "Editing", "Wedding",
  "Wisuda", "Portrait", "Product",
];

function estimateReadTime(content: string): string {
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `${minutes} Menit Baca`;
}

interface ArticleFormProps {
  initialData?: Article;
  onSubmit: (data: ArticleFormData) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

export default function ArticleForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading,
}: ArticleFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [excerpt, setExcerpt] = useState(initialData?.excerpt ?? "");
  const [content, setContent] = useState(initialData?.content ?? "");
  const [category, setCategory] = useState(initialData?.category ?? "Wisuda");
  const [tags, setTags] = useState<string[]>(initialData?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [status, setStatus] = useState<"draft" | "published">(
    initialData?.status ?? "draft"
  );
  const [isFeatured, setIsFeatured] = useState(
    initialData?.isFeatured ?? false
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialData?.imageUrl ?? null
  );
  const [imageError, setImageError] = useState<string | null>(null);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(!!initialData);

  const categoryOptions = React.useMemo(() => {
    const current = initialData?.category || category;
    if (current && !ARTICLE_SERVICE_CATEGORIES.includes(current as any)) {
      return [current, ...ARTICLE_SERVICE_CATEGORIES];
    }
    return ARTICLE_SERVICE_CATEGORIES;
  }, [initialData?.category, category]);

  // Auto-generate slug dari judul (jika belum diedit manual)
  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slugManuallyEdited) {
      setSlug(generateSlug(value));
    }
  };

  const handleSlugChange = (value: string) => {
    setSlug(generateSlug(value));
    setSlugManuallyEdited(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setImageError(null);
    if (!file) return;

    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setImageError("Format tidak valid. Gunakan JPG, JPEG, PNG, atau WEBP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError("Ukuran file terlalu besar. Maksimal 5 MB.");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAddTag = (tag: string) => {
    const t = tag.trim();
    if (t && !tags.includes(t) && tags.length < 10) {
      setTags((prev) => [...prev, t]);
    }
    setTagInput("");
  };

  const handleRemoveTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddTag(tagInput);
    }
  };

  const handleContentChange = (value: string) => {
    setContent(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const readTime = content.trim()
      ? estimateReadTime(content)
      : initialData?.readTime ?? "5 Menit Baca";

    await onSubmit({
      title: title.trim(),
      slug: slug.trim(),
      excerpt: excerpt.trim(),
      content: content.trim(),
      category,
      imageFile,
      imageUrl: imageFile ? null : imagePreview,
      tags,
      status,
      isFeatured,
      readTime,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Grid 2 col: kiri=judul/slug/excerpt/konten, kanan=sidebar opsi */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">

        {/* ── KOLOM KIRI ── */}
        <div className="space-y-5">

          {/* Judul */}
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">
              Judul Artikel <span className="text-red-500">*</span>
            </label>
            <Input
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Masukkan judul artikel..."
              required
              className="h-10 rounded-xl border-[#E5E7EB] text-sm focus-visible:ring-[#D4AF37] bg-white"
            />
          </div>

          {/* Slug */}
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">
              Slug URL <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#9CA3AF] shrink-0">/artikel/</span>
              <Input
                value={slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                placeholder="slug-artikel"
                required
                className="h-10 rounded-xl border-[#E5E7EB] text-sm font-mono focus-visible:ring-[#D4AF37] bg-white"
              />
            </div>
            <p className="mt-1 text-[11px] text-[#9CA3AF]">
              Dibuat otomatis dari judul, dapat diedit. Hanya huruf kecil, angka, dan tanda hubung.
            </p>
          </div>

          {/* Ringkasan */}
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">
              Ringkasan Artikel <span className="text-red-500">*</span>
            </label>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Deskripsi singkat artikel yang tampil di kartu dan preview..."
              required
              rows={3}
              className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/30 resize-none transition"
            />
          </div>

          {/* Konten */}
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">
              Isi Artikel
            </label>
            <textarea
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Tulis isi artikel di sini. Gunakan paragraf yang jelas dan terstruktur..."
              rows={16}
              className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/30 resize-y transition font-sans leading-relaxed"
            />
            {content && (
              <p className="mt-1 text-[11px] text-[#9CA3AF]">
                Estimasi baca: {estimateReadTime(content)}
              </p>
            )}
          </div>
        </div>

        {/* ── KOLOM KANAN (Sidebar Opsi) ── */}
        <div className="space-y-5">

          {/* Status */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
            <p className="text-xs font-bold text-[#374151] mb-3 uppercase tracking-wider">Status Publikasi</p>
            <div className="flex gap-2">
              {(["draft", "published"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all ${
                    status === s
                      ? s === "published"
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                      : "border border-[#E5E7EB] text-[#9CA3AF] hover:border-[#111827]/30 hover:text-[#111827]"
                  }`}
                >
                  {s === "published" ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  {s === "published" ? "Published" : "Draft"}
                </button>
              ))}
            </div>

            {/* Artikel Unggulan */}
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#374151]">Artikel Unggulan</p>
                <p className="text-[11px] text-[#9CA3AF]">Tampil di bagian populer</p>
              </div>
              <button
                type="button"
                onClick={() => setIsFeatured((prev) => !prev)}
                className={`relative inline-flex h-5 w-9 cursor-pointer rounded-full transition-colors duration-200 ${
                  isFeatured ? "bg-[#D4AF37]" : "bg-[#E5E7EB]"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 translate-y-0.5 rounded-full bg-white shadow transition-transform duration-200 ${
                    isFeatured ? "translate-x-4.5" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Gambar */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
            <p className="text-xs font-bold text-[#374151] mb-3 uppercase tracking-wider">Gambar Utama</p>

            {imagePreview ? (
              <div className="relative rounded-xl overflow-hidden aspect-[16/9] bg-[#F9FAFB]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/50 text-white hover:bg-black/70 flex items-center justify-center transition"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full aspect-[16/9] rounded-xl border-2 border-dashed border-[#E5E7EB] hover:border-[#D4AF37] bg-[#F9FAFB] hover:bg-[#FFF9E6] flex flex-col items-center justify-center gap-2 transition group"
              >
                <div className="h-10 w-10 rounded-full bg-white shadow-sm flex items-center justify-center group-hover:bg-[#D4AF37]/10 transition">
                  <Upload className="h-5 w-5 text-[#9CA3AF] group-hover:text-[#D4AF37]" />
                </div>
                <span className="text-xs text-[#9CA3AF] group-hover:text-[#6B7280]">
                  Klik untuk unggah gambar
                </span>
                <span className="text-[10px] text-[#D1D5DB]">JPG, PNG, WEBP · Maks 5 MB</span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              className="hidden"
              onChange={handleImageChange}
            />
            {imageError && (
              <p className="mt-2 text-[11px] text-red-500">{imageError}</p>
            )}
            {imagePreview && !imageFile && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-2 w-full flex items-center justify-center gap-1 rounded-lg border border-[#E5E7EB] py-1.5 text-xs text-[#6B7280] hover:border-[#D4AF37] hover:text-[#D4AF37] transition"
              >
                <ImageIcon className="h-3 w-3" />
                Ganti Gambar
              </button>
            )}
          </div>

          {/* Kategori */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
            <label className="block text-xs font-bold text-[#374151] mb-3 uppercase tracking-wider">
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-9 rounded-xl border border-[#E5E7EB] bg-white px-3 text-sm text-[#111827] outline-none focus:border-[#D4AF37]"
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Tags */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
            <p className="text-xs font-bold text-[#374151] mb-3 uppercase tracking-wider">Tag Artikel</p>

            {/* Tags cepat */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {AVAILABLE_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    tags.includes(tag)
                      ? handleRemoveTag(tag)
                      : handleAddTag(tag)
                  }
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all ${
                    tags.includes(tag)
                      ? "bg-[#111827] text-white"
                      : "border border-[#E5E7EB] text-[#6B7280] hover:border-[#111827]/40 hover:text-[#111827]"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Input tag custom */}
            <Input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagInputKeyDown}
              onBlur={() => tagInput && handleAddTag(tagInput)}
              placeholder="Tambah tag custom, tekan Enter..."
              className="h-8 rounded-xl border-[#E5E7EB] text-xs focus-visible:ring-[#D4AF37] bg-white"
            />

            {/* Tags yang dipilih */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111827] text-[11px] text-white"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-[#D4AF37] transition"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── FOOTER TOMBOL ── */}
      <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] pt-5">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="px-5 py-2 rounded-xl border border-[#E5E7EB] text-sm font-semibold text-[#6B7280] hover:border-[#111827]/40 hover:text-[#111827] transition disabled:opacity-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isLoading || !title.trim() || !slug.trim() || !excerpt.trim()}
          className="inline-flex items-center gap-2 px-6 py-2 rounded-xl bg-[#111827] text-sm font-semibold text-white hover:bg-[#111827]/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          {initialData
            ? isLoading ? "Menyimpan..." : "Simpan Perubahan"
            : isLoading ? "Mempublikasikan..." : status === "published" ? "Publikasikan Artikel" : "Simpan sebagai Draft"}
        </button>
      </div>
    </form>
  );
}
