import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const styles = {
  wrap: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', position: 'relative', overflow: 'hidden' },
  aurora: { position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 60% at 30% 40%, rgba(124,111,247,0.13) 0%, transparent 60%), radial-gradient(ellipse 50% 40% at 70% 60%, rgba(0,229,176,0.08) 0%, transparent 60%)', pointerEvents: 'none' },
  card: { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 24, padding: '3rem 2.5rem', width: '100%', maxWidth: 420, position: 'relative', zIndex: 1, boxShadow: '0 24px 80px rgba(124,111,247,0.12)' },
  logo: { textAlign: 'center', marginBottom: '2rem' },
  logoIcon: { fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' },
  logoTitle: { fontSize: '1.5rem', fontWeight: 700, background: 'linear-gradient(135deg, var(--accent), var(--accent2))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  logoSub: { fontSize: '0.8rem', color: 'var(--muted)', fontFamily: 'var(--mono)', marginTop: 4 },
  label: { display: 'block', fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'var(--mono)', letterSpacing: '0.08em', marginBottom: 6 },
  input: { width: '100%', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.8rem 1rem', color: 'var(--text)', fontSize: '0.95rem', outline: 'none', transition: 'border-color 0.2s, box-shadow 0.2s', marginBottom: '1.2rem' },
  btn: { width: '100%', background: 'linear-gradient(135deg, var(--accent), #a78bfa)', color: '#fff', border: 'none', borderRadius: 50, padding: '0.9rem', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s', boxShadow: '0 0 30px rgba(124,111,247,0.4)', marginTop: 8 },
  error: { background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.3)', color: '#ff4d6d', borderRadius: 8, padding: '0.7rem 1rem', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' },
  group: { marginBottom: 4 },
};

export default function Login() {
  const { login, loading, error } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [focused, setFocused] = useState('');

  const handleSubmit = e => { e.preventDefault(); login(form.email, form.password); };

  const inputStyle = key => ({
    ...styles.input,
    borderColor: focused === key ? 'var(--accent)' : 'var(--border)',
    boxShadow: focused === key ? '0 0 0 3px rgba(124,111,247,0.15)' : 'none',
  });

  return (
    <div style={styles.wrap}>
      <div style={styles.aurora} />
      <div style={styles.card}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>🎯</span>
          <div style={styles.logoTitle}>Mini CRM</div>
          <div style={styles.logoSub}>Lead Management System</div>
        </div>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={styles.group}>
            <label style={styles.label}>EMAIL</label>
            <input style={inputStyle('email')} type="email" placeholder="admin@email.com" value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              onFocus={() => setFocused('email')} onBlur={() => setFocused('')} required />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>PASSWORD</label>
            <input style={inputStyle('pass')} type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              onFocus={() => setFocused('pass')} onBlur={() => setFocused('')} required />
          </div>
          <button style={styles.btn} type="submit" disabled={loading}
            onMouseEnter={e => { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 0 50px rgba(124,111,247,0.6)'; }}
            onMouseLeave={e => { e.target.style.transform = 'none'; e.target.style.boxShadow = '0 0 30px rgba(124,111,247,0.4)'; }}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>
      </div>
    </div>
  );
}
