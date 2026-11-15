
import React from 'react';
import { REFURB_STEPS } from '../constants.tsx';

const ProcessSection: React.FC = () => {
  return (
    <section id="process" className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 reveal">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">Refurbishment & Inspection</h2>
          <p className="text-slate-500 max-w-2xl mx-auto">
            An overview of the procedures followed to prepare pre-owned electronics for reuse.
          </p>
        </div>

        <div className="grid md:grid-cols-5 gap-8">
          {REFURB_STEPS.map((step, index) => (
            <div key={index} className="reveal text-center">
              <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl text-slate-400">
                <i className={`fa-solid ${step.icon}`}></i>
              </div>
              <h4 className="text-lg font-bold mb-3 text-slate-900">{step.title}</h4>
              <p className="text-slate-500 text-sm leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
