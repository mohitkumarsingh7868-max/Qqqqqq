// Vercel Serverless Function: asks Cashfree whether an order is PAID.
const ENV = process.env.CASHFREE_ENV === 'production' ? 'production' : 'sandbox';
const BASE = ENV === 'production' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';
const VERSION = process.env.CASHFREE_API_VERSION || '2025-01-01';

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const id = String((req.query && req.query.order_id) || '');
  if (!/^[A-Za-z0-9_-]{3,50}$/.test(id)) return res.status(400).json({ error: 'Bad order id' });
  try {
    const r = await fetch(BASE + '/orders/' + encodeURIComponent(id), {
      headers: {
        'x-api-version': VERSION,
        'x-client-id': process.env.CASHFREE_APP_ID,
        'x-client-secret': process.env.CASHFREE_SECRET_KEY
      }
    });
    const j = await r.json().catch(function () { return {}; });
    if (!r.ok) return res.status(502).json({ error: j.message || 'Could not check order' });
    return res.status(200).json({ order_id: j.order_id, order_status: j.order_status, order_amount: j.order_amount });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
};
