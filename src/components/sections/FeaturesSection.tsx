// src/components/sections/FeaturesSection.tsx
import React from "react";
import { motion } from "framer-motion";
import { ChevronRight, Globe, Database } from "lucide-react";

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
    .font-technical { font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
  `}</style>
);

// --- GRAPHICS (kept as-is, only minor color tweaks for consistency) ---
const GlobeGraphic = () => (
  <div className="relative w-20 h-20 md:w-28 md:h-28">
    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#00356B] to-[#002a54] shadow-xl"></div>
    <svg
      className="absolute inset-0 w-full h-full opacity-30 mix-blend-overlay"
      viewBox="0 0 100 100"
    >
      <circle
        cx="50"
        cy="50"
        r="49"
        fill="none"
        stroke="white"
        strokeWidth="0.5"
      />
      <path
        d="M50 1 L50 99 M1 50 L99 50"
        stroke="white"
        strokeWidth="0.5"
        fill="none"
      />
      <ellipse
        cx="50"
        cy="50"
        rx="49"
        ry="20"
        fill="none"
        stroke="white"
        strokeWidth="0.5"
        className="rotate-45 origin-center"
      />
    </svg>
    <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-white rounded-full animate-pulse"></div>
    <div className="absolute top-1/2 -left-2 bg-white text-[6px] font-bold text-[#00356B] px-1.5 py-0.5 border border-gray-200 uppercase tracking-wider shadow-sm">
      Phase: AI Scan
    </div>
  </div>
);

const MonitorGraphic = () => (
  <div className="relative w-28 md:w-36">
    <div className="bg-[#1a1a1a] p-1 border border-black shadow-lg">
      <div className="bg-[#00356B] relative overflow-hidden aspect-[16/10]">
        <div className="h-2 bg-[#002a54] w-full flex items-center px-1 space-x-1">
          <div className="w-0.5 h-0.5 rounded-full bg-red-400"></div>
          <div className="w-0.5 h-0.5 rounded-full bg-yellow-400"></div>
        </div>
        <div className="p-2 grid grid-cols-2 gap-1 opacity-60">
          <div className="h-6 bg-white/20 border border-white/10"></div>
          <div className="h-6 bg-white/10 border border-white/10"></div>
          <div className="col-span-2 h-3 bg-white/10"></div>
        </div>
      </div>
    </div>
    <div className="w-8 h-3 bg-[#1a1a1a] mx-auto"></div>
    <div className="w-12 h-0.5 bg-black/20 mx-auto"></div>
  </div>
);

const CommunityGraphic = () => (
  <div className="w-full h-full bg-[#001021] relative flex flex-col items-center justify-center overflow-hidden">
    <img
      className="absolute inset-0 w-full h-full object-cover opacity-80"
      src="https://wpmedia.roomsketcher.com/content/uploads/2022/01/05101816/RoomSketcher-Custom-2D-Floor-Plan-Branding.jpg"
      alt="Estimation Workflow"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-[#001021]/95 via-[#001021]/50 to-transparent pointer-events-none" />

    <div className="relative z-10 mb-8 scale-90">
      <div className="px-4 py-1.5 border border-white/20 bg-white/10 backdrop-blur-md shadow-2xl flex items-center gap-2">
        <span className="text-white font-technical font-bold text-sm drop-shadow-md uppercase tracking-wide">
          J-Tech <span className="text-white">Estimator</span>
        </span>
      </div>
    </div>

    <div className="flex gap-3 text-white/70 relative z-10 drop-shadow-md">
      <svg
        className="w-3.5 h-3.5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
        />
      </svg>
      <svg
        className="w-3.5 h-3.5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m4.242 0l-.707.707m4.242 0l-.707-.707M12 19v-1"
        />
      </svg>
      <svg
        className="w-3.5 h-3.5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    </div>
  </div>
);

interface FeaturesSectionProps {
  scrollTo: (sectionId: string) => void;
}

export default function FeaturesSection({ scrollTo }: FeaturesSectionProps) {
  const goToHowItWorks = () => {
    scrollTo("how-it-works");
  };

  const goToContact = () => {
    scrollTo("contact");
  };

  return (
    <>
      <GlobalStyles />
      <section
        id="features"
        className="w-full py-14 bg-[#27272a] font-technical text-white overflow-hidden scroll-mt-24"
      >
        <div className="max-w-[1100px] mx-auto px-6">
          {/* =========================================
              SECTION 1: WORKFLOW OVERVIEW
          ========================================= */}
          <div className="flex flex-row items-center gap-4 sm:gap-8 md:gap-12 mb-8 md:mb-16 pb-4 md:pb-12">
            <motion.div
              className="w-[50%] md:w-1/2 h-[120px] sm:h-[180px] md:h-[250px] overflow-hidden shadow-xl border border-[#d1d5db] rounded-xl"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <CommunityGraphic />
            </motion.div>

            <motion.div
              className="w-[50%] md:w-1/2"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-3">
                <span className="bg-[#18c930] text-black text-[5px] sm:text-[6px] md:text-[8px] font-bold px-1 py-0.5 sm:px-1.5 sm:py-0.5 uppercase tracking-widest rounded">
                  Estimation Pipeline
                </span>
                <span className="text-gray-500 text-[5px] sm:text-[7px] md:text-[9px] font-bold uppercase tracking-widest sm:tracking-[2px] hidden sm:inline">
                  4-Step Automation
                </span>
              </div>

              <h2 className="text-xs sm:text-xl md:text-2xl lg:text-3xl leading-[1.15] text-white mb-1 sm:mb-4 tracking-tight">
                <span className="font-light block">Get Quotes in Minutes,</span>
                <span className="font-bold text-[#18c930] block mt-0 sm:mt-1">
                  Not Hours
                </span>
              </h2>

              <p className="text-[6px] sm:text-[9px] md:text-[12px] text-gray-400 leading-snug sm:leading-relaxed mb-2 sm:mb-6 max-w-md font-medium">
                Skip manual takeoffs and error-prone spreadsheets. Upload your
                plans, and let our AI-powered engine extract quantities, apply
                rates, and generate professional estimates — automatically.
              </p>

              <button
                onClick={goToHowItWorks}
                className="bg-[#18c930] text-black px-2 py-1 sm:px-5 sm:py-2.5 text-[6px] sm:text-[9px] font-black uppercase tracking-wider sm:tracking-[1.5px] hover:bg-[#14b02a] transition-colors rounded-md shadow-sm flex items-center gap-1 sm:gap-2 group"
              >
                <span className="hidden sm:inline">Access Workflow Details</span>
                <span className="sm:hidden">Workflow Details</span>
                <ChevronRight className="w-2 h-2 sm:w-2.5 sm:h-2.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          </div>

          {/* =========================================
              SECTION 2: CORE CAPABILITIES
          ========================================= */}
          <div className="w-full">
            <motion.div
              className="mb-5 md:mb-8 text-left"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-lg sm:text-2xl font-light text-white mb-1">
                Intelligent{" "}
                <span className="font-bold text-[#18c930]">
                  Estimation Engine
                </span>
              </h2>
              <p className="text-[9px] sm:text-[12px] text-gray-400 font-medium">
                End-to-end automation from file upload to client-ready quote.
              </p>
            </motion.div>

            <div className="grid grid-cols-2 gap-3 md:gap-5">
              {/* CARD 1: AI ANALYSIS — with GlobeGraphic */}
              <motion.div
                className="bg-[#1f1f22] border border-white/10 rounded-xl overflow-hidden min-h-[120px] sm:min-h-[220px] group shadow-sm hover:shadow-lg transition-all duration-300 relative"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <div className="p-3 sm:p-6 h-full flex flex-col justify-between relative z-20">
                  <div className="max-w-[85%] sm:max-w-[65%]">
                    <div className="flex items-center gap-1 sm:gap-1.5 mb-1 sm:mb-2 text-gray-500">
                      <Globe className="w-1.5 h-1.5 sm:w-3 sm:h-3" strokeWidth={1.8} />
                      <span className="text-[5px] sm:text-[8px] font-mono font-bold uppercase tracking-wider">
                        PHASE // 02
                      </span>
                    </div>
                    <h3 className="text-[8px] sm:text-[13px] font-bold text-[#18c930] mb-1 sm:mb-2 uppercase tracking-tight">
                      AI-Powered Plan Analysis
                    </h3>
                    <p className="text-[5px] sm:text-[11px] text-gray-400 leading-snug sm:leading-relaxed mb-1 sm:mb-4">
                      Our engine scans uploaded PDFs, DWGs, or images to
                      identify walls, openings, and annotations — then extracts
                      measurable quantities with precision.
                    </p>
                  </div>

                  <button
                    onClick={goToHowItWorks}
                    className="w-fit text-[#18c930] text-[5px] sm:text-[9px] font-black uppercase tracking-wider border-b border-[#18c930] pb-0.5 hover:border-[#14b02a] transition-colors flex items-center gap-1 sm:gap-1.5"
                  >
                    <span className="hidden sm:inline">Learn More</span>
                    <span className="sm:hidden">More</span>
                    <ChevronRight className="w-1.5 h-1.5 sm:w-2.5 sm:h-2.5" strokeWidth={2} />
                  </button>
                </div>

                <div className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 transform group-hover:scale-105 transition-transform duration-500 z-10 w-[35px] sm:w-auto opacity-50 sm:opacity-100">
                  <GlobeGraphic />
                </div>
              </motion.div>

              {/* CARD 2: AUTO-CALC & EXPORT — with MonitorGraphic */}
              <motion.div
                className="bg-[#1f1f22] border border-white/10 rounded-xl overflow-hidden min-h-[120px] sm:min-h-[220px] group shadow-sm hover:shadow-lg transition-all duration-300 relative"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <div className="p-3 sm:p-6 h-full flex flex-col justify-between relative z-20">
                  <div className="max-w-[85%] sm:max-w-[65%]">
                    <div className="flex items-center gap-1 sm:gap-1.5 mb-1 sm:mb-2 text-gray-500">
                      <Database className="w-1.5 h-1.5 sm:w-3 sm:h-3" strokeWidth={1.8} />
                      <span className="text-[5px] sm:text-[8px] font-mono font-bold uppercase tracking-wider">
                        PHASE // 03–04
                      </span>
                    </div>
                    <h3 className="text-[8px] sm:text-[13px] font-bold text-[#18c930] mb-1 sm:mb-2 uppercase tracking-tight">
                      Auto-Calc & Export
                    </h3>
                    <p className="text-[5px] sm:text-[11px] text-gray-400 leading-snug sm:leading-relaxed mb-1 sm:mb-4">
                      Automatically computes material volumes, applies current
                      unit rates, and generates branded PDF quotes or Excel
                      exports — ready for client delivery.
                    </p>
                  </div>

                  <button
                    onClick={goToContact}
                    className="w-fit text-[#18c930] text-[5px] sm:text-[9px] font-black uppercase tracking-wider border-b border-[#18c930] pb-0.5 hover:border-[#14b02a] transition-colors flex items-center gap-1 sm:gap-1.5"
                  >
                    <span className="hidden sm:inline">Contact Technical Support</span>
                    <span className="sm:hidden">Contact</span>
                    <ChevronRight className="w-1.5 h-1.5 sm:w-2.5 sm:h-2.5" strokeWidth={2} />
                  </button>
                </div>

                <div className="absolute bottom-3 right-2 sm:bottom-6 sm:right-4 transform group-hover:-translate-x-1 transition-transform duration-500 z-10 w-[40px] sm:w-auto opacity-50 sm:opacity-100">
                  <MonitorGraphic />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

// Adjusted logo sizing and UI spacing
