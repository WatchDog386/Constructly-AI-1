import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Cpu,
  FileText,
  BarChart3,
} from "lucide-react";

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
    .font-display { font-family: 'Outfit', sans-serif; }
  `}</style>
);

interface WhoItsForSectionProps {
  scrollTo: (sectionId: string) => void;
}

export default function WhoItsForSection({ scrollTo }: WhoItsForSectionProps) {
  const navigate = useNavigate();

  const goToWorkflowDetails = () => {
    scrollTo("how-it-works");
  };

  const professionals = [
    {
      prefix: "Built for",
      title: "General Contractors",
      imageUrl:
        "https://info.plbco.com/hubfs/Stock%20images/Architects%20at%20a%20construction%20site%20looking%20at%20blueprints.jpeg",
      overlay: "#00B2B7",
    },
    {
      prefix: "Accelerate",
      title: "Quantity Surveyors",
      imageUrl:
        "https://www.shutterstock.com/image-photo/black-engineer-wearing-safety-jacket-600nw-2195109333.jpg",
      overlay: "#008F93",
    },
    {
      prefix: "Perfect for",
      title: "Subcontractors",
      imageUrl:
        "https://www.shutterstock.com/image-photo/portrait-handsome-black-civil-engineer-600nw-2551185311.jpg",
      overlay: "#E5F7F8",
    },
  ];

  return (
    <div id="who-its-for" className="w-full overflow-hidden font-display bg-white">
      <GlobalStyles />

      <style>{`
        .mask-image-bottom {
          mask-image: linear-gradient(to bottom, black 60%, transparent 100%);
          -webkit-mask-image: linear-gradient(to bottom, black 60%, transparent 100%);
        }
      `}</style>

      {/* BLOCK 1: AUTOMATED TAKEOFF */}
      <section className="max-w-7xl mx-auto py-10 mb-10">
        <div className="flex flex-col lg:flex-row-reverse items-start gap-12">
          <div className="lg:w-3/5 w-full flex justify-start">
            <img
              src="https://i.pinimg.com/736x/00/e5/28/00e52800d1c8d7d72777b568f866dba9.jpg"
              alt="JTech Automated Interface"
              className="w-full h-[260px] sm:h-[320px] rounded-2xl object-cover object-center"
            />
          </div>

          <div className="lg:w-2/5 lg:pl-12">
            <div className="flex items-center gap-1.5 mb-3">
              <div className="w-1 h-3 bg-[#f0514e]"></div>
              <span className="text-gray-400 text-[9px] sm:text-[11px] font-bold tracking-widest uppercase">
                JTech AI is out now
              </span>
            </div>
            <h2 className="text-[1.4rem] sm:text-[1.8rem] md:text-[1.6rem] lg:text-[2.2rem] xl:text-[2.5rem] font-normal leading-[1.1] tracking-tight mb-4">
              <span className="text-[#0b3e74]">Automated</span>
              <br />
              <span className="text-gray-900 font-normal text-[1.2rem] sm:text-[1.5rem] md:text-[1.3rem] lg:text-[1.8rem] xl:text-[2rem]">Takeoff</span>
            </h2>
            <p className="text-sm sm:text-base md:text-sm lg:text-base text-gray-600 max-w-[480px] font-semibold leading-relaxed mb-5">
              Our system transforms construction plans (PDF, DWG) into precise quantities and cost data in four automated, highly efficient phases. Experience the new standard of precision estimating.
            </p>
            <button
              onClick={goToWorkflowDetails}
              className="bg-[#f0514e] text-white px-6 py-3 rounded-xl text-sm font-bold hover:brightness-110 transition-all shadow-lg"
            >
              Access Workflow
            </button>
          </div>
        </div>
      </section>

      {/* BLOCK 2: STREAMLINE CONSTRUCTION ESTIMATING (Features style from reference) */}
      <section className="max-w-7xl mx-auto py-10 mb-10">
        <div className="flex flex-col lg:flex-row items-start gap-12">
          
          <div className="lg:w-3/5 w-full flex justify-start">
            <img 
              src="/dash.jpeg" 
              alt="JTech Dashboard" 
              className="w-full h-auto rounded-2xl shadow-2xl" 
            />
          </div>

          <div className="lg:w-2/5 lg:pl-12">
            <h2 className="text-[1.4rem] sm:text-[1.8rem] md:text-[1.6rem] lg:text-[2.2rem] xl:text-[2.5rem] font-normal leading-[1.1] tracking-tight mb-4">
              <span className="text-[#0b3e74]">Streamline Your</span>
              <br />
              <span className="text-gray-900 font-normal text-[1.2rem] sm:text-[1.5rem] md:text-[1.3rem] lg:text-[1.8rem] xl:text-[2rem]">Construction Estimating</span>
            </h2>

            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-lg">
                <div className="bg-gray-100 text-gray-700 w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Cpu size={16} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-sm mb-0.5">AI-Powered Quantity Takeoff</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">Our advanced AI analyzes plans in minutes, extracting precise quantities for materials, labor, and costs with 99% accuracy.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg">
                <div className="bg-gray-100 text-gray-700 w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0">
                  <BarChart3 size={16} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-sm mb-0.5">Real-Time Cost Database</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">Access up-to-date local material prices and labor rates, ensuring your estimates reflect current market conditions.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg">
                <div className="bg-gray-100 text-gray-700 w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText size={16} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800 text-sm mb-0.5">Professional BOQ Reports</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">Generate comprehensive Bills of Quantities with detailed breakdowns for materials, labor, equipment, and preliminaries.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>



    </div>
  );
}
