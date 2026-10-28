import { FormEvent, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const LoginPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signIn } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    const modeParam = searchParams.get("mode");
    if (modeParam === "signup") setMode("signup");
    else if (modeParam === "signin") setMode("signin");
  }, [searchParams]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    setFormMessage(null);

    if (mode === "signup") {
      setIsSubmitting(false);
      setFormError("Sign up is not enabled on this page. Please sign in or contact support.");
      return;
    }

    try {
      const { error } = await signIn(email.trim(), password);
      if (error) throw error;

      setFormMessage("Sign in successful. Redirecting...");
      setTimeout(() => navigate("/dashboard", { replace: true }), 800);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to sign in. Please try again.";
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="min-h-screen bg-[#08090b] flex flex-col items-center justify-center px-4">
      <Link to="/" className="inline-flex items-center gap-2 mb-12">
        <img src="/logo.png" alt="JTech" className="h-10 w-auto" />
        <span
          className="text-white text-2xl"
          style={{ fontFamily: "'Nunito', sans-serif", fontWeight: 900, fontStyle: "italic", letterSpacing: "-0.06em", transform: "skewX(-6deg)" }}
        >
          <span style={{ display: "inline-block", transform: "skewX(6deg)" }}>jTech</span>
        </span>
      </Link>

      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-white text-center mb-8">
          {mode === "signin" ? "Sign in to JTech" : "Create your account"}
        </h1>

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="sr-only">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email"
              required
              className="w-full h-12 rounded-2xl bg-[#1b1d22] border border-white/5 px-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#18c930] transition-colors"
            />
          </div>

          <div className="relative">
            <label htmlFor="password" className="sr-only">Password</label>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              required
              className="w-full h-12 rounded-2xl bg-[#1b1d22] border border-white/5 px-4 pr-12 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#18c930] transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              className="absolute inset-y-0 right-4 inline-flex items-center text-white/40 hover:text-white/70"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {mode === "signin" && (
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-white/40 cursor-pointer hover:text-white/60 transition-colors">
                <input type="checkbox" className="h-4 w-4 rounded border-white/20 bg-[#1b1d22] accent-[#18c930]" />
                Remember me
              </label>
              <Link to="/faq" className="text-[#18c930] hover:text-[#27d17f] transition-colors">
                Forgot password?
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || mode === "signup"}
            className="w-full rounded-full bg-[#18c930] px-6 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(24,201,48,0.28)] hover:bg-[#14b02a] transition-transform hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : mode === "signin" ? "Sign in" : "Sign Up"}
          </button>

          {mode === "signup" && (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-center">
              <p className="text-sm text-red-400">
                Account creation is currently unavailable.{" "}
                <Link to="/auth?mode=signin" className="font-semibold text-red-400 hover:text-red-300">
                  Sign in instead
                </Link>
              </p>
            </div>
          )}

          <div className="text-center text-xs text-white/40 pt-2">
            By continuing, you agree to our{" "}
            <a href="/terms-of-service" target="_blank" rel="noopener noreferrer" className="font-medium text-white/60 hover:text-white transition-colors">
              Terms
            </a>
            {" "}and{" "}
            <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-medium text-white/60 hover:text-white transition-colors">
              Privacy Policy
            </a>
            .
          </div>

          {formError && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-900/50 bg-red-900/20 px-4 py-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
                <span className="text-sm text-red-300">{formError}</span>
              </div>
              <button type="button" onClick={() => setFormError(null)} className="text-lg leading-none text-white/30 hover:text-white/50">
                ×
              </button>
            </div>
          )}

          {formMessage && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-green-900/50 bg-green-900/20 px-4 py-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-green-400" />
                <span className="text-sm text-green-300">{formMessage}</span>
              </div>
              <button type="button" onClick={() => setFormMessage(null)} className="text-lg leading-none text-white/30 hover:text-white/50">
                ×
              </button>
            </div>
          )}
        </form>

        <p className="text-center text-sm text-white/40 mt-8">
          {mode === "signin" ? (
            <>Don't have an account?{" "}
              <Link to="/auth?mode=signup" className="font-medium text-[#18c930] hover:text-[#27d17f] transition-colors">
                Create one
              </Link>
            </>
          ) : (
            <>Already have an account?{" "}
              <Link to="/auth?mode=signin" className="font-medium text-[#18c930] hover:text-[#27d17f] transition-colors">
                Sign in
              </Link>
            </>
          )}
        </p>
      </div>
    </section>
  );
};

export default LoginPage;