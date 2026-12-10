import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { api, money, errMsg } from '../api';
import { useAuth } from '../context/AuthContext.jsx';
import { payForOrder } from '../utils/razorpay.js';

const TABS = [
  ['orders', '📦 My Orders'],
  ['profile', '🙂 Profile'],
  ['addresses', '📍 Addresses'],
  ['complaints', '🛟 Support'],
];

const STATUS_BADGE = {
  placed: 'badge-grey', processing: 'badge-warn', shipped: 'badge', delivered: 'badge', cancelled: 'badge-danger',
};

export default function Dashboard() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'orders';
  const setTab = (t) => setParams({ tab: t });

  return (
    <>
      <motion.h1 initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ fontSize: '3rem', margin: '0 0 12px' }}>
        My Account
      </motion.h1>
      <div className="tabs">
        {TABS.map(([k, label]) => (
          <button key={k} className={`tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {tab === 'orders' && <Orders />}
          {tab === 'profile' && <Profile />}
          {tab === 'addresses' && <Addresses />}
          {tab === 'complaints' && <Complaints />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

function Orders() {
  const [orders, setOrders] = useState(null);
  const [open, setOpen] = useState(null);

  const load = () => api.get('/orders/mine').then((r) => setOrders(r.data));
  useEffect(() => { load(); }, []);

  const pay = (id) => payForOrder(id, { onPaid: load });

  const cancel = async (id) => {
    if (!confirm('Cancel this order?')) return;
    try {
      await api.post(`/orders/mine/${id}/cancel`);
      toast.success('Order cancelled');
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  if (!orders) return <div className="center"><div className="bouncer">Loading…</div></div>;
  if (orders.length === 0) return <div className="card center">No orders yet. <Link to="/shop" style={{ color: 'var(--coral)' }}>Start shopping →</Link></div>;

  return (
    <div className="stack">
      {orders.map((o) => (
        <div key={o._id} className="card">
          <div className="row spread">
            <div>
              <strong>{o.orderNumber}</strong>
              <div className="muted">{new Date(o.createdAt).toLocaleString('en-IN')}</div>
            </div>
            <div className="row">
              <span className={`badge ${STATUS_BADGE[o.status]}`}>{o.status}</span>
              <span className="badge badge-grey">{o.paymentMethod === 'cod' ? 'Cash on delivery' : 'Online'}</span>
              <span className={`badge ${o.paymentStatus === 'paid' ? '' : 'badge-warn'}`}>
                {o.paymentStatus === 'paid' ? 'Paid' : o.paymentMethod === 'cod' ? 'Pay on delivery' : 'Payment pending'}
              </span>
              <strong>{money(o.total)}</strong>
            </div>
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn btn-sm btn-ghost" onClick={() => setOpen(open === o._id ? null : o._id)}>
              {open === o._id ? 'Hide details' : 'View details'}
            </button>
            {o.paymentMethod !== 'cod' && o.paymentStatus !== 'paid' && o.status !== 'cancelled' && (
              <button className="btn btn-sm btn-mint" onClick={() => pay(o._id)}>Pay now</button>
            )}
            {['placed', 'processing'].includes(o.status) && o.paymentStatus !== 'paid' && (
              <button className="btn btn-sm btn-coral" onClick={() => cancel(o._id)}>Cancel</button>
            )}
            <Link to={`/account?tab=complaints`} className="btn btn-sm btn-ghost">Report an issue</Link>
          </div>
          {open === o._id && (
            <div style={{ marginTop: 12, borderTop: '2px dashed var(--ink)', paddingTop: 12 }}>
              {o.items.map((i, idx) => (
                <div key={idx} className="row spread"><span>{i.name} · {i.size} × {i.qty}</span><span>{money(i.price * i.qty)}</span></div>
              ))}
              <div className="muted" style={{ marginTop: 8 }}>
                Ship to: {o.shippingAddress.fullName}, {o.shippingAddress.line1}, {o.shippingAddress.city}, {o.shippingAddress.state} – {o.shippingAddress.pincode}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });

  const save = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/users/profile', form);
      setUser(data.user);
      toast.success('Profile updated');
    } catch (err) { toast.error(errMsg(err)); }
  };

  const changePw = async (e) => {
    e.preventDefault();
    try {
      await api.put('/users/password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      toast.success('Password changed');
    } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
      <form className="card" onSubmit={save}>
        <h2 style={{ marginTop: 0 }}>Your details</h2>
        <div className="field"><label className="label">Name</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div className="field"><label className="label">Email (cannot change)</label><input className="input" value={user.email} disabled /></div>
        <div className="field"><label className="label">Mobile</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <button className="btn btn-mint">Save changes</button>
      </form>
      <form className="card" onSubmit={changePw}>
        <h2 style={{ marginTop: 0 }}>Change password</h2>
        <div className="field"><label className="label">Current password</label><input className="input" type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
        <div className="field"><label className="label">New password</label><input className="input" type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
        <button className="btn btn-grape">Update password</button>
      </form>
    </div>
  );
}

const EMPTY_ADDR = { label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', isDefault: false };

function Addresses() {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(null); // null | 'new' | addressId
  const [form, setForm] = useState(EMPTY_ADDR);

  const startEdit = (a) => { setEditing(a._id); setForm(a); };
  const startNew = () => { setEditing('new'); setForm(EMPTY_ADDR); };

  const save = async (e) => {
    e.preventDefault();
    try {
      const { data } = editing === 'new'
        ? await api.post('/users/addresses', form)
        : await api.put(`/users/addresses/${editing}`, form);
      setUser(data.user);
      setEditing(null);
      toast.success('Address saved');
    } catch (err) { toast.error(errMsg(err)); }
  };

  const remove = async (id) => {
    if (!confirm('Delete this address?')) return;
    const { data } = await api.delete(`/users/addresses/${id}`);
    setUser(data.user);
  };

  return (
    <div className="stack">
      <div className="row"><button className="btn btn-coral" onClick={startNew}>+ Add address</button></div>

      {editing && (
        <form className="card" onSubmit={save}>
          <h2 style={{ marginTop: 0 }}>{editing === 'new' ? 'New address' : 'Edit address'}</h2>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            {[['label', 'Label (Home/Work)'], ['fullName', 'Full name'], ['phone', 'Phone'], ['line1', 'Address line 1'], ['line2', 'Address line 2'], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode']].map(([k, l]) => (
              <div className="field" key={k} style={{ gridColumn: ['line1', 'line2'].includes(k) ? '1 / -1' : 'auto' }}>
                <label className="label">{l}</label>
                <input className="input" value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
              </div>
            ))}
          </div>
          <label className="row"><input type="checkbox" checked={!!form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} /> Make default</label>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn btn-mint">Save address</button>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="grid">
        {user.addresses.length === 0 && <div className="card">No saved addresses yet.</div>}
        {user.addresses.map((a) => (
          <div key={a._id} className="card stack">
            <div className="row spread"><strong>{a.label}</strong>{a.isDefault && <span className="badge">Default</span>}</div>
            <div>{a.fullName}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{a.city}, {a.state} – {a.pincode}<br />{a.phone}</div>
            <div className="row">
              <button className="btn btn-sm btn-sky" onClick={() => startEdit(a)}>Edit</button>
              <button className="btn btn-sm btn-coral" onClick={() => remove(a._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Complaints() {
  const [list, setList] = useState(null);
  const [form, setForm] = useState({ subject: '', message: '', orderId: '' });
  const [orders, setOrders] = useState([]);
  const [replyText, setReplyText] = useState({});

  const load = () => api.get('/complaints/mine').then((r) => setList(r.data));
  useEffect(() => {
    load();
    api.get('/orders/mine').then((r) => setOrders(r.data));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/complaints', { ...form, orderId: form.orderId || undefined });
      setForm({ subject: '', message: '', orderId: '' });
      toast.success('Complaint submitted. We will reply on your email soon 💌');
      load();
    } catch (err) { toast.error(errMsg(err)); }
  };

  const reply = async (id) => {
    if (!replyText[id]) return;
    try {
      await api.post(`/complaints/mine/${id}/reply`, { message: replyText[id] });
      setReplyText({ ...replyText, [id]: '' });
      load();
    } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div className="grid" style={{ gridTemplateColumns: 'minmax(280px, 1fr) minmax(0, 2fr)', alignItems: 'start' }}>
      <form className="card" onSubmit={submit}>
        <h2 style={{ marginTop: 0 }}>Raise a complaint</h2>
        <div className="field">
          <label className="label">Related order (optional)</label>
          <select className="select" value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })}>
            <option value="">— none —</option>
            {orders.map((o) => <option key={o._id} value={o._id}>{o.orderNumber}</option>)}
          </select>
        </div>
        <div className="field"><label className="label">Subject</label><input className="input" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
        <div className="field"><label className="label">Describe the issue</label><textarea className="textarea" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
        <button className="btn btn-coral">Submit</button>
      </form>

      <div className="stack">
        {list === null && <div className="center"><div className="bouncer">Loading…</div></div>}
        {list?.length === 0 && <div className="card center">No complaints. Everything's awesome! 😊</div>}
        {list?.map((c) => (
          <div key={c._id} className="card stack">
            <div className="row spread">
              <div><strong>{c.subject}</strong> <span className="muted">· {c.ticketNumber}</span></div>
              <span className={`badge ${c.status === 'resolved' ? '' : 'badge-warn'}`}>{c.status.replace('_', ' ')}</span>
            </div>
            <div>{c.message}</div>
            {c.replies.map((r) => (
              <div key={r._id} style={{ background: r.by === 'admin' ? '#e8fff4' : '#eef6ff', border: '2px solid var(--ink)', borderRadius: 14, padding: 10 }}>
                <strong>{r.by === 'admin' ? 'RangStudios Support' : 'You'}:</strong> {r.message}
              </div>
            ))}
            {c.status !== 'resolved' && (
              <div className="row">
                <input className="input" style={{ flex: 1 }} placeholder="Reply…" value={replyText[c._id] || ''} onChange={(e) => setReplyText({ ...replyText, [c._id]: e.target.value })} />
                <button className="btn btn-sm btn-sky" onClick={() => reply(c._id)}>Send</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
