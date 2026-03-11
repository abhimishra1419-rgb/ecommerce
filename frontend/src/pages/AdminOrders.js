import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const STATUS_COLORS = {
  Pending:    { bg: '#fef3c7', color: '#92400e' },
  Confirmed:  { bg: '#dbeafe', color: '#1e40af' },
  Processing: { bg: '#ede9fe', color: '#5b21b6' },
  Shipped:    { bg: '#d1fae5', color: '#065f46' },
  Delivered:  { bg: '#dcfce7', color: '#166534' },
  Cancelled:  { bg: '#fee2e2', color: '#991b1b' }
};

export default function AdminOrders() {
  const { API } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleteModal, setDeleteModal] = useState(null); // 'single' | 'bulk' | null
  const [deleteTarget, setDeleteTarget] = useState(null); // order object or null for bulk
  const [deleting, setDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const { data } = await axios.get(`${API}/orders`, { params });
      setOrders(data.orders);
      setTotalPages(data.pages);
      setTotalOrders(data.total);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [API, page, statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // ─── Status Update ────────────────────────────────────────────────────────
  const updateStatus = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      await axios.put(`${API}/orders/${orderId}/status`, { status });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status } : o));
      toast.success(`Status updated to ${status}`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  // ─── Single Delete ────────────────────────────────────────────────────────
  const confirmDelete = (order) => {
    setDeleteTarget(order);
    setDeleteModal('single');
  };

  const handleDeleteSingle = async () => {
    setDeleting(true);
    try {
      await axios.delete(`${API}/orders/${deleteTarget._id}`);
      setOrders(prev => prev.filter(o => o._id !== deleteTarget._id));
      setSelectedIds(prev => prev.filter(id => id !== deleteTarget._id));
      setTotalOrders(prev => prev - 1);
      toast.success('Order deleted successfully');
      setDeleteModal(null);
      setDeleteTarget(null);
    } catch {
      toast.error('Failed to delete order');
    } finally {
      setDeleting(false);
    }
  };

  // ─── Bulk Delete ──────────────────────────────────────────────────────────
  const confirmBulkDelete = () => {
    if (selectedIds.length === 0) return toast.error('No orders selected');
    setDeleteModal('bulk');
  };

  const handleDeleteBulk = async () => {
    setDeleting(true);
    try {
      await axios.delete(`${API}/orders`, { data: { ids: selectedIds } });
      setOrders(prev => prev.filter(o => !selectedIds.includes(o._id)));
      setTotalOrders(prev => prev - selectedIds.length);
      toast.success(`${selectedIds.length} order(s) deleted`);
      setSelectedIds([]);
      setDeleteModal(null);
    } catch {
      toast.error('Failed to delete orders');
    } finally {
      setDeleting(false);
    }
  };

  // ─── Select Helpers ───────────────────────────────────────────────────────
  const toggleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === orders.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(orders.map(o => o._id));
    }
  };

  const allSelected = orders.length > 0 && selectedIds.length === orders.length;
  const someSelected = selectedIds.length > 0;

  return (
    <div className="container" style={{ padding: '32px 16px' }}>

      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>📦 Manage Orders</h1>
          <p style={styles.sub}>{totalOrders} total orders</p>
        </div>
        {someSelected && (
          <button style={styles.bulkDeleteBtn} onClick={confirmBulkDelete}>
            🗑️ Delete Selected ({selectedIds.length})
          </button>
        )}
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <input
          placeholder="🔍 Search by city..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && fetchOrders()}
          style={styles.searchInput}
        />
        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          style={styles.filterSelect}
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button className="btn btn-primary btn-sm" onClick={() => { setPage(1); fetchOrders(); }}>
          Apply
        </button>
        <button className="btn btn-outline btn-sm" onClick={() => {
          setSearch(''); setStatusFilter(''); setPage(1); setSelectedIds([]);
        }}>
          Reset
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="page-loading"><div className="spinner" /></div>
      ) : orders.length === 0 ? (
        <div style={styles.empty}>
          <p style={{ fontSize: 48 }}>📭</p>
          <p style={{ fontWeight: 600, marginTop: 12 }}>No orders found</p>
        </div>
      ) : (
        <div style={styles.tableWrap} className="card">
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                <th style={{ ...styles.th, width: 40 }}>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    style={styles.checkbox}
                    title="Select all"
                  />
                </th>
                <th style={styles.th}>Order ID</th>
                <th style={styles.th}>Customer</th>
                <th style={styles.th}>Items</th>
                <th style={styles.th}>Amount</th>
                <th style={styles.th}>Payment</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Date</th>
                <th style={{ ...styles.th, textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order, idx) => (
                <tr
                  key={order._id}
                  style={{
                    ...styles.tr,
                    background: selectedIds.includes(order._id)
                      ? '#eff6ff'
                      : idx % 2 === 0 ? '#fff' : '#fafafa'
                  }}
                >
                  {/* Checkbox */}
                  <td style={styles.td}>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(order._id)}
                      onChange={() => toggleSelect(order._id)}
                      style={styles.checkbox}
                    />
                  </td>

                  {/* Order ID */}
                  <td style={styles.td}>
                    <Link
                      to={`/orders/${order._id}`}
                      style={{ color: '#0d47a1', fontWeight: 600, fontSize: 12, fontFamily: 'monospace' }}
                    >
                      #{order._id.slice(-8).toUpperCase()}
                    </Link>
                  </td>

                  {/* Customer */}
                  <td style={styles.td}>
                    <p style={{ fontWeight: 600, fontSize: 13 }}>
                      {order.user?.name || 'Unknown'}
                    </p>
                    <p style={{ fontSize: 11, color: '#6b7280' }}>
                      {order.user?.email || '—'}
                    </p>
                  </td>

                  {/* Items */}
                  <td style={styles.td}>
                    <p style={{ fontSize: 13 }}>
                      {order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}
                    </p>
                    <p style={{ fontSize: 11, color: '#6b7280' }}>
                      {order.items?.[0]?.name?.slice(0, 22)}{order.items?.[0]?.name?.length > 22 ? '…' : ''}
                    </p>
                  </td>

                  {/* Amount */}
                  <td style={styles.td}>
                    <p style={{ fontWeight: 700, color: '#e53935', fontSize: 14 }}>
                      ₹{order.totalPrice?.toFixed(2)}
                    </p>
                    <p style={{ fontSize: 11, color: order.isPaid ? '#16a34a' : '#dc2626', fontWeight: 600 }}>
                      {order.isPaid ? '✅ Paid' : '⏳ Unpaid'}
                    </p>
                  </td>

                  {/* Payment Method */}
                  <td style={styles.td}>
                    <span style={styles.payBadge}>
                      {order.paymentMethod === 'QR/UPI' ? '📱 UPI' : '💵 COD'}
                    </span>
                  </td>

                  {/* Status Dropdown */}
                  <td style={styles.td}>
                    <select
                      value={order.status || 'Pending'}
                      onChange={e => updateStatus(order._id, e.target.value)}
                      disabled={updatingId === order._id}
                      style={{
                        ...styles.statusSelect,
                        background: STATUS_COLORS[order.status]?.bg || '#f3f4f6',
                        color: STATUS_COLORS[order.status]?.color || '#374151'
                      }}
                    >
                      {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    {updatingId === order._id && (
                      <p style={{ fontSize: 10, color: '#6b7280', marginTop: 2 }}>Saving...</p>
                    )}
                  </td>

                  {/* Date */}
                  <td style={styles.td}>
                    <p style={{ fontSize: 12 }}>
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric'
                      })}
                    </p>
                    <p style={{ fontSize: 11, color: '#6b7280' }}>
                      {new Date(order.createdAt).toLocaleTimeString('en-IN', {
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </td>

                  {/* Actions */}
                  <td style={{ ...styles.td, textAlign: 'center' }}>
                    <div style={styles.actionBtns}>
                      <Link
                        to={`/orders/${order._id}`}
                        style={styles.viewBtn}
                        title="View Order"
                      >
                        👁️
                      </Link>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => confirmDelete(order)}
                        title="Delete Order"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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

      {/* ─── Delete Confirmation Modal ─────────────────────────────────────── */}
      {deleteModal && (
        <div style={styles.modalOverlay} onClick={() => !deleting && setDeleteModal(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>

            {/* Icon */}
            <div style={styles.modalIcon}>🗑️</div>

            {/* Title */}
            <h2 style={styles.modalTitle}>
              {deleteModal === 'bulk'
                ? `Delete ${selectedIds.length} Orders?`
                : 'Delete This Order?'}
            </h2>

            {/* Details */}
            {deleteModal === 'single' && deleteTarget && (
              <div style={styles.modalDetail}>
                <p style={styles.modalDetailRow}>
                  <span style={styles.modalLabel}>Order ID</span>
                  <span style={styles.modalValue}>
                    #{deleteTarget._id.slice(-8).toUpperCase()}
                  </span>
                </p>
                <p style={styles.modalDetailRow}>
                  <span style={styles.modalLabel}>Customer</span>
                  <span style={styles.modalValue}>{deleteTarget.user?.name || 'Unknown'}</span>
                </p>
                <p style={styles.modalDetailRow}>
                  <span style={styles.modalLabel}>Amount</span>
                  <span style={{ ...styles.modalValue, color: '#e53935', fontWeight: 700 }}>
                    ₹{deleteTarget.totalPrice?.toFixed(2)}
                  </span>
                </p>
                <p style={styles.modalDetailRow}>
                  <span style={styles.modalLabel}>Status</span>
                  <span style={{
                    ...styles.modalValue,
                    background: STATUS_COLORS[deleteTarget.status]?.bg,
                    color: STATUS_COLORS[deleteTarget.status]?.color,
                    padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600
                  }}>
                    {deleteTarget.status}
                  </span>
                </p>
              </div>
            )}

            {deleteModal === 'bulk' && (
              <div style={styles.modalDetail}>
                <p style={{ textAlign: 'center', color: '#6b7280', fontSize: 14 }}>
                  You are about to permanently delete{' '}
                  <strong style={{ color: '#e53935' }}>{selectedIds.length} orders</strong>.
                  This cannot be undone.
                </p>
              </div>
            )}

            <p style={styles.modalWarning}>
              ⚠️ This action is permanent and cannot be undone.
            </p>

            {/* Buttons */}
            <div style={styles.modalBtns}>
              <button
                style={styles.cancelBtn}
                onClick={() => setDeleteModal(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                style={styles.confirmDeleteBtn}
                onClick={deleteModal === 'bulk' ? handleDeleteBulk : handleDeleteSingle}
                disabled={deleting}
              >
                {deleting ? '⏳ Deleting...' : '🗑️ Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 },
  title: { fontFamily: 'Rajdhani, sans-serif', fontSize: 32, fontWeight: 700, color: '#0d47a1' },
  sub: { color: '#6b7280', fontSize: 14, marginTop: 2 },
  bulkDeleteBtn: { background: '#e53935', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 },
  filters: { display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' },
  searchInput: { flex: 1, minWidth: 200, padding: '9px 14px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 14, fontFamily: 'Poppins, sans-serif' },
  filterSelect: { padding: '9px 14px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 14, cursor: 'pointer', fontFamily: 'Poppins, sans-serif' },
  empty: { textAlign: 'center', padding: '80px 0', color: '#6b7280' },
  tableWrap: { overflowX: 'auto', borderRadius: 10 },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  thead: { background: '#0d47a1' },
  th: { padding: '14px 12px', textAlign: 'left', color: 'white', fontWeight: 600, fontSize: 12, whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid #f3f4f6', transition: 'background 0.15s' },
  td: { padding: '12px 12px', verticalAlign: 'middle' },
  checkbox: { width: 16, height: 16, cursor: 'pointer', accentColor: '#0d47a1' },
  payBadge: { background: '#f3f4f6', color: '#374151', padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' },
  statusSelect: { border: 'none', borderRadius: 6, padding: '5px 8px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Poppins, sans-serif' },
  actionBtns: { display: 'flex', gap: 6, justifyContent: 'center' },
  viewBtn: { background: '#dbeafe', border: 'none', borderRadius: 6, padding: '6px 10px', cursor: 'pointer', fontSize: 14, textDecoration: 'none' },
  deleteBtn: { background: '#fee2e2', border: 'none', borderRadius: 6, padding: '6px 10px', cursor: 'pointer', fontSize: 14, transition: 'background 0.2s' },
  pagination: { display: 'flex', gap: 8, justifyContent: 'center', marginTop: 28, flexWrap: 'wrap' },
  pageBtn: { padding: '8px 14px', borderRadius: 6, border: '1.5px solid #e5e7eb', background: 'white', cursor: 'pointer', fontFamily: 'Poppins, sans-serif', fontWeight: 600, fontSize: 13 },
  pageBtnActive: { background: '#0d47a1', color: 'white', borderColor: '#0d47a1' },

  // Modal
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  modal: { background: 'white', borderRadius: 16, padding: 32, width: '100%', maxWidth: 440, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' },
  modalIcon: { fontSize: 48, textAlign: 'center', marginBottom: 12 },
  modalTitle: { fontFamily: 'Rajdhani, sans-serif', fontSize: 24, fontWeight: 700, color: '#1a1a2e', textAlign: 'center', marginBottom: 20 },
  modalDetail: { background: '#f9fafb', borderRadius: 10, padding: '16px', marginBottom: 16 },
  modalDetailRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, fontSize: 14 },
  modalLabel: { color: '#6b7280', fontWeight: 500 },
  modalValue: { fontWeight: 600, color: '#1a1a2e' },
  modalWarning: { background: '#fef3c7', border: '1px solid #fde68a', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#92400e', textAlign: 'center', marginBottom: 20 },
  modalBtns: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  cancelBtn: { padding: '12px', borderRadius: 10, border: '2px solid #e5e7eb', background: 'white', cursor: 'pointer', fontFamily: 'Poppins, sans-serif', fontWeight: 600, fontSize: 14, color: '#374151' },
  confirmDeleteBtn: { padding: '12px', borderRadius: 10, border: 'none', background: '#e53935', color: 'white', cursor: 'pointer', fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 14 }
};