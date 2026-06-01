import { useState } from 'react';
import { api } from '../api/client';
import { useAsync } from '../hooks/useAsync';
import { formatCurrency } from '../utils/format';
import Alert from '../components/Alert';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import ResponsiveTable from '../components/ResponsiveTable';

const emptyForm = { name: '', sku: '', description: '', price: '', stock_quantity: '' };

export default function Products() {
  const { data: products, loading, error, refetch } = useAsync(() => api.products.list(), []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setSubmitError('');
    setModalOpen(true);
  }

  function openEdit(product) {
    setEditing(product);
    setForm({
      name: product.name,
      sku: product.sku,
      description: product.description || '',
      price: String(product.price),
      stock_quantity: String(product.stock_quantity),
    });
    setSubmitError('');
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setSubmitError('');
    try {
      const payload = {
        name: form.name.trim(),
        sku: form.sku.trim(),
        description: form.description.trim() || null,
        price: parseFloat(form.price),
        stock_quantity: parseInt(form.stock_quantity, 10),
      };
      if (editing) {
        await api.products.update(editing.id, {
          name: payload.name,
          description: payload.description,
          price: payload.price,
          stock_quantity: payload.stock_quantity,
        });
      } else {
        await api.products.create(payload);
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.products.delete(id);
      refetch();
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) return <Loading />;
  if (error) return <Alert message={error} />;

  return (
    <>
      <PageHeader
        title="Products"
        subtitle="Manage catalog and inventory levels"
        action={
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            + Add Product
          </button>
        }
      />

      <div className="card table-card">
        <ResponsiveTable hint="Swipe horizontally to see all columns">
          <table className="data-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Name</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products?.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty-cell">No products yet.</td>
                </tr>
              )}
              {products?.map((p) => (
                <tr key={p.id}>
                  <td data-label="SKU"><code>{p.sku}</code></td>
                  <td data-label="Name">{p.name}</td>
                  <td data-label="Price">{formatCurrency(p.price)}</td>
                  <td data-label="Stock">
                    <span className={p.stock_quantity <= 10 ? 'badge badge-warning' : 'badge badge-ok'}>
                      {p.stock_quantity}
                    </span>
                  </td>
                  <td data-label="Actions" className="actions-cell">
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => openEdit(p)}>Edit</button>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ResponsiveTable>
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Product' : 'New Product'} onClose={() => setModalOpen(false)}>
          <Alert message={submitError} onDismiss={() => setSubmitError('')} />
          <form onSubmit={handleSubmit} className="form">
            <label>
              Name
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label>
              SKU
              <input required disabled={!!editing} value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            </label>
            <label>
              Description
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
            </label>
            <div className="form-row">
              <label>
                Price ($)
                <input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </label>
              <label>
                Stock
                <input required type="number" min="0" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} />
              </label>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
