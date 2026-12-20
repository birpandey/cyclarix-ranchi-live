import crypto from 'node:crypto';
import {
  getServiceAccountConfig,
  getFirestoreDoc,
  setFirestoreDoc,
  patchFirestoreDoc,
  queryFirestoreByField,
} from './_lib/firestoreRest.js';

const COLLECTION = 'cyclarix_bookings';

const SERVICE_PRICES: Record<string, { basePrice: number; tokenAmount: number }> = {
  'AC Inspection & Repair in Ranchi': { basePrice: 499, tokenAmount: 99 },
  'Refrigerator Inspection & Repair': { basePrice: 299, tokenAmount: 49 },
  'Washing Machine Inspection & Repair': { basePrice: 399, tokenAmount: 79 },
  'RO Service & Inspection': { basePrice: 349, tokenAmount: 79 },
  'TV Inspection & Repair': { basePrice: 399, tokenAmount: 79 },
  'Electrician Services': { basePrice: 199, tokenAmount: 49 },
  'Microwave Inspection & Repair': { basePrice: 249, tokenAmount: 49 },
  'Appliance Installation': { basePrice: 449, tokenAmount: 99 },
};

function maskName(name: unknown): string {
  const str = String(name || '').trim();
  if (!str) return '';
  return str
    .split(/\s+/)
    .map((part) => {
      if (part.length <= 1) return part;
      if (part.length === 2) return `${part[0]}•`;
      return `${part[0]}${'•'.repeat(part.length - 2)}${part[part.length - 1]}`;
    })
    .join(' ');
}

function maskPhone(phone: unknown): string {
  const str = String(phone || '').trim();
  if (!str) return '';
  if (str.length <= 4) return '••••';
  return `${str.slice(0, 4)}••••••${str.slice(-2)}`;
}

function maskAddress(address: unknown): string {
  const str = String(address || '').trim();
  if (!str) return '';
  const parts = str.split(',');
  return parts
    .map((part, index) => {
      const trimmed = part.trim();
      if (index === parts.length - 1 && trimmed.toLowerCase().includes('ranchi')) {
        return trimmed;
      }
      if (trimmed.length <= 3) return '•••';
      return `${trimmed.slice(0, 2)}${'•'.repeat(trimmed.length - 2)}`;
    })
    .join(', ');
}

function sanitizePublicBooking(booking: Record<string, unknown>): Record<string, unknown> {
  const { techToken: _hidden, ...rest } = booking;
  return {
    ...rest,
    customerName: maskName(rest.customerName),
    customerPhone: maskPhone(rest.customerPhone),
    address: maskAddress(rest.address),
  };
}

export default async function handler(req: any, res: any) {
  if (!getServiceAccountConfig()) {
    return res.status(503).json({
      error: 'Firebase Admin service account is not configured on the server.',
      code: 'firebase_admin_unconfigured',
    });
  }

  try {
    if (req.method === 'GET') {
      const id = typeof req.query?.id === 'string' ? req.query.id.trim() : '';
      const phone = typeof req.query?.phone === 'string' ? req.query.phone.replace(/\D/g, '').slice(-10) : '';
      const techToken = typeof req.query?.token === 'string' ? req.query.token.trim() : '';

      if (id) {
        const booking = await getFirestoreDoc<Record<string, unknown>>(COLLECTION, id);
        if (!booking) return res.status(404).json({ error: 'Booking not found' });

        // Tech link access: require matching techToken when one is stored on the booking.
        if (techToken && booking.techToken && booking.techToken === techToken) {
          return res.status(200).json({ booking });
        }
        return res.status(200).json({ booking: sanitizePublicBooking(booking) });
      }

      if (phone && /^[6-9]\d{9}$/.test(phone)) {
        const formatted = `+91${phone}`;
        const list = await queryFirestoreByField<Record<string, unknown>>(COLLECTION, 'customerPhone', formatted);
        list.sort((a, b) => String(b.id || '').localeCompare(String(a.id || '')));
        return res.status(200).json({ bookings: list.map(sanitizePublicBooking) });
      }

      return res.status(400).json({ error: 'Provide a valid booking id or 10-digit phone number.' });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const customerName = String(body.customerName || '').trim().slice(0, 100);
      const rawPhone = String(body.customerPhone || '').replace(/\D/g, '').slice(-10);
      const address = String(body.address || '').trim().slice(0, 300);
      const serviceType = String(body.serviceType || '').trim();
      const timeSlot = String(body.timeSlot || '').trim().slice(0, 80);

      if (!customerName || !/^[6-9]\d{9}$/.test(rawPhone) || !address || !timeSlot) {
        return res.status(400).json({ error: 'Missing or invalid booking details.' });
      }

      const catalog = SERVICE_PRICES[serviceType];
      const price = catalog ? catalog.basePrice : Number(body.price) || 199;
      const tokenAmount = catalog ? catalog.tokenAmount : Number(body.tokenAmount) || 49;

      const id =
        typeof body.id === 'string' && /^BK\d{6,20}$/.test(body.id)
          ? body.id
          : `BK${Date.now()}`;
      const techToken =
        typeof body.techToken === 'string' && /^[a-f0-9]{16}$/i.test(body.techToken)
          ? body.techToken
          : crypto.randomBytes(8).toString('hex');

      const booking = {
        id,
        customerName,
        customerPhone: `+91${rawPhone}`,
        address,
        serviceType,
        timeSlot,
        status: 'Pending',
        paymentStatus: 'Pending',
        price,
        tokenAmount,
        tokenPaid: false,
        warrantyActivated: false,
        techToken,
        createdAt: new Date().toLocaleDateString('en-IN'),
      };

      await setFirestoreDoc(COLLECTION, id, booking);
      return res.status(201).json({ booking });
    }

    if (req.method === 'PATCH') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const id = String(body.id || '').trim();
      const techToken = typeof body.techToken === 'string' ? body.techToken.trim() : '';
      const updates = (body.updates || {}) as Record<string, unknown>;

      if (!id) return res.status(400).json({ error: 'Booking id is required.' });
      const existing = await getFirestoreDoc<Record<string, unknown>>(COLLECTION, id);
      if (!existing) return res.status(404).json({ error: 'Booking not found.' });

      const allowedUpdates: Record<string, unknown> = {};

      // Customer rating/review only allowed once paid
      if (existing.paymentStatus === 'Paid' && typeof updates.rating === 'number') {
        allowedUpdates.rating = Math.min(5, Math.max(1, Math.round(updates.rating)));
        if (typeof updates.review === 'string') {
          allowedUpdates.review = updates.review.trim().slice(0, 500);
        }
      }

      // Technician portal updates require matching techToken when set
      const tokenAuthorized = !existing.techToken || existing.techToken === techToken;
      if (tokenAuthorized) {
        if (typeof updates.laborAmount === 'number' && updates.laborAmount >= 0) {
          allowedUpdates.laborAmount = updates.laborAmount;
        }
        if (typeof updates.partsCost === 'number' && updates.partsCost >= 0) {
          allowedUpdates.partsCost = updates.partsCost;
        }
        if (typeof updates.finalPrice === 'number' && updates.finalPrice >= 0) {
          allowedUpdates.finalPrice = updates.finalPrice;
        }
        if (updates.warrantyActivated === true) {
          allowedUpdates.warrantyActivated = true;
        }
        if (updates.paymentMethod === 'Cash' && updates.paymentStatus === 'Paid') {
          allowedUpdates.paymentMethod = 'Cash';
          allowedUpdates.paymentStatus = 'Paid';
          allowedUpdates.warrantyActivated = true;
        }
        if (updates.status === 'Completed') {
          allowedUpdates.status = 'Completed';
        }
      }

      if (Object.keys(allowedUpdates).length === 0) {
        return res.status(403).json({ error: 'No permitted fields or invalid technician token.' });
      }

      await patchFirestoreDoc(COLLECTION, id, allowedUpdates);
      return res.status(200).json({ ok: true, updates: allowedUpdates });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    console.error('Bookings API error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
