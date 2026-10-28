// src/components/sections/FaqSection.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  Search,
  Plus,
  Minus,
  Target,
  FileCode,
  ShieldCheck,
  HelpCircle,
  Play,
  Database,
  Filter,
} from "lucide-react";

const GlobalStyles = () => (
  <style>{`
    400;500;600;700;800&display=swap');
    
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: #222222; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #ef443b; border-radius: 2px; }
  `}</style>
);

// Updated theme to use your brand blue
const THEME = {
  brandBlue: "#ef443b",
  accentGreen: "#ef443b", // matching your other sections
  bgLight: "#141414",
  textDark: "#ffffff",
};

const faqCategories = [
  { name: "Getting Started", checked: true },
  { name: "File Upload", checked: false },
  { name: "AI Takeoff", checked: false },
  { name: "Cost Calculation", checked: false },
  { name: "Export & Quotes", checked: false },
  { name: "Account & Billing", checked: false },
  { name: "Troubleshooting", checked: false },
];

const mockFaqResults = [
  {
    id: "KB-001",
    icon: Target,
    tags: ["Accuracy", "Takeoff"],
    title: "How accurate is the quantity extraction?",
    question: "What level of accuracy can I expect from automated takeoffs?",
    answer:
      "**High accuracy on clear, scaled plans.** The system detects walls, doors, windows, and annotations in PDF/DWG files. For best results, ensure plans include a scale reference. Manual review is recommended for final quotes.",
    historyText: "Improving Results",
    historyAnswer:
      "Upload vector-based PDFs or clean DWG files. Avoid low-resolution scans or hand-drawn sketches without clear dimensions.",
  },
  {
    id: "KB-002",
    icon: FileCode,
    tags: ["Upload", "Formats"],
    title: "What file types are supported?",
    question: "Can I upload scanned drawings or images?",
    answer:
      "**Yes: PDF, DWG, DXF, and image files (JPG, PNG, TIFF).** For scanned plans, a minimum of 300 DPI is recommended. The system uses AI to interpret geometry and text, but results may vary with poor-quality inputs.",
    historyText: "Optimizing Scans",
    historyAnswer:
      "Use the built-in preview tool to check alignment and clarity before processing. Rotated or skewed images may reduce accuracy.",
  },
  {
    id: "KB-003",
    icon: ShieldCheck,
    tags: ["Security", "Privacy"],
    title: "Is my data secure?",
    question: "What happens to my uploaded files?",
    answer:
      "**Your files are processed securely and deleted after export** unless you choose to save the project. We do not use your plans to train public AI models. All data is encrypted in transit and at rest.",
    historyText: "Data Retention",
    historyAnswer:
      "Saved projects remain in your account until manually deleted. You retain full ownership of your files and estimates.",
  },
];

const CategorySidebar = () => (
  <aside className="w-full max-w-[220px] hidden sm:block flex-shrink-0">
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg mb-6 sticky top-24 overflow-hidden">
      <div className="p-4 bg-gray-50 flex justify-between items-center border-b border-gray-200">
        <span className="text-xs font-bold text-[#f0514e] uppercase tracking-widest flex items-center gap-2">
          <Filter className="w-3 h-3" />
          Filters
        </span>
        <ChevronUp className="w-3.5 h-3.5 text-gray-400" />
      </div>
      <div className="p-4 space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar">
        {faqCategories.map((category, index) => (
          <label
            key={index}
            className="flex items-center text-base font-medium text-gray-600 font-light text-[15px] leading-relaxed hover:text-[#f0514e] cursor-pointer transition-colors group"
          >
            <input
              type="checkbox"
              className="h-3.5 w-3.5 text-[#f0514e] border-gray-300 focus:ring-[#f0514e] mr-3 cursor-pointer"
              defaultChecked={category.checked}
            />
            <span className="group-hover:translate-x-1 transition-transform duration-200">
              {category.name}
            </span>
          </label>
        ))}
      </div>
    </div>
  </aside>
);

const FaqItem = ({ faq, index }) => {
  const [isOpenMain, setIsOpenMain] = useState(index === 0);
  const [isOpenSub, setIsOpenSub] = useState(false);
  const IconComponent = faq.icon || HelpCircle;

  return (
    <motion.div
      className="flex flex-col md:flex-row gap-6 mb-6"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      {/* Icon Column */}
      <div className="hidden md:flex flex-col items-center pt-2 w-10 flex-shrink-0">
        <div className="w-6 h-6 bg-[#f0514e]/10 flex items-center justify-center rounded-lg text-[#f0514e] border border-gray-200">
          <IconComponent className="w-5 h-5" strokeWidth={1.8} />
        </div>
        <div className="h-full w-px bg-gray-200 mt-4"></div>
      </div>

      {/* FAQ Card */}
      <div className="flex-grow bg-white border border-gray-200 rounded-xl shadow-lg hover:border-[#f0514e]/30 hover:shadow-xl transition-all duration-300 group overflow-hidden">
        <div className="p-6 md:p-8">
          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-[#f0514e] text-xs font-bold font-mono bg-[#f0514e]/10 px-2 py-0.5 rounded uppercase tracking-wider">
              {faq.id}
            </span>
            {faq.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-gray-600 font-light text-[15px] leading-relaxed bg-gray-100 rounded"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Title */}
          <h3 className="text-sm sm:text-xl md:text-2xl font-bold text-[#f0514e] mb-2 sm:mb-4 font-technical tracking-tight">
            {faq.title}
          </h3>

          {/* Main Q&A */}
          <div className="border border-gray-200 rounded-lg mb-2 sm:mb-4 overflow-hidden">
            <div
              onClick={() => setIsOpenMain(!isOpenMain)}
              className={`flex items-center justify-between p-2 sm:p-4 cursor-pointer transition-colors ${
                isOpenMain ? "bg-gray-50" : "bg-white hover:bg-gray-50"
              }`}
            >
              <span
                className={`font-medium text-[8px] sm:text-sm md:text-base ${isOpenMain ? "text-[#f0514e]" : "text-gray-700"}`}
              >
                {faq.question}
              </span>
              {isOpenMain ? (
                <ChevronUp className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
              ) : (
                <ChevronDown className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
              )}
            </div>
            <AnimatePresence>
              {isOpenMain && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="p-2 sm:p-4 pt-0 bg-gray-50 text-[8px] sm:text-sm md:text-base text-gray-600 font-light leading-snug sm:leading-relaxed">
                    <p
                      dangerouslySetInnerHTML={{
                        __html: faq.answer.replace(
                          /\*\*(.*?)\*\*/g,
                          '<strong class="text-[#f0514e]">$1</strong>',
                        ),
                      }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sub Q&A (if exists) */}
          {faq.historyText && (
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div
                onClick={() => setIsOpenSub(!isOpenSub)}
                className={`flex items-center justify-between p-4 cursor-pointer transition-colors ${
                  isOpenSub ? "bg-gray-50" : "bg-white hover:bg-gray-50"
                }`}
              >
                <span
                  className={`font-medium text-sm md:text-base ${isOpenSub ? "text-[#f0514e]" : "text-gray-700"}`}
                >
                  {faq.historyText}
                </span>
                {isOpenSub ? (
                  <Minus className="w-3.5 h-3.5 text-gray-400" />
                ) : (
                  <Plus className="w-3.5 h-3.5 text-gray-400" />
                )}
              </div>
              <AnimatePresence>
                {isOpenSub && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="p-4 pt-0 bg-gray-50 text-sm md:text-base text-gray-600 font-light text-[15px] leading-relaxed leading-relaxed">
                      <p
                        dangerouslySetInnerHTML={{
                          __html: faq.historyAnswer?.replace(
                            /\*\*(.*?)\*\*/g,
                            "<strong>$1</strong>",
                          ),
                        }}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
        {/* Bottom accent bar */}
        <div className="h-0.5 bg-[#f0514e] w-0 group-hover:w-full transition-all duration-500 ease-out" />
      </div>
    </motion.div>
  );
};

const FaqSection = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  return (
    <>
      
      <div id="faq" className="font-technical w-full bg-white text-gray-900 text-base min-h-screen">
        {/* HERO SECTION */}
<div className="w-full relative z-10 pt-32 pb-32 sm:pt-40 sm:pb-40 bg-cover bg-center font-technical" style={{ backgroundImage: "linear-gradient(to right, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.7)), url('https://png.pngtree.com/thumb_back/fh260/background/20220729/pngtree-3d-man-presenting-faq-concept-concept-frequetly-asked-question-isolated-photo-image_19292830.jpg')" }}>
 <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
 <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
 <div className="flex items-center justify-center gap-3 mb-6">
 <span className="text-[#f0514e] font-mono text-sm font-bold uppercase tracking-[3px]">
 Support Center
 </span>
 <div className="hidden sm:block h-[1px] w-12 bg-[#f0514e]/30" />
 </div>

 <motion.h1
 className="text-[24px] sm:text-5xl md:text-6xl lg:text-7xl leading-[1.1] text-gray-900 mb-2 sm:mb-6 tracking-tight font-technical"
 initial={{ opacity: 0, y: 20 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.5 }}
 >
 <span className="font-light block">Frequently Asked</span>
 <span className="font-bold text-[#f0514e] block mt-0 sm:mt-2">Questions</span>
 </motion.h1>

 <p className="text-gray-600 font-light text-[8px] sm:text-lg md:text-xl leading-snug sm:leading-relaxed mb-4 sm:mb-10 font-light max-w-2xl mx-auto font-technical">
 Find answers about file uploads, AI takeoff, cost calculation, and exporting quotes quickly and effortlessly.
 </p>

 <div className="flex h-8 sm:h-14 w-full max-w-[200px] sm:max-w-lg border border-gray-200 rounded-sm sm:rounded-md overflow-hidden bg-white/80 backdrop-blur-sm mx-auto shadow-2xl">
   <div className="flex-1 flex items-center px-2 sm:px-4">
     <Search className="w-3 h-3 sm:w-5 sm:h-5 text-gray-400 font-light md:text-[15px] leading-relaxed mr-1.5 sm:mr-3" />
     <input
       ref={searchInputRef}
       type="text"
       placeholder="Search..."
       className="w-full text-[8px] sm:text-base font-light text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent"
       value={searchQuery}
       onChange={(e) => setSearchQuery(e.target.value)}
     />
   </div>
   <button onClick={() => searchInputRef.current?.focus()} className="h-full px-3 sm:px-8 bg-[#f0514e] text-white font-bold text-[6px] sm:text-sm uppercase tracking-wider sm:tracking-[1.5px] hover:bg-[#d83a31] transition-colors shadow-[0_0_20px_rgba(239,68,59,0.3)] hover:shadow-[0_0_30px_rgba(239,68,59,0.5)]">
     Search
   </button>
 </div>
 </div>
 </div>
 </div>

        {/* MAIN CONTENT */}
        <main className="max-w-[1200px] mx-auto flex flex-row py-8 sm:py-16 px-2 sm:px-5 gap-2 sm:gap-10">
          <div className="w-[30%] sm:w-auto">
            <CategorySidebar />
          </div>
          <div className="w-[70%] sm:flex-1">
            <div className="flex flex-col sm:flex-row items-center justify-between text-sm md:text-base text-gray-600 font-light text-[15px] leading-relaxed mb-8 pb-4">
              <span className="font-medium text-gray-900 tracking-wide font-technical text-lg">
                Displaying <span className="text-[#f0514e]">3</span> Entries
              </span>
              <div className="flex items-center gap-4 mt-3 sm:mt-0">
                <span className="font-medium tracking-wide text-gray-600 font-technical text-[15px]">
                  Sort By:
                </span>
                <select className="bg-transparent font-medium text-[#f0514e] focus:outline-none cursor-pointer tracking-wide text-sm font-technical text-gray-900">
                  <option>Relevance</option>
                  <option>Date Added</option>
                  <option>ID</option>
                </select>
              </div>
            </div>

            <div className="space-y-6">
              {mockFaqResults.map((faq, index) => (
                <FaqItem key={faq.id} faq={faq} index={index} />
              ))}
            </div>

            <div className="mt-12 text-center">
              <button onClick={() => { const el = document.getElementById('faq'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} className="px-8 py-3 border border-gray-200 text-[#f0514e] font-black text-xs uppercase tracking-[1.5px] hover:bg-[#f0514e] hover:text-white transition-all rounded-md">
                View All FAQs
              </button>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default FaqSection;

// Adjusted logo sizing and UI spacing

