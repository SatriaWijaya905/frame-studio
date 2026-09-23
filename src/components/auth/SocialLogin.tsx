"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface SocialLoginProps {
  mode?: 'login' | 'register';
  /** Path tujuan setelah Google login berhasil. Jika tidak diisi, diarahkan ke /dashboard */
  redirectTo?: string;
}

export default function SocialLogin({ mode = 'login', redirectTo }: SocialLoginProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleGoogleLogin = async () => {
    if (isLoading) return; // Cegah double-click
    setIsLoading(true);
    setErrorMsg('');

    try {
      // Tentukan callback URL dengan menyertakan ?next= untuk redirect setelah login
      const callbackBase = `${window.location.origin}/auth/callback`;
      const nextPath = redirectTo && redirectTo.startsWith('/') ? redirectTo : '/dashboard';
      const callbackUrl = `${callbackBase}?next=${encodeURIComponent(nextPath)}`;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: callbackUrl,
        },
      });

      if (error) {
        console.error('[SocialLogin] Google OAuth error:', error.message);
        setErrorMsg('Login dengan Google gagal. Silakan coba lagi.');
        setIsLoading(false);
      }
      // Jika berhasil, Supabase mengalihkan browser ke Google.
      // isLoading dibiarkan true agar tombol tetap disabled selama redirect.
    } catch (err) {
      console.error('[SocialLogin] Unexpected error:', err);
      setErrorMsg('Terjadi kesalahan. Silakan coba lagi.');
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4, ease: "easeOut" }}
      className={`flex flex-col items-center w-full ${mode === 'register' ? 'mt-4' : 'mt-6'}`}
    >
      <div className={`relative w-full flex items-center justify-center ${mode === 'register' ? 'mb-4' : 'mb-6'}`}>
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E5E7EB]"></div>
        </div>
        <div className="relative bg-white px-4 text-xs text-[#6B7280] font-medium tracking-wider">
          ATAU
        </div>
      </div>

      <Button
        id="btn-google-login"
        type="button"
        variant="outline"
        disabled={isLoading}
        onClick={handleGoogleLogin}
        className={`w-full ${mode === 'register' ? 'h-10' : 'h-12'} bg-white border-[#E5E7EB] text-[#111827] rounded-xl font-medium transition-shadow hover:bg-white hover:shadow-md hover:border-[#E5E7EB] flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed`}
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-[#111827] border-t-transparent rounded-full animate-spin" />
            Memproses...
          </>
        ) : (
          <>
            <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Lanjutkan dengan Google
          </>
        )}
      </Button>

      {/* Pesan error Google login */}
      {errorMsg && (
        <div className="mt-3 w-full rounded-xl border border-red-100 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 text-center">
          {errorMsg}
        </div>
      )}

      <div className={`${mode === 'register' ? 'mt-4' : 'mt-8'} text-sm text-[#6B7280]`}>
        {mode === 'login' ? (
          <>
            Belum punya akun?{' '}
            <Link href="/register" className="font-semibold text-[#111827] hover:text-[#D4AF37] transition-colors">
              Daftar Sekarang
            </Link>
          </>
        ) : (
          <>
            Sudah memiliki akun?{' '}
            <Link href="/login" className="font-semibold text-[#111827] hover:text-[#D4AF37] transition-colors">
              Masuk Sekarang
            </Link>
          </>
        )}
      </div>
    </motion.div>
  );
}
