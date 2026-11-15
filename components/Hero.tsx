
import React from 'react';

const Hero: React.FC = () => {
  const supportMessage = encodeURIComponent("Hi CYCLARIX, I'd like to inquire about your certified refurbished electronics and services in Lohardaga.");

  return (
    <section id="home" className="relative pt-32 pb-12 lg:pt-48 lg:pb-20 overflow-hidden bg-slate-50">
      <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-900/5 -skew-x-12 translate-x-24 pointer-events-none"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="reveal">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-slate-200 rounded-full mb-8 shadow-sm">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Based in Lohardaga • Hubs: Ranchi & Gumla</span>
            </div>

            <h1 className="text-5xl lg:text-[5rem] font-black text-slate-900 leading-[0.9] mb-8 uppercase tracking-tighter">
              Quality Tech <br /><span className="text-blue-900">For Everyone.</span>
            </h1>

            <p className="text-xl lg:text-2xl text-slate-600 font-medium mb-10 max-w-xl leading-relaxed">
              Lohardaga's premier destination for <strong>certified refurbished electronics</strong>. From business laptops to smart TVs and ACs—Verified quality at half the price.
            </p>

            <div className="flex flex-col sm:flex-row gap-5 mb-12">
              <a
                href="#available-stock"
                className="group relative bg-blue-900 text-white px-10 py-5 rounded-2xl text-lg font-black hover:bg-blue-800 transition-all text-center shadow-2xl shadow-blue-900/20 uppercase tracking-widest overflow-hidden cursor-pointer"
              >
                <span className="relative z-10">Check Live Stock</span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              </a>
              <a
                href={`https://wa.me/918340483779?text=${supportMessage}`}
                target="_blank"
                rel="noreferrer"
                className="bg-white text-slate-900 border-2 border-slate-900 px-8 py-5 rounded-2xl text-lg font-black hover:bg-slate-900 hover:text-white transition-all text-center flex items-center justify-center gap-3 uppercase tracking-widest cursor-pointer"
              >
                <i className="fa-brands fa-whatsapp text-emerald-500 text-2xl"></i>
                Lohardaga Support
              </a>
            </div>

            <div className="flex items-center gap-6 text-slate-400">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center overflow-hidden">
                    <img src={`https://i.pravatar.cc/100?img=${i + 25}`} alt={`Cyclarix Customer ${i}`} />
                  </div>
                ))}
              </div>
              <p className="text-xs font-bold uppercase tracking-widest">
                Serving <span className="text-slate-900">Lohardaga & Nearby Districts</span>
              </p>
            </div>
          </div>

          <div className="reveal delay-200 lg:pl-12">
            <div className="relative">
              <div className="absolute -inset-4 bg-emerald-500/10 rounded-[2.5rem] blur-2xl"></div>
              <div className="rounded-[2.5rem] overflow-hidden border-8 border-white shadow-2xl relative group aspect-[4/5] mx-auto max-w-md lg:max-w-none">
                <img
                  src="https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=1200&q=80"
                  alt="Multi-category Refurbished Electronics"
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-1000"
                />
                <div className="absolute bottom-8 left-8 right-8 p-6 glass rounded-2xl border border-white/20 shadow-xl">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[10px] font-black text-blue-900 uppercase tracking-widest mb-1">Stock Category</p>
                      <h4 className="text-xl font-black text-slate-900">ACs • Laptops • TVs</h4>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded">AVAILABLE IN LOHARDAGA</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
