
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { errorMessage } from '../api';
import api from '../api';
import Logo from '../components/Logo.jsx';

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);

    try {
      const { data } = await api.post('/auth/forgot-password', {
        email: email.trim().toLowerCase()
      });

      setMessage(data.message);

      navigate('/reset-password', {
        state: { email: email.trim().toLowerCase() }
      });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={handleSubmit}>
        <Logo size={36} className="auth-logo" />

        <h1>Forgot Password?</h1>

        <p className="muted">
          Enter your registered email address. We will send you an OTP
          to reset your password.
        </p>

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        <label>
          Email Address
          <input
            type="email"
            required
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <button className="btn" disabled={busy}>
          {busy ? 'Sending OTP...' : 'Send OTP'}
        </button>

        <p className="muted">
          Remember your password? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
