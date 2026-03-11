import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, login, API } = useAuth();
  const [tab, setTab] = useState('info');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', phone: '', street: '', city: '', state: '', zip: '', country: '',
    currentPassword: '', newPassword: '', confirmPassword: ''
  });

  useEffect(() => {
    if (user) setForm(f => ({
      ...f, name: user.name || '', phone: user.phone || '',
      street: user.address?.street || '', city: user.address?.city || '',
      state: user.address?.state || '', zip: user.address?.zip || '',
      country: user.address?.country || ''
    }));
  }, [user]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: form.name, phone: form.phone,
        address: { street: form.street, city: form.city, state: form.state, zip: form.zip, country: form.country }
      };
      if (form.newPassword) {
        if (form.newPassword !== form.confirmPassword) return toast.error('Passwords do not match');
        payload.currentPassword = form.currentPassword;
        payload.newPassword = form.newPassword;
      }
      const { data } = await axios.put(`${API}/users/profile`, payload);
      login({ ...user, ...data });
      toast.success('Profile updated!');
      setForm(f => ({...f, currentPassword:'', newPassword:'', confirmPassword:''}));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="container" style={{padding:'48px 24px', maxWidth:800}}>
      <div style={styles.header}>
        <div style={styles.avatar}>{user?.name?.charAt(0).toUpperCase()}</div>
        <div>
          <h1 style={{fontFamily:'Playfair Display, serif', fontSize:28}}>{user?.name}</h1>
          <p style={{color:'#6b7280'}}>{user?.email}</p>
          <span style={{...styles.roleBadge, background: user?.role === 'admin' ? '#fef3c7' : '#dbeafe', color: user?.role === 'admin' ? '#92400e' : '#1e40af'}}>
            {user?.role === 'admin' ? '👑 Admin' : '🛍️ Customer'}
          </span>
        </div>
      </div>

      <div style={styles.tabs}>
        {[['info','👤 Personal Info'], ['address','📍 Address'], ['security','🔒 Security']].map(([key, label]) => (
          <button key={key} style={{...styles.tab, ...(tab === key ? styles.tabActive : {})}} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={saveProfile} className="card" style={{padding:32}}>
        {tab === 'info' && (
          <div style={{display:'flex', flexDirection:'column', gap:20}}>
            <h2 style={styles.sectionTitle}>Personal Information</h2>
            <div><label>Full Name</label><input value={form.name} onChange={e => setForm({...form, name:e.target.value})} /></div>
            <div><label>Email</label><input value={user?.email} disabled style={{background:'#f3f4f6', color:'#6b7280'}} /></div>
            <div><label>Phone</label><input placeholder="+1 (555) 000-0000" value={form.phone} onChange={e => setForm({...form, phone:e.target.value})} /></div>
          </div>
        )}
        {tab === 'address' && (
          <div style={{display:'flex', flexDirection:'column', gap:20}}>
            <h2 style={styles.sectionTitle}>Delivery Address</h2>
            <div><label>Street</label><input placeholder="123 Main St" value={form.street} onChange={e => setForm({...form, street:e.target.value})} /></div>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:16}}>
              <div><label>City</label><input value={form.city} onChange={e => setForm({...form, city:e.target.value})} /></div>
              <div><label>State</label><input value={form.state} onChange={e => setForm({...form, state:e.target.value})} /></div>
              <div><label>ZIP</label><input value={form.zip} onChange={e => setForm({...form, zip:e.target.value})} /></div>
              <div><label>Country</label><input value={form.country} onChange={e => setForm({...form, country:e.target.value})} /></div>
            </div>
          </div>
        )}
        {tab === 'security' && (
          <div style={{display:'flex', flexDirection:'column', gap:20}}>
            <h2 style={styles.sectionTitle}>Change Password</h2>
            <div><label>Current Password</label><input type="password" value={form.currentPassword} onChange={e => setForm({...form, currentPassword:e.target.value})} /></div>
            <div><label>New Password</label><input type="password" value={form.newPassword} onChange={e => setForm({...form, newPassword:e.target.value})} /></div>
            <div><label>Confirm New Password</label><input type="password" value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword:e.target.value})} /></div>
          </div>
        )}
        <button className="btn btn-primary" type="submit" disabled={loading} style={{marginTop:24}}>
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

const styles = {
  header: { display: 'flex', alignItems: 'center', gap: 24, marginBottom: 40 },
  avatar: { width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, #1a1a2e, #e94560)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, flexShrink: 0 },
  roleBadge: { display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, marginTop: 8 },
  tabs: { display: 'flex', gap: 4, marginBottom: 24, background: '#f3f4f6', padding: 4, borderRadius: 12 },
  tab: { flex: 1, padding: '10px 16px', border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: 10, fontFamily: 'DM Sans, sans-serif', fontWeight: 500, fontSize: 14, color: '#6b7280' },
  tabActive: { background: 'white', color: '#1a1a2e', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
  sectionTitle: { fontFamily: 'Playfair Display, serif', fontSize: 22 }
};