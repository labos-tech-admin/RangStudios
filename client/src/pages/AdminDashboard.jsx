import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { api, imgUrl, money, errMsg } from '../api';

const TABS = [
  ['stats', '📊 Overview'],
  ['stock', '👕 Stock & Products'],
  ['orders', '📦 Orders'],
  ['payments', '💳 Payments'],
  ['complaints', '🛟 Complaints'],
  ['customers', '🙂 Customers'],
];

export default function AdminDashboard() {
  const [tab, setTab] = useState('stats');

  return (
    <>
      <motion.h1 initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ fontSize: '3rem', margin: '0 0 12px' }}>
        Admin Control 🛠️
      </motion.h1>
      <div className="tabs">
        {TABS.map(([k, label]) => (
          <button key={k} className={`tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {tab === 'stats' && <Stats />}
          {tab === 'stock' && <Stock />}
          {tab === 'orders' && <Orders />}
          {tab === 'payments' && <Payments />}
          {tab === 'complaints' && <Complaints />}
          {tab === 'customers' && <Customers />}
        </motion.div>
      </AnimatePresence>
    </>
  );
}

/* ---------------- Overview ---------------- */
function Stats() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get('/admin/stats').then((r) => setS(r.data)).catch((e) => toast.error(errMsg(e))); }, []);
  if (!s) return <div className="center"><div className="bouncer">Loading…</div></div>;
  const tiles = [
    ['Revenue (paid)', money(s.revenue)], ['Orders', s.orders], ['Products', s.products],
    ['Customers', s.customers], ['Open complaints', s.openComplaints], ['Low-stock items', s.lowStockCount],
  ];
  return (
    <div className="grid">
      {tiles.map(([label, val]) => (
        <motion.div key={label} className="card stat" whileHover={{ rotate: -1, y: -4 }}>
          <div className="num">{val}</div>
          <div className="muted">{label}</div>
        </motion.div>
      ))}
    </div>
  );
}

/* ---------------- Stock & products ---------------- */
const EMPTY_PRODUCT = { name: '', description: '', price: '', mrp: '', category: 'T-Shirts', gender: 'Unisex', color: '', sizes: [{ size: 'M', stock: 10 }], isActive: true };

function Stock() {
  const [products, setProducts] = useState(null);
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const load = () => api.get('/admin/products').then((r) => setProducts(r.data));
  useEffect(() => { load(); }, []);

  const remove = async (p) => {
    if (!confirm(`Delete "${p.name}"?`)) return;
    await api.delete(`/admin/products/${p._id}`);
    toast.success('Deleted');
    load();
  };

  const quickStock = async (p, size, stock) => {
    await api.patch(`/admin/products/${p._id}/stock`, { size, stock: Number(stock) });
    load();
  };

  return (
    <div className="stack">
      <div className="row spread">
        <h2 style={{ margin: 0 }}>Products</h2>
        <button className="btn btn-coral" onClick={() => setEditing('new')}>+ Add product</button>
      </div>

      {editing && <ProductForm initial={editing === 'new' ? null : editing} onDone={() => { setEditing(null); load(); }} />}

      {!products ? <div className="center"><div className="bouncer">Loading…</div></div> : (
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Product</th><th>Price</th><th>Stock by size</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>
                    <div className="row">
                      {p.images[0] ? <img src={imgUrl(p.images[0])} alt="" style={{ width: 46, height: 56, objectFit: 'cover', borderRadius: 8, border: '2px solid var(--ink)' }} /> : <span style={{ fontSize: '1.8rem' }}>👕</span>}
                      <div><strong>{p.name}</strong><div className="muted">{p.category} · {p.gender}</div></div>
                    </div>
                  </td>
                  <td>{money(p.price)}{p.mrp > p.price && <div className="muted"><s>{money(p.mrp)}</s></div>}</td>
                  <td>
                    <div className="row">
                      {p.sizes.map((s) => (
                        <label key={s.size} className={`badge ${s.stock <= 3 ? 'badge-danger' : 'badge-grey'}`} style={{ display: 'inline-flex', gap: 4 }}>
                          {s.size}:
                          <input type="number" min="0" defaultValue={s.stock} style={{ width: 56, border: 'none', background: 'transparent', font: 'inherit' }}
                            onBlur={(e) => e.target.value !== String(s.stock) && quickStock(p, s.size, e.target.value)} />
                        </label>
                      ))}
                    </div>
                  </td>
                  <td>{p.isActive ? <span className="badge">Live</span> : <span className="badge badge-grey">Hidden</span>}</td>
                  <td>
                    <div className="row">
                      <button className="btn btn-sm btn-sky" onClick={() => setEditing(p)}>Edit</button>
                      <button className="btn btn-sm btn-coral" onClick={() => remove(p)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ProductForm({ initial, onDone }) {
  const base = initial || EMPTY_PRODUCT;
  const [form, setForm] = useState({ ...base, sizes: base.sizes.map((s) => ({ ...s })) });
  const [files, setFiles] = useState([]);
  const [removeImages, setRemoveImages] = useState([]);
  const [busy, setBusy] = useState(false);

  const setSize = (i, key, val) => {
    const sizes = form.sizes.map((s, idx) => (idx === i ? { ...s, [key]: val } : s));
    setForm({ ...form, sizes });
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      ['name', 'description', 'price', 'mrp', 'category', 'gender', 'color'].forEach((k) => fd.append(k, form[k] ?? ''));
      fd.append('isActive', String(form.isActive));
      fd.append('sizes', JSON.stringify(form.sizes));
      if (removeImages.length) fd.append('removeImages', JSON.stringify(removeImages));
      files.forEach((f) => fd.append('images', f));

      if (initial) await api.put(`/admin/products/${initial._id}`, fd);
      else await api.post('/admin/products', fd);
      toast.success(initial ? 'Product updated' : 'Product added 🎉');
      onDone();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.form className="card" onSubmit={save} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
      <h2 style={{ marginTop: 0 }}>{initial ? 'Edit product' : 'New product'}</h2>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <div className="field"><label className="label">Name</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div className="field"><label className="label">Price (₹)</label><input className="input" type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
        <div className="field"><label className="label">MRP (₹)</label><input className="input" type="number" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} /></div>
        <div className="field"><label className="label">Category</label>
          <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {['T-Shirts', 'Shirts', 'Hoodies', 'Jeans', 'Joggers', 'Shorts', 'Jackets', 'Kids', 'Accessories'].map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="field"><label className="label">Gender</label>
          <select className="select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
            {['Men', 'Women', 'Unisex', 'Kids'].map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div className="field"><label className="label">Colour</label><input className="input" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} /></div>
      </div>
      <div className="field"><label className="label">Description</label><textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>

      <div className="field">
        <label className="label">Sizes & stock</label>
        <div className="stack">
          {form.sizes.map((s, i) => (
            <div className="row" key={i}>
              <input className="input" style={{ width: 110 }} value={s.size} onChange={(e) => setSize(i, 'size', e.target.value)} />
              <input className="input" style={{ width: 130 }} type="number" min="0" value={s.stock} onChange={(e) => setSize(i, 'stock', e.target.value)} />
              <button type="button" className="btn btn-sm btn-coral" onClick={() => setForm({ ...form, sizes: form.sizes.filter((_, idx) => idx !== i) })}>Remove</button>
            </div>
          ))}
          <div><button type="button" className="btn btn-sm btn-ghost" onClick={() => setForm({ ...form, sizes: [...form.sizes, { size: '', stock: 0 }] })}>+ Add size</button></div>
        </div>
      </div>

      <div className="field">
        <label className="label">Images (from your device, up to 6, max 5 MB each)</label>
        {initial?.images?.length > 0 && (
          <div className="row" style={{ marginBottom: 8 }}>
            {initial.images.map((src) => (
              <label key={src} style={{ position: 'relative' }}>
                <img src={imgUrl(src)} alt="" style={{ width: 70, height: 84, objectFit: 'cover', borderRadius: 10, border: '3px solid var(--ink)', opacity: removeImages.includes(src) ? 0.3 : 1 }} />
                <input type="checkbox" checked={removeImages.includes(src)} onChange={(e) => setRemoveImages(e.target.checked ? [...removeImages, src] : removeImages.filter((x) => x !== src))} /> remove
              </label>
            ))}
          </div>
        )}
        <input className="input" type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files).slice(0, 6))} />
      </div>

      <label className="row" style={{ marginBottom: 12 }}>
        <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Visible in shop
      </label>

      <div className="row">
        <button className="btn btn-mint" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
        <button type="button" className="btn btn-ghost" onClick={onDone}>Cancel</button>
      </div>
    </motion.form>
  );
}

/* ---------------- Orders ---------------- */
function Orders() {
  const [orders, setOrders] = useState(null);
  const [status, setStatus] = useState('');
  const load = () => api.get('/admin/orders', { params: { status } }).then((r) => setOrders(r.data));
  useEffect(() => { setOrders(null); load(); }, [status]);

  const setPaymentStatus = async (id, s) => {
    try {
      await api.patch(`/admin/orders/${id}/payment-status`, { paymentStatus: s });
      toast.success(s === 'paid' ? 'Cash marked as collected' : 'Payment status updated');
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const setOrderStatus = async (id, s) => {
    try {
      await api.patch(`/admin/orders/${id}/status`, { status: s });
      toast.success('Status updated & customer emailed');
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="stack">
      <div className="row">
        <select className="select" style={{ width: 220 }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All orders</option>
          {['placed', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {!orders ? <div className="center"><div className="bouncer">Loading…</div></div> : (
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td><strong>{o.orderNumber}</strong><div className="muted">{new Date(o.createdAt).toLocaleDateString('en-IN')}</div></td>
                  <td>{o.user?.name}<div className="muted">{o.user?.email}</div><div className="muted">{o.shippingAddress?.phone}</div></td>
                  <td>{o.items.map((i, idx) => <div key={idx}>{i.name} ({i.size}) × {i.qty}</div>)}</td>
                  <td>{money(o.total)}</td>
                  <td>
                    <div className="muted">{o.paymentMethod === 'cod' ? 'Cash on delivery' : 'Online (Razorpay)'}</div>
                    <span className={`badge ${o.paymentStatus === 'paid' ? '' : 'badge-warn'}`}>{o.paymentStatus}</span>
                    {o.paymentMethod === 'cod' && o.paymentStatus !== 'paid' && o.status !== 'cancelled' && (
                      <div style={{ marginTop: 6 }}>
                        <button className="btn btn-sm btn-mint" onClick={() => setPaymentStatus(o._id, 'paid')}>Mark cash collected</button>
                      </div>
                    )}
                  </td>
                  <td>
                    <select className="select" value={o.status} onChange={(e) => setOrderStatus(o._id, e.target.value)}>
                      {['placed', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <div className="muted" style={{ marginTop: 6 }}>{o.shippingAddress?.line1}, {o.shippingAddress?.city} {o.shippingAddress?.pincode}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- Payments ---------------- */
function Payments() {
  const [rows, setRows] = useState(null);
  const [filter, setFilter] = useState('');
  useEffect(() => { api.get('/admin/payments').then((r) => setRows(r.data)); }, []);

  if (!rows) return <div className="center"><div className="bouncer">Loading…</div></div>;
  const shown = rows.filter((r) => !filter || r.paymentStatus === filter);
  const paidTotal = rows.filter((r) => r.paymentStatus === 'paid').reduce((s, r) => s + r.total, 0);

  return (
    <div className="stack">
      <div className="row spread">
        <div className="card" style={{ padding: 14 }}><strong>Collected:</strong> {money(paidTotal)}</div>
        <select className="select" style={{ width: 220 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="refunded">Refunded</option>
        </select>
      </div>
      <div className="table-wrap">
        <table className="tbl">
          <thead><tr><th>Order</th><th>Customer</th><th>Amount</th><th>Razorpay payment ID</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r._id}>
                <td>{r.orderNumber}</td>
                <td>{r.user?.name}<div className="muted">{r.user?.email}</div></td>
                <td>{money(r.total)}</td>
                <td><code>{r.payment?.razorpayPaymentId || '—'}</code></td>
                <td><span className={`badge ${r.paymentStatus === 'paid' ? '' : 'badge-warn'}`}>{r.paymentStatus}</span></td>
                <td>{new Date(r.createdAt).toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------------- Complaints ---------------- */
function Complaints() {
  const [list, setList] = useState(null);
  const [replyText, setReplyText] = useState({});
  const load = () => api.get('/admin/complaints').then((r) => setList(r.data));
  useEffect(() => { load(); }, []);

  const reply = async (id, status) => {
    if (!replyText[id]) return toast.error('Write a reply first');
    try {
      await api.post(`/admin/complaints/${id}/reply`, { message: replyText[id], status });
      setReplyText({ ...replyText, [id]: '' });
      toast.success('Reply sent to customer by email');
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const setStatus = async (id, status) => {
    await api.patch(`/admin/complaints/${id}/status`, { status });
    load();
  };

  if (!list) return <div className="center"><div className="bouncer">Loading…</div></div>;
  if (list.length === 0) return <div className="card center">No complaints 🎉</div>;

  return (
    <div className="stack">
      {list.map((c) => (
        <div key={c._id} className="card stack">
          <div className="row spread">
            <div>
              <strong>{c.subject}</strong> <span className="muted">· {c.ticketNumber}</span>
              <div className="muted">{c.user?.name} · {c.user?.email} {c.order && `· Order ${c.order.orderNumber}`}</div>
            </div>
            <select className="select" style={{ width: 180 }} value={c.status} onChange={(e) => setStatus(c._id, e.target.value)}>
              <option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option>
            </select>
          </div>
          <div>{c.message}</div>
          {c.replies.map((r) => (
            <div key={r._id} style={{ background: r.by === 'admin' ? '#e8fff4' : '#eef6ff', border: '2px solid var(--ink)', borderRadius: 14, padding: 10 }}>
              <strong>{r.by === 'admin' ? 'Support' : c.user?.name}:</strong> {r.message}
            </div>
          ))}
          {c.status !== 'resolved' && (
            <div className="row">
              <input className="input" style={{ flex: 1 }} placeholder="Write a reply (emailed to customer)…" value={replyText[c._id] || ''} onChange={(e) => setReplyText({ ...replyText, [c._id]: e.target.value })} />
              <button className="btn btn-sm btn-sky" onClick={() => reply(c._id)}>Reply</button>
              <button className="btn btn-sm btn-mint" onClick={() => reply(c._id, 'resolved')}>Reply & resolve</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ---------------- Customers ---------------- */
function Customers() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.get('/admin/customers').then((r) => setRows(r.data)); }, []);
  if (!rows) return <div className="center"><div className="bouncer">Loading…</div></div>;
  return (
    <div className="table-wrap">
      <table className="tbl">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Addresses</th><th>Joined</th></tr></thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c._id}>
              <td>{c.name}</td><td>{c.email}</td><td>{c.phone || '—'}</td><td>{c.addresses.length}</td>
              <td>{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
