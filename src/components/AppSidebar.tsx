import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  LayoutDashboard,
  Building2,
  Eye,
  Settings,
  Calculator as CalculatorIcon,
  LogOut,
  LogIn,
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
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  const currentRoute = location.pathname;
  const isActive = (path: string) => currentRoute === path;

  const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    ...(user
      ? [
          { path: "/quotes/new", label: "New Quote", icon: Building2 },
          { path: "/quotes/all", label: "All Quotes", icon: Eye },
          { path: "/variables", label: "Settings", icon: Settings },
        ]
      : []),
  ];

  const handleSignOut = async () => {
    setShowSignOutConfirm(false);
    await signOut();
    toast({ title: "Signed out successfully" });
  };

  return (
    <Sidebar collapsible="icon" variant="sidebar" className="bg-gray-50 dark:bg-[#0f141b] [&_[data-sidebar=sidebar]]:bg-transparent border-0"
        style={{
          "--sidebar-foreground": "white",
          "--sidebar-accent": "rgba(255,255,255,0.15)",
          "--sidebar-accent-foreground": "white",
          "--sidebar-border": "transparent",
        } as React.CSSProperties}>
        <SidebarHeader className="p-4 pb-2 pt-8">
        <Link to="/dashboard" className="flex items-center gap-2.5 group">
          <img src="/logo.png" alt="JTech" className="h-10 w-auto" />
            <span className="cpanel-logo text-[28px] group-data-[collapsible=icon]:hidden">
              <span className="text-gray-900">jTech</span>
            </span>
        </Link>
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
                      isActive={isActive(item.path)}
                      tooltip={item.label}
                    >
                      <Link to={item.path} onClick={() => {}}>
                        <Icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Quick Calculator"
                  onClick={() => navigate("/calculator")}
                >
                  <CalculatorIcon />
                  <span>Calculator</span>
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
                  tooltip="Toggle theme"
                  onClick={() => {}}
                  className="group-data-[collapsible=icon]:!px-0"
                >
                  <ThemeToggle />
                  <span className="group-data-[collapsible=icon]:hidden text-white/80">Theme</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        {user ? (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" className="group-data-[collapsible=icon]:!p-2">
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarFallback className="rounded-lg text-xs font-medium">
                    {(profile?.name || user.email || "U")?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate font-medium text-white">{profile?.name || "User"}</span>
                  <span className="truncate text-xs text-white/60">{user.email}</span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <AlertDialog open={showSignOutConfirm} onOpenChange={setShowSignOutConfirm}>
                <AlertDialogTrigger asChild>
                  <SidebarMenuButton
                    size="sm"
                    className="w-full text-red-300 hover:text-red-200 group-data-[collapsible=icon]:!justify-center"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="group-data-[collapsible=icon]:hidden">Sign out</span>
                  </SidebarMenuButton>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-2xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Sign Out</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to sign out as <span className="font-medium">{profile?.name || user.email}</span>?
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
        ) : (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => navigate("/dashboard")}
                className="w-full text-[#b7ff4a] hover:text-[#c4ff67] group-data-[collapsible=icon]:!justify-center"
              >
                <LogIn className="h-4 w-4" />
                <span className="group-data-[collapsible=icon]:hidden">Sign In</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
      </SidebarFooter>

    </Sidebar>
  );
};

export default AppSidebar;
