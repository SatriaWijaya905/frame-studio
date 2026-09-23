"use client";

import { useState, useMemo } from "react";
import { GalleryCategory, GALLERY_ITEMS, GALLERY_CATEGORIES, FEATURED_ITEM } from "@/data/gallery-page";
import GalleryHero from "@/components/galeri/GalleryHero";
import GalleryFilter from "@/components/galeri/GalleryFilter";
import FeaturedGallery from "@/components/galeri/FeaturedGallery";
import MasonryGallery from "@/components/galeri/MasonryGallery";
import CTA from "@/components/contact/CTA";
import GalleryLightbox from "@/components/galeri/GalleryLightbox";

export default function GaleriPage() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("Semua");
  const [featuredLightboxOpen, setFeaturedLightboxOpen] = useState(false);

  // Category counts
  const counts = useMemo(() => {
    const result: Record<string, number> = {};
    GALLERY_CATEGORIES.forEach((cat) => {
      if (cat === "Semua") {
        result[cat] = GALLERY_ITEMS.length;
      } else {
        result[cat] = GALLERY_ITEMS.filter((item) => item.category === cat).length;
      }
    });
    return result;
  }, []);

  return (
    <>
      {/* 1. Hero with mosaic */}
      <GalleryHero />

      {/* 2. Sticky filter tabs */}
      <GalleryFilter
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        counts={counts}
      />

      {/* 3. Featured photo — only show on "Semua" tab */}
      {activeCategory === "Semua" && (
        <FeaturedGallery onImageClick={() => setFeaturedLightboxOpen(true)} />
      )}

      {/* 4. Masonry gallery */}
      <MasonryGallery
        items={GALLERY_ITEMS}
        activeCategory={activeCategory}
      />

      {/* 5. CTA */}
      <CTA />

      {/* Featured lightbox (separate from masonry lightbox) */}
      <GalleryLightbox
        items={[FEATURED_ITEM]}
        currentIndex={featuredLightboxOpen ? 0 : null}
        onClose={() => setFeaturedLightboxOpen(false)}
        onNavigate={() => {}}
      />
    </>
  );
}
