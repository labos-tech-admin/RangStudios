import Product from '../models/Product.js';
import Order from '../models/Order.js';

export const SHIPPING_FEE = 49; // must match the cart display
export const FREE_SHIPPING_ABOVE = 999;

export function makeOrderNumber() {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `RS${ymd}${Math.floor(1000 + Math.random() * 9000)}`;
}

/**
 * Validates cart lines against the database and builds trusted order items.
 * Prices come from the DB only, so the browser cannot change them.
 */
export async function buildItems(cart) {
  if (!Array.isArray(cart) || cart.length === 0) {
    const err = new Error('Your cart is empty');
    err.status = 400;
    throw err;
  }

  const items = [];
  for (const line of cart) {
    const qty = Math.max(1, Math.floor(Number(line.qty) || 1));
    const product = await Product.findById(line.productId);
    if (!product || !product.isActive) {
      const err = new Error('One of the products is no longer available');
      err.status = 400;
      throw err;
    }
    const sizeRow = product.sizes.find((s) => s.size === line.size);
    if (!sizeRow) {
      const err = new Error(`Size ${line.size} is not available for ${product.name}`);
      err.status = 400;
      throw err;
    }
    if (sizeRow.stock < qty) {
      const err = new Error(`Only ${sizeRow.stock} left in size ${line.size} for ${product.name}`);
      err.status = 400;
      throw err;
    }
    items.push({
      product: product._id,
      name: product.name,
      image: product.images[0] || '',
      size: line.size,
      qty,
      price: product.price,
    });
  }
  return items;
}

export function totals(items) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  return { subtotal, shippingFee, total: subtotal + shippingFee };
}

/** Deducts stock once, only after a verified payment. Idempotent via stockApplied flag. */
export async function applyStockForOrder(order) {
  if (order.stockApplied) return;
  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.product, 'sizes.size': item.size },
      { $inc: { 'sizes.$.stock': -item.qty } }
    );
  }
  order.stockApplied = true;
  await order.save();
}

/** Puts stock back when an order is cancelled after stock was taken. */
export async function releaseStockForOrder(order) {
  if (!order.stockApplied) return;
  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.product, 'sizes.size': item.size },
      { $inc: { 'sizes.$.stock': item.qty } }
    );
  }
  order.stockApplied = false;
  await order.save();
}

export async function findOrderForUser(orderId, userId) {
  return Order.findOne({ _id: orderId, user: userId });
}
