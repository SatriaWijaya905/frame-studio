import React from 'react';
import HeroRegister from '@/components/auth/HeroRegister';
import RegisterForm from '@/components/auth/RegisterForm';

export const metadata = {
  title: "Daftar | Frame Studio",
  description: "Buat akun Frame Studio Anda.",
};

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-[#FAFAFA] flex w-full">
      <div className="flex w-full min-h-screen">
        {/* Kolom Kiri: Hero (Sembunyi di Mobile) */}
        <div className="hidden lg:block lg:w-1/2 relative">
          <HeroRegister />
        </div>
        
        {/* Kolom Kanan: Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="w-full max-w-md">
            <RegisterForm />
          </div>
        </div>
      </div>
    </main>
  );
}
