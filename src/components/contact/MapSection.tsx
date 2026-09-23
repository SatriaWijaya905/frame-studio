"use client";

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { MapPin } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function MapSection() {
  const [studioName, setStudioName] = useState("Frame Studio");
  const [address, setAddress] = useState("Malang, Jawa Timur, Indonesia");
  const [mapsUrl, setMapsUrl] = useState("https://www.google.com/maps?q=Malang%2C%20Jawa%20Timur%2C%20Indonesia");

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const { data, error } = await supabase
          .from("website_settings")
          .select("studio_name, studio_address, studio_city, studio_province, studio_country, maps_url")
          .eq("is_singleton", true)
          .maybeSingle();

        if (error) throw error;
        if (data) {
          if (data.studio_name) setStudioName(data.studio_name);
          
          const addrParts = [data.studio_address, data.studio_city, data.studio_province, data.studio_country].filter(Boolean);
          if (addrParts.length > 0) {
            setAddress(addrParts.join(", "));
          }

          if (data.maps_url) {
            setMapsUrl(data.maps_url);
          }
        }
      } catch (err) {
        console.error("Gagal memuat data lokasi:", err);
      }
    };

    fetchLocation();
  }, []);

  const embedUrl = mapsUrl.includes("output=embed")
    ? mapsUrl
    : mapsUrl.includes("?")
    ? `${mapsUrl}&output=embed`
    : `${mapsUrl}?output=embed`;

  return (
    <section className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl font-bold text-[#111827] mb-4">Lokasi Kami</h2>
          <p className="text-[#6B7280] max-w-2xl mx-auto">
            Kunjungi studio kami untuk melihat langsung hasil karya kami atau berkonsultasi mengenai kebutuhan fotografi Anda.
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white rounded-3xl p-4 shadow-[0_8px_30px_-4px_rgba(0,0,0,0.1)]"
        >
          <div className="relative w-full h-[400px] md:h-[500px] rounded-2xl overflow-hidden mb-4">
            <iframe 
              src={embedUrl}
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen={true} 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="Lokasi Frame Studio"
            ></iframe>
          </div>
          
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 px-4 py-2">
            <div className="flex items-center gap-3 text-[#111827]">
              <div className="w-10 h-10 rounded-full bg-[#FAFAFA] flex items-center justify-center">
                <MapPin className="w-5 h-5 text-[#D4AF37]" />
              </div>
              <div>
                <p className="font-semibold">{studioName}</p>
                <p className="text-sm text-[#6B7280]">{address}</p>
              </div>
            </div>
            <Button 
              className="w-full sm:w-auto bg-[#111827] hover:bg-[#111827]/90 text-white"
              onClick={() => window.open(mapsUrl, '_blank', 'noopener,noreferrer')}
            >
              Buka di Google Maps
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
