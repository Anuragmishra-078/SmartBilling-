
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import api, { errorMessage } from '../api';
import Logo from '../components/Logo.jsx';

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email;

  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!email) {
    return <Navigate to="/forgot-password" replace />;
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      const { data } = await api.post('/auth/verify-reset-otp', {
        email,
        otp
      });

      setResetToken(data.resetToken);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setBusy(true);

    try {
      await api.post('/auth/reset-password', {
        resetToken,
        newPassword
      });

      navigate('/login', {
        replace: true,
        state: { message: 'Password reset successfully. Please log in.' }
      });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form
        className="auth-card"
        onSubmit={resetToken ? handleResetPassword : handleVerifyOtp}
      >
        <Logo size={36} className="auth-logo" />

        <h1>{resetToken ? 'Create New Password' : 'Verify OTP'}</h1>

        <p className="muted">
          {resetToken
            ? 'Enter your new password below.'
            : `Enter the 6-digit OTP sent to ${email}.`}
        </p>

        {error && <p className="error">{error}</p>}

        {!resetToken ? (
          <>
            <label>
              Email
              <input type="email" value={email} readOnly />
            </label>

            <label>
              Enter OTP
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
              />
            </label>

            <button className="btn" disabled={busy || otp.length !== 6}>
              {busy ? 'Verifying...' : 'Verify OTP'}
            </button>
          </>
        ) : (
          <>
            <label>
              New Password
              <div className="password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </label>

            <label>
              Confirm Password
              <div className="password-field">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </label>

            <button className="btn" disabled={busy}>
              {busy ? 'Updating Password...' : 'Reset Password'}
            </button>
          </>
        )}

        <p className="muted">
          <Link to="/forgot-password">Try another email</Link>
        </p>

        <p className="muted">
          <Link to="/login">Back to Login</Link>
        </p>
      </form>
    </div>
  );
}
