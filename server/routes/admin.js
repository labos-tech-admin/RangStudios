import express from 'express';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Complaint from '../models/Complaint.js';
import User from '../models/User.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { sendMail, orderMailHtml } from '../utils/mailer.js';
import { releaseStockForOrder } from '../utils/orderHelpers.js';

const router = express.Router();
router.use(requireAuth, requireAdmin);

const imageUrl = (req, file) => `${req.protocol}://${req.get('host')}/uploads/${file.filename}`;

// Parse sizes sent as JSON string from multipart form
const parseSizes = (raw) => {
  if (!raw) return [];
  const list = typeof raw === 'string' ? JSON.parse(raw) : raw;
  return list.map((s) => ({ size: String(s.size).toUpperCase(), stock: Math.max(0, Number(s.stock) || 0) }));
};

// ---------- Dashboard summary ----------
router.get('/stats', async (req, res) => {
  const [products, orders, paidOrders, openComplaints, customers] = await Promise.all([
    Product.countDocuments(),
    Order.countDocuments(),
    Order.find({ paymentStatus: 'paid' }).select('total'),
    Complaint.countDocuments({ status: { $ne: 'resolved' } }),
    User.countDocuments({ role: 'customer' }),
  ]);
  const revenue = paidOrders.reduce((s, o) => s + o.total, 0);
  const lowStock = await Product.find({ 'sizes.stock': { $lte: 3 } }).select('name sizes');
  res.json({ products, orders, revenue, openComplaints, customers, lowStockCount: lowStock.length });
});

// ---------- Stock / products ----------
router.get('/products', async (req, res) => {
  res.json(await Product.find().sort({ createdAt: -1 }));
});

// Create product with images uploaded from device
router.post('/products', (req, res, next) => {
  uploadImages(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });
    try {
      const b = req.body;
      const product = await Product.create({
        name: b.name,
        description: b.description,
        price: Number(b.price),
        mrp: Number(b.mrp) || 0,
        category: b.category,
        gender: b.gender,
        color: b.color,
        sizes: parseSizes(b.sizes),
        images: (req.files || []).map((f) => imageUrl(req, f)),
        isActive: b.isActive !== 'false',
      });
      res.status(201).json(product);
    } catch (e) {
      next(e);
    }
  });
});

// Update product details; optionally append new uploaded images
router.put('/products/:id', (req, res, next) => {
  uploadImages(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });
    try {
      const product = await Product.findById(req.params.id);
      if (!product) return res.status(404).json({ message: 'Product not found' });
      const b = req.body;
      ['name', 'description', 'category', 'gender', 'color'].forEach((k) => {
        if (b[k] !== undefined) product[k] = b[k];
      });
      if (b.price !== undefined) product.price = Number(b.price);
      if (b.mrp !== undefined) product.mrp = Number(b.mrp);
      if (b.sizes !== undefined) product.sizes = parseSizes(b.sizes);
      if (b.isActive !== undefined) product.isActive = b.isActive !== 'false' && b.isActive !== false;
      if (b.removeImages) {
        const remove = typeof b.removeImages === 'string' ? JSON.parse(b.removeImages) : b.removeImages;
        product.images = product.images.filter((u) => !remove.includes(u));
      }
      if (req.files?.length) product.images.push(...req.files.map((f) => imageUrl(req, f)));
      await product.save();
      res.json(product);
    } catch (e) {
      next(e);
    }
  });
});

// Quick stock adjust for one size (e.g. restock)
router.patch('/products/:id/stock', async (req, res) => {
  const { size, stock } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const row = product.sizes.find((s) => s.size === size);
  if (row) row.stock = Math.max(0, Number(stock) || 0);
  else product.sizes.push({ size, stock: Math.max(0, Number(stock) || 0) });
  await product.save();
  res.json(product);
});

router.delete('/products/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'Product deleted' });
});

// ---------- Orders ----------
router.get('/orders', async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
  const orders = await Order.find(filter).populate('user', 'name email phone').sort({ createdAt: -1 });
  res.json(orders);
});

router.patch('/orders/:id/status', async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const allowed = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });
  order.status = req.body.status;
  await order.save();
  if (order.status === 'cancelled') await releaseStockForOrder(order);
  await sendMail({
    to: order.user.email,
    subject: `Order ${order.orderNumber} is ${order.status}`,
    html: orderMailHtml(order, `Your order is now ${order.status}`),
  });
  res.json(order);
});

// Cash on delivery: mark the amount as collected (or failed/refunded) once the courier hands over cash
router.patch('/orders/:id/payment-status', async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const allowed = ['paid', 'pending', 'failed', 'refunded'];
  if (!allowed.includes(req.body.paymentStatus)) return res.status(400).json({ message: 'Invalid payment status' });
  order.paymentStatus = req.body.paymentStatus;
  await order.save();
  res.json(order);
});

// ---------- Payments ----------
router.get('/payments', async (req, res) => {
  const orders = await Order.find({ paymentStatus: { $in: ['paid', 'pending', 'failed', 'refunded'] } })
    .populate('user', 'name email')
    .select('orderNumber total paymentStatus payment createdAt user')
    .sort({ createdAt: -1 });
  res.json(orders);
});

// ---------- Complaints ----------
router.get('/complaints', async (req, res) => {
  const list = await Complaint.find()
    .populate('user', 'name email phone')
    .populate('order', 'orderNumber total')
    .sort({ createdAt: -1 });
  res.json(list);
});

router.post('/complaints/:id/reply', async (req, res) => {
  const complaint = await Complaint.findById(req.params.id).populate('user', 'name email');
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
  if (!req.body.message) return res.status(400).json({ message: 'Reply message is required' });

  complaint.replies.push({ by: 'admin', message: req.body.message });
  if (req.body.status) complaint.status = req.body.status;
  else complaint.status = 'in_progress';
  await complaint.save();

  await sendMail({
    to: complaint.user.email,
    subject: `Update on your complaint ${complaint.ticketNumber}`,
    html: `<p>Hi ${complaint.user.name},</p><p>${req.body.message}</p><p>– RangStudios Support (contact@rangstudios.co.in)</p>`,
  });
  res.json(complaint);
});

router.patch('/complaints/:id/status', async (req, res) => {
  const complaint = await Complaint.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
  res.json(complaint);
});

// ---------- Customers ----------
router.get('/customers', async (req, res) => {
  res.json(await User.find({ role: 'customer' }).select('name email phone addresses createdAt').sort({ createdAt: -1 }));
});

export default router;
