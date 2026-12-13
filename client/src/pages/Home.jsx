import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api';
import ProductCard from '../components/ProductCard.jsx';

const CATS = ['T-Shirts'];

export default function Home() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get('/products').then((r) => setProducts(r.data.slice(0, 8))).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: 'easeOut' }}>
          <p style={{ letterSpacing: '4px', textTransform: 'uppercase', fontSize: '0.85rem', fontWeight: 800, color: 'var(--accent)', margin: '0 0 14px' }}>
            New Collection
          </p>
          <h1>
             A Little Rang,<br />
            <span>A Lot of Attitude.</span>
          </h1>
          <p style={{ fontSize: '1.15rem', maxWidth: 520, margin: '18px 0 0' }}>
            Thoughtfully made tees, crafted from considered fabrics in timeless cuts.
          </p>
          <div className="row" style={{ marginTop: 28 }}>
            <Link to="/shop" className="btn btn-coral">Explore the collection</Link>
            <Link to="/register" className="btn btn-ghost">Create account</Link>
          </div>
        </motion.div>
      </section>

            <div className="marquee" aria-hidden="true" style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}>
        <div style={{ display: 'inline-flex', animation: 'rsMarquee 22s linear infinite' }}>
          {[0, 1].map((k) => (
            <span
              key={k}
              style={{
                paddingRight: '2.5rem',
                fontFamily: "'Cormorant Garamond', serif",
                fontStyle: 'italic',
                fontSize: '1.6rem',
                color: 'var(--accent)',
                whiteSpace: 'nowrap',
              }}
            >
              Cartoon Streetwear · Trendy Designs · Made to last ·
            </span>
          ))}
        </div>
        <style>{`@keyframes rsMarquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
      </div>

      <section style={{ marginBottom: 32 }}>
        <p style={{ fontSize: '0.8rem', letterSpacing: '3px', textTransform: 'uppercase', fontWeight: 800, color: 'var(--muted-text)', margin: '0 0 12px' }}>
          Shop by category
        </p>
        <div className="row">
          {CATS.map((c) => (
            <Link key={c} to={`/shop?category=${encodeURIComponent(c)}`} className="btn btn-ghost btn-sm">{c}</Link>
          ))}
        </div>
      </section>

      <h2 style={{ margin: '10px 0 4px' }}>New arrivals</h2>
      <p className="muted" style={{ marginTop: 0, marginBottom: 24 }}>Our latest pieces, selected with care.</p>
      {products.length === 0 ? (
        <div className="card center">New pieces arriving soon.</div>
      ) : (
        <div className="grid">
          {products.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
        </div>
      )}
    </>
  );
}