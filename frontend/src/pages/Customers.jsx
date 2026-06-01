import { useState } from 'react';
import { api } from '../api/client';
import { useAsync } from '../hooks/useAsync';
import Alert from '../components/Alert';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import ResponsiveTable from '../components/ResponsiveTable';

const emptyForm = { name: '', email: '', phone: '', address: '' };

export default function Customers() {
  const { data: customers, loading, error, refetch } = useAsync(() => api.customers.list(), []);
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

  function openEdit(customer) {
    setEditing(customer);
    setForm({
      name: customer.name,
      email: customer.email,
      phone: customer.phone || '',
      address: customer.address || '',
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
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        address: form.address.trim() || null,
      };
      if (editing) {
        await api.customers.update(editing.id, payload);
      } else {
        await api.customers.create(payload);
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
    if (!window.confirm('Delete this customer?')) return;
    try {
      await api.customers.delete(id);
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
        title="Customers"
        subtitle="Unique email per customer"
        action={
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            + Add Customer
          </button>
        }
      />

      <div className="card table-card">
        <ResponsiveTable hint="Swipe horizontally to see all columns">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers?.length === 0 && (
                <tr>
                  <td colSpan={4} className="empty-cell">No customers yet.</td>
                </tr>
              )}
              {customers?.map((c) => (
                <tr key={c.id}>
                  <td data-label="Name">{c.name}</td>
                  <td data-label="Email">{c.email}</td>
                  <td data-label="Phone">{c.phone || '—'}</td>
                  <td data-label="Actions" className="actions-cell">
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => openEdit(c)}>Edit</button>
                    <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDelete(c.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ResponsiveTable>
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Customer' : 'New Customer'} onClose={() => setModalOpen(false)}>
          <Alert message={submitError} onDismiss={() => setSubmitError('')} />
          <form onSubmit={handleSubmit} className="form">
            <label>
              Name
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label>
              Email
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label>
              Phone
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </label>
            <label>
              Address
              <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} />
            </label>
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
