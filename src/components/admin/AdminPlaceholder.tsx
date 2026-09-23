"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AdminPlaceholderProps {
  title: string;
  subtitle: string;
  description?: string;
}

export default function AdminPlaceholder({
  title,
  subtitle,
  description,
}: AdminPlaceholderProps) {
  return (
    <div className="flex flex-col gap-8 pb-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <h1 className="text-2xl font-bold text-[#111827] sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-[#6B7280]">{subtitle}</p>
      </motion.div>

      {/* Empty State */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="rounded-3xl border border-dashed border-[#E5E7EB] bg-white py-20 px-6 text-center"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FAFAFA]">
          <Inbox className="h-8 w-8 text-[#D4AF37]" />
        </div>
        <h3 className="mt-6 text-lg font-bold text-[#111827]">Belum Ada Data</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#6B7280]">
          {description ?? `Halaman ${title} sedang dalam pengembangan. Data akan tersedia setelah fitur ini diaktifkan.`}
        </p>
        <Button className="mt-8 h-11 rounded-xl bg-[#111827] px-6 text-sm font-semibold text-white transition-shadow hover:bg-[#111827] hover:shadow-md">
          Segera Hadir
        </Button>
      </motion.div>
    </div>
  );
}
