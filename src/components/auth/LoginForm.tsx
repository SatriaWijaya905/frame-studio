"use client";

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Camera } from 'lucide-react';
import SocialLogin from './SocialLogin';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { useWebsiteSettings } from '@/hooks/useWebsiteSettings';

export default function LoginForm() {
  const { login, user, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || undefined;
  // Pesan error dari Google OAuth callback (jika ada)
  const oauthError = searchParams.get('error') || '';
  const { settings: siteSettings, isLoading: isSettingsLoading } = useWebsiteSettings();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const isSubmittingRef = useRef(false);
  const hasRedirectedRef = useRef(false);

  useEffect(() => {
    if (isAuthLoading || loading || !user || isSubmittingRef.current || hasRedirectedRef.current) return;

    hasRedirectedRef.current = true;
    const destination = redirectTo || (
      user.role === 'admin_transaksi'
        ? '/admin'
        : user.role === 'super_admin'
          ? '/admin/super-admin'
          : '/dashboard'
    );
    router.replace(destination);
  }, [isAuthLoading, loading, redirectTo, router, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    isSubmittingRef.current = true;
    setLoading(true);
    setErrorMsg('');

    try {
      const result = await login(formData.email, formData.password, redirectTo);

      if (!result.success) {
        setErrorMsg(result.error || 'Email atau password salah, atau akun belum terdaftar.');
      } else {
        hasRedirectedRef.current = true;
      }
    } catch {
      setErrorMsg('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      isSubmittingRef.current = false;
      setLoading(false);
    }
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
              <Camera className="w-8 h-8 text-[#111827]" />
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
          <h1 className="text-2xl font-bold text-[#111827] mb-3">Selamat Datang</h1>
          <p className="text-sm text-[#6B7280] leading-relaxed">
            Masuk untuk mengelola reservasi, melihat galeri, dan memantau proses pemotretan Anda.
          </p>
        </div>

        {/* Pesan error dari Google OAuth callback */}
        {oauthError && (
          <div className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600 text-center">
            {decodeURIComponent(oauthError)}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[#111827]">Email</label>
            <Input 
              type="email" 
              placeholder="nama@email.com"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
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
              onChange={(e) => setFormData({...formData, password: e.target.value})}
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

        <SocialLogin redirectTo={redirectTo} />
      </motion.div>
    </div>
  );
}
