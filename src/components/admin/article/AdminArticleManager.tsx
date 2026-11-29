"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, Newspaper, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import ArticleTable from "@/components/admin/article/ArticleTable";
import ArticleForm from "@/components/admin/article/ArticleForm";
import DeleteArticleDialog from "@/components/admin/article/DeleteArticleDialog";
import {
  getAdminArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  ARTICLE_CATEGORIES,
  type Article,
  type ArticleFormData,
} from "@/services/articleService";

// ─── TIPE VIEW ────────────────────────────────────────────────────────────────
type ViewMode = "list" | "create" | "edit";

// ─── TOAST ────────────────────────────────────────────────────────────────────
interface ToastMessage {
  id: number;
  type: "success" | "error";
  message: string;
}

function ToastContainer({ toasts, onDismiss }: { toasts: ToastMessage[]; onDismiss: (id: number) => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-3 rounded-2xl px-4 py-3 shadow-lg text-sm font-medium min-w-[260px] max-w-xs animate-in slide-in-from-right-5 ${
            toast.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          <span className="flex-1">{toast.message}</span>
          <button
            onClick={() => onDismiss(toast.id)}
            className="shrink-0 opacity-50 hover:opacity-100 transition"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

// ─── STATUS & KATEGORI FILTER OPTIONS ─────────────────────────────────────────
const STATUS_FILTERS = [
  { label: "Semua", value: "all" },
  { label: "Published", value: "published" },
  { label: "Draft", value: "draft" },
];

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function AdminArticleManager() {
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [deletingArticle, setDeletingArticle] = useState<Article | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("Semua");

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = React.useRef(0);

  // ── TOAST HELPERS ──────────────────────────────────────────────────────────
  const showToast = useCallback((type: "success" | "error", message: string) => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── FETCH ARTICLES ─────────────────────────────────────────────────────────
  const fetchArticles = useCallback(async () => {
    try {
      setFetchError(null);
      const data = await getAdminArticles();
      setArticles(data);
    } catch (err) {
      console.error("[AdminArticleManager] Gagal mengambil artikel:", err);
      setFetchError("Gagal memuat daftar artikel. Coba muat ulang halaman.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    async function load() {
      await fetchArticles();
    }
    void load();
  }, [fetchArticles]);

  // ── FILTER ─────────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((article) => {
      const matchStatus =
        statusFilter === "all" || article.status === statusFilter;
      const matchCategory =
        categoryFilter === "Semua" ||
        (article.category || "").trim().toLowerCase() === categoryFilter.trim().toLowerCase();
      const matchSearch =
        q === "" ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.slug.toLowerCase().includes(q) ||
        (article.category || "").toLowerCase().includes(q);
      return matchStatus && matchCategory && matchSearch;
    });
  }, [articles, search, statusFilter, categoryFilter]);

  // ── HANDLERS ───────────────────────────────────────────────────────────────
  const handleCreate = async (data: ArticleFormData) => {
    setIsSubmitting(true);
    try {
      const result = await createArticle(data);
      if (!result.success) {
        showToast("error", result.error ?? "Gagal membuat artikel.");
        return;
      }
      showToast("success", "Artikel berhasil dibuat! 🎉");
      await fetchArticles();
      setViewMode("list");
    } catch {
      showToast("error", "Terjadi kesalahan saat membuat artikel.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (data: ArticleFormData) => {
    if (!editingArticle) return;
    setIsSubmitting(true);
    try {
      const result = await updateArticle(editingArticle.id, data);
      if (!result.success) {
        showToast("error", result.error ?? "Gagal memperbarui artikel.");
        return;
      }
      showToast("success", "Artikel berhasil diperbarui! ✅");
      await fetchArticles();
      setViewMode("list");
      setEditingArticle(null);
    } catch {
      showToast("error", "Terjadi kesalahan saat memperbarui artikel.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingArticle) return;
    setIsDeleting(true);
    try {
      const result = await deleteArticle(deletingArticle.id);
      if (!result.success) {
        showToast("error", result.error ?? "Gagal menghapus artikel.");
        return;
      }
      showToast("success", "Artikel berhasil dihapus.");
      setArticles((prev) => prev.filter((a) => a.id !== deletingArticle.id));
      setDeletingArticle(null);
    } catch {
      showToast("error", "Terjadi kesalahan saat menghapus artikel.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditClick = (article: Article) => {
    setEditingArticle(article);
    setViewMode("edit");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelForm = () => {
    setViewMode("list");
    setEditingArticle(null);
  };

  // ── STAT COUNTS ────────────────────────────────────────────────────────────
  const publishedCount = useMemo(
    () => articles.filter((a) => a.status === "published").length,
    [articles]
  );
  const draftCount = useMemo(
    () => articles.filter((a) => a.status === "draft").length,
    [articles]
  );

  // ── LOADING STATE ──────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto mb-4 h-8 w-8 animate-spin text-[#111827]" />
          <p className="text-sm text-[#6B7280]">Memuat data artikel...</p>
        </div>
      </div>
    );
  }

  // ── FORM VIEW ──────────────────────────────────────────────────────────────
  if (viewMode === "create" || viewMode === "edit") {
    return (
      <>
        <div className="flex flex-col gap-5 pb-8">
          {/* Header Form */}
          <div className="flex items-center gap-4">
            <button
              onClick={handleCancelForm}
              className="h-9 w-9 rounded-xl border border-[#E5E7EB] flex items-center justify-center hover:border-[#111827]/30 text-[#6B7280] hover:text-[#111827] transition shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
                {viewMode === "edit" ? "Edit Artikel" : "Tulis Artikel Baru"}
              </h1>
              <p className="text-xs text-[#6B7280] mt-0.5">
                {viewMode === "edit"
                  ? `Mengedit: ${editingArticle?.title}`
                  : "Buat dan publikasikan artikel baru untuk halaman publik."}
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <ArticleForm
              key={editingArticle?.id ?? "create"}
              initialData={editingArticle ?? undefined}
              onSubmit={viewMode === "edit" ? handleUpdate : handleCreate}
              onCancel={handleCancelForm}
              isLoading={isSubmitting}
            />
          </div>
        </div>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // ── LIST VIEW ──────────────────────────────────────────────────────────────
  return (
    <>
      <div className="flex flex-col gap-5 pb-8">

        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#111827] tracking-tight">
              Manajemen Artikel
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm text-[#6B7280]">
              Kelola artikel yang ditampilkan pada halaman publik /artikel.
            </p>
          </div>
          <button
            onClick={() => setViewMode("create")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#111827] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#111827]/90 transition-all shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#D4AF37]" />
            Tulis Artikel
          </button>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Total Artikel", value: articles.length, color: "text-[#111827]" },
            { label: "Published", value: publishedCount, color: "text-green-600" },
            { label: "Draft", value: draftCount, color: "text-amber-600" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-sm text-center"
            >
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-[#9CA3AF] mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Error state */}
        {fetchError && (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 flex items-center justify-between">
            <span>{fetchError}</span>
            <button
              onClick={() => { setIsLoading(true); void fetchArticles(); }}
              className="text-red-600 underline hover:no-underline"
            >
              Muat Ulang
            </button>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-3 sm:p-4 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

            {/* Status filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setStatusFilter(f.value)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    statusFilter === f.value
                      ? "bg-[#111827] text-white shadow-sm"
                      : "border border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#111827]/40 hover:text-[#111827]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Kategori + Search */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              {/* Kategori dropdown */}
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#6B7280] shrink-0" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-9 rounded-xl border border-[#E5E7EB] bg-white px-2.5 text-xs text-[#111827] outline-none focus:border-[#D4AF37]"
                >
                  {ARTICLE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Search */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari judul atau slug..."
                  className="h-9 rounded-xl border-[#E5E7EB] bg-white pl-9 text-xs focus-visible:ring-[#D4AF37]"
                />
              </div>
            </div>
          </div>

          {/* Results count */}
          {(search || statusFilter !== "all" || categoryFilter !== "Semua") && (
            <div className="mt-3 flex items-center justify-between border-t border-[#F3F4F6] pt-3">
              <p className="text-xs text-[#9CA3AF]">
                Menampilkan{" "}
                <span className="font-semibold text-[#111827]">{filtered.length}</span>{" "}
                dari{" "}
                <span className="font-semibold text-[#111827]">{articles.length}</span>{" "}
                artikel
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setCategoryFilter("Semua");
                }}
                className="text-xs text-[#D4AF37] hover:underline"
              >
                Reset filter
              </button>
            </div>
          )}
        </div>

        {/* Table */}
        <ArticleTable
          articles={filtered}
          onEdit={handleEditClick}
          onDelete={setDeletingArticle}
        />

        {/* Total info */}
        {filtered.length > 0 && (
          <div className="flex items-center justify-between rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3 text-xs text-[#6B7280] shadow-sm">
            <p>
              Total{" "}
              <span className="font-semibold text-[#111827]">{filtered.length}</span>{" "}
              artikel ditampilkan
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-[#9CA3AF]">
              <Newspaper className="h-3.5 w-3.5" />
              <span>Frame Studio CMS</span>
            </div>
          </div>
        )}
      </div>

      {/* Delete Dialog */}
      {deletingArticle && (
        <DeleteArticleDialog
          article={deletingArticle}
          onConfirm={handleDelete}
          onCancel={() => setDeletingArticle(null)}
          isLoading={isDeleting}
        />
      )}

      {/* Toasts */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
