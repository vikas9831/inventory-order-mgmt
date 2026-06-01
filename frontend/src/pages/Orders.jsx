import { Fragment, useState } from 'react';
import { api } from '../api/client';
import { useAsync } from '../hooks/useAsync';
import { formatCurrency, formatDate } from '../utils/format';
import Alert from '../components/Alert';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import ResponsiveTable from '../components/ResponsiveTable';

export default function Orders() {
  const { data: orders, loading, error, refetch } = useAsync(() => api.orders.list(), []);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [lineItems, setLineItems] = useState([{ product_id: '', quantity: 1 }]);
  const [notes, setNotes] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  async function openCreate() {
    setSubmitError('');
    setCustomerId('');
    setLineItems([{ product_id: '', quantity: 1 }]);
    setNotes('');
    const [p, c] = await Promise.all([api.products.list(), api.customers.list()]);
    setProducts(p);
    setCustomers(c);
    setModalOpen(true);
  }

  function updateLine(index, field, value) {
    setLineItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  function addLine() {
    setLineItems((prev) => [...prev, { product_id: '', quantity: 1 }]);
  }

  function removeLine(index) {
    if (lineItems.length <= 1) return;
    setLineItems((prev) => prev.filter((_, i) => i !== index));
  }

  function getStock(productId) {
    const p = products.find((x) => x.id === Number(productId));
    return p ? p.stock_quantity : null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setSubmitError('');
    try {
      const items = lineItems.map((l) => ({
        product_id: parseInt(l.product_id, 10),
        quantity: parseInt(l.quantity, 10),
      }));
      await api.orders.create({
        customer_id: parseInt(customerId, 10),
        items,
        notes: notes.trim() || null,
      });
      setModalOpen(false);
      refetch();
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading />;
  if (error) return <Alert message={error} />;

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle="Stock is validated and reduced automatically on placement"
        action={
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            + Create Order
          </button>
        }
      />

      <div className="card table-card">
        <ResponsiveTable hint="Swipe horizontally to see all columns">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {orders?.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty-cell">No orders yet.</td>
                </tr>
              )}
              {orders?.map((o) => (
                <Fragment key={o.id}>
                  <tr>
                    <td data-label="ID">#{o.id}</td>
                    <td data-label="Customer">{o.customer_name}</td>
                    <td data-label="Total">{formatCurrency(o.total_amount)}</td>
                    <td data-label="Status"><span className="badge badge-ok">{o.status}</span></td>
                    <td data-label="Date">{formatDate(o.created_at)}</td>
                    <td data-label="Details">
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => setExpandedId(expandedId === o.id ? null : o.id)}
                      >
                        {expandedId === o.id ? 'Hide' : 'Items'}
                      </button>
                    </td>
                  </tr>
                  {expandedId === o.id && (
                    <tr className="detail-row">
                      <td colSpan={6} data-label="Line items">
                        <ul className="order-items-list">
                          {o.items.map((item) => (
                            <li key={item.id}>
                              {item.product_name} × {item.quantity} — {formatCurrency(item.line_total)}
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </ResponsiveTable>
      </div>

      {modalOpen && (
        <Modal title="Create Order" onClose={() => setModalOpen(false)} wide>
          <Alert message={submitError} onDismiss={() => setSubmitError('')} />
          <form onSubmit={handleSubmit} className="form">
            <label>
              Customer
              <select required value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">Select customer...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                ))}
              </select>
            </label>

            <fieldset className="line-items-fieldset">
              <legend>Line items</legend>
              {lineItems.map((line, index) => {
                const stock = getStock(line.product_id);
                return (
                  <div key={index} className="line-item-row">
                    <select
                      required
                      value={line.product_id}
                      onChange={(e) => updateLine(index, 'product_id', e.target.value)}
                    >
                      <option value="">Product...</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.sku}) — stock: {p.stock_quantity}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      required
                      value={line.quantity}
                      onChange={(e) => updateLine(index, 'quantity', e.target.value)}
                    />
                    {stock !== null && Number(line.quantity) > stock && (
                      <span className="stock-warning">Only {stock} available</span>
                    )}
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => removeLine(index)}>Remove</button>
                  </div>
                );
              })}
              <button type="button" className="btn btn-sm btn-ghost" onClick={addLine}>+ Add line</button>
            </fieldset>

            <label>
              Notes
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
            </label>

            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Placing order...' : 'Place Order'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
