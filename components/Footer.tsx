import React from 'react';

interface FooterProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

const Footer: React.FC<FooterProps> = ({ currentTab, onTabChange }) => {
  const currentYear = new Date().getFullYear();

  const collabMessage = encodeURIComponent("Hi CYCLARIX, I am interested in collaborating to expand your e-waste collection and refurbished electronics network in Ranchi/Jharkhand.");
  const generalSupportMessage = encodeURIComponent("Hi CYCLARIX, I am inquiring from your website footer and would like to schedule a doorstep repair technician or purchase refurbished appliances.");

  const handleLinkClick = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    onTabChange(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-900 text-white pt-20 pb-10 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12 mb-16">
          <div>
            <span className="text-3xl font-black tracking-tighter text-white mb-6 block">
              CYCLAR<span className="text-emerald-500">IX</span>
            </span>
            <p className="text-slate-400 text-sm leading-relaxed mb-6 font-medium">
              Hyperlocal appliance repair, technician booking, refurbishment, and e-waste management service platform based in Ranchi, Jharkhand. Committed to verified professionals and circular tech solutions.
            </p>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest leading-tight">
              HQ: Ranchi, Jharkhand • Hyperlocal Radius: 60-Minute Guarantee
            </p>
          </div>
          
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-8">Navigation Links</h4>
            <nav>
              <ul className="space-y-4 text-slate-300 text-sm font-bold">
                <li><a href="#home" onClick={(e) => handleLinkClick('home', e)} className="hover:text-emerald-400 transition-colors">Homepage</a></li>
                <li><a href="#booking" onClick={(e) => handleLinkClick('booking', e)} className="hover:text-emerald-400 transition-colors">Book 60-Min Technician</a></li>
                <li><a href="#refurbished" onClick={(e) => handleLinkClick('refurbished', e)} className="hover:text-emerald-400 transition-colors">Refurbished Showcase</a></li>
                <li><a href="#ewaste" onClick={(e) => handleLinkClick('ewaste', e)} className="hover:text-emerald-400 transition-colors">Schedule E-Waste pickup</a></li>
                <li><a href="#about" onClick={(e) => handleLinkClick('about', e)} className="hover:text-emerald-400 transition-colors">About & Contact Details</a></li>
                <li><a href={`https://wa.me/918340483779?text=${collabMessage}`} target="_blank" rel="noreferrer" className="text-emerald-400 hover:text-emerald-300 cursor-pointer">Become Partner / Collaborator</a></li>
              </ul>
            </nav>
          </div>
          
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-8">Ranchi HQ office</h4>
            <div className="space-y-6">
              <div className="text-sm">
                <span className="text-slate-600 block text-[9px] font-black uppercase mb-1">Service & B2B Inquiries</span>
                <p className="text-slate-400 font-bold">support@cyclarix.in</p>
              </div>
              <div className="pt-4 border-t border-slate-800">
                <p className="text-[9px] text-slate-500 uppercase tracking-widest font-black mb-2">Service Zones</p>
                <p className="text-[11px] text-slate-400 leading-relaxed font-bold">Lalpur, Doranda, Bariatu, Morabadi, Kanke Road, Harmu, Kokar, Hatia, and Pandra. Fulfilling orders across Lohardaga & Gumla hubs.</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t border-slate-800 pt-10 text-center text-[10px] text-slate-500 uppercase font-black tracking-widest">
          <p>© {currentYear} CYCLARIX India. Premium Doorstep Engineering.</p>
          <p className="mt-2 text-slate-600 font-bold">
            Authorized hyper-service venture in association with Anjani E-Waste Recycling Pvt. Ltd. Lohardaga
          </p>
          {/* Hidden admin/tech links removed as requested */}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
