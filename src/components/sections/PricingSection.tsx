import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader, AlertCircle } from "lucide-react";

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
    .font-display { font-family: 'Outfit', sans-serif; }
  `}</style>
);

export default function PricingSection({
  tiersLoading,
  tiersError,
}: {
  tiersLoading?: boolean;
  tiersError?: string | null;
}) {
  const navigate = useNavigate();

  if (tiersLoading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[60vh] bg-white dark:bg-[#1a1a1a]">
        <Loader className="w-8 h-8 animate-spin text-gray-900 dark:text-white" />
      </div>
    );
  }

  if (tiersError) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] bg-white dark:bg-[#1a1a1a]">
        <div className="flex items-center gap-2 text-red-500 bg-red-50/10 px-4 py-2 rounded-lg border border-red-500/20">
          <AlertCircle className="w-5 h-5" />
          <span className="font-medium text-red-400">
            Pricing currently unavailable
          </span>
        </div>
      </div>
    );
  }

  const features = [
    "AI Auto-Takeoff & Measurements",
    "Excel (BOQ) Export Integration",
    "Branded PDF Quotes Generation",
    "Unlimited File Revisions",
    "Local Material Prices Database",
    "Secure Cloud Storage Included",
    "PDF & DWG Format Support",
  ];

  return (
    <div
      id="pricing"
      className="bg-white py-10 flex items-center justify-center font-display tracking-wide relative overflow-hidden"
    >
      <GlobalStyles />
      <img src="/pricing.png" alt="" className="absolute right-0 top-1/2 -translate-y-1/2 w-auto h-3/4 object-contain opacity-5 pointer-events-none" />
      <div className="max-w-4xl w-full px-2 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-[#1C2F4A] rounded-sm shadow-2xl p-3 sm:p-6 md:p-8 border-t-2 border-[#2d6a9f] flex flex-row gap-3 sm:gap-8 relative overflow-hidden"
          >

          {/* Left Column */}
          <div className="flex-1 text-white">
            <h2 className="text-lg sm:text-3xl md:text-[32px] font-light mb-1 sm:mb-3 leading-none">
              Standard
            </h2>
            <p className="text-[8px] sm:text-[13px] text-gray-300 mb-1 sm:mb-4">
              Comprehensive feature set for construction professionals
            </p>
            <p className="text-[8px] sm:text-[13px] font-medium text-[#f0514e] mb-3 sm:mb-5">
              Pay as you go · No commitment
            </p>

            <ul className="space-y-1.5 sm:space-y-2.5">
              {features.map((feature, i) => (
                <li key={i} className="flex items-center gap-1.5 sm:gap-2.5">
                  <div className="w-0.5 h-0.5 rounded-full bg-[#f0514e]" />
                  <span className="text-[7px] sm:text-[13px] text-gray-200 leading-tight">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column */}
          <div className="w-[40%] md:w-[280px] flex flex-col items-center justify-center border-l border-[#2d6a9f] pl-3 md:pl-8">
            <div className="flex items-center gap-1.5 sm:gap-2.5 mb-0.5 sm:mb-1.5">
              <span className="text-xs sm:text-base text-gray-400 line-through decoration-gray-500">
                1,000 KES
              </span>
              <span className="bg-[#f0514e] text-white text-[7px] sm:text-[10px] font-medium px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded-sm leading-none">
                80%
                <br className="hidden sm:block" />
                <span className="hidden sm:inline">OFF</span>
              </span>
            </div>

            <div className="text-[16px] sm:text-[36px] text-white font-light mb-0.5 sm:mb-1.5 leading-none flex items-baseline gap-1">
              200 <span className="text-[10px] sm:text-2xl">KES</span>
            </div>

            <p className="text-[6px] sm:text-[11px] text-gray-300 mb-2 sm:mb-5">
              per quote (billed per use)
            </p>

            <button
              onClick={() => navigate("/dashboard")}
              className="w-full max-w-[80px] sm:max-w-[160px] bg-[#f0514e] hover:brightness-110 text-white text-[7px] sm:text-[10px] font-bold uppercase tracking-wider px-1.5 py-1 sm:px-5 sm:py-2 rounded-xl transition-all shadow-lg shadow-[#f0514e]/20 mb-2 sm:mb-5"
            >
              Get Started
            </button>

            <p className="text-[5px] sm:text-[9px] text-gray-400 text-center leading-tight sm:leading-relaxed max-w-[200px]">
              Additional taxes (VAT) may be applied to your purchase.
              *Quote=One project estimate.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// Adjusted logo sizing and UI spacing
