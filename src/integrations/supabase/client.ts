import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";
import { getEnv } from "@/utils/envConfig";
import { createCookieStorage } from "./cookieStorage";

const supabaseUrl =
  getEnv("NEXT_PUBLIC_SUPABASE_URL") || getEnv("VITE_SUPABASE_URL");
const supabaseAnonKey =
  getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY") || getEnv("VITE_SUPABASE_ANON_KEY");
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY (Next.js) OR VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY (Vite).",
  );
}

// Debug: log presence (not values) to help diagnose auth issues
try {
  // Only run in browser runtime
  if (typeof window !== "undefined") {
    // Avoid printing secrets
    // eslint-disable-next-line no-console
    console.info("[supabase] URL configured:", !!supabaseUrl);
    // eslint-disable-next-line no-console
    console.info("[supabase] ANON key present:", !!supabaseAnonKey);
  }
} catch (e) {
  /* ignore */
}

// Always use localStorage — Supabase auth tokens (JWTs) are too large
// for cookies (4KB per-domain limit). Cookies silently truncate the token,
// causing getSession() to hang and sessions to never restore.
const storage: Storage = (() => {
  try {
    // Clean up any orphaned auth cookies from the old cookie-based storage
    if (typeof document !== "undefined" && document.cookie) {
      const cookies = document.cookie.split(";");
      for (const c of cookies) {
        const name = c.trim().split("=")[0];
        if (name && name.startsWith("sb-")) {
          document.cookie = `${name}=; path=/; max-age=0`;
          console.info(`[supabase] Cleaned up orphaned cookie: ${name}`);
        }
      }
    }
    return window.localStorage;
  } catch {
    return createCookieStorage();
  }
})();

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: storage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: "pkce",
  },
  db: {
    schema: "public",
  },
  global: {
    headers: { "x-jtech-ai": "jtechai" },
  },
});
