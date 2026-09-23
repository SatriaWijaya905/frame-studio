

import Hero from "@/components/contact/Hero";
import ContactInfo from "@/components/contact/ContactInfo";
import ContactForm from "@/components/contact/ContactForm";
import MapSection from "@/components/contact/MapSection";
import FAQ from "@/components/contact/FAQ";
import CTA from "@/components/contact/CTA";

export const metadata = {
  title: "Kontak | Frame Studio",
  description: "Hubungi Frame Studio untuk konsultasi, informasi paket, atau melakukan reservasi sesi fotografi.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#FAFAFA] flex flex-col w-full overflow-hidden">
      <Hero />
      <ContactInfo />
      <ContactForm />
      <MapSection />
      <FAQ />
      <CTA />
    </main>
  );
}
