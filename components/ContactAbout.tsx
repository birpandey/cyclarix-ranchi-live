import React, { useState } from 'react';

export default function ContactAbout() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [lastWaUrl, setLastWaUrl] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = formData.phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setPhoneError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setPhoneError('');
    const waText = `Hi Cyclarix Ranchi! Website Contact Inquiry:\n\n👤 Name: ${formData.name}\n📞 Phone: +91${cleanPhone}\n📧 Email: ${formData.email || 'Not provided'}\n📌 Subject: ${formData.subject}\n💬 Message: ${formData.message}`;
    const waUrl = `https://wa.me/918340483779?text=${encodeURIComponent(waText)}`;
    setLastWaUrl(waUrl);
    window.open(waUrl, '_blank');
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', phone: '', subject: 'General Inquiry', message: '' });
    }, 6000);
  };

  return (
    <div className="min-h-screen pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* About Section */}
        <section className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 p-8 md:p-16 mb-16 overflow-hidden relative">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-50 rounded-full blur-3xl -z-0"></div>
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-50 rounded-full blur-3xl -z-0"></div>
          
          <div className="relative z-10 grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="inline-block px-4 py-1.5 bg-blue-50 text-blue-900 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-6 border border-blue-100">
                Who We Are
              </span>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-8 uppercase tracking-tighter leading-tight">
                Ranchi's Leading <span className="text-blue-900">Hyperlocal Tech</span> & Circular Economy Hub
              </h2>
              <p className="text-slate-600 text-lg mb-6 leading-relaxed font-medium">
                Cyclarix is a pioneering hyperlocal appliance repair, technician booking, refurbishment, and e-waste management service platform based in Ranchi, Jharkhand. We bridge the gap between skilled service professionals and households needing reliable, background-verified help.
              </p>
              <p className="text-slate-600 text-lg mb-8 leading-relaxed font-medium">
                Our vision is to extend the lifetime of electronic goods, reduce digital waste, and organize the local technical services market. Through our rigorous multi-point testing, background checks, and a 60-minute doorstep service commitment, we bring peace of mind to home owners, offices, apartments, and businesses across Ranchi.
              </p>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-10 h-10 bg-blue-900 text-white rounded-xl flex items-center justify-center text-lg mb-4">
                    <i className="fa-solid fa-user-shield"></i>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1 uppercase tracking-tight">100% Verified</h4>
                  <p className="text-xs text-slate-500 font-medium">Background and technical skill verified experts.</p>
                </div>
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-10 h-10 bg-emerald-600 text-white rounded-xl flex items-center justify-center text-lg mb-4">
                    <i className="fa-solid fa-bolt"></i>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm mb-1 uppercase tracking-tight">60 Min Response</h4>
                  <p className="text-xs text-slate-500 font-medium">Hyperlocal technician assigned nearby in Ranchi.</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=800&q=80" 
                alt="Cyclarix Technicians" 
                className="w-full h-[450px] object-cover rounded-[2rem] shadow-lg border border-slate-200"
              />
              <div className="absolute -bottom-6 -right-6 bg-slate-900 text-white p-6 rounded-[2rem] shadow-2xl max-w-xs border border-white/10 hidden sm:block">
                <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2">Our Quality Guarantee</p>
                <p className="text-sm font-bold leading-snug">Every repair comes with a 30-day warranty and certified spare parts support.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Contact Details */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-xl border border-slate-800 relative overflow-hidden">
              <div className="absolute -right-16 -top-16 w-40 h-40 bg-blue-900/40 rounded-full blur-2xl"></div>
              
              <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em] mb-4 block">Get In Touch</span>
              <h3 className="text-3xl font-black uppercase tracking-tighter mb-8">Ranchi HQ</h3>
              
              <div className="space-y-6">

                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center flex-shrink-0 text-xl border border-white/10">
                    <i className="fa-solid fa-envelope-open text-purple-400"></i>
                  </div>
                  <div>
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Email Inquiries</h5>
                    <p className="text-sm font-bold text-slate-200">support@cyclarix.in</p>
                    <p className="text-xs text-slate-500 font-bold">General/B2B: partner@cyclarix.in</p>
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-white/10 mt-8 flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Connect with us</span>
                <div className="flex gap-3">
                  <a href={`https://wa.me/918340483779?text=${encodeURIComponent("Hi Cyclarix Ranchi, I'd like to book a technician.")}`} target="_blank" rel="noreferrer" className="w-10 h-10 bg-white/5 hover:bg-emerald-600 hover:text-white rounded-xl flex items-center justify-center transition-colors border border-white/10 text-slate-400" aria-label="WhatsApp"><i className="fa-brands fa-whatsapp text-lg"></i></a>
                </div>
              </div>
            </div>

            <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-6">
              <h4 className="font-black text-emerald-900 text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                <i className="fa-solid fa-circle-check text-emerald-600"></i> 60-Minute Response Area
              </h4>
              <p className="text-xs font-semibold text-emerald-800 leading-relaxed">
                Currently servicing Ranchi districts including Lalpur, Kanke Road, Doranda, Bariatu, Morabadi, Harmu, Kokar, Hatia, and Pandra.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2 bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-slate-100">
            <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-2">Send Us A Message</h3>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-widest mb-8">We will revert within 2 hours</p>
            
            {submitted ? (
              <div className="bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-8 text-center text-emerald-800 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="w-16 h-16 bg-emerald-600 text-white rounded-full flex items-center justify-center text-3xl mx-auto mb-4 shadow-lg shadow-emerald-600/20">
                  <i className="fa-solid fa-check"></i>
                </div>
                <h4 className="text-xl font-bold uppercase tracking-tight mb-2">Ready to Send on WhatsApp!</h4>
                <p className="text-sm font-semibold max-w-md mx-auto text-emerald-700 mb-4">If WhatsApp did not open automatically, click below to send your inquiry directly to +91 83404 83779.</p>
                {lastWaUrl && (
                  <a href={lastWaUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-black uppercase text-xs tracking-widest">
                    <i className="fa-brands fa-whatsapp text-base"></i> Open WhatsApp Chat
                  </a>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Full Name *</label>
                    <input 
                      required 
                      type="text" 
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Bir Oraon"
                      className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none transition-all font-bold text-slate-800 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Phone Number *</label>
                    <input 
                      required 
                      type="tel" 
                      value={formData.phone}
                      onChange={e => {
                        setPhoneError('');
                        setFormData({ ...formData, phone: e.target.value });
                      }}
                      placeholder="e.g. 9876543210"
                      className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none transition-all font-bold text-slate-800 text-sm"
                    />
                    {phoneError && <p className="text-[10px] font-bold text-red-500 mt-1">{phoneError}</p>}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Email Address</label>
                    <input 
                      type="email" 
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. name@domain.com"
                      className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none transition-all font-bold text-slate-800 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Subject</label>
                    <select 
                      value={formData.subject}
                      onChange={e => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none transition-all font-bold text-slate-800 text-sm cursor-pointer"
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Booking Assistance">Booking Assistance</option>
                      <option value="Refurbished Products">Refurbished Products</option>
                      <option value="Corporate/Partner Program">Corporate Partnerships</option>
                      <option value="E-Waste Disposal">E-Waste Disposal</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Message *</label>
                  <textarea 
                    required 
                    rows={4}
                    value={formData.message}
                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe your requirement here..."
                    className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none transition-all font-bold text-slate-800 text-sm"
                  ></textarea>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-blue-900 text-white py-5 rounded-2xl font-black hover:bg-blue-800 transition-all uppercase tracking-widest text-xs shadow-xl shadow-blue-900/20 active:scale-95 cursor-pointer"
                >
                  Send Inquiry Message
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
