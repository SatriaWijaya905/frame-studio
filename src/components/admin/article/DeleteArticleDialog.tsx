"use client";

import React from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import type { Article } from "@/services/articleService";

interface DeleteArticleDialogProps {
  article: Article;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

export default function DeleteArticleDialog({
  article,
  onConfirm,
  onCancel,
  isLoading,
}: DeleteArticleDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-xl border border-[#E5E7EB] p-6">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="h-12 w-12 rounded-full bg-red-50 border border-red-100 flex items-center justify-center">
            <AlertTriangle className="h-6 w-6 text-red-500" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#111827] mb-1">Hapus Artikel?</h3>
            <p className="text-sm text-[#6B7280] leading-relaxed">
              Artikel{" "}
              <span className="font-semibold text-[#111827]">
                &ldquo;{article.title}&rdquo;
              </span>{" "}
              akan dihapus secara permanen berserta gambarnya. Tindakan ini tidak dapat dibatalkan.
            </p>
          </div>
          <div className="flex w-full gap-3 mt-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="flex-1 py-2 rounded-xl border border-[#E5E7EB] text-sm font-semibold text-[#6B7280] hover:border-[#111827]/30 hover:text-[#111827] transition disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2 rounded-xl bg-red-500 text-sm font-semibold text-white hover:bg-red-600 transition disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              {isLoading ? "Menghapus..." : "Hapus Artikel"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
