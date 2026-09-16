import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { User, LogOut, HelpCircle, Settings2, ChevronDown, Building2, MapPin, } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger, } from "@/components/ui/alert-dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const TopNavbar = () => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    toast({ title: "Signed out successfully" });
    navigate("/");
  };

  const companyName = profile?.company || "";
  const city = profile?.location || profile?.country || "";

  return (
    <nav className="flex items-center gap-4 ml-auto">
      {(companyName || city) && (
        <div className="hidden md:flex items-center gap-4 px-3 py-1.5 text-sm text-gray-600 dark:text-gray-300">
          {companyName && (
            <span className="flex items-center gap-1.5 font-medium text-gray-900 dark:text-white">
              <Building2 className="w-3.5 h-3.5 text-[#D85C2C]" />
              {companyName}
            </span>
          )}
          {city && (
            <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
              <MapPin className="w-3.5 h-3.5" />
              {city}
            </span>
          )}
        </div>
      )}
      <ThemeToggle />

      {user && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <motion.div whileTap={{ scale: 0.97 }}>
              <Button variant="ghost" size="icon" className="rounded-lg">
                <Avatar className="w-7 h-7">
                  <AvatarImage src={profile?.avatar_url || undefined} />
                  <AvatarFallback className="text-sm">
                    <User className="w-4 h-4" />
                  </AvatarFallback>
                </Avatar>
              </Button>
            </motion.div>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-64 border border-border shadow-xl rounded-xl p-2"
          >
            <div className="px-3 py-2 border-b border-border mb-1">
              <p className="text-sm font-medium text-foreground truncate">
                {profile?.name || user.email}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user.email}
              </p>
            </div>

            <DropdownMenuItem
              onClick={() => navigate("/profile")}
              className="flex items-center gap-3 p-3 rounded-lg cursor-pointer"
            >
              <User className="w-4 h-4 text-primary" />
              <div>
                <p className="font-medium text-sm">Profile</p>
                <p className="text-xs text-muted-foreground">
                  Manage your account
                </p>
              </div>
            </DropdownMenuItem>

            {profile?.is_admin && (
              <DropdownMenuItem
                onClick={() => navigate("/admin")}
                className="flex items-center gap-3 p-3 rounded-lg cursor-pointer"
              >
                <Settings2 className="w-4 h-4 text-primary" />
                <div>
                  <p className="font-medium text-sm">Admin Dashboard</p>
                  <p className="text-xs text-muted-foreground">
                    System administration
                  </p>
                </div>
              </DropdownMenuItem>
            )}

            <DropdownMenuItem
              onClick={() => navigate("/guide")}
              className="flex items-center gap-3 p-3 rounded-lg cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-primary" />
              <div>
                <p className="font-medium text-sm">User Guide</p>
                <p className="text-xs text-muted-foreground">
                  Learn how to use the app
                </p>
              </div>
            </DropdownMenuItem>

            <DropdownMenuSeparator className="my-1" />
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <div className="flex items-center gap-3 p-3 rounded-lg cursor-pointer text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors">
                  <LogOut className="w-4 h-4" />
                  <div>
                    <p className="font-medium text-sm">Sign Out</p>
                    <p className="text-xs text-red-500">End your session</p>
                  </div>
                </div>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-2xl shadow-xl">
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <LogOut className="w-5 h-5 text-red-500" />
                    Confirm Sign Out
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to sign out as{" "}
                    <span className="font-medium text-foreground">
                      {profile?.name || user.email}
                    </span>
                    ?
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
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </nav>
  );
};

export default TopNavbar;