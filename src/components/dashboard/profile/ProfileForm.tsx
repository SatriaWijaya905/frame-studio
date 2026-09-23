"use client";

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, User, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

type ProfileRecord = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: string | null;
  created_at: string | null;
  updated_at: string | null;
  avatar_url?: string | null;
};

const inputClass =
  'w-full rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-3 text-sm text-[#111827] placeholder-[#9CA3AF] outline-none transition focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/20';

const labelClass = 'block mb-1.5 text-xs font-semibold text-[#6B7280] uppercase tracking-wide';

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

function getInitials(name: string | null | undefined) {
  const safeName = (name || 'FS').trim();
  if (!safeName) return 'FS';

  return safeName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase() || 'FS';
}

function InfoCard({ profile, email }: { profile: ProfileRecord | null; email: string }) {
  const rows = [
    { label: 'Email akun', value: email || '-', icon: Mail },
    { label: 'Dibuat', value: formatDate(profile?.created_at), icon: CalendarDays },
    { label: 'Terakhir diperbarui', value: formatDate(profile?.updated_at), icon: User },
  ];

  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm space-y-5">
      <h3 className="text-sm font-bold text-[#111827]">Informasi Akun</h3>

      <div className="space-y-3">
        {rows.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-start gap-3 rounded-xl bg-[#FAFAFA] px-3 py-2.5">
            <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-white">
              <Icon className="h-4 w-4 text-[#6B7280]" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">{label}</span>
              <span className="text-sm font-semibold text-[#111827]">{value}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProfileForm() {
  const { refreshUserProfile } = useAuth();
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [avatarColumnMissing, setAvatarColumnMissing] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const getCurrentUser = async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user?.id) {
      return null;
    }

    return user;
  };

  const loadProfile = async () => {
    setIsLoading(true);
    setError('');
    setSuccessMessage('');

    const authUser = await getCurrentUser();
    if (!authUser) {
      setError('Sesi login tidak valid atau sudah berakhir.');
      setIsLoading(false);
      return;
    }

    setAuthEmail(authUser.email || '');

    const { data, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name, phone, role, created_at, updated_at, avatar_url')
      .eq('id', authUser.id)
      .maybeSingle();

    if (profileError) {
      setAvatarColumnMissing(true);

      const fallback = await supabase
        .from('profiles')
        .select('id, full_name, phone, role, created_at, updated_at')
        .eq('id', authUser.id)
        .maybeSingle();

      const nextProfile = fallback.data || {
        id: authUser.id,
        full_name: authUser.user_metadata?.full_name || authUser.user_metadata?.name || '',
        phone: '',
        role: 'customer',
        created_at: null,
        updated_at: null,
      };

      setProfile(nextProfile);
      setAvatarUrl('');
      setIsLoading(false);
      return;
    }

    const nextProfile = data || {
      id: authUser.id,
      full_name: authUser.user_metadata?.full_name || authUser.user_metadata?.name || '',
      phone: '',
      role: 'customer',
      created_at: null,
      updated_at: null,
      avatar_url: null,
    };

    setAvatarColumnMissing(false);
    setProfile(nextProfile);
    setAvatarUrl(nextProfile.avatar_url || '');
    setForm({
      fullName: nextProfile.full_name || '',
      phone: nextProfile.phone || '',
    });
    setIsDirty(false);
    setIsLoading(false);
  };

  const [form, setForm] = useState({ fullName: '', phone: '' });

  useEffect(() => {
    void loadProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    const hasChanged =
      (nextForm.fullName || '').trim() !== (profile?.full_name || '').trim() ||
      (nextForm.phone || '').trim() !== (profile?.phone || '').trim();
    setIsDirty(hasChanged);
    setError('');
    setSuccessMessage('');
  };

  const handleReset = () => {
    setForm({
      fullName: profile?.full_name || '',
      phone: profile?.phone || '',
    });
    setIsDirty(false);
    setError('');
    setSuccessMessage('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const authUser = await getCurrentUser();
    if (!authUser) {
      setError('Anda harus login untuk memperbarui profil.');
      return;
    }

    const fullName = form.fullName.trim();
    const phone = form.phone.trim();

    if (!fullName) {
      setError('Nama lengkap tidak boleh kosong.');
      return;
    }

    if (!phone) {
      setError('Nomor HP tidak boleh kosong.');
      return;
    }

    setIsSaving(true);
    setIsDirty(false);
    setError('');
    setSuccessMessage('');

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        phone,
        updated_at: new Date().toISOString(),
      })
      .eq('id', authUser.id);

    setIsSaving(false);

    if (updateError) {
      setError(`Gagal menyimpan profil: ${updateError.message}`);
      setIsDirty(true);
      return;
    }

    setSuccessMessage('Perubahan berhasil disimpan.');
    await refreshUserProfile();
    await loadProfile();
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('File yang dipilih harus berupa gambar.');
      event.target.value = '';
      return;
    }

    const authUser = await getCurrentUser();
    if (!authUser) {
      setError('Sesi login tidak valid. Silakan login kembali.');
      event.target.value = '';
      return;
    }

    if (avatarColumnMissing) {
      setError('Kolom avatar_url belum ada di tabel profiles. Jalankan SQL migration yang disediakan terlebih dahulu.');
      event.target.value = '';
      return;
    }

    setIsUploading(true);
    setError('');
    setSuccessMessage('');

    const extension = file.name.split('.').pop() || 'png';
    const objectPath = `${authUser.id}/${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from('profile-photos')
      .upload(objectPath, file, {
        upsert: false,
        cacheControl: '3600',
      });

    if (uploadError) {
      setError(`Gagal upload foto: ${uploadError.message}. Pastikan bucket profile-photos sudah dibuat.`);
      setIsUploading(false);
      event.target.value = '';
      return;
    }

    const { data: publicUrlData } = supabase.storage.from('profile-photos').getPublicUrl(objectPath);
    const publicUrl = publicUrlData?.publicUrl;

    if (!publicUrl) {
      setError('URL foto profil tidak terbentuk.');
      setIsUploading(false);
      event.target.value = '';
      return;
    }

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        avatar_url: publicUrl,
        updated_at: new Date().toISOString(),
      })
      .eq('id', authUser.id);

    setIsUploading(false);
    event.target.value = '';

    if (updateError) {
      setError(`Gagal menyimpan foto profil: ${updateError.message}. Pastikan kolom avatar_url sudah dibuat di tabel profiles.`);
      return;
    }

    setAvatarUrl(publicUrl);
    setSuccessMessage('Foto profil berhasil diperbarui.');
    await refreshUserProfile();
    await loadProfile();
  };

  const handleRemovePhoto = async () => {
    if (!avatarUrl) return;

    const authUser = await getCurrentUser();
    if (!authUser) {
      setError('Sesi login tidak valid. Silakan login kembali.');
      return;
    }

    if (avatarColumnMissing) {
      setError('Kolom avatar_url belum ada di tabel profiles. Jalankan migration yang disediakan terlebih dahulu.');
      return;
    }

    setIsDeletingPhoto(true);
    setError('');
    setSuccessMessage('');

    try {
      const url = new URL(avatarUrl);
      const pathParts = url.pathname.split('/object/public/profile-photos/');
      const storagePath = pathParts[1];

      if (storagePath) {
        await supabase.storage.from('profile-photos').remove([decodeURIComponent(storagePath)]);
      }
    } catch {
      // ignore path parse issues and continue to clear database value
    }

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        avatar_url: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', authUser.id);

    setIsDeletingPhoto(false);

    if (updateError) {
      setError(`Gagal menghapus foto profil: ${updateError.message}`);
      return;
    }

    setAvatarUrl('');
    setSuccessMessage('Foto profil berhasil dihapus.');
    await refreshUserProfile();
    await loadProfile();
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#111827] border-t-transparent" />
        <p className="mt-4 text-sm text-[#6B7280]">Memuat data profil Anda...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-5">
            <div className="relative group">
              <label htmlFor="profile-photo-input" className="relative block cursor-pointer">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#111827] text-xl font-bold text-[#D4AF37] shadow-sm">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={profile?.full_name || 'Profile'} className="h-full w-full object-cover" />
                  ) : (
                    <span>{getInitials(profile?.full_name)}</span>
                  )}
                </div>
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-white">Ubah Foto</span>
                </div>
              </label>
              <input
                id="profile-photo-input"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
            </div>

            <div className="flex-1">
              <h3 className="text-base font-bold text-[#111827]">{profile?.full_name || 'User'}</h3>
              <p className="text-sm text-[#6B7280]">{authEmail || 'Email tidak tersedia'}</p>
              <div className="mt-3 flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('profile-photo-input')?.click()}
                  disabled={isUploading}
                  className="h-8 rounded-lg border-[#E5E7EB] px-4 text-xs font-semibold text-[#111827] hover:bg-[#FAFAFA] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isUploading ? 'Mengupload...' : 'Ubah Foto'}
                </Button>

                {avatarUrl && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleRemovePhoto}
                    disabled={isDeletingPhoto}
                    className="h-8 rounded-lg border-red-200 px-4 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isDeletingPhoto ? 'Menghapus...' : 'Hapus Foto'}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        <motion.form
          onSubmit={handleSave}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm space-y-5"
        >
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {successMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className={labelClass}>Nama Lengkap</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={form.fullName}
                onChange={handleChange}
                placeholder="Nama lengkap Anda"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>Email</label>
              <input
                id="email"
                name="email"
                type="email"
                value={authEmail}
                readOnly
                className={`${inputClass} cursor-not-allowed bg-[#F3F4F6] text-[#6B7280]`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="phone" className={labelClass}>Nomor HP</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="+62 8xx xxxx xxxx"
                className={inputClass}
              />
            </div>

            <div className="hidden sm:block" aria-hidden="true" />
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              className="h-11 rounded-xl border-[#E5E7EB] px-6 text-sm font-semibold text-[#6B7280] hover:bg-[#FAFAFA]"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isSaving || !isDirty}
              className="h-11 rounded-xl bg-[#111827] px-6 text-sm font-semibold text-white hover:bg-[#111827]/90 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </div>
        </motion.form>
      </div>

      <div className="space-y-6">
        <InfoCard profile={profile} email={authEmail} />
      </div>
    </div>
  );
}
