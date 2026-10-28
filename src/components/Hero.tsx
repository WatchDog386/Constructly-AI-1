import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Ruler, FileText, FileCheck } from "lucide-react";

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
    .font-display { font-family: 'Outfit', sans-serif; }
  `}</style>
);

const Hero = ({ scrollTo }: any) => {
  const navigate = useNavigate();

  return (
    <section className="antialiased w-full relative font-display bg-white dark:bg-white overflow-hidden">
      <div className="absolute inset-y-0 left-0 w-1/2 z-0" style={{ background: "linear-gradient(to right, rgba(240,81,78,0.12), rgba(28,47,74,0.08), transparent)", filter: "blur(40px)" }} />
      <GlobalStyles />
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-32 pb-32 sm:pt-40 sm:pb-40 min-h-[90vh] flex items-center">
        <div className="flex flex-col md:flex-row items-center gap-10">

          <div className="w-full md:w-1/2 flex flex-col items-center md:items-start text-center md:text-left pt-0 lg:pt-8 relative z-20">
            
              <motion.h1 
              initial={{ x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
              className="text-[1.6rem] sm:text-[2.2rem] md:text-[1.8rem] lg:text-[2.8rem] xl:text-[3rem] font-bold leading-[1.05] tracking-tight mb-4 flex flex-col md:block"
            >
              <span className="text-[#0b3e74] whitespace-nowrap">Generate Accurate</span> <br className="hidden md:block" />
              <span className="text-gray-900 font-normal text-[1.3rem] sm:text-[1.8rem] md:text-[1.5rem] lg:text-[2.2rem] xl:text-[2.5rem]">BOQ in Minutes</span>
            </motion.h1>

            <motion.p 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.5 }}
              className="text-sm sm:text-base md:text-sm lg:text-base text-gray-600 max-w-[480px] font-semibold leading-relaxed mb-6 sm:mb-8"
            >
              JTech simplifies estimating, letting you generate accurate Bills of Quantities in a fraction of the time.
            </motion.p>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.6 }}
              className="flex flex-wrap gap-3 mb-8 w-full"
            >
              {[
                { Icon: Ruler, label: "Auto Takeoff", color: "#f0514e", bg: "bg-[#f0514e]/10" },
                { Icon: FileText, label: "BOQ Reports", color: "#0b3e74", bg: "bg-[#0b3e74]/10" },
                { Icon: FileCheck, label: "Proposal Docs", color: "#5f9f37", bg: "bg-[#5f9f37]/10" },
              ].map((item, i) => {
                const Icon = item.Icon;
                return (
                  <span key={item.label} className={`inline-flex items-center gap-2 px-4 py-2 ${item.bg} border border-gray-200 text-gray-800 text-sm font-medium rounded-xl shadow-sm hover:shadow-md transition-shadow`}>
                    <Icon className="w-5 h-5" style={{ color: item.color }} />
                    <span>{item.label}</span>
                  </span>
                );
              })}
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.65 }}
              className="flex items-center gap-4 mb-8"
            >
              <div className="flex -space-x-2">
                {[
                  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80",
                  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80",
                  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80",
                  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=100&q=80",
                ].map((src, i) => (
                  <img key={i} src={src} alt="" className="w-8 h-8 rounded-full border-2 border-white object-cover shadow-sm" />
                ))}
                <div className="w-8 h-8 rounded-full bg-[#f0514e] border-2 border-white flex items-center justify-center text-white text-xs font-bold shadow-sm">
                  +8
                </div>
              </div>
              <div className="text-sm text-gray-600">
                <span className="font-bold text-gray-900">1,200+</span> contractors trust us
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.7 }}
              className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto"
            >
              <button
                onClick={() => navigate('/auth?mode=signup')}
                className="group relative px-6 sm:px-8 md:px-5 lg:px-8 py-3 sm:py-3 md:py-2.5 lg:py-3 bg-[#f0514e] text-white text-sm sm:text-base md:text-sm lg:text-base font-bold rounded-full overflow-hidden transition-all duration-300 hover:brightness-110 active:scale-[0.98] w-full sm:w-auto z-10"
              >
                <div className="flex items-center justify-center gap-2">
                  <span>Get Started</span>
                </div>
              </button>
            </motion.div>
          </div>

          <div className="hidden md:flex w-full md:w-1/2 relative h-[460px] sm:h-[560px] lg:h-[620px] items-center justify-center -mr-10">
            <div className="relative w-full h-full z-10 flex items-center justify-center">
              <img src="/hero2.png" alt="Hero" className="max-w-full max-h-full w-auto h-auto object-contain" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
