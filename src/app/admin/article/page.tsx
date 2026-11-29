import React from 'react';
import AdminArticleManager from '@/components/admin/article/AdminArticleManager';

export const metadata = {
  title: "Artikel | Admin Frame Studio",
  description: "Kelola artikel dan konten blog Frame Studio.",
};

export default function AdminArticlePage() {
  return <AdminArticleManager />;
}
