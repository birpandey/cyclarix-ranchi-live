
import React from 'react';

const QualitySection: React.FC = () => {
  const grades = [
    {
      id: 'A',
      title: 'Grade A',
      desc: 'Minimal visible wear. Inspected for standard functionality. Generally like-new.',
      icon: 'fa-check-double'
    },
    {
      id: 'B',
      title: 'Grade B',
      desc: 'Minor signs of use, such as light scuffs. Tested for functional stability.',
      icon: 'fa-check'
    },
    {
      id: 'C',
      title: 'Grade C',
      desc: 'Visible cosmetic wear. Technically functional but priced for utility use.',
      icon: 'fa-tags'
    }
  ];

  return (
    <section id="quality" className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div className="reveal">
            <h2 className="text-4xl font-bold text-slate-900 mb-6 leading-tight">Standard <span className="text-blue-900">Grading System</span></h2>
            <p className="text-lg text-slate-600 mb-12 leading-relaxed font-medium">
              We categorize inventory by physical state to provide transparency. Functional testing is applied to all units regardless of cosmetic grade.
            </p>
            
            <div className="grid sm:grid-cols-3 gap-6">
              {grades.map((g) => (
                <div key={g.id} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:border-blue-900 transition-all duration-300">
                  <div className="text-2xl font-black text-blue-900 mb-4">
                    {g.id}
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 mb-2">{g.title}</h4>
                  <p className="text-slate-500 text-[11px] leading-relaxed">{g.desc}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="reveal delay-200">
            <div className="bg-slate-900 p-10 lg:p-12 rounded-3xl shadow-xl relative overflow-hidden">
               <div className="relative z-10">
                 <h4 className="text-xl font-bold text-white mb-8">Refurbishment Overview</h4>
                 
                 <div className="space-y-8 mb-10">
                   <div className="flex gap-4 items-start">
                     <div className="w-10 h-10 bg-slate-800 rounded-xl flex-shrink-0 flex items-center justify-center text-emerald-400">
                       <i className="fa-solid fa-microchip"></i>
                     </div>
                     <div>
                       <p className="font-bold text-white text-sm mb-1">Functional Verification</p>
                       <p className="text-slate-400 text-[12px]">Units undergo electrical and hardware diagnostics for standard use.</p>
                     </div>
                   </div>
                   
                   <div className="flex gap-4 items-start">
                     <div className="w-10 h-10 bg-slate-800 rounded-xl flex-shrink-0 flex items-center justify-center text-emerald-400">
                       <i className="fa-solid fa-soap"></i>
                     </div>
                     <div>
                       <p className="font-bold text-white text-sm mb-1">Hygiene Procedures</p>
                       <p className="text-slate-400 text-[12px]">Standard cleaning protocols applied to all external surfaces.</p>
                     </div>
                   </div>
                   
                   <div className="flex gap-4 items-start">
                     <div className="w-10 h-10 bg-slate-800 rounded-xl flex-shrink-0 flex items-center justify-center text-emerald-400">
                       <i className="fa-solid fa-shield-halved"></i>
                     </div>
                     <div>
                       <p className="font-bold text-white text-sm mb-1">IT Sanitization</p>
                       <p className="text-slate-400 text-[12px]">Storage components in IT assets are wiped using standard tools.</p>
                     </div>
                   </div>
                 </div>
                 
                 <div className="p-4 bg-emerald-900/20 border border-emerald-500/20 rounded-2xl flex items-center gap-4">
                   <i className="fa-solid fa-leaf text-emerald-500 text-xl"></i>
                   <p className="text-slate-300 text-[11px]">Extending the lifecycle of electronics through refurbishment.</p>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default QualitySection;
