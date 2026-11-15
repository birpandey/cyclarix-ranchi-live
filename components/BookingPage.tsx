import React, { useState } from 'react';
import { Booking } from '../types.ts';
import { loadRazorpayScript } from '../services/razorpay.ts';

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
  onAddBooking: (booking: Booking) => void;
  bookings: Booking[];
  onCompletePayment: (bookingId: string) => void;
  onTokenPaymentSuccess?: (bookingId: string) => void;
  onSubmitReview: (bookingId: string, rating: number, review: string) => void;
}

const SERVICES_CATALOG = [
  { name: 'AC Inspection & Repair in Ranchi', basePrice: 499, icon: 'fa-snowflake', desc: 'Professional AC repair, gas filling, cooling issue diagnosis, and doorstep AC servicing by verified technicians in Ranchi.' },
  { name: 'Refrigerator Inspection & Repair', basePrice: 299, icon: 'fa-snowflake', desc: 'Fast refrigerator repair services for cooling issues, gas leakage, compressor faults, and electrical problems.' },
  { name: 'Washing Machine Inspection & Repair', basePrice: 399, icon: 'fa-soap', desc: 'Doorstep washing machine repair services for semi-automatic and fully automatic machines.' },
  { name: 'RO Service & Inspection', basePrice: 349, icon: 'fa-filter', desc: 'Affordable RO installation, filter replacement, and water purifier repair services.' },
  { name: 'TV Inspection & Repair', basePrice: 399, icon: 'fa-tv', desc: 'LED/Smart TV screen issues, motherboard repair, sound fixes' },
  { name: 'Electrician Services', basePrice: 199, icon: 'fa-bolt', desc: 'Trusted electrician services for homes, offices, wiring, fan repair, switchboards, and appliance installation.' },
  { name: 'Microwave Inspection & Repair', basePrice: 249, icon: 'fa-microchip', desc: 'Heating fail diagnostics, turntable motor repair, touch pad fixes' },
  { name: 'Appliance Installation', basePrice: 449, icon: 'fa-screwdriver-wrench', desc: 'Secure wall mounting, plumbing alignment, electrical check' }
];

export default function BookingPage({ onAddBooking, bookings, onCompletePayment, onTokenPaymentSuccess, onSubmitReview }: BookingPageProps) {
  const [selectedService, setSelectedService] = useState(SERVICES_CATALOG[0]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [dateSlot, setDateSlot] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00 AM - 11:00 AM');
  
  const [activeTrackingId, setActiveTrackingId] = useState<string | null>(() => {
    return localStorage.getItem('cyclarix_active_booking_id');
  });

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

  // Look up phone in registry → return most recent booking found in DB
  const lookupByPhone = (phoneNum: string): string | null => {
    const raw = localStorage.getItem('cyclarix_phone_registry');
    if (!raw) return null;
    const registry: Record<string, string[]> = JSON.parse(raw);
    const ids = registry[phoneNum] || [];
    for (const id of ids) {
      const found = bookings.find(b => b.id === id);
      if (found) return found.id;
    }
    return null;
  };

  const handleStartBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !address || !dateSlot) {
      alert('Please fill all details.');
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
      createdAt: new Date().toLocaleDateString('en-IN')
    };

    onAddBooking(newBooking);
    setActiveTrackingId(newBooking.id);
    localStorage.setItem('cyclarix_active_booking_id', newBooking.id);
    localStorage.setItem(`cyclarix_newly_booked_${newBooking.id}`, 'true');
    saveToPhoneRegistry(phone, newBooking.id);

    // Scroll to tracking dashboard
    setTimeout(() => {
      document.getElementById('tracking-dashboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
    
    // Clear Booking input fields
    setName('');
    setPhone('');
    setAddress('');
    setDateSlot('');
  };

  const isNewlyBooked = activeBooking ? sessionStorage.getItem(`cyclarix_newly_booked_${activeBooking.id}`) === 'true' : false;

  const handleRazorpayPayment = async () => {
    if (!activeBooking) return;

    // Direct sandbox mode bypass if no valid key
    const rzpKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!rzpKey || rzpKey === 'rzp_test_dummykey123456') {
      setSandboxPaymentType('token');
      return;
    }

    const res = await loadRazorpayScript();

    if (!res) {
      alert('Razorpay SDK failed to load. Are you online?');
      return;
    }

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_dummykey123456', 
      amount: "9900", 
      currency: "INR",
      name: "Cyclarix Services",
      description: "Token Money for Service Booking",
      handler: function (response: any) {
        if (onTokenPaymentSuccess) {
          onTokenPaymentSuccess(activeBooking.id);
        }
        alert('Payment successful! Token money paid.');
        
        // Construct pre-filled WhatsApp dispatch text
        const waMessage = `Hi Cyclarix Ranchi! I have just booked a technician and paid the token money. Here are the details:\n\n📝 Booking ID: ${activeBooking.id}\n👤 Name: ${activeBooking.customerName}\n📞 Phone: ${activeBooking.customerPhone}\n🛠️ Service: ${activeBooking.serviceType}\n📍 Address: ${activeBooking.address}\n📅 Time Slot: ${activeBooking.timeSlot}\n\nPlease dispatch a verified technician to my address within 60 minutes!\n\n🔗 Tech Dispatch Link: https://www.cyclarix.in/?tech_id=${activeBooking.id}`;
        const waLink = `https://wa.me/918340483779?text=${encodeURIComponent(waMessage)}`;
        
        // Auto-redirect to WhatsApp
        window.open(waLink, '_blank');
      },
      prefill: {
        name: activeBooking.customerName,
        contact: activeBooking.customerPhone,
      },
      theme: {
        color: "#1e3a8a",
      },
    };

    const paymentObject = new (window as any).Razorpay(options);
    paymentObject.open();
  };

  const handleRemainingPayment = async () => {
    if (!activeBooking) return;

    // Direct sandbox mode bypass if no valid key
    const rzpKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!rzpKey || rzpKey === 'rzp_test_dummykey123456') {
      setSandboxPaymentType('remaining');
      return;
    }

    const res = await loadRazorpayScript();

    if (!res) {
      alert('Razorpay SDK failed to load. Are you online?');
      return;
    }

    const remainingAmount = activeBooking.price - 99;
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_dummykey123456', 
      amount: (remainingAmount * 100).toString(), 
      currency: "INR",
      name: "Cyclarix Services",
      description: "Remaining Service Fee",
      handler: function (response: any) {
        onCompletePayment(activeBooking.id);
        alert('Payment successful! Bill is fully paid.');
      },
      prefill: {
        name: activeBooking.customerName,
        contact: activeBooking.customerPhone,
      },
      theme: {
        color: "#059669", // emerald-600
      },
    };

    const paymentObject = new (window as any).Razorpay(options);
    paymentObject.open();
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
                        {srv.name} (Starts at ₹{srv.basePrice}) {srv.name.includes('AMC') ? ' - YEARLY PLAN' : ''}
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
                    <h5 className="text-[10px] font-black text-blue-900 uppercase tracking-widest">{selectedService.name.includes('AMC') ? 'Yearly Protection Plan' : 'Service Details'}</h5>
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
          <div id="tracking-dashboard" className="lg:col-span-7 space-y-6">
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
                          <h4 className="text-xl font-black text-slate-900 leading-snug">Pay Token To Dispatch Tech</h4>
                          <p className="text-xs text-slate-600 font-semibold leading-relaxed mt-2">
                            A token amount of ₹99 is required to dispatch the technician. The remaining balance (based on your final repair bill) will be collected after the service.
                          </p>
                          <p className="text-[10px] font-black text-blue-800 uppercase tracking-widest mt-3 bg-white/50 inline-flex items-center px-3 py-1.5 rounded-lg border border-blue-200">
                            <i className="fa-solid fa-tag text-blue-600 mr-1.5"></i>
                            ₹99 Inspection Fee is fully adjusted in final repair bill
                          </p>
                        </div>
                        <button 
                          onClick={handleRazorpayPayment}
                          className="w-full md:w-auto shrink-0 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-black uppercase text-[11px] tracking-widest px-8 py-5 rounded-2xl transition-all shadow-xl shadow-blue-600/30 active:scale-95 flex items-center justify-center gap-3 animate-pulse"
                        >
                          <i className="fa-solid fa-credit-card text-lg"></i>
                          Pay ₹99 Token Now
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 bg-slate-900 text-white rounded-3xl mb-8 relative overflow-hidden">
                      <div className="absolute -right-16 -top-16 w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl"></div>
                      
                      <div className="relative z-10">
                        <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest mb-1">Ranchi Dispatch Link</p>
                        {(() => {
                          const waMessage = `Hi Cyclarix Ranchi! I have just booked a technician and paid the token money. Here are the details:\n\n📝 Booking ID: ${activeBooking.id}\n👤 Name: ${activeBooking.customerName}\n📞 Phone: ${activeBooking.customerPhone}\n🛠️ Service: ${activeBooking.serviceType}\n📍 Address: ${activeBooking.address}\n📅 Time Slot: ${activeBooking.timeSlot}\n\nPlease dispatch a verified technician to my address within 60 minutes!\n\n🔗 Tech Dispatch Link: https://www.cyclarix.in/?tech_id=${activeBooking.id}`;
                          const waLink = `https://wa.me/918340483779?text=${encodeURIComponent(waMessage)}`;
                          return (
                            <div className="space-y-4">
                              <h4 className="text-xl font-bold leading-snug">🎉 Token Paid Successfully!</h4>
                              <p className="text-xs text-slate-300 font-semibold leading-relaxed">
                                Your hyperlocal service ticket is verified. To dispatch our closest technician to your address **within 60 minutes**, click below to send your receipt directly via WhatsApp.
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
                    <div className="flex justify-between items-center text-xs pt-1">
                      <span className="font-bold text-slate-500 uppercase tracking-wider text-[9px]">Estimated Base Fee</span>
                      <span className="font-black text-emerald-600">₹{activeBooking.price}*</span>
                    </div>
                  </div>
                  <p className="text-[8px] font-bold text-slate-400 mt-3 text-right">*Final cost depends on required parts & labor.</p>
                </div>

                {/* Billing Checkout & Payment UI */}
                <div className="border-t border-slate-100 pt-8">
                  {activeBooking.paymentStatus === 'Pending' ? (
                    !activeBooking.tokenPaid ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 text-center">
                        <i className="fa-solid fa-lock text-slate-300 text-4xl mb-4 block"></i>
                        <h4 className="text-slate-500 font-black uppercase text-xs tracking-widest">Awaiting Token Payment</h4>
                        <p className="text-xs text-slate-400 font-semibold mt-2">Please pay the ₹99 token fee using the button above to unlock dispatch.</p>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-3">
                          *Inspection fee is fully adjusted in final repair bill
                        </p>
                      </div>
                    ) : (
                      <div className="bg-amber-50 border border-amber-100 rounded-3xl p-6">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                          <div>
                            <p className="text-[8px] font-black text-amber-800 uppercase tracking-widest">Estimated Remaining Balance</p>
                            <h4 className="text-2xl font-black text-slate-900">₹{activeBooking.price - 99}</h4>
                            <p className="text-[10px] text-slate-500 font-bold mt-1">*Final bill depends on parts & labor</p>
                          </div>
                          <button 
                            onClick={handleRemainingPayment}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest shadow-lg cursor-pointer flex items-center gap-2"
                          >
                            <i className="fa-solid fa-credit-card"></i> Pay Remaining
                          </button>
                        </div>
                        <p className="text-xs font-semibold text-amber-700">Token paid! You can pay the remaining balance digitally via Razorpay.</p>
                      </div>
                    )
                  ) : (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6 mb-6 text-emerald-800">
                      <h4 className="font-bold text-sm mb-1 uppercase tracking-tight"><i className="fa-solid fa-circle-check mr-2 text-emerald-600"></i> Payment Confirmed!</h4>
                      <p className="text-xs font-semibold">Bill amount ₹{activeBooking.price} paid successfully. Thank you for booking with Cyclarix!</p>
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
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    setLoginError('');
                    const cleaned = loginPhone.trim();
                    if (cleaned.length !== 10 || !/^[6-9]/.test(cleaned)) {
                      setLoginError('Please enter a valid 10-digit Indian mobile number.');
                      return;
                    }
                    const foundId = lookupByPhone(cleaned);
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
                      className="w-full bg-gradient-to-r from-blue-900 to-blue-800 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:from-blue-800 hover:to-blue-700 hover:-translate-y-0.5 transition-all duration-300 shadow-lg shadow-blue-900/20 active:scale-95 cursor-pointer flex items-center justify-center gap-3"
                    >
                      <i className="fa-solid fa-right-to-bracket"></i>
                      View My Bookings
                    </button>
                  </form>

                  <div className="mt-6 pt-6 border-t border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 text-center">Have a Booking ID?</p>
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      const searchId = (e.currentTarget.elements.namedItem('searchBookingId') as HTMLInputElement).value.trim();
                      if (searchId) {
                        const found = bookings.find(b => b.id.toLowerCase() === searchId.toLowerCase());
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
                  ₹{sandboxPaymentType === 'token' ? 99 : activeBooking.price - 99}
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
                      onTokenPaymentSuccess(activeBooking.id);
                    }
                    alert('Mock Payment successful! Token money paid.');
                    
                    // Construct pre-filled WhatsApp dispatch text
                    const waMessage = `Hi Cyclarix Ranchi! I have just booked a technician and paid the token money. Here are the details:\n\n📝 Booking ID: ${activeBooking.id}\n👤 Name: ${activeBooking.customerName}\n📞 Phone: ${activeBooking.customerPhone}\n🛠️ Service: ${activeBooking.serviceType}\n📍 Address: ${activeBooking.address}\n📅 Time Slot: ${activeBooking.timeSlot}\n\nPlease dispatch a verified technician to my address within 60 minutes!\n\n🔗 Tech Dispatch Link: https://www.cyclarix.in/?tech_id=${activeBooking.id}`;
                    const waLink = `https://wa.me/918340483779?text=${encodeURIComponent(waMessage)}`;
                    
                    // Auto-redirect to WhatsApp
                    window.open(waLink, '_blank');
                  } else {
                    onCompletePayment(activeBooking.id);
                    alert('Mock Payment successful! Bill is fully paid.');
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
