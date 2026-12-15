import { useState } from 'react';
import { authApi } from '../api/authApi';

export default function AuthPanel({ onAuth, notice = '' }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setInfo('');
    setPassword('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setInfo('');

    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Nama wajib diisi untuk registrasi.');
      return;
    }
    if (password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const data = await authApi.login({ email: email.trim(), password });
        onAuth(data.user, data.accessToken);
      } else {
        await authApi.register({ name: name.trim(), email: email.trim(), password });
        setInfo('Akun berhasil dibuat. Silakan masuk dengan email dan password yang sama.');
        setMode('login');
        setPassword('');
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center p-3"
      style={{
        background:
          'radial-gradient(circle at 15% 10%, rgba(200, 162, 74, 0.14), transparent 45%), radial-gradient(circle at 85% 90%, rgba(46, 204, 113, 0.10), transparent 40%), #0d0c0b',
      }}
    >
      <div
        className="card-babylon border-gold p-4 p-md-5 w-100"
        style={{ maxWidth: '470px', boxShadow: '0 0 40px rgba(200, 162, 74, 0.15)' }}
      >
        <div className="text-center mb-4">
          <span className="brand-seal-icon fs-1 d-block mb-2 text-gold" aria-hidden="true">
            𒀭
          </span>
          <h1 className="h4 text-gold font-monospace mb-1">KODE HAMMURABI</h1>
          <p className="text-muted small mb-0">
            Masuk untuk mengelola prasasti titah hukum
          </p>
        </div>

        <ul className="nav nav-pills nav-fill mb-4 gap-1" role="tablist">
          <li className="nav-item" role="presentation">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`nav-link ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Masuk
            </button>
          </li>
          <li className="nav-item" role="presentation">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`nav-link ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Daftar
            </button>
          </li>
        </ul>

        {notice && (
          <div className="alert alert-info font-monospace small mb-3 py-2">
            {notice}
          </div>
        )}

        {info && (
          <div className="alert alert-success font-monospace small mb-3 py-2">
            {info}
          </div>
        )}

        {error && (
          <div className="alert alert-danger font-monospace small mb-3 py-2">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {mode === 'register' && (
            <div className="mb-3">
              <label className="form-label small text-gold font-monospace" htmlFor="auth-name">
                Nama
              </label>
              <input
                id="auth-name"
                type="text"
                className="form-control"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                style={{ backgroundColor: '#141312', color: '#e9e2d0', borderColor: 'rgba(200, 162, 74, 0.4)' }}
                required
              />
            </div>
          )}

          <div className="mb-3">
            <label className="form-label small text-gold font-monospace" htmlFor="auth-email">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              className="form-control"
              autoComplete="email"
              placeholder="contoh@email.test"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              style={{ backgroundColor: '#141312', color: '#e9e2d0', borderColor: 'rgba(200, 162, 74, 0.4)' }}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label small text-gold font-monospace" htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className="form-control"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              style={{ backgroundColor: '#141312', color: '#e9e2d0', borderColor: 'rgba(200, 162, 74, 0.4)' }}
              required
            />
            <div className="form-text text-muted">Minimal 8 karakter.</div>
          </div>

          <button
            type="submit"
            className="btn btn-hammurabi-gold w-100 py-2"
            disabled={submitting}
          >
            {submitting
              ? 'Memproses...'
              : mode === 'login'
                ? 'Masuk & Gunakan Token JWT'
                : 'Daftar Akun'}
          </button>
        </form>

        <p className="text-center text-muted small mt-3 mb-0">
          Password di-hash dengan bcrypt. Endpoint privat memakai{' '}
          <code className="text-gold">Authorization: Bearer &lt;token&gt;</code>.
        </p>
      </div>
    </div>
  );
}
