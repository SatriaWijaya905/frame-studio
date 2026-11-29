"use client";

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { ShieldAlert, User, MoreVertical, CalendarClock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CustomerProfile {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: string | null;
  created_at: string | null;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Terjadi kesalahan.';
}

export default function AdminCustomerPage() {
  const [profiles, setProfiles] = useState<CustomerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    supabase
      .from('profiles')
      .select('id, full_name, phone, role, created_at')
      .order('created_at', { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (active) {
          if (fetchError) {
            setError(fetchError.message || 'Gagal mengambil data user.');
          } else {
            setProfiles(data ?? []);
          }
          setLoading(false);
        }
      });
    return () => { active = false; };
  }, []);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId);
      
      if (updateError) throw updateError;
      
      setProfiles((current) => current.map((profile) => profile.id === userId ? { ...profile, role: newRole } : profile));
      alert(`Role berhasil diubah menjadi ${newRole}.`);
    } catch (err: unknown) {
      alert(`Gagal mengubah role: ${errorMessage(err)}`);
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111827]">Manajemen User</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola data pelanggan dan hak akses sistem.</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl flex items-center gap-3">
          <ShieldAlert className="h-5 w-5" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">Nama Lengkap</th>
                <th className="px-6 py-4">No. WhatsApp</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Bergabung Pada</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <div className="h-6 w-6 border-2 border-gray-300 border-t-[#D4AF37] rounded-full animate-spin" />
                      Memuat data user...
                    </div>
                  </td>
                </tr>
              ) : profiles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    Belum ada data user.
                  </td>
                </tr>
              ) : (
                profiles.map((profile) => (
                  <tr key={profile.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-gray-100 flex items-center justify-center">
                          <User className="h-4 w-4 text-gray-500" />
                        </div>
                        <span className="font-medium text-gray-900">{profile.full_name || 'Tanpa Nama'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {profile.phone || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={profile.role || 'customer'}
                        onChange={(e) => handleRoleChange(profile.id, e.target.value)}
                        className={`text-xs font-semibold rounded-full px-3 py-1 outline-none border transition-colors cursor-pointer appearance-none ${
                          profile.role === 'super_admin' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                          profile.role === 'admin_transaksi' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          'bg-gray-50 text-gray-700 border-gray-200'
                        }`}
                      >
                        <option value="customer">Customer</option>
                        <option value="admin_transaksi">Admin Transaksi</option>
                        <option value="super_admin">Super Admin</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      <div className="flex items-center gap-2">
                        <CalendarClock className="h-4 w-4 opacity-70" />
                        {formatDate(profile.created_at)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="outline" size="sm" className="h-8 w-8 p-0 rounded-lg text-gray-400 hover:text-gray-900">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
