/**
 * article.ts
 *
 * Utility module untuk transformasi dan pemetaan data artikel.
 * Aman diimpor dan dipanggil baik oleh Server Component maupun Client Component
 * karena tidak memiliki direktif 'use client' dan murni operasi data.
 */

import type { Article } from "@/services/articleService";

export interface ArticleCardData {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
}

export const FALLBACK_ARTICLE_IMAGE =
  "/images/encrypted-tbn0_gstatic_com/95097254512a0c25.jpg";

/**
 * Konversi Article (dari database / articleService) ke struktur ArticleCardData
 * yang siap dikonsumsi oleh komponen kartu (ArticleCard, FeaturedArticle, Sidebar).
 */
export function articleToCardData(article: Article): ArticleCardData {
  const dateStr = article.publishedAt ?? article.createdAt;
  const formatted = new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    category: article.category,
    date: formatted,
    readTime: article.readTime,
    image: article.imageUrl || FALLBACK_ARTICLE_IMAGE,
  };
}
