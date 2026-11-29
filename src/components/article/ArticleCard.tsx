"use client";

import { motion } from "framer-motion";
import { Clock, Calendar } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import {
  FALLBACK_ARTICLE_IMAGE,
  type ArticleCardData,
} from "@/utils/article";

export type { ArticleCardData };
const FALLBACK_IMAGE = FALLBACK_ARTICLE_IMAGE;

interface ArticleCardProps {
  article: ArticleCardData;
}

export default function ArticleCard({ article }: ArticleCardProps) {
  const [imageSource, setImageSource] = useState(article.image || FALLBACK_IMAGE);

  return (
    <Link href={`/artikel/${article.slug}`} className="block h-full">
      <motion.div
        whileHover={{ y: -8 }}
        transition={{ duration: 0.3 }}
        className="group bg-white rounded-3xl overflow-hidden border border-[#E5E7EB] shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] flex flex-col h-full"
      >
        <div className="relative h-[240px] w-full overflow-hidden shrink-0">
          <Image
            src={imageSource}
            alt={article.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            onError={() => setImageSource(FALLBACK_IMAGE)}
          />
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-1.5 rounded-full text-xs font-semibold text-[#111827]">
            {article.category}
          </div>
        </div>
        <div className="p-6 md:p-8 flex flex-col flex-grow">
          <div className="flex items-center gap-4 text-xs text-[#6B7280] mb-4">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>{article.date}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>{article.readTime}</span>
            </div>
          </div>
          <h3 className="text-xl font-semibold text-[#111827] mb-3 line-clamp-2 group-hover:text-[#D4AF37] transition-colors">
            {article.title}
          </h3>
          <p className="text-[#6B7280] mb-6 line-clamp-2 text-sm leading-relaxed flex-grow">
            {article.excerpt}
          </p>
        </div>
      </motion.div>
    </Link>
  );
}
