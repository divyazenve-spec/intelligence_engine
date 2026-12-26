import React, { useEffect, useState } from 'react';

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect straight to the dashboard
  useEffect(() => {
    try {
      const token =
        localStorage.getItem('zenve_token') ||
        sessionStorage.getItem('zenve_token');
      if (token) {
        if (onLoginSuccess) {
          onLoginSuccess(token);
        } else {
          window.location.replace('/');
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, [onLoginSuccess]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password, remember }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || 'Invalid email or password.');
      }

      const data = await res.json();
      const token = data.access_token || '';
      if (token) {
        const storage = remember ? localStorage : sessionStorage;
        storage.setItem('zenve_token', token);
      }

      if (onLoginSuccess) {
        onLoginSuccess(token, data);
      } else {
        window.location.href = '/';
      }
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <main style={styles.card}>
        <div style={styles.brand}>
          <img
            src="/assets/zenve-logo.jpg"
            alt="Zenve logo"
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              objectFit: 'contain',
              background: '#ffffff',
              padding: 3,
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.35)',
            }}
          />
          <div>
            <div style={styles.brandTitle}>Zenve ZIE</div>
            <div style={styles.brandSub}>Executive Control Center</div>
          </div>
        </div>

        <h1 style={styles.heading}>Welcome back</h1>
        <p style={styles.subtitle}>
          Sign in to access live analytics{' '}
          <code style={styles.code}></code>.
        </p>

        {error && (
          <div role="alert" style={styles.error}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div style={styles.field}>
            <label htmlFor="zenve-login-email" style={styles.label}>
              Email address
            </label>
            <input
              id="zenve-login-email"
              type="email"
              autoComplete="username"
              placeholder="name@zenve.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.field}>
            <label htmlFor="zenve-login-password" style={styles.label}>
              Password
            </label>
            <div style={styles.inputWrap}>
              <input
                id="zenve-login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ ...styles.input, paddingRight: 64 }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                style={styles.togglePw}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div style={styles.row}>
            <label style={styles.remember}>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                style={styles.checkbox}
              />
              <span>Remember me</span>
            </label>
            <a
              href="#forgot"
              style={styles.link}
              onClick={(e) => {
                e.preventDefault();
                alert('Contact your Zenve administrator to reset your password.');
              }}
            >
              Forgot password?
            </a>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              opacity: loading ? 0.65 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div style={styles.footer}>
          Zenve Pets Healthcare &middot; Private Intelligence Platform
        </div>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    fontFamily:
      'Manrope, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: '#f1f5f9',
    background:
      'url("/assets/login-bg.jpg") center / cover no-repeat fixed, #070b12',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: '24px clamp(24px, 6vw, 88px) 24px 24px',
  },
  card: {
    width: '100%',
    maxWidth: 440,
    background: 'rgba(8, 25, 68, 0.28)',
    backdropFilter: 'blur(22px) saturate(160%)',
    WebkitBackdropFilter: 'blur(22px) saturate(160%)',
    border: '1px solid rgba(125, 211, 252, 0.35)',
    borderRadius: 16,
    padding: '40px 36px',
    boxShadow:
      '0 24px 64px rgba(2, 8, 28, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 28,
  },
  brandIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    background: 'linear-gradient(135deg, #10b981, #06b6d4)',
    display: 'grid',
    placeItems: 'center',
    fontFamily: 'Sora, sans-serif',
    fontWeight: 700,
    fontSize: 18,
    color: '#052e1f',
    boxShadow: '0 8px 20px rgba(16, 185, 129, 0.25)',
  },
  brandTitle: {
    fontFamily: 'Sora, sans-serif',
    fontSize: 20,
    fontWeight: 700,
    letterSpacing: '-0.02em',
  },
  brandSub: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 1,
  },
  heading: {
    fontFamily: 'Sora, sans-serif',
    fontSize: 24,
    fontWeight: 600,
    margin: '0 0 6px',
    letterSpacing: '-0.02em',
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    margin: '0 0 28px',
    lineHeight: 1.5,
  },
  code: {
    color: '#6ee7b7',
    fontSize: 13,
  },
  error: {
    marginBottom: 16,
    padding: '11px 14px',
    borderRadius: 10,
    background: 'rgba(239, 68, 68, 0.12)',
    border: '1px solid rgba(239, 68, 68, 0.35)',
    color: '#fca5a5',
    fontSize: 13,
    fontWeight: 500,
  },
  field: {
    marginBottom: 18,
  },
  label: {
    display: 'block',
    fontSize: 13,
    fontWeight: 600,
    color: '#cbd5e1',
    marginBottom: 7,
  },
  inputWrap: {
    position: 'relative',
  },
  input: {
    width: '100%',
    height: 44,
    padding: '0 14px',
    borderRadius: 10,
    border: '1px solid rgba(148, 163, 184, 0.16)',
    background: 'rgba(2, 6, 23, 0.65)',
    color: '#f1f5f9',
    fontSize: 14,
    fontFamily: 'inherit',
    outline: 'none',
    boxSizing: 'border-box',
  },
  togglePw: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    padding: '4px 6px',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
    fontSize: 13,
  },
  remember: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    color: '#94a3b8',
    cursor: 'pointer',
    userSelect: 'none',
  },
  checkbox: {
    accentColor: '#10b981',
    width: 15,
    height: 15,
  },
  link: {
    color: '#10b981',
    textDecoration: 'none',
    fontWeight: 600,
  },
  button: {
    width: '100%',
    height: 46,
    border: 'none',
    borderRadius: 10,
    background: '#10b981',
    color: '#052e1f',
    fontFamily: 'Sora, sans-serif',
    fontSize: 15,
    fontWeight: 600,
  },
  footer: {
    marginTop: 24,
    textAlign: 'center',
    fontSize: 12,
    color: '#94a3b8',
  },
};
