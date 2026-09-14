import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Building2,
  Eye,
  Settings,
  Calculator as CalculatorIcon,
  LogOut,
  User,
  HelpCircle,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const AppSidebar = () => {
  const { user, profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { toggleSidebar } = useSidebar();
  const currentRoute = location.pathname;
  const isActive = (path: string) => currentRoute === path;
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  const handleSignOut = async () => {
    setShowSignOutConfirm(false);
    await signOut();
    toast({ title: "Signed out successfully" });
    navigate("/");
  };

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/quotes/new", label: "New Quote", icon: Building2 },
    { path: "/quotes/all", label: "All Quotes", icon: Eye },
    { path: "/variables", label: "Settings", icon: Settings },
  ];

  const countryFlags: Record<string, string> = {
    Kenya: "🇰🇪",
    "United States": "🇺🇸",
    "United Kingdom": "🇬🇧",
    Canada: "🇨🇦",
    Australia: "🇦🇺",
    Germany: "🇩🇪",
    France: "🇫🇷",
    India: "🇮🇳",
    Nigeria: "🇳🇬",
    "South Africa": "🇿🇦",
  };
  const countryFlag = profile?.country
    ? countryFlags[profile.country] || ""
    : "";

  return (
    <Sidebar collapsible="icon" variant="sidebar" className="border-0"
        style={{
          "--sidebar-background": "217 46% 20%",
          "--sidebar-foreground": "0 0% 98%",
          "--sidebar-accent": "217 46% 25%",
          "--sidebar-accent-foreground": "0 0% 98%",
          "--sidebar-border": "transparent",
          "--sidebar-ring": "rgba(255,255,255,0.2)",
        } as React.CSSProperties}>
        <SidebarHeader className="p-4 pb-2 pt-8">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              {countryFlag && <span className="text-lg">{countryFlag}</span>}
              {(profile?.company || profile?.name) && (
                <span className="truncate text-base font-bold text-white">
                  {profile?.company || profile?.name}
                </span>
              )}
            </div>
            {profile?.location && (
              <span className="text-xs text-white/60">{profile.location}</span>
            )}
          </div>
        </SidebarHeader>

      <SidebarContent className="pt-8">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      asChild
                      size="lg"
                      isActive={isActive(item.path)}
                      tooltip={item.label}
                      className="rounded-none"
                    >
                      <Link to={item.path} className="text-base font-medium text-white rounded-none">
                        <Icon className="h-5 w-5 text-white" />
                        <span className="text-base font-semibold text-white">{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  tooltip="Quick Calculator"
                  onClick={() => navigate("/calculator")}
                  className="rounded-none"
                >
                  <CalculatorIcon className="h-5 w-5 text-white" />
                  <span className="text-base font-semibold text-white">Calculator</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  tooltip="Profile"
                  onClick={() => navigate("/profile")}
                  className="rounded-none"
                >
                  <User className="h-5 w-5 text-white" />
                  <span className="text-base font-semibold text-white">Profile</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  tooltip="User Guide"
                  onClick={() => navigate("/guide")}
                  className="rounded-none"
                >
                  <HelpCircle className="h-5 w-5 text-white" />
                  <span className="text-base font-semibold text-white">User Guide</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <AlertDialog open={showSignOutConfirm} onOpenChange={setShowSignOutConfirm}>
                  <AlertDialogTrigger asChild>
                    <SidebarMenuButton
                      size="lg"
                      tooltip="Sign Out"
                      className="w-full text-red-300 hover:text-red-200 rounded-none"
                    >
                      <LogOut className="h-5 w-5 text-white" />
                      <span className="text-base font-semibold text-white">Sign Out</span>
                    </SidebarMenuButton>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-2xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Confirm Sign Out</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to sign out as{" "}
                        <span className="font-medium">{profile?.name || user?.email || "User"}</span>?
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleSignOut} className="bg-red-600 hover:bg-red-700">
                        Sign Out
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

    </Sidebar>
  );
};

export default AppSidebar;