"use client";

import React, { useEffect, useState } from 'react';
import { Camera, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

type Profile = {
  full_name: string | null;
  phone: string | null;
  role: string | null;
  avatar_url: string | null;
};

const inputClass =
  'w-full rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-3 text-sm text-[#111827] placeholder-[#9CA3AF] outline-none transition focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/20';
const labelClass = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6B7280]';

function initials(name: string) {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'FS';
}

function roleLabel(role: string) {
  return role === 'admin_transaksi' ? 'Admin Transaksi' : role === 'super_admin' ? 'Super Admin' : role || '-';
}

export default function AdminProfileSettings() {
  const { user, refreshUserProfile } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState('');
  const [form, setForm] = useState({ fullName: '', phone: '' });
  const [previewUrl, setPreviewUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [avatarColumnMissing, setAvatarColumnMissing] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true);
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
      if (authError || !authUser?.id) {
        setMessage({ type: 'error', text: 'Sesi login tidak valid atau sudah berakhir.' });
        setIsLoading(false);
        return;
      }

      setEmail(authUser.email || '');
      const profileResult = await supabase
        .from('profiles')
        .select('full_name, phone, role, avatar_url')
        .eq('id', authUser.id)
        .maybeSingle();
      let data = profileResult.data;

      if (profileResult.error) {
        const fallback = await supabase
          .from('profiles')
          .select('full_name, phone, role')
          .eq('id', authUser.id)
          .maybeSingle();
        if (fallback.error) {
          setMessage({ type: 'error', text: `Gagal mengambil profil: ${fallback.error.message}` });
          setIsLoading(false);
          return;
        }
        data = fallback.data ? { ...fallback.data, avatar_url: null } : null;
        setAvatarColumnMissing(true);
      }

      const nextProfile: Profile = data || {
        full_name: authUser.user_metadata?.full_name || authUser.user_metadata?.name || user?.name || '',
        phone: user?.phone || '',
        role: user?.role || null,
        avatar_url: user?.avatar_url || null,
      };
      setProfile(nextProfile);
      setForm({ fullName: nextProfile.full_name || '', phone: nextProfile.phone || '' });
      setPreviewUrl(nextProfile.avatar_url || '');
      setIsLoading(false);
    };

    void loadProfile();
  }, [user?.avatar_url, user?.name, user?.phone, user?.role]);

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fullName = form.fullName.trim();
    const phone = form.phone.trim();
    if (!fullName) {
      setMessage({ type: 'error', text: 'Nama lengkap wajib diisi.' });
      return;
    }
    if (!phone) {
      setMessage({ type: 'error', text: 'Nomor telepon wajib diisi.' });
      return;
    }

    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser?.id) {
      setMessage({ type: 'error', text: 'Sesi login tidak valid. Silakan login kembali.' });
      return;
    }
    setIsSaving(true);
    setMessage(null);
    const { error } = await supabase.from('profiles').update({
      full_name: fullName,
      phone,
      updated_at: new Date().toISOString(),
    }).eq('id', authUser.id);
    setIsSaving(false);

    if (error) {
      setMessage({ type: 'error', text: `Gagal menyimpan perubahan: ${error.message}` });
      return;
    }

    setProfile((current) => current ? { ...current, full_name: fullName, phone } : current);
    setMessage({ type: 'success', text: 'Perubahan berhasil disimpan.' });
    await refreshUserProfile();
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'File foto harus berupa gambar.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Ukuran foto maksimal 5 MB.' });
      return;
    }
    setPreviewUrl(URL.createObjectURL(file));

    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser?.id) {
      setMessage({ type: 'error', text: 'Sesi login tidak valid. Silakan login kembali.' });
      return;
    }
    if (avatarColumnMissing) {
      setMessage({ type: 'error', text: 'Kolom avatar_url belum tersedia di tabel profiles.' });
      return;
    }

    setIsUploading(true);
    setMessage(null);
    const extension = file.name.split('.').pop() || 'jpg';
    const objectPath = `${authUser.id}/${Date.now()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from('profile-photos').upload(objectPath, file, {
      upsert: false,
      cacheControl: '3600',
    });

    if (uploadError) {
      setIsUploading(false);
      setMessage({ type: 'error', text: `Gagal upload foto: ${uploadError.message}` });
      return;
    }

    const { data: publicUrlData } = supabase.storage.from('profile-photos').getPublicUrl(objectPath);
    const publicUrl = publicUrlData.publicUrl;
    const { error: profileError } = await supabase.from('profiles').update({
      avatar_url: publicUrl,
      updated_at: new Date().toISOString(),
    }).eq('id', authUser.id);
    setIsUploading(false);

    if (profileError) {
      setMessage({ type: 'error', text: `Foto terupload, tetapi gagal menyimpan profil: ${profileError.message}` });
      return;
    }

    setPreviewUrl(publicUrl);
    setProfile((current) => current ? { ...current, avatar_url: publicUrl } : current);
    setMessage({ type: 'success', text: 'Foto profil berhasil diperbarui.' });
    await refreshUserProfile();
  };

  if (isLoading) {
    return <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 text-center shadow-sm"><div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#111827] border-t-transparent" /><p className="mt-4 text-sm text-[#6B7280]">Memuat data profil...</p></div>;
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <form onSubmit={handleSave} className="space-y-6 lg:col-span-2">
        <section className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-[#111827]">Informasi Profil</h2>
          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#111827] text-2xl font-bold text-[#D4AF37]">
              {previewUrl ? <Image src={previewUrl} alt={form.fullName || 'Foto profil'} fill unoptimized className="object-cover" /> : initials(form.fullName || email)}
              {isUploading && <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs text-white">Mengupload...</div>}
            </div>
            <div>
              <p className="font-semibold text-[#111827]">Foto Profil</p>
              <p className="mt-1 text-sm text-[#6B7280]">JPG, PNG, atau WEBP. Maksimal 5 MB.</p>
              <label className="mt-3 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#111827] px-4 text-sm font-semibold text-[#111827] hover:bg-[#FAFAFA]">
                <Camera className="h-4 w-4" /> {isUploading ? 'Mengupload...' : 'Pilih Foto'}
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} disabled={isUploading} />
              </label>
            </div>
          </div>
        </section>

        <section className="space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
          {message && <div className={`rounded-xl border px-4 py-3 text-sm ${message.type === 'success' ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-600'}`}>{message.text}</div>}
          <div>
            <label htmlFor="admin-full-name" className={labelClass}>Nama Lengkap</label>
            <input id="admin-full-name" className={inputClass} value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} placeholder="Nama lengkap admin" />
          </div>
          <div>
            <label htmlFor="admin-email" className={labelClass}>Email</label>
            <input id="admin-email" className={`${inputClass} cursor-not-allowed bg-[#F3F4F6] text-[#6B7280]`} value={email} readOnly />
          </div>
          <div>
            <label htmlFor="admin-phone" className={labelClass}>Nomor WhatsApp / Telepon</label>
            <input id="admin-phone" type="tel" className={inputClass} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+62 8xx xxxx xxxx" />
          </div>
          <Button type="submit" disabled={isSaving} className="h-11 w-full rounded-xl sm:w-auto">{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</Button>
        </section>
      </form>

      <section className="h-fit space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-[#111827]">Informasi Akun</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3 rounded-xl bg-[#FAFAFA] p-3"><Mail className="h-4 w-4 text-[#6B7280]" /><div><p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Email akun</p><p className="text-sm font-semibold text-[#111827]">{email || '-'}</p></div></div>
          <div className="flex items-center gap-3 rounded-xl bg-[#FAFAFA] p-3"><ShieldCheck className="h-4 w-4 text-[#6B7280]" /><div><p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Role</p><p className="text-sm font-semibold text-[#111827]">{roleLabel(profile?.role || user?.role || '')}</p></div></div>
          <div className="flex items-center gap-3 rounded-xl bg-[#FAFAFA] p-3"><User className="h-4 w-4 text-[#6B7280]" /><div><p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Akses akun</p><p className="text-sm font-semibold text-[#111827]">Profil pribadi</p></div></div>
          <div className="flex items-center gap-3 rounded-xl bg-[#FAFAFA] p-3"><Phone className="h-4 w-4 text-[#6B7280]" /><div><p className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">Data yang dapat diubah</p><p className="text-sm font-semibold text-[#111827]">Nama, telepon, foto</p></div></div>
        </div>
      </section>
    </div>
  );
}