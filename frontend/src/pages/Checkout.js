import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user, API } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [paymentSettings, setPaymentSettings] = useState(null);
  const [paymentSettingsLoading, setPaymentSettingsLoading] = useState(true);
  const [qrConfirmed, setQrConfirmed] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('qr');
  const [address, setAddress] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zip: user?.address?.zip || '',
    country: user?.address?.country || ''
  });

  // ✅ ₹500 free shipping threshold, 18% GST
  const FREE_SHIPPING_THRESHOLD = 500;
  const shipping = cartTotal >= FREE_SHIPPING_THRESHOLD ? 0 : 49;
  const tax = cartTotal * 0.18;
  const total = cartTotal + shipping + tax;

  useEffect(() => {
    axios.get(`${API}/settings/payment`)
      .then(r => setPaymentSettings(r.data))
      .catch(() => setPaymentSettings(null))
      .finally(() => setPaymentSettingsLoading(false));
  }, []);

  const placeOrder = async () => {
    if (paymentMethod === 'qr' && !qrConfirmed) {
      return toast.error('⚠️ Please confirm payment before placing order!');
    }
    setLoading(true);
    try {
      const orderData = {
        items: cart.map(i => ({
          product: i._id, name: i.name,
          image: i.image, price: i.price, quantity: i.quantity
        })),
        shippingAddress: address,
        paymentMethod: paymentMethod === 'qr' ? 'QR/UPI' : 'Cash on Delivery',
        itemsPrice: cartTotal,
        shippingPrice: shipping,
        taxPrice: parseFloat(tax.toFixed(2)),
        totalPrice: parseFloat(total.toFixed(2))
      };
      const { data: order } = await axios.post(`${API}/orders`, orderData);
      if (paymentMethod === 'qr') {
        await axios.put(`${API}/orders/${order._id}/pay`, {
          id: `upi_${Date.now()}`, status: 'succeeded',
          update_time: new Date().toISOString(),
          email_address: user.email
        });
      }
      clearCart();
      toast.success('🎉 Order placed successfully!');
      navigate(`/orders/${order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally {
      setLoading(false);
    }
  };

  const getQrImageUrl = (img) => {
    if (!img) return '';
    return img.startsWith('/uploads') ? `http://localhost:5000${img}` : img;
  };

  return (
    <div className="container" style={{ padding: '48px 24px' }}>
      <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 36, marginBottom: 8 }}>
        Checkout
      </h1>

      {/* Progress */}
      <div style={styles.progress}>
        {['Shipping', 'Payment', 'Review'].map((s, i) => (
          <div key={s} style={styles.progressItem}>
            <div style={{ ...styles.progressDot, ...(step >= i + 1 ? styles.progressDotActive : {}) }}>
              {step > i + 1 ? '✓' : i + 1}
            </div>
            <span style={{ fontSize: 13, color: step >= i + 1 ? '#1a1a2e' : '#9ca3af' }}>{s}</span>
            {i < 2 && <div style={{ ...styles.progressLine, ...(step > i + 1 ? styles.progressLineDone : {}) }} />}
          </div>
        ))}
      </div>

      <div style={styles.layout}>
        <div>

          {/* STEP 1: Shipping */}
          {step === 1 && (
            <div className="card" style={styles.section}>
              <h2 style={styles.sectionTitle}>📦 Shipping Address</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div style={{ gridColumn: '1/-1' }}>
                  <label>Street Address</label>
                  <input placeholder="123 Main Street" value={address.street}
                    onChange={e => setAddress({ ...address, street: e.target.value })} />
                </div>
                <div>
                  <label>City</label>
                  <input placeholder="Mumbai" value={address.city}
                    onChange={e => setAddress({ ...address, city: e.target.value })} />
                </div>
                <div>
                  <label>State</label>
                  <input placeholder="Maharashtra" value={address.state}
                    onChange={e => setAddress({ ...address, state: e.target.value })} />
                </div>
                <div>
                  <label>PIN Code</label>
                  <input placeholder="400001" value={address.zip}
                    onChange={e => setAddress({ ...address, zip: e.target.value })} />
                </div>
                <div>
                  <label>Country</label>
                  <input placeholder="India" value={address.country}
                    onChange={e => setAddress({ ...address, country: e.target.value })} />
                </div>
              </div>
              <button className="btn btn-primary" style={{ marginTop: 24 }}
                onClick={() => {
                  if (!address.street || !address.city || !address.zip)
                    return toast.error('Please fill all address fields');
                  setStep(2);
                }}>
                Continue to Payment →
              </button>
            </div>
          )}

          {/* STEP 2: Payment */}
          {step === 2 && (
            <div className="card" style={styles.section}>
              <h2 style={styles.sectionTitle}>💳 Payment Method</h2>

              <div style={styles.payOptions}>
                <label style={{ ...styles.payOption, ...(paymentMethod === 'qr' ? styles.payOptionActive : {}) }}>
                  <input type="radio" name="pay" value="qr" checked={paymentMethod === 'qr'}
                    onChange={() => { setPaymentMethod('qr'); setQrConfirmed(false); }}
                    style={{ width: 'auto' }} />
                  <span style={{ fontSize: 24 }}>📱</span>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: 15 }}>QR Code / UPI</p>
                    <p style={{ fontSize: 12, color: '#6b7280' }}>
                      GPay, PhonePe, Paytm, any UPI app
                    </p>
                  </div>
                  {paymentMethod === 'qr' && (
                    <span style={styles.selectedBadge}>Selected ✓</span>
                  )}
                </label>

                <label style={{ ...styles.payOption, ...(paymentMethod === 'cod' ? styles.payOptionActive : {}) }}>
                  <input type="radio" name="pay" value="cod" checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    style={{ width: 'auto' }} />
                  <span style={{ fontSize: 24 }}>💵</span>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: 15 }}>Cash on Delivery</p>
                    <p style={{ fontSize: 12, color: '#6b7280' }}>Pay when your order arrives</p>
                  </div>
                  {paymentMethod === 'cod' && (
                    <span style={styles.selectedBadge}>Selected ✓</span>
                  )}
                </label>
              </div>

              {/* QR Payment Section */}
              {paymentMethod === 'qr' && (
                <div style={styles.qrSection}>
                  {paymentSettingsLoading ? (
                    <div style={{ textAlign: 'center', padding: 40 }}>
                      <div className="spinner" />
                      <p style={{ color: '#6b7280', marginTop: 12 }}>Loading payment details...</p>
                    </div>
                  ) : !paymentSettings?.qrImage && !paymentSettings?.upiId ? (
                    <div style={styles.noQrBox}>
                      <p style={{ fontSize: 32 }}>⚠️</p>
                      <p style={{ fontWeight: 600, marginTop: 8 }}>Payment not configured</p>
                      <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>
                        Admin has not set up QR code yet. Please use Cash on Delivery.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Store Header */}
                      <div style={styles.storeHeader}>
                        <span style={{ fontSize: 28 }}>🏪</span>
                        <div>
                          <p style={{ fontWeight: 700, fontSize: 16 }}>
                            {paymentSettings?.businessName || 'ShopEase'}
                          </p>
                          <p style={{ fontSize: 13, color: '#6b7280' }}>Scan QR to pay</p>
                        </div>
                        <div style={styles.amountBadge}>
                          <p style={{ fontSize: 11, color: '#6b7280' }}>Amount</p>
                          <p style={{ fontWeight: 800, fontSize: 20, color: '#e94560' }}>
                            ₹{total.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      {/* QR Image */}
                      {paymentSettings?.qrImage ? (
                        <div style={styles.qrImageBox}>
                          <img
                            src={getQrImageUrl(paymentSettings.qrImage)}
                            alt="Payment QR Code"
                            style={styles.qrImage}
                          />
                          <p style={styles.qrScanText}>📸 Scan with your UPI app</p>
                        </div>
                      ) : (
                        <div style={styles.noQrImageBox}>
                          <p style={{ fontSize: 48 }}>📱</p>
                          <p style={{ color: '#6b7280', marginTop: 8 }}>QR image not uploaded</p>
                        </div>
                      )}

                      {/* UPI ID */}
                      {paymentSettings?.upiId && (
                        <div style={styles.upiBox}>
                          <span style={styles.upiLabel}>UPI ID:</span>
                          <span style={styles.upiValue}>{paymentSettings.upiId}</span>
                          <button style={styles.copyBtn} onClick={() => {
                            navigator.clipboard?.writeText(paymentSettings.upiId);
                            toast.success('UPI ID copied!');
                          }}>Copy</button>
                        </div>
                      )}

                      {/* Instructions */}
                      {paymentSettings?.instructions && (
                        <div style={styles.instructionsBox}>
                          <p style={{ fontSize: 14, color: '#4b5563', lineHeight: 1.7 }}>
                            📋 {paymentSettings.instructions}
                          </p>
                        </div>
                      )}

                      {/* Steps */}
                      <div style={styles.stepsBox}>
                        <p style={styles.stepRow}>
                          <span style={styles.stepNum}>1</span>
                          Open GPay / PhonePe / Paytm or any UPI app
                        </p>
                        <p style={styles.stepRow}>
                          <span style={styles.stepNum}>2</span>
                          Scan the QR code above or enter UPI ID manually
                        </p>
                        <p style={styles.stepRow}>
                          <span style={styles.stepNum}>3</span>
                          Enter amount <strong>₹{total.toFixed(2)}</strong> and complete payment
                        </p>
                        <p style={styles.stepRow}>
                          <span style={styles.stepNum}>4</span>
                          Click the confirm button below after payment
                        </p>
                      </div>

                      {/* Confirm Payment Button — BLOCKS PROGRESS */}
                      {!qrConfirmed ? (
                        <button style={styles.confirmBtn} onClick={() => {
                          setQrConfirmed(true);
                          toast.success('✅ Payment confirmed!');
                        }}>
                          ✅ I have completed the payment
                        </button>
                      ) : (
                        <div style={styles.confirmedBox}>
                          <span style={{ fontSize: 20 }}>✅</span>
                          <div>
                            <p style={{ fontWeight: 700, color: '#166534' }}>Payment Confirmed</p>
                            <p style={{ fontSize: 13, color: '#166534' }}>
                              You can now proceed to place your order
                            </p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* COD Note */}
              {paymentMethod === 'cod' && (
                <div style={styles.codBox}>
                  <p style={{ fontSize: 14, color: '#92400e', lineHeight: 1.7 }}>
                    💡 Keep <strong>₹{total.toFixed(2)}</strong> ready.
                    Our delivery partner will collect payment at your door.
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
                <button className="btn btn-primary"
                  onClick={() => {
                    if (paymentMethod === 'qr' && !qrConfirmed)
                      return toast.error('⚠️ Please confirm QR payment first to continue!');
                    setStep(3);
                  }}>
                  Review Order →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Review */}
          {step === 3 && (
            <div className="card" style={styles.section}>
              <h2 style={styles.sectionTitle}>✅ Review Your Order</h2>

              <div style={styles.reviewBlock}>
                <h3 style={styles.reviewLabel}>📦 Shipping Address</h3>
                <p style={{ color: '#4b5563', lineHeight: 1.8 }}>
                  {address.street}, {address.city},<br />
                  {address.state} {address.zip}, {address.country}
                </p>
              </div>

              <div style={styles.reviewBlock}>
                <h3 style={styles.reviewLabel}>💳 Payment</h3>
                <p style={{ color: '#4b5563' }}>
                  {paymentMethod === 'qr'
                    ? '📱 QR Code / UPI — ✅ Payment Done'
                    : '💵 Cash on Delivery'}
                </p>
              </div>

              <div style={styles.reviewBlock}>
                <h3 style={styles.reviewLabel}>🛍️ Items ({cart.length})</h3>
                {cart.map(item => (
                  <div key={item._id} style={styles.reviewItem}>
                    <span style={{ color: '#4b5563' }}>{item.name} × {item.quantity}</span>
                    <span style={{ fontWeight: 600 }}>₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button className="btn btn-outline" onClick={() => setStep(2)}>← Back</button>
                <button className="btn btn-primary" onClick={placeOrder}
                  disabled={loading} style={{ padding: '12px 32px' }}>
                  {loading ? '⏳ Placing Order...' : `🎉 Place Order — ₹${total.toFixed(2)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Summary Sidebar */}
        <div style={styles.summary} className="card">
          <h2 style={{ fontFamily: 'Playfair Display, serif', marginBottom: 20, fontSize: 22 }}>
            Order Summary
          </h2>

          {cart.map(i => (
            <div key={i._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 14 }}>
              <span style={{ color: '#4b5563' }}>{i.name} × {i.quantity}</span>
              <span style={{ fontWeight: 600 }}>₹{(i.price * i.quantity).toFixed(2)}</span>
            </div>
          ))}

          <div style={{ borderTop: '2px solid #e5e7eb', paddingTop: 16, marginTop: 8 }}>
            <div style={styles.summaryRow}>
              <span>Subtotal</span>
              <span>₹{cartTotal.toFixed(2)}</span>
            </div>

            <div style={styles.summaryRow}>
              <span>Shipping</span>
              <span style={{ color: shipping === 0 ? '#10b981' : 'inherit' }}>
                {shipping === 0 ? 'FREE' : `₹${shipping.toFixed(2)}`}
              </span>
            </div>

            {/* ✅ Free shipping progress message */}
            {shipping > 0 && (
              <div style={styles.freeShippingNote}>
                🚚 Add <strong>₹{(FREE_SHIPPING_THRESHOLD - cartTotal).toFixed(2)}</strong> more for FREE shipping!
              </div>
            )}

            <div style={styles.summaryRow}>
              <span>GST (18%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>

            <div style={{
              ...styles.summaryRow,
              fontWeight: 700,
              fontSize: 20,
              borderTop: '1px solid #e5e7eb',
              paddingTop: 12,
              marginTop: 4
            }}>
              <span>Total</span>
              <span style={{ color: '#e94560' }}>₹{total.toFixed(2)}</span>
            </div>
          </div>

          {/* Live QR payment status */}
          {paymentMethod === 'qr' && step >= 2 && (
            <div style={{
              marginTop: 16, padding: 14,
              background: qrConfirmed ? '#f0fdf4' : '#fef9c3',
              borderRadius: 10, textAlign: 'center',
              border: `1px solid ${qrConfirmed ? '#bbf7d0' : '#fde68a'}`
            }}>
              {qrConfirmed
                ? <p style={{ color: '#166534', fontWeight: 700 }}>✅ QR Payment Done</p>
                : <p style={{ color: '#92400e', fontWeight: 600 }}>⏳ Waiting for QR Payment</p>
              }
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  progress: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 40 },
  progressItem: { display: 'flex', alignItems: 'center', gap: 8 },
  progressDot: { width: 32, height: 32, borderRadius: '50%', background: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, color: '#6b7280', flexShrink: 0 },
  progressDotActive: { background: '#1a1a2e', color: 'white' },
  progressLine: { width: 40, height: 2, background: '#e5e7eb' },
  progressLineDone: { background: '#1a1a2e' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 360px', gap: 32, alignItems: 'start' },
  section: { padding: 32 },
  sectionTitle: { fontFamily: 'Playfair Display, serif', fontSize: 24, marginBottom: 24 },
  payOptions: { display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 },
  payOption: { display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', border: '2px solid #e5e7eb', borderRadius: 12, cursor: 'pointer', fontSize: 15, fontWeight: 500, transition: 'all 0.2s', position: 'relative' },
  payOptionActive: { borderColor: '#1a1a2e', background: '#f8f7f4' },
  selectedBadge: { marginLeft: 'auto', background: '#dcfce7', color: '#166534', padding: '3px 8px', borderRadius: 6, fontSize: 12, fontWeight: 700 },
  qrSection: { background: '#f9fafb', border: '2px solid #e5e7eb', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 },
  noQrBox: { textAlign: 'center', padding: '32px 20px', color: '#92400e' },
  storeHeader: { display: 'flex', alignItems: 'center', gap: 12, width: '100%', background: 'white', padding: '14px 16px', borderRadius: 12, border: '1px solid #e5e7eb' },
  amountBadge: { marginLeft: 'auto', textAlign: 'right' },
  qrImageBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 },
  qrImage: { width: 220, height: 220, objectFit: 'contain', background: 'white', padding: 12, borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.1)', border: '2px solid #e5e7eb' },
  qrScanText: { fontSize: 13, color: '#6b7280', fontWeight: 600 },
  noQrImageBox: { textAlign: 'center', padding: 32, background: 'white', borderRadius: 12, border: '2px dashed #e5e7eb' },
  upiBox: { display: 'flex', alignItems: 'center', gap: 10, background: 'white', padding: '12px 16px', borderRadius: 10, border: '1px solid #e5e7eb', width: '100%' },
  upiLabel: { color: '#6b7280', fontWeight: 600, fontSize: 13 },
  upiValue: { fontFamily: 'monospace', fontWeight: 700, color: '#1a1a2e', flex: 1 },
  copyBtn: { background: '#1a1a2e', color: 'white', border: 'none', padding: '5px 12px', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontFamily: 'DM Sans, sans-serif', fontWeight: 600 },
  instructionsBox: { background: 'white', border: '1px solid #e5e7eb', borderRadius: 10, padding: '14px 16px', width: '100%' },
  stepsBox: { background: 'white', border: '1px solid #e5e7eb', borderRadius: 10, padding: '16px', width: '100%', display: 'flex', flexDirection: 'column', gap: 10 },
  stepRow: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#4b5563' },
  stepNum: { background: '#1a1a2e', color: 'white', width: 22, height: 22, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 },
  confirmBtn: { width: '100%', background: '#10b981', color: 'white', border: 'none', padding: '16px', borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' },
  confirmedBox: { width: '100%', background: '#f0fdf4', border: '2px solid #bbf7d0', borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 },
  codBox: { background: '#fef3c7', border: '1px solid #fde68a', borderRadius: 10, padding: '14px 16px', marginTop: 16 },
  freeShippingNote: { fontSize: 12, color: '#065f46', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: 8, padding: '8px 12px', marginBottom: 12, marginTop: -4 },
  reviewBlock: { background: '#f9fafb', borderRadius: 10, padding: 16, marginBottom: 16 },
  reviewLabel: { fontWeight: 700, fontSize: 14, marginBottom: 8, color: '#1a1a2e' },
  reviewItem: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f3f4f6', fontSize: 14 },
  summary: { padding: 24, position: 'sticky', top: 80 },
  summaryRow: { display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14 }
};