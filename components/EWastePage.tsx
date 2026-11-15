import React, { useState } from 'react';
import { EWastePickup } from '../types.ts';

interface EWastePageProps {
  onAddPickup: (pickup: EWastePickup) => void;
  pickups: EWastePickup[];
}

const ITEMS_PRICING = [
  { category: 'Laptops & PCs', reward: 800, icon: 'fa-laptop' },
  { category: 'Air Conditioners', reward: 4000, icon: 'fa-wind' },
  { category: 'Smart Televisions', reward: 250, icon: 'fa-tv' },
  { category: 'Refrigerators', reward: 500, icon: 'fa-snowflake' },
  { category: 'Printers & Fax Machines', reward: 400, icon: 'fa-print' },
  { category: 'Washing Machines', reward: 500, icon: 'fa-soap' },
  { category: 'Old Mobiles & Tablets', reward: 300, icon: 'fa-mobile-screen-button' },
  { category: 'Miscellaneous Cables & Chargers', reward: 100, icon: 'fa-plug' }
];

export default function EWastePage({ onAddPickup, pickups }: EWastePageProps) {
  const [selectedItems, setSelectedItems] = useState<{ [key: string]: number }>({});
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00 AM - 12:00 PM');
  const [submitted, setSubmitted] = useState(false);
  
  const [searchPhone, setSearchPhone] = useState('');
  const [voucherBalance, setVoucherBalance] = useState<number | null>(null);

  const [myEWasteIds, setMyEWasteIds] = useState<string[]>(() => {
    const saved = sessionStorage.getItem('cyclarix_my_ewaste_ids');
    return saved ? JSON.parse(saved) : [];
  });

  const handleQtyChange = (category: string, amount: number) => {
    setSelectedItems(prev => {
      const current = prev[category] || 0;
      const next = Math.max(0, current + amount);
      return { ...prev, [category]: next };
    });
  };

  const calculateTotalReward = () => {
    return Object.entries(selectedItems).reduce((acc, [cat, qty]) => {
      const item = ITEMS_PRICING.find(i => i.category === cat);
      return acc + (item ? item.reward * (qty as number) : 0);
    }, 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const itemsList = Object.entries(selectedItems)
      .filter(([_, qty]) => (qty as number) > 0)
      .map(([category, quantity]) => ({ category, quantity: quantity as number }));

    if (itemsList.length === 0) {
      alert('Please add at least one e-waste item for collection.');
      return;
    }

    if (phone.length !== 10 || !/^[6-9]/.test(phone)) {
      alert('Please enter a valid 10-digit WhatsApp number.');
      return;
    }

    const newPickup: EWastePickup = {
      id: 'EW' + Date.now(),
      customerName: name,
      customerPhone: '+91' + phone,
      address,
      items: itemsList,
      date,
      timeSlot,
      estimatedCashback: calculateTotalReward(),
      status: 'Scheduled',
      createdAt: new Date().toLocaleDateString('en-IN')
    };

    onAddPickup(newPickup);
    const updatedIds = [...myEWasteIds, newPickup.id];
    setMyEWasteIds(updatedIds);
    sessionStorage.setItem('cyclarix_my_ewaste_ids', JSON.stringify(updatedIds));

    const itemsSummary = itemsList.map(i => `${i.category} (x${i.quantity})`).join(', ');
    const waMessage = `Hi Cyclarix Ranchi! I have just scheduled an E-Waste Pickup on your website.\n\n📝 Pickup ID: ${newPickup.id}\n👤 Name: ${newPickup.customerName}\n📞 Phone: ${newPickup.customerPhone}\n📍 Address: ${newPickup.address}\n📅 Slot: ${newPickup.date} • ${newPickup.timeSlot}\n🛠️ Items: ${itemsSummary}\n💰 Est. Cashback: ₹${newPickup.estimatedCashback}\n\nPlease confirm my pickup slot!\n\n🔗 Tech Dispatch Link: https://www.cyclarix.in/?tech_id=${newPickup.id}`;
    const waLink = `https://wa.me/918340483779?text=${encodeURIComponent(waMessage)}`;
    window.open(waLink, '_blank');

    setSubmitted(true);
    setTimeout(() => {
      setSelectedItems({});
      setName('');
      setPhone('');
      setAddress('');
      setDate('');
      setSubmitted(false);
    }, 5000);
  };

  const handleCheckBalance = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchPhone.length !== 10) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }
    
    const completedPickups = pickups.filter(p => 
      p.status === 'Completed' && 
      p.customerPhone.includes(searchPhone)
    );

    const totalCashback = completedPickups.reduce((acc, curr) => acc + curr.estimatedCashback, 0);
    setVoucherBalance(totalCashback);
  };

  return (
    <div className="min-h-screen pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner Section */}
        <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-16 text-white mb-12 relative overflow-hidden shadow-xl border border-slate-800">
          <div className="absolute -right-32 -bottom-32 w-96 h-96 bg-emerald-500/20 rounded-full blur-[120px] -z-0"></div>
          <div className="relative z-10 max-w-3xl">
            <span className="inline-block px-4 py-1.5 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-6 border border-emerald-500/20">
              Clean India • Circular Tech
            </span>
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter leading-tight mb-6">
              E-Waste Pickup & <span className="text-emerald-500">Electronics Recycling in Ranchi</span>
            </h1>
            <p className="text-slate-400 text-lg md:text-xl font-medium leading-relaxed mb-8">
              Schedule free doorstep pickup for old electronics, appliances, laptops, and e-waste in Ranchi.
            </p>
            <div className="flex flex-wrap gap-4 text-xs font-bold mb-8">
              <span className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl"><i className="fa-solid fa-leaf text-emerald-400"></i> sustainable recycling</span>
              <span className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl"><i className="fa-solid fa-truck-ramp-box text-blue-400"></i> old electronics pickup</span>
              <span className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl"><i className="fa-solid fa-indian-rupee-sign text-purple-400"></i> Instant Reward points</span>
            </div>
            
            <div className="pt-8 border-t border-slate-800">
              <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-2">Corporate E-Waste Disposal Services in Ranchi</h2>
              <p className="text-slate-400 font-medium text-sm">Bulk e-waste collection solutions for offices, schools, startups, and institutions.</p>
            </div>
          </div>
        </div>

        {submitted ? (
          <div className="bg-white rounded-[2.5rem] shadow-xl p-12 text-center max-w-2xl mx-auto border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="w-20 h-20 bg-emerald-600 text-white rounded-full flex items-center justify-center text-4xl mx-auto mb-6 shadow-xl shadow-emerald-950/20">
              <i className="fa-solid fa-recycle animate-spin [animation-duration:10s]"></i>
            </div>
            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter mb-4">Pickup Scheduled!</h2>
            <p className="text-slate-600 font-bold text-sm mb-6 leading-relaxed">
              Your free doorstep e-waste collection has been successfully logged. Our recycling representative will contact you to verify details and arrive on the scheduled day.
            </p>
            <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl text-left mb-6">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Estimated Cashback Credit</p>
              <h3 className="text-3xl font-black text-emerald-600">₹{calculateTotalReward()}</h3>
              <p className="text-slate-500 font-semibold text-xs mt-1">Paid in cash or as Cyclarix Store Credit upon pickup validation.</p>
            </div>
            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-wider">Returning to form in a few seconds...</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Items Grid Selector */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-md border border-slate-150">
                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-1">1. Select Discarded Items</h3>
                <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest mb-8">Add quantities to calculate your reward incentive</p>
                
                <div className="grid md:grid-cols-2 gap-4">
                  {ITEMS_PRICING.map(item => {
                    const currentQty = selectedItems[item.category] || 0;
                    return (
                      <div key={item.category} className={`p-5 rounded-2xl border transition-all duration-300 flex items-center justify-between gap-4 ${
                        currentQty > 0 ? 'border-emerald-600 bg-emerald-50/20' : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}>
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                            currentQty > 0 ? 'bg-emerald-600 text-white shadow-lg' : 'bg-slate-100 text-slate-500'
                          }`}>
                            <i className={`fa-solid ${item.icon}`}></i>
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 text-sm leading-tight">{item.category}</h4>
                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-1">Est: +₹{item.reward} / unit</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3 shrink-0">
                          <button 
                            type="button"
                            onClick={() => handleQtyChange(item.category, -1)}
                            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 flex items-center justify-center transition-all cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-6 text-center font-black text-sm text-slate-900">{currentQty}</span>
                          <button 
                            type="button"
                            onClick={() => handleQtyChange(item.category, 1)}
                            className="w-8 h-8 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-bold flex items-center justify-center transition-all cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Schedule Form */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-lg border border-slate-100 relative">
                
                {/* Dynamic Reward Banner */}
                <div className="p-6 bg-slate-900 text-white rounded-3xl mb-8 text-center border border-white/5 relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-20 h-20 bg-emerald-500/10 rounded-full blur-xl"></div>
                  <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest mb-1">Dynamic Cashback Estimate</p>
                  <h4 className="text-4xl font-black text-emerald-500">₹{calculateTotalReward()}</h4>
                  <p className="text-slate-400 font-semibold text-[10px] mt-2">Subject to physical verification of units</p>
                </div>

                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-6">2. Pickup Details</h3>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Your Full Name</label>
                    <input 
                      required 
                      type="text" 
                      value={name} 
                      onChange={e => setName(e.target.value)} 
                      placeholder="e.g. Sandeep Bhagat" 
                      className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-emerald-600 outline-none transition-all font-bold text-slate-800 text-xs" 
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Phone Number</label>
                    <div className={`flex items-center bg-slate-50 border-2 rounded-xl transition-all overflow-hidden ${
                      phone && (phone.length !== 10 || !/^[6-9]/.test(phone)) 
                        ? 'border-red-400' 
                        : phone.length === 10 
                          ? 'border-emerald-500' 
                          : 'border-slate-100 focus-within:border-emerald-600'
                    }`}>
                      <span className="px-3 py-3.5 text-xs font-black text-slate-500 border-r border-slate-200 bg-slate-100 shrink-0 select-none">+91</span>
                      <input 
                        required 
                        type="tel"
                        inputMode="numeric"
                        value={phone} 
                        onChange={e => {
                          const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                          setPhone(val);
                        }}
                        placeholder="WhatsApp Number (10 digits)"
                        className="flex-1 px-4 py-3.5 bg-transparent outline-none font-bold text-xs text-slate-800"
                      />
                      {phone.length === 10 && /^[6-9]/.test(phone) && (
                        <i className="fa-solid fa-circle-check text-emerald-500 text-sm px-3"></i>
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
                      placeholder="Street, Locality (e.g. Lalpur Chowk)" 
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-emerald-600 outline-none transition-all font-bold text-slate-800 text-xs" 
                      rows={2}
                    ></textarea>
                  </div>

                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Collection Date</label>
                    <input 
                      required 
                      type="date" 
                      value={date} 
                      onChange={e => setDate(e.target.value)} 
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-emerald-600 outline-none transition-all font-bold text-slate-800 text-xs cursor-pointer" 
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Preferred Slot</label>
                    <select 
                      value={timeSlot} 
                      onChange={e => setTimeSlot(e.target.value)} 
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-emerald-600 outline-none transition-all font-bold text-slate-800 text-xs cursor-pointer"
                    >
                      <option value="09:00 AM - 12:00 PM">Morning (09 AM - 12 PM)</option>
                      <option value="12:00 PM - 03:00 PM">Afternoon (12 PM - 03 PM)</option>
                      <option value="03:00 PM - 06:00 PM">Evening (03 PM - 06 PM)</option>
                    </select>
                  </div>

                  <button 
                    type="submit" 
                    className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase text-xs hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/10 active:scale-95 cursor-pointer mt-4"
                  >
                    Schedule Pickup
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Existing Pickups Log */}
        {(() => {
          const myPickups = pickups.filter(p => myEWasteIds.includes(p.id));
          return myPickups.length > 0 ? (
            <div className="mt-16 bg-white p-8 md:p-12 rounded-[2.5rem] border border-slate-150 shadow-sm">
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-8">Active Doorstep Pickups ({myPickups.length})</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {myPickups.map(p => (
                  <div key={p.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[8px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded uppercase tracking-wider">{p.status}</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">ID: {p.id}</span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm">{p.customerName}</h4>
                      <p className="text-xs text-slate-500 font-semibold mt-1">Scheduled for: {p.date} • {p.timeSlot}</p>
                      <p className="text-xs text-slate-400 font-bold mt-0.5 leading-snug">Address: {p.address}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {p.items.map((i, idx) => (
                          <span key={idx} className="text-[9px] font-black bg-white border border-slate-200 px-2 py-1 rounded text-slate-600">{i.category} x {i.quantity}</span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {p.status === 'Completed' ? (
                        <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest flex items-center justify-end gap-1 mb-0.5">
                          <i className="fa-solid fa-check-circle"></i> Cashback Paid
                        </p>
                      ) : (
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Est. Cashback</p>
                      )}
                      <p className="text-xl font-black text-emerald-600">₹{p.estimatedCashback}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-16 bg-white p-8 md:p-12 rounded-[2.5rem] border border-slate-150 shadow-sm max-w-md mx-auto text-center">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Track Existing E-Waste Pickup</h4>
              <form onSubmit={(e) => {
                e.preventDefault();
                const searchId = (e.currentTarget.elements.namedItem('searchEWasteId') as HTMLInputElement).value.trim();
                if (searchId) {
                  const found = pickups.find(p => p.id.toLowerCase() === searchId.toLowerCase());
                  if (found) {
                    const updatedIds = [...myEWasteIds, found.id];
                    setMyEWasteIds(updatedIds);
                    sessionStorage.setItem('cyclarix_my_ewaste_ids', JSON.stringify(updatedIds));
                  } else {
                    alert('E-Waste Pickup ID not found. Please check and try again.');
                  }
                }
              }} className="flex gap-2">
                <input 
                  name="searchEWasteId" 
                  type="text" 
                  placeholder="Enter Pickup ID (e.g. EW001)" 
                  className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:border-emerald-600 outline-none"
                />
                <button 
                  type="submit" 
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                >
                  Track
                </button>
              </form>
            </div>
          );
        })()}

        {/* Store Credit Balance Checker */}
        <div className="mt-12 bg-white p-8 md:p-12 rounded-[2.5rem] border border-emerald-100 shadow-xl max-w-2xl mx-auto relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-[80px] -z-0"></div>
          
          <div className="relative z-10 text-center mb-8">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">
              <i className="fa-solid fa-wallet"></i>
            </div>
            <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Cyclarix Store Credit</h3>
            <p className="text-sm font-semibold text-slate-500 mt-2">Check your accumulated E-Waste recycling rewards</p>
          </div>

          <form onSubmit={handleCheckBalance} className="relative z-10 max-w-sm mx-auto space-y-4">
            <div className={`flex items-center bg-slate-50 border-2 rounded-xl transition-all overflow-hidden ${
              searchPhone && searchPhone.length !== 10 
                ? 'border-red-400' 
                : searchPhone.length === 10 
                  ? 'border-emerald-500' 
                  : 'border-slate-100 focus-within:border-emerald-600'
            }`}>
              <span className="px-4 py-3.5 text-xs font-black text-slate-500 border-r border-slate-200 bg-slate-100 shrink-0 select-none">+91</span>
              <input 
                required 
                type="tel"
                inputMode="numeric"
                value={searchPhone} 
                onChange={e => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                  setSearchPhone(val);
                  setVoucherBalance(null);
                }}
                placeholder="WhatsApp Number"
                className="flex-1 px-4 py-3.5 bg-transparent outline-none font-bold text-xs text-slate-800"
              />
            </div>
            <button 
              type="submit" 
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-4 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
            >
              Check Balance
            </button>
          </form>

          {voucherBalance !== null && (
            <div className="relative z-10 mt-8 p-8 bg-slate-900 rounded-3xl text-center border border-slate-800 shadow-2xl animate-in fade-in slide-in-from-bottom-4">
              <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2">Available Balance</p>
              <h4 className="text-5xl font-black text-white mb-2">₹{voucherBalance}</h4>
              {voucherBalance > 0 ? (
                <p className="text-xs font-medium text-slate-400 leading-relaxed max-w-sm mx-auto">
                  You can use this store credit during checkout for any certified refurbished purchase by verifying your phone number.
                </p>
              ) : (
                <p className="text-xs font-medium text-slate-400 leading-relaxed max-w-sm mx-auto">
                  No completed E-Waste pickups found for this number yet. Schedule a pickup to earn rewards!
                </p>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
