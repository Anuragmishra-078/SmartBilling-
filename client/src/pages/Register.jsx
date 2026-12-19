
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../AuthContext.jsx';
import { errorMessage } from '../api';
import Logo from '../components/Logo.jsx';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
    adminCode: ''
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const set = (field) => (e) =>
    setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      await register(form);
      navigate('/verify-email', {
        state: { email: form.email.trim().toLowerCase() }
      });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap app-background">
      <form className="auth-card" onSubmit={handleSubmit}>
        <Logo size={36} className="auth-logo" />

        <h1>Create an account</h1>

        {error && <p className="error">{error}</p>}

        <label>
          Full name
          <input
            required
            value={form.name}
            onChange={set('name')}
          />
        </label>

        <label>
          Email
          <input
            type="email"
            required
            value={form.email}
            onChange={set('email')}
          />
        </label>

        <label>
          Password
          <div className="password-field">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              value={form.password}
              onChange={set('password')}
              placeholder="Create password"
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </label>

        <label>
          Role
          <select value={form.role} onChange={set('role')}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </label>

        {form.role === 'admin' && (
          <label>
            Admin code
            <input
              required
              value={form.adminCode}
              onChange={set('adminCode')}
            />
          </label>
        )}

        <button className="btn" disabled={busy}>
          {busy ? 'Sending OTP...' : 'Register'}
        </button>

        <p className="muted">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}
