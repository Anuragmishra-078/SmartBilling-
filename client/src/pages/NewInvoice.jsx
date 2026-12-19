
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errorMessage, money } from '../api';

const emptyItem = () => ({ name: '', qty: 1, price: '' });

export default function NewInvoice() {
  const navigate = useNavigate();
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [items, setItems] = useState([emptyItem()]);
  const [taxRate, setTaxRate] = useState(18);
  const [discount, setDiscount] = useState(0);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [noteError, setNoteError] = useState('');
  const [noteMode, setNoteMode] = useState('manual');
  const [saving, setSaving] = useState(false);
  const [writingNote, setWritingNote] = useState(false);

  const subtotal = items.reduce(
    (sum, i) => sum + (Number(i.qty) || 0) * (Number(i.price) || 0),
    0
  );

  const taxable = Math.max(subtotal - (Number(discount) || 0), 0);
  const taxAmount = (taxable * (Number(taxRate) || 0)) / 100;
  const total = taxable + taxAmount;

  const updateItem = (index, field, value) =>
    setItems(items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    ));

  const addItem = () => setItems([...items, emptyItem()]);

  const removeItem = (index) =>
    setItems(items.filter((_, i) => i !== index));

  const payload = {
    customerName,
    customerEmail,
    items,
    taxRate,
    discount,
    note
  };

  const handleAiNote = async () => {
    setNoteError('');
    setWritingNote(true);

    try {
      const { data } = await api.post('/invoices/ai-note', payload);

      if (data.note) {
        setNote(data.note);
        setNoteMode('ai');
      } else {
        setNoteError('AI could not generate a note. Please write one manually.');
        setNoteMode('manual');
      }
    } catch (err) {
      setNoteError(
        `${errorMessage(err)} You can write your note manually below.`
      );
      setNoteMode('manual');
    } finally {
      setWritingNote(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const { data } = await api.post('/invoices', payload);
      navigate(`/invoices/${data.invoice._id}`);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="invoice-form">
      <div className="page-head">
        <h1>New invoice</h1>
      </div>

      {error && <p className="error">{error}</p>}

      <section className="panel two-col">
        <label>
          Customer name
          <input
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
        </label>

        <label>
          Customer email (optional)
          <input
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
          />
        </label>
      </section>

      <section className="panel">
        <div className="ledger-head">
          <span>Item</span>
          <span>Qty</span>
          <span>Price</span>
          <span className="num">Amount</span>
          <span></span>
        </div>

        {items.map((item, index) => (
          <div className="ledger-row" key={index}>
            <input
              placeholder="Item name"
              required
              value={item.name}
              onChange={(e) =>
                updateItem(index, 'name', e.target.value)
              }
            />

            <input
              type="number"
              min="1"
              step="1"
              required
              value={item.qty}
              onChange={(e) =>
                updateItem(index, 'qty', e.target.value)
              }
            />

            <input
              type="number"
              min="0"
              step="0.01"
              required
              placeholder="0.00"
              value={item.price}
              onChange={(e) =>
                updateItem(index, 'price', e.target.value)
              }
            />

            <span className="num">
              {money(
                (Number(item.qty) || 0) *
                (Number(item.price) || 0)
              )}
            </span>

            <button
              type="button"
              className="btn btn-ghost danger"
              disabled={items.length === 1}
              onClick={() => removeItem(index)}
            >
              Remove
            </button>
          </div>
        ))}

        <button
          type="button"
          className="btn btn-ghost"
          onClick={addItem}
        >
          Add another item
        </button>
      </section>

      <section className="panel two-col">
        <div>
          <label>Note on the invoice</label>

          <div className="note-options">
            <button
              type="button"
              className={`btn ${noteMode === 'manual' ? '' : 'btn-outline'}`}
              onClick={() => {
                setNoteMode('manual');
                setNoteError('');
              }}
            >
              Write Manually
            </button>

            <button
              type="button"
              className="btn btn-outline"
              onClick={handleAiNote}
              disabled={writingNote}
            >
              {writingNote ? 'Writing...' : 'Write Note with AI'}
            </button>
          </div>

          <textarea
            rows="5"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Write your payment terms, thank-you message or any other note here..."
          />

          {noteError && (
            <p className="error">{noteError}</p>
          )}

          <div className="note-actions">
            <span className="muted">
              {noteMode === 'ai'
                ? 'AI-generated note. You can edit it anytime.'
                : 'Write your own note or generate one with AI.'}
            </span>

            {note && (
              <button
                type="button"
                className="btn btn-ghost danger"
                onClick={() => {
                  setNote('');
                  setNoteError('');
                  setNoteMode('manual');
                }}
              >
                Clear note
              </button>
            )}
          </div>
        </div>

        <div className="totals">
          <label>
            Tax (%)
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
            />
          </label>

          <label>
            Discount (₹)
            <input
              type="number"
              min="0"
              step="0.01"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
            />
          </label>

          <dl>
            <div>
              <dt>Subtotal</dt>
              <dd>{money(subtotal)}</dd>
            </div>

            <div>
              <dt>Tax</dt>
              <dd>{money(taxAmount)}</dd>
            </div>

            <div className="grand">
              <dt>Total</dt>
              <dd>{money(total)}</dd>
            </div>
          </dl>
        </div>
      </section>

      <button className="btn btn-large" disabled={saving}>
        {saving ? 'Generating...' : 'Generate invoice'}
      </button>
    </form>
  );
}
