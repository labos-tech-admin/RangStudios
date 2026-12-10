import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { imgUrl, money } from '../api';

export default function ProductCard({ product, index = 0 }) {
  const soldOut = product.totalStock === 0;
  const discount = product.mrp > product.price ? Math.round(100 - (product.price / product.mrp) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.6) }}
      whileHover={{ y: -6, rotate: -0.5 }}
    >
      <Link to={`/product/${product._id}`} className="card product-card">
        <div className="product-img">
          {product.images?.[0] ? (
            <img src={imgUrl(product.images[0])} alt={product.name} loading="lazy" />
          ) : (
            <div className="placeholder">👕</div>
          )}
          {soldOut && <span className="badge badge-danger sold-out">Sold out</span>}
          {!soldOut && discount > 0 && <span className="badge badge-warn sold-out">{discount}% OFF</span>}
        </div>
        <div className="product-body">
          <div className="product-name">{product.name}</div>
          <div className="muted">{product.category} · {product.gender}</div>
          <div className="price">
            {money(product.price)}
            {product.mrp > product.price && <s>{money(product.mrp)}</s>}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
