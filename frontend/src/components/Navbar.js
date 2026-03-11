import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useState } from 'react';

const CATEGORIES = [
  'All Products',
  'Laser Printer Parts',
  'DMP Printer Parts',
  'Inkjet Printer Parts',
  'Scanner Parts',
  'Thermal / POS Printer Parts',
  'Toner Spare Parts',
  'Complete Printer'
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); setMenuOpen(false); };

  return (
    <>
      {/* Top WhatsApp Bar */}
      <div style={styles.topBar}>
        <div className="container" style={styles.topBarInner}>
          <span style={styles.topBarText}>
            For any queries only whatsapp:-{' '}
            <a href="https://wa.me/9967137652" style={styles.topBarPhone}>
              9967137652
            </a>{' '}
            <span style={styles.topBarGst}>(All Price Exclusive 18% GST)</span>
          </span>
        </div>
      </div>

      {/* Main Navbar */}
      <nav style={styles.nav}>
        <div className="container" style={styles.navInner}>

          {/* Hamburger */}
          <button style={styles.hamburger} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? '✕' : '☰'}
          </button>

          {/* Logo */}
          <Link to="/" style={styles.logo}>
            <div style={styles.logoCircle}>
              <span style={styles.logoIcon}>🖨️</span>
            </div>
            <div style={styles.logoText}>
              <span style={styles.logoLine1}>PRINTER PARTS</span>
              {/* <span style={styles.logoLine2}>POINT</span> */}
            </div>
          </Link>

          {/* Right Icons */}
          <div style={styles.rightIcons}>
            <button style={styles.iconBtn} onClick={() => navigate('/')}>🔍</button>
            {user ? (
              <button style={styles.iconBtn} onClick={() => navigate('/profile')}>👤</button>
            ) : (
              <button style={styles.iconBtn} onClick={() => navigate('/login')}>👤</button>
            )}
            <button style={styles.iconBtn} onClick={() => navigate('/cart')}>
              🛒
              {cartCount > 0 && <span style={styles.cartBadge}>{cartCount}</span>}
            </button>
          </div>
        </div>

        {/* Desktop Category Nav */}
        <div style={styles.catNav}>
          <div className="container" style={styles.catNavInner}>
            <Link to="/" style={styles.catLink}>Home</Link>
            {CATEGORIES.map(cat => (
              <Link
                key={cat}
                to={`/?category=${encodeURIComponent(cat === 'All Products' ? '' : cat)}`}
                style={styles.catLink}
              >
                {cat}
              </Link>
            ))}
            <Link to="/orders" style={styles.catLink}>Track Your Order</Link>
            {user?.role === 'admin' && (
              <>
                <Link to="/admin" style={{ ...styles.catLink, color: '#fdd835', fontWeight: 700 }}>
                  Dashboard
                </Link>
                <Link to="/admin/settings" style={{ ...styles.catLink, color: '#fdd835' }}>
                  ⚙️ Settings
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Side Menu */}
      {menuOpen && (
        <div style={styles.overlay} onClick={() => setMenuOpen(false)}>
          <div style={styles.sideMenu} onClick={e => e.stopPropagation()}>
            <div style={styles.sideMenuHeader}>
              <span style={styles.sideMenuTitle}>Menu</span>
              <button onClick={() => setMenuOpen(false)} style={styles.closeBtn}>✕</button>
            </div>
            <Link to="/" style={styles.sideLink} onClick={() => setMenuOpen(false)}>🏠 Home</Link>
            <Link to="/" style={styles.sideLink} onClick={() => setMenuOpen(false)}>📦 All Products</Link>
            {CATEGORIES.slice(1).map(cat => (
              <Link
                key={cat}
                to={`/?category=${encodeURIComponent(cat)}`}
                style={styles.sideLink}
                onClick={() => setMenuOpen(false)}
              >
                🔧 {cat}
              </Link>
            ))}
            <Link to="/orders" style={styles.sideLink} onClick={() => setMenuOpen(false)}>
              📍 Track Your Order
            </Link>
            <div style={styles.sideDivider} />
            {user ? (
              <>
                <Link to="/profile" style={styles.sideLink} onClick={() => setMenuOpen(false)}>
                  👤 My Profile
                </Link>
                {user.role !== 'admin' && (
                  <Link to="/orders" style={styles.sideLink} onClick={() => setMenuOpen(false)}>
                    📋 My Orders
                  </Link>
                )}
                {user.role === 'admin' && (
                  <>
                    <Link to="/admin" style={styles.sideLink} onClick={() => setMenuOpen(false)}>
                      📊 Admin Dashboard
                    </Link>
                    <Link to="/admin/products" style={styles.sideLink} onClick={() => setMenuOpen(false)}>
                      🛍️ Manage Products
                    </Link>
                    <Link to="/admin/orders" style={styles.sideLink} onClick={() => setMenuOpen(false)}>
                      📦 Manage Orders
                    </Link>
                    <Link to="/admin/settings" style={styles.sideLink} onClick={() => setMenuOpen(false)}>
                      ⚙️ Settings
                    </Link>
                  </>
                )}
                <button onClick={handleLogout} style={styles.sideLinkBtn}>🚪 Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" style={styles.sideLink} onClick={() => setMenuOpen(false)}>
                  🔑 Login
                </Link>
                <Link to="/register" style={styles.sideLink} onClick={() => setMenuOpen(false)}>
                  📝 Register
                </Link>
              </>
            )}
            <div style={styles.sideWhatsapp}>
              <p style={{ fontSize: 13, color: '#6b7280' }}>Need Help?</p>
              <a href="https://wa.me/9967137652" style={styles.waLink}>
                📱 WhatsApp: 9967137652
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const styles = {
  topBar: { background: '#0d47a1', color: 'white', padding: '8px 0', fontSize: 13 },
  topBarInner: { textAlign: 'center' },
  topBarText: { color: 'white' },
  topBarPhone: { color: '#fdd835', fontWeight: 700, fontSize: 15 },
  topBarGst: { color: 'rgba(255,255,255,0.85)' },
  nav: { background: '#00bcd4', position: 'sticky', top: 0, zIndex: 1000, boxShadow: '0 2px 8px rgba(0,0,0,0.15)' },
  navInner: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 68, gap: 12 },
  hamburger: { background: 'none', border: 'none', color: 'white', fontSize: 22, cursor: 'pointer', padding: '4px 8px', borderRadius: 6 },
  logo: { display: 'flex', alignItems: 'center', gap: 10, color: 'white', flex: 1, justifyContent: 'center' },
  logoCircle: { width: 52, height: 52, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid #0d47a1' },
  logoIcon: { fontSize: 24 },
  logoText: { display: 'flex', flexDirection: 'column', lineHeight: 1.1 },
  logoLine1: { fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, fontSize: 14, color: 'white', letterSpacing: 1 },
  logoLine2: { fontFamily: 'Rajdhani, sans-serif', fontWeight: 700, fontSize: 18, color: 'white', letterSpacing: 2 },
  rightIcons: { display: 'flex', alignItems: 'center', gap: 4 },
  iconBtn: { background: 'none', border: 'none', color: 'white', fontSize: 22, cursor: 'pointer', padding: '4px 8px', position: 'relative', borderRadius: 6 },
  cartBadge: { position: 'absolute', top: 0, right: 0, background: '#e53935', color: 'white', borderRadius: '50%', width: 18, height: 18, fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 },
  catNav: { background: '#0d47a1', borderTop: '1px solid rgba(255,255,255,0.1)' },
  catNavInner: { display: 'flex', alignItems: 'center', gap: 0, overflowX: 'auto', scrollbarWidth: 'none', padding: '0 0' },
  catLink: { color: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: 500, padding: '10px 14px', whiteSpace: 'nowrap', borderRight: '1px solid rgba(255,255,255,0.1)', transition: 'background 0.2s', display: 'block' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000 },
  sideMenu: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 300, background: 'white', overflowY: 'auto', boxShadow: '4px 0 20px rgba(0,0,0,0.2)' },
  sideMenuHeader: { background: '#00bcd4', padding: '20px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  sideMenuTitle: { color: 'white', fontWeight: 700, fontSize: 18, fontFamily: 'Rajdhani, sans-serif', letterSpacing: 1 },
  closeBtn: { background: 'none', border: 'none', color: 'white', fontSize: 20, cursor: 'pointer' },
  sideLink: { display: 'block', padding: '14px 20px', color: '#333', fontSize: 14, borderBottom: '1px solid #f3f4f6', fontWeight: 500 },
  sideLinkBtn: { display: 'block', width: '100%', padding: '14px 20px', color: '#e53935', fontSize: 14, background: 'none', border: 'none', borderBottom: '1px solid #f3f4f6', textAlign: 'left', cursor: 'pointer', fontFamily: 'Poppins, sans-serif', fontWeight: 500 },
  sideDivider: { height: 8, background: '#f5f5f5' },
  sideWhatsapp: { padding: '20px', background: '#f9fafb', margin: '16px', borderRadius: 8 },
  waLink: { color: '#25d366', fontWeight: 700, fontSize: 14, display: 'block', marginTop: 6 }
};