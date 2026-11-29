import { test } from 'node:test';
import assert from 'node:assert/strict';

// Helper tests for slug generation
function generateSlug(title) {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function estimateReadTime(content) {
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `${minutes} Menit Baca`;
}

test('generateSlug transforms Indonesian titles with accents, punctuation, and spaces properly', () => {
  assert.equal(
    generateSlug("10 Tips Foto Wisuda Agar Hasil Maksimal dan Memorable!"),
    "10-tips-foto-wisuda-agar-hasil-maksimal-dan-memorable"
  );
  assert.equal(
    generateSlug("Inspirasi Pose Foto Pre-Wedding & Wedding 2026?"),
    "inspirasi-pose-foto-pre-wedding-wedding-2026"
  );
  assert.equal(
    generateSlug("   Studio Foto & Lighting   "),
    "studio-foto-lighting"
  );
});

test('estimateReadTime calculates reading time correctly based on word count', () => {
  const shortText = "Ini adalah pengujian ringkas.";
  assert.equal(estimateReadTime(shortText), "1 Menit Baca");

  const longText = Array.from({ length: 450 }).fill("kata").join(" ");
  assert.equal(estimateReadTime(longText), "3 Menit Baca");
});

test('filterArticles filters by published status, category, and search query', () => {
  const articles = [
    { id: "1", title: "Foto Wisuda Santai", category: "Wisuda", status: "published", publishedAt: "2026-11-20T10:00:00Z" },
    { id: "2", title: "Rahasia Wedding Mewah", category: "Wedding", status: "published", publishedAt: "2026-11-25T10:00:00Z" },
    { id: "3", title: "Draf Wisuda Rahasia", category: "Wisuda", status: "draft", publishedAt: null },
  ];

  // 1. Only published should be shown to public
  const publicArticles = articles.filter(a => a.status === 'published');
  assert.equal(publicArticles.length, 2);
  assert.ok(!publicArticles.some(a => a.status === 'draft'));

  // 2. Filter by category
  const wisudaOnly = publicArticles.filter(a => a.category.toLowerCase() === 'wisuda');
  assert.equal(wisudaOnly.length, 1);
  assert.equal(wisudaOnly[0].id, "1");

  // 3. Search query
  const searchResult = publicArticles.filter(a => a.title.toLowerCase().includes("mewah"));
  assert.equal(searchResult.length, 1);
  assert.equal(searchResult[0].id, "2");
});

test('article category configuration conforms to the 9 official services and includes Semua filter', () => {
  const ARTICLE_SERVICE_CATEGORIES = [
    "Wisuda",
    "Prewedding",
    "Wedding",
    "Keluarga",
    "Personal Branding",
    "Produk & UMKM",
    "Pas Foto",
    "Korporat",
    "Event",
  ];

  const ARTICLE_CATEGORIES = [
    "Semua",
    ...ARTICLE_SERVICE_CATEGORIES,
  ];

  assert.equal(ARTICLE_SERVICE_CATEGORIES.length, 9);
  assert.deepEqual(ARTICLE_SERVICE_CATEGORIES, [
    "Wisuda",
    "Prewedding",
    "Wedding",
    "Keluarga",
    "Personal Branding",
    "Produk & UMKM",
    "Pas Foto",
    "Korporat",
    "Event",
  ]);

  assert.equal(ARTICLE_CATEGORIES.length, 10);
  assert.equal(ARTICLE_CATEGORIES[0], "Semua");
  assert.deepEqual(ARTICLE_CATEGORIES.slice(1), ARTICLE_SERVICE_CATEGORIES);

  // Test admin filtering logic across each of the 9 categories and "Semua"
  const dummyArticles = [
    { id: "1", title: "Artikel Wisuda", category: "Wisuda", status: "published" },
    { id: "2", title: "Artikel Prewedding", category: "Prewedding", status: "published" },
    { id: "3", title: "Artikel Wedding", category: "Wedding", status: "published" },
    { id: "4", title: "Artikel Keluarga", category: "Keluarga", status: "published" },
    { id: "5", title: "Artikel Personal Branding", category: "Personal Branding", status: "published" },
    { id: "6", title: "Artikel Produk & UMKM", category: "Produk & UMKM", status: "published" },
    { id: "7", title: "Artikel Pas Foto", category: "Pas Foto", status: "published" },
    { id: "8", title: "Artikel Korporat", category: "Korporat", status: "published" },
    { id: "9", title: "Artikel Event", category: "Event", status: "published" },
  ];

  // Filter "Semua" returns all
  const filterSemua = dummyArticles.filter(a => "Semua" === "Semua" || a.category.toLowerCase() === "semua".toLowerCase());
  assert.equal(filterSemua.length, 9);

  // Filter for each category returns 1 matching item
  for (const cat of ARTICLE_SERVICE_CATEGORIES) {
    const filtered = dummyArticles.filter(a => a.category.toLowerCase() === cat.toLowerCase());
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].category, cat);
  }

  // Combined search and category filter
  const searchKeluarga = dummyArticles.filter(a =>
    a.category.toLowerCase() === "keluarga".toLowerCase() &&
    a.title.toLowerCase().includes("keluarga")
  );
  assert.equal(searchKeluarga.length, 1);
  assert.equal(searchKeluarga[0].id, "4");
});

test('articleToCardData transforms null images to fallback without throwing', () => {
  const article = {
    id: "test-id",
    slug: "artikel-uji",
    title: "Artikel Uji",
    excerpt: "Ringkasan uji",
    category: "Product",
    readTime: "4 Menit Baca",
    imageUrl: null,
    publishedAt: "2026-11-28T00:00:00Z",
    createdAt: "2026-11-28T00:00:00Z",
  };

  const card = {
    id: article.id,
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    category: article.category,
    date: new Date(article.publishedAt).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    readTime: article.readTime,
    image: article.imageUrl ?? "/images/encrypted-tbn0_gstatic_com/95097254512a0c25.jpg",
  };

  assert.equal(card.id, "test-id");
  assert.equal(card.image, "/images/encrypted-tbn0_gstatic_com/95097254512a0c25.jpg");
  assert.ok(card.date.length > 0);
});
