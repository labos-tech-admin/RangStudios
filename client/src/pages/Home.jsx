import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api';
import ProductCard from '../components/ProductCard.jsx';

const CATS = ['T-Shirts', 'Shirts', 'Hoodies', 'Jeans', 'Joggers', 'Jackets', 'Kids'];

export default function Home() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get('/products').then((r) => setProducts(r.data.slice(0, 8))).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero">
        <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
          <h1>Wear your <span>vibe</span>,<br />draw your own story.</h1>
          <p style={{ fontSize: '1.2rem', fontWeight: 700 }}>
            Cartoon-fun tees, hoodies and jackets for everyone. Fresh drops every week.
          </p>
          <div className="row" style={{ marginTop: 18 }}>
            <Link to="/shop" className="btn btn-coral">Shop the drop →</Link>
            <Link to="/register" className="btn btn-sky">Create account</Link>
          </div>
        </motion.div>

        <motion.div className="hero-art" initial={{ scale: 0.8, rotate: -4 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 120 }}>
          <svg width="320" height="320" viewBox="0 0 320 320">
            <circle cx="160" cy="160" r="150" fill="#ffd23f" stroke="#1d1d2b" strokeWidth="6" />
            <motion.g animate={{ y: [0, -10, 0] }} transition={{ duration: 2, repeat: Infinity }}>
              <path d="M90 130 L125 100 L195 100 L230 130 L212 160 L212 240 L108 240 L108 160 Z" fill="#ff5a36" stroke="#1d1d2b" strokeWidth="6" />
              <circle cx="160" cy="80" r="34" fill="#ffe0b2" stroke="#1d1d2b" strokeWidth="6" />
              <circle cx="148" cy="76" r="5" fill="#1d1d2b" />
              <circle cx="172" cy="76" r="5" fill="#1d1d2b" />
              <path d="M146 92 Q160 106 174 92" fill="none" stroke="#1d1d2b" strokeWidth="5" strokeLinecap="round" />
            </motion.g>
          </svg>
        </motion.div>
      </section>

      <section className="row" style={{ marginBottom: 24 }}>
        {CATS.map((c) => (
          <Link key={c} to={`/shop?category=${encodeURIComponent(c)}`} className="btn btn-ghost btn-sm">{c}</Link>
        ))}
      </section>

      <h2 style={{ fontSize: '2.4rem', margin: '10px 0' }}>Fresh arrivals</h2>
      {products.length === 0 ? (
        <div className="card center">New drop coming soon! 🎨</div>
      ) : (
        <div className="grid">
          {products.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
        </div>
      )}
    </>
  );
}
