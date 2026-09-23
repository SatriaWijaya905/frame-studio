"use client";

/**
 * useWebsiteSettings
 *
 * Thin re-export that keeps backward-compat import path
 * (`@/hooks/useWebsiteSettings`) while delegating to the
 * shared WebsiteSettingsContext.  All state now lives in a
 * single Provider mounted at the root layout, so navigating
 * between pages never re-fetches or re-flashes the fallback.
 */
export {
  useWebsiteSettings,
  type PublicWebsiteSettings,
} from "@/context/WebsiteSettingsContext";
