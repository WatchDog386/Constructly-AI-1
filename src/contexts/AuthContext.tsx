import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface Profile {
  id: string;
  name: string;
  username?: string | null;
  email: string;
  company?: string | null;
  country?: string | null;
  phone?: string;
  location?: string;
  total_projects: number;
  completed_projects: number;
  total_revenue: number;
  is_admin: boolean;
  overall_profit_margin?: number;
  created_at: string;
  updated_at: string;
  avatar_url?: string;
}

interface SignUpDetails {
  name?: string;
  username?: string;
  company?: string;
  country?: string;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  authReady: boolean;
  refreshProfile: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, details?: string | SignUpDetails) => Promise<{ error: any; session?: any }>;
  signInWithGoogle: () => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const AUTH_TIMEOUT_MS = 15000;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const prevUserId = useRef<string | null>(null);

  const fetchProfile = useCallback(async (userId: string) => {
    if (!userId) {
      setProfile(null);
      return;
    }
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        console.error("[Auth] Profile fetch error:", error);
        setProfile(null);
      } else if (data) {
        // One-time repair for legacy accounts where register stored
        // "name | company | country" in the single name column.
        if (
          typeof data.name === "string" &&
          data.name.includes("|") &&
          !data.username &&
          !data.country
        ) {
          const parts = data.name.split("|").map((p) => p.trim());
          const repaired = {
            name: parts[0] || data.name,
            company: data.company || parts[1] || null,
            country: parts[2] || null,
          };
          supabase
            .from("profiles")
            .update(repaired)
            .eq("id", userId)
            .then(({ error: repairError }) => {
              if (repairError) {
                console.warn("[Auth] Legacy profile repair failed:", repairError);
                setProfile(data);
              } else {
                setProfile({ ...data, ...repaired });
              }
            });
        } else {
          setProfile(data);
        }
      } else {
        const { data: userData } = await supabase.auth.getUser();
        const email = userData?.user?.email || "";
        const name =
          userData?.user?.user_metadata?.name ||
          userData?.user?.email?.split("@")[0] ||
          "";
        const { data: newProfile, error: insertError } = await supabase
          .from("profiles")
          .insert({ id: userId, email, name })
          .select()
          .maybeSingle();

        if (insertError) {
          console.error("[Auth] Profile creation error:", insertError);
          setProfile(null);
        } else {
          setProfile(newProfile);
        }
      }
    } catch (err) {
      console.warn("[Auth] Profile fetch skipped or failed:", err);
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    let unsubAuth: (() => void) | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const finishAuth = () => {
      if (!isMounted) return;
      if (timeoutId) clearTimeout(timeoutId);
      if (authReady) return;
      console.log("[Auth] finishAuth: forcing authReady=true, loading=false");
      setAuthReady(true);
      setLoading(false);
    };

    const onAuthEvent = (_event: string, session: any) => {
      if (!isMounted) return;
      console.log(`[Auth] onAuthStateChange: ${_event}, userId=${session?.user?.id || "none"}`);

      if (timeoutId) clearTimeout(timeoutId);

      if (session?.user) {
        if (session.user.id !== prevUserId.current) {
          console.log(`[Auth] Session user: ${session.user.id}`);
          prevUserId.current = session.user.id;
          setUser(session.user);
          fetchProfile(session.user.id).catch((e) =>
            console.warn("[Auth] Background profile fetch failed:", e),
          );
        }
      } else {
        console.log("[Auth] No session user, clearing state");
        prevUserId.current = null;
        setUser(null);
        setProfile(null);
      }

      setAuthReady(true);
      setLoading(false);
    };

    const initAuth = async () => {
      console.log("[Auth] Initializing auth...");

      const { data: authData } = supabase.auth.onAuthStateChange(onAuthEvent);
      unsubAuth = authData.subscription.unsubscribe;

      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (!isMounted) return;

        if (error) {
          console.error("[Auth] Session restoration error:", error);
          finishAuth();
          return;
        }

        if (session?.user) {
          onAuthEvent("INITIAL_SESSION", session);
        } else {
          console.log("[Auth] No session found");
          finishAuth();
        }
      } catch (err) {
        console.error("[Auth] getSession error:", err);
        finishAuth();
      }
    };

    initAuth();

    timeoutId = setTimeout(() => {
      if (!isMounted) return;
      console.warn("[Auth] TIMEOUT: Auth took too long, forcing finish");
      finishAuth();
    }, AUTH_TIMEOUT_MS);

    return () => {
      console.log("[Auth] Cleanup: unmounting auth effect");
      isMounted = false;
      if (unsubAuth) unsubAuth();
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [fetchProfile]);

  const signIn = useCallback(async (email: string, password: string) => {
    console.log(`[Auth] signIn: ${email}`);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return { error };
  }, []);

  const signUp = useCallback(async (email: string, password: string, details?: string | SignUpDetails) => {
    console.log(`[Auth] signUp: ${email}`);
    const fields: SignUpDetails =
      typeof details === "string" ? { name: details } : details || {};
    const displayName = fields.name || email.split("@")[0];
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: displayName,
          username: fields.username || "",
          company: fields.company || "",
          country: fields.country || "",
        },
      },
    });
    if (error) throw error;
    if (data?.user && (fields.username || fields.company || fields.country)) {
      // Store each field in its own column (columns added by migration).
      // Best-effort only: RLS may block this before email confirmation,
      // in which case the trigger/default insert still creates the profile.
      try {
        await supabase
          .from("profiles")
          .upsert(
            {
              id: data.user.id,
              email,
              name: displayName,
              username: fields.username || null,
              company: fields.company || null,
              country: fields.country || null,
            },
            { onConflict: "id" },
          );
      } catch (e) {
        console.warn("[Auth] Profile fields upsert skipped:", e);
      }
    }
    if (data?.session) {
      setUser(data.session.user);
      fetchProfile(data.session.user.id).catch((e) =>
        console.warn("[Auth] Sign-up profile fetch failed:", e),
      );
    }
    return { error, session: data?.session };
  }, [fetchProfile]);

  const signInWithGoogle = useCallback(async () => {
    console.log("[Auth] signInWithGoogle");
    const redirectUrl = `${window.location.origin}/auth/callback`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectUrl, queryParams: { access_type: "offline", prompt: "consent" } },
    });
    if (error) throw error;
    return { error };
  }, []);

  const signOut = useCallback(async () => {
    console.log("[Auth] signOut");
    await supabase.auth.signOut();
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    console.log(`[Auth] resetPassword: ${email}`);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/update-password`,
    });
    if (error) throw error;
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user?.id) await fetchProfile(user.id);
  }, [user?.id, fetchProfile]);

  const updateProfile = useCallback(async (updates: Partial<Profile>) => {
    if (!user) throw new Error("No user logged in");
    const { error } = await supabase.from("profiles").update(updates).eq("id", user.id);
    if (error) throw error;
    await fetchProfile(user.id);
  }, [user, fetchProfile]);

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      authReady,
      signIn,
      signUp,
      signOut,
      signInWithGoogle,
      resetPassword,
      refreshProfile,
      updateProfile,
    }),
    [user, profile, loading, authReady, signIn, signUp, signOut, signInWithGoogle, resetPassword, refreshProfile, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export const refreshApp = () => {
  if (window && window.location) {
    console.log("Refreshing app like a browser...");
    window.location.reload();
  }
};