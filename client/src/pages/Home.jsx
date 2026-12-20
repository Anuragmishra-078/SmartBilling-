
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import Logo from '../components/Logo.jsx';

const features = [
  ['Multiple items in one invoice', 'Add multiple products or services to a single invoice. Quantity, price and totals are calculated automatically.'],
  ['Tax and discount', 'Apply tax rates and discounts to your invoices. SmartBilling calculates the final amount accurately.'],
  ['Download PDF invoices', 'Generate professional invoices and download them as PDF files to share with your customers.'],
  ['AI-powered notes', 'Create helpful payment terms, thank-you messages and invoice notes with AI assistance.'],
  ['Business dashboard', 'Track your billing, monthly performance, invoices and top customers from one place.'],
  ['Smart business summaries', 'Get easy-to-understand business summaries and useful insights with AI assistance.'],
];

const steps = [
  ['Create an account', 'Register with your email. It takes less than a minute.'],
  ['Fill in the invoice', 'Enter the customer, add the items, and set tax and discount.'],
  ['Generate and download', 'Save the invoice and download the PDF whenever you need it.'],
];

const faqs = [
  ['What is SmartBilling?', 'SmartBilling is an invoicing application designed to help small businesses and freelancers create invoices and manage their billing records.'],
  ['Is it free to create an account?', 'Yes, you can register for an account and get started with SmartBilling.'],
  ['Can I download invoices as PDF?', 'Yes, you can generate and download your invoices as PDF files and share them with your customers.'],
  ['Can I add tax and discounts?', 'Yes, you can set tax rates and discounts while creating an invoice.'],
  ['Does SmartBilling provide AI features?', 'Yes, SmartBilling includes AI assistance for creating invoice notes and understanding business summaries.'],
  ['Can I use SmartBilling on my mobile?', 'Yes, SmartBilling has a responsive interface designed to work on desktop, tablet and mobile screens.'],
];

const sectionStyle = {
  scrollMarginTop: '90px',
};

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home" id="home">
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <h1 className="display">
              Invoices for your <span className="hero-highlight">business</span>,ready in a minute.
            </h1>

            <p className="lead">
              SmartBilling is a simple invoice book for small businesses and freelancers. Add your items,
              set the tax, and download a clean PDF.
            </p>

            <div className="hero-actions">
              {user ? (
                <>
                  <Link to="/dashboard" className="btn btn-large">
                    Open dashboard
                  </Link>

                  <Link to="/invoices/new" className="btn btn-large btn-outline">
                    New invoice
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn-large">
                    Create free account
                  </Link>

                  <Link to="/login" className="btn btn-large btn-outline">
                    Log in
                  </Link>
                </>
              )}
            </div>
          </div>

          <div
            className="hero-sheet"
            aria-label="Example of an invoice made with SmartBilling"
          >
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
                    <td>UI design</td>
                    <td className="num">1</td>
                    <td className="num">₹9,500.00</td>
                  </tr>
                </tbody>
              </table>

              <dl className="sheet-totals">
                <div>
                  <dt>Subtotal</dt>
                  <dd>₹23,500.00</dd>
                </div>

                <div>
                  <dt>Discount</dt>
                  <dd>- ₹500.00</dd>
                </div>

                <div>
                  <dt>Tax (18%)</dt>
                  <dd>₹4,140.00</dd>
                </div>

                <div className="grand">
                  <dt>Total</dt>
                  <dd>₹27,140.00</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="band" id="features" style={sectionStyle}>
        <div className="band-inner">
          <h2 className="display-sm">
            What you can do with SmartBilling
          </h2>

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

      <section
        className="band band-alt"
        id="how-it-works"
        style={sectionStyle}
      >
        <div className="band-inner">
          <h2 className="display-sm">How it works</h2>

          <ol className="steps">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <span className="step-no" aria-hidden="true">
                  {i + 1}
                </span>

                <div>
                  <h3>{title}</h3>
                  <p className="muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="band about-section"
        id="about"
        style={sectionStyle}
      >
        <div className="band-inner about-inner">
          <div className="about-content">
            <span className="about-eyebrow">ABOUT SMARTBILLING</span>

            <h2 className="display-sm">
              Making business invoicing simple and organised.
            </h2>

            <p>
              Managing invoices should not be complicated. SmartBilling brings
              essential billing tools together in one simple and easy-to-use platform.
            </p>

            <p>
              From creating invoices and downloading PDFs to tracking business
              performance, SmartBilling helps you manage your everyday billing work
              with greater convenience.
            </p>

            <Link
              to={user ? '/dashboard' : '/register'}
              className="btn"
            >
              {user ? 'Go to dashboard' : 'Get started today'}
            </Link>
          </div>

          <div className="about-highlight">
            <div className="about-highlight-icon">SB</div>

            <h3>Simple. Smart. Reliable.</h3>

            <p>
              A convenient way to create invoices and keep your business billing organised.
            </p>
          </div>
        </div>
      </section>

      <section
        className="band band-alt faq-section"
        id="faq"
        style={sectionStyle}
      >
        <div className="band-inner">
          <div className="faq-heading">
            <span className="about-eyebrow">HELP & SUPPORT</span>

            <h2 className="display-sm">
              Frequently Asked Questions
            </h2>

            <p className="muted">
              Find answers to some common questions about SmartBilling.
            </p>
          </div>

          <div className="faq-list">
            {faqs.map(([question, answer]) => (
              <details className="faq-item" key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="band cta">
        <div className="band-inner cta-inner">
          <div>
            <h2 className="display-sm">
              {user
                ? 'Ready for your next invoice?'
                : 'Make your first invoice today.'}
            </h2>

            <p className="muted">
              {user
                ? 'Your dashboard has your latest numbers.'
                : 'Create your account and get started with SmartBilling.'}
            </p>
          </div>

          {user ? (
            <Link to="/invoices/new" className="btn btn-large">
              New invoice
            </Link>
          ) : (
            <Link to="/register" className="btn btn-large">
              Create free account
            </Link>
          )}
        </div>
      </section>

      <footer className="site-footer">
        <div className="band-inner footer-main">
          <div className="footer-about">
            <span className="footer-brand">
              <Logo size={26} />
              SmartBilling
            </span>

            <p className="italic">
              Simple invoicing and smarter billing for small businesses and freelancers.
            </p>
          </div>

          <div className="footer-column">
            <h3>Quick Links</h3>
            <a href="#home">Home</a>
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#about">About us</a>
          </div>

          <div className="footer-column">
            <h3>Explore</h3>
            <a href="#faq">FAQs</a>

            <Link to={user ? '/dashboard' : '/login'}>
              My Account
            </Link>

            <Link to="/register">
              Create Account
            </Link>
          </div>

          <div className="footer-column">
            <h3>Get Started</h3>

            <p>
              Ready to simplify your business invoicing?
            </p>

            <Link
              to={user ? '/dashboard' : '/register'}
              className="btn footer-cta"
            >
              {user ? 'Open dashboard' : 'Join SmartBilling'}
            </Link>
          </div>
        </div>

        <div className="band-inner footer-bottom">
          <span>
            © {new Date().getFullYear()} SmartBilling-. All rights reserved.
          </span>

          <div className="footer-credit">
            <span>Designed & Developed by</span>
            <strong>Nirbhay Mishra</strong>
          </div>
        </div>
      </footer>
    </div>
  );
}
