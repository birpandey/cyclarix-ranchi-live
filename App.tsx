import React, { useState, useEffect } from 'react';
import Header from './components/Header.tsx';
import Footer from './components/Footer.tsx';
import Assistant from './components/Assistant.tsx';
import BookingPage from './components/BookingPage.tsx';
import RefurbishedPage from './components/RefurbishedPage.tsx';
import EWastePage from './components/EWastePage.tsx';
import ContactAbout from './components/ContactAbout.tsx';
import TechUpdatePage from './components/TechUpdatePage.tsx';
import { Booking, EWastePickup, StockItem, RentalItem } from './types.ts';
import { 
  subscribeToBookings, 
  subscribeToEWaste, 
  addBooking, 
  updateBooking, 
  addEWastePickup, 
  getStockItems, 
  getRentalItems 
} from './services/firebase.ts';

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [ewastePickups, setEwastePickups] = useState<EWastePickup[]>([]);
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [rentalItems, setRentalItems] = useState<RentalItem[]>([]);

  // Check for Technician Magic Link
  const techBookingId = new URLSearchParams(window.location.search).get('tech_id');

  // Initialize real-time data sync from Firebase Firestore on mount
  useEffect(() => {
    // 1. Subscribe to Bookings collection
    const unsubscribeBookings = subscribeToBookings((data) => {
      setBookings(data);
    });

    // 2. Subscribe to E-Waste collection
    const unsubscribeEWaste = subscribeToEWaste((data) => {
      setEwastePickups(data);
    });

    // 3. Fetch certified Refurbished & Rental stock
    getStockItems().then((items) => setStockItems(items));
    getRentalItems().then((items) => setRentalItems(items));

    return () => {
      unsubscribeBookings();
      unsubscribeEWaste();
    };
  }, []);

  // Shared Synchronized Actions
  const handleAddBooking = async (newBooking: Booking) => {
    try {
      await addBooking(newBooking);
    } catch (e) {
      console.error("Failed to add booking:", e);
    }
  };

  const handleAddPickup = async (newPickup: EWastePickup) => {
    try {
      await addEWastePickup(newPickup);
    } catch (e) {
      console.error("Failed to add pickup:", e);
    }
  };

  const handleCompletePayment = async (bookingId: string) => {
    try {
      await updateBooking(bookingId, { paymentStatus: 'Paid' });
    } catch (e) {
      console.error("Failed to update payment status:", e);
    }
  };

  const handleTokenPaymentSuccess = async (bookingId: string) => {
    try {
      await updateBooking(bookingId, { tokenPaid: true, tokenAmount: 99 });
    } catch (e) {
      console.error("Failed to update token payment status:", e);
    }
  };

  const handleSubmitReview = async (bookingId: string, rating: number, review: string) => {
    try {
      await updateBooking(bookingId, { rating, review });
      alert('Thank you! Your feedback has been submitted successfully.');
    } catch (e) {
      console.error("Failed to submit review:", e);
    }
  };

  const handlePlaceStoreOrder = async (order: any) => {
    // Treat certified e-commerce order as booking ticket under "Refurbished Store"
    const storeBooking: Booking = {
      id: order.id,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      address: order.address,
      serviceType: `Purchase: ${order.productName}`,
      timeSlot: 'Delivery: Within 24 Hours',
      status: 'Pending',
      paymentStatus: 'Pending',
      price: order.price,
      createdAt: order.createdAt
    };
    await handleAddBooking(storeBooking);
    sessionStorage.setItem('cyclarix_active_booking_id', order.id);
    setCurrentTab('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hqMessage = encodeURIComponent("Hi CYCLARIX Ranchi, I want to book a verified technician for appliance repair/service at my home.");

  if (techBookingId) {
    return <TechUpdatePage bookingId={techBookingId} bookings={bookings} ewastePickups={ewastePickups} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-blue-50/80 to-emerald-100/80 bg-fixed">
      
      <Header currentTab={currentTab} onTabChange={setCurrentTab} />
      
      <main>
        {/* VIEW: Homepage */}
        {currentTab === 'home' && (
          <div>
            {/* HERO SECTION */}
            <section className="pt-32 pb-24 border-b border-slate-100/50 overflow-hidden relative">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                  
                  {/* Hero Left Content */}
                  <div className="reveal">
                    <span className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-full mb-6">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                      <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">Ranchi Hyperlocal Service</span>
                    </span>
                    <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-6 uppercase tracking-tighter leading-[0.9]">
                      Repair • Recover • Recycle
                    </h1>
                    <p className="text-blue-900 text-xl font-black mb-4 uppercase tracking-tight">
                      Powering the Circular Economy
                    </p>
                    <p className="text-slate-600 text-lg md:text-xl font-medium mb-8 leading-relaxed">
                      Fast & reliable AC, refrigerator, washing machine, RO, microwave & electrician services in Ranchi.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row gap-4">
                      <button 
                        onClick={() => { setCurrentTab('booking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        className="bg-gradient-to-r from-blue-900 to-blue-800 text-white px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:from-blue-800 hover:to-blue-700 hover:-translate-y-0.5 transition-all duration-300 text-center cursor-pointer shadow-xl shadow-blue-900/20 active:scale-95 flex items-center justify-center gap-3"
                      >
                        <i className="fa-solid fa-bolt text-amber-400"></i>
                        Book Technician Now
                      </button>
                    </div>

                    {/* Trust Indicators */}
                    <div className="grid grid-cols-4 gap-4 mt-12 border-t border-slate-100 pt-8 text-slate-500">
                      <div>
                        <h4 className="text-slate-900 font-black text-base">60 Mins</h4>
                        <p className="text-[9px] font-bold uppercase tracking-wider mt-0.5">Average Arrival</p>
                      </div>
                      <div>
                        <h4 className="text-slate-900 font-black text-base">100%</h4>
                        <p className="text-[9px] font-bold uppercase tracking-wider mt-0.5">Verified Pros</p>
                      </div>
                      <div>
                        <h4 className="text-slate-900 font-black text-base">Pricing</h4>
                        <p className="text-[9px] font-bold uppercase tracking-wider mt-0.5">Transparent</p>
                      </div>
                      <div>
                        <h4 className="text-slate-900 font-black text-base">30 Days</h4>
                        <p className="text-[9px] font-bold uppercase tracking-wider mt-0.5">Service Warranty</p>
                      </div>
                    </div>
                  </div>

                  {/* Hero Right Image Mock */}
                  <div className="reveal relative">
                    <div className="absolute -inset-4 bg-emerald-500/5 rounded-[2.5rem] blur-xl"></div>
                    <div className="relative p-8 bg-slate-900 rounded-[2.5rem] shadow-2xl border border-white/5">
                      <div className="flex justify-between items-center mb-6">
                        <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Active Dispatch Center</span>
                        <div className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                          <span className="text-[8px] text-slate-400 font-bold uppercase">Ranchi Dispatch Active</span>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between">
                          <div>
                            <h4 className="text-white text-xs font-bold uppercase">Immediate Dispatch Flow</h4>
                            <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Confirm details and notify technician via WhatsApp</p>
                          </div>
                          <span className="text-[8px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded uppercase font-black">Fast Track</span>
                        </div>
                        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between">
                          <div>
                            <h4 className="text-white text-xs font-bold uppercase">Ranchi Doorstep Guarantee</h4>
                            <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Professional engineer at your doorstep within 60 mins</p>
                          </div>
                          <span className="text-[8px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded uppercase font-black">60 Mins</span>
                        </div>
                      </div>

                      <div className="mt-8 border-t border-white/10 pt-6 text-center">
                        <button 
                          onClick={() => { setCurrentTab('booking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                          className="w-full bg-white text-slate-950 font-black py-4 rounded-2xl text-xs uppercase tracking-widest hover:bg-emerald-500 hover:text-white transition-all cursor-pointer shadow-lg active:scale-95"
                        >
                          Book Doorstep Technician
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-50/50 rounded-full blur-[120px] -z-10"></div>
            </section>

            {/* SERVICES GRID */}
            <section className="py-24 bg-white border-b border-slate-100/50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                  <span className="inline-block px-3 py-1 bg-blue-50 text-blue-900 rounded-full text-[9px] font-black uppercase tracking-widest mb-4">
                    Expert Categories
                  </span>
                  <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Appliance Repair Services in Ranchi</h2>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mt-2">Serving homes, apartments, offices, and businesses across Ranchi and nearby areas.</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {[
                    { name: 'AC Inspection & Repair in Ranchi', icon: 'fa-snowflake', desc: 'Professional AC repair, gas filling & cooling diagnosis', color: 'text-sky-500' },
                    { name: 'Refrigerator Inspection & Repair', icon: 'fa-snowflake', desc: 'Cooling issues, gas leakage & compressor faults', color: 'text-indigo-500' },
                    { name: 'Washing Machine Inspection & Repair', icon: 'fa-soap', desc: 'Doorstep repair for semi/fully automatic machines', color: 'text-emerald-500' },
                    { name: 'RO Service & Inspection', icon: 'fa-filter', desc: 'RO installation, filter replacement & repair', color: 'text-cyan-500' },
                    { name: 'TV Inspection & Repair', icon: 'fa-tv', desc: 'LED/Smart TV screen & motherboard fix', color: 'text-blue-500' },
                    { name: 'Electrician Services', icon: 'fa-bolt', desc: 'Wiring, fan repair, switchboards & installation', color: 'text-amber-500' },
                    { name: 'Microwave Inspection & Repair', icon: 'fa-microchip', desc: 'Touch pad & magnetron overhaul', color: 'text-purple-500' },
                    { name: 'Appliance Installation', icon: 'fa-screwdriver-wrench', desc: 'Safe wall mount & plumbing alignment', color: 'text-rose-500' },
                    { name: 'Annual Maintenance (AMC)', icon: 'fa-shield-halved', desc: 'Coming Soon! Year-round protection.', color: 'text-amber-600' },
                    { name: 'E-Waste Aggregator', icon: 'fa-recycle', desc: 'Disposal & instant reward points', color: 'text-emerald-600' }
                  ].map(srv => (
                    <button
                      key={srv.name}
                      onClick={() => {
                        setCurrentTab(srv.name === 'E-Waste Aggregator' ? 'ewaste' : 'booking');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="p-6 bg-white rounded-[2rem] border border-slate-200 text-left hover:border-blue-900 hover:shadow-xl transition-all duration-300 group flex flex-col justify-between h-40 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-xl shrink-0 group-hover:bg-blue-900 group-hover:text-white transition-all shadow-inner">
                        <i className={`fa-solid ${srv.icon} ${srv.color} group-hover:text-white`}></i>
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm leading-tight group-hover:text-blue-900 transition-colors">{srv.name}</h4>
                        <p className="text-[10px] text-slate-400 font-semibold mt-1 leading-snug">{srv.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* AMC PROTECT PROGRAM */}
            <section className="py-24 border-b border-slate-100/50 relative overflow-hidden">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-4xl max-h-96 bg-amber-200/20 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-[2.5rem] p-8 md:p-16 flex flex-col lg:flex-row items-center justify-between gap-12 shadow-2xl border border-amber-500/20 relative overflow-hidden">
                  
                  {/* Background Accents */}
                  <div className="absolute -right-20 -top-20 w-80 h-80 bg-amber-500/20 rounded-full blur-3xl pointer-events-none"></div>
                  
                  <div className="max-w-2xl relative z-10 text-white">
                    <span className="inline-block px-4 py-1.5 bg-amber-500/20 text-amber-400 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 border border-amber-500/30">
                      <i className="fa-solid fa-shield-halved mr-1.5"></i> Year-Round Protection
                    </span>
                    <h3 className="text-3xl md:text-5xl font-black uppercase tracking-tighter mb-4 leading-tight">
                      Cyclarix <span className="text-amber-400">AMC Protect</span>
                    </h3>
                    <p className="text-slate-300 font-medium text-sm md:text-base leading-relaxed mb-8">
                      Stop worrying about sudden breakdowns. Subscribe to our Annual Maintenance Contracts for ACs, RO purifiers, and home appliances. Enjoy priority 60-minute dispatch, free routine servicing, and 100% parts coverage all year.
                    </p>
                    
                    <div className="flex flex-wrap gap-4 mb-8">
                      <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl">
                        <i className="fa-solid fa-check text-emerald-400 text-sm"></i>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200">Zero Visit Fees</span>
                      </div>
                      <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl">
                        <i className="fa-solid fa-check text-emerald-400 text-sm"></i>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200">Free Spare Parts</span>
                      </div>
                      <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl">
                        <i className="fa-solid fa-check text-emerald-400 text-sm"></i>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200">Priority Dispatch</span>
                      </div>
                    </div>

                    <button 
                      disabled
                      className="bg-slate-800 text-slate-400 border border-slate-700 px-8 py-4 rounded-xl font-black uppercase text-xs tracking-widest cursor-not-allowed flex items-center gap-3 opacity-80"
                    >
                      <i className="fa-solid fa-lock"></i>
                      Launching Soon
                    </button>
                  </div>
                  
                  <div className="shrink-0 relative z-10 w-full max-w-xs">
                    <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl relative">
                      <div className="absolute -top-4 -right-4 bg-gradient-to-r from-emerald-400 to-emerald-500 text-emerald-950 text-[10px] font-black uppercase px-3 py-1.5 rounded-xl shadow-lg transform rotate-3">
                        Most Popular
                      </div>
                      <div className="flex justify-between items-center mb-6">
                        <h4 className="font-black text-white text-lg">Complete Home</h4>
                        <i className="fa-solid fa-house-chimney-crack text-amber-400 text-2xl"></i>
                      </div>
                      <div className="mb-6">
                        <p className="text-3xl font-black text-white">₹3,999<span className="text-sm font-bold text-slate-400">/yr</span></p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mt-1">Covers 3 Appliances</p>
                      </div>
                      <ul className="space-y-3">
                        <li className="flex gap-2 text-xs text-slate-300 font-semibold"><i className="fa-solid fa-arrow-right text-amber-400 mt-0.5 text-[10px]"></i> Unlimited Repairs</li>
                        <li className="flex gap-2 text-xs text-slate-300 font-semibold"><i className="fa-solid fa-arrow-right text-amber-400 mt-0.5 text-[10px]"></i> 2 Free Maintenances</li>
                        <li className="flex gap-2 text-xs text-slate-300 font-semibold"><i className="fa-solid fa-arrow-right text-amber-400 mt-0.5 text-[10px]"></i> 24/7 Helpline Access</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* HOW IT WORKS */}
            <section className="py-24 border-b border-slate-100/50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                  <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-[9px] font-black uppercase tracking-widest mb-4">
                    Flow Guide
                  </span>
                  <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">How Cyclarix Operates</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                  {[
                    { step: '1', title: 'Schedule Online', desc: 'Choose AC, Fridge, RO, or Electrician. Input your Ranchi address & slot.' },
                    { step: '2', title: 'WhatsApp Dispatch', desc: 'Confirm booking receipt to immediately notify our dispatch desk.' },
                    { step: '3', title: '60-Minute Doorstep Arrival', desc: 'The verified engineer reaches your address with tools to resolve the issue.' }
                  ].map((s, idx) => (
                    <div key={idx} className="p-8 bg-slate-50 border border-slate-100 rounded-3xl relative">
                      <span className="absolute right-8 top-8 text-5xl font-black text-slate-200/50 leading-none">{s.step}</span>
                      <h4 className="font-bold text-slate-900 text-lg mb-3 mt-4">{s.title}</h4>
                      <p className="text-xs text-slate-500 font-semibold leading-relaxed">{s.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* WHY CHOOSE CYCLARIX */}
            <section className="py-24 bg-slate-900 text-white relative overflow-hidden">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                  <div>
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-4 block">Cyclarix Safety Core</span>
                    <h2 className="text-4xl font-black uppercase tracking-tighter mb-8 leading-tight">
                      Why Ranchi Trusts <br/><span className="text-emerald-400">Cyclarix Doorstep Help</span>
                    </h2>
                    
                    <div className="space-y-6">
                      <div className="flex gap-4">
                        <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-emerald-400 shrink-0"><i className="fa-solid fa-user-shield"></i></div>
                        <div>
                          <h4 className="font-bold text-sm uppercase">Background Verified Fleet</h4>
                          <p className="text-xs text-slate-400 font-semibold mt-1">Every technician goes through police checks, skill tests, and behavior validation.</p>
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-blue-400 shrink-0"><i className="fa-solid fa-indian-rupee-sign"></i></div>
                        <div>
                          <h4 className="font-bold text-sm uppercase">No Hidden charges</h4>
                          <p className="text-xs text-slate-400 font-semibold mt-1">Direct upfront pricing guide on category selection. Pay strictly for certified parts.</p>
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-purple-400 shrink-0"><i className="fa-solid fa-recycle"></i></div>
                        <div>
                          <h4 className="font-bold text-sm uppercase">Eco-Friendly Recycling</h4>
                          <p className="text-xs text-slate-400 font-semibold mt-1">Old broken parts are aggregate-routed to our partner Anjani E-Waste aggregation hub for zero-landfill recycling.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-sm">
                    <h4 className="text-white font-black uppercase text-xs tracking-widest mb-6">Verified Customer Review Metrics</h4>
                    
                    <div className="space-y-6">
                      <div>
                        <div className="flex justify-between items-center text-xs font-bold text-slate-300 mb-2">
                          <span>Technician arrival within 60 mins</span>
                          <span>94%</span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: '94%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between items-center text-xs font-bold text-slate-300 mb-2">
                          <span>First-time repair success rate</span>
                          <span>91%</span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: '91%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between items-center text-xs font-bold text-slate-300 mb-2">
                          <span>Happy customer ratings (5-Stars)</span>
                          <span>98%</span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-500 rounded-full" style={{ width: '98%' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* EXCHANGE OLD APPLIANCES */}
            <section className="py-24 bg-white border-b border-slate-100/50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-emerald-50/50 border border-emerald-100 rounded-[2.5rem] p-8 md:p-16 flex flex-col lg:flex-row items-center justify-between gap-12 relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-80 h-80 bg-emerald-200/10 rounded-full blur-3xl"></div>
                  <div className="max-w-2xl relative z-10">
                    <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[9px] font-black uppercase tracking-widest mb-4">
                      Exchange Value Program
                    </span>
                    <h3 className="text-3xl md:text-4xl font-black text-slate-900 uppercase tracking-tighter mb-4 leading-tight">
                      Discard Obsolete Tech & Exchange for <span className="text-emerald-700">Cyclarix Store Credits</span>
                    </h3>
                    <p className="text-slate-600 font-semibold text-xs md:text-sm leading-relaxed mb-6">
                      Schedule a doorstep pick up of dead or discarded electronics. Our recycling aggregators will inspect them, credit cashback points instantly, and grant special Cyclarix coupons which you can redeem while renting or buying high-grade refurbished office assets!
                    </p>
                    <button 
                      onClick={() => { setCurrentTab('ewaste'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="bg-slate-900 text-white px-8 py-4 rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-slate-800 transition-all cursor-pointer shadow-lg"
                    >
                      Book Doorstep Recycling
                    </button>
                  </div>
                  <div className="shrink-0 bg-white p-6 rounded-3xl shadow-lg border border-slate-200 text-center max-w-xs relative z-10">
                    <div className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center text-2xl mx-auto mb-4 animate-bounce">
                      <i className="fa-solid fa-recycle"></i>
                    </div>
                    <h4 className="font-black text-slate-900 text-sm mb-1 uppercase tracking-tight">Est. Credits</h4>
                    <p className="text-2xl font-black text-emerald-700">₹800 - ₹3,000</p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Granted per laptop / AC unit recycled</p>
                  </div>
                </div>
              </div>
            </section>

            {/* CUSTOMER TESTIMONIALS */}
            <section className="py-24 border-b border-slate-100/50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                  <span className="inline-block px-3 py-1 bg-blue-50 text-blue-900 rounded-full text-[9px] font-black uppercase tracking-widest mb-4">
                    Client stories
                  </span>
                  <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Loved By Ranchi Residents</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                  {[
                    { name: 'Dr. Sandeep Bhagat', role: 'Bariatu Road', review: 'My Split AC stopped cooling in mid-May heat. Cyclarix assigned their engineer who reached within 45 minutes! Cleaned filters and gas-charged professionally. Extremely happy.', stars: 5 },
                    { name: 'Sunila Minz', role: 'Lalpur Tech Center', review: 'Bought three Grade A refurbished HP Elitebook laptops for my tutoring staff. They look practically brand new and cost less than half the price. Terrific initiative.', stars: 5 },
                    { name: 'Ritesh Oraon', role: 'Kanke Heights', review: 'Booked doorstep e-waste pick up for my dead television and cables. They came on Sunday, cleared the junk, and granted a ₹600 cashback coupon. Brilliant circular system.', stars: 5 }
                  ].map((t, idx) => (
                    <div key={idx} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between h-full">
                      <div>
                        <div className="flex gap-1 mb-4 text-amber-500">
                          {Array.from({ length: t.stars }).map((_, i) => <i key={i} className="fa-solid fa-star text-xs"></i>)}
                        </div>
                        <p className="text-slate-600 font-medium text-xs leading-relaxed italic mb-6">"{t.review}"</p>
                      </div>
                      <div className="border-t border-slate-100 pt-4 flex justify-between items-center text-[10px] font-black uppercase text-slate-400">
                        <span className="text-slate-900">{t.name}</span>
                        <span>{t.role}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

          </div>
        )}

        {currentTab === 'booking' && (
          <BookingPage 
            bookings={bookings} 
            onAddBooking={handleAddBooking} 
            onCompletePayment={handleCompletePayment}
            onTokenPaymentSuccess={handleTokenPaymentSuccess}
            onSubmitReview={handleSubmitReview}
          />
        )}

        {currentTab === 'refurbished' && (
          <RefurbishedPage 
            stockItems={stockItems} 
            rentalItems={rentalItems} 
            onPlaceOrder={handlePlaceStoreOrder} 
          />
        )}

        {currentTab === 'ewaste' && (
          <EWastePage 
            onAddPickup={handleAddPickup} 
            pickups={ewastePickups} 
          />
        )}

        {currentTab === 'about' && (
          <ContactAbout />
        )}
      </main>

      <Footer currentTab={currentTab} onTabChange={setCurrentTab} />
      <Assistant />
    </div>
  );
};

export default App;
