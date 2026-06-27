import { useState } from 'react';
import api from '../utils/api';

const STATUS_COLORS = {
  New: { bg: 'rgba(124,111,247,0.15)', color: '#a78bfa', border: 'rgba(124,111,247,0.3)' },
  Contacted: { bg: 'rgba(255,209,102,0.15)', color: '#ffd166', border: 'rgba(255,209,102,0.3)' },
  Converted: { bg: 'rgba(0,229,176,0.15)', color: '#00e5b0', border: 'rgba(0,229,176,0.3)' },
  Lost: { bg: 'rgba(255,77,109,0.15)', color: '#ff4d6d', border: 'rgba(255,77,109,0.3)' },
};

export default function LeadDetailModal({ lead, onClose, onDelete, onEdit, onRefresh }) {
  const [note, setNote] = useState('');
  const [adding, setAdding] = useState(false);

  const addNote = async () => {
    if (!note.trim()) return;
    setAdding(true);
    try { await api.post(`/leads/${lead._id}/notes`, { text: note }); setNote(''); onRefresh(); }
    catch (err) { console.error(err); }
    finally { setAdding(false); }
  };

  const deleteNote = async noteId => {
    try { await api.delete(`/leads/${lead._id}/notes/${noteId}`); onRefresh(); }
    catch (err) { console.error(err); }
  };

  const sc = STATUS_COLORS[lead.status];

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 500, padding: '1rem' }}>
      <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 22, width: '100%', maxWidth: 600, maxHeight: '90vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 30px 80px rgba(124,111,247,0.2)' }}>
        {/* Header */}
        <div style={{ padding: '1.75rem 2rem 1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 4 }}>{lead.name}</h2>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)', fontFamily: 'var(--mono)' }}>{lead.email}</div>
            {lead.phone && <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{lead.phone}</div>}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <span style={{ background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, borderRadius: 20, padding: '0.3rem 0.9rem', fontSize: '0.78rem', fontWeight: 600 }}>{lead.status}</span>
            <button onClick={onClose} style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted)', borderRadius: 8, width: 34, height: 34, cursor: 'pointer', fontSize: '1rem' }}>✕</button>
          </div>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflow: 'auto', padding: '1.5rem 2rem' }}>
          {/* Info Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.75rem' }}>
            {[
              { label: 'Source', value: lead.source },
              { label: 'Company', value: lead.company || '—' },
              { label: 'Added', value: new Date(lead.createdAt).toLocaleDateString() },
              { label: 'Updated', value: new Date(lead.updatedAt).toLocaleDateString() },
            ].map(item => (
              <div key={item.label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '0.9rem 1.1rem' }}>
                <div style={{ fontSize: '0.68rem', color: 'var(--muted)', fontFamily: 'var(--mono)', letterSpacing: '0.08em', marginBottom: 4 }}>{item.label.toUpperCase()}</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 500 }}>{item.value}</div>
              </div>
            ))}
          </div>

          {/* Notes */}
          <div>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--muted)' }}>📝 NOTES & FOLLOW-UPS</h3>
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
              <input
                style={{ flex: 1, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.7rem 1rem', color: 'var(--text)', fontSize: '0.88rem', outline: 'none', fontFamily: 'var(--sans)' }}
                placeholder="Add a note or follow-up..."
                value={note} onChange={e => setNote(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && addNote()}
              />
              <button onClick={addNote} disabled={adding || !note.trim()}
                style={{ background: 'linear-gradient(135deg,var(--accent),#a78bfa)', color: '#fff', border: 'none', borderRadius: 10, padding: '0.7rem 1.2rem', fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                {adding ? '...' : '+ Add'}
              </button>
            </div>
            {lead.notes?.length === 0 && (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)', fontSize: '0.88rem' }}>No notes yet. Add your first note above.</div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[...(lead.notes || [])].reverse().map(n => (
                <div key={n._id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '1rem 1.1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>{n.text}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'var(--mono)', marginTop: 4 }}>{new Date(n.createdAt).toLocaleString()}</div>
                  </div>
                  <button onClick={() => deleteNote(n._id)}
                    style={{ background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.2)', color: '#ff4d6d', borderRadius: 6, padding: '0.2rem 0.6rem', fontSize: '0.75rem', cursor: 'pointer', flexShrink: 0 }}>✕</button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '1.1rem 2rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button onClick={() => onDelete(lead._id)}
            style={{ background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.3)', color: '#ff4d6d', borderRadius: 10, padding: '0.6rem 1.2rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' }}>
            🗑️ Delete
          </button>
          <button onClick={() => onEdit(lead)}
            style={{ background: 'linear-gradient(135deg,var(--accent),#a78bfa)', color: '#fff', border: 'none', borderRadius: 10, padding: '0.6rem 1.4rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem', boxShadow: '0 0 20px rgba(124,111,247,0.3)' }}>
            ✏️ Edit Lead
          </button>
        </div>
      </div>
    </div>
  );
}
