
import React, { useState } from 'react';
import { PRODUCTS } from '../constants.tsx';

const ProductGrid: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const categories = ['All', 'Home Appliances', 'Laptops & PCs', 'Printers & Office'];
  const filteredProducts = activeCategory === 'All' 
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.category === activeCategory);

  return (
    <section id="products" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 reveal">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">Stock Catalogue</h2>
          <p className="text-slate-500 max-w-2xl mx-auto font-medium">
            Functional refurbished electronics for home and business. All inquiries via WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-12 reveal">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-2 rounded-full text-xs font-bold border transition-all uppercase tracking-widest cursor-pointer ${
                activeCategory === cat 
                  ? 'bg-blue-900 text-white border-blue-900' 
                  : 'text-slate-500 border-slate-200 hover:border-slate-300 bg-white shadow-sm'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => (
            <div 
              key={product.id} 
              className="reveal product-card rounded-2xl overflow-hidden bg-white flex flex-col h-full border border-slate-100 shadow-sm"
            >
              <div className="aspect-[4/3] overflow-hidden bg-slate-50 relative">
                <div className="absolute top-4 left-4 z-10">
                  <span className="px-3 py-1 bg-white/90 backdrop-blur rounded-full text-[10px] font-black text-blue-900 uppercase tracking-tighter shadow-sm border border-slate-100">
                    {product.category}
                  </span>
                </div>
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all duration-500"
                />
              </div>

              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-lg font-bold text-slate-900 mb-2 leading-tight">{product.name}</h3>
                <p className="text-slate-500 text-xs mb-4 line-clamp-2 leading-relaxed">
                  {product.description}
                </p>

                <div className="flex items-center gap-2 mb-6 border-t border-slate-50 pt-4">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Available Grades:</span>
                  <div className="flex gap-1">
                    {product.grades.map(grade => (
                      <span key={grade} className="px-2 py-0.5 bg-slate-50 rounded text-[10px] font-black text-slate-600 border border-slate-100">
                        {grade}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-auto">
                  <div className="mb-4">
                    <p className="text-lg font-black text-blue-900 tracking-tighter">{product.priceRange}</p>
                    <p className="text-[9px] text-slate-400 font-bold italic">Price starts from indicated value*</p>
                  </div>

                  <a
                    href={`https://wa.me/918340483779?text=Hi, I am interested in inquiring about ${product.name} from your catalogue.`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full bg-emerald-600 text-white py-3.5 rounded-xl font-bold text-[11px] text-center hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/10 uppercase tracking-widest cursor-pointer"
                  >
                    <i className="fa-brands fa-whatsapp text-sm"></i>
                    WhatsApp Inquiry
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductGrid;
