import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage, formatDate, money } from '../api';
import { useAuth } from '../AuthContext.jsx';

const monthKey = (d) => `${d.getFullYear()}-${d.getMonth()}`;

// Last 6 months (oldest first) with the billed amount for each
function lastSixMonths(invoices) {
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: monthKey(d),
      label: d.toLocaleDateString('en-IN', { month: 'short' }),
      total: 0,
      count: 0,
    });
  }
  invoices.forEach((inv) => {
    const m = months.find((x) => x.key === monthKey(new Date(inv.createdAt)));
    if (m) {
      m.total += inv.total || 0;
      m.count += 1;
    }
  });
  return months;
}

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [invoices, setInvoices] = useState([]);
  const [userCount, setUserCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const requests = [api.get('/invoices').then((res) => setInvoices(res.data.invoices))];
    if (isAdmin) requests.push(api.get('/admin/users').then((res) => setUserCount(res.data.users.length)));
    Promise.all(requests)
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [isAdmin]);

  const stats = useMemo(() => {
    const total = invoices.reduce((s, i) => s + (i.total || 0), 0);
    const months = lastSixMonths(invoices);
    const thisMonth = months[5];
    const lastMonth = months[4];
    const change = lastMonth.total > 0 ? Math.round(((thisMonth.total - lastMonth.total) / lastMonth.total) * 100) : null;

    const byCustomer = {};
    invoices.forEach((i) => {
      const c = (byCustomer[i.customerName] ||= { name: i.customerName, total: 0, count: 0 });
      c.total += i.total || 0;
      c.count += 1;
    });
    const topCustomers = Object.values(byCustomer).sort((a, b) => b.total - a.total).slice(0, 5);

    const recent = [...invoices].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
    return {
      total,
      average: invoices.length ? total / invoices.length : 0,
      months,
      thisMonth,
      change,
      topCustomers,
      recent,
      max: Math.max(...months.map((m) => m.total), 1),
    };
  }, [invoices]);

  const firstName = user.name?.split(' ')[0] || 'there';
  const changeText =
    stats.change === null
      ? 'No billing last month to compare'
      : stats.change === 0
        ? 'Same as last month'
        : `${Math.abs(stats.change)}% ${stats.change > 0 ? 'more' : 'less'} than last month`;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Hello, {firstName}</h1>
          <p className="muted">{isAdmin ? 'Here is how all invoices on Billbook are doing.' : 'Here is how your billing is doing.'}</p>
        </div>
        <div className="head-actions">
          <Link to="/invoices" className="btn btn-outline">All invoices</Link>
          <Link to="/invoices/new" className="btn">New invoice</Link>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading...</p>
      ) : invoices.length === 0 ? (
        <div className="empty">
          <p>No invoices yet. Your numbers will show up here after you create the first one.</p>
          <Link to="/invoices/new" className="btn">Create your first invoice</Link>
        </div>
      ) : (
        <>
          <dl className="stat-strip">
            <div className="stat">
              <dt>Total billed</dt>
              <dd>{money(stats.total)}</dd>
              <dd className="stat-note">{invoices.length} {invoices.length === 1 ? 'invoice' : 'invoices'}</dd>
            </div>
            <div className="stat">
              <dt>This month</dt>
              <dd>{money(stats.thisMonth.total)}</dd>
              <dd className="stat-note">{changeText}</dd>
            </div>
            <div className="stat">
              <dt>Average invoice</dt>
              <dd>{money(stats.average)}</dd>
              <dd className="stat-note">Across all invoices</dd>
            </div>
            <div className="stat">
              <dt>{isAdmin && userCount !== null ? 'Accounts' : 'Invoices this month'}</dt>
              <dd>{isAdmin && userCount !== null ? userCount : stats.thisMonth.count}</dd>
              <dd className="stat-note">
                {isAdmin && userCount !== null ? <Link to="/admin">View users</Link> : 'Created since the 1st'}
              </dd>
            </div>
          </dl>

          <div className="dash-grid">
            <section className="panel">
              <h2 className="panel-title">Billing in the last 6 months</h2>
              <div
                className="bars"
                role="img"
                aria-label={'Billed per month: ' + stats.months.map((m) => `${m.label} ${money(m.total)}`).join(', ')}
              >
                {stats.months.map((m) => (
                  <div className="bar-col" key={m.key} title={`${m.label}: ${money(m.total)} (${m.count})`}>
                    <span className="bar-value">{m.total > 0 ? '₹' + Math.round(m.total).toLocaleString('en-IN') : ''}</span>
                    <span className="bar" style={{ height: `${Math.max((m.total / stats.max) * 100, m.total > 0 ? 4 : 0)}%` }} />
                    <span className="bar-label">{m.label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel">
              <h2 className="panel-title">Top customers</h2>
              <ol className="top-list">
                {stats.topCustomers.map((c) => (
                  <li key={c.name}>
                    <span>
                      {c.name}
                      <span className="muted"> ({c.count})</span>
                    </span>
                    <strong className="num">{money(c.total)}</strong>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <h2 className="section-title">Recent invoices</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent.map((inv) => (
                  <tr key={inv._id}>
                    <td><Link to={`/invoices/${inv._id}`}>{inv.invoiceNumber}</Link></td>
                    <td>{inv.customerName}</td>
                    <td>{formatDate(inv.createdAt)}</td>
                    <td className="num">{money(inv.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
