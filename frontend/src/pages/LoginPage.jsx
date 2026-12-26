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
      <div style={styles.topTagline}>
        Unlock the Power
        <br />
        of <span style={{ color: '#22d3ee' }}>Intelligence</span>
      </div>

      <div style={styles.cardGlowWrap}>
        <main style={styles.card}>
          <div style={styles.brand}>
            <img
              src="/assets/zenve-logo.jpg"
              alt="Zenve logo"
              style={styles.brandLogo}
            />
            <div>
              <div style={styles.brandTitle}>Zenve ZIE</div>
              <div style={styles.brandSub}>Executive Control Center</div>
            </div>
          </div>

          <h1 style={styles.heading}>
            Welcome back <span>&#128075;</span>
          </h1>
          <p style={styles.subtitle}>
            Sign in to access live analytics and intelligence
          </p>

          {error && (
            <div role="alert" style={styles.error}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div style={styles.field}>
              <div style={styles.inputWrap}>
                <svg
                  style={styles.inputIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <input
                  id="zenve-login-email"
                  type="email"
                  autoComplete="username"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={styles.input}
                  required
                />
              </div>
            </div>

            <div style={styles.field}>
              <div style={styles.inputWrap}>
                <svg
                  style={styles.inputIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <input
                  id="zenve-login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={styles.input}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  style={styles.togglePw}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  ) : (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  )}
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
                  alert(
                    'Contact your Zenve administrator to reset your password.'
                  );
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
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="10 17 15 12 10 7" />
                <line x1="15" y1="12" x2="3" y2="12" />
              </svg>
              <span>{loading ? 'Signing in...' : 'Sign in'}</span>
            </button>
          </form>

          <div style={styles.divider}>
            <span style={styles.dividerLine} />
            <span>or</span>
            <span style={styles.dividerLine} />
          </div>

          <div style={styles.footer}>
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <span>
              Zenve Pets Healthcare &middot; Private Intelligence Platform
            </span>
          </div>
        </main>
      </div>

      <div style={styles.featuresBar} aria-hidden="true">
        <div style={styles.featureItem}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          <span>
            Enterprise
            <br />
            Security
          </span>
        </div>
        <div style={styles.featureItem}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          <span>
            Lightning
            <br />
            Fast
          </span>
        </div>
        <div style={styles.featureItem}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
          </svg>
          <span>100% Reliable</span>
        </div>
        <div style={styles.featureItem}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </svg>
          <span>
            Scalable
            <br />
            Platform
          </span>
        </div>
      </div>

      <div style={styles.bottomWatermark}>
        Zenve Intelligence Engine &bull; Powered by Zenve
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    fontFamily:
      'Manrope, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: '#f8fafc',
    background:
      'radial-gradient(circle at 75% 48%, rgba(56, 189, 248, 0.14), transparent 42%), radial-gradient(circle at 82% 72%, rgba(192, 38, 211, 0.16), transparent 40%), url("/assets/login-bg.jpg") center / cover no-repeat fixed, #030e2b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: '40px clamp(24px, 7vw, 110px) 64px 24px',
    position: 'relative',
    overflowX: 'hidden',
  },
  topTagline: {
    position: 'fixed',
    top: 26,
    right: 'clamp(20px, 4vw, 48px)',
    textAlign: 'right',
    fontFamily: 'Sora, sans-serif',
    fontSize: 'clamp(14px, 1.3vw, 18px)',
    fontWeight: 600,
    lineHeight: 1.3,
    color: 'rgba(248, 250, 252, 0.92)',
    transform: 'rotate(-4deg)',
    pointerEvents: 'none',
    textShadow: '0 2px 16px rgba(2, 8, 28, 0.8)',
  },
  cardGlowWrap: {
    width: '100%',
    maxWidth: 448,
    padding: 2,
    borderRadius: 24,
    background:
      'linear-gradient(145deg, #67e8f9 0%, #3b82f6 42%, #a855f7 78%, #f0abfc 100%)',
    boxShadow:
      '0 0 38px rgba(34, 211, 238, 0.38), 0 0 64px rgba(168, 85, 247, 0.32), 0 24px 64px rgba(2, 8, 28, 0.65)',
    position: 'relative',
    zIndex: 3,
  },
  card: {
    width: '100%',
    background:
      'linear-gradient(160deg, rgba(10, 32, 92, 0.80) 0%, rgba(18, 28, 96, 0.78) 60%, rgba(36, 26, 108, 0.82) 100%)',
    backdropFilter: 'blur(24px) saturate(165%)',
    WebkitBackdropFilter: 'blur(24px) saturate(165%)',
    borderRadius: 22,
    padding: '36px 34px 30px',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    marginBottom: 26,
  },
  brandLogo: {
    width: 52,
    height: 52,
    borderRadius: 14,
    objectFit: 'contain',
    background: '#ffffff',
    padding: 4,
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
    flexShrink: 0,
  },
  brandTitle: {
    fontFamily: 'Sora, sans-serif',
    fontSize: 21,
    fontWeight: 700,
    letterSpacing: '-0.02em',
    color: '#ffffff',
  },
  brandSub: {
    fontSize: 13,
    color: 'rgba(219, 234, 254, 0.78)',
    marginTop: 2,
  },
  heading: {
    fontFamily: 'Sora, sans-serif',
    fontSize: 26,
    fontWeight: 700,
    margin: '0 0 6px',
    letterSpacing: '-0.02em',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  subtitle: {
    fontSize: 13.5,
    color: 'rgba(219, 234, 254, 0.78)',
    margin: '0 0 24px',
    lineHeight: 1.5,
  },
  error: {
    marginBottom: 16,
    padding: '11px 14px',
    borderRadius: 10,
    background: 'rgba(239, 68, 68, 0.16)',
    border: '1px solid rgba(248, 113, 113, 0.45)',
    color: '#fecaca',
    fontSize: 13,
    fontWeight: 500,
  },
  field: {
    marginBottom: 16,
  },
  inputWrap: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: 14,
    width: 18,
    height: 18,
    color: 'rgba(219, 234, 254, 0.85)',
    pointerEvents: 'none',
  },
  input: {
    width: '100%',
    height: 48,
    padding: '0 44px 0 44px',
    borderRadius: 12,
    border: '1px solid rgba(191, 219, 254, 0.38)',
    background: 'rgba(8, 22, 66, 0.42)',
    color: '#ffffff',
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
    color: 'rgba(219, 234, 254, 0.78)',
    cursor: 'pointer',
    padding: 6,
    display: 'grid',
    placeItems: 'center',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    margin: '6px 0 22px',
    fontSize: 13,
  },
  remember: {
    display: 'flex',
    alignItems: 'center',
    gap: 9,
    color: 'rgba(240, 249, 255, 0.9)',
    cursor: 'pointer',
    userSelect: 'none',
    fontWeight: 500,
  },
  checkbox: {
    accentColor: '#06b6d4',
    width: 16,
    height: 16,
    cursor: 'pointer',
  },
  link: {
    color: 'rgba(240, 249, 255, 0.9)',
    textDecoration: 'none',
    fontWeight: 500,
  },
  button: {
    width: '100%',
    height: 50,
    border: 'none',
    borderRadius: 12,
    background:
      'linear-gradient(90deg, #00d2ff 0%, #3b82f6 52%, #c026d3 100%)',
    color: '#ffffff',
    fontFamily: 'Sora, sans-serif',
    fontSize: 15.5,
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    boxShadow:
      '0 8px 24px rgba(59, 130, 246, 0.42), 0 0 20px rgba(192, 38, 211, 0.25)',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    margin: '20px 0 16px',
    color: 'rgba(219, 234, 254, 0.78)',
    fontSize: 12.5,
    fontWeight: 500,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    background: 'rgba(191, 219, 254, 0.26)',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    fontSize: 12,
    color: 'rgba(219, 234, 254, 0.85)',
    fontWeight: 500,
  },
  featuresBar: {
    position: 'fixed',
    bottom: 22,
    left: 'clamp(16px, 3vw, 40px)',
    display: 'flex',
    alignItems: 'center',
    gap: 20,
    padding: '10px 20px',
    borderRadius: 999,
    background: 'rgba(6, 20, 62, 0.62)',
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    border: '1px solid rgba(125, 211, 252, 0.32)',
    boxShadow: '0 10px 30px rgba(2, 8, 28, 0.45)',
    fontSize: 12,
    fontWeight: 600,
    color: 'rgba(240, 249, 255, 0.92)',
    zIndex: 2,
  },
  featureItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    whiteSpace: 'nowrap',
    lineHeight: 1.2,
  },
  bottomWatermark: {
    position: 'fixed',
    bottom: 22,
    right: 'clamp(20px, 4vw, 48px)',
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.14em',
    color: 'rgba(219, 234, 254, 0.55)',
    textTransform: 'uppercase',
    pointerEvents: 'none',
  },
};
