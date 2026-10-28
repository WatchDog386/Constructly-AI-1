import React from "react";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ProcessSection = () => {
  const navigate = useNavigate();
  return (
    <section className="py-12 bg-white">
      <div className="max-w-[1100px] mx-auto px-4 md:px-8">
        
        {/* Header */}
        <div className="flex flex-row justify-between items-center sm:items-end mb-5 sm:mb-10 gap-2 sm:gap-6">
           <div className="w-[60%] sm:w-auto">
              <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-3">
                <div className="w-[1px] sm:w-[2px] h-2.5 sm:h-3 bg-[#f0514e]"></div>
                <span className="text-[7px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-widest">How It Works</span>
              </div>
              <h2 className="text-[12px] sm:text-xl md:text-3xl font-extrabold text-[#2d3142] leading-tight">
                Your BOQ in 3 Simple Steps
              </h2>
           </div>
           
           <button onClick={() => { const el = document.getElementById('how-it-works'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} className="bg-[#2d3142] text-white px-2.5 py-1 sm:px-6 sm:py-2.5 rounded text-[7px] sm:text-[11px] font-bold tracking-widest hover:bg-black transition-colors shrink-0 inline-block text-center mt-3 sm:mt-0">
              LEARN MORE
           </button>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-3 gap-2 sm:gap-8 lg:gap-12">
           
           {/* Step 1 */}
           <div className="relative pt-1 sm:pt-4">
              <div className="absolute top-0 left-0 text-[30px] sm:text-[70px] font-bold text-gray-50 leading-none -z-10 -ml-1 sm:-ml-4 -mt-1 sm:-mt-8 select-none">
                 01
              </div>
              <h3 className="text-[8px] sm:text-[16px] font-bold text-[#2d3142] mb-0.5 sm:mb-3 sm:pr-8 leading-snug">Upload Your Construction<br />Plans</h3>
              <p className="text-[6px] sm:text-[11px] text-gray-500 font-medium leading-snug sm:leading-relaxed mb-1 sm:mb-4">
                 Simply drag and drop your PDF, DWG, or image files. Our platform accepts all major construction plan formats.
              </p>
               <button onClick={() => navigate("/dashboard")} className="flex items-center gap-1 sm:gap-1.5 text-[5px] sm:text-[9px] font-bold text-[#f0514e] tracking-widest hover:text-black transition-colors">
                 READ MORE <ArrowRight size={8} className="w-1.5 h-1.5 sm:w-2.5 sm:h-2.5" />
               </button>
            </div>

            {/* Step 2 */}
            <div className="relative pt-1 sm:pt-4">
               <div className="absolute top-0 left-0 text-[30px] sm:text-[70px] font-bold text-gray-50 leading-none -z-10 -ml-1 sm:-ml-4 -mt-1 sm:-mt-8 select-none">
                  02
               </div>
               <h3 className="text-[8px] sm:text-[16px] font-bold text-[#2d3142] mb-0.5 sm:mb-3 sm:pr-8 leading-snug">AI Analyzes &<br />Calculates</h3>
               <p className="text-[6px] sm:text-[11px] text-gray-500 font-medium leading-snug sm:leading-relaxed mb-1 sm:mb-4">
                  Advanced algorithms scan every detail - materials, dimensions, specifications - and compute exact quantities instantly.
               </p>
               <button onClick={() => navigate("/dashboard")} className="flex items-center gap-1 sm:gap-1.5 text-[5px] sm:text-[9px] font-bold text-[#f0514e] tracking-widest hover:text-black transition-colors">
                 READ MORE <ArrowRight size={8} className="w-1.5 h-1.5 sm:w-2.5 sm:h-2.5" />
               </button>
            </div>

            {/* Step 3 */}
            <div className="relative pt-1 sm:pt-4">
               <div className="absolute top-0 left-0 text-[30px] sm:text-[70px] font-bold text-gray-50 leading-none -z-10 -ml-1 sm:-ml-4 -mt-1 sm:-mt-8 select-none">
                  03
               </div>
               <h3 className="text-[8px] sm:text-[16px] font-bold text-[#2d3142] mb-0.5 sm:mb-3 sm:pr-8 leading-snug">Download Your BOQ<br />Report</h3>
               <p className="text-[6px] sm:text-[11px] text-gray-500 font-medium leading-snug sm:leading-relaxed mb-1 sm:mb-4">
                  Receive a professional, branded Bill of Quantities as PDF or Excel. Ready for client presentation.
               </p>
               <button onClick={() => navigate("/dashboard")} className="flex items-center gap-1 sm:gap-1.5 text-[5px] sm:text-[9px] font-bold text-[#f0514e] tracking-widest hover:text-black transition-colors">
                 READ MORE <ArrowRight size={8} className="w-1.5 h-1.5 sm:w-2.5 sm:h-2.5" />
               </button>
           </div>

        </div>

        {/* Footer Title previewing next section */}
        <div className="mt-10 sm:mt-20 text-center pb-2 sm:pb-6">
            <div className="flex items-center justify-center gap-1 sm:gap-1.5 mb-1 sm:mb-3">
              <div className="w-[1px] sm:w-[2px] h-2.5 sm:h-3 bg-[#f0514e]"></div>
              <span className="text-[7px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-widest">Get Started</span>
            </div>
            <h2 className="text-[14px] sm:text-2xl md:text-3xl font-extrabold text-[#2d3142] mb-1 sm:mb-4">
              Ready to Transform Your Workflow
            </h2>
            <p className="text-[7px] sm:text-[11px] text-gray-500 font-medium">Join thousands of construction professionals using JTech AI.</p>
        </div>

      </div>
    </section>
  );
};

export default ProcessSection;
