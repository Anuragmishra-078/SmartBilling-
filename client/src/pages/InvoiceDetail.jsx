import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { downloadPdf, errorMessage, formatDate, money } from '../api';

export default function InvoiceDetail() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/invoices/${id}`)
      .then((res) => setInvoice(res.data.invoice))
      .catch((err) => setError(errorMessage(err)));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!invoice) return <p className="muted">Loading...</p>;

  return (
    <>
      <div className="page-head">
        <Link to="/invoices" className="muted">Back to invoices</Link>
        <button
          className="btn"
          onClick={() => downloadPdf(invoice).catch(() => setError('Could not download the PDF'))}
        >Download PDF</button>
      </div>

      <article className="sheet">
        <header className="sheet-head">
          <div>
            <h1>Invoice</h1>
            <p className="muted">{invoice.invoiceNumber}</p>
            <p className="muted">{formatDate(invoice.createdAt)}</p>
          </div>
          <div className="billed">
            <p className="muted">Billed to</p>
            <strong>{invoice.customerName}</strong>
            {invoice.customerEmail && <p className="muted">{invoice.customerEmail}</p>}
          </div>
        </header>

        <table>
          <thead>
            <tr><th>Item</th><th className="num">Qty</th><th className="num">Price</th><th className="num">Amount</th></tr>
          </thead>
          <tbody>
            {invoice.items.map((item, i) => (
              <tr key={i}>
                <td>{item.name}</td>
                <td className="num">{item.qty}</td>
                <td className="num">{money(item.price)}</td>
                <td className="num">{money(item.qty * item.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="sheet-totals">
          <div><dt>Subtotal</dt><dd>{money(invoice.subtotal)}</dd></div>
          {invoice.discount > 0 && <div><dt>Discount</dt><dd>- {money(invoice.discount)}</dd></div>}
          <div><dt>Tax ({invoice.taxRate}%)</dt><dd>{money(invoice.taxAmount)}</dd></div>
          <div className="grand"><dt>Total</dt><dd>{money(invoice.total)}</dd></div>
        </dl>

        {invoice.note && (
          <footer className="sheet-note">
            <p className="muted">Note</p>
            <p>{invoice.note}</p>
          </footer>
        )}
      </article>
    </>
  );
}
