// © 2025 Jeff. All rights reserved.

import { useState, useEffect, useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Activity,
  AlertTriangle,
  ArrowRightCircle,
  BarChart,
  Calendar as CalendarIcon,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  DollarSign,
  FileText,
  ShieldCheck,
  TrendingUp,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import Reports from "@/components/Reports";
import { format } from "date-fns";
import { useNavigate, useLocation } from "react-router-dom";
import Calendar from "@/components/Calendar";
import QSCalculator from "@/components/Calculator";
import { setCookie, getCookie } from "@/utils/cookies";

const ORANGE = "#D85C2C";

const heroBadge = "px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-r-full rounded-bl-full rounded-tl-none";

const statusToneMap: Record<string, string> = {
  draft: `${heroBadge} bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300`,
  planning: `${heroBadge} bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300`,
  started: `${heroBadge} bg-slate-200 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300`,
  in_progress: `${heroBadge} bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300`,
  completed: `${heroBadge} bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300`,
  on_hold: `${heroBadge} bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300`,
};

const Dashboard = () => {
  const { profile, user, authReady, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [showCalculator, setShowCalculator] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [showGuidePopup, setShowGuidePopup] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    totalQuotesValue: 0,
    completedProjects: 0,
    activeProjects: 0,
    pendingQuotes: 0,
    upcomingEvents: [],
    recentQuotes: [],
    allQuotes: [],
  });

  const [localDashboardLoading, setLocalDashboardLoading] = useState(true);

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1).replace(/\.0$/, "")}K`;
    }
    return value.toString();
  };

  const fetchDashboardData = async () => {
    try {
      if (!profile?.id) return;

      const [quotesResult, eventsResult] = await Promise.all([
        supabase
          .from("quotes")
          .select("id, title, client_name, location, total_amount, status, updated_at")
          .eq("user_id", profile.id)
          .limit(10),
        supabase
          .from("calendar_events")
          .select("id, title, event_date, event_time")
          .eq("user_id", profile.id),
      ]);

      if (quotesResult.error) throw quotesResult.error;
      if (eventsResult.error) throw eventsResult.error;

      const quotes = quotesResult.data || [];
      const events = eventsResult.data || [];

      const totalQuotesValue = quotes.reduce(
        (sum, quote) => sum + (quote.total_amount || 0),
        0,
      );
      const completedProjects = quotes.filter(
        (quote) => quote.status === "completed",
      ).length;
      const activeProjects = quotes.filter((quote) =>
        ["started", "in_progress"].includes(quote.status),
      ).length;
      const pendingQuotes = quotes.filter(
        (quote) => quote.status === "draft",
      ).length;
      const upcomingEvents = events
        .filter((event) => new Date(event.event_date) >= new Date())
        .sort(
          (a, b) =>
            new Date(a.event_date).getTime() - new Date(b.event_date).getTime(),
        )
        .slice(0, 3);
      const sorted = [...quotes].sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
      );
      setDashboardData({
        totalQuotesValue,
        completedProjects,
        activeProjects,
        pendingQuotes,
        upcomingEvents,
        recentQuotes: sorted.slice(0, 5),
        allQuotes: sorted,
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    setLocalDashboardLoading(true);
    fetchDashboardData().finally(() => setLocalDashboardLoading(false));
  }, [profile?.id]);

  useEffect(() => {
    if (!localDashboardLoading && dashboardData.allQuotes.length === 0) {
      const hasSeenGuidePrompt = getCookie("guide_prompt_shown");
      if (!hasSeenGuidePrompt) {
        setShowGuidePopup(true);
      }
    }
  }, [localDashboardLoading, dashboardData.allQuotes.length]);

  useEffect(() => {
    if (authReady && !authLoading && !user) {
      navigate("/auth", { replace: true });
    }
  }, [user, authReady, authLoading, navigate]);

  const stats = useMemo(
    () => [
      { label: "Total Quotes Value", value: `KSh ${formatCurrency(dashboardData.totalQuotesValue)}` },
      { label: "Active Projects", value: `${dashboardData.activeProjects}` },
      { label: "Completed", value: `${dashboardData.completedProjects}` },
      { label: "Pending", value: `${dashboardData.pendingQuotes}` },
    ],
    [dashboardData],
  );

  const topCards: Array<{ label: string; value: string; icon: LucideIcon; cardTone: string; footerTone: string; textTone: string }> = [
    {
      label: "Total Quotes Value",
      value: `KSh ${formatCurrency(dashboardData.totalQuotesValue)}`,
      icon: DollarSign,
      cardTone: "bg-cyan-600",
      footerTone: "bg-cyan-700",
      textTone: "text-white",
    },
    {
      label: "Active Projects",
      value: `${dashboardData.activeProjects}`,
      icon: Activity,
      cardTone: "bg-emerald-600",
      footerTone: "bg-emerald-700",
      textTone: "text-white",
    },
    {
      label: "Completed Projects",
      value: `${dashboardData.completedProjects}`,
      icon: CheckCircle2,
      cardTone: "bg-amber-500",
      footerTone: "bg-amber-600",
      textTone: "text-slate-900",
    },
    {
      label: "Pending Approval",
      value: `${dashboardData.pendingQuotes}`,
      icon: ClipboardList,
      cardTone: "bg-rose-600",
      footerTone: "bg-rose-700",
      textTone: "text-white",
    },
  ];

  const pendingPaymentsCount = dashboardData.allQuotes.filter((q: any) => q.status === "draft").length;
  const totalInProgress = dashboardData.activeProjects;

  if (authLoading && !authReady) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#08090b] flex flex-col items-center justify-center p-4">
        <div className="relative w-24 h-24 mb-10">
          <div className="absolute inset-0 rounded-full border-4 border-gray-200 dark:border-white/10"></div>
          <div className="absolute inset-0 rounded-full border-4 border-[#D85C2C] border-t-transparent animate-spin"></div>
          <div className="absolute inset-2 rounded-full border-4 border-[#D85C2C]/30 border-b-transparent animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }}></div>
        </div>
      </div>
    );
  }

  if (localDashboardLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#08090b] flex flex-col items-center justify-center p-4">
        <div className="relative w-24 h-24 mb-10">
          <div className="absolute inset-0 rounded-full border-4 border-gray-200 dark:border-white/10"></div>
          <div className="absolute inset-0 rounded-full border-4 border-[#D85C2C] border-t-transparent animate-spin"></div>
          <div className="absolute inset-2 rounded-full border-4 border-[#D85C2C]/30 border-b-transparent animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-white dark:bg-[#08090b] text-gray-900 dark:text-white">
      <AlertDialog
        open={showGuidePopup}
        onOpenChange={(open) => {
          setShowGuidePopup(open);
          if (!open) {
            setCookie("guide_prompt_shown", "true", { days: 365 });
          }
        }}
      >
        <AlertDialogContent className="border border-gray-200 dark:border-white/10 bg-white dark:bg-[#12161d] rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-gray-900 dark:text-white">Welcome to JTech AI!</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-500 dark:text-white/60">
              It looks like you haven't created any quotes yet. Would you like
              to check out the user guide to learn how to get started?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel className="border border-gray-200 dark:border-white/10 bg-transparent text-gray-600 dark:text-white/70 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl">
              Not now
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setShowGuidePopup(false);
                navigate("/guide");
              }}
              className="bg-[#D85C2C] text-white font-bold hover:bg-[#e3733a] rounded-xl"
            >
              View Guide
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      <div className="w-full px-3 py-5 sm:px-6 sm:py-6 min-h-[calc(100vh-4rem)] overflow-visible space-y-8">
        {/* Header Area */}
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-[#D85C2C] text-white text-[9px] font-bold px-2 py-0.5 uppercase tracking-widest rounded">
                Dashboard
              </span>
              <span className="text-gray-400 dark:text-white/40 text-[10px] font-bold uppercase tracking-[2px]">
                Overview
              </span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
              Welcome back, <span style={{ color: ORANGE }}>{profile?.name || "User"}</span>!
            </h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-[#7f8a97]">
              Here's what's happening with your construction business today.
            </p>
          </div>
          {user && (
            <button
              type="button"
              onClick={() => setShowCalculator(true)}
              className="w-full sm:w-auto rounded-full bg-[#D85C2C] px-6 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(216,92,44,0.28)] hover:bg-[#e3733a] transition-transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <Zap className="h-4 w-4" />
              Calculator
            </button>
          )}
        </div>

        {/* Top Stats Cards */}
        <div className="hidden gap-4 md:grid md:grid-cols-2 xl:grid-cols-4">
          {topCards.map((card) => {
            const Icon = card.icon;
            return (
              <article key={card.label} className={`relative overflow-hidden rounded-xl shadow-sm transition-shadow hover:shadow-md ${card.cardTone} ${card.textTone}`}>
                <div className="p-5">
                  <p className="text-3xl font-bold leading-none tracking-tight">{card.value}</p>
                  <p className="mt-2 text-sm font-medium opacity-90">{card.label}</p>
                </div>
                <Icon className="pointer-events-none absolute right-3 top-3 h-10 w-10 opacity-20" />
                <footer
                  onClick={() => navigate("/quotes/all")}
                  className={`flex items-center justify-center gap-1 py-2 text-xs font-semibold uppercase tracking-wide ${card.footerTone} bg-opacity-40 cursor-pointer hover:opacity-80 transition-opacity`}
                >
                  More info
                </footer>
              </article>
            );
          })}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="inline-flex min-w-max rounded-2xl border border-gray-200 dark:border-white/8 bg-gray-100 dark:bg-[#0f141b] p-1.5 shadow-sm dark:shadow-[0_8px_18px_rgba(0,0,0,0.2)] mb-6">
            <TabsTrigger
              value="overview"
              className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-[#131923] data-[state=active]:text-gray-900 dark:data-[state=active]:text-white text-gray-500 dark:text-[#98a3b0] hover:text-gray-700 dark:hover:text-white"
            >
              <BarChart className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="report"
              className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-[#131923] data-[state=active]:text-gray-900 dark:data-[state=active]:text-white text-gray-500 dark:text-[#98a3b0] hover:text-gray-700 dark:hover:text-white"
            >
              <TrendingUp className="h-4 w-4" />
              Reports
            </TabsTrigger>
            <TabsTrigger
              value="calendar"
              className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-[#131923] data-[state=active]:text-gray-900 dark:data-[state=active]:text-white text-gray-500 dark:text-[#98a3b0] hover:text-gray-700 dark:hover:text-white"
            >
              <CalendarIcon className="h-4 w-4" />
              Calendar
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
              <div className="space-y-3 min-w-0">
                {/* Recent Quotes - no card wrapper, directly on background */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Quotes</h3>
                    <div className="text-sm text-gray-500 dark:text-white/55">{dashboardData.allQuotes.length} total</div>
                  </div>

                  {!user ? (
                    <div className="text-center py-12 bg-gray-50 dark:bg-[#0f141b] rounded-xl">
                      <FileText className="h-12 w-12 text-gray-300 dark:text-white/20 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Sign in to view your quotes</h3>
                      <p className="text-sm text-gray-500 dark:text-white/55 mb-6">Create an account to start generating quotes and managing your projects.</p>
                      <button
                        onClick={() => navigate("/auth")}
                        className="rounded-full bg-[#f0514e] px-6 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(240,81,78,0.28)] hover:bg-[#d83a31] transition-transform hover:-translate-y-0.5"
                      >
                        Sign In / Create Account
                      </button>
                    </div>
                  ) : dashboardData.recentQuotes.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 dark:bg-[#0f141b] rounded-xl">
                      <FileText className="h-12 w-12 text-gray-300 dark:text-white/20 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No quotes yet</h3>
                      <p className="text-sm text-gray-500 dark:text-white/55 mb-6">Create your first quote to get started!</p>
                      <button
                        onClick={() => navigate("/quotes/new")}
                        className="rounded-full bg-[#D85C2C] px-6 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(216,92,44,0.28)] hover:bg-[#e3733a] transition-transform hover:-translate-y-0.5"
                      >
                        New Quote
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[600px] border-collapse">
                        <thead className="bg-gray-50 dark:bg-[#0f141b]">
                          <tr>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-white/55">Title</th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-white/55">Client</th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-white/55">Amount</th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-white/55">Status</th>
                            <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-white/55">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dashboardData.recentQuotes.map((quote: any) => (
                            <tr key={quote.id} className="border-t border-gray-200 dark:border-white/8 even:bg-gray-50/50 dark:even:bg-[#10151c]">
                              <td className="px-4 py-3">
                                <p className="font-semibold text-gray-900 dark:text-white text-sm">{quote.title}</p>
                                <p className="mt-0.5 text-xs text-gray-500 dark:text-white/45">{quote.location || "N/A"}</p>
                              </td>
                              <td className="px-4 py-3 text-gray-600 dark:text-white/75 text-sm">{quote.client_name || "Client"}</td>
                              <td className="px-4 py-3 font-mono text-gray-600 dark:text-white/75 text-sm">
                                KSh {formatCurrency(quote.total_amount)}
                              </td>
                              <td className="px-4 py-3">
                                <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${statusToneMap[quote.status] ?? "bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-white/85"}`}>
                                  {quote.status.replace(/_/g, " ")}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <button
                                  onClick={() => navigate(`/quotes/${quote.id}`)}
                                  className="rounded-full bg-[#D85C2C] px-4 py-1.5 text-xs font-bold text-white shadow-[0_4px_12px_rgba(216,92,44,0.25)] hover:bg-[#e3733a] transition-transform hover:-translate-y-0.5"
                                >
                                  View
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              <aside className="space-y-6">
                {!user ? (
                  <div className="bg-gray-50 dark:bg-[#0f141b] rounded-xl p-5">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Get Started</h3>
                    <div className="mt-4 space-y-3">
                      <p className="text-sm text-gray-500 dark:text-white/55">
                        Create an account to generate construction quotes, upload plans, and manage your projects.
                      </p>
                      <button
                        onClick={() => navigate("/auth?mode=signup")}
                        className="w-full rounded-full bg-[#f0514e] px-6 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(240,81,78,0.28)] hover:bg-[#d83a31] transition-transform hover:-translate-y-0.5"
                      >
                        Create Account
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Quick Actions - no card wrapper */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
                      <div className="space-y-3">
                        <button
                          type="button"
                          onClick={() => navigate("/quotes/new")}
                          className="flex w-full items-center justify-between rounded-full border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#10151c] px-4 py-3 text-left text-sm font-bold text-gray-700 dark:text-white/85 transition hover:bg-gray-100 dark:hover:bg-[#111821] hover:-translate-y-0.5"
                        >
                          New Quote
                          <ArrowRightCircle className="h-4 w-4" style={{ color: ORANGE }} />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate("/upload/plan")}
                          className="flex w-full items-center justify-between rounded-full border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#10151c] px-4 py-3 text-left text-sm font-bold text-gray-700 dark:text-white/85 transition hover:bg-gray-100 dark:hover:bg-[#111821] hover:-translate-y-0.5"
                        >
                          Upload Plan
                          <ArrowRightCircle className="h-4 w-4" style={{ color: ORANGE }} />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate("/quotes/all")}
                          className="flex w-full items-center justify-between rounded-full border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#10151c] px-4 py-3 text-left text-sm font-bold text-gray-700 dark:text-white/85 transition hover:bg-gray-100 dark:hover:bg-[#111821] hover:-translate-y-0.5"
                        >
                          All Quotes
                          <ArrowRightCircle className="h-4 w-4" style={{ color: ORANGE }} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowCalculator(true)}
                          className="flex w-full items-center justify-between rounded-full border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#10151c] px-4 py-3 text-left text-sm font-bold text-gray-700 dark:text-white/85 transition hover:bg-gray-100 dark:hover:bg-[#111821] hover:-translate-y-0.5"
                        >
                          Cost Calculator
                          <ArrowRightCircle className="h-4 w-4" style={{ color: ORANGE }} />
                        </button>
                      </div>
                    </div>

                    {/* Overview - no card wrapper */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Overview</h3>
                      <div className="space-y-3 text-sm">
                        <div className="flex items-center justify-between rounded-xl bg-gray-50 dark:bg-[#10151c] px-4 py-3">
                          <span className="text-gray-600 dark:text-white/75">Pending approval</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{dashboardData.pendingQuotes}</span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-gray-50 dark:bg-[#10151c] px-4 py-3">
                          <span className="text-gray-600 dark:text-white/75">In progress</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{totalInProgress}</span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-gray-50 dark:bg-[#10151c] px-4 py-3">
                          <span className="text-gray-600 dark:text-white/75">Completed</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{dashboardData.completedProjects}</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Upcoming Events - no card wrapper */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Upcoming Events</h3>
                  <div className="space-y-3">
                    {dashboardData.upcomingEvents.length > 0 ? (
                      dashboardData.upcomingEvents.map((event: any) => (
                        <div key={event.id} className="flex items-center justify-between rounded-xl bg-gray-50 dark:bg-[#10151c] px-4 py-3">
                          <div>
                            <p className="text-sm font-semibold text-gray-900 dark:text-white">{event.title}</p>
                            <p className="text-xs text-gray-500 dark:text-white/45 mt-0.5">
                              {format(new Date(event.event_date), "MMM d, yyyy")}
                              {event.event_time && ` at ${event.event_time}`}
                            </p>
                          </div>
                          <Clock className="h-4 w-4 text-gray-400 dark:text-white/30" />
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4">
                        <CalendarIcon className="h-8 w-8 text-gray-300 dark:text-white/20 mx-auto mb-2" />
                        <p className="text-sm text-gray-500 dark:text-white/55">No upcoming events</p>
                      </div>
                    )}
                  </div>
                </div>
              </aside>
            </div>
          </TabsContent>

          <TabsContent value="report">
            <div className="bg-gray-50 dark:bg-[#0f141b] rounded-xl p-6">
              {user ? (
                <Reports />
              ) : (
                <div className="text-center py-12">
                  <TrendingUp className="h-12 w-12 text-gray-300 dark:text-white/20 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Sign in to view reports</h3>
                  <button
                    onClick={() => navigate("/auth")}
                    className="rounded-full bg-[#f0514e] px-6 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(240,81,78,0.28)] hover:bg-[#d83a31] transition-transform hover:-translate-y-0.5"
                  >
                    Sign In
                  </button>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="calendar">
            <div className="bg-gray-50 dark:bg-[#0f141b] rounded-xl p-6">
              <Calendar />
            </div>
          </TabsContent>
        </Tabs>

      </div>

      <QSCalculator
        isOpen={showCalculator}
        onClose={() => setShowCalculator(false)}
      />
    </div>
  );
};

export default Dashboard;
