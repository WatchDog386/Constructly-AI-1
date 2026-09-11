import React from "react";
import NavbarSection from "@/components/sections/NavbarSection";
import CTABanner from "@/components/sections/CTABanner";
import PageFooter from "@/components/PageFooter";

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
    .font-display { font-family: 'Outfit', sans-serif; }
  `}</style>
);

interface PublicLayoutProps {
  children: React.ReactNode;
}

const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  const scrollTo = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen antialiased font-display">
      <GlobalStyles />
      <div className="bg-white dark:bg-[#111111] w-full">
        <NavbarSection scrollTo={scrollTo} setDemoOpen={() => {}} />
        {children}
      </div>
      <CTABanner scrollTo={scrollTo} />
      <PageFooter scrollTo={scrollTo} />
    </div>
  );
};

export default PublicLayout;
