import React, { Suspense } from 'react';
import HeroLogin from '@/components/auth/HeroLogin';
import LoginForm from '@/components/auth/LoginForm';

export const metadata = {
  title: "Login | Frame Studio",
  description: "Masuk ke akun Frame Studio Anda.",
};

export default function LoginPage() {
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
            <Suspense fallback={<div className="text-center py-10">Loading...</div>}>
              <LoginForm />
            </Suspense>
            <div className="mt-[-1.5rem]">
               {/* Note: I will modify LoginForm to include SocialLogin inside the card.
                   For now I will use replace_file_content on LoginForm. */}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

