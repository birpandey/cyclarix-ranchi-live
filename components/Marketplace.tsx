
import React, { useState, useEffect, useMemo } from 'react';
import { StockItem } from '../types.ts';
import { STOCK_ITEMS as SEED_DATA } from '../constants.tsx';

const Marketplace: React.FC = () => {
  const [items, setItems] = useState<StockItem[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [gradeFilter, setGradeFilter] = useState('All');
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cyclarix_stock');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validated = parsed
            .filter(item => item && typeof item === 'object')
            .map(item => ({
              ...item,
              price: Number(item.price) || 0,
              quantity: Number(item.quantity) || 0,
              specs: Array.isArray(item.specs) ? item.specs : [],
              modelName: item.modelName || 'Product',
              brand: item.brand || 'CYCLARIX',
              image: item.image || 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
              visibility: item.visibility || 'Show',
              id: item.id || Math.random().toString(36).substr(2, 9)
            })) as StockItem[];
          setItems(validated);
        } else {
          throw new Error("Data format mismatch");
        }
      } else {
        setItems(SEED_DATA.map(item => ({ 
          ...item, 
          status: item.quantity > 0 ? 'In Stock' : 'Out of Stock',
          visibility: 'Show'
        })) as StockItem[]);
      }
    } catch (e) {
      console.warn("Inventory state reset due to error:", e);
      setItems(SEED_DATA.map(item => ({ 
        ...item, 
        status: item.quantity > 0 ? 'In Stock' : 'Out of Stock',
        visibility: 'Show'
      })) as StockItem[]);
    } finally {
      setIsDataLoaded(true);
    }
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      if (!item || item.visibility === 'Hide') return false;
      
      const searchStr = (search || '').toLowerCase();
      const modelName = (item.modelName || '').toLowerCase();
      const brand = (item.brand || '').toLowerCase();
      
      const matchesSearch = modelName.includes(searchStr) || brand.includes(searchStr);
      const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
      const matchesGrade = gradeFilter === 'All' || item.grade === gradeFilter;
      
      return matchesSearch && matchesCategory && matchesGrade;
    }).sort((a, b) => (b.id || '').toString().localeCompare((a.id || '').toString()));
  }, [items, search, categoryFilter, gradeFilter]);

  const getWhatsAppLink = (item: StockItem) => {
    const text = `Hi, I’m interested in this item from CYCLARIX:\n\n*Product:* ${item.brand} ${item.modelName}\n*Category:* ${item.category}\n*Grade:* ${item.grade}\n*Price:* ₹${(item.price || 0).toLocaleString()}\n*Status:* ${item.quantity > 0 ? 'Available' : 'Enquire for Stock'}\n\nPlease share current availability.`;
    return `https://wa.me/918340483779?text=${encodeURIComponent(text)}`;
  };

  const supportMessage = encodeURIComponent("Hi CYCLARIX, I'm reaching out from the live stock section of your website. I have some questions about your current inventory and delivery services in Jharkhand.");

  return (
    <section id="available-stock" className="py-24 bg-slate-50 border-t border-slate-100 min-h-[40vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {!isDataLoaded ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-900 rounded-full animate-spin mb-4"></div>
            <p className="text-xs font-black uppercase tracking-widest">Updating Live Inventory...</p>
          </div>
        ) : (
          <>
            {/* Header Section */}
            <div className="text-center mb-12 reveal">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full mb-4">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">Live Inventory</span>
              </div>
              <h2 className="text-4xl font-bold text-slate-900 mb-2 uppercase tracking-tighter">Available Stock</h2>
              <p className="text-slate-500 max-w-2xl mx-auto mb-10 text-sm font-medium">
                Browse our current selection of verified refurbished items. Direct inquiry via WhatsApp for orders.
              </p>
            </div>

            {/* Filter Bar */}
            <div className="glass sticky top-24 z-[40] p-4 rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 mb-12 flex flex-col lg:flex-row gap-4 items-center">
              <div className="relative w-full lg:w-96">
                <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
                <input 
                  type="text"
                  placeholder="Search brand or model..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:border-blue-900 outline-none transition-all"
                />
              </div>

              <div className="flex gap-2 w-full lg:w-auto">
                <select 
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="flex-1 lg:flex-none px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-600 outline-none cursor-pointer"
                >
                  <option value="All">All Categories</option>
                  <option value="Laptops">Laptops</option>
                  <option value="Appliances">Appliances</option>
                  <option value="Printers">Printers</option>
                </select>

                <select 
                  value={gradeFilter}
                  onChange={(e) => setGradeFilter(e.target.value)}
                  className="flex-1 lg:flex-none px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-600 outline-none cursor-pointer"
                >
                  <option value="All">All Grades</option>
                  <option value="A">Grade A</option>
                  <option value="B">Grade B</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredItems.map((item) => {
                const isOutOfStock = (item.quantity || 0) <= 0;
                
                return (
                  <div 
                    key={item.id} 
                    className="reveal product-card rounded-[2rem] overflow-hidden bg-white border border-slate-100 flex flex-col h-full shadow-sm hover:shadow-2xl hover:shadow-blue-900/5 transition-all group"
                  >
                    <div className="aspect-square relative overflow-hidden bg-slate-50">
                      <img
                        src={item.image || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80'}
                        alt={item.modelName}
                        className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${isOutOfStock ? 'grayscale opacity-60' : ''}`}
                        loading="lazy"
                      />
                      
                      <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase shadow-lg backdrop-blur-md ${
                          item.grade === 'A' ? 'bg-emerald-500/90 text-white' : 'bg-amber-500/90 text-white'
                        }`}>
                          Grade {item.grade || 'B'}
                        </span>
                      </div>

                      {isOutOfStock && (
                        <div className="absolute inset-0 bg-slate-900/20 flex items-center justify-center p-4">
                          <span className="px-6 py-2 bg-red-600/90 backdrop-blur-md text-white text-[10px] font-black rounded-full uppercase shadow-2xl tracking-widest">
                            Waitlisted
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-6 flex flex-col flex-1">
                      <div className="mb-2 flex justify-between items-center">
                         <span className="text-[10px] font-black text-blue-900 uppercase tracking-widest">{item.brand}</span>
                         <span className="text-[10px] font-bold text-slate-400 uppercase">{item.category}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mb-4 leading-snug line-clamp-2 h-12">
                        {item.modelName}
                      </h3>

                      <div className="flex flex-wrap gap-1 mb-6">
                        {(item.specs || []).slice(0, 3).map((spec, idx) => (
                          <span key={idx} className="px-2 py-1 bg-slate-100 text-[8px] font-black text-slate-600 rounded uppercase tracking-tighter">
                            {spec}
                          </span>
                        ))}
                        {(item.specs || []).length > 3 && (
                          <span className="text-[8px] text-slate-400 font-black self-center">+{item.specs.length - 3}</span>
                        )}
                      </div>
                      
                      <div className="mt-auto">
                        <div className="flex items-end justify-between border-t border-slate-50 pt-5 mb-6">
                          <div>
                            <p className="text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-tighter">Verified Price</p>
                            <p className="text-2xl font-black text-slate-900 leading-none">₹{(item.price || 0).toLocaleString()}*</p>
                          </div>
                          <div className="text-right">
                            <p className={`text-[9px] font-black px-2 py-0.5 rounded-full ${isOutOfStock ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-900'}`}>
                              {isOutOfStock ? 'OUT OF STOCK' : `QTY: ${item.quantity}`}
                            </p>
                          </div>
                        </div>

                        <a 
                          href={getWhatsAppLink(item)}
                          target="_blank"
                          rel="noreferrer"
                          className={`w-full py-4 rounded-2xl font-black flex items-center justify-center gap-3 transition-all text-xs uppercase tracking-widest shadow-xl cursor-pointer ${
                            isOutOfStock 
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200' 
                              : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-900/10 active:scale-95'
                          }`}
                        >
                          <i className="fa-brands fa-whatsapp text-lg"></i>
                          {isOutOfStock ? 'Request Stock' : 'Confirm Order'}
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Empty State */}
            {filteredItems.length === 0 && (
              <div className="text-center py-32 bg-white rounded-[3rem] border border-dashed border-slate-200 reveal">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <i className="fa-solid fa-box-open text-slate-300 text-3xl"></i>
                </div>
                <p className="text-slate-400 font-bold text-lg mb-2">No matching units found.</p>
                <p className="text-slate-400 text-xs font-medium px-4">Try changing your filters or searching for another brand.</p>
              </div>
            )}

            {/* Regional Support info */}
            <div className="mt-20 reveal">
              <div className="max-w-3xl mx-auto p-8 bg-blue-900 rounded-[2.5rem] text-white flex flex-col sm:flex-row items-center gap-8 shadow-2xl">
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">
                   <i className="fa-solid fa-truck-fast"></i>
                </div>
                <div className="text-center sm:text-left flex-1">
                   <h4 className="text-lg font-black uppercase tracking-tighter mb-1">Local Pickup & Delivery</h4>
                   <p className="text-blue-100 text-sm font-medium opacity-80">We fulfill orders across Ranchi, Lohardaga, and Gumla with direct verification available at our hubs.</p>
                </div>
                <a 
                  href={`https://wa.me/918340483779?text=${supportMessage}`} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="whitespace-nowrap bg-white text-blue-900 px-8 py-4 rounded-2xl font-black uppercase text-xs hover:bg-blue-50 transition-colors shadow-lg cursor-pointer"
                >
                   Contact Support
                </a>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Marketplace;
