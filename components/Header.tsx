import React, { useState, useEffect } from 'react';

interface HeaderProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

const Header: React.FC<HeaderProps> = ({ currentTab, onTabChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { id: 'home', name: 'Home' },
    { id: 'booking', name: 'Book Service' },
    { id: 'refurbished', name: 'Refurbished Store' },
    { id: 'ewaste', name: 'E-Waste Pickup' },
    { id: 'about', name: 'About & Contact' }
  ];

  const handleMobileLinkClick = (id: string) => {
    onTabChange(id);
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const inquiryMessage = encodeURIComponent("Hi CYCLARIX, I'm visiting your website and would like to book a verified technician for appliance repair in Ranchi.");

  return (
    <nav className={`fixed w-full z-[1000] transition-all duration-500 ${isScrolled ? 'py-3' : 'py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`transition-all duration-500 ${isScrolled ? 'glass shadow-2xl rounded-[2rem] border border-white/20 px-8' : 'bg-transparent px-0'}`}>
          <div className="flex justify-between h-20 items-center">
            <div className="flex-shrink-0 flex items-center">
              <button 
                onClick={() => { onTabChange('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="text-3xl font-black tracking-tighter flex items-center group cursor-pointer focus:outline-none"
              >
                <span className="text-blue-900 group-hover:text-blue-700 transition-colors">CYCLAR</span>
                <span className="text-emerald-500 group-hover:text-emerald-400 transition-colors">IX</span>
              </button>
            </div>
            
            <div className="hidden xl:flex items-center space-x-1">
              {navLinks.map((link) => {
                const isActive = currentTab === link.id;
                return (
                  <button
                    key={link.id}
                    onClick={() => { onTabChange(link.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                      isActive ? 'bg-blue-950 text-white shadow-md' : 'text-slate-600 hover:text-blue-900 hover:bg-slate-100'
                    }`}
                  >
                    {link.name}
                  </button>
                );
              })}
              <div className="h-8 w-[2px] bg-slate-200 mx-3"></div>
              <button
                onClick={() => { onTabChange('booking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="bg-gradient-to-r from-blue-900 to-blue-800 text-white px-6 py-3 rounded-2xl text-[10px] font-black hover:from-blue-800 hover:to-blue-700 transition-all shadow-lg shadow-blue-900/20 uppercase tracking-[0.2em] flex items-center gap-2 active:scale-95 cursor-pointer"
              >
                <i className="fa-solid fa-bolt text-amber-400"></i>
                Book Technician
              </button>
            </div>

            <div className="xl:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center p-3 rounded-2xl text-slate-900 bg-white shadow-sm border border-slate-100 transition-all active:scale-90 cursor-pointer"
                aria-label="Toggle menu"
              >
                <i className={`fa-solid ${isOpen ? 'fa-xmark' : 'fa-bars-staggered'} text-xl`}></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className={`xl:hidden absolute top-full left-0 w-full transition-all duration-500 overflow-hidden ${isOpen ? 'opacity-100 translate-y-0 h-auto' : 'opacity-0 -translate-y-8 h-0 pointer-events-none'}`}>
        <div className="mx-4 mt-4 p-8 glass rounded-[2.5rem] shadow-2xl border border-white/20 space-y-3">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleMobileLinkClick(link.id)}
              className={`w-full text-left block px-6 py-3 rounded-2xl text-sm font-black uppercase tracking-widest transition-colors cursor-pointer ${
                currentTab === link.id ? 'bg-blue-900 text-white' : 'text-slate-900 hover:bg-blue-50 hover:text-blue-900'
              }`}
            >
              {link.name}
            </button>
          ))}
          <button
            onClick={() => handleMobileLinkClick('booking')}
            className="w-full bg-gradient-to-r from-blue-900 to-blue-800 text-white block text-center px-6 py-4 rounded-2xl text-xs font-black shadow-xl uppercase tracking-widest flex items-center justify-center gap-3 cursor-pointer mt-4"
          >
            <i className="fa-solid fa-bolt text-amber-400"></i>
            Book Technician
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Header;
