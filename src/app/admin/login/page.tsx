import React from 'react';
import HeroLogin from '@/components/auth/HeroLogin';
import AdminLoginForm from '@/components/admin/AdminLoginForm';

export const metadata = {
  title: "Login Admin | Frame Studio",
  description: "Masuk ke panel administrasi Frame Studio.",
};

export default function AdminLoginPage() {
  return (
    <main className="min-h-screen bg-[#FAFAFA] flex w-full">
      <div className="flex w-full min-h-screen">
        {/* Kolom Kiri: Hero (Sembunyi di Mobile) */}
        <div className="hidden lg:block lg:w-1/2 relative">
          <HeroLogin />
        </div>

        {/* Kolom Kanan: Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
          <div className="w-full max-w-md">
            <AdminLoginForm />
          </div>
        </div>
      </div>
    </main>
  );
}

