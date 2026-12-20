import crypto from 'node:crypto';
import { getServiceAccountConfig, getFirestoreDoc, patchFirestoreDoc } from './_lib/firestoreRest.js';

const COLLECTION = 'cyclarix_bookings';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(503).json({
      error: 'Razorpay verification secret is not configured.',
      code: 'razorpay_unconfigured',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const bookingId = String(body.bookingId || '').trim();
    const paymentType = body.paymentType === 'remaining' ? 'remaining' : 'token';
    const orderId = String(body.razorpay_order_id || '').trim();
    const paymentId = String(body.razorpay_payment_id || '').trim();
    const signature = String(body.razorpay_signature || '').trim();

    if (!bookingId || !orderId || !paymentId || !signature) {
      return res.status(400).json({ error: 'Missing payment verification fields.' });
    }

    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(400).json({ verified: false, error: 'Invalid payment signature.' });
    }

    if (getServiceAccountConfig()) {
      const existing = await getFirestoreDoc<Record<string, unknown>>(COLLECTION, bookingId);
      if (existing) {
        const tokenAmount = Number(existing.tokenAmount) || 49;
        const updates =
          paymentType === 'token'
            ? {
                tokenPaid: true,
                tokenAmount,
                razorpayOrderId: orderId,
                razorpayPaymentId: paymentId,
              }
            : {
                paymentStatus: 'Paid',
                paymentMethod: 'UPI',
                warrantyActivated: true,
                razorpayOrderId: orderId,
                razorpayPaymentId: paymentId,
              };
        await patchFirestoreDoc(COLLECTION, bookingId, updates);
      }
    }

    return res.status(200).json({ verified: true, paymentId, orderId });
  } catch (err) {
    console.error('verify-payment error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
