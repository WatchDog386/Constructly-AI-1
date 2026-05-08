// src/components/PageFooter.tsx
import {
  Phone,
  Mail,
  ArrowRight,
  ShieldCheck,
  FileText,
  Server,
  MapPin,
  Lock,
} from "lucide-react";

interface PageFooterProps {
  scrollTo: (section: string) => void;
}

const PageFooter = ({ scrollTo }: PageFooterProps) => {
  const linkGroups = [
    {
      title: "Core Platform",
      links: [
        { label: "Features", id: "features" },
        { label: "How It Works", id: "how-it-works" },
        { label: "Who It's For", id: "who-its-for" },
        { label: "System FAQ", id: "faq" },
      ],
    },
    {
      title: "Commercial",
      links: [
        { label: "Pricing Packages", id: "pricing" },
        { label: "Payment Options", id: "payment-options" },
        { label: "Client Testimonials", id: "testimonials" },
        { label: "Enterprise Support", id: "contact" },
      ],
    },
  ];

  // ✅ Updated Logo – uses Navbar theme colors
  const JTechAILogo = () => (
    <div
      className="flex items-center gap-3 mb-6 cursor-pointer group"
      onClick={() => scrollTo("top")}
    >
      <div className="flex items-center justify-center">
        <svg
          viewBox="0 0 44 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-8 w-auto text-[#f0514e] transition-transform duration-300 group-hover:scale-105 flex-shrink-0"
        >
          <path d="M14 4 L26 16 L14 28 L2 16 Z" fill="currentColor" />
          <path
            d="M30 4 L42 16 L30 28 L24 22 L30 16 L24 10 Z"
            fill="currentColor"
          />
        </svg>
      </div>
      <span
        className="text-[#f0f2f6] text-[28px] font-[800] tracking-wide"
        style={{ fontFamily: "Outfit, sans-serif" }}
      >
        JTech AI
      </span>
    </div>
  );

  return (
    <>
      <footer id="footer" className="bg-[#0a0a0a] pt-16 pb-8 text-[#eceff4]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 mb-16">
            {/* COLUMN 1: BRAND & COMPLIANCE */}
            <div className="lg:col-span-4">
              <JTechAILogo />
              <p className="text-gray-600 text-sm leading-relaxed font-normal max-w-sm">
                Next-generation construction estimation powered by neural
                network analysis. Engineered for precision.
              </p>

              {/* Compliance Badges */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-widest text-white">
                  Security Standards
                </h4>
                <div className="flex flex-wrap gap-3">
                  <div className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded">
                    <ShieldCheck
                      className="w-4 h-4 text-white"
                      strokeWidth={1.8}
                    />
                    <span className="text-xs font-bold text-white">
                      ISO 27001
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded">
                    <Lock className="w-4 h-4 text-white" strokeWidth={1.8} />
                    <span className="text-xs font-bold text-white">
                      SOC 2 Type II
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* LINK COLUMNS */}
            {linkGroups.map((group) => (
              <div key={group.title} className="lg:col-span-2">
                <h3 className="text-xl font-normal text-[#f0514e] mb-4 pb-3 border-b border-[#f0514e]/30 block w-full">
                  {group.title}
                </h3>
                <ul className="space-y-3">
                  {group.links.map((link) => (
                    <li key={link.id}>
                      <button
                        onClick={() => scrollTo(link.id)}
                        className="group relative inline-block text-sm font-normal text-gray-400 hover:text-white transition-colors"
                      >
                        {link.label}
                        <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-[#f0514e] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* COLUMN 4: CONTACT & NEWSLETTER */}
            <div className="lg:col-span-4">
              <h3 className="text-xl font-normal text-[#f0514e] mb-4 pb-3 border-b border-[#f0514e]/30 block w-full">
                Regional Headquarters
              </h3>

              <div className="mb-8 space-y-4 text-gray-300">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                  <div className="text-sm font-normal">
                    <span className="font-bold block">NAIROBI, KENYA</span>
                    JTech Plaza, 4th Floor
                    <br />
                    East Africa Region
                  </div>
                </div>

                <div className="pl-8 space-y-2">
                  <a
                    href="tel:+254706927062"
                    className="flex items-center gap-2 text-xs font-medium text-gray-400 hover:text-white transition-colors"
                  >
                    <Phone className="w-4 h-4" strokeWidth={1.8} />
                    +254 706 927062
                  </a>
                  <a
                    href="mailto:support@jtechai.com"
                    className="flex items-center gap-2 text-xs font-medium text-gray-400 hover:text-white transition-colors"
                  >
                    <Mail className="w-4 h-4" strokeWidth={1.8} />
                    support@jtechai.com
                  </a>
                </div>
              </div>

              {/* Newsletter – Sharp, clean form */}
              <div className="relative">
                <div className="flex border border-white/10 rounded-md overflow-hidden shadow-sm">
                  <input
                    type="email"
                    placeholder="Enter email for updates"
                    className="w-full bg-[#1a1c1e] py-3 pl-4 text-sm font-normal text-gray-300 placeholder:text-gray-400 focus:outline-none"
                  />
                  <button className="bg-[#f0514e] text-white px-4 flex items-center justify-center hover:brightness-110 transition-colors">
                    <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="bg-black py-4">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs font-bold uppercase tracking-wider text-white/80">
            <div className="flex items-center gap-3">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#86bc25] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#86bc25]"></span>
              </span>
              <p className="text-white">System Status: Operational</p>
              <span className="text-white/30 mx-2">|</span>
              <p>© {new Date().getFullYear()} JTech AI Systems</p>
            </div>

            <div className="flex gap-6">
              <a
                href="#"
                className="hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <ShieldCheck className="w-3 h-3" strokeWidth={2} /> Privacy
              </a>
              <a
                href="#"
                className="hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <FileText className="w-3 h-3" strokeWidth={2} /> Terms
              </a>
              <a
                href="#"
                className="hover:text-white flex items-center gap-1.5 transition-colors"
              >
                <Server className="w-3 h-3" strokeWidth={2} /> Status
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default PageFooter;

// Adjusted logo sizing and UI spacing
