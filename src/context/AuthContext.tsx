"use client";

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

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

async function hydrateAuthUser(user: User | null): Promise<AuthUser | null> {
  if (!user) return null;

  const fallbackName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "User";

  const { id: profileId, name, role, phone, avatar_url } = await fetchUserProfile(user.id, fallbackName);

  return {
    id: profileId,
    name,
    email: user.email || "",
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
  const requestVersionRef = useRef(0);
  const authEventVersionRef = useRef(0);
  const latestSessionUserIdRef = useRef<string | null>(null);
  const hydratedUserIdRef = useRef<string | null>(null);
  const mountedRef = useRef(false);

  const applySessionUser = useCallback(async (sessionUser: User | null, requestVersion: number) => {
    if (!sessionUser) {
      if (!mountedRef.current || requestVersionRef.current !== requestVersion) return;
      latestSessionUserIdRef.current = null;
      hydratedUserIdRef.current = null;
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const nextUser = await hydrateAuthUser(sessionUser);
      if (!mountedRef.current || requestVersionRef.current !== requestVersion) return;
      latestSessionUserIdRef.current = sessionUser.id;
      hydratedUserIdRef.current = sessionUser.id;
      setUser(nextUser);
      setIsLoading(false);
    } catch (error) {
      console.error("[AuthContext] Failed to load authenticated user profile:", error);
      if (!mountedRef.current || requestVersionRef.current !== requestVersion) return;
      setIsLoading(false);
    }
  }, []);

  const refreshUserProfile = async () => {
    const requestVersion = ++requestVersionRef.current;
    const { data: { session } } = await supabase.auth.getSession();
    if (!mountedRef.current || requestVersionRef.current !== requestVersion) return;

    const sessionUser = session?.user ?? null;
    latestSessionUserIdRef.current = sessionUser?.id ?? null;
    if (sessionUser && hydratedUserIdRef.current !== sessionUser.id) {
      setUser(null);
      setIsLoading(true);
    }
    await applySessionUser(sessionUser, requestVersion);
  };

  useEffect(() => {
    mountedRef.current = true;
    const initialRequestVersion = ++requestVersionRef.current;

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mountedRef.current) return;

        const requestVersion = ++requestVersionRef.current;
        authEventVersionRef.current += 1;
        const sessionUser = session?.user ?? null;
        latestSessionUserIdRef.current = sessionUser?.id ?? null;

        if (!sessionUser) {
          hydratedUserIdRef.current = null;
          setUser(null);
          setIsLoading(false);
          return;
        }

        if (hydratedUserIdRef.current !== sessionUser.id) {
          setUser(null);
          setIsLoading(true);
        }

        window.setTimeout(() => {
          void applySessionUser(sessionUser, requestVersion);
        }, 0);
      }
    );

    void supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mountedRef.current || requestVersionRef.current !== initialRequestVersion) return;

      const sessionUser = session?.user ?? null;
      latestSessionUserIdRef.current = sessionUser?.id ?? null;
      if (sessionUser && hydratedUserIdRef.current !== sessionUser.id) {
        setUser(null);
        setIsLoading(true);
      }
      void applySessionUser(sessionUser, initialRequestVersion);
    }).catch((error: unknown) => {
      console.error("[AuthContext] Failed to initialize auth session:", error);
      if (!mountedRef.current || requestVersionRef.current !== initialRequestVersion) return;
      setIsLoading(false);
    });

    return () => {
      mountedRef.current = false;
      requestVersionRef.current += 1;
      subscription.unsubscribe();
    };
  }, [applySessionUser]);

  const login = async (
    email: string,
    password: string,
    redirectTo?: string
  ): Promise<{ success: boolean; error?: string }> => {
    const requestVersion = requestVersionRef.current;
    if (mountedRef.current) setIsLoading(true);

    const signInResult = await supabase.auth.signInWithPassword({
      email,
      password,
    }).catch((error: unknown) => {
      console.error("[AuthContext] Login request failed:", error);
      if (mountedRef.current && requestVersionRef.current === requestVersion) {
        setIsLoading(false);
      }
      return null;
    });

    if (!signInResult) {
      return { success: false, error: "Login gagal. Silakan coba lagi." };
    }

    const { data, error } = signInResult;

    if (error || !data.user) {
      if (mountedRef.current && requestVersionRef.current === requestVersion) {
        setIsLoading(false);
      }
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

    if (!mountedRef.current) return { success: true };
    if (latestSessionUserIdRef.current !== su.id) {
      return { success: false, error: "Status sesi berubah. Silakan coba lagi." };
    }
    hydratedUserIdRef.current = su.id;
    setUser({ id: profileId, name, email: su.email || email, role, phone, avatar_url });
    setIsLoading(false);

    // Redirect berdasarkan role dari database — bukan dari email atau input form
    const destination = redirectTo || getRedirectByRole(role);
    router.push(destination);
    return { success: true };
  };

  const logout = async () => {
    const authEventVersion = authEventVersionRef.current;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    if (!mountedRef.current) return;

    if (
      authEventVersionRef.current !== authEventVersion &&
      latestSessionUserIdRef.current !== null
    ) {
      return;
    }

    requestVersionRef.current += 1;
    latestSessionUserIdRef.current = null;
    hydratedUserIdRef.current = null;
    setUser(null);
    setIsLoading(false);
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
