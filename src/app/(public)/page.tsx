import Hero from "@/components/sections/Hero";
import Navbar from "@/components/layout/Navbar";
import WhyChooseUs from "@/components/sections/Why_choose_us";
import Services from "@/components/sections/Services";
import Gallery from "@/components/sections/Gallery";
import About from "@/components/sections/About";
import Pricing from "@/components/sections/Pricing";
import CTA from "@/components/contact/CTA";
import { getHomepageCatalog } from "@/services/packageService";

export const dynamic = "force-dynamic";

export default async function Home() {
  // Ambil katalog 24 paket aktif yang terorganisasi per 8 layanan dari Supabase
  const groups = await getHomepageCatalog();

  return (
    <main className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <Hero />
      <WhyChooseUs />
      <Services />
      <Gallery />
      <Pricing groups={groups} />
      <About />
      <CTA />
    </main>
  );
}
