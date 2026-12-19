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
import { SERVICES_CATALOG } from './utils/pricing.ts';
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
  const [preselectedService, setPreselectedService] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [ewastePickups, setEwastePickups] = useState<EWastePickup[]>([]);
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [rentalItems, setRentalItems] = useState<RentalItem[]>([]);

  // Check for Technician Magic Link
  const urlParams = new URLSearchParams(window.location.search);
  const techBookingId = urlParams.get('tech_id');
  const techToken = urlParams.get('token') || undefined;

  // Subscribe to bookings on mount; defer parked store/e-waste subscriptions until opened.
  useEffect(() => {
    const unsubscribeBookings = subscribeToBookings((data) => {
      setBookings(data);
    });
    return () => {
      unsubscribeBookings();
    };
  }, []);

  useEffect(() => {
    if (currentTab === 'refurbished') {
      getStockItems().then((items) => setStockItems(items));
      getRentalItems().then((items) => setRentalItems(items));
    }
    if (currentTab === 'ewaste' || techBookingId?.toUpperCase().startsWith('EW')) {
      return subscribeToEWaste((data) => {
        setEwastePickups(data);
      });
    }
  }, [currentTab, techBookingId]);

  // Shared Synchronized Actions
  const handleAddBooking = async (newBooking: Booking): Promise<Booking> => {
    try {
      return await addBooking(newBooking);
    } catch (e) {
      console.error("Failed to add booking:", e);
      return newBooking;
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
      await updateBooking(bookingId, { paymentStatus: 'Paid', warrantyActivated: true });
    } catch (e) {
      console.error("Failed to update payment status:", e);
    }
  };

  const handleTokenPaymentSuccess = async (bookingId: string, tokenAmount: number) => {
    try {
      await updateBooking(bookingId, { tokenPaid: true, tokenAmount });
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
    return <TechUpdatePage bookingId={techBookingId} techToken={techToken} bookings={bookings} ewastePickups={ewastePickups} />;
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
                  {SERVICES_CATALOG.map(srv => (
                    <button
                      key={srv.name}
                      onClick={() => {
                        setPreselectedService(srv.name);
                        setCurrentTab('booking');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="p-6 bg-white rounded-[2rem] border border-slate-200 text-left hover:border-blue-900 hover:shadow-xl transition-all duration-300 group flex flex-col justify-between min-h-[11rem] cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2 w-full">
                        <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-xl shrink-0 group-hover:bg-blue-900 group-hover:text-white transition-all shadow-inner">
                          <i className={`fa-solid ${srv.icon} ${srv.color || 'text-blue-600'} group-hover:text-white`}></i>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-[9px] font-black uppercase tracking-wider">
                          ₹{srv.tokenAmount} Token
                        </span>
                      </div>
                      <div className="mt-3">
                        <h4 className="font-bold text-slate-900 text-sm leading-tight group-hover:text-blue-900 transition-colors">{srv.name}</h4>
                        <p className="text-[10px] text-slate-400 font-semibold mt-1 leading-snug">{srv.homeDesc || srv.desc}</p>
                        <p className="text-[10px] font-black text-blue-900 uppercase tracking-wider mt-2">Starts ₹{srv.basePrice}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* TRANSPARENT TOKEN & 30-DAY WARRANTY */}
            <section className="py-24 border-b border-slate-100/50 relative overflow-hidden">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-[2.5rem] p-8 md:p-16 flex flex-col lg:flex-row items-center justify-between gap-12 shadow-2xl border border-emerald-500/20 relative overflow-hidden">
                  <div className="absolute -right-20 -top-20 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"></div>
                  
                  <div className="max-w-2xl relative z-10 text-white">
                    <span className="inline-block px-4 py-1.5 bg-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 border border-emerald-500/30">
                      <i className="fa-solid fa-shield-halved mr-1.5"></i> 30-Day Service Warranty
                    </span>
                    <h3 className="text-3xl md:text-5xl font-black uppercase tracking-tighter mb-4 leading-tight">
                      Book With <span className="text-emerald-400">₹49 to ₹99</span> Token
                    </h3>
                    <p className="text-slate-300 font-medium text-sm md:text-base leading-relaxed mb-8">
                      Pay only a small category-matched booking token (100% adjusted in your final repair bill). Pay the remaining balance after inspection, and activate your 30-day warranty when your final bill is logged on Cyclarix.
                    </p>
                    
                    <div className="flex flex-wrap gap-4 mb-8">
                      <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl">
                        <i className="fa-solid fa-check text-emerald-400 text-sm"></i>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200">₹49–₹99 Token Adjusted in Bill</span>
                      </div>
                      <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl">
                        <i className="fa-solid fa-check text-emerald-400 text-sm"></i>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200">30-Day Official Warranty</span>
                      </div>
                      <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-xl">
                        <i className="fa-solid fa-check text-emerald-400 text-sm"></i>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200">60-Min Ranchi Dispatch</span>
                      </div>
                    </div>

                    <button 
                      onClick={() => { setCurrentTab('booking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-8 py-4 rounded-xl font-black uppercase text-xs tracking-widest transition-all shadow-lg cursor-pointer inline-flex items-center gap-3"
                    >
                      <i className="fa-solid fa-bolt"></i>
                      Book Verified Technician
                    </button>
                  </div>
                  
                  <div className="shrink-0 relative z-10 w-full max-w-xs">
                    <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl relative">
                      <h4 className="font-black text-white text-sm uppercase tracking-wider mb-4">Booking Token Tiers</h4>
                      <ul className="space-y-3 text-xs">
                        <li className="flex justify-between items-center bg-white/5 px-3 py-2.5 rounded-xl">
                          <span className="text-slate-300 font-semibold">Electrician, Microwave, Fridge</span>
                          <span className="text-emerald-400 font-black">₹49</span>
                        </li>
                        <li className="flex justify-between items-center bg-white/5 px-3 py-2.5 rounded-xl">
                          <span className="text-slate-300 font-semibold">RO, Washing Machine, TV</span>
                          <span className="text-emerald-400 font-black">₹79</span>
                        </li>
                        <li className="flex justify-between items-center bg-white/5 px-3 py-2.5 rounded-xl">
                          <span className="text-slate-300 font-semibold">AC Repair & Installation</span>
                          <span className="text-emerald-400 font-black">₹99</span>
                        </li>
                      </ul>
                      <p className="text-[10px] text-slate-400 font-semibold mt-4 text-center">Token is deducted from your final repair bill.</p>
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

            {/* RANCHI SERVICE ZONES */}
            <section className="py-24 bg-white border-b border-slate-100/50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-blue-50/60 border border-blue-100 rounded-[2.5rem] p-8 md:p-16 flex flex-col lg:flex-row items-center justify-between gap-12 relative overflow-hidden">
                  <div className="max-w-2xl relative z-10">
                    <span className="inline-block px-3 py-1 bg-blue-100 text-blue-900 rounded-full text-[9px] font-black uppercase tracking-widest mb-4">
                      60-Minute Ranchi Coverage
                    </span>
                    <h3 className="text-3xl md:text-4xl font-black text-slate-900 uppercase tracking-tighter mb-4 leading-tight">
                      Fast Doorstep Dispatch Across <span className="text-blue-900">Ranchi Localities</span>
                    </h3>
                    <p className="text-slate-600 font-semibold text-xs md:text-sm leading-relaxed mb-6">
                      Technicians stationed near Lalpur, Bariatu, Morabadi, Kanke Road, Doranda, Harmu, Kokar, Hatia, and Pandra so you get verified repair help fast.
                    </p>
                    <button 
                      onClick={() => { setCurrentTab('booking'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="bg-blue-900 text-white px-8 py-4 rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-blue-800 transition-all cursor-pointer shadow-lg"
                    >
                      Schedule Repair Visit
                    </button>
                  </div>
                  <div className="shrink-0 bg-white p-6 rounded-3xl shadow-lg border border-slate-200 max-w-xs w-full relative z-10">
                    <h4 className="font-black text-slate-900 text-xs uppercase tracking-widest mb-3">Coming Soon</h4>
                    <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                      Refurbished Store, Appliance Rentals, E-Waste Cashback Pickup, and Annual Maintenance Plans are launching soon while we focus 100% on Ranchi doorstep repairs.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* REPAIR SERVICE STANDARDS & REVIEWS */}
            <section className="py-24 border-b border-slate-100/50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                  <span className="inline-block px-3 py-1 bg-blue-50 text-blue-900 rounded-full text-[9px] font-black uppercase tracking-widest mb-4">
                    Ranchi Service Standards
                  </span>
                  <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Built For Fast, Accountable Repairs</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between h-full">
                    <div>
                      <div className="flex gap-1 mb-4 text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => <i key={i} className="fa-solid fa-star text-xs"></i>)}
                      </div>
                      <p className="text-slate-600 font-medium text-xs leading-relaxed italic mb-6">"My Split AC stopped cooling in mid-May heat. Cyclarix assigned their engineer who reached within 45 minutes! Cleaned filters and gas-charged professionally. Extremely happy."</p>
                    </div>
                    <div className="border-t border-slate-100 pt-4 flex justify-between items-center text-[10px] font-black uppercase text-slate-400">
                      <span className="text-slate-900">Dr. Sandeep Bhagat</span>
                      <span>Bariatu Road</span>
                    </div>
                  </div>

                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between h-full">
                    <div>
                      <div className="w-10 h-10 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center mb-4">
                        <i className="fa-solid fa-shield-halved"></i>
                      </div>
                      <h4 className="font-black text-slate-900 text-sm uppercase tracking-tight mb-2">Logged Bill = 30-Day Warranty</h4>
                      <p className="text-slate-600 font-medium text-xs leading-relaxed mb-6">Your ₹49–₹99 booking token is deducted in full from the final bill, and your 30-day service warranty activates as soon as the final bill is logged on Cyclarix.</p>
                    </div>
                    <div className="border-t border-slate-100 pt-4 flex justify-between items-center text-[10px] font-black uppercase text-emerald-700">
                      <span>Warranty Protected</span>
                      <span>30 Days</span>
                    </div>
                  </div>

                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between h-full">
                    <div>
                      <div className="w-10 h-10 bg-blue-50 text-blue-900 rounded-xl flex items-center justify-center mb-4">
                        <i className="fa-solid fa-bolt"></i>
                      </div>
                      <h4 className="font-black text-slate-900 text-sm uppercase tracking-tight mb-2">60-Minute Ranchi Dispatch</h4>
                      <p className="text-slate-600 font-medium text-xs leading-relaxed mb-6">Verified AC, fridge, RO, washing machine, TV, microwave, and electrical technicians dispatched directly across Lalpur, Bariatu, Morabadi, Kanke Road, and Doranda.</p>
                    </div>
                    <div className="border-t border-slate-100 pt-4 flex justify-between items-center text-[10px] font-black uppercase text-blue-900">
                      <span>Ranchi Coverage</span>
                      <span>9+ Zones</span>
                    </div>
                  </div>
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
            preselectedService={preselectedService}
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
