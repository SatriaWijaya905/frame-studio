"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Camera, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useWebsiteSettings } from '@/hooks/useWebsiteSettings';

export default function AdminLoginForm() {
  const { login } = useAuth();
  const { settings: siteSettings, isLoading: isSettingsLoading } = useWebsiteSettings();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    // Gunakan Supabase Auth — role ditentukan dari database, bukan dari form
    const result = await login(formData.email, formData.password);

    if (!result.success) {
      setErrorMsg(result.error || 'Email atau password salah.');
      setLoading(false);
    }
    // Jika success, AuthContext akan redirect otomatis berdasarkan role dari database.
    // Jika role bukan admin_transaksi, akan diarahkan ke /dashboard (bukan /admin).
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="flex justify-center mb-8"
      >
        <div className="flex items-center justify-center gap-3 min-h-[48px]">
          {isSettingsLoading ? (
            <div className="h-12 w-[160px] shrink-0 animate-pulse bg-gray-200/70 rounded-xl" />
          ) : siteSettings.logo_url ? (
            <div className="relative h-12 w-[160px] shrink-0">
              <Image
                src={siteSettings.logo_url}
                alt={`${siteSettings.studio_name} logo`}
                fill
                className="object-contain"
                priority
              />
            </div>
          ) : (
            <>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111827]">
                <Camera className="w-5 h-5 text-[#D4AF37]" />
              </div>
              <span className="text-2xl font-bold tracking-tighter text-[#111827]">
                {siteSettings.studio_name}
              </span>
            </>
          )}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="bg-[#FFFFFF] rounded-[32px] p-8 sm:p-10 border border-[#E5E7EB] shadow-[0_4px_40px_-4px_rgba(0,0,0,0.02)]"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-3 py-1 text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase mb-4">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Panel
          </div>
          <h1 className="text-2xl font-bold text-[#111827] mb-3">Login Administrator</h1>
          <p className="text-sm text-[#6B7280] leading-relaxed">
            Silakan masuk menggunakan akun administrator Frame Studio.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[#111827]">Email</label>
            <Input
              type="email"
              placeholder="admin@framestudio.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="h-12 bg-[#FAFAFA] border-[#E5E7EB] rounded-xl focus-visible:ring-[#D4AF37]"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[#111827]">Password</label>
            <Input
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="h-12 bg-[#FAFAFA] border-[#E5E7EB] rounded-xl focus-visible:ring-[#D4AF37]"
              required
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-[#E5E7EB] text-[#111827] focus:ring-[#D4AF37]"
              />
              <span className="text-sm text-[#6B7280]">Ingat Saya</span>
            </label>

            <a href="#" className="text-sm font-medium text-[#111827] hover:text-[#D4AF37] transition-colors">
              Lupa Password?
            </a>
          </div>

          {/* Pesan error login */}
          {errorMsg && (
            <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {errorMsg}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-12 mt-4 bg-[#111827] text-white rounded-xl font-medium transition-shadow hover:bg-[#111827] hover:shadow-md disabled:opacity-60"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </Button>
        </form>

        <div className="mt-8 text-center text-sm text-[#6B7280]">
          Bukan administrator?{' '}
          <Link href="/login" className="font-semibold text-[#111827] hover:text-[#D4AF37] transition-colors">
            Login Customer
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
