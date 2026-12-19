import { Booking } from '../types.ts';

export interface ServiceCatalogItem {
  name: string;
  basePrice: number;
  tokenAmount: number;
  icon: string;
  desc: string;
  homeDesc?: string;
  color?: string;
}

/**
 * Category-matched tokens aligned with an 80:20 labor split:
 * - ₹49 for ₹199–₹299 base services
 * - ₹79 for ₹349–₹399 base services
 * - ₹99 for ₹449–₹499 base services
 */
export function getTokenForPrice(basePrice: number): number {
  if (basePrice <= 299) return 49;
  if (basePrice <= 399) return 79;
  return 99;
}

export const SERVICES_CATALOG: ServiceCatalogItem[] = [
  {
    name: 'AC Inspection & Repair in Ranchi',
    basePrice: 499,
    tokenAmount: 99,
    icon: 'fa-snowflake',
    color: 'text-sky-500',
    desc: 'Professional AC repair, gas filling, cooling issue diagnosis, and doorstep AC servicing by verified technicians in Ranchi.',
    homeDesc: 'Professional AC repair, gas filling & cooling diagnosis',
  },
  {
    name: 'Refrigerator Inspection & Repair',
    basePrice: 299,
    tokenAmount: 49,
    icon: 'fa-snowflake',
    color: 'text-indigo-500',
    desc: 'Fast refrigerator repair services for cooling issues, gas leakage, compressor faults, and electrical problems.',
    homeDesc: 'Cooling issues, gas leakage & compressor faults',
  },
  {
    name: 'Washing Machine Inspection & Repair',
    basePrice: 399,
    tokenAmount: 79,
    icon: 'fa-soap',
    color: 'text-emerald-500',
    desc: 'Doorstep washing machine repair services for semi-automatic and fully automatic machines.',
    homeDesc: 'Doorstep repair for semi/fully automatic machines',
  },
  {
    name: 'RO Service & Inspection',
    basePrice: 349,
    tokenAmount: 79,
    icon: 'fa-filter',
    color: 'text-cyan-500',
    desc: 'Affordable RO installation, filter replacement, and water purifier repair services.',
    homeDesc: 'RO installation, filter replacement & repair',
  },
  {
    name: 'TV Inspection & Repair',
    basePrice: 399,
    tokenAmount: 79,
    icon: 'fa-tv',
    color: 'text-blue-500',
    desc: 'LED/Smart TV screen issues, motherboard repair, sound fixes',
    homeDesc: 'LED/Smart TV screen & motherboard fix',
  },
  {
    name: 'Electrician Services',
    basePrice: 199,
    tokenAmount: 49,
    icon: 'fa-bolt',
    color: 'text-amber-500',
    desc: 'Trusted electrician services for homes, offices, wiring, fan repair, switchboards, and appliance installation.',
    homeDesc: 'Wiring, fan repair, switchboards & installation',
  },
  {
    name: 'Microwave Inspection & Repair',
    basePrice: 249,
    tokenAmount: 49,
    icon: 'fa-microchip',
    color: 'text-purple-500',
    desc: 'Heating fail diagnostics, turntable motor repair, touch pad fixes',
    homeDesc: 'Touch pad & magnetron overhaul',
  },
  {
    name: 'Appliance Installation',
    basePrice: 449,
    tokenAmount: 99,
    icon: 'fa-screwdriver-wrench',
    color: 'text-rose-500',
    desc: 'Secure wall mounting, plumbing alignment, electrical check',
    homeDesc: 'Safe wall mount & plumbing alignment',
  },
];

export function getBookingTokenAmount(booking: Pick<Booking, 'price' | 'tokenAmount'>): number {
  if (typeof booking.tokenAmount === 'number' && booking.tokenAmount > 0) {
    return booking.tokenAmount;
  }
  return getTokenForPrice(booking.price);
}

export function getBookingFinalTotal(booking: Pick<Booking, 'price' | 'finalPrice'>): number {
  if (typeof booking.finalPrice === 'number' && booking.finalPrice > 0) {
    return booking.finalPrice;
  }
  return booking.price;
}

export interface SettlementBreakdown {
  laborAmount: number;
  partsCost: number;
  totalBill: number;
  tokenPaidAmount: number;
  remainingCustomerPayable: number;
  techShare: number;
  cyclarixShare: number;
  /** Positive = Tech owes Cyclarix; Negative = Cyclarix owes Tech */
  netTechToCyclarix: number;
}

/**
 * Computes the 80:20 labor settlement breakdown for a booking.
 * 80% of labor + 100% of transparent spare parts go to the technician;
 * 20% of labor goes to Cyclarix.
 */
export function calculateSettlement(
  booking: Pick<Booking, 'price' | 'finalPrice' | 'laborAmount' | 'partsCost' | 'tokenPaid' | 'tokenAmount'>,
  overrideLabor?: number,
  overrideParts?: number
): SettlementBreakdown {
  const totalFallback = getBookingFinalTotal(booking);
  const partsCost = Math.max(0, overrideParts ?? booking.partsCost ?? 0);
  const laborAmount = Math.max(0, overrideLabor ?? booking.laborAmount ?? (totalFallback - partsCost));
  const totalBill = laborAmount + partsCost;

  const tokenAmt = getBookingTokenAmount(booking);
  const tokenPaidAmount = booking.tokenPaid ? tokenAmt : 0;
  const remainingCustomerPayable = Math.max(0, totalBill - tokenPaidAmount);

  const cyclarixShare = Math.round(laborAmount * 0.2 * 100) / 100;
  const techShare = Math.round((laborAmount * 0.8 + partsCost) * 100) / 100;
  const netTechToCyclarix = Math.round((cyclarixShare - tokenPaidAmount) * 100) / 100;

  return {
    laborAmount,
    partsCost,
    totalBill,
    tokenPaidAmount,
    remainingCustomerPayable,
    techShare,
    cyclarixShare,
    netTechToCyclarix,
  };
}

export function buildTechDispatchUrl(bookingId: string, techToken?: string): string {
  const origin = typeof window !== 'undefined' && window.location?.origin
    ? window.location.origin
    : 'https://cyclarix.in';
  const tokenParam = techToken ? `&token=${encodeURIComponent(techToken)}` : '';
  return `${origin}/?tech_id=${encodeURIComponent(bookingId)}${tokenParam}`;
}

export function buildWhatsAppDispatchLink(booking: Booking): string {
  const tokenAmt = getBookingTokenAmount(booking);
  const dispatchUrl = buildTechDispatchUrl(booking.id, booking.techToken);
  const waMessage =
    `Hi Cyclarix Ranchi! I have booked a verified technician and paid the ₹${tokenAmt} token.\n\n` +
    `📝 Booking ID: ${booking.id}\n` +
    `👤 Name: ${booking.customerName}\n` +
    `📞 Phone: ${booking.customerPhone}\n` +
    `🛠️ Service: ${booking.serviceType}\n` +
    `📍 Address: ${booking.address}\n` +
    `📅 Time Slot: ${booking.timeSlot}\n` +
    `💳 Token Paid: ₹${tokenAmt} (adjusted in final bill)\n` +
    `🛡️ 30-Day Service Warranty activates once final bill is logged on Cyclarix.\n\n` +
    `Please dispatch a verified technician within 60 minutes!\n\n` +
    `🔗 Tech Dispatch Link: ${dispatchUrl}`;

  return `https://wa.me/918340483779?text=${encodeURIComponent(waMessage)}`;
}
