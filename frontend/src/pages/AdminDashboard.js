import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ orders: [], products: 0, users: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);
  const { API } = useAuth();

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/orders`),
      axios.get(`${API}/products`),
      axios.get(`${API}/users`)
    ]).then(([ordersRes, productsRes, usersRes]) => {
      const orders = ordersRes.data;
      const revenue = orders.filter(o => o.isPaid).reduce((sum, o) => sum + o.totalPrice, 0);
      setStats({ orders: orders.slice(0,5), products: productsRes.data.total, users: usersRes.data.length, revenue });
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading"><div className="spinner"/></div>;

  const statCards = [
    { label: 'Total Revenue', value: `$${stats.revenue.toFixed(2)}`, icon: '💰', color: '#10b981' },
    { label: 'Total Orders', value: stats.orders.length, icon: '📦', color: '#3b82f6' },
    { label: 'Products', value: stats.products || 0, icon: '🛍️', color: '#8b5cf6' },
    { label: 'Customers', value: Math.max(0, stats.users - 1), icon: '👥', color: '#f59e0b' }
  ];

  return (
    <div className="container" style={{padding:'48px 24px'}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:40}}>
        <div>
          <h1 style={{fontFamily:'Playfair Display, serif', fontSize:36}}>Admin Dashboard</h1>
          <p style={{color:'#6b7280', marginTop:4}}>Welcome back! Here's what's happening.</p>
        </div>
        <div style={{display:'flex', gap:12}}>
          <Link to="/admin/products" className="btn btn-primary">+ Add Product</Link>
          <Link to="/admin/orders" className="btn btn-outline">Manage Orders</Link>
        </div>
      </div>

      <div className="grid grid-4" style={{marginBottom:40}}>
        {statCards.map(s => (
          <div key={s.label} className="card" style={{padding:24}}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
              <div>
                <p style={{fontSize:13, color:'#6b7280', marginBottom:8}}>{s.label}</p>
                <p style={{fontSize:28, fontWeight:700, color:s.color}}>{s.value}</p>
              </div>
              <span style={{fontSize:36}}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{padding:32}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24}}>
          <h2 style={{fontFamily:'Playfair Display, serif', fontSize:22}}>Recent Orders</h2>
          <Link to="/admin/orders" style={{color:'#e94560', fontSize:14, fontWeight:600}}>View All →</Link>
        </div>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              {['Order ID', 'Customer', 'Date', 'Total', 'Status', 'Action'].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stats.orders.map(order => (
              <tr key={order._id} style={styles.tr}>
                <td style={styles.td}>#{order._id.slice(-6).toUpperCase()}</td>
                <td style={styles.td}>{order.user?.name || 'N/A'}</td>
                <td style={styles.td}>{new Date(order.createdAt).toLocaleDateString()}</td>
                <td style={styles.td}><strong>${order.totalPrice.toFixed(2)}</strong></td>
                <td style={styles.td}><span className={`badge badge-${order.status}`}>{order.status}</span></td>
                <td style={styles.td}><Link to={`/orders/${order._id}`} style={{color:'#e94560', fontSize:13}}>View</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {stats.orders.length === 0 && (
          <p style={{textAlign:'center', padding:'40px 0', color:'#6b7280'}}>No orders yet</p>
        )}
      </div>
    </div>
  );
}

const styles = {
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f9fafb' },
  th: { padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' },
  tr: { borderBottom: '1px solid #f3f4f6' },
  td: { padding: '14px 16px', fontSize: 14 }
};