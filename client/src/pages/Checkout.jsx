import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, money, errMsg } from '../api';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { payForOrder } from '../utils/razorpay.js';

const EMPTY_ADDR = { fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' };

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, clearCart, subtotal } = useCart();
  const [addressId, setAddressId] = useState('');
  const [form, setForm] = useState(EMPTY_ADDR);
  const [method, setMethod] = useState('razorpay'); // 'razorpay' | 'cod'
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    const def = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];
    if (def) setAddressId(def._id);
    else setAddressId('new');
  }, [user]);

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  const shipping = subtotal >= 999 ? 0 : 49;
  const cart = items.map((i) => ({ productId: i.productId, size: i.size, qty: i.qty }));

  const placeOrder = async () => {
    setPaying(true);
    try {
      // 1. Use a saved address, or the one typed in for this order
      let addrPayload;
      if (addressId === 'new') {
        if (!form.line1 || !form.city || !form.state || !form.pincode || !form.phone) {
          setPaying(false);
          return toast.error('Please fill all required address fields');
        }
        addrPayload = { shippingAddress: form };
      } else {
        addrPayload = { addressId };
      }

      // 2. Create the order on the server (server re-checks prices and stock)
      const { data: order } = await api.post('/orders', { cart, paymentMethod: method, ...addrPayload });

      if (method === 'cod') {
        clearCart();
        toast.success('Order placed! Pay the delivery partner in cash. 🎉');
        navigate('/account?tab=orders');
        return;
      }

      // 3. Open Razorpay for this order; the cart is cleared only after the server verifies payment
      await payForOrder(order._id, {
        onPaid: () => {
          clearCart();
          navigate('/account?tab=orders');
        },
        onDismiss: () => {
          setPaying(false);
          navigate('/account?tab=orders');
        },
      });
    } catch (e) {
      toast.error(errMsg(e));
      setPaying(false);
    }
  };

  return (
    <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)', alignItems: 'start' }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Shipping address</h2>

        {user.addresses?.length > 0 && (
          <div className="stack" style={{ marginBottom: 16 }}>
            {user.addresses.map((a) => (
              <label key={a._id} className="card" style={{ boxShadow: 'none', cursor: 'pointer', borderColor: addressId === a._id ? 'var(--mint)' : 'var(--ink)' }}>
                <input type="radio" name="addr" checked={addressId === a._id} onChange={() => setAddressId(a._id)} />{' '}
                <strong>{a.label}</strong> — {a.line1}, {a.city}, {a.state} {a.pincode} · {a.phone}
              </label>
            ))}
            <label className="card" style={{ boxShadow: 'none', cursor: 'pointer' }}>
              <input type="radio" name="addr" checked={addressId === 'new'} onChange={() => setAddressId('new')} />{' '}
              <strong>Use a new address</strong>
            </label>
          </div>
        )}

        {addressId === 'new' && (
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            {[
              ['fullName', 'Full name'], ['phone', 'Mobile number'],
              ['line1', 'Address line 1'], ['line2', 'Address line 2 (optional)'],
              ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode'],
            ].map(([k, label]) => (
              <div key={k} className="field" style={{ gridColumn: k === 'line1' || k === 'line2' ? '1 / -1' : 'auto' }}>
                <label className="label">{label}</label>
                <input className="input" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
              </div>
            ))}
          </div>
        )}

        <h2>Payment method</h2>
        <div className="stack">
          <label className="card" style={{ boxShadow: 'none', cursor: 'pointer', borderColor: method === 'razorpay' ? 'var(--mint)' : 'var(--ink)' }}>
            <input type="radio" name="pm" checked={method === 'razorpay'} onChange={() => setMethod('razorpay')} />{' '}
            <strong>Pay online</strong> — UPI, cards, netbanking, wallets (via Razorpay)
          </label>
          <label className="card" style={{ boxShadow: 'none', cursor: 'pointer', borderColor: method === 'cod' ? 'var(--mint)' : 'var(--ink)' }}>
            <input type="radio" name="pm" checked={method === 'cod'} onChange={() => setMethod('cod')} />{' '}
            <strong>Cash on delivery</strong> — pay in cash when your order arrives
          </label>
        </div>
      </div>

      <div className="card stack">
        <h2 style={{ margin: 0 }}>Order summary</h2>
        <div className="row spread"><span>Items ({items.reduce((s, i) => s + i.qty, 0)})</span><strong>{money(subtotal)}</strong></div>
        <div className="row spread"><span>Shipping</span><strong>{shipping === 0 ? 'FREE' : money(shipping)}</strong></div>
        <div className="row spread" style={{ fontSize: '1.3rem' }}><span>Total</span><strong>{money(subtotal + shipping)}</strong></div>
        <button className="btn btn-coral" onClick={placeOrder} disabled={paying || !addressId}>
          {paying
            ? 'Please wait…'
            : method === 'cod' ? 'Place order (Cash on delivery)' : 'Pay securely'}
        </button>
        <div className="muted" style={{ fontSize: '.8rem' }}>
          {method === 'razorpay'
            ? 'Payments are processed by Razorpay. Your card details never touch our servers.'
            : 'Keep the exact amount ready. Our delivery partner collects it at your door.'}
        </div>
      </div>
    </div>
  );
}
