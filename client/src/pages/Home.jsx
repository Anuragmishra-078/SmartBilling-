
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import Logo from '../components/Logo.jsx';

const features = [
  ['Many items, one invoice', 'Add as many line items as you need. Quantity, price and amounts update as you type.'],
  ['Tax and discount', 'Set the tax rate and a discount on each invoice. The server calculates the final total again when you save.'],
  ['PDF in one click', 'Download any invoice as a clean PDF that you can send to your customer.'],
  ['Notes written by AI', 'Not sure what to write at the bottom? Let AI draft the payment terms or a thank-you note.'],
  ['Your own dashboard', 'See how much you billed, how this month compares to last month, and who your top customers are.'],
  ['Simple and easy record Summary', 'SmartBilling is use to make simple and easy summary with ai.'],
];

const steps = [
  ['Create an account', 'Register with your email. It takes less than a minute.'],
  ['Fill in the invoice', 'Enter the customer, add the items, and set tax and discount.'],
  ['Generate and download', 'Save the invoice and download the PDF whenever you need it.'],
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <h1 className="display">Invoices for your business, ready in a minute.</h1>
            <p className="lead">
              SmartBilling is a simple invoice book for small businesses and freelancers. Add your items,
              set the tax, and download a clean PDF.
            </p>
            <div className="hero-actions">
              {user ? (
                <>
                  <Link to="/dashboard" className="btn btn-large">Open dashboard</Link>
                  <Link to="/invoices/new" className="btn btn-large btn-outline">New invoice</Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn-large">Create free account</Link>
                  <Link to="/login" className="btn btn-large btn-outline">Log in</Link>
                </>
              )}
            </div>
          </div>

          <div className="hero-sheet" aria-label="Example of an invoice made with SmartBilling">
            <div className="sheet sample">
              <header className="sheet-head">
                <div>
                  <h2 className="sample-title">Invoice</h2>
                  <p className="muted">INV-20481736</p>
                </div>
                <div className="billed">
                  <p className="muted">Billed to</p>
                  <strong>Mishra Traders</strong>
                </div>
              </header>
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th className="num">Qty</th>
                    <th className="num">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Logo design</td>
                    <td className="num">1</td>
                    <td className="num">₹8,000.00</td>
                  </tr>
                  <tr>
                    <td>Visiting cards</td>
                    <td className="num">500</td>
                    <td className="num">₹6,000.00</td>
                  </tr>
                  <tr>
                    <td>UI desion</td>
                    <td className="num">1</td>
                    <td className="num">₹9,500.00</td>
                  </tr>
                </tbody>
              </table>
              <dl className="sheet-totals">
                <div><dt>Subtotal</dt><dd>₹23,500.00</dd></div>
                <div><dt>Discount</dt><dd>- ₹500.00</dd></div>
                <div><dt>Tax (18%)</dt><dd>₹4,140.00</dd></div>
                <div className="grand"><dt>Total</dt><dd>₹27,140.00</dd></div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="band-inner">
          <h2 className="display-sm">What you can do with SmartBilling</h2>
          <dl className="feature-list">
            {features.map(([title, text]) => (
              <div key={title} className="feature">
                <dt>{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="band band-alt">
        <div className="band-inner">
          <h2 className="display-sm">How it works</h2>
          <ol className="steps">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <span className="step-no" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p className="muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band cta">
        <div className="band-inner cta-inner">
          <div>
            <h2 className="display-sm">
              {user ? 'Ready for your next invoice?' : 'Make your first invoice today.'}
            </h2>
            <p className="muted">
              {user ? 'Your dashboard has your latest numbers.' : 'It is free to register, and you can start right away.'}
            </p>
          </div>
          {user ? (
            <Link to="/invoices/new" className="btn btn-large">New invoice</Link>
          ) : (
            <Link to="/register" className="btn btn-large">Create free account</Link>
          )}
        </div>
      </section>

     
<footer className="site-footer">
  <div className="band-inner footer-inner">
    <span className="footer-brand">
      <Logo size={22} />
      SmartBilling
    </span>

    <div className="footer-credit">
      <span>Designed & Developed by</span>
      <strong>Nirbhay Mishra</strong>
    </div>

    <span className="muted">Simple invoicing for small businesses</span>
  </div>
</footer>

    </div>
  );
}
