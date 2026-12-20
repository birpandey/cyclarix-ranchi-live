import { getServiceAccountConfig, getFirestoreDoc } from './_lib/firestoreRest.js';

const COLLECTION = 'cyclarix_bookings';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keyId = process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret || keyId === 'rzp_test_dummykey123456') {
    return res.status(503).json({
      error: 'Razorpay server keys are not configured.',
      code: 'razorpay_unconfigured',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const bookingId = String(body.bookingId || '').trim();
    const paymentType = body.paymentType === 'remaining' ? 'remaining' : 'token';
    const fallbackAmountInr = Math.max(0, Number(body.amountInr) || 0);

    if (!bookingId) {
      return res.status(400).json({ error: 'bookingId is required.' });
    }

    let amountInr = fallbackAmountInr;
    if (getServiceAccountConfig()) {
      const booking = await getFirestoreDoc<Record<string, unknown>>(COLLECTION, bookingId);
      if (booking) {
        const tokenAmt = Number(booking.tokenAmount) || 49;
        const finalTotal = Number(booking.finalPrice) || Number(booking.price) || tokenAmt;
        amountInr = paymentType === 'token' ? tokenAmt : Math.max(0, finalTotal - tokenAmt);
      }
    }

    if (amountInr <= 0) {
      return res.status(400).json({ error: 'Calculated payment amount must be greater than zero.' });
    }

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amountInr * 100),
        currency: 'INR',
        receipt: `${bookingId}_${paymentType}`.slice(0, 40),
        notes: { bookingId, paymentType },
      }),
    });

    if (!rzpRes.ok) {
      const text = await rzpRes.text();
      console.error('Razorpay order error:', rzpRes.status, text);
      return res.status(502).json({ error: 'Failed to create Razorpay order.' });
    }

    const order = (await rzpRes.json()) as { id: string; amount: number; currency: string };
    return res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (err) {
    console.error('create-order error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
