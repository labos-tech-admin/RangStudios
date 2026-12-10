import express from 'express';
import Complaint from '../models/Complaint.js';
import Order from '../models/Order.js';
import { requireAuth } from '../middleware/auth.js';
import { sendMail } from '../utils/mailer.js';

const router = express.Router();
router.use(requireAuth);

const ticketNo = () => `CMP${Date.now().toString(36).toUpperCase()}`;

// Customer: raise a complaint (optionally tied to one of their orders)
router.post('/', async (req, res) => {
  const { subject, message, orderId } = req.body;
  if (!subject || !message) return res.status(400).json({ message: 'Subject and message are required' });

  let order;
  if (orderId) {
    order = await Order.findOne({ _id: orderId, user: req.user._id });
    if (!order) return res.status(400).json({ message: 'Order not found' });
  }

  const complaint = await Complaint.create({
    ticketNumber: ticketNo(),
    user: req.user._id,
    order: order?._id,
    subject,
    message,
  });

  await sendMail({
    to: process.env.ADMIN_NOTIFY_EMAIL,
    subject: `New complaint ${complaint.ticketNumber}: ${subject}`,
    html: `<p><b>${req.user.name}</b> (${req.user.email}) raised a complaint:</p><p>${message}</p>`,
  });

  res.status(201).json(complaint);
});

// Customer: list own complaints
router.get('/mine', async (req, res) => {
  const list = await Complaint.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(list);
});

// Customer: reply on own complaint
router.post('/mine/:id/reply', async (req, res) => {
  const complaint = await Complaint.findOne({ _id: req.params.id, user: req.user._id });
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
  if (!req.body.message) return res.status(400).json({ message: 'Message is required' });
  complaint.replies.push({ by: 'customer', message: req.body.message });
  if (complaint.status === 'resolved') complaint.status = 'open';
  await complaint.save();
  res.json(complaint);
});

export default router;
