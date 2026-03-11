import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
const STATUS_ICONS = { pending:'⏳', confirmed:'✅', processing:'⚙️', shipped:'🚚', delivered:'🎉', cancelled:'❌' };
const STATUS_DESC = {
  pending: 'Your order has been received',
  confirmed: 'Payment confirmed, preparing your order',
  processing: 'Your order is being packed',
  shipped: 'Your order is on the way!',
  delivered: 'Order delivered successfully!'
};

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const { API } = useAuth();

  useEffect(() => {
    axios.get(`${API}/orders/${id}`).then(r => setOrder(r.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loading"><div className="spinner"/></div>;
  if (!order) return <div style={{textAlign:'center',padding:80}}>Order not found</div>;

  const getImageUrl = (img) => img?.startsWith('/uploads') ? `http://localhost:5000${img}` : img || 'https://via.placeholder.com/60x60?text=P';
  const currentStepIndex = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="container" style={{padding:'48px 24px'}}>
      <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:32}}>
        <div>
          <Link to="/orders" style={{color:'#6b7280', fontSize:14}}>← Back to Orders</Link>
          <h1 style={{fontFamily:'Playfair Display, serif', fontSize:32, marginTop:8}}>
            Order #{order._id.slice(-8).toUpperCase()}
          </h1>
          <p style={{color:'#6b7280'}}>Placed on {new Date(order.createdAt).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}</p>
        </div>
        <span className={`badge badge-${order.status}`} style={{fontSize:14, padding:'8px 16px'}}>
          {STATUS_ICONS[order.status]} {order.status.charAt(0).toUpperCase()+order.status.slice(1)}
        </span>
      </div>

      {order.status !== 'cancelled' && (
        <div className="card" style={{padding:32, marginBottom:24}}>
          <h2 style={{fontFamily:'Playfair Display, serif', fontSize:22, marginBottom:28}}>📍 Order Tracking</h2>
          {order.trackingNumber && (
            <p style={{marginBottom:20, color:'#6b7280'}}>Tracking: <strong style={{color:'#1a1a2e'}}>{order.trackingNumber}</strong></p>
          )}
          <div style={styles.timeline}>
            {STATUS_STEPS.map((status, i) => {
              const done = i <= currentStepIndex;
              const current = i === currentStepIndex;
              return (
                <div key={status} style={styles.timelineStep}>
                  <div style={{...styles.timelineDot, ...(done ? styles.dotDone : {}), ...(current ? styles.dotCurrent : {})}}>
                    {done ? '✓' : i+1}
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div style={{...styles.timelineLine, ...(done && i < currentStepIndex ? styles.lineDone : {})}} />
                  )}
                  <div style={styles.timelineLabel}>
                    <p style={{fontWeight:600, fontSize:13}}>{status.charAt(0).toUpperCase()+status.slice(1)}</p>
                    <p style={{fontSize:11, color:'#9ca3af', marginTop:2}}>{STATUS_DESC[status]}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div style={styles.layout}>
        <div>
          <div className="card" style={{padding:24, marginBottom:20}}>
            <h2 style={{fontFamily:'Playfair Display, serif', fontSize:20, marginBottom:20}}>Order Items</h2>
            {order.items.map(item => (
              <div key={item._id} style={styles.itemRow}>
                <img src={getImageUrl(item.image)} alt={item.name} style={styles.itemImg} onError={e=>e.target.src='https://via.placeholder.com/60x60?text=P'} />
                <div style={{flex:1}}>
                  <p style={{fontWeight:600}}>{item.name}</p>
                  <p style={{color:'#6b7280', fontSize:13}}>Qty: {item.quantity}</p>
                </div>
                <p style={{fontWeight:700}}>₹{(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>

          <div className="card" style={{padding:24}}>
            <h2 style={{fontFamily:'Playfair Display, serif', fontSize:20, marginBottom:20}}>Activity Log</h2>
            {order.statusHistory?.map((h, i) => (
              <div key={i} style={styles.historyItem}>
                <div style={styles.historyDot}/>
                <div>
                  <p style={{fontWeight:600, fontSize:14}}>{h.note || h.status}</p>
                  <p style={{fontSize:12, color:'#9ca3af'}}>{new Date(h.timestamp).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="card" style={{padding:24, marginBottom:16}}>
            <h2 style={{fontFamily:'Playfair Display, serif', fontSize:20, marginBottom:20}}>Order Summary</h2>
            {[['Subtotal', order.itemsPrice], ['Shipping', order.shippingPrice], ['Tax', order.taxPrice]].map(([label, val]) => (
              <div key={label} style={styles.summaryRow}>
                <span style={{color:'#6b7280'}}>{label}</span>
                <span>{val === 0 && label === 'Shipping' ? 'FREE' : `$${val?.toFixed(2)}`}</span>
              </div>
            ))}
            <div style={{...styles.summaryRow, borderTop:'2px solid #e5e7eb', paddingTop:12, marginTop:8, fontWeight:700, fontSize:18}}>
              <span>Total</span><span style={{color:'#e94560'}}>${order.totalPrice.toFixed(2)}</span>
            </div>
            <div style={{marginTop:16, padding:12, background:'#f9fafb', borderRadius:8}}>
              <p style={{fontSize:13, color:'#6b7280'}}>Payment: <strong>{order.paymentMethod}</strong></p>
              <p style={{fontSize:13, color: order.isPaid ? '#10b981' : '#f59e0b', marginTop:4}}>
                {order.isPaid ? '✅ Payment Confirmed' : '⏳ Awaiting Payment'}
              </p>
            </div>
          </div>

          <div className="card" style={{padding:24}}>
            <h2 style={{fontFamily:'Playfair Display, serif', fontSize:20, marginBottom:16}}>Delivery Address</h2>
            <p style={{color:'#4b5563', lineHeight:1.8}}>
              {order.shippingAddress?.street}<br/>
              {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zip}<br/>
              {order.shippingAddress?.country}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  timeline: { display: 'flex', alignItems: 'flex-start', position: 'relative' },
  timelineStep: { display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, position: 'relative' },
  timelineDot: { width: 36, height: 36, borderRadius: '50%', background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12, color: '#9ca3af', zIndex: 1, flexShrink: 0 },
  dotDone: { background: '#10b981', color: 'white' },
  dotCurrent: { background: '#1a1a2e', color: 'white', boxShadow: '0 0 0 4px rgba(26,26,46,0.15)' },
  timelineLine: { position: 'absolute', top: 18, left: '50%', width: '100%', height: 2, background: '#e5e7eb', zIndex: 0 },
  lineDone: { background: '#10b981' },
  timelineLabel: { textAlign: 'center', marginTop: 12, padding: '0 4px' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' },
  itemRow: { display: 'flex', alignItems: 'center', gap: 16, padding: '12px 0', borderBottom: '1px solid #f3f4f6' },
  itemImg: { width: 60, height: 60, borderRadius: 8, objectFit: 'cover', flexShrink: 0 },
  historyItem: { display: 'flex', gap: 16, padding: '10px 0', borderBottom: '1px solid #f3f4f6', alignItems: 'flex-start' },
  historyDot: { width: 10, height: 10, borderRadius: '50%', background: '#1a1a2e', marginTop: 5, flexShrink: 0 },
  summaryRow: { display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 14 }
};