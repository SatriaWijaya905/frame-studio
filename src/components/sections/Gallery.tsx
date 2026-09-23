"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { publicContainerClass } from "@/lib/utils";

const CATEGORIES = [
  "Semua",
  "Wisuda",
  "Prewedding",
  "Wedding",
  "Family",
  "Product",
  "Portrait",
];

const GALLERY_ITEMS = [
  {
    id: 1,
    title: "Elegance in White",
    category: "Wedding",
    imageUrl: "/images/images_unsplash_com/f072dbd016bb3b99.jpg",
    aspectRatio: "aspect-[3/4]",
  },
  {
    id: 2,
    title: "Graduation Day",
    category: "Wisuda",
    imageUrl: "/images/images_unsplash_com/27360925b3244ea2.jpg",
    aspectRatio: "aspect-[4/3]",
  },
  {
    id: 3,
    title: "Urban Prewedding",
    category: "Prewedding",
    imageUrl: "/images/images_unsplash_com/27360925b3244ea2.jpg",
    aspectRatio: "aspect-[4/5]",
  },
  {
    id: 4,
    title: "Cozy Family Time",
    category: "Family",
    imageUrl: "/images/images_unsplash_com/b42f8e7b7562515f.jpg",
    aspectRatio: "aspect-[1/1]",
  },
  {
    id: 5,
    title: "Minimalist Watch",
    category: "Product",
    imageUrl: "/images/images_unsplash_com/f159efdb2cbbefd2.jpg",
    aspectRatio: "aspect-[3/4]",
  },
  {
    id: 6,
    title: "Classic Portrait",
    category: "Portrait",
    imageUrl: "/images/images_unsplash_com/1657bbb2189c09f2.jpg",
    aspectRatio: "aspect-[4/5]",
  },
  {
    id: 7,
    title: "Golden Hour Prewedding",
    category: "Prewedding",
    imageUrl: "/images/images_unsplash_com/123ce3afd9884233.jpg",
    aspectRatio: "aspect-[4/3]",
  },
  {
    id: 8,
    title: "Rustic Wedding",
    category: "Wedding",
    imageUrl: "/images/images_unsplash_com/c611c9bf06c73ef1.jpg",
    aspectRatio: "aspect-[3/4]",
  },
];

export default function Gallery() {
  const [activeCategory, setActiveCategory] = useState("Semua");

  const filteredItems =
    activeCategory === "Semua"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <section className="py-[96px] bg-white w-full">
      <div className={publicContainerClass}>
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-[40px] font-bold text-[#111827] tracking-tight mb-4"
          >
            Portofolio Kami
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-[18px] text-gray-600 max-w-2xl font-normal"
          >
            Lihat hasil karya terbaik kami dari berbagai kategori fotografi.
          </motion.p>
        </div>

        {/* Categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex flex-wrap items-center justify-center gap-3 mb-12"
        >
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-6 py-2.5 rounded-full text-[15px] font-medium transition-all duration-300 ${activeCategory === category
                  ? "bg-[#111827] text-white shadow-md"
                  : "bg-[#F8F8F8] text-gray-600 hover:bg-gray-200"
                }`}
            >
              {category}
            </button>
          ))}
        </motion.div>

        {/* Masonry Grid */}
        <motion.div
          layout
          className="columns-1 sm:columns-2 lg:columns-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.6, delay: index * 0.05 }}
                className="mb-6 break-inside-avoid"
              >
                <div className={`relative group w-full rounded-[24px] overflow-hidden bg-gray-100 shadow-[0_4px_16px_rgba(0,0,0,0.05)] cursor-pointer ${item.aspectRatio}`}>
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-[2s] ease-out group-hover:scale-110"
                    loading="lazy"
                  />
                  {/* Dark Overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-500 ease-in-out" />

                  {/* Hover Content */}
                  <div className="absolute inset-0 p-6 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-all duration-500 ease-in-out translate-y-4 group-hover:translate-y-0">
                    <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-white text-[12px] font-medium mb-2 w-fit">
                      {item.category}
                    </span>
                    <h3 className="text-white text-[20px] font-bold tracking-tight">
                      {item.title}
                    </h3>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
