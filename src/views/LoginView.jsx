import { useState } from 'react';
import { login } from '../utils/auth';

export default function LoginView({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) { setError('Please enter username and password.'); return; }
    setLoading(true);
    setError('');
    const result = await login(username, password);
    setLoading(false);
    if (result.ok) {
      onLogin();
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-box">
        <div className="login-logo">JM</div>
        <h2>JM Physiotherapy</h2>
        <p>Billing Management App — Sign in to continue</p>

        <form onSubmit={handleSubmit}>
          {error && <div className="login-error show">{error}</div>}

          <div className="login-field">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Enter username"
              autoComplete="username"
              autoFocus
            />
          </div>

          <div className="login-field">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? 'Signing in…' : '🔐 Sign In'}
          </button>
        </form>

        <p style={{ marginTop: 20, fontSize: 11, color: 'var(--muted)', textAlign: 'center' }}>
          Default: <strong>admin</strong> / <strong>physio2024</strong><br />
          Change your password in Settings after first login.
        </p>
      </div>
    </div>
  );
}
