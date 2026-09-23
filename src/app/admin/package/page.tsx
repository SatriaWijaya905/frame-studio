"use client";

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Package as PackageIcon, Edit2, Plus, X, Trash2, Check, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatIDR } from '@/services/packageService';

export default function AdminPackagePage() {
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form states
  const [formData, setFormData] = useState({
    title: '',
    price: '',
    duration: '',
    badge: '',
    is_active: true
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    setLoading(true);
    try {
      const { data, error: fetchError } = await supabase
        .from('packages')
        .select('*')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });
      
      if (fetchError) throw fetchError;
      setPackages(data || []);
    } catch (err: any) {
      setError(err.message || 'Gagal mengambil data paket.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (pkg?: any) => {
    if (pkg) {
      setEditingId(pkg.id);
      setFormData({
        title: pkg.title || '',
        price: pkg.price?.toString() || '',
        duration: pkg.duration || '',
        badge: pkg.badge || '',
        is_active: pkg.is_active
      });
    } else {
      setEditingId(null);
      setFormData({
        title: '',
        price: '',
        duration: '',
        badge: '',
        is_active: true
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        title: formData.title,
        price: parseInt(formData.price) || 0,
        duration: formData.duration,
        badge: formData.badge || null,
        is_active: formData.is_active
      };

      if (editingId) {
        // Update
        const { error: updateError } = await supabase
          .from('packages')
          .update(payload)
          .eq('id', editingId);
        if (updateError) throw updateError;
        alert('Paket berhasil diperbarui!');
      } else {
        // Insert
        const { error: insertError } = await supabase
          .from('packages')
          .insert(payload);
        if (insertError) throw insertError;
        alert('Paket berhasil ditambahkan!');
      }
      
      handleCloseModal();
      fetchPackages();
    } catch (err: any) {
      alert(`Gagal menyimpan paket: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      const { error: updateError } = await supabase
        .from('packages')
        .update({ is_active: !currentStatus })
        .eq('id', id);
      if (updateError) throw updateError;
      setPackages(packages.map(p => p.id === id ? { ...p, is_active: !currentStatus } : p));
    } catch (err: any) {
      alert(`Gagal mengubah status: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111827]">Manajemen Paket</h1>
          <p className="text-sm text-gray-500 mt-1">Kelola layanan fotografi dan harga.</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="bg-[#111827] text-white hover:bg-gray-800 gap-2">
          <Plus className="h-4 w-4" />
          Tambah Paket
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl flex items-center gap-3">
          <ShieldAlert className="h-5 w-5" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Tabel Paket */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
              <tr>
                <th className="px-6 py-4">Nama Paket</th>
                <th className="px-6 py-4">Harga</th>
                <th className="px-6 py-4">Durasi</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    Memuat data paket...
                  </td>
                </tr>
              ) : packages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    Belum ada data paket.
                  </td>
                </tr>
              ) : (
                packages.map((pkg) => (
                  <tr key={pkg.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-gray-100 flex items-center justify-center">
                          <PackageIcon className="h-4 w-4 text-gray-500" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{pkg.title}</p>
                          {pkg.badge && (
                            <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-[#D4AF37]/10 text-[#D4AF37]">
                              {pkg.badge}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-700">
                      {formatIDR(pkg.price)}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {pkg.duration || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleStatus(pkg.id, pkg.is_active)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                          pkg.is_active 
                            ? 'bg-green-50 text-green-700 hover:bg-green-100' 
                            : 'bg-red-50 text-red-700 hover:bg-red-100'
                        }`}
                      >
                        {pkg.is_active ? (
                          <><Check className="h-3 w-3" /> Aktif</>
                        ) : (
                          <><X className="h-3 w-3" /> Nonaktif</>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleOpenModal(pkg)}
                        className="h-8 w-8 p-0 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">
                {editingId ? 'Edit Paket' : 'Tambah Paket Baru'}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Paket</label>
                <input 
                  required
                  type="text" 
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:border-[#111827] focus:ring-1 focus:ring-[#111827] transition-all"
                  placeholder="Misal: Paket Prewedding Basic"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp)</label>
                <input 
                  required
                  type="number" 
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:border-[#111827] focus:ring-1 focus:ring-[#111827] transition-all"
                  placeholder="Misal: 1500000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Durasi</label>
                <input 
                  type="text" 
                  value={formData.duration}
                  onChange={(e) => setFormData({...formData, duration: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:border-[#111827] focus:ring-1 focus:ring-[#111827] transition-all"
                  placeholder="Misal: 2-3 Jam"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Badge (Opsional)</label>
                <input 
                  type="text" 
                  value={formData.badge}
                  onChange={(e) => setFormData({...formData, badge: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl outline-none focus:border-[#111827] focus:ring-1 focus:ring-[#111827] transition-all"
                  placeholder="Misal: BEST SELLER"
                />
              </div>
              
              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="checkbox" 
                  id="isActive"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                  className="rounded text-[#111827] focus:ring-[#111827]"
                />
                <label htmlFor="isActive" className="text-sm text-gray-700">Aktifkan paket ini</label>
              </div>

              <div className="pt-4 flex gap-3">
                <Button type="button" variant="outline" onClick={handleCloseModal} className="w-full rounded-xl">
                  Batal
                </Button>
                <Button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-[#111827] text-white hover:bg-gray-800">
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Paket'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
