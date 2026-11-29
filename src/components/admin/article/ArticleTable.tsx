"use client";

import React from "react";
import Image from "next/image";
import { Calendar, Eye, EyeOff, Edit2, Trash2, Star } from "lucide-react";
import type { Article } from "@/services/articleService";

interface ArticleTableProps {
  articles: Article[];
  onEdit: (article: Article) => void;
  onDelete: (article: Article) => void;
}

const statusStyles = {
  published: "bg-green-50 text-green-700 border border-green-200",
  draft: "bg-amber-50 text-amber-700 border border-amber-200",
};

function formatDate(isoDate: string | null): string {
  if (!isoDate) return "—";
  return new Date(isoDate).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ArticleTable({
  articles,
  onEdit,
  onDelete,
}: ArticleTableProps) {
  if (articles.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-white py-20 text-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-[#FAFAFA] flex items-center justify-center">
            <Eye className="h-6 w-6 text-[#D4AF37]/50" />
          </div>
          <p className="text-sm font-semibold text-[#111827]">Belum ada artikel</p>
          <p className="text-xs text-[#9CA3AF]">Klik tombol &ldquo;Tulis Artikel&rdquo; untuk membuat artikel pertama.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white shadow-sm overflow-hidden">
      {/* Table Header */}
      <div className="hidden md:grid md:grid-cols-[56px_1fr_120px_120px_110px_100px_80px] gap-4 px-4 py-3 border-b border-[#F3F4F6] bg-[#FAFAFA]">
        <div />
        <p className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Judul</p>
        <p className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Kategori</p>
        <p className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Tanggal</p>
        <p className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Status</p>
        <p className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Unggulan</p>
        <p className="text-[11px] font-bold text-[#9CA3AF] uppercase tracking-wider">Aksi</p>
      </div>

      {/* Rows */}
      <ul className="divide-y divide-[#F3F4F6]">
        {articles.map((article) => (
          <li key={article.id} className="group">
            {/* Mobile layout */}
            <div className="flex items-start gap-3 p-4 md:hidden">
              <div className="relative h-14 w-14 rounded-xl overflow-hidden shrink-0 bg-[#F3F4F6]">
                {article.imageUrl ? (
                  <Image src={article.imageUrl} alt={article.title} fill className="object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Eye className="h-5 w-5 text-[#D4AF37]/30" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#111827] line-clamp-2 leading-tight mb-1">
                  {article.title}
                </p>
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-[11px] text-[#9CA3AF] bg-[#F3F4F6] px-2 py-0.5 rounded-full">
                    {article.category}
                  </span>
                  <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${statusStyles[article.status]}`}>
                    {article.status === "published" ? <Eye className="h-2.5 w-2.5" /> : <EyeOff className="h-2.5 w-2.5" />}
                    {article.status === "published" ? "Published" : "Draft"}
                  </span>
                  {article.isFeatured && (
                    <Star className="h-3 w-3 text-[#D4AF37] fill-[#D4AF37]" />
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-1.5 shrink-0">
                <button
                  onClick={() => onEdit(article)}
                  className="h-7 w-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center hover:border-[#D4AF37] hover:text-[#D4AF37] text-[#6B7280] transition"
                >
                  <Edit2 className="h-3 w-3" />
                </button>
                <button
                  onClick={() => onDelete(article)}
                  className="h-7 w-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center hover:border-red-300 hover:text-red-500 text-[#6B7280] transition"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Desktop layout */}
            <div className="hidden md:grid md:grid-cols-[56px_1fr_120px_120px_110px_100px_80px] gap-4 items-center px-4 py-3.5 hover:bg-[#FAFAFA] transition-colors">
              {/* Thumbnail */}
              <div className="relative h-10 w-10 rounded-lg overflow-hidden bg-[#F3F4F6] shrink-0">
                {article.imageUrl ? (
                  <Image src={article.imageUrl} alt={article.title} fill className="object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Eye className="h-4 w-4 text-[#D4AF37]/30" />
                  </div>
                )}
              </div>

              {/* Judul + excerpt */}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#111827] line-clamp-1 group-hover:text-[#D4AF37] transition-colors">
                  {article.title}
                </p>
                <p className="text-xs text-[#9CA3AF] line-clamp-1 mt-0.5">
                  {article.excerpt || `/${article.slug}`}
                </p>
              </div>

              {/* Kategori */}
              <span className="text-xs text-[#6B7280] bg-[#F3F4F6] px-2.5 py-1 rounded-full w-fit">
                {article.category}
              </span>

              {/* Tanggal */}
              <div className="flex items-center gap-1.5 text-xs text-[#9CA3AF]">
                <Calendar className="h-3 w-3" />
                <span>{formatDate(article.publishedAt ?? article.createdAt)}</span>
              </div>

              {/* Status */}
              <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full w-fit ${statusStyles[article.status]}`}>
                {article.status === "published" ? (
                  <Eye className="h-2.5 w-2.5" />
                ) : (
                  <EyeOff className="h-2.5 w-2.5" />
                )}
                {article.status === "published" ? "Published" : "Draft"}
              </span>

              {/* Featured */}
              <div className="flex justify-center">
                {article.isFeatured ? (
                  <Star className="h-4 w-4 text-[#D4AF37] fill-[#D4AF37]" />
                ) : (
                  <span className="text-[#E5E7EB]">—</span>
                )}
              </div>

              {/* Aksi */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onEdit(article)}
                  title="Edit artikel"
                  className="h-7 w-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center hover:border-[#D4AF37] hover:text-[#D4AF37] text-[#6B7280] transition"
                >
                  <Edit2 className="h-3 w-3" />
                </button>
                <button
                  onClick={() => onDelete(article)}
                  title="Hapus artikel"
                  className="h-7 w-7 rounded-lg border border-[#E5E7EB] flex items-center justify-center hover:border-red-300 hover:text-red-500 text-[#6B7280] transition"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
