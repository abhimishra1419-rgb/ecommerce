import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { API } = useAuth();

  useEffect(() => {
    axios.get(`${API}/orders/my`).then(r => setOrders(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading"><div className="spinner"/></div>;

  return (
    <div className="container" style={{padding:'48px 24px'}}>
      <h1 style={{fontFamily:'Playfair Display, serif', fontSize:36, marginBottom:32}}>My Orders</h1>
      {orders.length === 0 ? (
        <div style={{textAlign:'center', padding:'80px 0'}}>
          <p style={{fontSize:64}}>📦</p>
          <h2 style={{fontFamily:'Playfair Display, serif', marginTop:16}}>No orders yet</h2>
          <Link to="/" className="btn btn-primary" style={{marginTop:24, display:'inline-flex'}}>Shop Now</Link>
        </div>
      ) : (
        <div style={{display:'flex', flexDirection:'column', gap:16}}>
          {orders.map(order => (
            <div key={order._id} className="card" style={{padding:24}}>
              <div style={styles.orderHeader}>
                <div>
                  <p style={{fontSize:13, color:'#6b7280'}}>Order #{order._id.slice(-8).toUpperCase()}</p>
                  <p style={{fontWeight:600, marginTop:2}}>{new Date(order.createdAt).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}</p>
                </div>
                <span className={`badge badge-${order.status}`}>{order.status.charAt(0).toUpperCase()+order.status.slice(1)}</span>
                <div style={{textAlign:'right'}}>
                  <p style={{fontWeight:700, fontSize:20, color:'#e94560'}}>${order.totalPrice.toFixed(2)}</p>
                  <p style={{fontSize:13, color:'#6b7280'}}>{order.items.length} item(s)</p>
                </div>
              </div>
              <div style={styles.orderItems}>
                {order.items.slice(0,3).map(item => (
                  <span key={item._id} style={styles.itemChip}>{item.name} ×{item.quantity}</span>
                ))}
                {order.items.length > 3 && <span style={styles.itemChip}>+{order.items.length-3} more</span>}
              </div>
              <div style={styles.orderFooter}>
                <span style={{fontSize:13, color:'#6b7280'}}>{order.isPaid ? '✅ Paid' : '⏳ Pending'}</span>
                <Link to={`/orders/${order._id}`} className="btn btn-outline btn-sm">Track Order →</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  orderHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  orderItems: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 },
  itemChip: { background: '#f3f4f6', padding: '4px 10px', borderRadius: 6, fontSize: 12, color: '#4b5563' },
  orderFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f3f4f6', paddingTop: 16 }
};