import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, errMsg } from '../api';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/auth/login', form);
      saveSession(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      const from = location.state?.from;
      navigate(from || (data.user.role === 'admin' ? '/admin' : '/account'));
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 440, margin: '20px auto' }}>
      <h1 style={{ fontSize: '2.8rem', margin: '0 0 10px' }}>Hey there! 👋</h1>
      <p className="muted" style={{ marginTop: 0 }}>Log in to track orders and raise support tickets.</p>
      <form onSubmit={submit}>
        <div className="field">
          <label className="label">Email</label>
          <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="field">
          <label className="label">Password</label>
          <input className="input" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <button className="btn btn-coral" style={{ width: '100%' }} disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p style={{ textAlign: 'center', fontWeight: 700 }}>
        New here? <Link to="/register" style={{ color: 'var(--coral)' }}>Create an account</Link>
      </p>
    </div>
  );
}
