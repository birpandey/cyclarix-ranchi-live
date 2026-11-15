import React, { useState } from 'react';
import { Booking, Technician, EWastePickup } from '../types.ts';

interface AdminDashboardProps {
  bookings: Booking[];
  technicians: Technician[];
  ewastePickups: EWastePickup[];
  onAssignTechnician: (bookingId: string, techId: string) => void;
  onCancelBooking: (bookingId: string) => void;
  onToggleTechnicianAvailability: (techId: string) => void;
  onAddStockItem: (item: any) => void;
  onAddRentalItem: (item: any) => void;
}

export default function AdminDashboard({
  bookings,
  technicians,
  ewastePickups,
  onAssignTechnician,
  onCancelBooking,
  onToggleTechnicianAvailability
}: AdminDashboardProps) {
  const [password, setPassword] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'bookings' | 'technicians' | 'ewaste' | 'heatmap'>('bookings');

  // Heatmap focus area state
  const [heatmapArea, setHeatmapArea] = useState<{ name: string; count: number; category: string } | null>({
    name: 'Lalpur',
    count: 24,
    category: 'AC Repair & Service'
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'cyclarix-admin') {
      setIsAuthorized(true);
      setErrorMsg('');
    } else {
      setErrorMsg('Unauthorized access key.');
    }
  };

  // Calculations
  const totalRevenue = bookings
    .filter(b => b.status === 'Completed')
    .reduce((acc, curr) => acc + curr.price, 0);

  const pendingBookings = bookings.filter(b => b.status === 'Pending');
  const activeBookings = bookings.filter(b => ['Assigned', 'In Transit', 'In Progress'].includes(b.status));
  const completedBookings = bookings.filter(b => b.status === 'Completed');

  // Simulated Weekly chart points
  const weeklyData = [
    { day: 'Mon', count: 8 },
    { day: 'Tue', count: 12 },
    { day: 'Wed', count: 18 },
    { day: 'Thu', count: 15 },
    { day: 'Fri', count: 24 },
    { day: 'Sat', count: 32 },
    { day: 'Sun', count: 28 }
  ];

  const heatMapAreas = [
    { name: 'Lalpur', count: 32, category: 'AC Repair', color: 'bg-red-500', opacity: 'bg-red-500/80' },
    { name: 'Bariatu', count: 22, category: 'Washing Machine', color: 'bg-orange-500', opacity: 'bg-orange-500/70' },
    { name: 'Doranda', count: 18, category: 'RO Filters', color: 'bg-amber-500', opacity: 'bg-amber-500/60' },
    { name: 'Kanke Road', count: 28, category: 'Refrigerator', color: 'bg-red-500', opacity: 'bg-red-500/75' },
    { name: 'Morabadi', count: 14, category: 'Electricians', color: 'bg-amber-500', opacity: 'bg-amber-500/50' },
    { name: 'Harmu', count: 19, category: 'AC Service', color: 'bg-orange-500', opacity: 'bg-orange-500/65' },
    { name: 'Hatia', count: 11, category: 'Microwaves', color: 'bg-yellow-500', opacity: 'bg-yellow-500/40' }
  ];

  if (!isAuthorized) {
    return (
      <div className="fixed inset-0 z-[2000] bg-slate-900/95 backdrop-blur-md flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md p-8 rounded-[2.5rem] shadow-2xl relative border border-slate-100">
          <div className="text-center mb-8">
            <span className="text-2xl font-black text-blue-900 uppercase tracking-tighter">CYCLAR<span className="text-emerald-500">IX</span> ADMIN</span>
            <p className="text-slate-500 text-xs font-black uppercase tracking-widest mt-1">Command Dashboard Access</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Security Passcode</label>
              <input 
                autoFocus 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-xl focus:border-blue-900 outline-none transition-all font-bold" 
                placeholder="Password (e.g. cyclarix-admin)" 
              />
            </div>
            {errorMsg && <p className="text-red-600 text-[10px] font-black uppercase tracking-tight text-center">{errorMsg}</p>}
            <button 
              type="submit" 
              className="w-full bg-blue-900 text-white py-4 rounded-xl font-black hover:bg-blue-800 transition-all uppercase tracking-widest text-xs shadow-xl cursor-pointer"
            >
              Authenticate Portal
            </button>
            <p className="text-slate-400 font-bold text-[9px] uppercase tracking-widest text-center">Protected by Cyclarix Security</p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Admin Dashboard header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Ranchi Command Station</span>
            <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Admin Control Center</h1>
          </div>
          
          <button 
            onClick={() => setIsAuthorized(false)}
            className="bg-white border-2 border-slate-200 hover:bg-slate-50 text-slate-600 font-black px-6 py-2.5 rounded-xl uppercase tracking-widest text-[10px] cursor-pointer"
          >
            Lock Dashboard
          </button>
        </div>

        {/* Analytics Card Deck */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-150 shadow-sm">
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Total Revenue</span>
            <h3 className="text-2xl md:text-3xl font-black text-emerald-600">₹{totalRevenue.toLocaleString()}</h3>
            <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase tracking-tight">Completed Repairs</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-150 shadow-sm">
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Pending Assignments</span>
            <h3 className="text-2xl md:text-3xl font-black text-amber-500">{pendingBookings.length} Bookings</h3>
            <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase tracking-tight">Need allocations</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-150 shadow-sm">
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Active Repairs</span>
            <h3 className="text-2xl md:text-3xl font-black text-blue-900">{activeBookings.length} Live</h3>
            <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase tracking-tight">Engineers on field</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-150 shadow-sm">
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">E-Waste Scheduled</span>
            <h3 className="text-2xl md:text-3xl font-black text-purple-600">{ewastePickups.length} Pickups</h3>
            <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase tracking-tight">Circular economy</p>
          </div>
        </div>

        {/* Charts & Map Grid */}
        <div className="grid lg:grid-cols-12 gap-8 mb-8">
          
          {/* LEFT: Charts Summary */}
          <div className="lg:col-span-4 bg-white p-8 rounded-[2.5rem] border border-slate-150 shadow-sm">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Weekly Repair Density</h3>
            
            {/* Visual Bar chart simulator using CSS */}
            <div className="h-48 flex items-end gap-3 justify-between pb-2 border-b border-slate-150">
              {weeklyData.map(d => (
                <div key={d.day} className="flex flex-col items-center flex-1">
                  <div 
                    className="w-full bg-blue-900 rounded-t-lg transition-all duration-1000 relative group"
                    style={{ height: `${(d.count / 35) * 100}%` }}
                  >
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[8px] font-bold rounded px-1 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {d.count}
                    </span>
                  </div>
                  <span className="text-[9px] font-black text-slate-400 mt-2 block">{d.day}</span>
                </div>
              ))}
            </div>
            
            <div className="mt-6 flex justify-between text-[9px] font-black uppercase text-slate-400">
              <span>Avg: 18.7 Jobs / day</span>
              <span className="text-emerald-600">+14% vs last week</span>
            </div>
          </div>

          {/* RIGHT: Ranchi Map Heatmap */}
          <div className="lg:col-span-8 bg-white p-8 rounded-[2.5rem] border border-slate-150 shadow-sm">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Hyperlocal Service Heatmap</h3>
            
            <div className="grid md:grid-cols-12 gap-8 items-center">
              {/* Heatmap areas list */}
              <div className="md:col-span-5 space-y-3">
                {heatMapAreas.map(area => (
                  <button
                    key={area.name}
                    onClick={() => setHeatmapArea({ name: area.name, count: area.count, category: area.category })}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      heatmapArea?.name === area.name ? 'border-red-500 bg-red-50/10' : 'border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs leading-none">{area.name}</h4>
                      <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase">Top Svc: {area.category}</p>
                    </div>
                    <span className="text-xs font-black text-red-600 bg-red-50 px-2 py-0.5 rounded">{area.count} Bookings</span>
                  </button>
                ))}
              </div>

              {/* Heatmap Area detail card preview */}
              <div className="md:col-span-7 bg-slate-900 p-8 rounded-[2rem] text-white border border-white/5 relative overflow-hidden h-72 flex flex-col justify-between">
                <div className="absolute right-0 bottom-0 w-32 h-32 bg-red-500/10 rounded-full blur-2xl"></div>
                
                <div>
                  <span className="text-[8px] font-black text-red-400 uppercase tracking-widest mb-1 block">Ranchi Hotspot Focus</span>
                  {heatmapArea ? (
                    <div>
                      <h3 className="text-3xl font-black uppercase tracking-tighter mb-4">{heatmapArea.name} District</h3>
                      
                      <div className="space-y-3 text-xs font-semibold text-slate-300">
                        <p><i className="fa-solid fa-circle-radiation text-red-500 mr-2"></i> Density index: <strong className="text-white">EXTREME</strong></p>
                        <p><i className="fa-solid fa-file-invoice text-slate-400 mr-2"></i> Cumulative bookings: <strong className="text-white">{heatmapArea.count}</strong></p>
                        <p><i className="fa-solid fa-screwdriver-wrench text-slate-400 mr-2"></i> Dominant demand: <strong className="text-white">{heatmapArea.category}</strong></p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-slate-400 font-semibold text-xs leading-relaxed mt-4">Select any Ranchi district on the left to see localized repair stats, density patterns, and service details.</p>
                  )}
                </div>
                
                <p className="text-slate-500 font-bold text-[8px] uppercase tracking-widest mt-4">Updated 1 minute ago • Ranchi Network</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Tabs & Listings */}
        <div className="bg-white rounded-[2.5rem] border border-slate-150 overflow-hidden shadow-sm">
          
          {/* Sub Navigation Bar */}
          <div className="bg-slate-900 text-white p-4 flex gap-4 overflow-x-auto">
            {[
              { id: 'bookings', label: 'Repairs & Booking Management', icon: 'fa-screwdriver-wrench' },
              { id: 'technicians', label: 'Technician Resource Registry', icon: 'fa-user-gear' },
              { id: 'ewaste', label: 'Doorstep E-Waste Collection', icon: 'fa-recycle' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  activeSubTab === tab.id ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <i className={`fa-solid ${tab.icon}`}></i> {tab.label}
              </button>
            ))}
          </div>

          <div className="p-8">
            
            {/* SUBTAB: Bookings Control */}
            {activeSubTab === 'bookings' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center flex-wrap gap-4 border-b border-slate-100 pb-4 mb-4">
                  <h3 className="font-black text-slate-900 text-base uppercase tracking-tighter">Active Repair Log Tickets</h3>
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Database Sync: Connected</span>
                </div>

                <div className="grid gap-4">
                  {bookings.map(book => {
                    const matchedTech = book.technicianId 
                      ? technicians.find(t => t.id === book.technicianId) 
                      : null;

                    // Filter online & available technicians for assignment dropdown
                    const availableTechs = technicians.filter(t => t.status === 'Online');

                    return (
                      <div key={book.id} className="p-6 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-slate-300 transition-all">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[8px] font-black bg-slate-900 text-white px-2 py-0.5 rounded tracking-wide uppercase">{book.id}</span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{book.createdAt}</span>
                            <span className={`text-[8px] font-black px-2 py-0.5 rounded-full ${
                              book.status === 'Pending' ? 'bg-amber-100 text-amber-600' :
                              book.status === 'Completed' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-900'
                            }`}>
                              {book.status}
                            </span>
                          </div>
                          
                          <h4 className="font-bold text-slate-950 text-sm leading-snug">{book.serviceType}</h4>
                          <p className="text-xs text-slate-500 font-semibold">
                            Client: <strong className="text-slate-800">{book.customerName}</strong> ({book.customerPhone}) • Address: <strong className="text-slate-800">{book.address}</strong>
                          </p>
                          <p className="text-[10px] text-slate-400 font-bold">Slot: {book.timeSlot}</p>

                          {matchedTech && (
                            <div className="mt-3 flex items-center gap-2 p-2 bg-white rounded-lg border border-slate-200 max-w-xs">
                              <img src={matchedTech.photo} className="w-6 h-6 rounded-md object-cover bg-slate-100" alt="" />
                              <span className="text-[10px] font-bold text-slate-700">Assigned: {matchedTech.name}</span>
                            </div>
                          )}
                        </div>

                        {/* Assignment Panel */}
                        <div className="flex items-center gap-3 shrink-0">
                          {book.status === 'Pending' && (
                            <div className="flex gap-2">
                              <select 
                                id={`assign-${book.id}`}
                                className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 outline-none cursor-pointer"
                              >
                                <option value="">Assign Tech...</option>
                                {availableTechs.map(t => <option key={t.id} value={t.id}>{t.name} ({t.skills[0]})</option>)}
                              </select>
                              <button
                                onClick={() => {
                                  const selectEl = document.getElementById(`assign-${book.id}`) as HTMLSelectElement;
                                  if (selectEl && selectEl.value) {
                                    onAssignTechnician(book.id, selectEl.value);
                                  } else {
                                    alert('Please select a technician to assign.');
                                  }
                                }}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-4 py-2 rounded-lg text-[9px] uppercase tracking-widest cursor-pointer"
                              >
                                Confirm
                              </button>
                            </div>
                          )}

                          {book.status !== 'Completed' && (
                            <button
                              onClick={() => onCancelBooking(book.id)}
                              className="bg-red-50 text-red-600 hover:bg-red-100 font-black px-4 py-2 rounded-lg text-[9px] uppercase tracking-widest cursor-pointer"
                            >
                              Cancel Job
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SUBTAB: Technicians Resource List */}
            {activeSubTab === 'technicians' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
                  <h3 className="font-black text-slate-900 text-base uppercase tracking-tighter">Ranchi Service Professionals</h3>
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Active Fleet: {technicians.length}</span>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {technicians.map(tech => (
                    <div key={tech.id} className="p-5 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <img src={tech.photo} className="w-12 h-12 rounded-xl object-cover bg-slate-200 border border-slate-200" alt="" />
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">{tech.name}</h4>
                          <p className="text-[10px] text-slate-500 font-semibold">{tech.vehicleInfo}</p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-amber-500 text-xs"><i className="fa-solid fa-star"></i></span>
                            <span className="text-[9px] font-black text-slate-700">{tech.rating} Rating</span>
                            <span className={`text-[8px] font-black px-2 py-0.5 rounded-full ${tech.status === 'Online' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}>{tech.status}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Cumulative Earnings</p>
                        <p className="text-lg font-black text-emerald-600">₹{tech.earnings.toLocaleString()}</p>
                        <button
                          onClick={() => onToggleTechnicianAvailability(tech.id)}
                          className="text-[9px] font-black uppercase text-blue-900 hover:text-blue-700 underline mt-2 block cursor-pointer"
                        >
                          Toggle Status
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUBTAB: E-Waste Registry */}
            {activeSubTab === 'ewaste' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
                  <h3 className="font-black text-slate-900 text-base uppercase tracking-tighter">E-waste door step requests</h3>
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Active collection list</span>
                </div>

                {ewastePickups.length > 0 ? (
                  <div className="grid gap-4">
                    {ewastePickups.map(p => (
                      <div key={p.id} className="p-5 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[8px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded uppercase tracking-wider">{p.status}</span>
                            <span className="text-[10px] text-slate-400 font-bold uppercase">ID: {p.id}</span>
                          </div>
                          <h4 className="font-bold text-slate-950 text-xs">{p.customerName} ({p.customerPhone})</h4>
                          <p className="text-[10px] text-slate-500 font-bold mt-1">Scheduled for: {p.date} • Slot: {p.timeSlot}</p>
                          <p className="text-[10px] text-slate-400 font-bold mt-0.5 leading-snug">Address: {p.address}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {p.items.map((i, idx) => (
                              <span key={idx} className="text-[9px] font-black bg-white border border-slate-200 px-2 py-1 rounded text-slate-600">{i.category} x {i.quantity}</span>
                            ))}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Incentive Credit</p>
                          <p className="text-xl font-black text-emerald-600">₹{p.estimatedCashback}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 font-bold text-xs uppercase tracking-wider">No doorstep e-waste pick up requests in current registry database logs.</p>
                )}
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
