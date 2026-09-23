"use client";

import { allArticles, popularArticles, tags, categories } from "./dummy-data";
import Image from "next/image";
import Link from "next/link";

export default function Sidebar() {
  const categoryCounts = allArticles.reduce<Record<string, number>>((counts, article) => {
    counts[article.category] = (counts[article.category] ?? 0) + 1;
    return counts;
  }, {});

  return (
    <aside className="w-full lg:w-[320px] shrink-0">
      <div className="sticky top-8 space-y-12">
        
        {/* Categories */}
        <div>
          <h3 className="text-lg font-semibold text-[#111827] mb-6">Kategori</h3>
          <ul className="space-y-3">
            {categories.slice(1).map((cat) => (
              <li key={cat}>
                <Link href="/artikel" className="text-[#6B7280] hover:text-[#D4AF37] transition-colors flex items-center justify-between group">
                  <span>{cat}</span>
                  <span className="text-xs bg-white border border-[#E5E7EB] px-2.5 py-0.5 rounded-full group-hover:border-[#D4AF37] transition-colors">
                    {categoryCounts[cat] ?? 0}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Popular Articles */}
        <div>
          <h3 className="text-lg font-semibold text-[#111827] mb-6">Artikel Populer</h3>
          <div className="space-y-6">
            {popularArticles.map((article) => (
              <Link href={`/artikel/${article.slug}`} key={article.id} className="flex gap-4 group">
                <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0">
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="flex flex-col justify-center">
                  <h4 className="text-sm font-semibold text-[#111827] line-clamp-2 mb-1.5 group-hover:text-[#D4AF37] transition-colors">
                    {article.title}
                  </h4>
                  <span className="text-xs text-[#6B7280]">{article.date}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div>
          <h3 className="text-lg font-semibold text-[#111827] mb-6">Tag Populer</h3>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-4 py-2 bg-white border border-[#E5E7EB] rounded-full text-xs text-[#6B7280] hover:text-[#111827] hover:border-[#111827] transition-all cursor-default"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

      </div>
    </aside>
  );
}
