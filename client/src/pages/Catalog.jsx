import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import ProductCard from '../components/ProductCard.jsx';

const CATEGORIES = ['', 'T-Shirts', 'Shirts', 'Hoodies', 'Jeans', 'Joggers', 'Shorts', 'Jackets', 'Kids', 'Accessories'];

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const category = params.get('category') || '';
  const gender = params.get('gender') || '';
  const search = params.get('search') || '';
  const sort = params.get('sort') || 'newest';

  useEffect(() => {
    setLoading(true);
    api
      .get('/products', { params: { category, gender, search, sort } })
      .then((r) => setProducts(r.data))
      .finally(() => setLoading(false));
  }, [category, gender, search, sort]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  return (
    <>
      <h1 style={{ fontSize: '3rem', margin: '0 0 12px' }}>The Shop</h1>

      <div className="filters">
        <input className="input" placeholder="Search tees, hoodies…" defaultValue={search}
          onKeyDown={(e) => e.key === 'Enter' && update('search', e.currentTarget.value.trim())} />
        <select className="select" value={category} onChange={(e) => update('category', e.target.value)}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c || 'All categories'}</option>)}
        </select>
        <select className="select" value={gender} onChange={(e) => update('gender', e.target.value)}>
          <option value="">Everyone</option>
          <option>Men</option><option>Women</option><option>Unisex</option><option>Kids</option>
        </select>
        <select className="select" value={sort} onChange={(e) => update('sort', e.target.value)}>
          <option value="newest">Newest</option>
          <option value="priceAsc">Price: low to high</option>
          <option value="priceDesc">Price: high to low</option>
        </select>
      </div>

      {loading ? (
        <div className="center"><div className="bouncer">Loading…</div></div>
      ) : products.length === 0 ? (
        <div className="card center">No outfits match that. Try another filter! 🔍</div>
      ) : (
        <div className="grid">
          {products.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
        </div>
      )}
    </>
  );
}
