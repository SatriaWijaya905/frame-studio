// ─── Types ────────────────────────────────────────────────────────────────────

export type GalleryCategory =
  | "Semua"
  | "Graduation"
  | "Wedding"
  | "Prewedding"
  | "Family"
  | "Portrait"
  | "Product";

export interface GalleryItem {
  id: number;
  title: string;
  category: Exclude<GalleryCategory, "Semua">;
  date: string;
  photographer: string;
  imageUrl: string;
  /** Controls the visual height in the masonry column: "tall" | "medium" | "short" */
  size: "tall" | "medium" | "short";
}

// ─── Categories ───────────────────────────────────────────────────────────────

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  "Semua",
  "Graduation",
  "Wedding",
  "Prewedding",
  "Family",
  "Portrait",
  "Product",
];

// ─── Featured Item ─────────────────────────────────────────────────────────────

export const FEATURED_ITEM: GalleryItem = {
  id: 0,
  title: "Golden Vow — An Intimate Wedding",
  category: "Wedding",
  date: "14 Juni 2026",
  photographer: "Budi Santoso",
  imageUrl:
    "/images/images_unsplash_com/27360925b3244ea2.jpg",
  size: "tall",
};

// ─── Gallery Items ─────────────────────────────────────────────────────────────

export const GALLERY_ITEMS: GalleryItem[] = [
  // Wedding
  {
    id: 1,
    title: "Elegance in White",
    category: "Wedding",
    date: "22 Maret 2026",
    photographer: "Budi Santoso",
    imageUrl:
      "/images/images_unsplash_com/f072dbd016bb3b99.jpg",
    size: "tall",
  },
  {
    id: 2,
    title: "Sacred Vows at Sunset",
    category: "Wedding",
    date: "05 Mei 2026",
    photographer: "Andi Setiawan",
    imageUrl:
      "/images/images_unsplash_com/c611c9bf06c73ef1.jpg",
    size: "medium",
  },
  {
    id: 3,
    title: "Blossoming Love",
    category: "Wedding",
    date: "18 April 2026",
    photographer: "Diana Rini",
    imageUrl:
      "/images/images_unsplash_com/efe507b9ca406052.jpg",
    size: "short",
  },

  // Prewedding
  {
    id: 4,
    title: "Urban Prewedding",
    category: "Prewedding",
    date: "10 Februari 2026",
    photographer: "Rizal Fahmi",
    imageUrl:
      "/images/images_unsplash_com/1e2bdbcb36767fba.jpg",
    size: "tall",
  },
  {
    id: 5,
    title: "Golden Hour Romance",
    category: "Prewedding",
    date: "01 Maret 2026",
    photographer: "Budi Santoso",
    imageUrl:
      "/images/images_unsplash_com/123ce3afd9884233.jpg",
    size: "medium",
  },
  {
    id: 6,
    title: "Forest Whispers",
    category: "Prewedding",
    date: "15 Januari 2026",
    photographer: "Andi Setiawan",
    imageUrl:
      "/images/images_unsplash_com/262b0b6517751035.jpg",
    size: "short",
  },

  // Graduation
  {
    id: 7,
    title: "The Scholar",
    category: "Graduation",
    date: "20 Juli 2026",
    photographer: "Diana Rini",
    imageUrl:
      "/images/images_unsplash_com/27360925b3244ea2.jpg",
    size: "tall",
  },
  {
    id: 8,
    title: "Cap & Gown Glory",
    category: "Graduation",
    date: "25 Juli 2026",
    photographer: "Rizal Fahmi",
    imageUrl:
      "/images/images_unsplash_com/78bed80eb91c4e9f.jpg",
    size: "medium",
  },
  {
    id: 9,
    title: "Proud Moment",
    category: "Graduation",
    date: "28 Juli 2026",
    photographer: "Budi Santoso",
    imageUrl:
      "/images/images_unsplash_com/8d630391101595e5.jpg",
    size: "short",
  },

  // Family
  {
    id: 10,
    title: "Together As One",
    category: "Family",
    date: "08 Agustus 2026",
    photographer: "Andi Setiawan",
    imageUrl:
      "/images/images_unsplash_com/9ba9085c7680a73e.jpg",
    size: "tall",
  },
  {
    id: 11,
    title: "Three Generations",
    category: "Family",
    date: "12 Juni 2026",
    photographer: "Diana Rini",
    imageUrl:
      "/images/images_unsplash_com/efe507b9ca4060.jpg",
    size: "medium",
  },
  {
    id: 12,
    title: "Little Joy",
    category: "Family",
    date: "20 Mei 2026",
    photographer: "Rizal Fahmi",
    imageUrl:
      "/images/images_unsplash_com/05562f1d2e0d8dc3.jpg",
    size: "short",
  },

  // Portrait
  {
    id: 13,
    title: "Classic Editorial",
    category: "Portrait",
    date: "03 April 2026",
    photographer: "Budi Santoso",
    imageUrl:
      "/images/images_unsplash_com/1657bbb2189c09f2.jpg",
    size: "tall",
  },
  {
    id: 14,
    title: "Soft Light Portrait",
    category: "Portrait",
    date: "15 Maret 2026",
    photographer: "Diana Rini",
    imageUrl:
      "/images/images_unsplash_com/4883feae4ae54a79.jpg",
    size: "medium",
  },
  {
    id: 15,
    title: "Studio Gold",
    category: "Portrait",
    date: "28 Februari 2026",
    photographer: "Andi Setiawan",
    imageUrl:
      "/images/images_unsplash_com/0bd5751d21e2f6c0.jpg",
    size: "tall",
  },
  {
    id: 16,
    title: "Bold & Confident",
    category: "Portrait",
    date: "10 Januari 2026",
    photographer: "Rizal Fahmi",
    imageUrl:
      "/images/images_unsplash_com/65493cfb677d405c.jpg",
    size: "short",
  },

  // Product
  {
    id: 17,
    title: "Minimalist Watch",
    category: "Product",
    date: "05 April 2026",
    photographer: "Budi Santoso",
    imageUrl:
      "/images/images_unsplash_com/f159efdb2cbbefd2.jpg",
    size: "medium",
  },
  {
    id: 18,
    title: "Luxury Perfume",
    category: "Product",
    date: "12 Maret 2026",
    photographer: "Diana Rini",
    imageUrl:
      "/images/images_unsplash_com/2062603d2b3491cb.jpg",
    size: "tall",
  },
  {
    id: 19,
    title: "Coffee Artisan",
    category: "Product",
    date: "20 Februari 2026",
    photographer: "Andi Setiawan",
    imageUrl:
      "/images/images_unsplash_com/cba7c9fbc631c852.jpg",
    size: "short",
  },
  {
    id: 20,
    title: "Leather Craft",
    category: "Product",
    date: "01 Februari 2026",
    photographer: "Rizal Fahmi",
    imageUrl:
      "/images/images_unsplash_com/2062603d2b3491cb.jpg",
    size: "medium",
  },

  // Extra items for richness
  {
    id: 21,
    title: "Sweet Embrace",
    category: "Wedding",
    date: "30 April 2026",
    photographer: "Budi Santoso",
    imageUrl:
      "/images/images_unsplash_com/b6ce0ea2a1bd654a.jpg",
    size: "medium",
  },
  {
    id: 22,
    title: "Candid Family",
    category: "Family",
    date: "25 Maret 2026",
    photographer: "Diana Rini",
    imageUrl:
      "/images/images_unsplash_com/d8e2905802d62507.jpg",
    size: "tall",
  },
];

// ─── Hero Mosaic Images ────────────────────────────────────────────────────────

export const HERO_MOSAIC = [
  {
    id: "m1",
    url: "/images/images_unsplash_com/1e2bdbcb36767fba.jpg",
    alt: "Wedding couple",
  },
  {
    id: "m2",
    url: "/images/images_unsplash_com/27360925b3244ea2.jpg",
    alt: "Graduation",
  },
  {
    id: "m3",
    url: "/images/images_unsplash_com/cd7da20e7b23038d.jpg",
    alt: "Portrait",
  },
  {
    id: "m4",
    url: "/images/images_unsplash_com/c932c26db1483a9e.jpg",
    alt: "Product photography",
  },
];
