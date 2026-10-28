import { motion } from "framer-motion";

const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
    .font-display { font-family: 'Outfit', sans-serif; }
  `}</style>
);

const projects = [
  {
    title: "Commercial Complex",
    location: "Dubai, UAE",
    image: "https://images.unsplash.com/photo-1541888946425-d81bb0987711?auto=format&fit=crop&q=80&w=600",
    description: "Full BOQ automation for a 45-story mixed-use development",
  },
  {
    title: "Highway Expansion",
    location: "Texas, USA",
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=600",
    description: "AI-powered quantity takeoffs for 120km of roadway",
  },
  {
    title: "Residential Tower",
    location: "Singapore",
    image: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&q=80&w=600",
    description: "Automated cost estimation for 850-unit luxury development",
  },
];

const AmazingWorksSection = () => {
  return (
    <section className="py-12 bg-white overflow-hidden font-display">
      <GlobalStyles />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1.5 mb-2">
          <div className="w-[2px] h-3 bg-[#f0514e]"></div>
          <span className="text-[9px] sm:text-[11px] text-gray-400 uppercase tracking-widest">Our Works</span>
        </div>

        <h2 className="text-[22px] sm:text-[26px] md:text-4xl font-bold text-[#0b3e74] mb-3 leading-tight">
          Amazing <span className="text-[#f0514e]">Works</span>
        </h2>
        <p className="text-gray-500 text-xs sm:text-sm mb-8 max-w-lg">
          Real projects where JTech AI transformed construction estimation and delivery.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {projects.map((project, i) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              className="group relative overflow-hidden rounded-2xl bg-white shadow-md hover:shadow-xl transition-shadow"
            >
              <div className="h-40 overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4">
                <span className="text-[9px] font-bold text-[#f0514e] uppercase tracking-widest">{project.location}</span>
                <h3 className="text-base font-bold text-[#0b3e74] mt-1 mb-1.5">{project.title}</h3>
                <p className="text-[11px] text-gray-500 leading-relaxed">{project.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AmazingWorksSection;
