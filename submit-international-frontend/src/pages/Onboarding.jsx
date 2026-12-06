import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import './RegisterPage.css';

export default function Onboarding() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const completeOnboarding = useAuthStore((state) => state.completeOnboarding);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ entityType: '', registrationNumber: '', taxReference: '' });

  const finish = async (includeDetails) => {
    setError('');
    try {
      await completeOnboarding(includeDetails ? form : {});
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.error?.message || requestError.response?.data?.message || requestError.message || 'Could not save your details. Please try again.');
    }
  };

  return (
    <main className="register-container">
      <section className="register-card" aria-labelledby="onboarding-title">
        <header className="register-header">
          <h1 id="onboarding-title">Set up your workspace</h1>
          <p>{user?.companyName ? `Add optional details for ${user.companyName}.` : 'Add optional company details to your account.'}</p>
        </header>
        <p>These details are saved to your company profile. You can skip them now and add them later.</p>
        {error && <p className="error-message" role="alert">{error}</p>}
        <form className="register-form" onSubmit={(event) => { event.preventDefault(); void finish(true); }}>
          <div className="form-group">
            <label htmlFor="entityType">Entity type (optional)</label>
            <input id="entityType" value={form.entityType} maxLength="120" onChange={(event) => setForm({ ...form, entityType: event.target.value })} disabled={loading} />
          </div>
          <div className="form-group">
            <label htmlFor="registrationNumber">Company registration number (optional)</label>
            <input id="registrationNumber" value={form.registrationNumber} maxLength="120" onChange={(event) => setForm({ ...form, registrationNumber: event.target.value })} disabled={loading} />
          </div>
          <div className="form-group">
            <label htmlFor="taxReference">Tax reference (optional)</label>
            <input id="taxReference" value={form.taxReference} maxLength="120" onChange={(event) => setForm({ ...form, taxReference: event.target.value })} disabled={loading} />
          </div>
          <button type="submit" className="register-button" disabled={loading}>
            {loading ? 'Saving…' : 'Save and continue'}
          </button>
          <button type="button" className="onboarding-skip" disabled={loading} onClick={() => void finish(false)}>
            Skip for now
          </button>
        </form>
      </section>
    </main>
  );
}
