// Vercel Serverless Function: creates a Cashfree order.
// Keys are read from Vercel Environment Variables (never put them in GitHub):
//   CASHFREE_APP_ID, CASHFREE_SECRET_KEY, CASHFREE_ENV ("sandbox" or "production")
const fs = require('fs');
const path = require('path');

const ENV = process.env.CASHFREE_ENV === 'production' ? 'production' : 'sandbox';
const BASE = ENV === 'production' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';
const VERSION = process.env.CASHFREE_API_VERSION || '2025-01-01';

async function readCatalog(origin) {
  try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'products.json'), 'utf8')); } catch (e) {}
  const r = await fetch(origin + '/products.json');
  return r.json();
}

async function createOrder(payload) {
  const r = await fetch(BASE + '/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-version': VERSION,
      'x-client-id': process.env.CASHFREE_APP_ID,
      'x-client-secret': process.env.CASHFREE_SECRET_KEY
    },
    body: JSON.stringify(payload)
  });
  const j = await r.json().catch(function () { return {}; });
  return { ok: r.ok, j: j };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  try {
    if (!process.env.CASHFREE_APP_ID || !process.env.CASHFREE_SECRET_KEY) {
      return res.status(500).json({ error: 'Cashfree keys are not set in Vercel Environment Variables.' });
    }
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const items = Array.isArray(body.items) ? body.items : [];
    const c = body.customer || {};
    const phone = String(c.phone || '').replace(/\D/g, '').slice(-10);
    if (phone.length !== 10) return res.status(400).json({ error: 'Enter a valid 10 digit mobile number.' });
    if (String(c.name || '').trim().length < 2) return res.status(400).json({ error: 'Enter your name.' });

    const host = req.headers['x-forwarded-host'] || req.headers.host;
    const origin = (host.indexOf('localhost') === 0 ? 'http://' : 'https://') + host;
    const data = await readCatalog(origin);

    // Price is always calculated on the server, never trusted from the browser.
    let count = 0, sub = 0;
    const names = [];
    for (const it of items) {
      const base = String(it.k || '').split('|')[0];
      const p = data.products.find(function (x) { return x.model + '/' + x.id === base; });
      const q = Math.max(1, Math.min(20, parseInt(it.q, 10) || 1));
      if (!p) return res.status(400).json({ error: 'A product in your cart is no longer available.' });
      count += q; sub += p.price * q; names.push(p.name + ' x' + q);
    }
    if (!count) return res.status(400).json({ error: 'Your cart is empty.' });
    const gst = Math.round(sub * data.gstRate);
    const delivery = count >= data.freeDeliveryAt ? 0 : data.deliveryFee;
    const amount = sub + gst + delivery;

    const orderId = 'SC-' + Date.now().toString().slice(-8) + Math.floor(10 + Math.random() * 90);
    const payload = {
      order_id: orderId,
      order_amount: amount,
      order_currency: 'INR',
      customer_details: {
        customer_id: 'cust_' + phone,
        customer_phone: phone,
        customer_name: String(c.name).trim().slice(0, 100)
      },
      order_meta: { return_url: origin + '/?order_id={order_id}' },
      order_note: names.join(', ').slice(0, 190),
      order_tags: {
        address: String(body.address || '').slice(0, 250),
        city: String(c.city || '').slice(0, 60),
        pincode: String(c.pincode || '').slice(0, 10)
      }
    };
    if (c.email) payload.customer_details.customer_email = String(c.email).trim();

    let out = await createOrder(payload);
    if (!out.ok && payload.order_tags) { delete payload.order_tags; out = await createOrder(payload); }
    if (!out.ok) return res.status(502).json({ error: out.j.message || 'Cashfree could not create the order.' });
    return res.status(200).json({ order_id: orderId, payment_session_id: out.j.payment_session_id, amount: amount, mode: ENV });
  } catch (e) {
    return res.status(500).json({ error: 'Server error. Please try again.' });
  }
};
