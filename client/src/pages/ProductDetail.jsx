import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, imgUrl, money, errMsg } from '../api';
import { useCart } from '../context/CartContext.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    api
      .get(`/products/${id}`)
      .then((r) => {
        setProduct(r.data);
        const first = r.data.sizes.find((s) => s.stock > 0);
        if (first) setSize(first.size);
      })
      .catch((e) => (e.response?.status === 404 ? setNotFound(true) : toast.error(errMsg(e))));
  }, [id]);

  if (notFound) return <div className="card center">This product is no longer available.</div>;
  if (!product) return <div className="center"><div className="bouncer">Loading…</div></div>;

  const selectedRow = product.sizes.find((s) => s.size === size);
  const maxQty = Math.max(1, Math.min(selectedRow?.stock || 1, 10));

  const add = (goCheckout = false) => {
    if (!size) return toast.error('Please pick a size');
    addItem(product, size, qty);
    toast.success('Added to cart 🎉');
    if (goCheckout) navigate('/cart');
  };

  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', alignItems: 'start' }}>
      <div className="card" style={{ padding: 14 }}>
        <div className="product-img" style={{ borderRadius: 14, border: '3px solid var(--ink)' }}>
          {product.images[active] ? (
            <img src={imgUrl(product.images[active])} alt={product.name} />
          ) : (
            <div className="placeholder" style={{ fontSize: '6rem' }}>👕</div>
          )}
        </div>
        {product.images.length > 1 && (
          <div className="row" style={{ marginTop: 10 }}>
            {product.images.map((src, i) => (
              <img key={src} src={imgUrl(src)} alt="" onClick={() => setActive(i)}
                style={{ width: 70, height: 70, objectFit: 'cover', borderRadius: 12, border: '3px solid var(--ink)', cursor: 'pointer', opacity: i === active ? 1 : 0.6 }} />
            ))}
          </div>
        )}
      </div>

      <div className="stack">
        <div className="card">
          <h1 style={{ fontSize: '2.6rem', margin: '0 0 6px' }}>{product.name}</h1>
          <div className="muted">{product.category} · {product.gender} {product.color && `· ${product.color}`}</div>
          <div className="price" style={{ fontSize: '1.8rem', margin: '10px 0' }}>
            {money(product.price)} {product.mrp > product.price && <s style={{ fontSize: '1rem' }}>{money(product.mrp)}</s>}
          </div>
          <p style={{ fontWeight: 600 }}>{product.description}</p>

          <label className="label">Select size</label>
          <div className="row" style={{ marginBottom: 14 }}>
            {product.sizes.map((s) => (
              <button key={s.size} className={`size-chip ${size === s.size ? 'active' : ''}`}
                disabled={s.stock === 0} onClick={() => { setSize(s.size); setQty(1); }}>
                {s.size}
              </button>
            ))}
          </div>

          <div className="row" style={{ marginBottom: 14 }}>
            <label className="label" style={{ margin: 0 }}>Qty</label>
            <select className="select" style={{ width: 90 }} value={qty} onChange={(e) => setQty(Number(e.target.value))}>
              {Array.from({ length: maxQty }).map((_, i) => <option key={i + 1}>{i + 1}</option>)}
            </select>
            {selectedRow && selectedRow.stock <= 3 && selectedRow.stock > 0 && (
              <span className="badge badge-warn">Only {selectedRow.stock} left!</span>
            )}
          </div>

          <div className="row">
            <button className="btn btn-sky" onClick={() => add(false)} disabled={!size}>Add to cart</button>
            <button className="btn btn-coral" onClick={() => add(true)} disabled={!size}>Buy now →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
