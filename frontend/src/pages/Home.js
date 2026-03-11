import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  'Laser Printer Parts',
  'DMP Printer Parts',
  'Inkjet Printer Parts',
  'Scanner Parts',
  'Thermal / POS Printer Parts',
  'Toner Spare Parts',
  'Complete Printer'
];

// ✅ Single source of truth — change once, updates everywhere
const WHATSAPP_LINK = 'https://whatsapp.com/channel/0029Vb79aBZKbYMOGYYph53P';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState('');
  const { addToCart } = useCart();
  const { API } = useAuth();

  useEffect(() => {
    const cat = searchParams.get('category') || '';
    setActiveCategory(cat);
    setPage(1);
  }, [searchParams]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (activeCategory) params.category = activeCategory;
      if (sort) params.sort = sort;
      if (search) params.search = search;
      const { data } = await axios.get(`${API}/products`, { params });
      setProducts(data.products);
      setTotalPages(data.pages);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [activeCategory, sort, page, API]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const getImageUrl = (img) =>
    img?.startsWith('/uploads')
      ? `http://localhost:5000${img}`
      : img || 'https://via.placeholder.com/300x300?text=Product';

  const getSavings = (product) => {
    if (product.discount > 0) {
      return Math.round(product.price * product.discount / 100);
    }
    return 0;
  };

  const getOriginalPrice = (product) => {
    if (product.discount > 0) {
      return (product.price / (1 - product.discount / 100)).toFixed(2);
    }
    return null;
  };

  return (
    <div>
      {/* Search Bar */}
      <div style={styles.searchSection}>
        <div className="container">
          <form onSubmit={handleSearch} style={styles.searchForm}>
            <input
              style={styles.searchInput}
              placeholder="Search for printer parts, toner, drum units..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button type="submit" style={styles.searchBtn}>🔍 Search</button>
          </form>
        </div>
      </div>

      {/* Hero Banner */}
      <div style={styles.heroBanner}>
        <div className="container" style={styles.heroInner}>
          <div style={styles.heroContent}>
            <p style={styles.heroTag}>🖨️ India's #1 Printer Parts Store</p>
            <h1 style={styles.heroTitle}>Quality Printer Parts<br />at Best Prices</h1>
            <p style={styles.heroSub}>
              Genuine &amp; compatible parts for HP, Canon, Epson, Brother &amp; more
            </p>
            <div style={styles.heroBtns}>
              <Link to="/?category=Laser Printer Parts" className="btn btn-primary">
                Shop Now →
              </Link>

              {/* ✅ Hero WhatsApp button — opens your channel */}
              <a
                href={WHATSAPP_LINK}
                style={styles.waBtn}
                target="_blank"
                rel="noreferrer"
              >
                📱 WhatsApp Us
              </a>
            </div>
          </div>
          <div style={styles.heroStats}>
            {[['500+', 'Products'], ['10K+', 'Orders'], ['4.8★', 'Rating'], ['Free', 'Above ₹500']].map(([val, label]) => (
              <div key={label} style={styles.statBox}>
                <p style={styles.statVal}>{val}</p>
                <p style={styles.statLabel}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div style={styles.catSection}>
        <div className="container">
          <div style={styles.catScroll}>
            <button
              style={{ ...styles.catPill, ...(activeCategory === '' ? styles.catPillActive : {}) }}
              onClick={() => { setActiveCategory(''); setPage(1); }}
            >
              All Products
            </button>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                style={{ ...styles.catPill, ...(activeCategory === cat ? styles.catPillActive : {}) }}
                onClick={() => { setActiveCategory(cat); setPage(1); }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '24px 16px' }}>

        {/* Section Header */}
        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.sectionTitle}>
              {activeCategory || 'New Arrivals'}
            </h2>
            <p style={styles.sectionSub}>
              {activeCategory
                ? `Showing products in ${activeCategory}`
                : 'Latest products added to our store'}
            </p>
          </div>
          <select
            value={sort}
            onChange={e => { setSort(e.target.value); setPage(1); }}
            style={styles.sortSelect}
          >
            <option value="">Sort: Featured</option>
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="page-loading"><div className="spinner" /></div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#6b7280' }}>
            <p style={{ fontSize: 48 }}>🔍</p>
            <p style={{ fontSize: 18, marginTop: 16, fontWeight: 600 }}>No products found</p>
            <p style={{ fontSize: 14, marginTop: 8 }}>Try a different category or search term</p>
          </div>
        ) : (
          <div className="grid grid-4">
            {products.map(product => {
              const savings = getSavings(product);
              const originalPrice = getOriginalPrice(product);
              return (
                <div key={product._id} style={styles.productCard} className="card">

                  {/* Save Badge */}
                  {savings > 0 && (
                    <div style={styles.saveBadge}>Save Rs. {savings.toFixed(2)}</div>
                  )}
                  {product.stock === 0 && (
                    <div style={styles.outOfStockBadge}>Out of Stock</div>
                  )}

                  {/* Product Image */}
                  <Link to={`/product/${product._id}`}>
                    <div style={styles.imgWrap}>
                      <img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        style={styles.img}
                        onError={e => { e.target.src = 'https://via.placeholder.com/300x300?text=Product'; }}
                      />
                    </div>
                  </Link>

                  {/* Product Info */}
                  <div style={styles.productInfo}>
                    <p style={styles.brandLabel}>PRINTER PARTS POINT</p>
                    <Link to={`/product/${product._id}`}>
                      <h3 style={styles.productName}>{product.name}</h3>
                    </Link>

                    {/* Price Row */}
                    <div style={styles.priceRow}>
                      <div>
                        <span style={styles.fromLabel}>From Rs. </span>
                        <span style={styles.price}>₹{product.price.toFixed(2)}</span>
                      </div>
                      {originalPrice && (
                        <span style={styles.originalPrice}>Rs. {originalPrice}</span>
                      )}
                    </div>

                    {/* Stock Warning */}
                    {product.stock > 0 && product.stock <= 5 && (
                      <p style={styles.stockWarning}>⚠️ Only {product.stock} left!</p>
                    )}

                    {/* Add to Cart Button */}
                    <button
                      style={{
                        ...styles.addBtn,
                        ...(product.stock === 0 ? styles.addBtnDisabled : {})
                      }}
                      onClick={() => {
                        if (product.stock === 0) return;
                        addToCart(product);
                        toast.success('Added to cart!');
                      }}
                      disabled={product.stock === 0}
                    >
                      {product.stock === 0 ? 'Out of Stock' : 'Choose options'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={styles.pagination}>
            <button
              style={{ ...styles.pageBtn, opacity: page === 1 ? 0.4 : 1 }}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >← Prev</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                style={{ ...styles.pageBtn, ...(page === p ? styles.pageBtnActive : {}) }}
                onClick={() => setPage(p)}
              >{p}</button>
            ))}
            <button
              style={{ ...styles.pageBtn, opacity: page === totalPages ? 0.4 : 1 }}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >Next →</button>
          </div>
        )}
      </div>

      {/* ✅ Floating WhatsApp Button — opens your channel */}
      <a
        href={WHATSAPP_LINK}
        style={styles.whatsappFloat}
        target="_blank"
        rel="noreferrer"
        title="Join our WhatsApp Channel"
      >
        <span style={{ fontSize: 28 }}>💬</span>
      </a>
    </div>
  );
}

const styles = {
  searchSection: { background: '#0d47a1', padding: '12px 0' },
  searchForm: { display: 'flex', gap: 0, maxWidth: 700, margin: '0 auto' },
  searchInput: { flex: 1, padding: '12px 18px', borderRadius: '6px 0 0 6px', border: 'none', fontSize: 14, background: 'white' },
  searchBtn: { background: '#fdd835', color: '#0d47a1', border: 'none', padding: '12px 24px', borderRadius: '0 6px 6px 0', fontWeight: 700, cursor: 'pointer', fontSize: 14, fontFamily: 'Poppins, sans-serif', whiteSpace: 'nowrap' },
  heroBanner: { background: 'linear-gradient(135deg, #0d47a1 0%, #00bcd4 100%)', color: 'white', padding: '48px 0' },
  heroInner: { display: 'flex', flexDirection: 'column', gap: 32 },
  heroContent: { maxWidth: 600 },
  heroTag: { background: 'rgba(255,255,255,0.15)', display: 'inline-block', padding: '6px 14px', borderRadius: 20, fontSize: 13, marginBottom: 16 },
  heroTitle: { fontFamily: 'Rajdhani, sans-serif', fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 700, lineHeight: 1.2, marginBottom: 16 },
  heroSub: { fontSize: 15, opacity: 0.9, marginBottom: 28, lineHeight: 1.6 },
  heroBtns: { display: 'flex', gap: 12, flexWrap: 'wrap' },
  waBtn: { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#25d366', color: 'white', padding: '12px 20px', borderRadius: 8, fontWeight: 600, fontSize: 14 },
  heroStats: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, maxWidth: 500 },
  statBox: { background: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: '14px 10px', textAlign: 'center', backdropFilter: 'blur(4px)' },
  statVal: { fontFamily: 'Rajdhani, sans-serif', fontSize: 24, fontWeight: 700 },
  statLabel: { fontSize: 11, opacity: 0.85, marginTop: 2 },
  catSection: { background: 'white', borderBottom: '1px solid #e5e7eb', padding: '12px 0' },
  catScroll: { display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', paddingBottom: 4 },
  catPill: { padding: '6px 14px', borderRadius: 20, border: '1.5px solid #e5e7eb', background: 'white', cursor: 'pointer', fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap', fontFamily: 'Poppins, sans-serif', color: '#444', transition: 'all 0.2s' },
  catPillActive: { background: '#0d47a1', color: 'white', borderColor: '#0d47a1' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, gap: 16, flexWrap: 'wrap' },
  sectionTitle: { fontFamily: 'Rajdhani, sans-serif', fontSize: 28, fontWeight: 700, color: '#0d47a1' },
  sectionSub: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  sortSelect: { width: 'auto', padding: '8px 12px', fontSize: 13, cursor: 'pointer' },
  productCard: { transition: 'box-shadow 0.2s, transform 0.2s', position: 'relative', border: '1px solid #e5e7eb' },
  saveBadge: { position: 'absolute', top: 0, left: 0, background: '#e53935', color: 'white', padding: '4px 10px', fontSize: 11, fontWeight: 700, zIndex: 2, borderRadius: '0 0 6px 0' },
  outOfStockBadge: { position: 'absolute', top: 0, right: 0, background: '#6b7280', color: 'white', padding: '4px 10px', fontSize: 11, fontWeight: 700, zIndex: 2 },
  imgWrap: { background: '#f9fafb', height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderBottom: '1px solid #f0f0f0' },
  img: { width: '100%', height: '100%', objectFit: 'contain', padding: 12, transition: 'transform 0.3s' },
  productInfo: { padding: '14px 14px 16px' },
  brandLabel: { fontSize: 10, color: '#9ca3af', letterSpacing: 1, fontWeight: 600, marginBottom: 4 },
  productName: { fontSize: 13, fontWeight: 600, color: '#1a1a2e', lineHeight: 1.5, marginBottom: 10, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: 60 },
  priceRow: { display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8, flexWrap: 'wrap' },
  fromLabel: { fontSize: 11, color: '#e53935', fontWeight: 600 },
  price: { fontSize: 20, fontWeight: 700, color: '#e53935' },
  originalPrice: { fontSize: 12, color: '#9ca3af', textDecoration: 'line-through' },
  stockWarning: { fontSize: 11, color: '#f59e0b', marginBottom: 8 },
  addBtn: { width: '100%', background: '#00bcd4', color: 'white', border: 'none', padding: '10px', borderRadius: 6, fontWeight: 700, cursor: 'pointer', fontSize: 13, fontFamily: 'Poppins, sans-serif', marginTop: 4, transition: 'background 0.2s' },
  addBtnDisabled: { background: '#d1d5db', cursor: 'not-allowed' },
  pagination: { display: 'flex', gap: 8, justifyContent: 'center', marginTop: 40, flexWrap: 'wrap' },
  pageBtn: { padding: '8px 14px', borderRadius: 6, border: '1.5px solid #e5e7eb', background: 'white', cursor: 'pointer', fontFamily: 'Poppins, sans-serif', fontWeight: 600, fontSize: 13 },
  pageBtnActive: { background: '#0d47a1', color: 'white', borderColor: '#0d47a1' },
  whatsappFloat: { position: 'fixed', bottom: 24, right: 24, background: '#25d366', borderRadius: '50%', width: 56, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(37,211,102,0.4)', zIndex: 999, transition: 'transform 0.2s' }
};