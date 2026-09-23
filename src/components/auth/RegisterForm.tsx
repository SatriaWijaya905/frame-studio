"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Camera } from 'lucide-react';
import SocialLogin from './SocialLogin';
import TermsDialog from './TermsDialog';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { useWebsiteSettings } from '@/hooks/useWebsiteSettings';

export default function RegisterForm() {
  const router = useRouter();
  const { settings: siteSettings, isLoading: isSettingsLoading } = useWebsiteSettings();
  const [formData, setFormData] = useState({ 
    name: '',
    email: '', 
    whatsapp: '',
    password: '',
    confirmPassword: ''
  });
  const [agreed, setAgreed] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // ── Validasi ──────────────────────────────────────────────
    if (!formData.name.trim()) {
      setErrorMsg('Nama tidak boleh kosong.');
      return;
    }
    if (!formData.email.trim()) {
      setErrorMsg('Email tidak boleh kosong.');
      return;
    }
    if (!formData.whatsapp.trim()) {
      setErrorMsg('Nomor WhatsApp tidak boleh kosong.');
      return;
    }
    if (formData.password.length < 6) {
      setErrorMsg('Password minimal 6 karakter.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }
    if (!agreed) {
      setErrorMsg('Anda harus menyetujui Syarat & Ketentuan sebelum mendaftar.');
      return;
    }

    setLoading(true);

    // ── 1. Daftarkan akun ke Supabase Auth ────────────────────
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: formData.email.trim(),
      password: formData.password,
      options: {
        data: {
          full_name: formData.name.trim(),
        },
      },
    });

    if (signUpError) {
      setErrorMsg(signUpError.message || 'Gagal mendaftarkan akun.');
      setLoading(false);
      return;
    }

    // ── 2. Buat record baru di tabel profiles ──────────────────
    if (data?.user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          full_name: formData.name.trim(),
          phone: formData.whatsapp.trim(),
          role: 'customer',
        });

      if (profileError) {
        console.error('Gagal membuat profil:', profileError);
      }
    }

    setSuccessMsg('Akun berhasil dibuat! Mengalihkan ke halaman login...');
    setLoading(false);

    // Arahkan ke halaman login setelah 2 detik
    setTimeout(() => {
      router.push('/login');
    }, 2000);
  };

  return (
    <div className="w-full max-w-md mx-auto my-0">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="flex justify-center mb-4 lg:mb-6"
      >
        <div className="flex items-center justify-center gap-3 min-h-[40px]">
          {isSettingsLoading ? (
            <div className="h-10 w-[140px] shrink-0 animate-pulse bg-gray-200/70 rounded-xl" />
          ) : siteSettings?.logo_url ? (
            <div className="relative h-10 w-[140px] shrink-0">
              <Image
                src={siteSettings.logo_url}
                alt={`${siteSettings.studio_name || 'Studio'} logo`}
                fill
                className="object-contain"
                priority
              />
            </div>
          ) : (
            <>
              <Camera className="w-7 h-7 text-[#111827]" />
              <span className="text-xl font-bold tracking-tighter text-[#111827]">
                {siteSettings?.studio_name || 'Frame Studio'}
              </span>
            </>
          )}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="bg-[#FFFFFF] rounded-[24px] lg:rounded-[32px] p-6 sm:p-8 border border-[#E5E7EB] shadow-[0_4px_40px_-4px_rgba(0,0,0,0.02)]"
      >
        <div className="text-center mb-6">
          <h1 className="text-xl lg:text-2xl font-bold text-[#111827] mb-2">Buat Akun Baru</h1>
          <p className="text-sm text-[#6B7280] leading-relaxed">
            Daftar untuk mulai melakukan reservasi sesi fotografi, melihat galeri pribadi, dan memantau status pemotretan Anda.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1">
            <label className="text-sm font-medium text-[#111827]">Nama Lengkap</label>
            <Input 
              type="text" 
              placeholder="John Doe"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="h-10 lg:h-11 bg-[#FAFAFA] border-[#E5E7EB] rounded-xl focus-visible:ring-[#D4AF37]"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-[#111827]">Email</label>
            <Input 
              type="email" 
              placeholder="nama@email.com"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="h-10 lg:h-11 bg-[#FAFAFA] border-[#E5E7EB] rounded-xl focus-visible:ring-[#D4AF37]"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-[#111827]">Nomor WhatsApp</label>
            <Input 
              type="tel" 
              placeholder="+62 812..."
              value={formData.whatsapp}
              onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
              className="h-10 lg:h-11 bg-[#FAFAFA] border-[#E5E7EB] rounded-xl focus-visible:ring-[#D4AF37]"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-[#111827]">Password</label>
            <Input 
              type="password" 
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="h-10 lg:h-11 bg-[#FAFAFA] border-[#E5E7EB] rounded-xl focus-visible:ring-[#D4AF37]"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-[#111827]">Konfirmasi Password</label>
            <Input 
              type="password" 
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              className="h-10 lg:h-11 bg-[#FAFAFA] border-[#E5E7EB] rounded-xl focus-visible:ring-[#D4AF37]"
              required
            />
          </div>

          <div className="flex items-start gap-3 pt-1">
            <input 
              id="terms-agreement-checkbox"
              type="checkbox" 
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded border-[#E5E7EB] text-[#111827] focus:ring-[#D4AF37] cursor-pointer shrink-0"
            />
            <div className="text-sm text-[#6B7280] leading-relaxed">
              <label htmlFor="terms-agreement-checkbox" className="cursor-pointer hover:text-[#111827] transition-colors">
                Saya menyetujui{' '}
              </label>
              <button
                type="button"
                onClick={() => setIsTermsOpen(true)}
                className="font-medium text-[#111827] underline underline-offset-4 hover:text-[#D4AF37] transition-colors cursor-pointer"
              >
                Syarat &amp; Ketentuan
              </button>
            </div>
          </div>

          {/* Pesan error */}
          {errorMsg && (
            <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-2 text-sm font-medium text-red-600">
              {errorMsg}
            </div>
          )}

          {/* Pesan sukses */}
          {successMsg && (
            <div className="rounded-xl border border-green-100 bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
              {successMsg}
            </div>
          )}

          <Button 
            type="submit" 
            disabled={loading || !!successMsg}
            className="w-full h-11 mt-3 bg-[#111827] text-white rounded-xl font-medium transition-shadow hover:bg-[#111827] hover:shadow-md disabled:opacity-60"
          >
            {loading ? 'Memproses...' : 'Daftar'}
          </Button>
        </form>

        <SocialLogin mode="register" />

        {/* Modal Dialog Syarat & Ketentuan */}
        <TermsDialog open={isTermsOpen} onOpenChange={setIsTermsOpen} />
      </motion.div>
    </div>
  );
}
