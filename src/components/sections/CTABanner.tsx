import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function CTABanner() {
  const navigate = useNavigate();

  return (
    <section className="bg-white pb-3 sm:pb-10">
      <div className="max-w-[1200px] mx-auto px-2 lg:px-8">
        <div className="relative bg-gradient-to-b from-[#8b0000] to-[#000000] px-4 py-6 sm:p-10 text-center overflow-hidden">
          <div className="max-w-3xl mx-auto relative z-10">
            <h2 className="text-[12px] sm:text-3xl lg:text-4xl font-normal text-white tracking-tight mb-1.5 sm:mb-4 leading-tight">
              Ready to Transform Your Estimating Process?
            </h2>
            <p className="text-[7px] sm:text-xs text-gray-200 max-w-xl mx-auto mb-3 sm:mb-6 leading-snug sm:leading-relaxed font-normal">
              Join thousands of construction professionals using JTech AI to generate accurate BOQs in minutes, not days.
            </p>
            <div className="flex justify-center">
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ y: 0 }}
                onClick={() => navigate('/dashboard')}
                className="bg-white text-[#dc2626] font-normal text-[7px] sm:text-[11px] uppercase tracking-widest px-3 py-1.5 sm:px-6 sm:py-3 flex items-center gap-1 sm:gap-2 hover:opacity-90 transition-all duration-200"
              >
                <span>Upload Now</span>
                <ArrowUpRight className="w-1.5 h-1.5 sm:w-3 sm:h-3" />
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
