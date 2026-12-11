import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api';
import ProductCard from '../components/ProductCard.jsx';
import HeroFighter from '../components/HeroFighter.jsx';

const CATS = ['T-Shirts'];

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
            Cartoon-fun tees for everyone. Fresh drops every week.
          </p>
          <div className="row" style={{ marginTop: 18 }}>
            <Link to="/shop" className="btn btn-coral">Shop the drop →</Link>
            <Link to="/register" className="btn btn-sky">Create account</Link>
          </div>
        </motion.div>

        <motion.div className="hero-art" initial={{ scale: 0.8, rotate: -4 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 120 }}>
          <HeroFighter />
        </motion.div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          <span>NEW DROPS ✦ CARTOON STREETWEAR ✦</span>
          <span>NEW DROPS ✦ ANIME STREETWEAR ✦</span>
        </div>
      </div>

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