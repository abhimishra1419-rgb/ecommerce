import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: 'admin@shopease.com', password: 'Admin@123' });
  const [loading, setLoading] = useState(false);
  const { login, API } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/auth/login`, form);
      login(data);
      toast.success(`Welcome back, ${data.name}! 👋`);
      navigate(data.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logoCircle}>🖨️</div>
          <h1 style={styles.title}>PRINTER PARTS POINT</h1>
          <p style={styles.sub}>Sign in to your account</p>
        </div>

        {/* <div style={styles.quickBtns}>
          <button type="button" style={styles.quickBtn}
            onClick={() => setForm({ email: 'admin@shopease.com', password: 'Admin@123' })}>
            👑 Admin Login
          </button>
          <button type="button" style={styles.quickBtnBlue}
            onClick={() => setForm({ email: 'customer@demo.com', password: 'Demo@123' })}>
            🛍️ Customer Login
          </button>
        </div> */}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div>
            <label>Email Address</label>
            <input type="email" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div>
            <label>Password</label>
            <input type="password" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          <div style={styles.hintBox}>
            {/* <span style={styles.hintBadge}>👑 Admin</span> */}
            {/* <span style={styles.hintText}>admin@shopease.com / Admin@123</span> */}
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: 14 }}>
            {loading ? 'Signing in...' : '→ Sign In'}
          </button>
        </form>

        <p style={styles.footer}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#00bcd4', fontWeight: 600 }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #0d47a1 0%, #00bcd4 100%)', padding: 20 },
  card: { background: 'white', borderRadius: 12, padding: 36, width: '100%', maxWidth: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' },
  header: { textAlign: 'center', marginBottom: 24 },
  logoCircle: { fontSize: 48, marginBottom: 10 },
  title: { fontFamily: 'Rajdhani, sans-serif', fontSize: 22, fontWeight: 700, color: '#0d47a1', letterSpacing: 1 },
  sub: { color: '#6b7280', fontSize: 14, marginTop: 4 },
  quickBtns: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 },
  quickBtn: { background: '#fef3c7', border: '2px solid #fde68a', borderRadius: 8, padding: '10px 12px', cursor: 'pointer', fontFamily: 'Poppins, sans-serif', fontWeight: 600, fontSize: 13, color: '#92400e' },
  quickBtnBlue: { background: '#dbeafe', border: '2px solid #bfdbfe', borderRadius: 8, padding: '10px 12px', cursor: 'pointer', fontFamily: 'Poppins, sans-serif', fontWeight: 600, fontSize: 13, color: '#1e40af' },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  hintBox: { display: 'flex', alignItems: 'center', gap: 10, background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '10px 14px' },
  hintBadge: { background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: 6, fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' },
  hintText: { fontSize: 12, color: '#166534', fontFamily: 'monospace' },
  footer: { textAlign: 'center', marginTop: 20, fontSize: 13, color: '#6b7280' }
};