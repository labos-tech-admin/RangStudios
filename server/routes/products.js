import express from 'express';
import Product from '../models/Product.js';

const router = express.Router();

// Public catalogue with filters
router.get('/', async (req, res) => {
  const { category, gender, search, sort, minPrice, maxPrice } = req.query;
  const filter = { isActive: true };
  if (category) filter.category = category;
  if (gender) filter.gender = gender;
  if (search) filter.name = { $regex: search, $options: 'i' };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  const sortMap = { priceAsc: { price: 1 }, priceDesc: { price: -1 }, newest: { createdAt: -1 } };
  const products = await Product.find(filter).sort(sortMap[sort] || { createdAt: -1 });
  res.json(products);
});

router.get('/:id', async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product || !product.isActive) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

export default router;
