import React from 'react';
import AdminPlaceholder from '@/components/admin/AdminPlaceholder';

export const metadata = {
  title: "Artikel | Admin Frame Studio",
  description: "Kelola artikel dan konten blog Frame Studio.",
};

export default function AdminArticlePage() {
  return (
    <AdminPlaceholder
      title="Artikel"
      subtitle="Kelola artikel dan konten blog Frame Studio."
      description="Halaman manajemen artikel sedang dalam pengembangan. Anda akan dapat menulis, mengedit, dan mempublikasikan artikel."
    />
  );
}
