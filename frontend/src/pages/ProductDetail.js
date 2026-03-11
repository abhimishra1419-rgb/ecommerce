import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();
  const { API } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API}/products/${id}`)
      .then(r => setProduct(r.data))
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;
  if (!product) return <div style={{textAlign:'center',padding:80}}>Product not found</div>;

  const imageUrl = product.image?.startsWith('/uploads')
    ? `http://localhost:5000${product.image}`
    : product.image || 'https://via.placeholder.com/500x500?text=Product';

  return (
    <div className="container" style={{padding: '48px 24px'}}>
      <button onClick={() => navigate(-1)} style={styles.back}>← Back</button>
      <div style={styles.grid}>
        <div style={styles.imgWrap}>
          <img src={imageUrl} alt={product.name} style={styles.img}
            onError={e => e.target.src='https://via.placeholder.com/500x500?text=Product'} />
        </div>
        <div style={styles.info}>
          <span style={styles.cat}>{product.category}</span>
          <h1 style={styles.name}>{product.name}</h1>
          <div style={styles.priceRow}>
            <span style={styles.price}>₹{product.price.toFixed(2)}</span>
            {product.discount > 0 && <span style={styles.discount}>{product.discount}% OFF</span>}
          </div>
          <p style={styles.desc}>{product.description}</p>
          <div style={styles.stockInfo}>
            {product.stock > 0
              ? <span style={{color: '#10b981'}}>✓ In Stock ({product.stock} available)</span>
              : <span style={{color: '#ef4444'}}>✗ Out of Stock</span>}
          </div>
          {product.stock > 0 && (
            <div style={styles.qtyRow}>
              <label style={{marginBottom:0}}>Quantity:</label>
              <div style={styles.qtyControls}>
                <button style={styles.qtyBtn} onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span style={styles.qtyNum}>{qty}</span>
                <button style={styles.qtyBtn} onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
              </div>
            </div>
          )}
          <div style={styles.btns}>
            <button className="btn btn-primary" disabled={product.stock === 0}
              onClick={() => { addToCart(product, qty); toast.success('Added to cart!'); }}>
              🛒 Add to Cart
            </button>
            <button className="btn btn-outline" disabled={product.stock === 0}
              onClick={() => { addToCart(product, qty); navigate('/checkout'); }}>
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  back: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, color: '#6b7280', marginBottom: 32, fontFamily: 'DM Sans, sans-serif', padding: 0 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60 },
  imgWrap: { borderRadius: 20, overflow: 'hidden', aspectRatio: '1', background: '#f3f4f6' },
  img: { width: '100%', height: '100%', objectFit: 'cover' },
  info: { padding: '20px 0' },
  cat: { fontSize: 12, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 2, fontWeight: 600 },
  name: { fontFamily: 'Playfair Display, serif', fontSize: 36, marginTop: 8, marginBottom: 16, color: '#1a1a2e' },
  priceRow: { display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 },
  price: { fontSize: 32, fontWeight: 700, color: '#e94560' },
  discount: { background: '#fef3c7', color: '#92400e', padding: '4px 10px', borderRadius: 6, fontWeight: 600, fontSize: 14 },
  desc: { color: '#4b5563', lineHeight: 1.8, marginBottom: 24, fontSize: 15 },
  stockInfo: { marginBottom: 20, fontSize: 14, fontWeight: 500 },
  qtyRow: { display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28 },
  qtyControls: { display: 'flex', alignItems: 'center', border: '2px solid #e5e7eb', borderRadius: 10, overflow: 'hidden' },
  qtyBtn: { background: '#f3f4f6', border: 'none', width: 40, height: 40, fontSize: 20, cursor: 'pointer' },
  qtyNum: { width: 50, textAlign: 'center', fontWeight: 700, fontSize: 16 },
  btns: { display: 'flex', gap: 16 }
};