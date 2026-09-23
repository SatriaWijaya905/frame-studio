export const categories = [
  "Semua",
  "Wisuda",
  "Wedding",
  "Prewedding",
  "Family",
  "Product",
  "Portrait",
  "Editing"
];

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
}

export const normalizeCategory = (category: string) => category.trim().toLowerCase();

export const generateSlug = (title: string) => 
  title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

export const featuredArticle: Article = {
  id: "featured-1",
  title: "10 Tips Foto Wisuda Agar Hasil Maksimal dan Memorable",
  excerpt: "Wisuda adalah momen sekali seumur hidup. Simak panduan lengkap kami untuk mendapatkan foto wisuda terbaik, mulai dari pemilihan pakaian hingga pose yang tepat.",
  category: "Wisuda",
  date: "12 Okt 2023",
  readTime: "5 Menit Baca",
  image: "/images/encrypted-tbn0_gstatic_com/95097254512a0c25.jpg",
  slug: generateSlug("10 Tips Foto Wisuda Agar Hasil Maksimal dan Memorable")
};

export const articles: Article[] = [
  {
    id: "article-1",
    title: "Persiapan Prewedding Sebelum Hari H",
    excerpt: "Daftar hal-hal penting yang harus Anda dan pasangan siapkan sebelum melakukan sesi foto prewedding impian.",
    category: "Prewedding",
    date: "10 Okt 2023",
    readTime: "4 Menit Baca",
    image: "/images/images_unsplash_com/f072dbd016bb3b99.jpg"
  },
  {
    id: "article-2",
    title: "Inspirasi Pose Foto Couple yang Natural",
    excerpt: "Kurang percaya diri di depan kamera? Berikut adalah referensi pose couple yang terlihat natural dan tidak kaku.",
    category: "Prewedding",
    date: "08 Okt 2023",
    readTime: "3 Menit Baca",
    image: "/images/images_unsplash_com/2e4485543b0f5ef3.jpg"
  },
  {
    id: "article-3",
    title: "Cara Memilih Studio Foto yang Tepat",
    excerpt: "Panduan memilih studio foto berdasarkan kebutuhan, konsep, dan budget Anda.",
    category: "Wedding",
    date: "05 Okt 2023",
    readTime: "6 Menit Baca",
    image: "/images/images_unsplash_com/2669170ea6aef58c.jpg"
  },
  {
    id: "article-4",
    title: "Behind The Scene Pemotretan Frame Studio",
    excerpt: "Mengintip proses kreatif di balik layar tim Frame Studio dalam menghasilkan karya visual memukau.",
    category: "Wisuda",
    date: "02 Okt 2023",
    readTime: "7 Menit Baca",
    image: "/images/images_unsplash_com/8c849eaf12147b51.jpg"
  },
  {
    id: "article-5",
    title: "Teknik Lighting Sederhana Untuk Portrait",
    excerpt: "Memahami dasar-dasar pencahayaan untuk menghasilkan foto portrait yang dramatis dan berkarakter.",
    category: "Portrait",
    date: "28 Sep 2023",
    readTime: "5 Menit Baca",
    image: "/images/images_unsplash_com/1657bbb2189c09f2.jpg"
  },
  {
    id: "article-6",
    title: "Inspirasi Tema Foto Keluarga Klasik",
    excerpt: "Ide dan tema klasik yang tak lekang oleh waktu untuk sesi foto keluarga besar Anda.",
    category: "Family",
    date: "25 Sep 2023",
    readTime: "4 Menit Baca",
    image: "/images/images_unsplash_com/4c3f278ea3f786f7.jpg"
  },
  {
    id: "article-7",
    title: "Tips Jitu Foto Produk UMKM",
    excerpt: "Tingkatkan nilai jual produk Anda dengan teknik foto sederhana menggunakan pencahayaan alami.",
    category: "Product",
    date: "20 Sep 2023",
    readTime: "5 Menit Baca",
    image: "/images/images_unsplash_com/236ccf150c9a5406.jpg"
  },
  {
    id: "article-8",
    title: "Pentingnya Color Grading dalam Fotografi",
    excerpt: "Bagaimana proses color grading memberikan nyawa dan mood pada setiap hasil jepretan kamera.",
    category: "Editing",
    date: "15 Sep 2023",
    readTime: "6 Menit Baca",
    image: "/images/images_unsplash_com/0342e74e8be9e10d.jpg"
  },
  {
    id: "article-9",
    title: "Ide Konsep Wedding yang Elegan",
    excerpt: "Inspirasi konsep pemotretan wedding yang hangat, elegan, dan tetap terasa personal.",
    category: "Wedding",
    date: "12 Sep 2023",
    readTime: "4 Menit Baca",
    image: "/images/images_unsplash_com/27360925b3244ea2.jpg"
  },
  {
    id: "article-10",
    title: "Tips Memilih Pose Foto Wisuda",
    excerpt: "Pilihan pose sederhana untuk membuat sesi foto wisuda terasa lebih santai dan berkesan.",
    category: "Wisuda",
    date: "09 Sep 2023",
    readTime: "3 Menit Baca",
    image: "/images/images_unsplash_com/170ee46c8e066827.jpg"
  },
  {
    id: "article-11",
    title: "Cara Memilih Outfit untuk Foto Keluarga",
    excerpt: "Panduan menyelaraskan warna dan gaya outfit agar foto keluarga terlihat rapi tanpa terasa seragam.",
    category: "Family",
    date: "06 Sep 2023",
    readTime: "4 Menit Baca",
    image: "/images/images_unsplash_com/79d222bbe6a23679.jpg"
  },
  {
    id: "article-12",
    title: "Background Foto Produk yang Menarik",
    excerpt: "Pilih background yang membantu produk tampil jelas dan menarik untuk kebutuhan katalog maupun media sosial.",
    category: "Product",
    date: "03 Sep 2023",
    readTime: "4 Menit Baca",
    image: "/images/images_unsplash_com/f159efdb2cbbefd2.jpg"
  },
  {
    id: "article-13",
    title: "Tips Mendapatkan Foto dengan Pencahayaan Natural",
    excerpt: "Manfaatkan arah dan waktu datangnya cahaya alami untuk menghasilkan portrait yang lembut dan hidup.",
    category: "Portrait",
    date: "01 Sep 2023",
    readTime: "5 Menit Baca",
    image: "/images/images_unsplash_com/02e543d2a9fad1ae.jpg"
  },
  {
    id: "article-14",
    title: "Edit Foto agar Warna Tetap Natural",
    excerpt: "Langkah dasar menjaga warna kulit dan detail foto tetap natural saat melakukan proses editing.",
    category: "Editing",
    date: "28 Agu 2023",
    readTime: "5 Menit Baca",
    image: "/images/images_unsplash_com/67e8853492f64564.jpg"
  }
].map(article => ({ ...article, slug: generateSlug(article.title) }));

type PreviewArticle = [
  id: string,
  title: string,
  excerpt: string,
  category: string,
  date: string,
  readTime: string
];

const previewImagePool = [
  "/images/images_unsplash_com/f072dbd016bb3b99.jpg",
  "/images/images_unsplash_com/2e4485543b0f5ef3.jpg",
  "/images/images_unsplash_com/27360925b3244ea2.jpg",
  "/images/images_unsplash_com/b42f8e7b7562515f.jpg",
  "/images/images_unsplash_com/123ce3afd9884233.jpg",
  "/images/images_unsplash_com/c611c9bf06c73ef1.jpg",
  "/images/images_unsplash_com/262b0b6517751035.jpg",
  "/images/images_unsplash_com/5311c71025c172ac.jpg",
  "/images/images_unsplash_com/2669170ea6aef58c.jpg",
  "/images/images_unsplash_com/8c849eaf12147b51.jpg",
  "/images/images_unsplash_com/236ccf150c9a5406.jpg",
  "/images/images_unsplash_com/78bed80eb91c4e9f.jpg",
  "/images/images_unsplash_com/8d630391101595e5.jpg",
  "/images/images_unsplash_com/0342e74e8be9e10d.jpg",
  "/images/images_unsplash_com/9ba9085c7680a73e.jpg",
  "/images/images_unsplash_com/170ee46c8e066827.jpg",
  "/images/images_unsplash_com/05562f1d2e0d8dc3.jpg",
  "/images/images_unsplash_com/d8e2905802d62507.jpg",
  "/images/images_unsplash_com/4883feae4ae54a79.jpg",
  "/images/images_unsplash_com/65493cfb677d405c.jpg",
  "/images/images_unsplash_com/0bd5751d21e2f6c0.jpg",
  "/images/images_unsplash_com/da1e4489fba4c53f.jpg",
  "/images/images_unsplash_com/56d7a420e7e5af3e.jpg",
  "/images/images_unsplash_com/465df3a023290e74.jpg",
  "/images/images_unsplash_com/cba7c9fbc631c852.jpg",
  "/images/images_unsplash_com/2c81d1cb3721cda6.jpg",
  "/images/images_unsplash_com/b6ce0ea2a1bd654a.jpg",
  "/images/images_unsplash_com/65af38105bb0e321.jpg"
];

const additionalArticles: Article[] = ([
  ["article-15", "Tips Pose Wisuda yang Percaya Diri", "Referensi pose wisuda yang sederhana untuk menampilkan ekspresi percaya diri.", "Wisuda", "25 Agu 2023", "4 Menit Baca"],
  ["article-16", "Memilih Properti untuk Foto Wisuda", "Gunakan properti kecil yang bermakna untuk membuat foto wisuda terasa lebih personal.", "Wisuda", "22 Agu 2023", "3 Menit Baca"],
  ["article-17", "Warna Outfit yang Cocok untuk Foto Wisuda", "Panduan memilih warna pakaian agar tampak selaras dengan toga dan latar studio.", "Wisuda", "19 Agu 2023", "4 Menit Baca"],
  ["article-18", "Ide Foto Keluarga Setelah Wisuda", "Abadikan momen kelulusan bersama keluarga dengan konsep yang hangat dan natural.", "Wisuda", "16 Agu 2023", "5 Menit Baca"],
  ["article-62", "Foto Wisuda dengan Nuansa Formal", "Pilihan komposisi formal untuk mengabadikan pencapaian akademik dengan elegan.", "Wisuda", "13 Agu 2023", "4 Menit Baca"],
  ["article-19", "Tips Memilih Pose Foto Pernikahan yang Natural", "Pose sederhana untuk menangkap kedekatan pasangan tanpa terlihat kaku.", "Wedding", "13 Agu 2023", "4 Menit Baca"],
  ["article-20", "Momen Pernikahan yang Wajib Diabadikan", "Daftar momen penting yang sebaiknya tidak terlewat dalam dokumentasi wedding.", "Wedding", "10 Agu 2023", "5 Menit Baca"],
  ["article-21", "Tips Memilih Lokasi Foto Wedding", "Pertimbangkan cahaya, suasana, dan akses lokasi untuk sesi foto wedding yang nyaman.", "Wedding", "07 Agu 2023", "4 Menit Baca"],
  ["article-22", "Detail Dekorasi yang Mempercantik Foto Wedding", "Detail kecil dari dekorasi dapat menambah cerita dan karakter pada album pernikahan.", "Wedding", "04 Agu 2023", "3 Menit Baca"],
  ["article-23", "Panduan Foto Candid di Hari Pernikahan", "Cara menangkap emosi spontan dan momen hangat sepanjang acara pernikahan.", "Wedding", "01 Agu 2023", "5 Menit Baca"],
  ["article-24", "Inspirasi Foto Wedding Bernuansa Klasik", "Referensi gaya klasik untuk pasangan yang menyukai hasil foto elegan dan timeless.", "Wedding", "29 Jul 2023", "4 Menit Baca"],
  ["article-25", "Tips Memilih Konsep Foto Prewedding", "Tentukan konsep berdasarkan cerita hubungan dan karakter Anda sebagai pasangan.", "Prewedding", "26 Jul 2023", "4 Menit Baca"],
  ["article-26", "Ide Pose Prewedding Romantis", "Kumpulan pose ringan untuk menghasilkan foto pasangan yang intim dan natural.", "Prewedding", "23 Jul 2023", "3 Menit Baca"],
  ["article-27", "Memilih Lokasi Prewedding", "Kenali kelebihan lokasi indoor dan outdoor sebelum menentukan tempat pemotretan.", "Prewedding", "20 Jul 2023", "5 Menit Baca"],
  ["article-28", "Outfit Serasi untuk Sesi Prewedding", "Pilih warna dan tekstur pakaian yang saling melengkapi di depan kamera.", "Prewedding", "17 Jul 2023", "4 Menit Baca"],
  ["article-29", "Golden Hour untuk Foto Prewedding", "Manfaatkan cahaya sore untuk mendapatkan nuansa hangat dan lembut.", "Prewedding", "14 Jul 2023", "3 Menit Baca"],
  ["article-30", "Konsep Prewedding Minimalis di Studio", "Studio dapat menjadi pilihan praktis untuk konsep prewedding yang bersih dan modern.", "Prewedding", "11 Jul 2023", "4 Menit Baca"],
  ["article-31", "Membuat Moodboard Prewedding", "Susun referensi visual agar konsep dan komunikasi dengan fotografer lebih terarah.", "Prewedding", "08 Jul 2023", "5 Menit Baca"],
  ["article-32", "Tips Foto Prewedding Tanpa Terlihat Berpose", "Bangun interaksi kecil agar foto pasangan terasa lebih spontan.", "Prewedding", "05 Jul 2023", "4 Menit Baca"],
  ["article-33", "Memilih Aksesori untuk Foto Prewedding", "Aksesori yang tepat dapat memperkuat tema tanpa mengalihkan perhatian dari pasangan.", "Prewedding", "02 Jul 2023", "3 Menit Baca"],
  ["article-34", "Persiapan Makeup untuk Sesi Prewedding", "Persiapan makeup yang tepat membantu wajah tetap segar sepanjang sesi pemotretan.", "Prewedding", "29 Jun 2023", "4 Menit Baca"],
  ["article-35", "Ide Foto Keluarga di Dalam Studio", "Konsep studio yang terarah membuat seluruh anggota keluarga tampak kompak dan nyaman.", "Family", "26 Jun 2023", "4 Menit Baca"],
  ["article-36", "Tips Membuat Anak Nyaman di Depan Kamera", "Ciptakan suasana bermain agar ekspresi anak terlihat natural dalam foto keluarga.", "Family", "23 Jun 2023", "5 Menit Baca"],
  ["article-37", "Pose Keluarga Besar yang Rapi", "Atur posisi dan tinggi badan agar foto keluarga besar tetap seimbang.", "Family", "20 Jun 2023", "3 Menit Baca"],
  ["article-38", "Memilih Warna Outfit Keluarga", "Palet warna yang selaras membuat foto keluarga terlihat harmonis tanpa seragam.", "Family", "17 Jun 2023", "4 Menit Baca"],
  ["article-39", "Momen Spontan dalam Foto Keluarga", "Biarkan interaksi kecil menghidupkan sesi foto dan menghasilkan kenangan yang jujur.", "Family", "14 Jun 2023", "4 Menit Baca"],
  ["article-40", "Foto Keluarga untuk Perayaan Spesial", "Ide dokumentasi keluarga untuk ulang tahun, anniversary, dan perayaan penting lainnya.", "Family", "11 Jun 2023", "5 Menit Baca"],
  ["article-64", "Sesi Foto Keluarga di Hari Istimewa", "Abadikan kebersamaan keluarga dalam sesi foto yang hangat untuk dikenang bersama.", "Family", "08 Jun 2023", "4 Menit Baca"],
  ["article-41", "Komposisi Foto Produk untuk Katalog", "Atur ruang, sudut, dan keseimbangan objek agar katalog produk lebih mudah dipahami.", "Product", "08 Jun 2023", "4 Menit Baca"],
  ["article-42", "Tips Foto Produk dengan Cahaya Satu Arah", "Satu sumber cahaya dapat menghasilkan bayangan yang tegas dan tampilan produk yang menarik.", "Product", "05 Jun 2023", "5 Menit Baca"],
  ["article-43", "Styling Sederhana untuk Foto Produk", "Gunakan elemen pendukung secukupnya agar produk tetap menjadi fokus utama.", "Product", "02 Jun 2023", "3 Menit Baca"],
  ["article-44", "Foto Produk untuk Media Sosial", "Sesuaikan framing dan rasio gambar dengan kebutuhan konten media sosial.", "Product", "30 Mei 2023", "4 Menit Baca"],
  ["article-45", "Memilih Warna Background Produk", "Warna background yang tepat membantu produk terlihat jelas dan konsisten.", "Product", "27 Mei 2023", "3 Menit Baca"],
  ["article-46", "Detail Produk yang Perlu Ditonjolkan", "Tentukan detail utama yang harus terlihat agar calon pelanggan lebih yakin.", "Product", "24 Mei 2023", "4 Menit Baca"],
  ["article-47", "Teknik Foto Produk dari Sudut Atas", "Sudut atas cocok untuk menampilkan susunan produk dan komposisi flat lay.", "Product", "21 Mei 2023", "4 Menit Baca"],
  ["article-48", "Membangun Mood dalam Foto Portrait", "Pilih arah cahaya dan ekspresi untuk membentuk suasana portrait yang kuat.", "Portrait", "18 Mei 2023", "5 Menit Baca"],
  ["article-49", "Pose Portrait untuk Hasil yang Natural", "Gerakan kecil dan perubahan arah pandang dapat membuat portrait terasa lebih hidup.", "Portrait", "15 Mei 2023", "3 Menit Baca"],
  ["article-50", "Memilih Background untuk Foto Portrait", "Background yang sederhana membantu karakter subjek tampil lebih menonjol.", "Portrait", "12 Mei 2023", "4 Menit Baca"],
  ["article-51", "Tips Ekspresi Saat Sesi Portrait", "Bangun komunikasi yang nyaman agar ekspresi wajah terlihat tenang dan autentik.", "Portrait", "09 Mei 2023", "4 Menit Baca"],
  ["article-52", "Portrait dengan Cahaya Samping", "Cahaya samping memberi dimensi dan karakter pada hasil foto portrait.", "Portrait", "06 Mei 2023", "5 Menit Baca"],
  ["article-53", "Memilih Lensa untuk Foto Portrait", "Pahami karakter focal length sebelum memilih lensa untuk kebutuhan portrait.", "Portrait", "03 Mei 2023", "4 Menit Baca"],
  ["article-54", "Retouching Kulit yang Tetap Natural", "Retouching yang ringan dapat menjaga tekstur kulit sekaligus merapikan detail kecil.", "Portrait", "30 Apr 2023", "5 Menit Baca"],
  ["article-63", "Portrait dengan Ekspresi yang Kuat", "Arah pandang dan komunikasi yang tepat membantu menghasilkan portrait berkarakter.", "Portrait", "27 Apr 2023", "4 Menit Baca"],
  ["article-55", "Alur Kerja Editing Foto yang Efisien", "Susun urutan editing agar proses mengolah banyak foto tetap rapi dan konsisten.", "Editing", "27 Apr 2023", "5 Menit Baca"],
  ["article-56", "Menjaga Konsistensi Warna di Satu Album", "Gunakan acuan warna yang sama agar seluruh foto dalam album terasa menyatu.", "Editing", "24 Apr 2023", "4 Menit Baca"],
  ["article-57", "Dasar Crop dan Komposisi Saat Editing", "Crop yang tepat dapat memperkuat fokus dan memperbaiki keseimbangan komposisi.", "Editing", "21 Apr 2023", "3 Menit Baca"],
  ["article-58", "Mengatur Kontras Foto dengan Bijak", "Kontras yang terukur membantu detail foto terlihat tanpa membuat hasil terlalu keras.", "Editing", "18 Apr 2023", "4 Menit Baca"],
  ["article-59", "Menyimpan Preset Editing untuk Workflow", "Preset membantu mempercepat proses tanpa menghilangkan penyesuaian pada tiap foto.", "Editing", "15 Apr 2023", "4 Menit Baca"],
  ["article-60", "Mengoreksi White Balance Foto", "Koreksi white balance membuat warna kulit dan suasana foto kembali terlihat natural.", "Editing", "12 Apr 2023", "3 Menit Baca"],
  ["article-61", "Export Foto untuk Web dan Cetak", "Pilih ukuran dan format export yang sesuai dengan tujuan penggunaan foto.", "Editing", "09 Apr 2023", "4 Menit Baca"]
] as PreviewArticle[]).map(([id, title, excerpt, category, date, readTime], index) => ({
  id,
  title,
  excerpt,
  category,
  date,
  readTime,
  image: previewImagePool[index % previewImagePool.length],
  slug: generateSlug(title)
}));

export const allArticles: Article[] = [featuredArticle, ...articles, ...additionalArticles];
export const popularArticles = allArticles.slice(0, 3);
export const tags = ["Photography", "Tips", "Tutorial", "Inspiration", "Gear", "Studio", "Lighting", "Posing"];
