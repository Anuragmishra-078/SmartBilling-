
import { useState } from 'react';
import { Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { errorMessage } from '../api';
import Logo from '../components/Logo.jsx';

export default function VerifyEmail() {
  const { verifyEmail, resendOtp, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email || '';

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;
  if (!email) return <Navigate to="/register" replace />;

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);

    try {
      await verifyEmail(email, otp);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setMessage('');
    setResending(true);

    try {
      const data = await resendOtp(email);
      setMessage(data.message || 'A new OTP has been sent to your email.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={handleVerify}>
        <Logo size={36} className="auth-logo" />

        <h1>Verify Your Email</h1>

        <p className="muted">
          We have sent a 6-digit OTP to <strong>{email}</strong>.
          Please check your Gmail inbox.
        </p>

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        <label>
          Enter OTP
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="Enter 6-digit OTP"
          />
        </label>

        <button className="btn" disabled={busy || otp.length !== 6}>
          {busy ? 'Verifying...' : 'Verify Email'}
        </button>

        <button
          type="button"
          className="btn"
          disabled={resending}
          onClick={handleResend}
        >
          {resending ? 'Sending...' : 'Resend OTP'}
        </button>

        <p className="muted">
          <Link to="/register">Back to Register</Link>
        </p>
      </form>
    </div>
  );
}
