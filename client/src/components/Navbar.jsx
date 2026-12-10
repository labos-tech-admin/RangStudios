import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">RangStudios</Link>
        <nav className="nav-links">
          <Link to="/shop">Shop</Link>
          <Link to="/cart" className="cart-pill">
            🛒 Cart
            {count > 0 && <span className="cart-count">{count}</span>}
          </Link>
          {user ? (
            <>
              {user.role === 'admin' ? <Link to="/admin">Admin</Link> : <Link to="/account">My Account</Link>}
              <button className="btn btn-sm btn-ghost" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn btn-sm btn-coral">Join Free</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
