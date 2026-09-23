"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

// Tipe role yang valid sesuai tabel profiles
export type UserRole = "customer" | "admin_transaksi" | "super_admin";

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar_url?: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  refreshUserProfile: () => Promise<void>;
  login: (
    email: string,
    password: string,
    redirectTo?: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Ambil id, full_name, phone, role, dan avatar_url dari tabel profiles. Fallback ke user_metadata atau email prefix. */
async function fetchUserProfile(
  userId: string,
  fallbackName: string
): Promise<{ id: string; name: string; role: UserRole; phone: string; avatar_url?: string | null }> {
  try {
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, phone, role, avatar_url")
      .eq("id", userId)
      .single();

    const name = data?.full_name || fallbackName;
    const role: UserRole = (data?.role as UserRole) || "customer";
    const phone = data?.phone || "";
    const id = data?.id || userId;
    return { id, name, role, phone, avatar_url: data?.avatar_url || null };
  } catch {
    return { id: userId, name: fallbackName, role: "customer", phone: "", avatar_url: null };
  }
}

async function hydrateAuthUser(session: { user: any } | null): Promise<AuthUser | null> {
  if (!session?.user) return null;

  const su = session.user;
  const fallbackName =
    su.user_metadata?.full_name ||
    su.user_metadata?.name ||
    su.email?.split("@")[0] ||
    "User";

  const { id: profileId, name, role, phone, avatar_url } = await fetchUserProfile(su.id, fallbackName);

  return {
    id: profileId,
    name,
    email: su.email || "",
    role,
    phone,
    avatar_url,
  };
}

/** Tentukan URL redirect berdasarkan role. */
function getRedirectByRole(role: UserRole): string {
  switch (role) {
    case "admin_transaksi":
      return "/admin";
    case "super_admin":
      return "/admin/super-admin";
    case "customer":
    default:
      return "/dashboard";
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const router = useRouter();

  const refreshUserProfile = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUser(await hydrateAuthUser(session));
  };

  useEffect(() => {
    // 1. Cek session aktif saat pertama kali load
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setUser(await hydrateAuthUser(session));
      setIsLoading(false);
    }).catch(() => setIsLoading(false));

    // 2. Dengarkan perubahan auth state (login/logout dari tab lain, dsb.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUser(await hydrateAuthUser(session));
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const login = async (
    email: string,
    password: string,
    redirectTo?: string
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      setIsLoading(false);
      return {
        success: false,
        error: "Email atau password salah, atau akun belum terdaftar.",
      };
    }

    // Ambil nama dan role dari tabel profiles (bukan dari email/input form)
    const su = data.user;
    const fallbackName =
      su.user_metadata?.full_name ||
      su.user_metadata?.name ||
      su.email?.split("@")[0] ||
      "User";
    const { id: profileId, name, role, phone, avatar_url } = await fetchUserProfile(su.id, fallbackName);

    setUser({ id: profileId, name, email: su.email || email, role, phone, avatar_url });
    setIsLoading(false);

    // Redirect berdasarkan role dari database — bukan dari email atau input form
    const destination = redirectTo || getRedirectByRole(role);
    router.push(destination);
    return { success: true };
  };

  const logout = async () => {
    await supabase.auth.signOut().catch(() => {});
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, isLoggedIn: !!user, isLoading, refreshUserProfile, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
