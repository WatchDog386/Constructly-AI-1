// src/pages/Index.tsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Hero from "@/components/Hero";
import BecomeTeamSection from "@/components/sections/BecomeTeamSection";
import ModernTrendsSection from "@/components/sections/ModernTrendsSection";
import AmazingWorksSection from "@/components/sections/AmazingWorksSection";
import WhoItsForSection from "@/components/sections/WhoItsForSection";
import HowItWorks from "@/components/sections/HowItWorks";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import PricingSection from "@/components/sections/PricingSection";
import PublicLayout from "@/components/PublicLayout";
import { useAuth } from "@/contexts/AuthContext";

const Index = () => {
  const { user, authReady, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (authReady && !loading && user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, authReady, loading, navigate]);

  // Smooth scroll helper
  const scrollTo = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <PublicLayout>
      <style>{`
        .video-container {
          position: relative;
          padding-bottom: 56.25%;
          height: 0;
          overflow: hidden;
          border-radius: 0.75rem;
          border: 1px solid #e5e7eb;
        }
        .video-container video {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          background-color: #000;
        }

        @media (max-width: 640px) {
          html {
            font-size: 15px;
          }
        }
      `}</style>

      {/* Hero Section */}
        <Hero />

      {/* Who It's For Section */}
      <WhoItsForSection scrollTo={scrollTo} />

      {/* Modern Trends Section */}
      <ModernTrendsSection />

      {/* How It Works Section */}
      <HowItWorks />

      {/* Become Team Section */}
      <BecomeTeamSection />

      {/* Testimonials Section */}
      <TestimonialsSection />

      {/* Pricing Section */}
      <PricingSection />
    </PublicLayout>
  );
};

export default Index;

// Adjusted logo sizing and UI spacing
