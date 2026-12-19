import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { downloadPdf, errorMessage, formatDate, money } from '../api';
import { useAuth } from '../AuthContext.jsx';

export default function InvoiceList() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/invoices')
      .then((res) => setInvoices(res.data.invoices))
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this invoice?')) return;
    try {
      await api.delete(`/invoices/${id}`);
      setInvoices((list) => list.filter((i) => i._id !== id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handlePdf = async (invoice) => {
    try {
      await downloadPdf(invoice);
    } catch (err) {
      setError('Could not download the PDF');
    }
  };

  const grandTotal = invoices.reduce((sum, i) => sum + i.total, 0);
  const isAdmin = user.role === 'admin';

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{isAdmin ? 'All invoices' : 'Your invoices'}</h1>
          <p className="muted">{invoices.length} invoices, {money(grandTotal)} billed in total</p>
        </div>
        <Link to="/invoices/new" className="btn">New invoice</Link>
      </div>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading...</p>
      ) : invoices.length === 0 ? (
        <div className="empty">
          <p>You have not created any invoices yet.</p>
          <Link to="/invoices/new" className="btn">Create your first invoice</Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Customer</th>
                {isAdmin && <th>Created by</th>}
                <th>Date</th>
                <th className="num">Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv._id}>
                  <td><Link to={`/invoices/${inv._id}`}>{inv.invoiceNumber}</Link></td>
                  <td>{inv.customerName}</td>
                  {isAdmin && <td>{inv.user?.name || 'Deleted user'}</td>}
                  <td>{formatDate(inv.createdAt)}</td>
                  <td className="num">{money(inv.total)}</td>
                  <td className="actions">
                    <button className="btn btn-ghost" onClick={() => handlePdf(inv)}>PDF</button>
                    <button className="btn btn-ghost danger" onClick={() => handleDelete(inv._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
