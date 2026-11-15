import React, { useState, useEffect } from 'react';
import { Technician, Booking } from '../types.ts';

interface TechnicianPanelProps {
  technicians: Technician[];
  bookings: Booking[];
  onToggleStatus: (techId: string) => void;
  onUpdateJobStatus: (bookingId: string, status: Booking['status'], notes?: string) => void;
  onUpdateTechCoordinate: (techId: string, lat: number, lng: number) => void;
  onAddEarnings: (techId: string, amount: number) => void;
}

export default function TechnicianPanel({
  technicians,
  bookings,
  onToggleStatus,
  onUpdateJobStatus,
  onUpdateTechCoordinate,
  onAddEarnings
}: TechnicianPanelProps) {
  const [selectedTechId, setSelectedTechId] = useState<string>(technicians[0]?.id || '');
  const [transitInterval, setTransitInterval] = useState<number | null>(null);

  const activeTech = technicians.find(t => t.id === selectedTechId);

  // Find incoming jobs assigned to this technician
  const assignedJobs = bookings.filter(b => b.technicianId === selectedTechId);
  const activeJob = assignedJobs.find(b => ['Assigned', 'In Transit', 'In Progress'].includes(b.status));
  const pendingInvite = assignedJobs.find(b => b.status === 'Assigned');

  // Map coordinate movement simulation
  useEffect(() => {
    if (activeJob && activeJob.status === 'In Transit' && activeTech) {
      const targetLat = 40; // Simulated customer coords
      const targetLng = 70; 

      const interval = window.setInterval(() => {
        let currentLat = activeTech.lat;
        let currentLng = activeTech.lng;

        const diffLat = targetLat - currentLat;
        const diffLng = targetLng - currentLng;

        if (Math.abs(diffLat) < 3 && Math.abs(diffLng) < 3) {
          onUpdateTechCoordinate(activeTech.id, targetLat, targetLng);
          onUpdateJobStatus(activeJob.id, 'In Progress');
          clearInterval(interval);
          setTransitInterval(null);
          alert(`${activeTech.name} has arrived at the Ranchi service address! Status is now Work In Progress.`);
        } else {
          const stepLat = diffLat > 0 ? Math.min(diffLat, 6) : Math.max(diffLat, -6);
          const stepLng = diffLng > 0 ? Math.min(diffLng, 6) : Math.max(diffLng, -6);
          onUpdateTechCoordinate(activeTech.id, currentLat + stepLat, currentLng + stepLng);
        }
      }, 1000);

      setTransitInterval(interval);
      return () => {
        clearInterval(interval);
      };
    }
  }, [activeJob?.status, activeTech?.id]);

  if (!activeTech) {
    return <div className="pt-28 text-center font-bold text-slate-500">No technicians configured.</div>;
  }

  const handleAcceptJob = (jobId: string) => {
    onUpdateJobStatus(jobId, 'In Transit');
  };

  const handleRejectJob = (jobId: string) => {
    onUpdateJobStatus(jobId, 'Pending'); // Release back
  };

  const handleCompleteJob = (jobId: string) => {
    const partsVal = prompt('Enter additional spare parts cost (₹), or leave empty (0):', '0');
    const finalParts = parseInt(partsVal || '0') || 0;
    
    // Add job base cost + spare parts to earnings
    const basePrice = activeJob ? activeJob.price : 400;
    onAddEarnings(activeTech.id, basePrice + finalParts);
    onUpdateJobStatus(jobId, 'Completed', `Service finished successfully. Parts: ₹${finalParts}`);
  };

  return (
    <div className="bg-slate-50 min-h-screen pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Switcher Header */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-md mb-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Simulation Panel Only</span>
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Technician Profile Simulator</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest shrink-0">Log in as:</label>
            <select 
              value={selectedTechId} 
              onChange={e => setSelectedTechId(e.target.value)}
              className="px-4 py-2.5 bg-slate-50 border-2 border-slate-100 rounded-xl text-xs font-bold text-slate-700 outline-none cursor-pointer focus:border-blue-900"
            >
              {technicians.map(t => <option key={t.id} value={t.id}>{t.name} ({t.skills[0]})</option>)}
            </select>
          </div>
        </div>

        {/* Profile Card & Active Job Grid */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Stats Panel */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Main Stats Card */}
            <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-xl border border-slate-800 relative overflow-hidden">
              <div className="absolute right-0 top-0 w-28 h-28 bg-emerald-500/10 rounded-full blur-xl"></div>
              
              <div className="flex items-center gap-4 mb-6">
                <img src={activeTech.photo} alt={activeTech.name} className="w-16 h-16 rounded-2xl object-cover bg-slate-800 border border-white/10" />
                <div>
                  <h3 className="text-lg font-black uppercase tracking-tight">{activeTech.name}</h3>
                  <p className="text-xs text-slate-400 font-semibold">{activeTech.vehicleInfo}</p>
                </div>
              </div>

              {/* Online Toggle */}
              <div className="flex justify-between items-center bg-white/5 border border-white/10 p-4 rounded-2xl mb-6">
                <div>
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">Availability Radar</span>
                  <span className={`text-xs font-bold ${activeTech.status === 'Online' ? 'text-emerald-400' : 'text-slate-400'}`}>{activeTech.status}</span>
                </div>
                <button 
                  onClick={() => onToggleStatus(activeTech.id)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 focus:outline-none cursor-pointer ${
                    activeTech.status === 'Online' ? 'bg-emerald-500' : 'bg-slate-700'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform duration-300 ${
                    activeTech.status === 'Online' ? 'translate-x-6' : 'translate-x-0'
                  }`}></div>
                </button>
              </div>

              {/* Stats Sheet */}
              <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-6 text-center">
                <div>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Today's Earnings</p>
                  <h4 className="text-2xl font-black text-emerald-400">₹{activeTech.earnings.toLocaleString()}</h4>
                </div>
                <div>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Expert Rating</p>
                  <h4 className="text-2xl font-black text-amber-400 flex items-center justify-center gap-1">
                    {activeTech.rating} <span className="text-sm text-slate-400 font-bold"><i className="fa-solid fa-star"></i></span>
                  </h4>
                </div>
              </div>
            </div>

            {/* Service Skills Tag Cloud */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Certified Skill Tags</h4>
              <div className="flex flex-wrap gap-2">
                {activeTech.skills.map(skill => (
                  <span key={skill} className="px-3 py-1 bg-blue-50 text-[9px] font-black text-blue-900 rounded-xl uppercase tracking-wider">{skill}</span>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Jobs list & tracking */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Incoming job invite overlay */}
            {pendingInvite && (
              <div className="bg-amber-50 border-2 border-amber-300 p-8 rounded-[2.5rem] shadow-xl text-slate-900 animate-pulse relative overflow-hidden">
                <span className="text-[8px] font-black bg-amber-200 text-amber-900 px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block">
                  🚨 New Job Request Allocated
                </span>
                
                <h3 className="text-2xl font-black uppercase tracking-tighter mb-2">Doorstep Service Invite</h3>
                <p className="text-sm font-semibold text-slate-600 mb-6">
                  You are requested to fulfill <strong className="text-slate-900">{pendingInvite.serviceType}</strong> at Ranchi address: <strong className="text-slate-950">{pendingInvite.address}</strong>.
                </p>

                <div className="flex gap-4">
                  <button 
                    onClick={() => handleAcceptJob(pendingInvite.id)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs shadow-lg shadow-emerald-700/20 cursor-pointer"
                  >
                    Accept & Transit
                  </button>
                  <button 
                    onClick={() => handleRejectJob(pendingInvite.id)}
                    className="flex-1 bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-600 font-black py-4 rounded-2xl uppercase tracking-widest text-xs cursor-pointer"
                  >
                    Decline Request
                  </button>
                </div>
              </div>
            )}

            {/* Active Job tracker in Technician Panel */}
            {activeJob ? (
              <div className="bg-white p-8 md:p-12 rounded-[2.5rem] border border-slate-100 shadow-xl space-y-8">
                <div className="flex justify-between items-center border-b border-slate-100 pb-6 flex-wrap gap-4">
                  <div>
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">Active Service Docket</span>
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Ticket ID: {activeJob.id}</h3>
                  </div>
                  <div>
                    <span className="text-xs font-black bg-blue-50 text-blue-900 px-3 py-1 rounded-full uppercase tracking-wider">{activeJob.status}</span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4 text-xs font-semibold text-slate-600">
                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Customer Details</p>
                      <h4 className="text-slate-950 font-bold text-base mt-1">{activeJob.customerName}</h4>
                      <p className="text-xs text-slate-500 font-bold">{activeJob.customerPhone}</p>
                    </div>

                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Destination Address</p>
                      <p className="text-slate-900 font-bold text-xs mt-1">{activeJob.address}</p>
                    </div>

                    <div>
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Fulfillment Service</p>
                      <p className="text-slate-900 font-black text-sm mt-1">{activeJob.serviceType} (Base Fee: ₹{activeJob.price})</p>
                    </div>
                  </div>

                  {/* Actions depending on state */}
                  <div className="flex flex-col justify-center gap-4 bg-slate-50 p-6 rounded-3xl border border-slate-100">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest text-center mb-2">Transit Dashboard Control</p>
                    
                    {activeJob.status === 'Assigned' && (
                      <button 
                        onClick={() => onUpdateJobStatus(activeJob.id, 'In Transit')}
                        className="w-full bg-blue-950 text-white font-black py-4 rounded-xl uppercase tracking-widest text-xs hover:bg-blue-900 shadow-md cursor-pointer"
                      >
                        Initiate Splendor Transit
                      </button>
                    )}

                    {activeJob.status === 'In Transit' && (
                      <div className="text-center space-y-4">
                        <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-emerald-600 animate-spin mx-auto"></div>
                        <p className="text-xs text-slate-500 font-bold">Simulating transit coordinates movement on live map...</p>
                        <button 
                          onClick={() => {
                            onUpdateTechCoordinate(activeTech.id, 40, 70); // Move directly to customer
                            onUpdateJobStatus(activeJob.id, 'In Progress');
                          }}
                          className="w-full bg-white text-slate-700 border border-slate-200 font-black py-2.5 rounded-xl uppercase tracking-widest text-[9px] hover:bg-slate-50 cursor-pointer"
                        >
                          Skip Transit Simulation (Instant Arrive)
                        </button>
                      </div>
                    )}

                    {activeJob.status === 'In Progress' && (
                      <button 
                        onClick={() => handleCompleteJob(activeJob.id)}
                        className="w-full bg-emerald-600 text-white font-black py-4 rounded-xl uppercase tracking-widest text-xs hover:bg-emerald-700 shadow-lg cursor-pointer"
                      >
                        Declare Diagnostics Completed
                      </button>
                    )}

                    {activeJob.status === 'Completed' && (
                      <div className="text-center text-emerald-800 p-4">
                        <i className="fa-solid fa-square-check text-2xl text-emerald-600 mb-2 block"></i>
                        <h5 className="font-bold text-xs uppercase tracking-tight">Order Fulfilled</h5>
                        <p className="text-[10px] text-slate-400 font-semibold mt-1">Awaiting client digital payment clearance.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* SVG map tracking in technician panel */}
                {activeJob.status === 'In Transit' && (
                  <div className="border border-slate-200 rounded-3xl overflow-hidden shadow-inner">
                    <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs font-black text-slate-500 uppercase tracking-widest">
                      <span><i className="fa-solid fa-location-arrow text-emerald-600 mr-2"></i> Ranchi Navigation Grid</span>
                      <span className="text-blue-900">Moving...</span>
                    </div>
                    
                    {/* SVG Map grid */}
                    <div className="h-48 bg-slate-100 relative">
                      <svg className="w-full h-full text-slate-200" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <line x1="10" y1="0" x2="10" y2="100" stroke="#fff" strokeWidth="2" />
                        <line x1="50" y1="0" x2="50" y2="100" stroke="#fff" strokeWidth="3" />
                        <line x1="90" y1="0" x2="90" y2="100" stroke="#fff" strokeWidth="2" />
                        <line x1="0" y1="30" x2="100" y2="30" stroke="#fff" strokeWidth="2" />
                        <line x1="0" y1="70" x2="100" y2="70" stroke="#fff" strokeWidth="3" />
                      </svg>
                      
                      {/* Customer location */}
                      <div className="absolute left-[70%] top-[40%] -translate-x-1/2 -translate-y-1/2">
                        <div className="w-5 h-5 bg-blue-900 rounded-full flex items-center justify-center text-white text-[8px] shadow border border-white">
                          <i className="fa-solid fa-house"></i>
                        </div>
                      </div>

                      {/* Tech moving */}
                      <div 
                        className="absolute flex flex-col items-center transition-all duration-1000 ease-out" 
                        style={{ left: `${activeTech.lng}%`, top: `${activeTech.lat}%` }}
                      >
                        <div className="w-7 h-7 bg-emerald-600 rounded-full flex items-center justify-center text-white text-[10px] shadow border border-white">
                          <i className="fa-solid fa-motorcycle text-[8px]"></i>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-[2.5rem] border border-slate-150 p-12 text-center py-24 shadow-sm">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 text-2xl mx-auto mb-6">
                  <i className="fa-solid fa-briefcase"></i>
                </div>
                <h3 className="font-black text-slate-700 uppercase tracking-tight text-lg mb-1">System Standby Active</h3>
                <p className="text-slate-400 text-xs max-w-sm mx-auto">No job orders assigned. Toggle availability switch to receive Ranchi appliance service tickets.</p>
              </div>
            )}

            {/* Historical Job logs */}
            <div className="bg-white p-8 md:p-12 rounded-[2.5rem] border border-slate-150 shadow-sm">
              <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter mb-6">Fulfillment Log History</h3>
              {assignedJobs.filter(b => b.status === 'Completed').length > 0 ? (
                <div className="space-y-4">
                  {assignedJobs.filter(b => b.status === 'Completed').map(job => (
                    <div key={job.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[8px] font-black bg-slate-200 text-slate-600 px-2 py-0.5 rounded uppercase tracking-wider">{job.id}</span>
                          <span className="text-[10px] text-slate-400 font-bold">{job.createdAt}</span>
                        </div>
                        <h4 className="font-bold text-slate-950 text-xs">{job.serviceType}</h4>
                        <p className="text-[10px] text-slate-500 font-medium">Customer: {job.customerName} • {job.address}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-emerald-600">+₹{job.price}</span>
                        <p className="text-[8px] text-slate-400 uppercase font-black tracking-widest">{job.paymentStatus}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">No completed orders registered in database logs.</p>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
