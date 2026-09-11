import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle, Loader2, AlertCircle } from "lucide-react";

const AuthCallback = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const handleAuthCallback = async () => {
      try {
        // Supabase's getSession() automatically handles the PKCE code exchange on this route.
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (!mounted) return;

        if (sessionError) {
          console.error("Auth callback error:", sessionError);
          setError(sessionError.message || "Authentication failed. Please try again.");
          setLoading(false);
          return;
        }

        if (session?.user) {
          // Session found, authentication successful.
          // AuthContext's listener will pick up the session, and Auth.tsx will redirect if needed.
          navigate("/dashboard", { replace: true });
        } else {
          // No session after getSession, possibly no active session or a manual refresh on callback page.
          // Direct to auth page to allow user to try again.
          navigate("/dashboard", { replace: true });
        }
      } catch (err: any) {
        if (!mounted) return;
        console.error("Auth callback exception:", err);
        setError(err.message || "An unexpected error occurred during authentication.");
        setLoading(false);
      }
    };

    handleAuthCallback();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  // Loading state (showing original success message for consistency when loading)
  if (loading) {
    return (
      <div className="fixed inset-0 z-50 overflow-hidden bg-[#08090b]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(239,68,68,0.15),transparent_42%),radial-gradient(circle_at_bottom,rgba(234,88,12,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
        <div className="relative z-10 flex min-h-screen items-center justify-center px-6 text-center">
          <div className="flex flex-col items-center gap-5">
            <div className="relative flex h-28 w-28 items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-[#ef4444]/30 animate-ping" />
              <div className="absolute inset-2 rounded-full border border-[#ef4444]/30 animate-pulse" />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#ef4444]/40 bg-white/10 shadow-[0_0_50px_rgba(239,68,68,0.3)] backdrop-blur-md">
                <CheckCircle className="h-10 w-10 text-[#ef4444] animate-bounce" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white md:text-4xl">
                Authenticating...
              </h2>
              <p className="mt-3 text-sm text-gray-400 md:text-base">
                Please wait while we complete your session.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.32em] text-gray-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Redirecting
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="fixed inset-0 z-50 overflow-hidden bg-[#08090b]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(239,68,68,0.15),transparent_42%),radial-gradient(circle_at_bottom,rgba(234,88,12,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
        <div className="relative z-10 flex min-h-screen items-center justify-center px-6 text-center">
          <div className="flex flex-col items-center gap-5">
            <div className="relative flex h-28 w-28 items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-red-500/30 animate-ping" />
              <div className="absolute inset-2 rounded-full border border-red-500/30 animate-pulse" />
              <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-red-500/40 bg-white/10 shadow-[0_0_50px_rgba(239,68,68,0.3)] backdrop-blur-md">
                <AlertCircle className="h-10 w-10 text-red-500 animate-bounce" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white md:text-4xl">
                Authentication Failed
              </h2>
              <p className="mt-3 text-sm text-gray-400 md:text-base">
                {error}
              </p>
            </div>
            <button
              onClick={() => navigate("/auth", { replace: true })}
              className="mt-6 bg-[#ef4444] text-white text-xs font-black py-3 px-12 rounded uppercase tracking-wider hover:brightness-110 transition-all shadow-sm"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Fallback for unexpected states (should ideally not be reached if auth flow is correct)
  return null;
};

export default AuthCallback;
