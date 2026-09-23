"use client";

import { useState } from "react";
import Hero from "@/components/article/Hero";
import FeaturedArticle from "@/components/article/FeaturedArticle";
import ArticleGrid from "@/components/article/ArticleGrid";
import Sidebar from "@/components/article/Sidebar";
import Newsletter from "@/components/article/Newsletter";
import CTA from "@/components/contact/CTA";
import { allArticles, featuredArticle, normalizeCategory } from "@/components/article/dummy-data";

const monthIndexes: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  Mei: 4,
  Jun: 5,
  Jul: 6,
  Agu: 7,
  Sep: 8,
  Okt: 9,
  Nov: 10,
  Des: 11
};

function getArticleTime(date: string) {
  const [day, month, year] = date.split(" ");
  return new Date(Number(year), monthIndexes[month] ?? 0, Number(day)).getTime();
}

function filterArticles(category: string, query: string, showAll: boolean) {
  const normalizedCategory = normalizeCategory(category);
  const normalizedQuery = query.trim().toLowerCase();
  const matchingArticles = allArticles.filter((article) => {
    const matchesCategory = normalizedCategory === "semua" || normalizeCategory(article.category) === normalizedCategory;
    const matchesSearch = !normalizedQuery || [article.title, article.excerpt, article.category]
      .some((value) => value.toLowerCase().includes(normalizedQuery));
    return matchesCategory && matchesSearch;
  });

  const sortedArticles = matchingArticles.toSorted((first, second) => getArticleTime(second.date) - getArticleTime(first.date));
  if (normalizedQuery) return sortedArticles;
  return normalizedCategory === "semua" && !showAll ? sortedArticles.slice(0, 6) : sortedArticles;
}

export default function ArtikelPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [showAll, setShowAll] = useState(false);

  const filteredArticles = filterArticles(activeCategory, searchQuery, showAll);
  const featuredIsVisible = filteredArticles.some((article) => article.id === featuredArticle.id);
  const gridArticles = filteredArticles.filter((article) => article.id !== featuredArticle.id);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setShowAll(false); // Reset showAll when category changes
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <Hero searchQuery={searchQuery} onSearchChange={setSearchQuery} activeCategory={activeCategory} onCategoryChange={handleCategoryChange} />
      {featuredIsVisible && <FeaturedArticle />}
      
      {/* Main Content Area */}
      <section className="py-16 md:py-24 px-4 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 lg:gap-16">
          <div className="flex-1 min-w-0">
            <div className="mb-12">
              <h2 className="text-3xl font-semibold text-[#111827]">Artikel Terbaru</h2>
              <p className="text-[#6B7280] mt-2">Jelajahi tulisan terbaru dari tim kami</p>
            </div>
            <ArticleGrid articles={gridArticles} isEmpty={filteredArticles.length === 0} />
            
            {!showAll && activeCategory === "Semua" && !searchQuery && (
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
          <Sidebar />
        </div>
      </section>

      <Newsletter />
      <CTA />
    </main>
  );
}
