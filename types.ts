export interface Product {
  id: string;
  name: string;
  category: 'Home Appliances' | 'Laptops & PCs' | 'Printers & Office';
  description: string;
  priceRange: string;
  image: string;
  grades: ('A' | 'B' | 'C')[];
}

export interface StockItem {
  id: string;
  modelName: string;
  brand: string;
  category: string;
  grade: 'A' | 'B' | 'C';
  price: number;
  quantity: number;
  location: string;
  image: string;
  status: 'In Stock' | 'Out of Stock';
  visibility: 'Show' | 'Hide';
  lastUpdated: string;
  specs: string[];
  conditionNotes?: string;
}

export interface RentalItem {
  id: string;
  name: string;
  category: string;
  monthlyRent: number;
  deposit: number;
  minPeriod: string;
  quantity: number;
  image: string;
}

export interface Booking {
  id: string;
  customerName: string;
  customerPhone: string;
  address: string;
  serviceType: string;
  timeSlot: string;
  technicianId?: string;
  status: 'Pending' | 'Assigned' | 'In Transit' | 'In Progress' | 'Completed' | 'Cancelled';
  paymentMethod?: 'UPI' | 'Cash' | 'Card';
  paymentStatus: 'Pending' | 'Paid';
  price: number;
  finalPrice?: number;
  laborAmount?: number;
  partsCost?: number;
  tokenPaid?: boolean;
  tokenAmount?: number;
  warrantyActivated?: boolean;
  settlementStatus?: 'Pending' | 'Settled';
  rating?: number;
  review?: string;
  createdAt: string;
  notes?: string;
  techToken?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
}


export interface EWastePickup {
  id: string;
  customerName: string;
  customerPhone: string;
  address: string;
  items: { category: string; quantity: number }[];
  date: string;
  timeSlot: string;
  estimatedCashback: number;
  status: 'Scheduled' | 'Picked Up' | 'Completed';
  createdAt: string;
}

export interface Technician {
  id: string;
  name: string;
  skills: string[];
  lat: number;
  lng: number;
  photo: string;
  vehicleInfo: string;
  status: 'Online' | 'Offline';
  earnings: number;
  rating: number;
}

