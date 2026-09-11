import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const ModernTrendsSection = () => {
  const navigate = useNavigate();
  return (
  <section className="py-10 md:py-16 bg-white relative overflow-hidden"
    style={{
      fontFamily: "'Outfit', sans-serif",
      WebkitFontSmoothing: "antialiased",
      MozOsxFontSmoothing: "grayscale",
    }}
  >
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4">

      

      {/* ROW 1 — Key Trends & Why It Matters */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {/* Card 1: Key Trends */}
        <div className="relative rounded-[24px] overflow-hidden bg-cover bg-center" style={{ backgroundImage: 'url("https://i.pinimg.com/736x/00/e5/28/00e52800d1c8d7d72777b568f866dba9.jpg")' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-[#0b3e74]/90 via-[#4B24DB]/80 to-[#0b3e74]/90" />
          <div className="relative p-5 md:p-7 h-full min-h-[260px] flex flex-col justify-between">
            <div>
              <h2 className="text-2xl md:text-4xl font-normal leading-tight text-white mb-2">
                Key
                <br />
                Trends <span className="text-[#B2F565]">2025</span>
              </h2>
              <p className="text-sm md:text-base font-medium text-white/90 max-w-xs">
                The construction landscape is evolving. Discover the trends defining the future.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 md:gap-3">
              <span className="bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-xs md:text-sm px-3 py-1.5 rounded-full font-medium">BIM</span>
              <span className="bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-xs md:text-sm px-3 py-1.5 rounded-full font-medium">AI & Automation</span>
              <span className="bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-xs md:text-sm px-3 py-1.5 rounded-full font-medium">Lean</span>
              <span className="bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-xs md:text-sm px-3 py-1.5 rounded-full font-medium">Green Building</span>
            </div>
          </div>
        </div>

        {/* Card 2: Why It Matters */}
        <div className="bg-white rounded-[24px] shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="bg-[#F37335] text-white p-5 md:p-7 rounded-l-[24px] md:rounded-l-[24px] md:rounded-r-none flex flex-col justify-between min-h-[200px]">
              <h2 className="text-2xl md:text-3xl font-normal leading-tight">
                Why It
                <br />
                Matters
              </h2>
              <p className="text-sm md:text-base font-medium opacity-90 mt-5 max-w-xs">
                Trends shape the future of construction. Stay ahead with data-driven insights.
              </p>
            </div>
            <div className="p-4 md:p-5 flex flex-col gap-3 md:gap-4">
              <div className="bg-gray-50 rounded-[16px] p-3 md:p-4 flex items-center gap-3 md:gap-4">
                <span className="text-[#4B24DB] font-bold text-xl md:text-2xl shrink-0">40%</span>
                <p className="text-xs md:text-sm text-gray-700 font-medium">Time savings with BIM modeling</p>
              </div>
              <div className="bg-gray-50 rounded-[16px] p-3 md:p-4 flex items-center justify-between">
                <p className="text-xs md:text-sm text-gray-700 font-medium">Companies adopting AI</p>
                <span className="text-[#4B24DB] font-bold text-lg md:text-xl shrink-0">75%</span>
              </div>
              <div className="bg-[#4B24DB] text-white rounded-[16px] p-3 md:p-4 flex items-center justify-between flex-1">
                <p className="text-xs md:text-sm font-medium">Lean Construction cuts costs by up to 30%</p>
                <div className="w-6 h-1.5 md:w-8 md:h-2 bg-[#B2F565] rounded-full shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ROW 2 — Industry Impact & Skills */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {/* Card 3: Industry Impact */}
        <div className="bg-white rounded-[24px] p-3 shadow-sm border-[2px] border-[#4B24DB]/10 flex flex-col md:flex-row gap-3">
          <div className="w-full md:w-1/2 bg-[#F37335] text-white p-4 md:p-5 rounded-[20px] flex flex-col justify-between">
            <h2 className="text-lg md:text-xl font-normal leading-tight">
              How Trends
              <br />
              Are Shaping
              <br />
              the Industry
            </h2>
            <p className="text-[9px] md:text-[11px] opacity-90 mt-4">Digital transformation in construction</p>
            <div className="grid grid-cols-2 gap-2 mt-3">
              <div className="bg-white text-gray-800 p-2 md:p-2.5 rounded-xl">
                <h4 className="font-medium text-[9px] md:text-[11px]">Automation</h4>
                <p className="text-[7px] md:text-[8px] text-gray-500 mt-0.5">Robotics & AI</p>
              </div>
              <div className="bg-white text-gray-800 p-2 md:p-2.5 rounded-xl">
                <h4 className="font-medium text-[9px] md:text-[11px]">Digital Twins</h4>
              </div>
            </div>
          </div>
          <div className="w-full md:w-1/2 flex flex-col gap-2 md:gap-3">
            <div className="border-[2px] border-[#4B24DB] p-3 md:p-4 rounded-[20px]">
              <h3 className="text-[#4B24DB] font-bold text-base md:text-lg">60% of firms</h3>
              <p className="text-[8px] md:text-[9px] text-gray-500 mt-1">have adopted BIM technology</p>
            </div>
            <div className="grid grid-cols-2 gap-2 flex-grow">
              <div className="bg-gray-50 p-2 md:p-2.5 rounded-xl">
                <h4 className="font-medium text-[9px] md:text-[11px]">IoT on Site</h4>
              </div>
              <div className="bg-gray-50 p-2 md:p-2.5 rounded-xl">
                <h4 className="font-medium text-[9px] md:text-[11px]">Cloud Platforms</h4>
              </div>
              <div className="col-span-2 bg-gray-50 p-2 md:p-2.5 rounded-xl flex items-center justify-between">
                <h4 className="font-medium text-[9px] md:text-[11px]">Sustainable Development</h4>
                <div className="w-4 h-4 md:w-5 md:h-5 bg-[#F37335] rounded-full text-white flex items-center justify-center text-[7px] md:text-[9px]">
                  🌱
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 4: What You'll Master */}
        <div className="bg-white rounded-[24px] p-3 shadow-sm grid grid-cols-2 gap-2 md:gap-3">
          <div className="bg-[#4B24DB] rounded-[20px] relative overflow-hidden p-4 md:p-5 text-white flex flex-col justify-between">
            <h2 className="text-lg md:text-xl font-normal leading-tight relative z-10">
              What You'll
              <br />
              Master
            </h2>
            <img
              src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=400"
              alt="Construction skills"
              className="absolute bottom-0 right-0 w-3/4 h-auto object-cover z-0"
            />
          </div>
          <div className="flex flex-col gap-1 md:gap-1.5">
            <div className="bg-gray-50 p-2 md:p-2.5 rounded-xl text-[9px] md:text-xs font-normal">
              BIM Modeling & Coordination
            </div>
            <div className="bg-gray-50 p-2 md:p-2.5 rounded-xl text-[9px] md:text-xs font-normal">
              AI-Powered Management
            </div>
            <div className="bg-gray-50 p-2 md:p-2.5 rounded-xl text-[9px] md:text-xs font-normal">
              Lean Methodologies
            </div>
            <div className="bg-gray-50 p-2 md:p-2.5 rounded-xl text-[9px] md:text-xs font-normal">
              Green Building Standards
            </div>
            <div className="bg-gray-50 p-2 md:p-2.5 rounded-xl text-[9px] md:text-xs font-normal flex-grow">
              Digital Transformation
            </div>
          </div>
        </div>
      </motion.div>

      {/* BOTTOM CTA SECTION */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.45 }}
        className="bg-white rounded-[32px] p-3 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-3"
      >
        {/* Left Orange Panel */}
        <div className="bg-[#F37335] text-white p-5 md:p-7 rounded-[24px] flex flex-col justify-between min-h-[180px] md:min-h-[260px]">
          <h1 className="text-2xl md:text-4xl font-normal leading-tight">
            Start
            <br />
            Right
            <br />
            Now!
          </h1>
          <p className="text-sm md:text-base font-medium opacity-90 mt-5 w-2/3">
            JTech — AI-powered construction estimation and BOQ automation
          </p>
        </div>

        {/* Right Grid Area */}
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3 flex-grow">
            <div className="bg-gray-50 p-3 md:p-4 rounded-[20px]">
              <p className="font-normal text-[9px] md:text-xs text-gray-800">BIM Modeling & Coordination</p>
            </div>
            <div className="bg-gray-50 p-3 md:p-4 rounded-[20px]">
              <p className="font-normal text-[9px] md:text-xs text-gray-800">AI Analysis of Plans</p>
            </div>
            <div className="bg-gray-50 p-3 md:p-4 rounded-[20px]">
              <p className="font-normal text-[9px] md:text-xs text-gray-800">Automated BOQ Calculations</p>
            </div>
            <div className="bg-gray-50 p-3 md:p-4 rounded-[20px]">
              <p className="font-normal text-[9px] md:text-xs text-gray-800">Export to PDF & Excel</p>
            </div>
          </div>

          <div className="bg-[#4B24DB] text-white p-4 md:p-6 rounded-[24px] flex flex-col md:flex-row justify-between items-start md:items-end gap-3 md:gap-4">
            <div>
              <h2 className="text-xl md:text-2xl font-normal mb-1">Sign Up</h2>
              <p className="text-sm md:text-base font-medium text-white/90">
                on the platform –<br />
                first 7 days{" "}
                <span className="font-bold underline decoration-[#B2F565] decoration-3 underline-offset-4">
                  free!
                </span>
              </p>
            </div>
            <button onClick={() => navigate("/dashboard")} className="bg-[#B2F565] text-gray-900 font-bold py-1.5 md:py-2.5 px-5 md:px-6 rounded-full shadow-md hover:scale-105 transition-transform whitespace-nowrap text-xs md:text-sm">
              Register Now
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  </section>
  );
};

export default ModernTrendsSection;
