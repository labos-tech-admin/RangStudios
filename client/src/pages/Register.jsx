import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api, errMsg } from '../api';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/auth/register', form);
      saveSession(data.token, data.user);
      toast.success('Account created! Welcome to the gang 🎉');
      navigate('/account');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 480, margin: '20px auto' }}>
      <h1 style={{ fontSize: '2.8rem', margin: '0 0 10px' }}>Join the fun! 🎨</h1>
      <form onSubmit={submit}>
        {[
          ['name', 'Full name', 'text', true],
          ['email', 'Email', 'email', true],
          ['phone', 'Mobile number', 'tel', false],
          ['password', 'Password (min 6 characters)', 'password', true],
        ].map(([k, label, type, req]) => (
          <div className="field" key={k}>
            <label className="label">{label}</label>
            <input className="input" type={type} required={req} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
          </div>
        ))}
        <button className="btn btn-coral" style={{ width: '100%' }} disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
      </form>
      <p style={{ textAlign: 'center', fontWeight: 700 }}>
        Already a member? <Link to="/login" style={{ color: 'var(--coral)' }}>Log in</Link>
      </p>
    </div>
  );
}
