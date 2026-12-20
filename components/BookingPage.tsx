import React, { useState, useEffect } from 'react';
import { Booking } from '../types.ts';
import { loadRazorpayScript } from '../services/razorpay.ts';
import { fetchBookingById, fetchBookingsByPhone } from '../services/firebase.ts';
import {
  SERVICES_CATALOG,
  getBookingTokenAmount,
  getBookingFinalTotal,
  buildWhatsAppDispatchLink,
} from '../utils/pricing.ts';

const getTodayDateInput = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().split('T')[0];
};

const createTechToken = () => {
  const bytes = new Uint8Array(8);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
};

const maskName = (name: string) => {
  if (!name) return '';
  return name.split(' ').map(part => {
    if (part.length <= 1) return part;
    if (part.length === 2) return part[0] + '•';
    return part[0] + '•'.repeat(part.length - 2) + part[part.length - 1];
  }).join(' ');
};

const maskPhone = (phone: string) => {
  if (!phone) return '';
  const cleaned = phone.trim();
  if (cleaned.length <= 4) return '••••';
  return cleaned.slice(0, 4) + '••••••' + cleaned.slice(-2);
};

const maskAddress = (address: string) => {
  if (!address) return '';
  const parts = address.split(',');
  const maskedParts = parts.map((part, index) => {
    const trimmed = part.trim();
    if (index === parts.length - 1 && trimmed.toLowerCase().includes('ranchi')) {
      return trimmed;
    }
    if (trimmed.length <= 3) return '•••';
    return trimmed.slice(0, 2) + '•'.repeat(trimmed.length - 2);
  });
  return maskedParts.join(', ');
};


interface BookingPageProps {
  onAddBooking: (booking: Booking) => Promise<Booking>;
  bookings: Booking[];
  onCompletePayment: (bookingId: string) => void;
  onTokenPaymentSuccess?: (bookingId: string, tokenAmount: number) => void;
  onSubmitReview: (bookingId: string, rating: number, review: string) => void;
  preselectedService?: string | null;
}

export default function BookingPage({
  onAddBooking,
  bookings,
  onCompletePayment,
  onTokenPaymentSuccess,
  onSubmitReview,
  preselectedService,
}: BookingPageProps) {
  const [selectedService, setSelectedService] = useState(
    () => SERVICES_CATALOG.find(s => s.name === preselectedService) || SERVICES_CATALOG[0]
  );

  useEffect(() => {
    if (preselectedService) {
      const match = SERVICES_CATALOG.find(s => s.name === preselectedService);
      if (match) setSelectedService(match);
    }
  }, [preselectedService]);
  const todayDate = getTodayDateInput();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [dateSlot, setDateSlot] = useState(todayDate);
  const [timeSlot, setTimeSlot] = useState('09:00 AM - 11:00 AM');
  const [lookupLoading, setLookupLoading] = useState(false);
  
  const [activeTrackingId, setActiveTrackingId] = useState<string | null>(() => {
    return localStorage.getItem('cyclarix_active_booking_id');
  });

  useEffect(() => {
    if (activeTrackingId) {
      const localMatch = bookings.find(b => b.id === activeTrackingId);
      fetchBookingById(activeTrackingId, localMatch?.techToken);
    }
  }, [activeTrackingId]);

  // Phone Login States
  const [loginPhone, setLoginPhone] = useState('');
  const [loginError, setLoginError] = useState('');

  // Review State
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  // Payment states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [sandboxPaymentType, setSandboxPaymentType] = useState<'token' | 'remaining' | null>(null);

  const activeBooking = activeTrackingId ? bookings.find(b => b.id === activeTrackingId) : null;

  // Save phone → bookingId mapping to localStorage registry
  const saveToPhoneRegistry = (phoneNum: string, bookingId: string) => {
    const raw = localStorage.getItem('cyclarix_phone_registry');
    const registry: Record<string, string[]> = raw ? JSON.parse(raw) : {};
    const existing = registry[phoneNum] || [];
    if (!existing.includes(bookingId)) existing.unshift(bookingId);
    registry[phoneNum] = existing;
    localStorage.setItem('cyclarix_phone_registry', JSON.stringify(registry));
  };

  // Look up phone across server API / live bookings first, then localStorage registry
  const lookupByPhone = async (phoneNum: string): Promise<string | null> => {
    const normalized = phoneNum.replace(/\D/g, '').slice(-10);
    const remoteMatches = await fetchBookingsByPhone(normalized);
    if (remoteMatches.length > 0) return remoteMatches[0].id;

    const matchedFromBookings = bookings.find(
      b => b.customerPhone.replace(/\D/g, '').slice(-10) === normalized
    );
    if (matchedFromBookings) return matchedFromBookings.id;

    const raw = localStorage.getItem('cyclarix_phone_registry');
    if (!raw) return null;
    const registry: Record<string, string[]> = JSON.parse(raw);
    const ids = registry[normalized] || [];
    for (const id of ids) {
      const found = bookings.find(b => b.id === id);
      if (found) return found.id;
    }
    return null;
  };

  const handleStartBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !address || !dateSlot) {
      alert('Please fill all details.');
      return;
    }
    if (dateSlot < todayDate) {
      alert('Please choose today or a future service date.');
      return;
    }
    if (phone.length !== 10 || !/^[6-9]/.test(phone)) {
      alert('Please enter a valid 10-digit WhatsApp number.');
      return;
    }

    const newBooking: Booking = {
      id: 'BK' + Date.now(),
      customerName: name.trim(),
      customerPhone: '+91' + phone,
      address: address.trim(),
      serviceType: selectedService.name,
      timeSlot: `${dateSlot} • ${timeSlot}`,
      status: 'Pending',
      paymentStatus: 'Pending',
      price: selectedService.basePrice,
      tokenAmount: selectedService.tokenAmount,
      techToken: createTechToken(),
      createdAt: new Date().toLocaleDateString('en-IN')
    };

    const savedBooking = await onAddBooking(newBooking);
    setActiveTrackingId(savedBooking.id);
    localStorage.setItem('cyclarix_active_booking_id', savedBooking.id);
    sessionStorage.setItem(`cyclarix_newly_booked_${savedBooking.id}`, 'true');
    saveToPhoneRegistry(phone, savedBooking.id);

    // Scroll to tracking dashboard
    setTimeout(() => {
      document.getElementById('tracking-dashboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
    
    // Clear Booking input fields
    setName('');
    setPhone('');
    setAddress('');
    setDateSlot(todayDate);
  };

  const isNewlyBooked = activeBooking ? sessionStorage.getItem(`cyclarix_newly_booked_${activeBooking.id}`) === 'true' : false;
  const activeTokenAmount = activeBooking ? getBookingTokenAmount(activeBooking) : selectedService.tokenAmount;
  const activeFinalTotal = activeBooking ? getBookingFinalTotal(activeBooking) : selectedService.basePrice;
  const activeRemainingBalance = activeBooking
    ? Math.max(0, activeFinalTotal - (activeBooking.tokenPaid ? activeTokenAmount : 0))
    : 0;

  const startVerifiedRazorpayCheckout = async (paymentType: 'token' | 'remaining', amountInr: number) => {
    if (!activeBooking) return;

    const rzpKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!rzpKey || rzpKey === 'rzp_test_dummykey123456') {
      if (import.meta.env.DEV) {
        setSandboxPaymentType(paymentType);
      } else {
        alert('Online payment is temporarily unavailable. Please confirm your booking via WhatsApp (+91 83404 83779).');
      }
      return;
    }

    let orderData: { orderId?: string; amount?: number; currency?: string; keyId?: string } | null = null;
    try {
      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: activeBooking.id,
          paymentType,
          amountInr,
        }),
      });
      if (orderRes.ok) {
        orderData = await orderRes.json();
      } else if (orderRes.status === 503 && import.meta.env.DEV) {
        setSandboxPaymentType(paymentType);
        return;
      } else if (orderRes.status !== 503) {
        alert('Could not initiate secure payment order. Please try again.');
        return;
      }
    } catch {
      if (import.meta.env.DEV) {
        setSandboxPaymentType(paymentType);
        return;
      }
    }

    const res = await loadRazorpayScript();
    if (!res) {
      alert('Razorpay SDK failed to load. Are you online?');
      return;
    }

    const options: Record<string, any> = {
      key: orderData?.keyId || rzpKey,
      amount: orderData?.amount ? String(orderData.amount) : (amountInr * 100).toString(),
      currency: orderData?.currency || 'INR',
      name: 'Cyclarix Services',
      description:
        paymentType === 'token'
          ? `₹${amountInr} Booking Token (Adjusted in Final Bill)`
          : 'Remaining Service Fee (Activates 30-Day Warranty)',
      handler: async function (response: any) {
        if (orderData?.orderId && response?.razorpay_signature) {
          const verifyRes = await fetch('/api/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              bookingId: activeBooking.id,
              paymentType,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          if (!verifyRes.ok) {
            alert('Payment signature verification failed. Please contact support with your payment ID.');
            return;
          }
        }

        if (paymentType === 'token') {
          if (onTokenPaymentSuccess) {
            onTokenPaymentSuccess(activeBooking.id, amountInr);
          }
          alert(`Payment successful! ₹${amountInr} booking token paid.`);
          window.open(buildWhatsAppDispatchLink({ ...activeBooking, tokenPaid: true, tokenAmount: amountInr }), '_blank');
        } else {
          onCompletePayment(activeBooking.id);
          alert('Payment successful! Bill is fully paid and 30-day warranty is active.');
        }
      },
      prefill: {
        name: activeBooking.customerName,
        contact: activeBooking.customerPhone,
      },
      theme: {
        color: paymentType === 'token' ? '#1e3a8a' : '#059669',
      },
    };

    if (orderData?.orderId) {
      options.order_id = orderData.orderId;
    }

    const paymentObject = new (window as any).Razorpay(options);
    paymentObject.open();
  };

  const handleRazorpayPayment = async () => {
    if (!activeBooking) return;
    await startVerifiedRazorpayCheckout('token', getBookingTokenAmount(activeBooking));
  };

  const handleRemainingPayment = async () => {
    if (!activeBooking) return;
    const finalTotal = getBookingFinalTotal(activeBooking);
    const tokenAmt = getBookingTokenAmount(activeBooking);
    const remainingAmount = Math.max(0, finalTotal - tokenAmt);

    if (remainingAmount === 0) {
      onCompletePayment(activeBooking.id);
      alert('Bill settled! Your 30-day Cyclarix service warranty is active.');
      return;
    }

    await startVerifiedRazorpayCheckout('remaining', remainingAmount);
  };

  return (
    <div className="min-h-screen pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Core Layout split: Booking Form vs Tracking Dashboard */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Booking Selector & Form */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 relative">
              <span className="inline-block px-3 py-1 bg-blue-50 text-blue-900 rounded-full text-[9px] font-black uppercase tracking-widest mb-4 border border-blue-100">
                Doorstep Booking
              </span>
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-6">Book A Verified Technician</h2>
              <p className="text-slate-500 text-xs font-bold mb-6">Serving homes, apartments, offices, and businesses across Ranchi and nearby areas.</p>
              
              {/* Service Grid Selection */}
              <div className="space-y-4 mb-6">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">1. Choose Service Category</label>
                <div className="relative">
                  <select
                    value={selectedService.name}
                    onChange={(e) => setSelectedService(SERVICES_CATALOG.find(s => s.name === e.target.value) || SERVICES_CATALOG[0])}
                    className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-blue-900 outline-none transition-all font-bold text-xs text-slate-800 appearance-none cursor-pointer"
                  >
                    {SERVICES_CATALOG.map(srv => (
                      <option key={srv.name} value={srv.name}>
                        {srv.name} (Starts ₹{srv.basePrice} • ₹{srv.tokenAmount} Token)
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <i className="fa-solid fa-chevron-down"></i>
                  </div>
                </div>
                {/* Show the selected service's description below it */}
                <div className="mt-3 p-4 bg-blue-50/50 border border-blue-100 rounded-xl flex gap-3 items-start">
                  <div className="w-8 h-8 bg-blue-100 text-blue-900 rounded-lg flex items-center justify-center shrink-0">
                    <i className={`fa-solid ${selectedService.icon}`}></i>
                  </div>
                  <div>
                    <h5 className="text-[10px] font-black text-blue-900 uppercase tracking-widest">
                      Starts ₹{selectedService.basePrice} • ₹{selectedService.tokenAmount} Booking Token
                    </h5>
                    <p className="text-xs text-slate-600 font-semibold mt-1 leading-snug">{selectedService.desc}</p>
                  </div>
                </div>
              </div>


              {/* Booking Form Details */}
              <form onSubmit={handleStartBooking} className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">2. Contact & Address Details</label>
                
                <div>
                  <input 
                    required 
                    type="text" 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    placeholder="Full Name" 
                    className="w-full px-5 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none transition-all font-bold text-xs" 
                  />
                </div>

                <div>
                  <div className={`flex items-center bg-slate-50 border-2 rounded-xl transition-all overflow-hidden ${
                    phone && (phone.length !== 10 || !/^[6-9]/.test(phone)) 
                      ? 'border-red-400' 
                      : phone.length === 10 
                        ? 'border-emerald-500' 
                        : 'border-slate-100 focus-within:border-blue-900'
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
                  <textarea 
                    required 
                    value={address} 
                    onChange={e => setAddress(e.target.value)} 
                    placeholder="Door/House No, Ranchi Locality (e.g. Bariatu Road)" 
                    className="w-full px-5 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none transition-all font-bold text-xs" 
                    rows={2}
                  ></textarea>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Service Date</label>
                    <input 
                      required 
                      type="date" 
                      min={todayDate}
                      value={dateSlot} 
                      onChange={e => setDateSlot(e.target.value)} 
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none transition-all font-bold text-xs cursor-pointer" 
                    />
                  </div>
                  <div>
                    <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Preferred Time</label>
                    <select 
                      value={timeSlot} 
                      onChange={e => setTimeSlot(e.target.value)} 
                      className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none transition-all font-bold text-xs cursor-pointer"
                    >
                      <option value="09:00 AM - 11:00 AM">09 AM - 11 AM</option>
                      <option value="11:00 AM - 01:00 PM">11 AM - 01 PM</option>
                      <option value="02:00 PM - 04:00 PM">02 PM - 04 PM</option>
                      <option value="04:00 PM - 06:00 PM">04 PM - 06 PM</option>
                    </select>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-blue-900 to-blue-800 text-white py-4 px-6 rounded-2xl font-black uppercase text-xs tracking-widest hover:from-blue-800 hover:to-blue-700 hover:-translate-y-0.5 transition-all duration-300 shadow-lg shadow-blue-900/20 active:scale-95 cursor-pointer mt-4 flex items-center justify-center gap-3"
                >
                  <i className="fa-solid fa-bolt text-amber-400"></i>
                  Book 60-Minute Service
                  <i className="fa-solid fa-arrow-right text-[10px] opacity-60"></i>
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT: Live Tracking Dashboard */}
          <div id="tracking-dashboard" className="lg:col-span-7 space-y-6 scroll-mt-24">
            {activeBooking ? (
              <div className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-slate-100 relative">
                
                {/* ID Header */}
                <div className="flex justify-between items-center border-b border-slate-100 pb-6 mb-8 flex-wrap gap-4">
                  <div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">
                      {activeBooking.status === 'Completed' ? 'Your Last Order' : 'Active Order Tracker'}
                    </span>
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Booking ID: {activeBooking.id}</h3>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider ${
                      activeBooking.status === 'Completed' ? 'text-emerald-600 bg-emerald-50' : 'text-blue-600 bg-blue-50'
                    }`}>
                      {activeBooking.status === 'Completed' ? 'Completed' : 'Confirmed'}
                    </span>
                  </div>
                </div>

                {/* Action Required Banner / WhatsApp Dispatch Action */}
                {activeBooking.status === 'Pending' && (
                  !activeBooking.tokenPaid ? (
                    <div className="p-6 bg-blue-50 border border-blue-200 rounded-3xl mb-8 relative overflow-hidden shadow-sm">
                      <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 justify-between text-center md:text-left">
                        <div>
                          <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2 flex items-center justify-center md:justify-start gap-2">
                            <span className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></span> Action Required
                          </p>
                          <h4 className="text-xl font-black text-slate-900 leading-snug">Pay ₹{activeTokenAmount} Token To Dispatch Tech</h4>
                          <p className="text-xs text-slate-600 font-semibold leading-relaxed mt-2">
                            Pay a small ₹{activeTokenAmount} category token to confirm dispatch. The remaining balance (based on your final bill) is payable after service.
                          </p>
                          <p className="text-[10px] font-black text-blue-800 uppercase tracking-widest mt-3 bg-white/50 inline-flex items-center px-3 py-1.5 rounded-lg border border-blue-200">
                            <i className="fa-solid fa-tag text-blue-600 mr-1.5"></i>
                            ₹{activeTokenAmount} Token adjusted in final bill • 30-day warranty on logged bill
                          </p>
                        </div>
                        <button 
                          onClick={handleRazorpayPayment}
                          className="w-full md:w-auto shrink-0 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-black uppercase text-[11px] tracking-widest px-8 py-5 rounded-2xl transition-all shadow-xl shadow-blue-600/30 active:scale-95 flex items-center justify-center gap-3 animate-pulse"
                        >
                          <i className="fa-solid fa-credit-card text-lg"></i>
                          Pay ₹{activeTokenAmount} Token Now
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 bg-slate-900 text-white rounded-3xl mb-8 relative overflow-hidden">
                      <div className="absolute -right-16 -top-16 w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl"></div>
                      
                      <div className="relative z-10">
                        <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest mb-1">Ranchi Dispatch Link</p>
                        {(() => {
                          const waLink = buildWhatsAppDispatchLink(activeBooking);
                          return (
                            <div className="space-y-4">
                              <h4 className="text-xl font-bold leading-snug">🎉 ₹{activeTokenAmount} Token Paid!</h4>
                              <p className="text-xs text-slate-300 font-semibold leading-relaxed">
                                Your service ticket is confirmed. Click below to dispatch the nearest technician within <strong>60 minutes</strong> via WhatsApp. Your <strong>30-day service warranty</strong> activates when your final bill is logged on Cyclarix.
                              </p>
                              <div className="pt-2">
                                <a 
                                  href={waLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase text-[11px] tracking-widest px-6 py-4 rounded-xl transition-all shadow-lg hover:shadow-emerald-600/20 active:scale-95 text-center cursor-pointer"
                                >
                                  <i className="fa-brands fa-whatsapp text-lg"></i>
                                  Confirm & Dispatch Tech (WhatsApp)
                                </a>
                              </div>
                              <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase mt-2">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                                <span>Hyperlocal 60-Min Dispatch Window Active</span>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )
                )}

                {/* Booking Receipt Summary */}
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-3xl mb-8">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Receipt Summary</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-xs pb-2.5 border-b border-slate-100">
                      <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px]">Requested Service</span>
                      <span className="font-black text-slate-900">{activeBooking.serviceType}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs pb-2.5 border-b border-slate-100">
                      <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px]">Customer Name</span>
                      <span className="font-black text-slate-900">{isNewlyBooked ? activeBooking.customerName : maskName(activeBooking.customerName)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs pb-2.5 border-b border-slate-100">
                      <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px]">Contact Phone</span>
                      <span className="font-black text-slate-900">{isNewlyBooked ? activeBooking.customerPhone : maskPhone(activeBooking.customerPhone)}</span>
                    </div>
                    <div className="flex justify-between items-start text-xs pb-2.5 border-b border-slate-100">
                      <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px] shrink-0 mt-0.5">Address</span>
                      <span className="font-black text-slate-900 text-right max-w-xs">{isNewlyBooked ? activeBooking.address : maskAddress(activeBooking.address)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs pb-2.5 border-b border-slate-100">
                      <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px]">Scheduled Slot</span>
                      <span className="font-black text-blue-900">{activeBooking.timeSlot}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs pb-2.5 border-b border-slate-100">
                      <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px]">
                        {activeBooking.finalPrice ? 'Logged Final Bill' : 'Estimated Base Fee'}
                      </span>
                      <span className="font-black text-emerald-600">₹{activeFinalTotal}{activeBooking.finalPrice ? '' : '*'}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs pt-1">
                      <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px]">Booking Token</span>
                      <span className="font-black text-blue-900">
                        ₹{activeTokenAmount} {activeBooking.tokenPaid ? '(Paid)' : '(Due to Dispatch)'}
                      </span>
                    </div>
                  </div>
                  <p className="text-[9px] font-bold text-slate-500 mt-3 text-right">
                    {activeBooking.warrantyActivated || activeBooking.paymentStatus === 'Paid'
                      ? '🛡️ 30-Day Service Warranty Active'
                      : '*30-day warranty activates once final bill is logged on Cyclarix.'}
                  </p>
                </div>

                {/* Billing Checkout & Payment UI */}
                <div className="border-t border-slate-100 pt-8">
                  {activeBooking.paymentStatus === 'Pending' ? (
                    !activeBooking.tokenPaid ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 text-center">
                        <i className="fa-solid fa-lock text-slate-300 text-4xl mb-4 block"></i>
                        <h4 className="text-slate-500 font-black uppercase text-xs tracking-widest">Awaiting ₹{activeTokenAmount} Token Payment</h4>
                        <p className="text-xs text-slate-400 font-semibold mt-2">Please pay the ₹{activeTokenAmount} token fee using the button above to unlock dispatch.</p>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-3">
                          *Token fee is fully adjusted in final repair bill
                        </p>
                      </div>
                    ) : (
                      <div className="bg-amber-50 border border-amber-100 rounded-3xl p-6">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                          <div>
                            <p className="text-[8px] font-black text-amber-800 uppercase tracking-widest">
                              {activeBooking.finalPrice ? 'Final Remaining Balance' : 'Estimated Remaining Balance'}
                            </p>
                            <h4 className="text-2xl font-black text-slate-900">₹{activeRemainingBalance}</h4>
                            <p className="text-[10px] text-slate-500 font-bold mt-1">
                              After ₹{activeTokenAmount} token deduction • Official bill activates 30-day warranty
                            </p>
                          </div>
                          <button 
                            onClick={handleRemainingPayment}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg cursor-pointer flex items-center gap-2"
                          >
                            <i className="fa-solid fa-credit-card"></i> Pay Remaining
                          </button>
                        </div>
                        <p className="text-xs font-semibold text-amber-700">₹{activeTokenAmount} token paid! Pay the remaining balance online via Razorpay or directly to the technician once the bill is logged.</p>
                      </div>
                    )
                  ) : (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 mb-6 text-emerald-800">
                      <h4 className="font-bold text-sm mb-1 uppercase tracking-tight"><i className="fa-solid fa-circle-check mr-2 text-emerald-600"></i> Payment Confirmed • 30-Day Warranty Active!</h4>
                      <p className="text-xs font-semibold">Bill amount ₹{activeFinalTotal} settled (₹{activeTokenAmount} token adjusted). Thank you for booking with Cyclarix!</p>
                    </div>
                  )}

                  {/* Ratings & Reviews Box */}
                  {activeBooking.paymentStatus === 'Paid' && !activeBooking.rating && (
                    <div className="bg-white border border-slate-200 rounded-3xl p-6 mt-6">
                      <h4 className="font-black text-slate-900 text-xs uppercase tracking-widest mb-4">Rate Your Service Experience</h4>
                      
                      <div className="flex gap-2 mb-4">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button 
                            key={star} 
                            type="button" 
                            onClick={() => setRating(star)}
                            className="text-2xl cursor-pointer transition-colors"
                          >
                            <i className={`fa-solid fa-star ${rating >= star ? 'text-amber-500' : 'text-slate-200'}`}></i>
                          </button>
                        ))}
                      </div>

                      <textarea 
                        value={reviewText}
                        onChange={e => setReviewText(e.target.value)}
                        placeholder="Share your experience with Ranchi Cyclarix service..."
                        className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none font-bold text-xs mb-4"
                        rows={2}
                      ></textarea>

                      <button
                        type="button"
                        onClick={() => {
                          onSubmitReview(activeBooking.id, rating, reviewText);
                          setReviewText('');
                        }}
                        className="bg-blue-900 text-white px-6 py-2.5 rounded-xl font-black uppercase text-[9px] tracking-widest hover:bg-blue-800 shadow-md cursor-pointer"
                      >
                        Submit Feedback
                      </button>
                    </div>
                  )}

                  {/* History / Search Another */}
                  <div className="mt-8 border-t border-slate-100 pt-6 text-center">
                    <button
                      onClick={() => {
                        setActiveTrackingId('');
                        localStorage.removeItem('cyclarix_active_booking_id');
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer"
                    >
                      <i className="fa-solid fa-clock-rotate-left"></i>
                      Search Another Booking
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                {/* Top banner */}
                <div className="bg-gradient-to-br from-blue-900 to-blue-800 p-10 text-center text-white relative overflow-hidden">
                  <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
                  <div className="w-16 h-16 bg-white/10 border border-white/20 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">
                    <i className="fa-solid fa-mobile-screen-button"></i>
                  </div>
                  <h3 className="font-black text-white uppercase tracking-tight text-lg mb-1">Login to View Bookings</h3>
                  <p className="text-blue-200 text-xs font-semibold">Enter your registered WhatsApp number to retrieve all your past and active bookings.</p>
                </div>

                {/* Phone Login Form */}
                <div className="p-8">
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    setLoginError('');
                    const cleaned = loginPhone.trim();
                    if (cleaned.length !== 10 || !/^[6-9]/.test(cleaned)) {
                      setLoginError('Please enter a valid 10-digit Indian mobile number.');
                      return;
                    }
                    setLookupLoading(true);
                    const foundId = await lookupByPhone(cleaned);
                    setLookupLoading(false);
                    if (foundId) {
                      setActiveTrackingId(foundId);
                      localStorage.setItem('cyclarix_active_booking_id', foundId);
                    } else {
                      setLoginError('No bookings found for this number. Please book a service first.');
                    }
                  }} className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Your WhatsApp Number</label>
                    <div className={`flex items-center bg-slate-50 border-2 rounded-xl transition-all overflow-hidden ${
                      loginError ? 'border-red-400' : loginPhone.length === 10 ? 'border-emerald-500' : 'border-slate-200 focus-within:border-blue-900'
                    }`}>
                      <span className="px-3 py-3.5 text-xs font-black text-slate-500 border-r border-slate-200 bg-slate-100 shrink-0 select-none">+91</span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        value={loginPhone}
                        onChange={e => {
                          setLoginError('');
                          setLoginPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                        }}
                        placeholder="Enter 10-digit number"
                        className="flex-1 px-4 py-3.5 bg-transparent outline-none font-bold text-xs text-slate-800"
                      />
                      {loginPhone.length === 10 && /^[6-9]/.test(loginPhone) && (
                        <i className="fa-solid fa-circle-check text-emerald-500 text-sm px-3"></i>
                      )}
                    </div>
                    {loginError && (
                      <p className="text-[10px] font-bold text-red-500 flex items-center gap-1">
                        <i className="fa-solid fa-triangle-exclamation"></i> {loginError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={lookupLoading}
                      className="w-full bg-gradient-to-r from-blue-900 to-blue-800 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:from-blue-800 hover:to-blue-700 hover:-translate-y-0.5 transition-all duration-300 shadow-lg shadow-blue-900/20 active:scale-95 cursor-pointer flex items-center justify-center gap-3 disabled:opacity-60"
                    >
                      <i className="fa-solid fa-right-to-bracket"></i>
                      {lookupLoading ? 'Searching...' : 'View My Bookings'}
                    </button>
                  </form>

                  <div className="mt-6 pt-6 border-t border-slate-100 scroll-mt-24">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 text-center">Have a Booking ID?</p>
                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      const searchId = (e.currentTarget.elements.namedItem('searchBookingId') as HTMLInputElement).value.trim();
                      if (searchId) {
                        const foundLocal = bookings.find(b => b.id.toLowerCase() === searchId.toLowerCase());
                        const found = foundLocal || await fetchBookingById(searchId);
                        if (found) {
                          setActiveTrackingId(found.id);
                          localStorage.setItem('cyclarix_active_booking_id', found.id);
                        } else {
                          alert('Booking ID not found. Please verify and try again.');
                        }
                      }
                    }} className="flex gap-2">
                      <input
                        name="searchBookingId"
                        type="text"
                        placeholder="e.g. BK1779262284756"
                        className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:border-blue-900 outline-none"
                      />
                      <button
                        type="submit"
                        className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        Track
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>






      </div>

      {/* Sandbox Payment Modal */}
      {sandboxPaymentType && activeBooking && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl border border-slate-100 relative overflow-hidden animate-in fade-in zoom-in duration-300">
            {/* Visual Header */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-50 text-blue-900 rounded-full flex items-center justify-center text-3xl mx-auto mb-4 border border-blue-100 animate-bounce">
                <i className="fa-solid fa-credit-card"></i>
              </div>
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Cyclarix Sandbox Checkout</h3>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mt-1">Demo Payment Gateway</p>
            </div>

            {/* Payment Details */}
            <div className="bg-slate-50 rounded-2xl p-5 mb-6 border border-slate-100 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px]">Booking ID</span>
                <span className="font-black text-slate-900">{activeBooking.id}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px]">Payment Purpose</span>
                <span className="font-black text-slate-900 uppercase tracking-wide">
                  {sandboxPaymentType === 'token' ? 'Token Inspection Fee' : 'Remaining Balance'}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px]">Amount Payable</span>
                <span className="font-black text-emerald-600 text-lg">
                  ₹{sandboxPaymentType === 'token' ? activeTokenAmount : Math.max(0, activeFinalTotal - activeTokenAmount)}
                </span>
              </div>
            </div>

            {/* Note */}
            <p className="text-[10px] font-semibold text-slate-500 leading-relaxed text-center mb-6">
              <i className="fa-solid fa-circle-info text-blue-500 mr-1"></i>
              This is a sandbox checkout mode to test app flow without setting up real credentials. Clicking simulate success will process the state change.
            </p>

            {/* Actions */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  const isToken = sandboxPaymentType === 'token';
                  setSandboxPaymentType(null);
                  if (isToken) {
                    if (onTokenPaymentSuccess) {
                      onTokenPaymentSuccess(activeBooking.id, activeTokenAmount);
                    }
                    alert(`Mock Payment successful! ₹${activeTokenAmount} token paid.`);
                    window.open(buildWhatsAppDispatchLink({ ...activeBooking, tokenPaid: true, tokenAmount: activeTokenAmount }), '_blank');
                  } else {
                    onCompletePayment(activeBooking.id);
                    alert('Mock Payment successful! Bill is fully paid and 30-day warranty is active.');
                  }
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase text-xs tracking-widest py-4 rounded-xl shadow-lg transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-circle-check"></i>
                Simulate Successful Payment
              </button>
              <button
                type="button"
                onClick={() => setSandboxPaymentType(null)}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black uppercase text-xs tracking-widest py-4 rounded-xl transition-colors cursor-pointer"
              >
                Cancel Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
