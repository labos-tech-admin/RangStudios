import express from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import Order from '../models/Order.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { applyStockForOrder } from '../utils/orderHelpers.js';
import { sendMail, orderMailHtml } from '../utils/mailer.js';

const router = express.Router();

// Created on first use, so the server still starts (e.g. for cash on delivery) before keys are set
let razorpayClient;
function getRazorpay() {
  if (!razorpayClient) {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      const err = new Error('Online payment is not configured yet. Please choose Cash on delivery.');
      err.status = 503;
      throw err;
    }
    razorpayClient = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayClient;
}

// Step 1: customer starts payment for their own pending order.
// Razorpay checkout shows UPI, cards, netbanking and wallets as enabled in your Razorpay dashboard.
router.post('/create', requireAuth, async (req, res) => {
  const order = await Order.findOne({ _id: req.body.orderId, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.paymentStatus === 'paid') return res.status(400).json({ message: 'Order already paid' });
  if (order.status === 'cancelled') return res.status(400).json({ message: 'Order was cancelled' });
  if (order.paymentMethod === 'cod') return res.status(400).json({ message: 'This order is Cash on Delivery' });

  const rpOrder = await getRazorpay().orders.create({
    amount: Math.round(order.total * 100), // paise
    currency: 'INR',
    receipt: order.orderNumber,
    notes: { orderId: String(order._id) },
  });

  order.payment = { ...order.payment?.toObject?.(), razorpayOrderId: rpOrder.id };
  await order.save();

  res.json({
    keyId: process.env.RAZORPAY_KEY_ID,
    razorpayOrderId: rpOrder.id,
    amount: rpOrder.amount,
    currency: rpOrder.currency,
    orderNumber: order.orderNumber,
    customer: { name: req.user.name, email: req.user.email, contact: order.shippingAddress.phone },
  });
});

// Step 2: after checkout success, verify the signature on the server (never trust the browser alone)
router.post('/verify', requireAuth, async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expected !== razorpay_signature) {
    return res.status(400).json({ message: 'Payment verification failed' });
  }

  const order = await Order.findOne({ 'payment.razorpayOrderId': razorpay_order_id, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });

  await markPaid(order, { razorpay_payment_id, razorpay_signature });
  res.json({ success: true, order });
});

async function markPaid(order, { razorpay_payment_id, razorpay_signature }) {
  if (order.paymentStatus === 'paid') return order;

  order.paymentStatus = 'paid';
  order.status = order.status === 'placed' ? 'processing' : order.status;
  order.payment.razorpayPaymentId = razorpay_payment_id;
  order.payment.razorpaySignature = razorpay_signature;
  await order.save();

  await applyStockForOrder(order);

  const customer = await User.findById(order.user);
  if (customer) {
    await sendMail({
      to: customer.email,
      subject: `Payment received – Order ${order.orderNumber}`,
      html: orderMailHtml(order, 'Thank you! Your payment is confirmed.'),
    });
  }
  await sendMail({
    to: process.env.ADMIN_NOTIFY_EMAIL,
    subject: `New paid order ${order.orderNumber} – ₹${order.total}`,
    html: orderMailHtml(order, 'New paid order received'),
  });
  return order;
}

// Webhook: Razorpay calls this server-to-server, even if the customer closes the browser after paying.
// Mounted in index.js with express.raw() so the signature is checked against the exact raw body.
const webhook = async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || '')
    .update(req.body)
    .digest('hex');
  if (!signature || signature !== expected) return res.status(400).send('Invalid signature');

  const event = JSON.parse(req.body.toString('utf8'));
  if (event.event === 'payment.captured') {
    const p = event.payload.payment.entity;
    const order = await Order.findOne({ 'payment.razorpayOrderId': p.order_id });
    if (order) {
      await markPaid(order, { razorpay_payment_id: p.id, razorpay_signature: signature });
    }
  }
  res.json({ received: true });
};

export default { router, webhook };
