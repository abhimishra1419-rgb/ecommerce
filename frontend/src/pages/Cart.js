import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const getImageUrl = (img) => img?.startsWith('/uploads')
    ? `http://localhost:5000${img}`
    : img || 'https://via.placeholder.com/80x80?text=P';

  if (cart.length === 0) return (
    <div style={{ textAlign: 'center', padding: '100px 20px' }}>
      <p style={{ fontSize: 64 }}>🛒</p>
      <h2 style={{ fontFamily: 'Playfair Display, serif', marginTop: 16 }}>Your cart is empty</h2>
      <p style={{ color: '#6b7280', margin: '12px 0 32px' }}>Discover amazing products to add</p>
      <Link to="/" className="btn btn-primary">Start Shopping</Link>
    </div>
  );

  // ✅ ₹500 free shipping, ₹49 shipping fee, 18% GST
  const FREE_SHIPPING_THRESHOLD = 500;
  const shipping = cartTotal >= FREE_SHIPPING_THRESHOLD ? 0 : 49;
  const tax = cartTotal * 0.18;
  const total = cartTotal + shipping + tax;

  return (
    <div className="container" style={{ padding: '48px 24px' }}>
      <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 36, marginBottom: 32 }}>
        Shopping Cart
      </h1>

      <div style={styles.layout}>

        {/* Cart Items */}
        <div style={styles.items}>
          {cart.map(item => (
            <div key={item._id} style={styles.item} className="card">
              <img
                src={getImageUrl(item.image)}
                alt={item.name}
                style={styles.img}
                onError={e => e.target.src = 'https://via.placeholder.com/80x80?text=P'}
              />
              <div style={styles.itemInfo}>
                <h3 style={{ fontWeight: 600, marginBottom: 4 }}>{item.name}</h3>
                <p style={{ color: '#6b7280', fontSize: 13 }}>{item.category}</p>
                <p style={{ color: '#e94560', fontWeight: 700, marginTop: 4 }}>
                  ₹{item.price.toFixed(2)}
                </p>
              </div>
              <div style={styles.qtyControls}>
                <button style={styles.qBtn}
                  onClick={() => updateQuantity(item._id, item.quantity - 1)}>−</button>
                <span style={{ fontWeight: 700, minWidth: 30, textAlign: 'center' }}>
                  {item.quantity}
                </span>
                <button style={styles.qBtn}
                  onClick={() => updateQuantity(item._id, item.quantity + 1)}>+</button>
              </div>
              <div style={{ minWidth: 80, textAlign: 'right' }}>
                <p style={{ fontWeight: 700, fontSize: 16 }}>
                  ₹{(item.price * item.quantity).toFixed(2)}
                </p>
                <button onClick={() => removeFromCart(item._id)} style={styles.removeBtn}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div style={styles.summary} className="card">
          <h2 style={{ fontFamily: 'Playfair Display, serif', marginBottom: 24 }}>
            Order Summary
          </h2>

          {/* Subtotal */}
          <div style={styles.summaryRow}>
            <span>Subtotal</span>
            <span>₹{cartTotal.toFixed(2)}</span>
          </div>

          {/* Shipping */}
          <div style={styles.summaryRow}>
            <span>Shipping</span>
            <span>
              {shipping === 0
                ? <span style={{ color: '#10b981', fontWeight: 600 }}>FREE</span>
                : `₹${shipping.toFixed(2)}`}
            </span>
          </div>

          {/* Free shipping progress message */}
          {shipping > 0 && (
            <div style={styles.freeShippingNote}>
              🚚 Add <strong>₹{(FREE_SHIPPING_THRESHOLD - cartTotal).toFixed(2)}</strong> more for FREE shipping!
            </div>
          )}

          {/* Free shipping achieved */}
          {shipping === 0 && (
            <div style={styles.freeShippingAchieved}>
              🎉 You've got FREE shipping!
            </div>
          )}

          {/* GST 18% */}
          <div style={styles.summaryRow}>
            <span>GST (18%)</span>
            <span>₹{tax.toFixed(2)}</span>
          </div>

          {/* GST breakdown note */}
          <div style={styles.gstNote}>
            <p>Includes CGST (9%) + SGST (9%)</p>
          </div>

          {/* Total */}
          <div style={{ ...styles.summaryRow, ...styles.totalRow }}>
            <span>Total</span>
            <span style={{ color: '#e94560' }}>₹{total.toFixed(2)}</span>
          </div>

          {/* Savings info */}
          {shipping === 0 && (
            <div style={styles.savingsNote}>
              💰 You saved <strong>₹500</strong> on shipping!
            </div>
          )}

          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '14px', marginTop: 8 }}
            onClick={() => user ? navigate('/checkout') : navigate('/login')}
          >
            {user ? 'Proceed to Checkout →' : 'Login to Checkout'}
          </button>

          <Link to="/" style={{ display: 'block', textAlign: 'center', marginTop: 16, color: '#6b7280', fontSize: 14 }}>
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  layout: { display: 'grid', gridTemplateColumns: '1fr 360px', gap: 32, alignItems: 'start' },
  items: { display: 'flex', flexDirection: 'column', gap: 16 },
  item: { display: 'flex', alignItems: 'center', gap: 20, padding: 20 },
  img: { width: 80, height: 80, borderRadius: 10, objectFit: 'cover', flexShrink: 0 },
  itemInfo: { flex: 1 },
  qtyControls: { display: 'flex', alignItems: 'center', gap: 12, border: '2px solid #e5e7eb', borderRadius: 8, padding: '6px 12px' },
  qBtn: { background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', fontWeight: 700 },
  removeBtn: { background: 'none', border: 'none', color: '#e94560', cursor: 'pointer', fontSize: 12, marginTop: 8, fontFamily: 'DM Sans, sans-serif' },
  summary: { padding: 28, position: 'sticky', top: 80 },
  summaryRow: { display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 15 },
  totalRow: { borderTop: '2px solid #e5e7eb', paddingTop: 16, marginTop: 8, fontWeight: 700, fontSize: 18 },
  freeShippingNote: { fontSize: 12, color: '#065f46', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 8, padding: '8px 12px', marginBottom: 12, marginTop: -4 },
  freeShippingAchieved: { fontSize: 12, color: '#065f46', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 8, padding: '8px 12px', marginBottom: 12, marginTop: -4, fontWeight: 600, textAlign: 'center' },
  gstNote: { fontSize: 11, color: '#9ca3af', marginBottom: 12, marginTop: -6, paddingLeft: 2 },
  savingsNote: { fontSize: 12, color: '#065f46', background: '#f0fdf4', borderRadius: 8, padding: '8px 12px', marginBottom: 12, textAlign: 'center' }
};