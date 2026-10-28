import { FormEvent, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, ChevronDown, ArrowLeft } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
    .font-display { font-family: 'Outfit', sans-serif; }
  `}</style>
);

const AuthPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signIn, signUp, signInWithGoogle } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [country, setCountry] = useState("");
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const countries = [
    "Kenya", "United States", "United Kingdom", "Canada", "Australia", 
    "Germany", "France", "India", "Nigeria", "South Africa", "Other"
  ];

  useEffect(() => {
    const modeParam = searchParams.get("mode");
    if (modeParam === "signup") setMode("signup");
    else if (modeParam === "signin") setMode("signin");
  }, [searchParams]);

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setGoogleLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) throw error;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Google sign-in failed. Please try again.";
      setFormError(message);
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    setFormMessage(null);

    if (mode === "signup") {
      if (password !== confirmPassword) {
        setFormError("Passwords do not match");
        setIsSubmitting(false);
        return;
      }
      if (!name.trim()) {
        setFormError("Your name is required");
        setIsSubmitting(false);
        return;
      }
      if (!username.trim()) {
        setFormError("Username is required");
        setIsSubmitting(false);
        return;
      }
      if (!companyName.trim()) {
        setFormError("Company name is required");
        setIsSubmitting(false);
        return;
      }
      if (!country) {
        setFormError("Please select a country");
        setIsSubmitting(false);
        return;
      }
    }

    try {
      let error;
      if (mode === "signup") {
        const result = await signUp(email.trim(), password, {
          name: name.trim(),
          username: username.trim(),
          company: companyName.trim(),
          country,
        });
        error = result.error;
      } else {
        const result = await signIn(email.trim(), password);
        error = result.error;
      }
      if (error) throw error;

      setFormMessage(mode === "signup" ? "Workspace created successfully. Redirecting..." : "Sign in successful. Redirecting...");
      setTimeout(() => navigate("/dashboard", { replace: true }), 800);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to complete. Please try again.";
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const switchMode = () => {
    setMode(mode === "signup" ? "signin" : "signup");
    setFormError(null);
    setFormMessage(null);
    setName("");
    setUsername("");
    setCompanyName("");
    setCountry("");
    setConfirmPassword("");
  };

  const inputStyle = "w-full h-12 rounded-2xl bg-gray-50 border border-gray-200 px-4 text-sm text-gray-900 outline-none placeholder:text-gray-500 focus:border-[#f0514e] focus:ring-2 focus:ring-[#f0514e]/30 focus:bg-white transition-all";
  const labelStyle = "block text-sm font-medium text-gray-700 mb-1.5";
  const fieldWrapperStyle = "space-y-1.5";

  return (
    <section className="min-h-screen font-display relative overflow-hidden bg-gray-50">
      <GlobalStyles />
      
      {/* Background Image */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img 
          src="https://i.pinimg.com/736x/77/59/42/775942f5bbcf38ddd4cc271463f7ddeb.jpg" 
          alt="" 
          className="w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#f0514e]/10 via-transparent to-[#0b3e74]/10" />
      </div>

      {/* Centered Form Card */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl">
          {/* Form Card - solid white */}
          <div className="bg-white border border-gray-200 rounded-[24px] p-8 md:p-10 shadow-2xl shadow-black/5">
            {/* Logo at Top Left */}
            <div className="mb-8">
              <Link to="/" className="inline-flex items-center gap-2">
                <img src="/logo.png" alt="JTech" className="h-10 w-auto" />
                <span
                  className="text-[#0b3e74] text-2xl"
                  style={{ fontFamily: "'Nunito', sans-serif", fontWeight: 900, fontStyle: "italic", letterSpacing: "-0.06em", transform: "skewX(-6deg)" }}
                >
                  <span style={{ display: "inline-block", transform: "skewX(6deg)" }}>jTech</span>
                </span>
              </Link>
            </div>

            {mode === "signin" ? (
              /* ===== SIGN IN FORM ===== */
              <>
                {/* Welcome Back Heading */}
                <div className="text-left mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome back</h2>
                  <p className="text-gray-600 text-base">Sign in to your JTech workspace</p>
                </div>

                {/* Social Login */}
                <div className="mb-6">
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={googleLoading || isSubmitting}
                    className="w-full h-12 rounded-full border border-gray-200 bg-white px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all flex items-center justify-center gap-3 disabled:opacity-60 shadow-lg shadow-black/5"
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
                </div>

                {/* Divider */}
                <div className="relative mb-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="px-4 bg-white text-gray-500 font-medium">Or continue with email</span>
                  </div>
                </div>

                {/* Email Form */}
                <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
                  {/* Email Field */}
                  <div className={fieldWrapperStyle}>
                    <label htmlFor="email" className={labelStyle}>Email address</label>
                    <div className="relative">
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="you@company.com"
                        required
                        autoComplete="email"
                        className={inputStyle}
                      />
                    </div>
                  </div>

                  {/* Password Field */}
                  <div className={fieldWrapperStyle}>
                    <div className="flex items-center justify-between">
                      <label htmlFor="password" className={labelStyle}>Password</label>
                      <Link to="/auth/update-password" className="text-xs text-[#f0514e] hover:text-[#d83a31] font-medium transition-colors">
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="••••••••"
                        required
                        minLength={8}
                        autoComplete="current-password"
                        className={inputStyle + " pr-12"}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((current) => !current)}
                        className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-gray-700"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* Remember me */}
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 text-gray-700 cursor-pointer hover:text-gray-900 transition-colors">
                      <input type="checkbox" className="h-4 w-4 rounded border-gray-300 bg-white text-[#f0514e] focus:ring-[#f0514e] accent-[#f0514e]" />
                      <span className="text-sm">Remember me</span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting || googleLoading}
                    className="w-full h-12 rounded-full bg-[#1C2F4A] px-6 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_rgba(28,47,74,0.35)] hover:bg-[#152338] hover:shadow-[0_6px_18px_rgba(28,47,74,0.45)] transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-5 w-5 animate-spin mx-auto" />
                    ) : (
                      "Sign In"
                    )}
                  </button>

                  {formError && (
                    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                      <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                      <span className="text-sm text-red-600">{formError}</span>
                    </div>
                  )}

                  {formMessage && (
                    <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" />
                      <span className="text-sm text-green-600">{formMessage}</span>
                    </div>
                  )}
                </form>

                {/* Terms */}
                <p className="text-center text-xs text-gray-500 mt-6">
                  By continuing, you agree to our{" "}
                  <Link to="/terms-of-service" className="font-medium text-[#f0514e] hover:text-[#d83a31] transition-colors">
                    Terms of Service
                  </Link>
                  {" "}and{" "}
                  <Link to="/privacy-policy" className="font-medium text-[#f0514e] hover:text-[#d83a31] transition-colors">
                    Privacy Policy
                  </Link>
                  .
                </p>

                {/* Back Button */}
                <div className="mt-8 text-center">
                  <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Home</span>
                  </Link>
                </div>
              </>
            ) : (
              /* ===== SIGN UP FORM ===== */
              <>
                {/* Create Workspace Heading */}
                <div className="text-left mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Create your workspace</h2>
                  <p className="text-gray-600 text-base">Set up your account to start estimating</p>
                </div>

                {/* Social Login */}
                <div className="mb-6">
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={googleLoading || isSubmitting}
                    className="w-full h-12 rounded-full border border-gray-200 bg-white px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all flex items-center justify-center gap-3 disabled:opacity-60 shadow-lg shadow-black/5"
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
                </div>

                {/* Divider */}
                <div className="relative mb-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="px-4 bg-white text-gray-500 font-medium">Or continue with email</span>
                  </div>
                </div>

                {/* Email Form */}
                <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
                  {/* Row 1: Company Name & Country */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Company Name */}
                    <div className={fieldWrapperStyle}>
                      <label htmlFor="companyName" className={labelStyle}>Company name</label>
                      <input
                        id="companyName"
                        type="text"
                        value={companyName}
                        onChange={(event) => setCompanyName(event.target.value)}
                        placeholder="Acme Construction Ltd"
                        required
                        autoComplete="organization"
                        className={inputStyle}
                      />
                    </div>

                    {/* Country */}
                    <div className={fieldWrapperStyle}>
                      <label htmlFor="country" className={labelStyle}>Country</label>
                      <div className="relative">
                        <select
                          id="country"
                          value={country}
                          onChange={(event) => setCountry(event.target.value)}
                          required
                          className={inputStyle + " pr-10 appearance-none cursor-pointer"}
                        >
                          <option value="" disabled>Select country</option>
                          {countries.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Your Name & Username */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Your Name */}
                    <div className={fieldWrapperStyle}>
                      <label htmlFor="name" className={labelStyle}>Your name</label>
                      <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="John Doe"
                        required
                        autoComplete="name"
                        className={inputStyle}
                      />
                    </div>

                    {/* Username */}
                    <div className={fieldWrapperStyle}>
                      <label htmlFor="username" className={labelStyle}>Username</label>
                      <input
                        id="username"
                        type="text"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        placeholder="johndoe"
                        required
                        autoComplete="username"
                        className={inputStyle}
                      />
                    </div>
                  </div>

                  {/* Row 3: Email */}
                  <div className={fieldWrapperStyle}>
                    <label htmlFor="email" className={labelStyle}>Email address</label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@company.com"
                      required
                      autoComplete="email"
                      className={inputStyle}
                    />
                  </div>

                  {/* Row 3: Password & Confirm Password */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Password */}
                    <div className={fieldWrapperStyle}>
                      <label htmlFor="password" className={labelStyle}>Password</label>
                      <div className="relative">
                        <input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          placeholder="••••••••"
                          required
                          minLength={8}
                          autoComplete="new-password"
                          className={inputStyle + " pr-12"}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((current) => !current)}
                          className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-gray-700"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div className={fieldWrapperStyle}>
                      <label htmlFor="confirmPassword" className={labelStyle}>Confirm password</label>
                      <div className="relative">
                        <input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(event) => setConfirmPassword(event.target.value)}
                          placeholder="••••••••"
                          required
                          minLength={8}
                          autoComplete="new-password"
                          className={inputStyle + " pr-12"}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((current) => !current)}
                          className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-gray-700"
                          aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                        >
                          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting || googleLoading}
                    className="w-full h-12 rounded-full bg-[#1C2F4A] px-6 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_rgba(28,47,74,0.35)] hover:bg-[#152338] hover:shadow-[0_6px_18px_rgba(28,47,74,0.45)] transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0 mt-2"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-5 w-5 animate-spin mx-auto" />
                    ) : (
                      "Continue"
                    )}
                  </button>

                  {formError && (
                    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                      <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                      <span className="text-sm text-red-600">{formError}</span>
                    </div>
                  )}

                  {formMessage && (
                    <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" />
                      <span className="text-sm text-green-600">{formMessage}</span>
                    </div>
                  )}
                </form>

                {/* Terms */}
                <p className="text-center text-xs text-gray-500 mt-6">
                  By continuing, you agree to our{" "}
                  <Link to="/terms-of-service" className="font-medium text-[#f0514e] hover:text-[#d83a31] transition-colors">
                    Terms of Service
                  </Link>
                  {" "}and{" "}
                  <Link to="/privacy-policy" className="font-medium text-[#f0514e] hover:text-[#d83a31] transition-colors">
                    Privacy Policy
                  </Link>
                  .
                </p>

                {/* Back Button */}
                <div className="mt-8 text-center">
                  <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Home</span>
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AuthPage;