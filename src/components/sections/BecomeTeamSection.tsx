import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Mail, Phone, Building2, User, MessageSquare, ArrowRight } from "lucide-react";

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
    .font-display { font-family: 'Outfit', sans-serif; }
  `}</style>
);

const BecomeTeamSection = () => {
  const navigate = useNavigate();
  return (
    <section className="py-10 md:py-16 bg-white relative overflow-hidden font-display">
      <GlobalStyles />
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4">

        <div className="flex flex-col md:flex-row gap-8 md:gap-16">
          {/* Left: Image Side */}
          <div className="hidden md:flex w-full md:w-[45%] relative h-[380px] sm:h-[480px] lg:h-[520px] items-center justify-center">
            <div className="relative w-full h-full z-10 flex items-center justify-center">
              <img
                src="/hero3.png"
                alt="Construction estimating demo"
                className="max-w-full max-h-full w-auto h-auto object-contain"
              />
            </div>
          </div>

          {/* Right: Form Side */}
          <div className="w-full md:w-[55%]">
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-[2px] h-3 bg-[#f0514e]"></div>
              <span className="text-[9px] sm:text-[11px] text-gray-400 uppercase tracking-widest">Get a Quote</span>
            </div>

            <h2 className="text-[22px] sm:text-[26px] md:text-3xl font-bold text-[#0b3e74] mb-1.5 leading-tight">
              Request a <span className="text-[#f0514e]">Quote</span>
            </h2>
            <p className="text-gray-500 text-xs md:text-sm mb-5 max-w-md">
              Tell us about your project and we'll provide a customized quote for your construction estimating needs.
            </p>

            <form onSubmit={(e) => { e.preventDefault(); navigate("/dashboard"); }} className="space-y-3">
              <div className="flex gap-3">
                <div className="w-1/2">
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Your Name</label>
                  <div className="flex items-center gap-2 bg-[#f4f5f7] rounded-xl px-3 py-2.5">
                    <User size={14} className="text-gray-300" />
                    <input type="text" placeholder="John Doe" className="bg-transparent border-none outline-none w-full text-xs text-gray-900 placeholder:text-gray-300" />
                  </div>
                </div>
                <div className="w-1/2">
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Your Email</label>
                  <div className="flex items-center gap-2 bg-[#f4f5f7] rounded-xl px-3 py-2.5">
                    <Mail size={14} className="text-gray-300" />
                    <input type="email" placeholder="john@company.com" className="bg-transparent border-none outline-none w-full text-xs text-gray-900 placeholder:text-gray-300" />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Company</label>
                <div className="flex items-center gap-2 bg-[#f4f5f7] rounded-xl px-3 py-2.5">
                  <Building2 size={14} className="text-gray-300" />
                  <input type="text" placeholder="Company Name" className="bg-transparent border-none outline-none w-full text-xs text-gray-900 placeholder:text-gray-300" />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1 block">Message</label>
                <div className="flex items-start gap-2 bg-[#f4f5f7] rounded-xl px-3 py-2.5">
                  <MessageSquare size={14} className="text-gray-300 mt-0.5" />
                  <textarea placeholder="Tell us about your project..." className="bg-transparent border-none outline-none w-full text-xs text-gray-900 placeholder:text-gray-300 h-20 resize-none"></textarea>
                </div>
              </div>

              <button className="bg-[#f0514e] text-white px-6 py-3 rounded-xl text-xs font-bold tracking-widest hover:brightness-110 transition-all inline-flex items-center gap-2 group">
                SUBMIT
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
          </div>
        </div>

      </div>
    </section>
  );
};

export default BecomeTeamSection;
