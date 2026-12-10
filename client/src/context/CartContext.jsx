import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const KEY = 'rs_cart';

// Cart lives in localStorage. Prices are NOT stored here; the server re-prices at checkout.
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(items)), [items]);

  const addItem = (product, size, qty = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === product._id && i.size === size);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + qty };
        return copy;
      }
      return [
        ...prev,
        {
          productId: product._id,
          size,
          qty,
          name: product.name,
          image: product.images?.[0] || '',
          price: product.price, // display only
        },
      ];
    });
  };

  const updateQty = (productId, size, qty) =>
    setItems((prev) =>
      prev.map((i) => (i.productId === productId && i.size === size ? { ...i, qty: Math.max(1, qty) } : i))
    );

  const removeItem = (productId, size) =>
    setItems((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));

  const clearCart = () => setItems([]);

  const count = items.reduce((s, i) => s + i.qty, 0);
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);

  const value = useMemo(
    () => ({ items, addItem, updateQty, removeItem, clearCart, count, subtotal }),
    [items, count, subtotal]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
