import Hero from "@/components/sections/Hero";
import Navbar from "@/components/layout/Navbar";
import WhyChooseUs from "@/components/sections/Why_choose_us";
import Services from "@/components/sections/Services";
import Gallery from "@/components/sections/Gallery";
import About from "@/components/sections/About";
import Pricing from "@/components/sections/Pricing";
import CTA from "@/components/contact/CTA";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// Fitur pelengkap yang belum tersedia di database (tetap hardcoded sesuai desain).
// Item jumlah foto ("X Foto Edit Profesional") diambil dari kolom max_photos Supabase.
const BASE_FEATURES_BY_TITLE: Record<string, string[]> = {
  Basic: [
    "1 Sesi Studio",
    "1 Outfit",
    "Semua File Digital",
    "1 Cetak Foto 4R",
  ],
  Premium: [
    "2 Sesi Foto",
    "2 Outfit",
    "Semua File Digital HD",
    "2 Cetak Foto 10R",
    "Free Basic Retouch",
  ],
  Exclusive: [
    "Unlimited Session",
    "Unlimited Outfit",
    "Semua File Resolusi Tinggi",
    "Album Foto Eksklusif",
    "Cinematic Video 1 Menit",
    "Makeup & Hair Styling",
  ],
};

// Formatter harga Indonesia: 250000 -> "Rp 250.000"
const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);

// Bangun daftar fitur: sisipkan item jumlah foto dari DB di posisi yang sama
// dengan desain asli (index 2), tanpa mengubah urutan/desain card.
const buildFeatures = (title: string, maxPhotos: number) => {
  const base = BASE_FEATURES_BY_TITLE[title] ?? [];
  const photoItem = `${maxPhotos} Foto Edit Profesional`;
  const copy = [...base];
  copy.splice(2, 0, photoItem);
  return copy;
};

export default async function Home() {
  const { data: packages } = await supabase
    .from("packages")
    .select("*")
    .eq("is_active", true)
    .order("price", { ascending: true });

  const plans = (packages ?? []).map((pkg) => ({
    id: pkg.id,
    name: pkg.title,
    price: formatRupiah(pkg.price),
    duration: pkg.duration,
    description: pkg.description,
    features: buildFeatures(pkg.title, pkg.max_photos),
    highlighted: pkg.title === "Premium",
    badge: pkg.title === "Premium" ? "MOST POPULAR" : undefined,
  }));

  return (
    <main className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <Hero />
      <WhyChooseUs />
      <Services />
      <Gallery />
      <Pricing plans={plans} />
      <About />
      <CTA />
    </main>
  );
}
