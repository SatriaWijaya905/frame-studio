"use client";

import React from 'react';
import { motion } from 'framer-motion';
import SettingsPanel from '@/components/dashboard/settings/SettingsPanel';

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-8 pb-16">
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <h1 className="text-2xl font-bold text-[#111827] sm:text-3xl">Pengaturan</h1>
        <p className="mt-1 text-sm text-[#6B7280]">Kelola informasi akun dan keamanan Anda.</p>
      </motion.div>

      <SettingsPanel />
    </div>
  );
}
