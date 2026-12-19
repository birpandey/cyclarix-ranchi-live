/// <reference types="vite/client" />
import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  addDoc,
  getDocs, 
  updateDoc, 
  onSnapshot, 
  query, 
  orderBy,
  writeBatch
} from 'firebase/firestore';
import { Booking, EWastePickup, StockItem, RentalItem } from '../types.ts';
import { STOCK_ITEMS as SEED_STOCK, RENTAL_ITEMS as SEED_RENTAL } from '../constants.tsx';

// ----------------------------------------------------
// 1. Firebase Config & Validation Checking
// ----------------------------------------------------
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Check if credentials are valid and NOT placeholder template values
const isFirebaseConfigValid = 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== 'PLACEHOLDER_FIREBASE_API_KEY' &&
  firebaseConfig.projectId && 
  firebaseConfig.projectId !== 'PLACEHOLDER_FIREBASE_PROJECT_ID';

let db: any = null;

if (isFirebaseConfigValid) {
  try {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app);
    console.info('🔥 Cyclarix: Firebase Firestore initialized successfully.');
  } catch (error) {
    console.error('⚠️ Cyclarix: Failed to initialize Firebase app:', error);
  }
} else {
  console.warn('⚡ Cyclarix: No valid Firebase environment keys found. Running in high-fidelity sandbox database mode.');
}


const initialBookings: Booking[] = [];

const initialEWaste: EWastePickup[] = [
  {
    id: 'EW001',
    customerName: 'Suresh Mundu',
    customerPhone: '+91 99313 45678',
    address: 'Tech Plaza, Lalpur, Ranchi',
    items: [{ category: 'Laptops & PCs', quantity: 2 }],
    date: '2026-05-22',
    timeSlot: '09:00 AM - 12:00 PM',
    estimatedCashback: 1600,
    status: 'Scheduled',
    createdAt: '2026-05-20'
  }
];

// Load fallback database from localStorage on startup
const getLocalFallbackBookings = (): Booking[] => {
  try {
    const raw = localStorage.getItem('cyclarix_fallback_bookings');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveLocalFallbackBooking = (booking: Booking) => {
  try {
    const bookings = getLocalFallbackBookings();
    const idx = bookings.findIndex(b => b.id === booking.id);
    if (idx >= 0) {
      bookings[idx] = { ...bookings[idx], ...booking };
    } else {
      bookings.unshift(booking);
    }
    localStorage.setItem('cyclarix_fallback_bookings', JSON.stringify(bookings));
  } catch (e) {
    console.error("Local storage save failed:", e);
  }
};

const updateLocalFallbackBooking = (bookingId: string, updates: Partial<Booking>) => {
  try {
    const bookings = getLocalFallbackBookings();
    const exists = bookings.some(b => b.id === bookingId);
    const updated = exists
      ? bookings.map(b => (b.id === bookingId ? { ...b, ...updates } : b))
      : [{ id: bookingId, ...updates } as Booking, ...bookings];
    localStorage.setItem('cyclarix_fallback_bookings', JSON.stringify(updated));
  } catch (e) {
    console.error("Local storage update failed:", e);
  }
};

let sandboxBookings = [...getLocalFallbackBookings(), ...initialBookings];
let sandboxEWaste = [...initialEWaste];

// Memory Subscriptions for Mock Database
const bookingListeners = new Set<(bookings: Booking[]) => void>();
const ewasteListeners = new Set<(pickups: EWastePickup[]) => void>();

const triggerBookingListeners = () => bookingListeners.forEach(cb => cb([...sandboxBookings]));
const triggerEwasteListeners = () => ewasteListeners.forEach(cb => cb([...sandboxEWaste]));

// ----------------------------------------------------
// 3. Smart Self-Seeding Database Initializer (Live Firebase)
// ----------------------------------------------------
export async function seedDatabaseIfEmpty() {
  if (!db) return;
  try {

    const stockSnap = await getDocs(collection(db, 'cyclarix_stock'));
    if (stockSnap.empty) {
      console.info('🌱 Seeding certified Refurbished Inventory in Firestore...');
      const batch = writeBatch(db);
      SEED_STOCK.forEach(item => {
        const d = doc(collection(db, 'cyclarix_stock'), item.id);
        batch.set(d, { ...item, visibility: 'Show' });
      });
      await batch.commit();
    }

    const rentalSnap = await getDocs(collection(db, 'cyclarix_rental'));
    if (rentalSnap.empty) {
      console.info('🌱 Seeding rental packages in Firestore...');
      const batch = writeBatch(db);
      SEED_RENTAL.forEach(item => {
        const d = doc(collection(db, 'cyclarix_rental'), item.id);
        batch.set(d, item);
      });
      await batch.commit();
    }

    const bookingSnap = await getDocs(collection(db, 'cyclarix_bookings'));
    if (bookingSnap.empty) {
      const batch = writeBatch(db);
      initialBookings.forEach(b => {
        const d = doc(collection(db, 'cyclarix_bookings'), b.id);
        batch.set(d, b);
      });
      await batch.commit();
    }
  } catch (error) {
    console.error('⚠️ Seeding Firestore database failed:', error);
  }
}

// Seeding is opt-in only to avoid permission-denied errors on public page loads.

// ----------------------------------------------------
// 4. Core Synchronized Adapter Operations (CRUD / Real-time)
// ----------------------------------------------------


/**
 * Subscribe to customer Booking tickets in Real-Time
 */
export function subscribeToBookings(onUpdate: (bookings: Booking[]) => void): () => void {
  bookingListeners.add(onUpdate);
  if (db) {
    const unsubFirestore = onSnapshot(collection(db, 'cyclarix_bookings'), (snap) => {
      const dbBookings: Booking[] = [];
      snap.forEach(d => {
        dbBookings.push(d.data() as Booking);
      });

      const fallbacks = getLocalFallbackBookings();
      const byId = new Map<string, Booking>();
      dbBookings.forEach(b => byId.set(b.id, b));
      fallbacks.forEach(fb => {
        const existing = byId.get(fb.id);
        byId.set(fb.id, existing ? { ...existing, ...fb } : fb);
      });

      const merged = Array.from(byId.values());
      merged.sort((a, b) => b.id.localeCompare(a.id));
      sandboxBookings = merged;
      onUpdate(merged);
    }, (error) => {
      console.warn("Firestore subscription failed, falling back to local storage:", error);
      onUpdate([...sandboxBookings]);
    });

    return () => {
      bookingListeners.delete(onUpdate);
      unsubFirestore();
    };
  } else {
    onUpdate([...sandboxBookings]);
    return () => {
      bookingListeners.delete(onUpdate);
    };
  }
}

/**
 * Subscribe to doorstep E-Waste scheduling pickup logs
 */
export function subscribeToEWaste(onUpdate: (pickups: EWastePickup[]) => void): () => void {
  if (db) {
    return onSnapshot(collection(db, 'cyclarix_ewaste'), (snap) => {
      const pickups: EWastePickup[] = [];
      snap.forEach(d => {
        pickups.push(d.data() as EWastePickup);
      });
      pickups.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onUpdate(pickups);
    }, (error) => {
      console.warn("Firestore ewaste subscription failed, falling back entirely to local sandbox:", error);
      ewasteListeners.add(onUpdate);
      onUpdate([...sandboxEWaste]);
    });
  } else {
    ewasteListeners.add(onUpdate);
    onUpdate([...sandboxEWaste]);
    return () => {
      ewasteListeners.delete(onUpdate);
    };
  }
}

/**
 * Fetch a single booking from the server API (falls back to local/sandbox list).
 */
export async function fetchBookingById(bookingId: string, techToken?: string): Promise<Booking | null> {
  try {
    const queryStr = new URLSearchParams({ id: bookingId });
    if (techToken) queryStr.set('token', techToken);
    const res = await fetch(`/api/bookings?${queryStr.toString()}`);
    if (res.ok) {
      const data = await res.json();
      if (data?.booking) {
        saveLocalFallbackBooking(data.booking);
        const exists = sandboxBookings.some(b => b.id === data.booking.id);
        sandboxBookings = exists
          ? sandboxBookings.map(b => (b.id === data.booking.id ? { ...b, ...data.booking } : b))
          : [data.booking, ...sandboxBookings];
        triggerBookingListeners();
        return data.booking as Booking;
      }
    }
  } catch {
    // Fall back to local/Firestore cache
  }
  return sandboxBookings.find(b => b.id.toLowerCase() === bookingId.toLowerCase()) || null;
}

/**
 * Fetch bookings for a 10-digit phone number from the server API (falls back to local cache).
 */
export async function fetchBookingsByPhone(phone10: string): Promise<Booking[]> {
  const normalized = phone10.replace(/\D/g, '').slice(-10);
  try {
    const res = await fetch(`/api/bookings?phone=${encodeURIComponent(normalized)}`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.bookings)) {
        data.bookings.forEach((b: Booking) => saveLocalFallbackBooking(b));
        return data.bookings as Booking[];
      }
    }
  } catch {
    // Fall back to local/Firestore cache
  }
  return sandboxBookings.filter(
    b => b.customerPhone.replace(/\D/g, '').slice(-10) === normalized
  );
}

/**
 * Create a new service booking document (server API first, then Firestore SDK / local fallback).
 */
export async function addBooking(booking: Booking): Promise<Booking> {
  let savedBooking = booking;

  try {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.booking) {
        savedBooking = data.booking as Booking;
      }
      saveLocalFallbackBooking(savedBooking);
      if (!sandboxBookings.some(b => b.id === savedBooking.id)) {
        sandboxBookings.unshift(savedBooking);
      }
      triggerBookingListeners();
      return savedBooking;
    }
  } catch {
    // Continue to Firestore SDK / local fallback
  }

  saveLocalFallbackBooking(savedBooking);
  if (!sandboxBookings.some(b => b.id === savedBooking.id)) {
    sandboxBookings.unshift(savedBooking);
  }
  triggerBookingListeners();

  if (db) {
    try {
      await setDoc(doc(db, 'cyclarix_bookings', savedBooking.id), savedBooking);
    } catch (error) {
      console.warn("Firebase write failed, kept in local storage:", error);
    }
  }
  return savedBooking;
}

/**
 * Update an existing booking ticket (server API first, then Firestore SDK / local fallback).
 */
export async function updateBooking(
  bookingId: string,
  updates: Partial<Booking>,
  techToken?: string
): Promise<void> {
  updateLocalFallbackBooking(bookingId, updates);
  sandboxBookings = sandboxBookings.map(b => b.id === bookingId ? { ...b, ...updates } : b);
  triggerBookingListeners();

  try {
    const res = await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: bookingId, techToken, updates }),
    });
    if (res.ok) return;
  } catch {
    // Continue to Firestore SDK fallback
  }

  if (db) {
    try {
      await updateDoc(doc(db, 'cyclarix_bookings', bookingId), updates);
    } catch (error) {
      console.warn("Firebase update failed, kept in local storage:", error);
    }
  }
}


/**
 * Add a new E-waste scheduling pickup log
 */
export async function addEWastePickup(pickup: EWastePickup): Promise<void> {
  if (db) {
    try {
      await setDoc(doc(db, 'cyclarix_ewaste', pickup.id), pickup);
    } catch (error) {
      console.warn("Firebase ewaste write failed, falling back to local sandbox:", error);
      sandboxEWaste.unshift(pickup);
      triggerEwasteListeners();
    }
  } else {
    sandboxEWaste.unshift(pickup);
    triggerEwasteListeners();
  }
}

/**
 * Update an existing E-waste pickup log
 */
export async function updateEWastePickup(pickupId: string, updates: Partial<EWastePickup>): Promise<void> {
  if (db) {
    await updateDoc(doc(db, 'cyclarix_ewaste', pickupId), updates);
  } else {
    sandboxEWaste = sandboxEWaste.map(p => p.id === pickupId ? { ...p, ...updates } : p);
    triggerEwasteListeners();
  }
}

/**
 * Fetch certified store refurbished stock items from Firestore or SEED_STOCK fallbacks
 */
export async function getStockItems(): Promise<StockItem[]> {
  if (db) {
    try {
      const snap = await getDocs(collection(db, 'cyclarix_stock'));
      if (!snap.empty) {
        const list: StockItem[] = [];
        snap.forEach(d => list.push(d.data() as StockItem));
        return list;
      }
    } catch (e) {
      console.error('Error fetching stock from firestore:', e);
    }
  }
  return SEED_STOCK.map(s => ({ ...s, grade: s.grade as any, visibility: 'Show' }));
}

/**
 * Fetch rental items from Firestore or SEED_RENTAL fallbacks
 */
export async function getRentalItems(): Promise<RentalItem[]> {
  if (db) {
    try {
      const snap = await getDocs(collection(db, 'cyclarix_rental'));
      if (!snap.empty) {
        const list: RentalItem[] = [];
        snap.forEach(d => list.push(d.data() as RentalItem));
        return list;
      }
    } catch (e) {
      console.error('Error fetching rental from firestore:', e);
    }
  }
  return SEED_RENTAL;
}
