import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys', 'Food'];
const EMPTY_FORM = { name: '', description: '', price: '', category: '', stock: '', discount: '0', featured: false };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef();
  const { API } = useAuth();

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try {
      const { data } = await axios.get(`${API}/products`, { params: { limit: 50 } });
      setProducts(data.products);
    } finally { setLoading(false); }
  };

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setImageFile(null); setImagePreview(''); setShowForm(true); };
  const openEdit = (p) => {
    setEditing(p._id);
    setForm({ name:p.name, description:p.description, price:p.price, category:p.category, stock:p.stock, discount:p.discount||0, featured:p.featured||false });
    setImagePreview(p.image?.startsWith('/uploads') ? `http://localhost:5000${p.image}` : p.image || '');
    setImageFile(null);
    setShowForm(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editing && !imageFile) return toast.error('Please select a product image');
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('image', imageFile);
      if (editing) {
        await axios.put(`${API}/products/${editing}`, fd);
        toast.success('Product updated!');
      } else {
        await axios.post(`${API}/products`, fd);
        toast.success('Product added!');
      }
      setShowForm(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving product');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await axios.delete(`${API}/products/${id}`);
      toast.success('Product deleted');
      fetchProducts();
    } catch { toast.error('Delete failed'); }
  };

  const getImageUrl = (img) => img?.startsWith('/uploads') ? `http://localhost:5000${img}` : img || 'https://via.placeholder.com/48x48?text=P';

  if (loading) return <div className="page-loading"><div className="spinner"/></div>;

  return (
    <div className="container" style={{padding:'48px 24px'}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:32}}>
        <h1 style={{fontFamily:'Playfair Display, serif', fontSize:36}}>Products</h1>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Product</button>
      </div>

      {showForm && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24}}>
              <h2 style={{fontFamily:'Playfair Display, serif', fontSize:24}}>{editing ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowForm(false)} style={styles.closeBtn}>✕</button>
            </div>
            <form onSubmit={handleSubmit} style={{display:'flex', flexDirection:'column', gap:18}}>
              <div>
                <label>Product Image {!editing && <span style={{color:'#e94560'}}>*</span>}</label>
                <div style={styles.imageUpload} onClick={() => fileRef.current.click()}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview" style={{width:'100%', height:200, objectFit:'cover'}} />
                  ) : (
                    <div style={{textAlign:'center', padding:32}}>
                      <p style={{fontSize:40}}>📷</p>
                      <p style={{marginTop:8, color:'#6b7280', fontSize:14}}>Click to upload image</p>
                      <p style={{fontSize:12, color:'#9ca3af'}}>JPG, PNG up to 5MB</p>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" style={{display:'none'}} onChange={handleImageChange} />
              </div>
              <div className="grid grid-2">
                <div><label>Product Name *</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required /></div>
                <div>
                  <label>Category *</label>
                  <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} required>
                    <option value="">Select category</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div><label>Price (₹) *</label><input type="number" step="0.01" min="0" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} required /></div>
                <div><label>Stock *</label><input type="number" min="0" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})} required /></div>
                <div><label>Discount (%)</label><input type="number" min="0" max="100" value={form.discount} onChange={e=>setForm({...form,discount:e.target.value})} /></div>
                <div style={{display:'flex', alignItems:'center', gap:12, paddingTop:24}}>
                  <input type="checkbox" id="feat" checked={form.featured} onChange={e=>setForm({...form,featured:e.target.checked})} style={{width:'auto'}}/>
                  <label htmlFor="feat" style={{margin:0, cursor:'pointer'}}>Featured Product</label>
                </div>
              </div>
              <div><label>Description *</label><textarea rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required style={{resize:'vertical'}}/></div>
              <div style={{display:'flex', gap:12}}>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editing ? 'Update Product' : 'Add Product'}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card" style={{overflow:'hidden'}}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              {['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p._id} style={styles.tr}>
                <td style={styles.td}>
                  <div style={{display:'flex', alignItems:'center', gap:12}}>
                    <img src={getImageUrl(p.image)} alt={p.name} style={styles.productImg} onError={e=>e.target.src='https://via.placeholder.com/48x48?text=P'}/>
                    <div>
                      <p style={{fontWeight:600, fontSize:14}}>{p.name}</p>
                      {p.featured && <span style={{fontSize:11, color:'#f59e0b'}}>⭐ Featured</span>}
                    </div>
                  </div>
                </td>
                <td style={styles.td}>{p.category}</td>
                <td style={styles.td}><strong>₹ {p.price.toFixed(2)}</strong>{p.discount > 0 && <span style={{color:'#e94560', fontSize:12, marginLeft:4}}>-{p.discount}%</span>}</td>
                <td style={styles.td}><span style={{color: p.stock===0 ? '#ef4444' : p.stock<=5 ? '#f59e0b' : '#10b981', fontWeight:600}}>{p.stock}</span></td>
                <td style={styles.td}><span style={{color: p.stock>0 ? '#10b981' : '#ef4444', fontWeight:600}}>{p.stock > 0 ? 'In Stock' : 'Out of Stock'}</span></td>
                <td style={styles.td}>
                  <div style={{display:'flex', gap:8}}>
                    <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && (
          <div style={{textAlign:'center', padding:'60px 20px', color:'#6b7280'}}>
            <p style={{fontSize:48}}>📦</p>
            <p style={{marginTop:16}}>No products yet. Add your first product!</p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: { position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:20 },
  modal: { background:'white', borderRadius:20, padding:40, width:'100%', maxWidth:720, maxHeight:'90vh', overflowY:'auto' },
  closeBtn: { background:'none', border:'none', fontSize:20, cursor:'pointer', color:'#6b7280' },
  imageUpload: { border:'2px dashed #e5e7eb', borderRadius:12, overflow:'hidden', cursor:'pointer', background:'#f9fafb', minHeight:160, display:'flex', alignItems:'center', justifyContent:'center' },
  table: { width:'100%', borderCollapse:'collapse' },
  thead: { background:'#f9fafb' },
  th: { padding:'14px 20px', textAlign:'left', fontSize:12, fontWeight:700, color:'#6b7280', textTransform:'uppercase' },
  tr: { borderBottom:'1px solid #f3f4f6' },
  td: { padding:'16px 20px', fontSize:14 },
  productImg: { width:48, height:48, borderRadius:8, objectFit:'cover', flexShrink:0 }
};