const fs = require('fs');
const dir = './src/components/sections';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

const bgInsert = `bg-[#edf2f7] relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "radial-gradient(circle, rgba(8,145,178,0.065) 1px, transparent 1px)", backgroundSize: "28px 28px" }}
      />`;

files.forEach(f => {
  if (f === 'ModernTrendsSection.tsx') return; // already has it
  
  let p = dir + '/' + f;
  let c = fs.readFileSync(p, 'utf8');

  // Replace background colors and add the texture div
  if (f === 'HowItWorks.tsx') {
    c = c.replace(/<section className="min-h-screen bg-slate-50 relative py-16 md:py-24"/g, '<section className="min-h-screen py-16 md:py-24 ' + bgInsert);
    c = c.replace(/<section className="bg-\[#F8FAFC\] py-20 lg:py-32"/g, '<section className="py-20 lg:py-32 ' + bgInsert);
  } else if (f === 'PricingSection.tsx') {
    c = c.replace(/<section id="pricing" className="py-24 bg-\[#F8FAFC\]"/g, '<section id="pricing" className="py-24 ' + bgInsert);
  } else if (f === 'TestimonialsSection.tsx') {
    c = c.replace(/<section id="testimonials" className="py-24 bg-slate-50"/g, '<section id="testimonials" className="py-24 ' + bgInsert);
    c = c.replace(/<section id="testimonials" className="py-24 bg-\[#1e293b\]"/g, '<section id="testimonials" className="py-24 text-white ' + bgInsert); // Keep text-white if dark mode was intended originally, but the background will be light now. Let's force text-slate-900? We'll see.
  } else if (f === 'TrustedCompaniesMarquee.tsx') {
    c = c.replace(/<section className="bg-white py-7 md:py-8 overflow-hidden"/g, '<section className="py-7 md:py-8 ' + bgInsert);
  } else if (f === 'FeaturesSection.tsx') {
     // Usually bg-[#111]
     c = c.replace(/<section className="bg-\[#111\] text-white relative py-20 lg:py-32"/g, '<section className="relative py-20 lg:py-32 ' + bgInsert.replace('">', ' text-[#111]">')); 
  } else if (f === 'WhoItsForSection.tsx') {
    // WhoItsFor has 3 sections.
    c = c.replace(/<section className="py-16 lg:py-24"/g, '<section className="py-16 lg:py-24 ' + bgInsert);
    c = c.replace(/<section className="py-14 lg:py-20 bg-\[radial-gradient\([^\]]*\]"/g, '<section className="py-14 lg:py-20 ' + bgInsert);
    c = c.replace(/<section\s+className="overflow-hidden relative py-12 lg:py-20"/g, '<section className="py-12 lg:py-20 ' + bgInsert);
  } else if (f === 'CTABanner.tsx') {
    c = c.replace(/<section className="bg-white/g, '<section className="' + bgInsert.replace('">', ' '));
  } else if (f === 'FaqSection_test.tsx' || f === 'FaqSection.tsx') {
    c = c.replace(/<section id="faq" className="py-24 bg-\[#0a0b0e\] text-white/g, '<section id="faq" className="py-24 ' + bgInsert.replace('">', ' text-slate-900">'));
  }

  // Also replace some hardcoded font colors if backgrounds shifted from dark to light
  if (['FeaturesSection.tsx', 'TestimonialsSection.tsx', 'FaqSection.tsx', 'FaqSection_test.tsx'].includes(f)) {
     c = c.replace(/text-white/g, 'text-slate-900');
     c = c.replace(/text-gray-400/g, 'text-slate-600');
     c = c.replace(/text-\[\#9E9E9E\]/g, 'text-slate-600');
  }

  fs.writeFileSync(p, c);
});
console.log('Mass update finished.');
