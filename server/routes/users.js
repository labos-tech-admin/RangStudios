import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

const shape = (u) => ({ id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role, addresses: u.addresses });

// Profile update (name, phone)
router.put('/profile', async (req, res) => {
  const { name, phone } = req.body;
  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  await req.user.save();
  res.json({ user: shape(req.user) });
});

// Password change
router.put('/password', async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) return res.status(400).json({ message: 'New password must be at least 6 characters' });
  const user = await User.findById(req.user._id).select('+password');
  if (!(await bcrypt.compare(currentPassword || '', user.password))) {
    return res.status(400).json({ message: 'Current password is incorrect' });
  }
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ message: 'Password updated' });
});

// Address book
router.post('/addresses', async (req, res) => {
  const addr = req.body;
  if (!addr.line1 || !addr.city || !addr.state || !addr.pincode) {
    return res.status(400).json({ message: 'Line 1, city, state and pincode are required' });
  }
  if (addr.isDefault) req.user.addresses.forEach((a) => (a.isDefault = false));
  if (req.user.addresses.length === 0) addr.isDefault = true;
  req.user.addresses.push(addr);
  await req.user.save();
  res.status(201).json({ user: shape(req.user) });
});

router.put('/addresses/:addrId', async (req, res) => {
  const addr = req.user.addresses.id(req.params.addrId);
  if (!addr) return res.status(404).json({ message: 'Address not found' });
  if (req.body.isDefault) req.user.addresses.forEach((a) => (a.isDefault = false));
  Object.assign(addr, req.body);
  await req.user.save();
  res.json({ user: shape(req.user) });
});

router.delete('/addresses/:addrId', async (req, res) => {
  const addr = req.user.addresses.id(req.params.addrId);
  if (!addr) return res.status(404).json({ message: 'Address not found' });
  addr.deleteOne();
  await req.user.save();
  res.json({ user: shape(req.user) });
});

export default router;
