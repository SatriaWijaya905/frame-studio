"use client";

import { motion } from "framer-motion";
import ArticleCard, { type ArticleCardData } from "./ArticleCard";

interface ArticleGridProps {
  articles: ArticleCardData[];
  isEmpty: boolean;
}

export default function ArticleGrid({ articles, isEmpty }: ArticleGridProps) {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8"
    >
      {articles.length > 0 ? (
        articles.map((article) => (
          <motion.div key={article.id} variants={item}>
            <ArticleCard article={article} />
          </motion.div>
        ))
      ) : isEmpty ? (
        <p className="col-span-full text-center text-[#6B7280] py-12">
          Artikel tidak ditemukan
        </p>
      ) : null}
    </motion.div>
  );
}
