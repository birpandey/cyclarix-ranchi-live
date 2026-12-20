import React, { useState, useEffect } from 'react';
import { Booking, EWastePickup } from '../types';
import { updateBooking, updateEWastePickup, fetchBookingById } from '../services/firebase';
import { getBookingTokenAmount, getBookingFinalTotal, calculateSettlement } from '../utils/pricing';

interface TechUpdatePageProps {
  bookingId: string;
  techToken?: string;
  bookings: Booking[];
  ewastePickups?: EWastePickup[];
}

export default function TechUpdatePage({ bookingId, techToken, bookings, ewastePickups = [] }: TechUpdatePageProps) {
  const [loading, setLoading] = useState(false);
  const [fetchingJob, setFetchingJob] = useState(false);
  const [remoteBooking, setRemoteBooking] = useState<Booking | null>(null);
  const [success, setSuccess] = useState(false);
  const [billSavedMsg, setBillSavedMsg] = useState('');
  
  const isEWaste = bookingId.toUpperCase().startsWith('EW');
  const localBooking = isEWaste ? null : bookings.find(b => b.id.toLowerCase() === bookingId.toLowerCase());
  const booking = localBooking || remoteBooking;
  const ewaste = isEWaste ? ewastePickups.find(e => e.id.toLowerCase() === bookingId.toLowerCase()) : null;

  const hasMatchingToken = Boolean(localBooking && (!techToken || localBooking.techToken === techToken));

  useEffect(() => {
    if (isEWaste || hasMatchingToken) return;
    let active = true;
    setFetchingJob(true);
    fetchBookingById(bookingId, techToken).then((found) => {
      if (active) {
        setRemoteBooking(found);
        setFetchingJob(false);
      }
    });
    return () => { active = false; };
  }, [bookingId, techToken, isEWaste, hasMatchingToken]);

  const job: any = isEWaste ? ewaste : booking;

  const [laborInput, setLaborInput] = useState<string>('');
  const [partsInput, setPartsInput] = useState<string>('');

  useEffect(() => {
    if (booking) {
      const currentParts = booking.partsCost ?? 0;
      const currentTotal = getBookingFinalTotal(booking);
      const currentLabor = booking.laborAmount ?? Math.max(0, currentTotal - currentParts);
      setLaborInput(String(currentLabor));
      setPartsInput(String(currentParts));
    }
  }, [booking?.id, booking?.finalPrice, booking?.laborAmount, booking?.partsCost]);

  const parsedLabor = Math.max(0, Number(laborInput) || 0);
  const parsedParts = Math.max(0, Number(partsInput) || 0);
  const settlement = booking ? calculateSettlement(booking, parsedLabor, parsedParts) : null;
  const tokenAmt = booking ? getBookingTokenAmount(booking) : 0;

  const handleSaveFinalBill = async () => {
    if (!booking || !settlement) return;
    setLoading(true);
    setBillSavedMsg('');
    try {
      await updateBooking(booking.id, {
        finalPrice: settlement.totalBill,
        laborAmount: settlement.laborAmount,
        partsCost: settlement.partsCost,
        warrantyActivated: true,
      }, techToken);
      setBillSavedMsg('Final bill logged & 30-day warranty activated.');
    } catch (e) {
      alert('Failed to save final bill. Please try again.');
    }
    setLoading(false);
  };

  const handleMarkCompleted = async () => {
    if (!job) return;
    setLoading(true);
    try {
      if (isEWaste) {
        await updateEWastePickup(job.id, { status: 'Completed' });
      } else {
        await updateBooking(job.id, { status: 'Completed' }, techToken);
      }
      setSuccess(true);
    } catch (e) {
      alert("Failed to update status. Please try again.");
    }
    setLoading(false);
  };

  const handleMarkPaidCash = async () => {
    if (!booking || !settlement) return;
    if (!confirm(`Confirm you collected ₹${settlement.remainingCustomerPayable} from the customer and want to mark this bill as Paid?`)) return;
    
    setLoading(true);
    try {
      await updateBooking(booking.id, {
        finalPrice: settlement.totalBill,
        laborAmount: settlement.laborAmount,
        partsCost: settlement.partsCost,
        paymentMethod: 'Cash',
        paymentStatus: 'Paid',
        warrantyActivated: true,
      }, techToken);
    } catch (e) {
      alert("Failed to update payment status. Please try again.");
    }
    setLoading(false);
  };

  const handleMarkCashbackPaid = async () => {
    if (!ewaste) return;
    if (!confirm('Are you sure you verified the items and paid the cashback?')) return;

    setLoading(true);
    try {
      // Assuming we can mark e-waste as completed or add a paymentStatus if needed.
      // Currently e-waste only has status. We'll mark it as completed.
      await updateEWastePickup(ewaste.id, { status: 'Completed' });
    } catch (e) {
      alert("Failed to update status. Please try again.");
    }
    setLoading(false);
  };

  if (fetchingJob && !job) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl shadow-xl text-center max-w-sm w-full">
          <i className="fa-solid fa-circle-notch fa-spin text-3xl text-blue-900 mb-4"></i>
          <h2 className="text-lg font-black text-slate-900 mb-1">Loading Dispatch Ticket</h2>
          <p className="text-xs text-slate-500">Fetching job details securely...</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl shadow-xl text-center max-w-sm w-full">
          <i className="fa-solid fa-circle-exclamation text-4xl text-red-500 mb-4"></i>
          <h2 className="text-xl font-black text-slate-900 mb-2">Job Not Found</h2>
          <p className="text-sm text-slate-500">The ID in the link is invalid or expired.</p>
        </div>
      </div>
    );
  }

  if (!isEWaste && (!techToken || !booking?.techToken || booking.techToken !== techToken)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl shadow-xl text-center max-w-sm w-full">
          <i className="fa-solid fa-shield-halved text-4xl text-amber-500 mb-4"></i>
          <h2 className="text-xl font-black text-slate-900 mb-2">Unauthorized Dispatch Link</h2>
          <p className="text-sm text-slate-500">Please open the full WhatsApp dispatch link sent by Cyclarix.</p>
        </div>
      </div>
    );
  }

  // Security Measure: Hide details once completed
  if (job.status === 'Completed' || success) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-black text-blue-900 tracking-tighter uppercase">Cyclarix Tech Portal</h1>
        </div>
        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 text-center max-w-sm w-full">
          <i className="fa-solid fa-lock text-5xl text-slate-300 mb-6"></i>
          <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-2">Link Expired</h2>
          <p className="text-sm font-semibold text-slate-500 mb-6 leading-relaxed">This job has already been marked as <span className="text-emerald-600 font-black">COMPLETED</span>. For customer privacy, this magic link is now disabled.</p>
          <div className="bg-emerald-50 text-emerald-800 p-4 rounded-2xl flex items-center justify-center gap-3">
             <i className="fa-solid fa-circle-check text-xl text-emerald-500"></i>
             <span className="font-black text-xs uppercase tracking-widest">Job Done</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 flex flex-col items-center">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-black text-blue-900 tracking-tighter uppercase">Cyclarix Tech Portal</h1>
        <p className="text-xs font-bold text-slate-500 tracking-widest uppercase mt-1">Field Dispatch Hub</p>
      </div>

      <div className="bg-white w-full max-w-md p-6 sm:p-8 rounded-[2.5rem] shadow-xl border border-slate-100">
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Assigned Job</span>
            <h2 className="text-xl font-black text-slate-900">{job.id}</h2>
          </div>
          <span className={`text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-wider ${
            job.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
          }`}>
            {job.status}
          </span>
        </div>

        <div className="space-y-4 mb-8">
          <div className="bg-slate-50 p-4 rounded-2xl">
            <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Service Type</span>
            <p className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <i className="fa-solid fa-wrench text-blue-600"></i> {isEWaste ? 'E-Waste Pickup' : job.serviceType}
            </p>
          </div>
          
          <div className="bg-slate-50 p-4 rounded-2xl">
            <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Customer Details</span>
            <p className="font-bold text-slate-800 text-sm">{job.customerName}</p>
            <p className="font-bold text-slate-800 text-sm flex items-center gap-2 mt-1">
              <i className="fa-solid fa-phone text-emerald-600"></i> {job.customerPhone}
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl">
            <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Service Address</span>
            <p className="font-bold text-slate-800 text-sm flex items-start gap-2">
              <i className="fa-solid fa-location-dot text-red-500 mt-0.5"></i> 
              <span className="leading-snug">{job.address}</span>
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl">
            <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Scheduled Slot</span>
            <p className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <i className="fa-solid fa-calendar-check text-blue-600"></i> {isEWaste ? `${job.date} • ${job.timeSlot}` : job.timeSlot}
            </p>
          </div>

          {isEWaste && ewaste && (
            <div className="bg-slate-50 p-4 rounded-2xl">
              <span className="text-[9px] font-bold text-slate-400 uppercase block mb-2">Items for Pickup</span>
              <div className="flex flex-col gap-2">
                {ewaste.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs font-bold text-slate-700">
                    <span>{item.category}</span>
                    <span className="bg-white border border-slate-200 px-2 py-0.5 rounded">x{item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isEWaste && booking && settlement && (
            <div className="bg-slate-50 p-4 rounded-2xl border-2 border-emerald-100 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-bold text-slate-400 uppercase">Billing & 80:20 Settlement</span>
                <span className={`text-[10px] font-black px-2 py-1 rounded uppercase tracking-wider ${
                  booking.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                }`}>
                  {booking.paymentStatus}
                </span>
              </div>

              {/* Log Labor & Spare Parts */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase block mb-1">Labor / Service (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={laborInput}
                    onChange={(e) => setLaborInput(e.target.value)}
                    disabled={booking.paymentStatus === 'Paid'}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-900 outline-none focus:border-blue-600 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-500 uppercase block mb-1">Spare Parts (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={partsInput}
                    onChange={(e) => setPartsInput(e.target.value)}
                    disabled={booking.paymentStatus === 'Paid'}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-900 outline-none focus:border-blue-600 disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-200 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-600">Total Customer Bill:</span>
                  <span className="font-black text-slate-900">₹{settlement.totalBill}</span>
                </div>
                {booking.tokenPaid && (
                  <div className="flex justify-between items-center text-emerald-600">
                    <span className="font-bold">Token Already Paid:</span>
                    <span className="font-black">-₹{tokenAmt}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-600">Tech Share (80% Labor + Parts):</span>
                  <span className="font-black text-blue-900">₹{settlement.techShare}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-600">Cyclarix Cut (20% Labor):</span>
                  <span className="font-black text-slate-800">₹{settlement.cyclarixShare}</span>
                </div>
                <div className="flex justify-between items-center pt-1.5 border-t border-slate-200">
                  <span className="font-bold text-slate-700">9 PM UPI Net Settlement:</span>
                  <span className={`font-black ${settlement.netTechToCyclarix > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {settlement.netTechToCyclarix > 0
                      ? `Tech sends ₹${settlement.netTechToCyclarix}`
                      : settlement.netTechToCyclarix < 0
                        ? `Cyclarix sends ₹${Math.abs(settlement.netTechToCyclarix)}`
                        : 'Even (₹0)'}
                  </span>
                </div>
              </div>

              {booking.paymentStatus === 'Pending' && (
                <div className="space-y-2.5 pt-2 border-t border-emerald-100">
                  <button
                    onClick={handleSaveFinalBill}
                    disabled={loading}
                    className="w-full bg-blue-50 hover:bg-blue-100 text-blue-900 disabled:opacity-50 font-black uppercase text-[10px] tracking-widest px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <i className="fa-solid fa-file-invoice"></i>
                    Log Final Bill & Activate Warranty
                  </button>
                  {billSavedMsg && (
                    <p className="text-[10px] font-bold text-emerald-700 text-center">{billSavedMsg}</p>
                  )}
                  <p className="text-xs font-black text-slate-800 pt-1">
                    Customer To Pay Remaining: <span className="text-red-600">₹{settlement.remainingCustomerPayable}</span>
                  </p>
                  <button
                    onClick={handleMarkPaidCash}
                    disabled={loading}
                    className="w-full bg-emerald-100 hover:bg-emerald-200 text-emerald-800 disabled:opacity-50 font-black uppercase text-[10px] tracking-widest px-4 py-3 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <i className="fa-solid fa-money-bill-wave"></i>
                    Collect Cash & Mark Paid
                  </button>
                </div>
              )}
            </div>
          )}

          {isEWaste && ewaste && (
            <div className="bg-slate-50 p-4 rounded-2xl border-2 border-emerald-100">
              <span className="text-[9px] font-bold text-slate-400 uppercase block mb-2">Payout Details</span>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-slate-600">Est. Cashback:</span>
                <span className="text-sm font-black text-emerald-600">₹{ewaste.estimatedCashback}</span>
              </div>
              <div className="mt-4 pt-4 border-t border-emerald-100">
                <button
                  onClick={handleMarkCashbackPaid}
                  disabled={loading}
                  className="w-full bg-emerald-100 hover:bg-emerald-200 text-emerald-800 disabled:opacity-50 font-black uppercase text-[10px] tracking-widest px-4 py-3 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-money-bill-wave"></i>
                  Verify Items & Complete Pickup
                </button>
              </div>
            </div>
          )}

        </div>

        {!isEWaste && (
          <button
            onClick={handleMarkCompleted}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-black uppercase text-sm tracking-widest px-6 py-4 rounded-2xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-3"
          >
            {loading ? (
              <i className="fa-solid fa-circle-notch fa-spin"></i>
            ) : (
              <i className="fa-solid fa-check-double"></i>
            )}
            {loading ? 'Updating...' : 'Mark Job as Completed'}
          </button>
        )}
      </div>
    </div>
  );
}
