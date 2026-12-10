import express from 'express';
import Order from '../models/Order.js';
import { requireAuth } from '../middleware/auth.js';
import { sendMail, orderMailHtml } from '../utils/mailer.js';
import {
  buildItems,
  totals,
  makeOrderNumber,
  applyStockForOrder,
  releaseStockForOrder,
} from '../utils/orderHelpers.js';

const router = express.Router();
router.use(requireAuth);

// Customer: create an order from the cart.
// paymentMethod 'razorpay' -> pay next via /api/payments/create
// paymentMethod 'cod'      -> confirmed right away, pay the courier on delivery
router.post('/', async (req, res) => {
  const { cart, addressId, shippingAddress, paymentMethod } = req.body;
  const method = paymentMethod === 'cod' ? 'cod' : 'razorpay';

  let address = shippingAddress;
  if (addressId) {
    const saved = req.user.addresses.id(addressId);
    if (!saved) return res.status(400).json({ message: 'Address not found' });
    address = saved;
  }
  if (!address?.line1 || !address?.city || !address?.state || !address?.pincode || !address?.phone) {
    return res.status(400).json({ message: 'Please provide a complete shipping address with phone number' });
  }

  const items = await buildItems(cart);
  const { subtotal, shippingFee, total } = totals(items);

  const order = await Order.create({
    orderNumber: makeOrderNumber(),
    user: req.user._id,
    items,
    shippingAddress: {
      fullName: address.fullName || req.user.name,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    },
    subtotal,
    shippingFee,
    total,
    paymentMethod: method,
    status: method === 'cod' ? 'processing' : 'placed',
    paymentStatus: 'pending',
  });

  if (method === 'cod') {
    // No online payment to wait for, so reserve the stock now
    await applyStockForOrder(order);
    await sendMail({
      to: req.user.email,
      subject: `Order confirmed – ${order.orderNumber} (Cash on Delivery)`,
      html: orderMailHtml(order, 'Thank you! Your order is confirmed. Pay ₹' + order.total + ' in cash when it arrives.'),
    });
    await sendMail({
      to: process.env.ADMIN_NOTIFY_EMAIL,
      subject: `New COD order ${order.orderNumber} – ₹${order.total}`,
      html: orderMailHtml(order, 'New Cash on Delivery order'),
    });
  }

  res.status(201).json(order);
});

// Customer: own order history
router.get('/mine', async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

// Customer: single order (must belong to them)
router.get('/mine/:id', async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
});

// Customer: cancel while not yet shipped and not paid online
router.post('/mine/:id/cancel', async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const cancellable = ['placed', 'processing'].includes(order.status) && order.paymentStatus !== 'paid';
  if (!cancellable) {
    return res.status(400).json({ message: 'This order can no longer be cancelled. Please raise a complaint instead.' });
  }
  order.status = 'cancelled';
  await order.save();
  await releaseStockForOrder(order);
  res.json(order);
});

export default router;
