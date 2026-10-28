import { useState, useEffect, useMemo, useRef } from "react";
import { PAYMENTS_ENABLED } from "@/config/payments";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Loader,
  ArrowLeft,
  Pen,
  FileText,
  TrendingUp,
  Trash2,
  Lock,
  Timer,
  CreditCard,
  RotateCcw,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import ProjectProgress from "@/components/ProjectProgress";
import { QuoteExportDialog } from "@/components/QuoteExportDialog";
import BOQCustomizerSidebar from "@/components/BOQCustomizerSidebar";
import {
  BOQCustomization,
  BOQClientEdit,
  BOQCustomPage,
  DEFAULT_BOQ_CUSTOMIZATION,
} from "@/types/boqCustomization";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import BOQDocumentPreview from "@/components/BOQDocumentPreview";

const QuoteDetailsPage = () => {
  const { quoteId } = useParams<{ quoteId: string }>();
  const navigate = useNavigate();
  const { profile, user } = useAuth();
  const { toast } = useToast();

  const [quote, setQuote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  // ---- BOQ Studio state (left customizer sidebar) ----
  const [customization, setCustomization] = useState<BOQCustomization>(
    DEFAULT_BOQ_CUSTOMIZATION,
  );
  const [clientInfo, setClientInfo] = useState<BOQClientEdit>({
    title: "",
    clientName: "",
    clientEmail: "",
    location: "",
    projectType: "",
    houseType: "",
    region: "",
    date: "",
    boqReference: "",
    drawingReference: "",
  });
  const [studioLoaded, setStudioLoaded] = useState(false);
  const [savingClient, setSavingClient] = useState(false);
  const [mobileStudioOpen, setMobileStudioOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const quoteInitRef = useRef(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageContent, setNewPageContent] = useState('');
  const [newPageEnabled, setNewPageEnabled] = useState(false);

  // 2-minute view window: every time an unpaid viewer opens a quote they
  // get 2:00 of view-only access, then the page locks until payment.
  // Editing (Edit Quote, saving client info) and exports (Generate BOQ)
  // always require a completed payment.
  // TEMP DEV BYPASS — set to true to disable the preview lock while testing.
  const DEV_ALLOW_FULL_VIEW = !PAYMENTS_ENABLED;
  const PREVIEW_MS = 2 * 60 * 1000;
  const [payChecked, setPayChecked] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [msLeft, setMsLeft] = useState<number | null>(null);
  const [checkingPay, setCheckingPay] = useState(false);
  // Payments disabled — never lock the preview. Logic preserved so it can
  // be re-enabled by flipping PAYMENTS_ENABLED back to true.
  const locked = false;
  // Editing + exporting always need a completed payment (never free,
  // not even inside the 2-minute view window). When payments are disabled
  // every quote gets full access.
  const hasFullAccess = DEV_ALLOW_FULL_VIEW || (payChecked && isPaid);

  // True export preview: the exact PDF document the paid download
  // generates (same component + data, minus the AI material schedule).

  // Load per-quote studio settings
  useEffect(() => {
    quoteInitRef.current = false;
    if (!quoteId) return;
    try {
      const raw = localStorage.getItem(`boq_studio_${quoteId}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        setCustomization({ ...DEFAULT_BOQ_CUSTOMIZATION, ...parsed });
      } else {
        setCustomization(DEFAULT_BOQ_CUSTOMIZATION);
      }
    } catch {
      setCustomization(DEFAULT_BOQ_CUSTOMIZATION);
    }
    setStudioLoaded(true);
  }, [quoteId]);

  // Persist studio settings per quote
  useEffect(() => {
    if (!quoteId || !studioLoaded) return;
    try {
      localStorage.setItem(
        `boq_studio_${quoteId}`,
        JSON.stringify(customization),
      );
    } catch {
      // storage full / unavailable — preview still works
    }
  }, [customization, quoteId, studioLoaded]);

  // Effective project info: sidebar client edits win, quote is the fallback.
  // Branding (logo / company / consultant / contractor) comes from the studio.
  const projectInfo = useMemo(
    () => ({
      title: clientInfo.title || quote?.title || "Quote",
      companyName:
        customization.branding.companyName || profile?.company || "",
      clientName: clientInfo.clientName || quote?.client_name || "",
      clientEmail: clientInfo.clientEmail || quote?.client_email || "",
      location: clientInfo.location || quote?.location || "",
      projectType: clientInfo.projectType || quote?.project_type || "",
      houseType: clientInfo.houseType || quote?.house_type || "",
      region: clientInfo.region || quote?.region || "",
      floors: quote?.floors || 1,
      date:
        clientInfo.date ||
        (quote?.updated_at
          ? new Date(quote.updated_at).toLocaleDateString()
          : new Date().toLocaleDateString()),
      logoUrl:
        customization.branding.logoUrl || profile?.avatar_url || "",
      companyTagline: customization.branding.companyTagline || "",
      consultant: customization.branding.consultant || "",
      contractor: customization.branding.contractor || "",
      drawingReference: clientInfo.drawingReference || "",
      boqReference: clientInfo.boqReference || "",
    }),
    [clientInfo, quote, customization.branding, profile?.company, profile?.avatar_url],
  );

  const checkPayment = async () => {
    if (!quoteId) return false;
    setCheckingPay(true);
    try {
      const { quotePaymentService } = await import(
        "@/services/quotePaymentService"
      );
      const payment = await quotePaymentService.getQuotePaymentStatus(quoteId);
      const paid = payment?.payment_status === "completed";
      setIsPaid(paid);
      return paid;
    } catch {
      return false;
    } finally {
      setCheckingPay(false);
      setPayChecked(true);
    }
  };

  useEffect(() => {
    if (!quoteId || !profile?.id) return;
    let cancelled = false;
    // Every click on "view" starts a brand-new 2-minute window.
    setMsLeft(null);
    checkPayment().then((paid) => {
      if (cancelled || paid) return;
      try {
        const key = `jtech_preview_${profile.id}_${quoteId}`;
        const expiresAt = Date.now() + PREVIEW_MS;
        localStorage.setItem(key, String(expiresAt));
        if (!cancelled) setMsLeft(PREVIEW_MS);
      } catch {
        if (!cancelled) setMsLeft(PREVIEW_MS);
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteId, profile?.id]);

  useEffect(() => {
    if (payChecked && !isPaid && msLeft !== null && msLeft > 0) {
      const t = setTimeout(() => setMsLeft((v) => (v === null ? v : v - 1000)), 1000);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [payChecked, isPaid, msLeft]);

  const previewLabel =
    msLeft === null
      ? ""
      : `${Math.floor(msLeft / 60000)}:${String(
          Math.floor((msLeft % 60000) / 1000),
        ).padStart(2, "0")}`;

  const goToPayment = () => {
    navigate("/payments/quote", {
      state: {
        quoteId: quote?.id || quoteId,
        quoteTitle: quote?.title || "Quote",
        amount: 200,
      },
    });
  };

  useEffect(() => {
    if (quoteId) {
      fetchQuoteDetails();
    }
  }, [quoteId]);

  // Seed the studio sidebar from the loaded quote + profile (once per quote).
  useEffect(() => {
    if (!quote || quoteInitRef.current) return;
    quoteInitRef.current = true;
    setClientInfo({
      title: quote.title || "",
      clientName: quote.client_name || "",
      clientEmail: quote.client_email || "",
      location: quote.location || "",
      projectType: quote.project_type || "",
      houseType: quote.house_type || "",
      region: quote.region || "",
      date: quote.updated_at
        ? new Date(quote.updated_at).toLocaleDateString()
        : new Date().toLocaleDateString(),
      boqReference: "",
      drawingReference: "",
    });
    setCustomization((prev) => ({
      ...prev,
      branding: {
        ...prev.branding,
        companyName: prev.branding.companyName || profile?.company || "",
        logoUrl: prev.branding.logoUrl || profile?.avatar_url || "",
      },
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quote]);

  const fetchQuoteDetails = async () => {
    try {
      const { data, error } = await supabase
        .from("quotes")
        .select("*")
        .eq("id", quoteId)
        .single();

      if (error) throw error;

      // Check if user has access to this quote
      if (data.user_id !== profile?.id && !profile?.is_admin) {
        navigate("/quotes/all");
        toast({
          variant: "destructive",
          title: "Access Denied",
          description: "You don't have access to this quote.",
        });
        return;
      }

      setQuote(data);
    } catch (error) {
      console.error("Error fetching quote:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load quote details",
      });
      navigate("/quotes/all");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveClient = async () => {
    if (!quoteId || !quote) return;
    if (!hasFullAccess) {
      toast({
        variant: "destructive",
        title: "Payment required",
        description: "Pay 200 KSH to unlock editing before saving changes.",
      });
      return;
    }
    setSavingClient(true);
    try {
      const { error } = await supabase
        .from("quotes")
        .update({
          title: clientInfo.title,
          client_name: clientInfo.clientName,
          client_email: clientInfo.clientEmail,
          location: clientInfo.location,
          project_type: clientInfo.projectType,
          house_type: clientInfo.houseType,
          region: clientInfo.region,
        })
        .eq("id", quoteId);
    if (error) throw error;
    setQuote((prev: any) => ({
      ...prev,
      title: clientInfo.title,
      client_name: clientInfo.clientName,
      client_email: clientInfo.clientEmail,
      location: clientInfo.location,
      project_type: clientInfo.projectType,
      house_type: clientInfo.houseType,
      region: clientInfo.region,
    }));
    toast({
      title: "Client info saved",
      description: "The quote was updated with the new details.",
    });
  } catch (error) {
    toast({
      variant: "destructive",
      title: "Error",
      description:
        error instanceof Error ? error.message : "Failed to save client info",
    });
  } finally {
    setSavingClient(false);
  }
  };

  const handleAddNewPage = () => {
    if (!newPageTitle.trim()) return;
    const newPage: BOQCustomPage = {
      id: `custom-${Date.now()}`,
      title: newPageTitle,
      content: newPageContent,
    };
    setCustomization((prev) => ({
      ...prev,
      customPages: [...prev.customPages, newPage],
    }));
    // reset fields
    setNewPageTitle('');
    setNewPageContent('');
    setNewPageEnabled(false);
  };

  const handleResetStudio = () => {
    setCustomization({
      ...DEFAULT_BOQ_CUSTOMIZATION,
      branding: {
        ...DEFAULT_BOQ_CUSTOMIZATION.branding,
        companyName: profile?.company || "",
        logoUrl: profile?.avatar_url || "",
      },
    });
    toast({
      title: "Studio reset",
      description: "All BOQ styling was restored to defaults.",
    });
  };

  const handleDeleteQuote = async () => {
    setDeleting(true);
    try {
      const { error } = await supabase
        .from("quotes")
        .delete()
        .eq("id", quoteId);

    if (error) throw error;

    toast({
      title: "Quote Deleted",
      description: `"${quote.title}" has been deleted successfully.`,
    });
    navigate("/quotes/all");
  } catch (error) {
    toast({
      variant: "destructive",
      title: "Error",
      description:
        error instanceof Error ? error.message : "Failed to delete quote",
    });
    setDeleting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-gray-100 text-gray-800 hover:bg-gray-200";
      case "planning":
        return "bg-purple-100 text-purple-800 hover:bg-purple-200";
      case "started":
        return "bg-blue-100 text-blue-800 hover:bg-blue-200";
      case "in_progress":
        return "bg-amber-100 text-amber-800 hover:bg-amber-200";
      case "completed":
        return "bg-green-100 text-green-800 hover:bg-green-200";
      case "on_hold":
        return "bg-red-100 text-red-800 hover:bg-red-200";
      default:
        return "bg-gray-100 text-gray-800 hover:bg-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="animate-spin rounded-full h-8 w-8" />
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-8">
        <Button
          variant="outline"
          onClick={() => navigate("/quotes/all")}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Card className="rounded-none">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground text-lg">Quote not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const formattedDate = new Date(quote.updated_at).toLocaleDateString("en-KE", {
    timeZone: "Africa/Nairobi",
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const docPages: { key: string; label: string; on: boolean }[] = [
    { key: "cover", label: "Cover page", on: customization.sections.coverPage },
    {
      key: "prelims",
      label: "Preliminaries",
      on: customization.sections.preliminaries,
    },
    {
      key: "boq",
      label: `BOQ tables (${(quote.boq_data || []).length} sections)`,
      on: customization.sections.boqTables,
    },
    {
      key: "materials",
      label: "Material schedule",
      on: customization.sections.materialSchedule,
    },
    {
      key: "equipment",
      label: "Equipment",
      on: customization.sections.equipment,
    },
    {
      key: "services"
      ,
      label: "Services",
      on: customization.sections.services,
    },
    {
      key: "subs",
      label: "Subcontractors",
      on: customization.sections.subcontractors,
    },
    {
      key: "addons",
      label: "Additional items",
      on: customization.sections.addons,
    },
    {
      key: "summary",
      label: "Cost summary",
      on: customization.sections.costSummary,
    },
  ];

  const timerProps = {
    msLeft,
    locked,
    payChecked,
    isPaid,
    DEV_ALLOW_FULL_VIEW,
    onGoToPayment: goToPayment,
    onCheckPayment: checkPayment,
    checkingPay,
  };

  const studioSidebar = (
    <BOQCustomizerSidebar
      customization={customization}
      onChange={setCustomization}
      clientInfo={clientInfo}
      onClientChange={setClientInfo}
      onSaveClient={handleSaveClient}
      savingClient={savingClient}
      onReset={handleResetStudio}
      timer={timerProps}
    />
  );

  return (
    <div className="min-h-screen animate-fade-in transition-colors duration-500 bg-white dark:bg-[#08090b]">
      <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
        {/* Left sidebar — BOQ Studio tools (Quote Builder steps style) */}
        <aside className="w-80 flex-shrink-0 hidden lg:block h-full overflow-y-auto mr-2 p-4">
          {studioSidebar}
        </aside>

        {/* Main preview column — just the BOQ */}
        <main className="flex-1 overflow-y-auto">
         <div className="max-w-[210mm] mx-auto px-4 sm:px-6 py-8">
           <div
             className={`grid gap-6 ${locked ? "blur-md pointer-events-none select-none" : ""}`}
           >
 {/* Centered BOQ document preview */}
            <BOQDocumentPreview
              quote={quote}
              projectInfo={projectInfo}
              customization={customization}
            />
            </div>
          </div>
        </main>

        {/* Right sidebar — document outline + quick styling (xl screens) */}
        <aside className="w-72 flex-shrink-0 hidden xl:block h-full overflow-y-auto ml-2 p-4">
             <div className="flex flex-col h-full py-2 space-y-4">
               <div className="flex items-center gap-3 px-1">
                 <div
                   className="flex h-10 w-10 items-center justify-center rounded-xl"
                   style={{ backgroundColor: customization.secondary }}
                 >
                   <FileText className="h-5 w-5 text-white" />
                 </div>
                 <div className="min-w-0">
                   <h3 className="truncate text-base font-bold tracking-tight text-gray-900 dark:text-white">
                     Document
                   </h3>
                   <p className="text-xs font-medium text-gray-500 dark:text-[#7f8a97]">
                     {docPages.filter((p) => p.on).length} of {docPages.length} pages
                   </p>
                 </div>
               </div>

               <div className="mx-1 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
                 <div
                   className="h-full rounded-full transition-all duration-500"
                   style={{
                     width: `${(docPages.filter((p) => p.on).length / docPages.length) * 100}%`,
                     backgroundColor: customization.secondary,
                   }}
                 />
               </div>

               <div className="flex-1 space-y-1 overflow-y-auto pr-1">
                 {docPages.map((p, idx) => (
                   <div
                     key={p.key}
                     className="flex w-full items-center gap-3 rounded-none px-3 py-2 text-left"
                   >
                     <span className="w-5 text-center font-medium">{idx + 1}.</span>
                     <span className="min-w-0 flex-1">
                       <span
                         className={`block truncate text-sm leading-tight ${p.on ? "font-medium text-gray-900 dark:text-white" : "font-medium text-gray-400 dark:text-white dark:opacity-35 line-through"}`}
                       >
                         {p.label}
                       </span>
                     </span>
                     <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{p.on ? "On" : "Off"}</span>
                   </div>
                 ))}
                  {customization.customPages.map((p, idx) => (
                    <div
                      key={p.id}
                      className="flex w-full items-center gap-3 rounded-none px-3 py-2 text-left"
                    >
                      <span className="w-5 text-center font-medium">{docPages.length + idx + 1}.</span>
                      <span className="min-w-0 flex-1">
                        <span
                          className="block truncate text-sm leading-tight font-medium text-gray-900 dark:text-white"
                        >
                          {p.title}
                        </span>
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">On</span>
                    </div>
                  ))}
               </div>

               {/* Page customization tools */}
               <div className="mt-4 p-3 rounded-lg border bg-gray-50 dark:bg-gray-900/20">
                 <div className="mb-3">
                   <Label htmlFor="new-page-title">Page Title</Label>
                   <Input
                     id="new-page-title"
                     value={newPageTitle}
                     onChange={(e) => setNewPageTitle(e.target.value)}
                     placeholder="Enter page title"
                   />
                 </div>
                 <div className="mb-3">
                   <Label htmlFor="new-page-content">Page Content (optional)</Label>
                   <Textarea
                     id="new-page-content"
                     value={newPageContent}
                     onChange={(e) => setNewPageContent(e.target.value)}
                     placeholder="Enter page content"
                     className="h-20"
                   />
                 </div>
                 <div className="flex items-center space-x-3">
                   <Switch
                     checked={newPageEnabled}
                     onCheckedChange={setNewPageEnabled}
                     className="ml-2"
                   />
                   <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Enabled</span>
                 </div>
                 <div className="mt-3">
                   <Button onClick={handleAddNewPage} className="w-full">
                     Add Page
                   </Button>
                 </div>
               </div>
              </div>
        </aside>
      </div>

      <Sheet open={mobileStudioOpen} onOpenChange={setMobileStudioOpen}>
        <SheetContent side="left" className="w-[85vw] sm:max-w-sm overflow-y-auto">
          <SheetHeader>
            <SheetTitle>BOQ Studio</SheetTitle>
          </SheetHeader>
          <div className="mt-4 h-[calc(100vh-8rem)] overflow-y-auto">
            {studioSidebar}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default QuoteDetailsPage;