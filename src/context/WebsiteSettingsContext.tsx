"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import { supabase } from "@/lib/supabase";

// ── Types ────────────────────────────────────────────────────────────────────

export interface PublicWebsiteSettings {
  logo_url: string | null;
  studio_name: string;
}

interface WebsiteSettingsContextType {
  settings: PublicWebsiteSettings;
  isLoading: boolean;
}

// ── Module-level cache ────────────────────────────────────────────────────────
// Persists across Next.js client-side navigations (SPA transitions).
// Reset only on full page reload.

let cachedSettings: PublicWebsiteSettings | null = null;

const DEFAULT_SETTINGS: PublicWebsiteSettings = {
  logo_url: null,
  studio_name: "Frame Studio",
};

// ── Context ───────────────────────────────────────────────────────────────────

const WebsiteSettingsContext = createContext<WebsiteSettingsContextType>({
  settings: DEFAULT_SETTINGS,
  isLoading: true,
});

// ── Provider ──────────────────────────────────────────────────────────────────

export function WebsiteSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // If we already fetched once this session, start immediately with the cache.
  const [settings, setSettings] = useState<PublicWebsiteSettings>(
    cachedSettings ?? DEFAULT_SETTINGS
  );
  const [isLoading, setIsLoading] = useState<boolean>(!cachedSettings);
  const hasFetched = useRef(false);

  useEffect(() => {
    // If cache already exists or already fetching, do nothing
    if (cachedSettings || hasFetched.current) return;
    hasFetched.current = true;

    let cancelled = false;

    async function fetchSettings() {
      try {
        const { data, error } = await supabase
          .from("website_settings")
          .select("logo_url, studio_name")
          .eq("is_singleton", true)
          .maybeSingle();

        if (error) throw error;

        const resolved: PublicWebsiteSettings = {
          logo_url: data?.logo_url ?? null,
          studio_name: data?.studio_name || "Frame Studio",
        };

        // Populate module-level cache so future navigations are instant.
        cachedSettings = resolved;

        if (!cancelled) {
          setSettings(resolved);
        }
      } catch (err) {
        console.error("[WebsiteSettingsProvider] Failed to fetch:", err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void fetchSettings();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <WebsiteSettingsContext.Provider value={{ settings, isLoading }}>
      {children}
    </WebsiteSettingsContext.Provider>
  );
}

// ── Consumer hook ─────────────────────────────────────────────────────────────

/**
 * Returns the globally-cached website settings.
 * Must be used inside <WebsiteSettingsProvider>.
 */
export function useWebsiteSettings(): WebsiteSettingsContextType {
  return useContext(WebsiteSettingsContext);
}
