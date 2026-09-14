import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  ChevronRight,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { motion } from "framer-motion";

// --- Global Styles ---
// Replaced with 'Inter' for a clean, modern corporate look similar to the image
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
    .font-corporate { font-family: 'Inter', sans-serif; }
  `}</style>
);

const NAV_ITEMS = [
  "Home",
  "How It Works",
  "FAQ",
  "Support",
];

const NAV_GROUPS = {
  home: "Home",
  howItWorks: "How It Works",
  faq: "FAQ",
  support: "Support",
};

// --- THEME CONSTANTS ---
// Updated to match the provided image
const THEME = {
  BG: "#1C2F4A",  // Dark blue to match footer
  PANEL: "#F8FAFC",  // Soft white mobile menu panel
  GREEN: "#29D65A",  // Bright green CTA
  TEXT: "#FFFFFF",
  MUTED: "#A0AEC0",
};

interface NavbarProps {
  scrollTo: (sectionId: string) => void;
  setDemoOpen: (open: boolean) => void;
}

const NavbarSection: React.FC<NavbarProps> = ({ scrollTo }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navigateToSection = (item: string) => {
    if (item === "How It Works") {
      // Scroll to the section when already home, otherwise go home first
      // and scroll once the home page has rendered.
      if (location.pathname === "/") {
        scrollTo("how-it-works");
      } else {
        navigate("/");
        setTimeout(() => scrollTo("how-it-works"), 350);
      }
      setMenuOpen(false);
      return;
    }
    const routes: { [key: string]: string } = {
      Home: "/",
      FAQ: "/faq",
      Support: "/guide",
    };
    const route = routes[item] || "/";
    navigate(route);
    window.scrollTo(0, 0);
    setMenuOpen(false);
  };

  const JTechAILogo = () => (
    <div 
      onClick={() => navigate("/")} 
      className="flex items-center gap-1 sm:gap-2 cursor-pointer group"
    >
      <img src="/logo.png" alt="JTech" className="h-10 sm:h-14 w-auto" />
      <span
        className="text-[#29D65A] text-[18px] sm:text-[24px]"
        style={{ fontWeight: 900, fontStyle: "italic", letterSpacing: "-0.06em", transform: "skewX(-6deg)" }}
      >
        <span style={{ display: "inline-block", transform: "skewX(6deg)" }}>jTech</span>
      </span>
    </div>
  );

  return (
    <>
      <GlobalStyles />

      {/* Navbar Wrapper - Matches the hero background */}
      <div className="fixed top-0 left-0 w-full z-[999] font-corporate backdrop-blur-xl border-b border-white/70 shadow-[0_4px_18px_rgba(11,62,116,0.06)]" style={{ backgroundColor: THEME.BG }}>
        
        {/* Main nav */}
        <nav className="flex items-center relative z-20 transition-all duration-300 pt-5 pb-3 sm:pt-5 sm:pb-0 sm:h-[100px]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 w-full">
            <div className="flex items-center justify-between h-full">
              
              {/* Logo */}
              <div className="flex items-center">
                <JTechAILogo />
              </div>

              {/* Desktop nav links */}
              <div className="hidden lg:flex items-center gap-8 justify-center flex-1 h-full">
                {Object.values(NAV_GROUPS).map((item) => (
                  <button
                    key={item}
                    onClick={() => navigateToSection(item)}
                    className="relative uppercase tracking-wide h-full flex items-center text-[13px] font-bold text-white/90 hover:text-white transition-colors group"
                  >
                    {item}
                  </button>
                ))}
              </div>

              {/* Actions Area */}
              <div className="flex items-center">
                {/* Dashboard CTA */}
                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate("/auth?mode=signin")}
                  className="hidden lg:flex items-center justify-center text-white text-[13px] font-bold px-6 py-3 rounded-full transition-all"
                  style={{ backgroundColor: THEME.GREEN }}
                >
                  GO TO DASHBOARD
                </motion.button>

                {/* Mobile Menu Trigger */}
                <div className="lg:hidden ml-4">
                  <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                    <SheetTrigger asChild>
                      <button className="p-2 text-white hover:bg-white/10 rounded transition-colors">
                        <Menu className="h-6 w-6" />
                      </button>
                    </SheetTrigger>

                    <SheetContent
                      side="right"
                      className="w-[280px] sm:w-[300px] p-0 font-corporate border-l-0 shadow-2xl z-[1000]"
                      style={{ backgroundColor: "#1C2F4A" }}
                    >
                      {/* Mobile Header */}
                      <div className="h-full flex flex-col">
                        <div className="p-6 sm:p-8 pb-3 sm:pb-4 border-b border-white/20">
                          <h2 className="text-white text-xl sm:text-2xl font-bold tracking-tight">
                            Menu
                          </h2>
                          <div className="w-8 sm:w-10 h-1 mt-2 rounded-full" style={{ backgroundColor: THEME.GREEN }}></div>
                        </div>

                        <div className="flex flex-col flex-1 px-2 sm:px-4 mt-2 sm:mt-4 space-y-1">
                          {NAV_ITEMS.map((item) => (
                            <button
                              key={item}
                              onClick={() => navigateToSection(item)}
                              className="text-left font-bold text-white/90 uppercase text-[14px] sm:text-[15px] py-4 px-4 hover:bg-white/10 hover:text-white rounded-lg transition-all flex justify-between items-center group"
                            >
                              {item}
                              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 opacity-50 group-hover:opacity-100 transition-opacity" />
                            </button>
                          ))}
                        </div>

                        {/* Mobile Footer Actions */}
                        <div className="p-4 sm:p-6 pb-8 sm:pb-10 border-t border-white/20 bg-white/5">
                          <button
                            onClick={() => {
                              navigate("/auth?mode=signin");
                              setMenuOpen(false);
                            }}
                            className="flex items-center justify-center gap-2 w-full py-4 rounded-full border-0 text-white text-[13px] font-bold uppercase tracking-widest transition-all shadow-md"
                            style={{ backgroundColor: THEME.GREEN }}
                          >
                            Go to Dashboard
                          </button>
                        </div>
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
};

export default NavbarSection;