import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { formatCurrency } from '../utils/format';
import Loading from '../components/Loading';
import PageHeader from '../components/PageHeader';
import ResponsiveTable from '../components/ResponsiveTable';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lowStock, setLowStock] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const [products, customers, orders] = await Promise.all([
          api.products.list(),
          api.customers.list(),
          api.orders.list(),
        ]);
        const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_amount), 0);
        const low = products.filter((p) => p.stock_quantity <= 10);
        setStats({
          products: products.length,
          customers: customers.length,
          orders: orders.length,
          revenue: totalRevenue,
        });
        setLowStock(low);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <Loading label="Loading dashboard..." />;

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of inventory, customers, and orders"
      />
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Products</span>
          <span className="stat-value">{stats.products}</span>
          <Link to="/products" className="stat-link">Manage →</Link>
        </div>
        <div className="stat-card">
          <span className="stat-label">Customers</span>
          <span className="stat-value">{stats.customers}</span>
          <Link to="/customers" className="stat-link">Manage →</Link>
        </div>
        <div className="stat-card">
          <span className="stat-label">Orders</span>
          <span className="stat-value">{stats.orders}</span>
          <Link to="/orders" className="stat-link">View →</Link>
        </div>
        <div className="stat-card accent">
          <span className="stat-label">Total Revenue</span>
          <span className="stat-value">{formatCurrency(stats.revenue)}</span>
        </div>
      </div>

      {lowStock.length > 0 && (
        <section className="card section-card table-card">
          <h2>Low Stock Alert</h2>
          <p className="text-muted">Products with 10 or fewer units in stock</p>
          <ResponsiveTable>
            <table className="data-table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Name</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((p) => (
                  <tr key={p.id}>
                    <td data-label="SKU"><code>{p.sku}</code></td>
                    <td data-label="Name">{p.name}</td>
                    <td data-label="Stock"><span className="badge badge-warning">{p.stock_quantity}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ResponsiveTable>
        </section>
      )}
    </>
  );
}
