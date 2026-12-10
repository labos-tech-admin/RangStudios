import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { imgUrl, money } from '../api';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Cart() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 49;

  if (items.length === 0) {
    return (
      <div className="card center stack" style={{ alignItems: 'center' }}>
        <div style={{ fontSize: '4rem' }}>🛍️</div>
        <h2>Your cart is empty</h2>
        <Link to="/shop" className="btn btn-coral">Go shopping</Link>
      </div>
    );
  }

  const proceed = () => {
    if (!user) return navigate('/login', { state: { from: '/checkout' } });
    navigate('/checkout');
  };

  return (
    <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)', alignItems: 'start' }}>
      <div className="stack">
        <h1 style={{ fontSize: '2.6rem', margin: 0 }}>Your Cart</h1>
        <AnimatePresence>
          {items.map((i) => (
            <motion.div key={`${i.productId}-${i.size}`} layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}>
              <div className="card row" style={{ flexWrap: 'nowrap' }}>
                <div style={{ width: 90, height: 110, borderRadius: 12, border: '3px solid var(--ink)', overflow: 'hidden', background: '#fff3c4', flexShrink: 0 }}>
                  {i.image ? <img src={imgUrl(i.image)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div className="center" style={{ padding: 20, fontSize: '2rem' }}>👕</div>}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{i.name}</div>
                  <div className="muted">Size {i.size}</div>
                  <div className="row" style={{ marginTop: 8 }}>
                    <button className="btn btn-sm btn-ghost" onClick={() => updateQty(i.productId, i.size, i.qty - 1)}>−</button>
                    <strong>{i.qty}</strong>
                    <button className="btn btn-sm btn-ghost" onClick={() => updateQty(i.productId, i.size, i.qty + 1)}>+</button>
                    <button className="btn btn-sm btn-coral" onClick={() => removeItem(i.productId, i.size)}>Remove</button>
                  </div>
                </div>
                <div className="price">{money(i.price * i.qty)}</div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="card stack">
        <h2 style={{ margin: 0 }}>Summary</h2>
        <div className="row spread"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
        <div className="row spread"><span>Shipping</span><strong>{shipping === 0 ? 'FREE' : money(shipping)}</strong></div>
        <hr style={{ width: '100%', border: '2px dashed var(--ink)' }} />
        <div className="row spread" style={{ fontSize: '1.3rem' }}><span>Total</span><strong>{money(subtotal + shipping)}</strong></div>
        <button className="btn btn-coral" onClick={proceed}>Checkout →</button>
        <div className="muted" style={{ fontSize: '.85rem' }}>Free shipping on orders above ₹999. Prices are confirmed at checkout.</div>
      </div>
    </div>
  );
}
