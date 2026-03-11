import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

export default function AdminSettings() {
  const { API } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    upiId: '',
    businessName: '',
    instructions: ''
  });
  const [qrFile, setQrFile] = useState(null);
  const [qrPreview, setQrPreview] = useState('');
  const [currentQr, setCurrentQr] = useState('');
  const fileRef = useRef();

  useEffect(() => {
    axios.get(`${API}/settings/payment`)
      .then(r => {
        setForm({
          upiId: r.data.upiId || '',
          businessName: r.data.businessName || '',
          instructions: r.data.instructions || ''
        });
        if (r.data.qrImage) {
          const url = r.data.qrImage.startsWith('/uploads')
            ? `http://localhost:5000${r.data.qrImage}`
            : r.data.qrImage;
          setCurrentQr(url);
          setQrPreview(url);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleQrChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setQrFile(file);
    setQrPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.upiId) return toast.error('UPI ID is required');
    if (!qrPreview && !currentQr) return toast.error('Please upload a QR code image');
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('upiId', form.upiId);
      fd.append('businessName', form.businessName);
      fd.append('instructions', form.instructions);
      if (qrFile) fd.append('qrImage', qrFile);
      await axios.put(`${API}/settings/payment`, fd);
      toast.success('Payment settings saved! ✅');
      setQrFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;

  return (
    <div className="container" style={{ padding: '48px 24px', maxWidth: 800 }}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>⚙️ Payment Settings</h1>
          <p style={styles.sub}>Set your QR code and UPI ID for customer payments</p>
        </div>
      </div>

      <form onSubmit={handleSave}>

        {/* QR Code Upload */}
        <div className="card" style={styles.section}>
          <h2 style={styles.sectionTitle}>📱 QR Code Image</h2>
          <p style={styles.sectionDesc}>
            Upload your UPI QR code image. Customers will scan this to make payments.
          </p>

          <div style={styles.qrUploadArea}>
            {/* Preview */}
            <div style={styles.qrPreviewBox}>
              {qrPreview ? (
                <div style={styles.qrPreviewWrap}>
                  <img
                    src={qrPreview}
                    alt="QR Code"
                    style={styles.qrPreviewImg}
                  />
                  {qrFile && (
                    <span style={styles.newBadge}>New</span>
                  )}
                </div>
              ) : (
                <div style={styles.qrPlaceholder}>
                  <p style={{ fontSize: 48 }}>📷</p>
                  <p style={{ color: '#6b7280', marginTop: 8 }}>No QR code uploaded</p>
                </div>
              )}
            </div>

            {/* Upload controls */}
            <div style={styles.qrUploadControls}>
              <h3 style={{ fontWeight: 600, marginBottom: 8 }}>
                {currentQr ? 'Replace QR Code' : 'Upload QR Code'}
              </h3>
              <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 16, lineHeight: 1.6 }}>
                Download your UPI QR code from GPay, PhonePe, Paytm or your bank app
                and upload it here. Customers will see this to make payment.
              </p>
              <button
                type="button"
                style={styles.uploadBtn}
                onClick={() => fileRef.current.click()}
              >
                📁 Choose QR Image
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleQrChange}
              />
              {qrFile && (
                <p style={styles.fileName}>
                  ✅ Selected: {qrFile.name}
                </p>
              )}
              <div style={styles.tipBox}>
                <p style={styles.tipTitle}>💡 How to get your QR code:</p>
                <p style={styles.tipItem}>• GPay → Profile → My QR code → Download</p>
                <p style={styles.tipItem}>• PhonePe → Profile → QR Code → Share</p>
                <p style={styles.tipItem}>• Paytm → Profile → Payment QR → Download</p>
                <p style={styles.tipItem}>• Bank App → UPI → My QR → Save image</p>
              </div>
            </div>
          </div>
        </div>

        {/* UPI ID & Settings */}
        <div className="card" style={styles.section}>
          <h2 style={styles.sectionTitle}>🔗 UPI & Business Details</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label>
                UPI ID <span style={{ color: '#e94560' }}>*</span>
              </label>
              <input
                placeholder="yourname@upi or yourname@okaxis"
                value={form.upiId}
                onChange={e => setForm({ ...form, upiId: e.target.value })}
                required
              />
              <p style={styles.fieldHint}>
                Example: shopowner@okicici, 9876543210@upi, business@ybl
              </p>
            </div>

            <div>
              <label>Business / Store Name</label>
              <input
                placeholder="ShopEase Store"
                value={form.businessName}
                onChange={e => setForm({ ...form, businessName: e.target.value })}
              />
              <p style={styles.fieldHint}>
                This name appears on the payment page for customers
              </p>
            </div>

            <div>
              <label>Payment Instructions for Customers</label>
              <textarea
                rows={3}
                placeholder="Scan the QR code using any UPI app and complete the payment, then click confirm below."
                value={form.instructions}
                onChange={e => setForm({ ...form, instructions: e.target.value })}
                style={{ resize: 'vertical' }}
              />
            </div>
          </div>
        </div>

        {/* Preview how it looks */}
        <div className="card" style={styles.section}>
          <h2 style={styles.sectionTitle}>👁️ Customer Preview</h2>
          <p style={{ color: '#6b7280', fontSize: 13, marginBottom: 20 }}>
            This is how customers will see the payment section during checkout:
          </p>
          <div style={styles.previewBox}>
            <div style={styles.previewHeader}>
              <span style={{ fontSize: 20 }}>📱</span>
              <div>
                <p style={{ fontWeight: 700 }}>Pay via QR Code / UPI</p>
                <p style={{ fontSize: 12, color: '#6b7280' }}>
                  {form.businessName || 'Your Store Name'}
                </p>
              </div>
            </div>
            {qrPreview && (
              <img
                src={qrPreview}
                alt="QR Preview"
                style={styles.previewQr}
              />
            )}
            <p style={{ fontSize: 13, color: '#4b5563', textAlign: 'center' }}>
              {form.instructions || 'Scan QR code and complete payment'}
            </p>
            <div style={styles.previewUpi}>
              <span style={{ color: '#6b7280', fontSize: 13 }}>UPI ID:</span>
              <span style={{ fontFamily: 'monospace', fontWeight: 700, marginLeft: 8 }}>
                {form.upiId || 'yourname@upi'}
              </span>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <button
          type="submit"
          className="btn btn-primary"
          disabled={saving}
          style={styles.saveBtn}
        >
          {saving ? '⏳ Saving...' : '💾 Save Payment Settings'}
        </button>
      </form>
    </div>
  );
}

const styles = {
  header: { marginBottom: 32 },
  title: { fontFamily: 'Playfair Display, serif', fontSize: 36, color: '#1a1a2e' },
  sub: { color: '#6b7280', marginTop: 6 },
  section: { padding: 32, marginBottom: 24 },
  sectionTitle: { fontFamily: 'Playfair Display, serif', fontSize: 22, marginBottom: 8 },
  sectionDesc: { color: '#6b7280', fontSize: 14, marginBottom: 24 },
  qrUploadArea: { display: 'grid', gridTemplateColumns: '220px 1fr', gap: 32, alignItems: 'start' },
  qrPreviewBox: { background: '#f9fafb', borderRadius: 16, overflow: 'hidden', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px dashed #e5e7eb' },
  qrPreviewWrap: { position: 'relative', width: '100%', height: '100%' },
  qrPreviewImg: { width: '100%', height: '100%', objectFit: 'contain', padding: 8 },
  newBadge: { position: 'absolute', top: 8, right: 8, background: '#10b981', color: 'white', padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 },
  qrPlaceholder: { textAlign: 'center', padding: 20 },
  qrUploadControls: { display: 'flex', flexDirection: 'column', gap: 4 },
  uploadBtn: { background: '#1a1a2e', color: 'white', border: 'none', padding: '12px 20px', borderRadius: 10, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: 14, width: 'fit-content' },
  fileName: { fontSize: 13, color: '#10b981', fontWeight: 600, marginTop: 4 },
  tipBox: { background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 10, padding: '14px 16px', marginTop: 8 },
  tipTitle: { fontWeight: 700, fontSize: 13, color: '#0369a1', marginBottom: 6 },
  tipItem: { fontSize: 12, color: '#0369a1', marginBottom: 3 },
  fieldHint: { fontSize: 12, color: '#9ca3af', marginTop: 6 },
  previewBox: { background: '#f9fafb', border: '2px solid #e5e7eb', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, maxWidth: 360, margin: '0 auto' },
  previewHeader: { display: 'flex', alignItems: 'center', gap: 12, width: '100%' },
  previewQr: { width: 160, height: 160, objectFit: 'contain', background: 'white', padding: 8, borderRadius: 12, border: '1px solid #e5e7eb' },
  previewUpi: { background: '#f3f4f6', padding: '8px 16px', borderRadius: 8, width: '100%', textAlign: 'center' },
  saveBtn: { width: '100%', justifyContent: 'center', padding: 16, fontSize: 16 }
};