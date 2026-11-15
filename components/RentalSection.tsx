
import React, { useState, useEffect } from 'react';
import { RENTAL_ITEMS as SEED_DATA } from '../constants.tsx';
import { RentalItem } from '../types.ts';

const RentalSection: React.FC = () => {
  const [items, setItems] = useState<RentalItem[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cyclarix_rental');
      if (saved) {
        setItems(JSON.parse(saved));
      } else {
        setItems(SEED_DATA);
      }
    } catch (e) {
      setItems(SEED_DATA);
    }
  }, []);

  const getWhatsAppLink = (item: RentalItem) => {
    const text = `Hi, I’m interested in renting the following appliance from CYCLARIX:\n\nAppliance: ${item.name}\nMonthly Rent: ₹${item.monthlyRent}\nDeposit: ₹${item.deposit}\n\nPlease share rental terms.`;
    return `https://wa.me/918340483779?text=${encodeURIComponent(text)}`;
  };

  return (
    <section id="rental" className="py-24 bg-white border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 reveal">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-100 rounded-full mb-4">
            <i className="fa-solid fa-clock-rotate-left text-[10px] text-blue-900"></i>
            <span className="text-[10px] font-bold text-blue-900 uppercase tracking-widest">Flexible Solutions</span>
          </div>
          <h2 className="text-4xl font-bold text-slate-900 mb-2 uppercase tracking-tighter">Appliance Rental</h2>
          <p className="text-slate-500 max-w-2xl mx-auto mb-10 text-sm font-medium">
            Rent high-quality refurbished appliances for your home or business. Low monthly costs, high reliability.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {items.map((item) => (
            <div 
              key={item.id} 
              className="reveal product-card rounded-[2rem] overflow-hidden bg-white border border-slate-100 flex flex-col h-full shadow-sm hover:shadow-2xl hover:shadow-blue-900/5 transition-all group"
            >
              <div className="aspect-square relative overflow-hidden bg-slate-50">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 bg-blue-900/90 backdrop-blur-md text-white text-[9px] font-black uppercase rounded-full shadow-lg">
                    {item.category}
                  </span>
                </div>
              </div>

              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-base font-bold text-slate-900 mb-4 leading-snug line-clamp-2 h-12">
                  {item.name}
                </h3>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center text-[11px] font-medium text-slate-600">
                    <span className="uppercase tracking-tighter opacity-60">Monthly Rent</span>
                    <span className="font-black text-slate-900">₹{item.monthlyRent.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-[11px] font-medium text-slate-600">
                    <span className="uppercase tracking-tighter opacity-60">Security Deposit</span>
                    <span className="font-black text-slate-900">₹{item.deposit.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-[11px] font-medium text-slate-600">
                    <span className="uppercase tracking-tighter opacity-60">Min Period</span>
                    <span className="font-black text-blue-900">{item.minPeriod}</span>
                  </div>
                  <div className="flex justify-between items-center text-[11px] font-medium text-slate-600">
                    <span className="uppercase tracking-tighter opacity-60">Qty Available</span>
                    <span className="font-black text-emerald-600">{item.quantity} Units</span>
                  </div>
                  <div className="flex justify-between items-center text-[11px] font-medium text-slate-600">
                    <span className="uppercase tracking-tighter opacity-60">Condition</span>
                    <span className="font-black text-slate-400">Refurbished</span>
                  </div>
                </div>

                <div className="mt-auto">
                  <a 
                    href={getWhatsAppLink(item)}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-4 rounded-2xl bg-blue-900 text-white font-black flex items-center justify-center gap-3 transition-all text-xs uppercase tracking-widest shadow-xl hover:bg-blue-800 active:scale-95 cursor-pointer"
                  >
                    <i className="fa-brands fa-whatsapp text-lg text-emerald-400"></i>
                    WhatsApp for Rental
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="reveal">
          <div className="max-w-3xl mx-auto p-6 bg-slate-50 border border-slate-200 rounded-3xl text-center">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
              <i className="fa-solid fa-circle-info mr-2"></i>
              Rental availability and terms may vary. Details will be shared during inquiry.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RentalSection;
