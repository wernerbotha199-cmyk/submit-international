import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import toast from 'react-hot-toast';
import './Login.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Signed in successfully');
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.error?.message || error.response?.data?.message || error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-container">
      <div className="login-showcase">
        <img
          src="/assets/brand/hero-modern-compliance.png"
          alt="SubMIT International promotional artwork showing a team reviewing a compliance dashboard."
          width="1672"
          height="941"
          fetchPriority="high"
        />
      </div>
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-header">
          <img src="/assets/brand/submit-logo.png" alt="" className="login-logo" width="240" height="110" />
          <h1 id="login-title" className="visually-hidden">SubMIT™ International</h1>
          <p>Compliance &amp; Regulatory Intelligence for African businesses</p>
        </div>
        <div className="login-account-notice" role="note">
          <strong>Sign in to your account</strong>
          <p>Your account and company profile are stored in the app's local SQLite database.</p>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={loading} />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={loading} />
          </div>
          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div className="login-footer">
          <p>New to SubMIT? <Link to="/register">Create an account</Link></p>
          <p><Link to="/countries">Explore Africa country research previews</Link></p>
          <p className="compliance-note">Country profiles are research drafts, not legal advice.</p>
        </div>
      </section>
    </main>
  );
}
