"use client";

import { useState, useEffect } from "react";
import Hero from "@/components/article/Hero";
import FeaturedArticle from "@/components/article/FeaturedArticle";
import ArticleGrid from "@/components/article/ArticleGrid";
import Sidebar from "@/components/article/Sidebar";
import Newsletter from "@/components/article/Newsletter";
import CTA from "@/components/contact/CTA";
import { getPublishedArticles } from "@/services/articleService";
import type { Article } from "@/services/articleService";
import { articleToCardData } from "@/utils/article";

// ── Helper: normalize kategori untuk perbandingan ──────────────────────────
const normalizeCategory = (cat: string) => cat.trim().toLowerCase();

function filterArticles(
  articles: Article[],
  category: string,
  query: string,
  showAll: boolean
): Article[] {
  const normCat = normalizeCategory(category);
  const normQuery = query.trim().toLowerCase();

  const matching = articles.filter((a) => {
    const matchCat =
      normCat === "semua" || normalizeCategory(a.category) === normCat;
    const matchSearch =
      !normQuery ||
      [a.title, a.excerpt, a.category].some((v) =>
        v.toLowerCase().includes(normQuery)
      );
    return matchCat && matchSearch;
  });

  const sorted = [...matching].sort((a, b) => {
    const tA = new Date(a.publishedAt ?? a.createdAt).getTime();
    const tB = new Date(b.publishedAt ?? b.createdAt).getTime();
    return tB - tA;
  });

  if (normQuery) return sorted;
  return normCat === "semua" && !showAll ? sorted.slice(0, 6) : sorted;
}

export default function ArtikelPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    getPublishedArticles()
      .then(setArticles)
      .finally(() => setIsLoading(false));
  }, []);

  // Artikel featured = yang di-mark isFeatured, fallback ke artikel pertama
  const featuredArticle = articles.find((a) => a.isFeatured) ?? articles[0] ?? null;

  const filteredArticles = filterArticles(articles, activeCategory, searchQuery, showAll);
  const featuredIsVisible =
    featuredArticle !== null &&
    filteredArticles.some((a) => a.id === featuredArticle.id);
  const gridArticles = featuredArticle
    ? filteredArticles.filter((a) => a.id !== featuredArticle.id)
    : filteredArticles;

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setShowAll(false);
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Hero
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onCategoryChange={handleCategoryChange}
      />

      {/* Featured Article */}
      {!isLoading && featuredIsVisible && featuredArticle && (
        <FeaturedArticle article={articleToCardData(featuredArticle)} />
      )}

      {/* Main Content */}
      <section className="py-16 md:py-24 px-4 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 lg:gap-16">
          <div className="flex-1 min-w-0">
            <div className="mb-12">
              <h2 className="text-3xl font-semibold text-[#111827]">Artikel Terbaru</h2>
              <p className="text-[#6B7280] mt-2">Jelajahi tulisan terbaru dari tim kami</p>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-3xl bg-white border border-[#E5E7EB] h-[380px] animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <ArticleGrid
                articles={gridArticles.map(articleToCardData)}
                isEmpty={filteredArticles.length === 0}
              />
            )}

            {!isLoading &&
              !showAll &&
              activeCategory === "Semua" &&
              !searchQuery &&
              articles.length > 6 && (
                <div className="mt-12 flex justify-center">
                  <button
                    onClick={() => setShowAll(true)}
                    className="px-8 py-3 bg-white border border-[#E5E7EB] text-[#111827] font-medium rounded-full hover:border-[#111827] transition-all"
                  >
                    Lihat Semua Artikel
                  </button>
                </div>
              )}
          </div>

          <Sidebar articles={articles} />
        </div>
      </section>

      <Newsletter />
      <CTA />
    </main>
  );
}
