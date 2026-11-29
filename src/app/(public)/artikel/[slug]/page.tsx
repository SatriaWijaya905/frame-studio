import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock, Calendar, ChevronRight } from "lucide-react";
import {
  getPublishedArticleBySlug,
  getPublishedArticles,
} from "@/services/articleService";
import Sidebar from "@/components/article/Sidebar";
import ArticleCard from "@/components/article/ArticleCard";
import CTA from "@/components/contact/CTA";
import Newsletter from "@/components/article/Newsletter";
import { articleToCardData } from "@/utils/article";
import { sanitizeArticleContent } from "@/utils/sanitizeArticle";

interface ArticleDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ArticleDetailPage({ params }: ArticleDetailPageProps) {
  const { slug } = await params;

  const article = await getPublishedArticleBySlug(slug);
  if (!article) notFound();

  const cardData = articleToCardData(article);

  // Ambil semua artikel untuk related dan sidebar
  const allArticles = await getPublishedArticles();

  // Related: same category, exclude current, max 3
  const relatedRaw = allArticles
    .filter((a) => a.category === article.category && a.id !== article.id)
    .slice(0, 3);

  if (relatedRaw.length < 3) {
    const pad = allArticles
      .filter((a) => a.category !== article.category && a.id !== article.id)
      .slice(0, 3 - relatedRaw.length);
    relatedRaw.push(...pad);
  }

  const relatedArticles = relatedRaw.map(articleToCardData);

  // Sanitasi konten artikel HTML untuk rendering aman
  const sanitizedContent = sanitizeArticleContent(article.content);

  return (
    <main className="min-h-screen bg-[#FAFAFA]">
      <section className="py-12 md:py-16 px-4">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 lg:gap-16">

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Back & Breadcrumb */}
            <div className="mb-8 space-y-6">
              <Link
                href="/artikel"
                className="inline-flex items-center gap-2 text-sm text-[#6B7280] hover:text-[#111827] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Kembali ke Artikel
              </Link>

              <nav className="flex items-center gap-2 text-sm text-[#6B7280] overflow-x-auto whitespace-nowrap pb-2 no-scrollbar">
                <Link href="/artikel" className="hover:text-[#111827] transition-colors">
                  Artikel
                </Link>
                <ChevronRight className="w-4 h-4 shrink-0" />
                <span className="text-[#111827] font-medium">{article.category}</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-[200px] sm:max-w-xs">{article.title}</span>
              </nav>
            </div>

            {/* Article Header */}
            <div className="mb-10">
              <div className="inline-block px-4 py-1.5 rounded-full bg-white border border-[#E5E7EB] text-xs font-semibold text-[#111827] mb-6">
                {article.category}
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold text-[#111827] mb-6 leading-tight">
                {article.title}
              </h1>
              <div className="flex items-center gap-6 text-sm text-[#6B7280]">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{cardData.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{article.readTime}</span>
                </div>
              </div>
            </div>

            {/* Featured Image */}
            {cardData.image && (
              <div className="relative w-full aspect-[16/9] md:aspect-[2/1] rounded-3xl overflow-hidden mb-12 shadow-sm border border-[#E5E7EB]">
                <Image
                  src={cardData.image}
                  alt={article.title}
                  fill
                  priority
                  className="object-cover"
                />
              </div>
            )}

            {/* Article Content */}
            <article className="max-w-none mb-16">
              {article.excerpt && (
                <p className="text-xl md:text-2xl text-[#111827] font-medium leading-relaxed mb-8">
                  {article.excerpt}
                </p>
              )}

              {sanitizedContent ? (
                <div
                  className="article-rich-content"
                  dangerouslySetInnerHTML={{ __html: sanitizedContent }}
                />
              ) : null}
            </article>

            {/* Tags */}
            {article.tags && article.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-10">
                {article.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] text-xs text-[#6B7280] bg-white"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Booking CTA */}
            <div className="bg-white rounded-3xl p-8 md:p-12 border border-[#E5E7EB] shadow-[0_4px_20px_rgb(0,0,0,0.03)] text-center mb-16">
              <h3 className="text-2xl md:text-3xl font-semibold text-[#111827] mb-4">
                Siap Mengabadikan Momen Terbaik Anda?
              </h3>
              <p className="text-[#6B7280] mb-8 max-w-xl mx-auto">
                Percayakan momen berharga Anda bersama tim profesional Frame Studio.
                Jadwalkan sesi pemotretan Anda sekarang.
              </p>
              <Link
                href="/booking"
                className="inline-flex items-center justify-center px-8 py-4 bg-[#111827] text-white rounded-full font-semibold hover:bg-[#1f2937] transition-all hover:scale-105 active:scale-95"
              >
                Booking Sekarang
              </Link>
            </div>

            {/* Related Articles */}
            {relatedArticles.length > 0 && (
              <div>
                <h3 className="text-2xl font-semibold text-[#111827] mb-8">Artikel Terkait</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {relatedArticles.map((rel) => (
                    <div key={rel.id} className="h-full">
                      <ArticleCard article={rel} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <Sidebar />
        </div>
      </section>

      <Newsletter />
      <CTA />
    </main>
  );
}
