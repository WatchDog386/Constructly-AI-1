import {
  Phone,
  Mail,
  ShieldCheck,
  FileText,
  Server,
} from "lucide-react";

interface PageFooterProps {
  scrollTo: (section: string) => void;
}

const PageFooter = ({ scrollTo }: PageFooterProps) => {
  const JTechAILogo = () => (
    <div
      onClick={() => scrollTo("top")}
      className="flex items-center gap-2 cursor-pointer group"
    >
      <img src="/logo.png" alt="JTech" className="h-8 sm:h-14 w-auto" />
      <span
        className="text-[#f0f2f6] text-[20px] sm:text-[32px]"
        style={{ fontFamily: "'Nunito', sans-serif", fontWeight: 900, fontStyle: "italic", letterSpacing: "-0.06em", transform: "skewX(-6deg)" }}
      >
        <span style={{ display: "inline-block", transform: "skewX(6deg)" }}>jTech</span>
      </span>
    </div>
  );

  return (
    <>
      <footer id="footer" className="bg-[#1C2F4A] pt-5 sm:pt-12 pb-3 sm:pb-6 text-[#eceff4]">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col items-center text-center mb-4 sm:mb-10">
            <JTechAILogo />
            <p className="text-gray-500 text-[9px] sm:text-xs leading-snug sm:leading-relaxed font-normal max-w-md mt-1.5 sm:mt-3">
              Next-generation construction estimation powered by neural network analysis. Engineered for precision.
            </p>
            <div className="flex items-center gap-3 sm:gap-5 mt-2 sm:mt-4">
              <a href="tel:+254706927062" className="flex items-center gap-1 sm:gap-1.5 text-[9px] sm:text-xs text-gray-400 hover:text-white transition-colors">
                <Phone className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" strokeWidth={1.8} />
                +254 706 927062
              </a>
              <a href="mailto:support@jtechai.com" className="flex items-center gap-1 sm:gap-1.5 text-[9px] sm:text-xs text-gray-400 hover:text-white transition-colors">
                <Mail className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" strokeWidth={1.8} />
                support@jtechai.com
              </a>
            </div>
          </div>
        </div>

        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-2 sm:py-4 flex flex-row justify-between items-center gap-3 text-[7px] sm:text-[11px] font-normal text-white/60">
          <p className="text-white/40">© {new Date().getFullYear()} JTech AI Systems. All rights reserved.</p>
          <div className="flex gap-2 sm:gap-5">
            <a href="/#/privacy-policy" className="hover:text-white transition-colors">Privacy</a>
            <a href="/#/terms-of-service" className="hover:text-white transition-colors">Terms</a>
            <a href="/#/dashboard" className="hover:text-white transition-colors">Dashboard</a>
          </div>
        </div>
      </footer>
    </>
  );
};

export default PageFooter;

// Adjusted logo sizing and UI spacing
