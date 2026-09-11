import { useState } from "react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Loader2, Mail, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMode?: "signin" | "signup";
}

const AuthModal = ({ open, onOpenChange, defaultMode = "signup" }: AuthModalProps) => {
  const [mode, setMode] = useState<"signin" | "signup">(defaultMode);
  const [error, setError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);

  const { signInWithGoogle, signIn, signUp } = useAuth();

  const handleGoogleSignIn = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) throw error;
    } catch (err: any) {
      setGoogleLoading(false);
      setError(err.message || "Google sign-in failed. Please try again.");
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setEmailLoading(true);
    try {
      const { error } = mode === "signup"
        ? await signUp(email.trim(), password)
        : await signIn(email.trim(), password);
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setEmailLoading(false);
    }
  };

  const resetState = () => {
    setError("");
    setGoogleLoading(false);
    setEmailLoading(false);
    setShowEmailForm(false);
    setShowPassword(false);
  };

  const switchMode = () => {
    setMode(mode === "signup" ? "signin" : "signup");
    setError("");
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!googleLoading && !emailLoading) { onOpenChange(o); if (!o) resetState(); }}}>
      <DialogContent className="sm:max-w-sm p-0 gap-0 bg-transparent border-0 shadow-none">
        <div className="bg-[#15171d] rounded-2xl p-8">
          <h2 className="text-xl font-bold text-white text-center mb-6">
            {mode === "signup" ? "Create your account" : "Welcome back"}
          </h2>

          {error && (
            <div className="flex items-center gap-2 rounded-2xl border border-red-900/50 bg-red-900/20 px-4 py-3 mb-4">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {!showEmailForm ? (
            <div className="space-y-3">
              {mode === "signup" ? (
                <button
                  type="button"
                  onClick={() => setShowEmailForm(true)}
                  className="w-full rounded-full border border-white/5 bg-[#1b1d22] px-6 py-3 text-sm font-semibold text-white hover:bg-[#252830] transition-transform hover:-translate-y-0.5 flex items-center justify-center gap-3"
                >
                  <Mail className="w-5 h-5 text-white/50" />
                  <span>Continue with Email</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={googleLoading}
                className="w-full rounded-full border border-white/5 bg-white px-6 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-50 transition-transform hover:-translate-y-0.5 flex items-center justify-center gap-3 disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {googleLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                )}
                <span>Continue with Google</span>
              </button>
              {mode === "signin" ? (
                <button
                  type="button"
                  onClick={() => setShowEmailForm(true)}
                  className="w-full rounded-full border border-white/5 bg-[#1b1d22] px-6 py-3 text-sm font-semibold text-white hover:bg-[#252830] transition-transform hover:-translate-y-0.5 flex items-center justify-center gap-3"
                >
                  <Mail className="w-5 h-5 text-white/50" />
                  <span>Continue with Email</span>
                </button>
              ) : null}

              <p className="text-xs text-white/40 text-center pt-3">
                {mode === "signup" ? (
                  <>Already have an account?{" "}
                    <button type="button" onClick={switchMode} className="font-medium text-[#18c930] hover:text-[#27d17f] transition-colors">
                      Sign in
                    </button>
                  </>
                ) : (
                  <>Don't have an account?{" "}
                    <button type="button" onClick={switchMode} className="font-medium text-[#18c930] hover:text-[#27d17f] transition-colors">
                      Create one
                    </button>
                  </>
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setShowEmailForm(false)}
                className="text-sm text-white/40 hover:text-white transition-colors flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </button>

              <form onSubmit={handleEmailSubmit} className="space-y-3">
                <div>
                  <label htmlFor="modal-email" className="sr-only">Email</label>
                  <input
                    id="modal-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    required
                    className="w-full h-11 rounded-2xl bg-[#1b1d22] border border-white/5 px-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#18c930] transition-colors"
                  />
                </div>
                <div className="relative">
                  <label htmlFor="modal-password" className="sr-only">Password</label>
                  <input
                    id="modal-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    required
                    className="w-full h-11 rounded-2xl bg-[#1b1d22] border border-white/5 px-4 pr-12 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#18c930] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute inset-y-0 right-4 inline-flex items-center text-white/40 hover:text-white/70"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={emailLoading}
                  className="w-full rounded-full bg-[#18c930] px-6 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(24,201,48,0.28)] hover:bg-[#14b02a] transition-transform hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {emailLoading ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : mode === "signup" ? "Create account" : "Sign in"}
                </button>
              </form>

              <p className="text-xs text-white/40 text-center pt-1">
                {mode === "signup" ? (
                  <>Already have an account?{" "}
                    <button type="button" onClick={switchMode} className="font-medium text-[#18c930] hover:text-[#27d17f] transition-colors">
                      Sign in
                    </button>
                  </>
                ) : (
                  <>Don't have an account?{" "}
                    <button type="button" onClick={switchMode} className="font-medium text-[#18c930] hover:text-[#27d17f] transition-colors">
                      Create one
                    </button>
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;