// Run once after setting up .env:  npm run seed
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Product from './models/Product.js';

const STD = [
  { size: 'S', stock: 10 },
  { size: 'M', stock: 12 },
  { size: 'L', stock: 8 },
  { size: 'XL', stock: 5 },
];

// const sample = [
//   { name: 'Cartoon Chill Oversized Tee', category: 'T-Shirts', gender: 'Unisex', price: 499, mrp: 999, color: 'Yellow', description: 'Soft cotton oversized tee with a traveling cartoon print.' },
//   { name: 'Ride Hard Graphic Hoodie', category: 'Hoodies', gender: 'Men', price: 1199, mrp: 2399, color: 'Black', description: 'Fleece hoodie with a bold cartoon rider print.' },
//   { name: 'Happy Blob Women Tee', category: 'T-Shirts', gender: 'Women', price: 549, mrp: 1099, color: 'Pink', description: 'Fitted tee with a smiling blob character.' },
//   { name: 'Stretch Fit Joggers', category: 'Joggers', gender: 'Men', price: 899, mrp: 1599, color: 'Grey', description: 'Relaxed-fit joggers with elastic cuffs.' },
//   { name: 'Denim Jacket Cartoon Patch', category: 'Jackets', gender: 'Unisex', price: 1599, mrp: 2999, color: 'Blue', description: 'Classic denim jacket with a cartoon patch.' },
// ];

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);

  const email = (process.env.ADMIN_EMAIL || 'contact@rangstudios.co.in').toLowerCase();
  const exists = await User.findOne({ email });
  if (!exists) {
    await User.create({
      name: 'RangStudios Admin',
      email,
      role: 'admin',
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'ChangeMe@12345', 10),
    });
    console.log(`Admin created: ${email}  (change the password after first login)`);
  } else {
    console.log('Admin already exists, skipping');
  }

  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(sample.map((p) => ({ ...p, sizes: STD, images: [] })));
    console.log(`Inserted ${sample.length} sample products`);
  }

  await mongoose.disconnect();
  console.log('Seed complete');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
