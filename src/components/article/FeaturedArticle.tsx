"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { ArrowRight, Clock, Calendar } from "lucide-react";
import Link from "next/link";

export interface FeaturedArticleData {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
}

interface FeaturedArticleProps {
  article: FeaturedArticleData;
}

export default function FeaturedArticle({ article }: FeaturedArticleProps) {
  return (
    <section className="py-16 md:py-24 px-4 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto">
        <Link href={`/artikel/${article.slug}`} className="block">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="group flex flex-col lg:flex-row bg-white rounded-[32px] overflow-hidden border border-[#E5E7EB] shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-shadow duration-500"
          >
            {/* Image - 55% */}
            <div className="w-full lg:w-[55%] relative h-[300px] sm:h-[400px] lg:h-[500px] overflow-hidden">
              <Image
                src={article.image}
                alt={article.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                priority
              />
            </div>

            {/* Content - 45% */}
            <div className="w-full lg:w-[45%] p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
              <div className="inline-block px-4 py-1.5 rounded-full bg-[#FAFAFA] border border-[#E5E7EB] text-xs font-semibold text-[#111827] w-fit mb-6">
                {article.category}
              </div>

              <h2 className="text-3xl sm:text-4xl font-semibold text-[#111827] mb-4 leading-tight group-hover:text-[#D4AF37] transition-colors">
                {article.title}
              </h2>

              <p className="text-[#6B7280] text-lg mb-8 leading-relaxed">
                {article.excerpt}
              </p>

              <div className="flex items-center gap-6 text-sm text-[#6B7280] mb-10">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{article.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{article.readTime}</span>
                </div>
              </div>

              <button className="flex items-center gap-3 text-[#111827] font-semibold hover:text-[#D4AF37] transition-colors w-fit group/btn">
                <span className="text-lg">Baca Artikel</span>
                <ArrowRight className="w-5 h-5 transition-transform group-hover/btn:translate-x-2" />
              </button>
            </div>
          </motion.div>
        </Link>
      </div>
    </section>
  );
}
