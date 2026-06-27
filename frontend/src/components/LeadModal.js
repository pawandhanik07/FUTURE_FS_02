import { useState, useEffect } from 'react';

const inp = (extra = {}) => ({
  width: '100%', background: 'var(--surface)', border: '1px solid var(--border)',
  borderRadius: 10, padding: '0.75rem 1rem', color: 'var(--text)',
  fontSize: '0.9rem', outline: 'none', fontFamily: 'var(--sans)', ...extra,
});
const lbl = { display: 'block', fontSize: '0.72rem', color: 'var(--muted)', fontFamily: 'var(--mono)', letterSpacing: '0.08em', marginBottom: 6 };
const grp = { marginBottom: '1.1rem' };
const row = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' };

export default function LeadModal({ lead, onSave, onClose }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', source: 'Website', status: 'New' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (lead) setForm({ name: lead.name, email: lead.email, phone: lead.phone || '', company: lead.company || '', source: lead.source, status: lead.status });
  }, [lead]);

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault(); setLoading(true);
    await onSave(form, lead?._id);
    setLoading(false);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 500, padding: '1rem' }}>
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 22, padding: '2rem', width: '100%', maxWidth: 540, boxShadow: '0 30px 80px rgba(124,111,247,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{lead ? '✏️ Edit Lead' : '➕ Add New Lead'}</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: 2 }}>Fill in the lead details below</p>
          </div>
          <button onClick={onClose} style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted)', borderRadius: 8, width: 34, height: 34, cursor: 'pointer', fontSize: '1rem' }}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={row}>
            <div style={grp}><label style={lbl}>FULL NAME *</label><input style={inp()} value={form.name} onChange={set('name')} placeholder="John Doe" required /></div>
            <div style={grp}><label style={lbl}>EMAIL *</label><input style={inp()} type="email" value={form.email} onChange={set('email')} placeholder="john@example.com" required /></div>
          </div>
          <div style={row}>
            <div style={grp}><label style={lbl}>PHONE</label><input style={inp()} value={form.phone} onChange={set('phone')} placeholder="+91 9999999999" /></div>
            <div style={grp}><label style={lbl}>COMPANY</label><input style={inp()} value={form.company} onChange={set('company')} placeholder="Company name" /></div>
          </div>
          <div style={row}>
            <div style={grp}>
              <label style={lbl}>SOURCE</label>
              <select style={inp()} value={form.source} onChange={set('source')}>
                {['Website','LinkedIn','Referral','Email','Cold Call','Other'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div style={grp}>
              <label style={lbl}>STATUS</label>
              <select style={inp()} value={form.status} onChange={set('status')}>
                {['New','Contacted','Converted','Lost'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="button" onClick={onClose} style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted)', borderRadius: 10, padding: '0.7rem 1.4rem', cursor: 'pointer', fontSize: '0.9rem' }}>Cancel</button>
            <button type="submit" disabled={loading} style={{ background: 'linear-gradient(135deg,var(--accent),#a78bfa)', color: '#fff', border: 'none', borderRadius: 10, padding: '0.7rem 1.8rem', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', boxShadow: '0 0 20px rgba(124,111,247,0.3)' }}>
              {loading ? 'Saving...' : lead ? 'Update Lead' : 'Add Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
