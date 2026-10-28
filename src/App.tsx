
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route, useNavigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import UpdateNotifier from "@/components/UpdateNotifier";
import { PAYMENTS_ENABLED } from "@/config/payments";
import { useEffect, useState } from "react";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import QuoteBuilder from "./pages/QuoteBuilder";
import ViewAllQuotes from "./pages/ViewAllQuotes";
import AdminDashboard from "./pages/AdminDashboard";
import Variables from "./pages/Variables";
import Marketplace from "./pages/Marketplace";
import NotFound from "./pages/NotFound";
import UploadPlan from "./pages/UploadPage";
import UpdatePassword from "./pages/auth/update-password";
import AuthCallback from "./pages/auth/callback";
import AuthPage from "./pages/auth/AuthPage";
import PaymentPage from "./pages/PaymentPage";
import QuotePaymentPage from "./pages/QuotePaymentPage";
import QuoteDetailsPage from "./pages/QuoteDetailsPage";
import CalculatorPage from "./pages/CalculatorPage";
import ErrorBoundary from "./components/ErrorBoundary";
import ErrorPage from "./pages/ErrorPage";
import UserGuide from "./components/UserGuide";
import FaqPage from "./pages/FaqPage";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import CustomTitleBar from "./components/CustomTitleBar";
import { useOnlineStatus } from "./hooks/useOnlineStatus";

const queryClient = new QueryClient();

const AppContent = () => {
  const [isDark, setIsDark] = useState(false);
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const isElectron =
    typeof window !== "undefined" && window.electronAPI !== undefined;

  useEffect(() => {
    const checkTheme = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  if (!isOnline) {
    return (
      <ErrorPage
        statusCode={503}
        message="No Internet Connection"
        description="You appear to be offline. Please check your internet connection and try again."
      />
    );
  }

return (
      <div className="min-h-screen scrollbar-hide bg-[#fcfdfd] dark:bg-[#08090b] text-[#1a1a1a] dark:text-[#eceff4] transition-colors duration-400 relative"
        style={{ fontFamily: "Outfit, sans-serif" }}
      >
        {isElectron && <CustomTitleBar />}
        <Routes>
          {/* Public routes without sidebar */}
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/auth/update-password" element={<UpdatePassword />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/guide" element={<UserGuide />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />

          {/* Dashboard - no ProtectedRoute, auth handled inline via AuthModal */}
          <Route
            path="/dashboard"
            element={
              <AppLayout><Dashboard /></AppLayout>
            }
          />
        <Route
          path="/quotes/new"
          element={
            <ProtectedRoute>
              <AppLayout><QuoteBuilder /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/quotes/all"
          element={
            <ProtectedRoute>
              <AppLayout><ViewAllQuotes /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/quotes/:quoteId"
          element={
            <ProtectedRoute>
              <AppLayout><QuoteDetailsPage /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/upload/plan"
          element={
            <ProtectedRoute>
              <AppLayout><UploadPlan /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <AppLayout><Profile /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/marketplace"
          element={
            <ProtectedRoute>
              <AppLayout><Marketplace /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/variables"
          element={
            <ProtectedRoute>
              <AppLayout><Variables /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/payment"
          element={
            <ProtectedRoute>
              <AppLayout><PaymentPage /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/payments/quote"
          element={
            <ProtectedRoute>
              <AppLayout>
                {PAYMENTS_ENABLED ? (
                  <QuotePaymentPage />
                ) : (
                  <div className="min-h-screen flex items-center justify-center p-4">
                    <Card className="w-full max-w-md text-center">
                      <CardHeader>
                        <CardTitle>Payments Disabled</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground">
                          Payment processing is currently disabled. All quotes
                          are fully accessible without payment.
                        </p>
                      </CardContent>
                      <CardFooter>
                        <Button onClick={() => navigate("/quotes/all")}>
                          Back to Quotes
                        </Button>
                      </CardFooter>
                    </Card>
                  </div>
                )}
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/calculator"
          element={
            <AppLayout><CalculatorPage /></AppLayout>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AppLayout><AdminDashboard /></AppLayout>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ErrorBoundary>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <UpdateNotifier />
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </QueryClientProvider>
);

export default App;

