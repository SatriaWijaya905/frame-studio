"use client";

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LogOut, Mail, Phone, ShieldCheck, User, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

type ProfileSummary = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: string | null;
  created_at: string | null;
  updated_at: string | null;
};

function formatDate(value: string | null | undefined) {
  if (!value) return '-';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function Section({
  title,
  children,
  className = '',
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className={`rounded-2xl border bg-white p-6 shadow-sm ${className}`}
    >
      <h3 className="mb-5 text-sm font-bold text-[#111827] uppercase tracking-wide">{title}</h3>
      {children}
    </motion.div>
  );
}

export default function SettingsPanel() {
  const { logout } = useAuth();
  const [profile, setProfile] = useState<ProfileSummary | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadSettings = async () => {
      setIsLoading(true);
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();

      if (authError || !authUser?.id) {
        setError('Sesi login tidak valid atau sudah berakhir.');
        setIsLoading(false);
        return;
      }

      setAuthEmail(authUser.email || '');

      const { data, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, phone, role, created_at, updated_at')
        .eq('id', authUser.id)
        .maybeSingle();

      if (profileError) {
        setError('Gagal mengambil informasi akun.');
        setIsLoading(false);
        return;
      }

      setProfile(
        data || {
          id: authUser.id,
          full_name: authUser.user_metadata?.full_name || authUser.user_metadata?.name || '',
          phone: '',
          role: 'customer',
          created_at: null,
          updated_at: null,
        }
      );
      setIsLoading(false);
    };

    void loadSettings();
  }, []);

  return (
    <div className="space-y-6">
      <Section title="Informasi Akun" className="border-[#E5E7EB]">
        {isLoading ? (
          <div className="text-sm text-[#6B7280]">Memuat informasi akun...</div>
        ) : (
          <div className="space-y-3">
            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            ) : (
              <>
                <div className="flex items-start gap-3 rounded-xl bg-[#FAFAFA] px-4 py-3.5">
                  <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-white">
                    <User className="h-4 w-4 text-[#6B7280]" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Nama lengkap</p>
                    <p className="text-sm font-semibold text-[#111827]">{profile?.full_name || '-'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl bg-[#FAFAFA] px-4 py-3.5">
                  <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-white">
                    <Mail className="h-4 w-4 text-[#6B7280]" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Email akun</p>
                    <p className="text-sm font-semibold text-[#111827]">{authEmail || '-'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl bg-[#FAFAFA] px-4 py-3.5">
                  <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-white">
                    <Phone className="h-4 w-4 text-[#6B7280]" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Nomor HP</p>
                    <p className="text-sm font-semibold text-[#111827]">{profile?.phone || '-'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl bg-[#FAFAFA] px-4 py-3.5">
                  <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-white">
                    <ShieldCheck className="h-4 w-4 text-[#6B7280]" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Role</p>
                    <p className="text-sm font-semibold text-[#111827]">{profile?.role || 'customer'}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl bg-[#FAFAFA] px-4 py-3.5">
                  <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-white">
                    <CalendarDays className="h-4 w-4 text-[#6B7280]" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Akun dibuat</p>
                    <p className="text-sm font-semibold text-[#111827]">{formatDate(profile?.created_at)}</p>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </Section>

      <Section title="Keamanan" className="border-[#E5E7EB]">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={() => void logout()}
            className="h-11 gap-2 rounded-xl border-[#E5E7EB] text-sm font-semibold text-[#111827] hover:bg-[#FAFAFA]"
          >
            <LogOut className="h-4 w-4" />
            Keluar dari Akun
          </Button>
        </div>
      </Section>
    </div>
  );
}
