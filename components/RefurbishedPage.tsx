import React, { useState } from 'react';
import { StockItem, RentalItem } from '../types.ts';

interface RefurbishedPageProps {
  stockItems: StockItem[];
  rentalItems: RentalItem[];
  onPlaceOrder: (order: any) => void;
}

export default function RefurbishedPage({ stockItems, rentalItems, onPlaceOrder }: RefurbishedPageProps) {
  const [activeTab, setActiveTab] = useState<'buy' | 'rent'>('buy');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedGrade, setSelectedGrade] = useState<string>('All');
  const [checkoutItem, setCheckoutItem] = useState<{ type: 'buy' | 'rent'; item: any } | null>(null);
  
  // Checkout Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [step, setStep] = useState<'details' | 'otp' | 'success'>('details');

  const categories = ['All', 'Laptops & PCs', 'Home Appliances', 'Printers & Office'];

  const filteredStock = stockItems.filter(item => {
    if (item.visibility === 'Hide') return false;
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesGrade = selectedGrade === 'All' || item.grade === selectedGrade;
    return matchesCat && matchesGrade;
  });

  const filteredRental = rentalItems.filter(item => {
    return selectedCategory === 'All' || item.category === selectedCategory || (selectedCategory === 'Home Appliances' && ['Kitchen', 'Cooling', 'Laundry', 'Health'].includes(item.category));
  });

  const handleStartCheckout = (type: 'buy' | 'rent', item: any) => {
    setCheckoutItem({ type, item });
    setStep('details');
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !address) {
      alert('Please fill all details.');
      return;
    }
    if (phone.length !== 10 || !/^[6-9]/.test(phone)) {
      alert('Please enter a valid 10-digit phone number.');
      return;
    }
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode !== '1234' && otpCode.length > 0) {
      // Simulate verification code
    }
    
    // Save order in local state
    const orderData = {
      id: 'ORD' + Date.now(),
      type: checkoutItem?.type,
      productId: checkoutItem?.item.id,
      productName: checkoutItem?.type === 'buy' ? checkoutItem?.item.modelName : checkoutItem?.item.name,
      price: checkoutItem?.type === 'buy' ? checkoutItem?.item.price : checkoutItem?.item.monthlyRent,
      customerName: name,
      customerPhone: '+91' + phone,
      address,
      status: 'Pending',
      createdAt: new Date().toLocaleDateString('en-IN')
    };

    onPlaceOrder(orderData);
    setStep('success');

    // Auto-redirect to WhatsApp just like the booking page
    const waMessage = `Hi Cyclarix Ranchi! I have just placed an order on the Store.\n\n📝 Order ID: ${orderData.id}\n👤 Name: ${orderData.customerName}\n📞 Phone: ${orderData.customerPhone}\n🛍️ Type: ${orderData.type === 'buy' ? 'Purchase' : 'Rental'}\n🛠️ Item: ${orderData.productName}\n📍 Address: ${orderData.address}\n💰 Price: ₹${orderData.price}\n\nPlease confirm my delivery!\n\n🔗 Order Link: https://www.cyclarix.in/?tech_id=${orderData.id}`;
    const waLink = `https://wa.me/918340483779?text=${encodeURIComponent(waMessage)}`;
    
    setTimeout(() => {
      window.open(waLink, '_blank');
    }, 1500);
    
    setTimeout(() => {
      setCheckoutItem(null);
      setName('');
      setPhone('');
      setAddress('');
      setOtpCode('');
      setStep('details');
    }, 4000);
  };

  return (
    <div className="min-h-screen pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Marketplace Banner */}
        <div className="bg-white rounded-[2.5rem] p-8 md:p-12 border border-slate-100 shadow-xl mb-12 flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-50 rounded-full blur-3xl -z-10"></div>
          <div className="max-w-xl">
            <span className="inline-block px-4 py-1.5 bg-blue-50 text-blue-900 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4 border border-blue-100">
              Cyclarix Store
            </span>
            <h1 className="text-3xl md:text-5xl font-black text-slate-900 uppercase tracking-tighter mb-4">
              Certified Refurbished <br/><span className="text-blue-900">Electronics in Ranchi</span>
            </h1>
            <p className="text-slate-500 font-medium text-sm leading-relaxed mb-6">
              Buy quality-tested refurbished laptops, appliances, and electronics with warranty in Ranchi.
            </p>
            <div className="bg-blue-50/50 p-4 border border-blue-100 rounded-2xl mb-4">
              <h2 className="text-blue-900 font-black text-xs uppercase mb-1">Why Buy Certified Refurbished Electronics?</h2>
              <p className="text-slate-600 text-xs font-semibold leading-relaxed">
                Save up to 60% compared to new appliances without compromising on performance. Our verified technicians test each unit thoroughly before offering it to customers in Ranchi. Ideal for startups, students, and smart homes.
              </p>
            </div>
          </div>
          
          {/* Premium Quality badge summary */}
          <div className="relative group max-w-xs cursor-default">
            {/* Animated glowing border/background effect */}
            <div className="absolute -inset-0.5 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-[2rem] blur opacity-25 group-hover:opacity-75 transition duration-500"></div>
            
            <div className="relative bg-slate-900 p-7 rounded-[2rem] text-white border border-slate-800 shadow-2xl overflow-hidden">
              {/* Inner ambient glow */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl"></div>
              
              <div className="flex items-center gap-4 mb-5 relative z-10">
                <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-slate-900 flex items-center justify-center text-xl shadow-lg shadow-emerald-500/30 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                  <i className="fa-solid fa-certificate"></i>
                </span>
                <h4 className="text-[13px] font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 leading-tight">Cyclarix<br/>Certified</h4>
              </div>
              
              <ul className="text-xs text-slate-300 font-semibold space-y-3.5 relative z-10">
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <i className="fa-solid fa-check text-[9px] text-emerald-400"></i>
                  </span> 
                  40-Point mechanical testing
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <i className="fa-solid fa-check text-[9px] text-emerald-400"></i>
                  </span> 
                  Deep sanitization & overhaul
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <i className="fa-solid fa-check text-[9px] text-emerald-400"></i>
                  </span> 
                  6 to 12 Month repair warranty
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Tab Controls & Filter Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
          
          {/* Buy vs Rent Tab */}
          <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex shrink-0">
            <button 
              onClick={() => { setActiveTab('buy'); setSelectedCategory('All'); }}
              className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === 'buy' ? 'bg-blue-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <i className="fa-solid fa-cart-shopping mr-2"></i> Buy Appliances
            </button>
            <button 
              onClick={() => { setActiveTab('rent'); setSelectedCategory('All'); }}
              className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === 'rent' ? 'bg-blue-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <i className="fa-solid fa-hand-holding-dollar mr-2"></i> Rent Appliances
            </button>
          </div>

          {/* Filtering selectors */}
          <div className="flex flex-wrap gap-3 items-center w-full md:w-auto">
            <select 
              value={selectedCategory} 
              onChange={e => setSelectedCategory(e.target.value)}
              className="flex-1 md:flex-none px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none cursor-pointer"
            >
              {categories.map(c => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
            </select>

            {activeTab === 'buy' && (
              <select 
                value={selectedGrade} 
                onChange={e => setSelectedGrade(e.target.value)}
                className="flex-1 md:flex-none px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none cursor-pointer"
              >
                <option value="All">All Cosmetic Grades</option>
                <option value="A">Grade A (Like New)</option>
                <option value="B">Grade B (Light scuffs)</option>
                <option value="C">Grade C (Budget Special)</option>
              </select>
            )}
          </div>
        </div>

        {/* Grading Quick Info Section */}
        {activeTab === 'buy' && (
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white p-6 rounded-3xl border border-emerald-100 shadow-sm">
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[8px] font-black uppercase tracking-widest rounded">Grade A</span>
              <h4 className="font-bold text-slate-900 text-sm mt-2 mb-1">Super Premium (Like New)</h4>
              <p className="text-xs text-slate-500 font-semibold leading-relaxed">Virtually flawless housing, zero deep scratches, original corporate batteries or refurbished screens, 6-Month Cyclarix warranty.</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-amber-100 shadow-sm">
              <span className="px-2 py-0.5 bg-amber-50 text-amber-600 text-[8px] font-black uppercase tracking-widest rounded">Grade B</span>
              <h4 className="font-bold text-slate-900 text-sm mt-2 mb-1">Value-grade (Light Wear)</h4>
              <p className="text-xs text-slate-500 font-semibold leading-relaxed">Minor hairline scratches or cosmetic case scuffs. 100% functional inside. Our highest-selling category, offering the best cost-to-performance ratio.</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[8px] font-black uppercase tracking-widest rounded">Grade C</span>
              <h4 className="font-bold text-slate-900 text-sm mt-2 mb-1">Economy-grade (Deals)</h4>
              <p className="text-xs text-slate-500 font-semibold leading-relaxed">Moderate scratches, color fading, or dented outer shell. Perfect for student rentals, construction cabins, or back-offices. Fully verified functionality.</p>
            </div>
          </div>
        )}

        {/* Dynamic Display Grid */}
        {activeTab === 'buy' ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredStock.map(item => {
              const isOutOfStock = item.quantity <= 0;
              return (
                <div key={item.id} className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full hover:border-blue-900 hover:shadow-xl transition-all duration-300 group">
                  <div className="aspect-square relative overflow-hidden bg-slate-50 border-b border-slate-100">
                    <img src={item.image} alt={item.modelName} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute top-4 right-4 flex gap-1">
                      <span className={`px-2 py-1 rounded text-[8px] font-black uppercase tracking-widest shadow-md ${
                        item.grade === 'A' ? 'bg-emerald-500 text-white' : item.grade === 'B' ? 'bg-amber-500 text-white' : 'bg-slate-600 text-white'
                      }`}>
                        Grade {item.grade}
                      </span>
                    </div>
                    {isOutOfStock && (
                      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
                        <span className="px-4 py-2 bg-red-600 text-white font-black text-[10px] tracking-widest rounded-lg">SOLD OUT</span>
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-black text-blue-900 uppercase tracking-widest">{item.brand}</span>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tight">{item.category}</span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 h-12 mb-4">Refurbished {item.modelName} in Ranchi</h3>
                    
                    <div className="flex flex-wrap gap-1 mb-6">
                      {item.specs.slice(0, 3).map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-slate-100 text-[8px] font-black text-slate-500 rounded uppercase tracking-tighter">{s}</span>
                      ))}
                    </div>

                    <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-[8px] text-slate-400 font-black uppercase mb-0.5">Direct Price</p>
                        <p className="text-xl font-black text-slate-900">₹{item.price.toLocaleString()}</p>
                      </div>
                      <button 
                        onClick={() => handleStartCheckout('buy', item)}
                        disabled={isOutOfStock}
                        className={`px-4 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all cursor-pointer ${
                          isOutOfStock 
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200' 
                            : 'bg-blue-900 text-white hover:bg-blue-800 shadow-lg'
                        }`}
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredRental.map(item => (
              <div key={item.id} className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full hover:border-emerald-600 hover:shadow-xl transition-all duration-300 group">
                <div className="aspect-square relative overflow-hidden bg-slate-50 border-b border-slate-100">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute top-4 right-4">
                    <span className="px-2 py-1 rounded bg-blue-900 text-white text-[8px] font-black uppercase tracking-widest shadow-md">
                      RENTAL
                    </span>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{item.category}</span>
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tight">Period: {item.minPeriod}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-2 h-12 mb-4">{item.name}</h3>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 grid grid-cols-2 gap-4 text-center mb-6">
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Refundable Deposit</p>
                      <p className="text-sm font-black text-slate-700">₹{item.deposit.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Min Period</p>
                      <p className="text-sm font-black text-slate-700">{item.minPeriod}</p>
                    </div>
                  </div>

                  <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[8px] text-slate-400 font-black uppercase mb-0.5">Monthly Rent</p>
                      <p className="text-xl font-black text-emerald-600">₹{item.monthlyRent}/mo</p>
                    </div>
                    <button 
                      onClick={() => handleStartCheckout('rent', item)}
                      className="px-4 py-3 bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all shadow-lg cursor-pointer"
                    >
                      Rent Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty States */}
        {((activeTab === 'buy' && filteredStock.length === 0) || (activeTab === 'rent' && filteredRental.length === 0)) && (
          <div className="text-center py-24 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300 text-2xl">
              <i className="fa-solid fa-hourglass-empty"></i>
            </div>
            <h4 className="font-bold text-slate-700 text-sm mb-1 uppercase tracking-tight">No Items Match Filters</h4>
            <p className="text-slate-400 text-xs">Try selecting a different category or grading filter from the menu above.</p>
          </div>
        )}

        {/* Checkout Modal */}
        {checkoutItem && (
          <div className="fixed inset-0 z-[2100] bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md p-8 rounded-[2.5rem] shadow-2xl relative">
              <button 
                onClick={() => setCheckoutItem(null)}
                className="absolute top-6 right-6 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>

              {step === 'details' && (
                <div>
                  <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1 block">Doorstep Checkout</span>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-6">
                    {checkoutItem.type === 'buy' ? 'Purchase Appliance' : 'Rent Appliance'}
                  </h3>
                  
                  <div className="flex gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-6 items-center">
                    <img 
                      src={checkoutItem.item.image} 
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200" 
                      alt="" 
                    />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm leading-snug">
                        {checkoutItem.type === 'buy' ? checkoutItem.item.modelName : checkoutItem.item.name}
                      </h4>
                      <p className="text-xs font-black text-emerald-600 mt-1">
                        {checkoutItem.type === 'buy' ? `Price: ₹${checkoutItem.item.price.toLocaleString()}` : `Rent: ₹${checkoutItem.item.monthlyRent}/mo`}
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Your Full Name</label>
                      <input 
                        required 
                        type="text" 
                        value={name} 
                        onChange={e => setName(e.target.value)} 
                        placeholder="e.g. Bir Oraon" 
                        className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none transition-all font-bold text-xs" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Phone Number</label>
                      <div className={`flex items-center bg-slate-50 border-2 rounded-xl transition-all overflow-hidden ${
                        phone && (phone.length !== 10 || !/^[6-9]/.test(phone)) 
                          ? 'border-red-400' 
                          : phone.length === 10 
                            ? 'border-blue-900' 
                            : 'border-slate-100 focus-within:border-blue-900'
                      }`}>
                        <span className="px-3 py-3 text-xs font-black text-slate-500 border-r border-slate-200 bg-slate-100 shrink-0 select-none">+91</span>
                        <input 
                          required 
                          type="tel"
                          inputMode="numeric"
                          value={phone} 
                          onChange={e => {
                            const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                            setPhone(val);
                          }}
                          placeholder="Phone Number (10 digits)"
                          className="flex-1 px-4 py-3 bg-transparent outline-none font-bold text-xs text-slate-800"
                        />
                        {phone.length === 10 && /^[6-9]/.test(phone) && (
                          <i className="fa-solid fa-circle-check text-blue-900 text-sm px-3"></i>
                        )}
                      </div>
                      {phone && phone.length > 0 && (phone.length !== 10 || !/^[6-9]/.test(phone)) && (
                        <p className="text-[10px] font-bold text-red-500 mt-1.5 flex items-center gap-1">
                          <i className="fa-solid fa-triangle-exclamation"></i>
                          {!/^[6-9]/.test(phone) ? 'Must start with 6, 7, 8 or 9' : `${10 - phone.length} more digit${10 - phone.length !== 1 ? 's' : ''} needed`}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Ranchi Address</label>
                      <textarea 
                        required 
                        value={address} 
                        onChange={e => setAddress(e.target.value)} 
                        placeholder="Enter full Ranchi delivery address" 
                        className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none transition-all font-bold text-xs" 
                        rows={2}
                      ></textarea>
                    </div>

                    <button 
                      type="submit" 
                      className="w-full bg-blue-900 text-white py-4 rounded-2xl font-black uppercase text-xs hover:bg-blue-800 transition-all shadow-xl shadow-blue-900/10 active:scale-95 cursor-pointer mt-4"
                    >
                      Proceed to Verification
                    </button>
                  </form>
                </div>
              )}

              {step === 'otp' && (
                <div className="text-center py-6">
                  <div className="w-12 h-12 bg-blue-50 text-blue-900 rounded-2xl flex items-center justify-center text-xl mx-auto mb-4 border border-blue-100 animate-bounce">
                    <i className="fa-solid fa-shield-halved"></i>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-2">Verification Code</h3>
                  <p className="text-xs font-medium text-slate-500 mb-6 leading-relaxed">
                    We sent a simulated 4-digit code to <strong className="text-slate-800">{phone}</strong>. Please enter the default code <strong className="text-blue-900">1234</strong> to confirm.
                  </p>

                  <form onSubmit={handleVerifyOtp} className="space-y-6">
                    <input 
                      required 
                      type="text" 
                      maxLength={4}
                      value={otpCode} 
                      onChange={e => setOtpCode(e.target.value)} 
                      placeholder="• • • •" 
                      className="w-32 px-4 py-4 text-center tracking-[1em] text-xl bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-blue-900 outline-none font-black block mx-auto text-slate-800" 
                    />

                    <button 
                      type="submit" 
                      className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase text-xs hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/10 active:scale-95 cursor-pointer"
                    >
                      Confirm Booking
                    </button>
                  </form>
                </div>
              )}

              {step === 'success' && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-emerald-600 text-white rounded-full flex items-center justify-center text-3xl mx-auto mb-6 shadow-xl shadow-emerald-600/20">
                    <i className="fa-solid fa-circle-check"></i>
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-2">Order Confirmed!</h3>
                  <p className="text-xs font-semibold text-slate-500 leading-relaxed mb-6">
                    Your request for the <strong className="text-slate-800">{checkoutItem.type === 'buy' ? checkoutItem.item.modelName : checkoutItem.item.name}</strong> has been successfully placed.
                  </p>
                  
                  <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-emerald-800 text-xs font-bold">
                    Delivery scheduled within 24 Hours in Ranchi.
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
