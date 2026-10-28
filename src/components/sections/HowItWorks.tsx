import { motion } from "framer-motion";

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
    .font-display { font-family: 'Outfit', sans-serif; }
  `}</style>
);

const steps = [
  {
    step: "01",
    icon: "📄",
    title: "Upload Plans",
    desc: "Drag & drop PDF, DWG, or image files. Our engine instantly processes your construction plans.",
    card: "bg-[#eef6ff] border-[#cfe4ff]",
    accent: "bg-[#1769aa]",
    number: "text-[#1769aa]",
  },
  {
    step: "02",
    icon: "🤖",
    title: "AI Analysis",
    desc: "Advanced algorithms scan geometry and text to identify materials, dimensions, and specifications.",
    card: "bg-[#fff1ef] border-[#ffd8d3]",
    accent: "bg-[#e45149]",
    number: "text-[#e45149]",
  },
  {
    step: "03",
    icon: "🧮",
    title: "Auto-Calc",
    desc: "System computes exact quantities and applies current unit rates for precise cost estimation.",
    card: "bg-[#f1fae8] border-[#d9efc5]",
    accent: "bg-[#5f9f37]",
    number: "text-[#5f9f37]",
  },
  {
    step: "04",
    icon: "📊",
    title: "Export BOQ",
    desc: "Generate a branded, client-ready BOQ as PDF or export raw data to Excel for further analysis.",
    card: "bg-[#fff8e8] border-[#f8e4b1]",
    accent: "bg-[#c78918]",
    number: "text-[#c78918]",
  },
];

const HowItWorks = () => (
  <section id="how-it-works" className="py-10 md:py-16 bg-white relative overflow-hidden font-display">
    <GlobalStyles />
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
      {/* Process Steps Card */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="p-5 md:p-8"
      >
        <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-5 md:mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-normal tracking-tight text-gray-900 mb-1">
              Process
            </h2>
            <p className="text-sm md:text-base font-semibold text-gray-600">
              From plans to <span className="text-[#0b3e74]">professional BOQ</span>
            </p>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs text-gray-400 mt-3 md:mt-0">
            <span className="w-1.5 h-1.5 bg-[#0b3e74] rounded-full"></span>
            <span>4 simple steps</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {steps.map((item, i) => (
            <div key={item.step} className="relative group">
              <div className={`relative overflow-hidden rounded-[22px] border border-white/80 border-b-black/10 p-4 md:p-5 h-full transition-all duration-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-3px_0_rgba(20,35,50,0.08),0_8px_18px_rgba(20,35,50,0.09)] group-hover:-translate-y-1 group-hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-3px_0_rgba(20,35,50,0.08),0_14px_24px_rgba(20,35,50,0.16)] ${item.card}`}>
                <div className="flex items-center justify-between mb-5">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl border border-white/40 text-lg shadow-[inset_0_2px_2px_rgba(255,255,255,0.35),inset_0_-3px_3px_rgba(0,0,0,0.18),0_3px_5px_rgba(0,0,0,0.12)] ${item.accent}`}>
                    <span aria-hidden="true">{item.icon}</span>
                  </div>
                  <span className={`text-3xl md:text-4xl font-extrabold leading-none ${item.number}`}>
                    {item.step}
                  </span>
                </div>
                <h3 className="text-gray-900 font-bold text-sm md:text-base mb-2">{item.title}</h3>
                <p className="text-[10px] md:text-[11px] text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
              {i < steps.length - 1 && (
                <div className="hidden lg:flex absolute -right-3 md:-right-[14px] top-1/2 -translate-y-1/2 z-10 w-6 h-6 md:w-7 md:h-7 bg-[#f0514e] rounded-full items-center justify-center text-white text-[10px] md:text-xs shadow-md">
                  →
                </div>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Stats bar */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.25 }}
        className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4"
      >
        <div className="bg-white rounded-[20px] p-4 md:p-5 shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 md:w-11 md:h-11 bg-[#0b3e74] rounded-full flex items-center justify-center text-white text-base md:text-lg font-bold shrink-0">
            ⚡
          </div>
          <div>
            <p className="font-normal text-gray-900 text-xs md:text-sm">Instant Processing</p>
            <p className="text-[9px] md:text-[11px] text-gray-500">Results in seconds</p>
          </div>
        </div>

        <div className="bg-white rounded-[20px] p-4 md:p-5 shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 md:w-11 md:h-11 bg-[#f0514e] rounded-full flex items-center justify-center text-white text-base md:text-lg font-bold shrink-0">
            🎯
          </div>
          <div>
            <p className="font-normal text-gray-900 text-xs md:text-sm">99.8% Accuracy</p>
            <p className="text-[9px] md:text-[11px] text-gray-500">AI-verified estimates</p>
          </div>
        </div>

        <div className="bg-white rounded-[20px] p-4 md:p-5 shadow-sm flex items-center gap-3">
          <div className="w-9 h-9 md:w-11 md:h-11 bg-[#B2F565] rounded-full flex items-center justify-center text-gray-800 text-base md:text-lg font-bold shrink-0">
            📋
          </div>
          <div>
            <p className="font-normal text-gray-900 text-xs md:text-sm">Professional BOQ</p>
            <p className="text-[9px] md:text-[11px] text-gray-500">Client-ready output</p>
          </div>
        </div>
      </motion.div>
    </div>
  </section>
);

export default HowItWorks;
