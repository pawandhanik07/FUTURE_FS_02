import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import LeadModal from '../components/LeadModal';
import LeadDetailModal from '../components/LeadDetailModal';

const STATUS_COLORS = {
  New: { bg: 'rgba(124,111,247,0.15)', color: '#a78bfa', border: 'rgba(124,111,247,0.3)' },
  Contacted: { bg: 'rgba(255,209,102,0.15)', color: '#ffd166', border: 'rgba(255,209,102,0.3)' },
  Converted: { bg: 'rgba(0,229,176,0.15)', color: '#00e5b0', border: 'rgba(0,229,176,0.3)' },
  Lost: { bg: 'rgba(255,77,109,0.15)', color: '#ff4d6d', border: 'rgba(255,77,109,0.3)' },
};

const SOURCE_ICONS = { Website: '🌐', LinkedIn: '💼', Referral: '🤝', Email: '✉️', 'Cold Call': '📞', Other: '📌' };

export default function Dashboard() {
  const { logout } = useAuth();
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({ total: 0, new: 0, contacted: 0, converted: 0, lost: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterSource, setFilterSource] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editLead, setEditLead] = useState(null);
  const [detailLead, setDetailLead] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const fetchLeads = useCallback(async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (filterStatus) params.status = filterStatus;
      if (filterSource) params.source = filterSource;
      const { data } = await api.get('/leads', { params });
      setLeads(data);
    } catch (err) { console.error(err); }
  }, [search, filterStatus, filterSource]);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/leads/stats');
      setStats(data);
    } catch (err) { console.error(err); }
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchLeads(), fetchStats()]).finally(() => setLoading(false));
  }, [fetchLeads, fetchStats]);

  const handleSave = async (formData, id) => {
    try {
      if (id) { await api.put(`/leads/${id}`, formData); showToast('✅ Lead updated!'); }
      else { await api.post('/leads', formData); showToast('✅ Lead added!'); }
      setShowModal(false); setEditLead(null);
      fetchLeads(); fetchStats();
    } catch (err) { showToast('❌ ' + (err.response?.data?.message || 'Error')); }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this lead?')) return;
    try {
      await api.delete(`/leads/${id}`);
      showToast('🗑️ Lead deleted');
      fetchLeads(); fetchStats();
      if (detailLead?._id === id) setDetailLead(null);
    } catch { showToast('❌ Delete failed'); }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/leads/${id}`, { status });
      fetchLeads(); fetchStats();
      if (detailLead?._id === id) setDetailLead(p => ({ ...p, status }));
    } catch { showToast('❌ Update failed'); }
  };

  const statCards = [
    { label: 'Total Leads', value: stats.total, icon: '👥', color: '#7c6ff7' },
    { label: 'New', value: stats.new, icon: '🆕', color: '#a78bfa' },
    { label: 'Contacted', value: stats.contacted, icon: '📞', color: '#ffd166' },
    { label: 'Converted', value: stats.converted, icon: '✅', color: '#00e5b0' },
    { label: 'Lost', value: stats.lost, icon: '❌', color: '#ff4d6d' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* TOAST */}
      {toast && (
        <div style={{ position: 'fixed', top: 20, right: 20, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, padding: '0.8rem 1.5rem', zIndex: 9999, fontSize: '0.9rem', boxShadow: '0 8px 32px rgba(0,0,0,0.4)', animation: 'fadeIn 0.3s' }}>
          {toast}
        </div>
      )}

      {/* NAVBAR */}
      <nav style={{ background: 'rgba(7,7,15,0.9)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border)', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.5rem' }}>🎯</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', background: 'linear-gradient(135deg,var(--accent),var(--accent2))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Mini CRM</div>
            <div style={{ fontSize: '0.68rem', color: 'var(--muted)', fontFamily: 'var(--mono)' }}>Lead Management System</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--muted)', fontFamily: 'var(--mono)' }}>pawandhanik00@gmail.com</div>
          <button onClick={logout} style={{ background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.3)', color: '#ff4d6d', borderRadius: 8, padding: '0.4rem 1rem', fontSize: '0.82rem', cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </nav>

      <div style={{ padding: '2rem' }}>
        {/* STATS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: '1rem', marginBottom: '2rem' }}>
          {statCards.map(s => (
            <div key={s.label} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, padding: '1.4rem', textAlign: 'center', transition: 'transform 0.2s, border-color 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = s.color + '55'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = 'var(--border)'; }}>
              <div style={{ fontSize: '1.8rem', marginBottom: '0.4rem' }}>{s.icon}</div>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* TOOLBAR */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            style={{ flex: 1, minWidth: 200, background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.65rem 1rem', color: 'var(--text)', fontSize: '0.9rem', outline: 'none' }}
            placeholder="🔍  Search leads by name, email, company..."
            value={search} onChange={e => setSearch(e.target.value)}
          />
          <select style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.65rem 1rem', color: filterStatus ? 'var(--text)' : 'var(--muted)', fontSize: '0.88rem', outline: 'none' }}
            value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            {['New','Contacted','Converted','Lost'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.65rem 1rem', color: filterSource ? 'var(--text)' : 'var(--muted)', fontSize: '0.88rem', outline: 'none' }}
            value={filterSource} onChange={e => setFilterSource(e.target.value)}>
            <option value="">All Sources</option>
            {['Website','LinkedIn','Referral','Email','Cold Call','Other'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button onClick={() => { setEditLead(null); setShowModal(true); }}
            style={{ background: 'linear-gradient(135deg,var(--accent),#a78bfa)', color: '#fff', border: 'none', borderRadius: 10, padding: '0.65rem 1.4rem', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer', whiteSpace: 'nowrap', boxShadow: '0 0 20px rgba(124,111,247,0.3)' }}>
            + Add Lead
          </button>
        </div>

        {/* TABLE */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 18, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
                  {['Name & Email','Company','Source','Status','Date','Actions'].map(h => (
                    <th key={h} style={{ padding: '1rem 1.2rem', textAlign: 'left', fontSize: '0.72rem', color: 'var(--muted)', fontFamily: 'var(--mono)', letterSpacing: '0.1em', fontWeight: 600 }}>{h.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted)' }}>Loading leads...</td></tr>
                ) : leads.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted)' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📭</div>
                    No leads found. Add your first lead!
                  </td></tr>
                ) : leads.map((lead, i) => (
                  <tr key={lead._id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s', cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(124,111,247,0.04)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    onClick={() => setDetailLead(lead)}>
                    <td style={{ padding: '1rem 1.2rem' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{lead.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--muted)', fontFamily: 'var(--mono)' }}>{lead.email}</div>
                      {lead.phone && <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{lead.phone}</div>}
                    </td>
                    <td style={{ padding: '1rem 1.2rem', fontSize: '0.88rem', color: 'var(--muted)' }}>{lead.company || '—'}</td>
                    <td style={{ padding: '1rem 1.2rem', fontSize: '0.88rem' }}>{SOURCE_ICONS[lead.source]} {lead.source}</td>
                    <td style={{ padding: '1rem 1.2rem' }}>
                      <select
                        value={lead.status}
                        onClick={e => e.stopPropagation()}
                        onChange={e => handleStatusChange(lead._id, e.target.value)}
                        style={{ background: STATUS_COLORS[lead.status].bg, color: STATUS_COLORS[lead.status].color, border: `1px solid ${STATUS_COLORS[lead.status].border}`, borderRadius: 20, padding: '0.28rem 0.7rem', fontSize: '0.78rem', fontWeight: 600, outline: 'none', cursor: 'pointer' }}>
                        {['New','Contacted','Converted','Lost'].map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '1rem 1.2rem', fontSize: '0.78rem', color: 'var(--muted)', fontFamily: 'var(--mono)' }}>
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '1rem 1.2rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem' }} onClick={e => e.stopPropagation()}>
                        <button onClick={() => { setEditLead(lead); setShowModal(true); }}
                          style={{ background: 'rgba(124,111,247,0.1)', border: '1px solid rgba(124,111,247,0.2)', color: 'var(--accent)', borderRadius: 7, padding: '0.3rem 0.7rem', fontSize: '0.78rem', cursor: 'pointer' }}>Edit</button>
                        <button onClick={() => handleDelete(lead._id)}
                          style={{ background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.2)', color: '#ff4d6d', borderRadius: 7, padding: '0.3rem 0.7rem', fontSize: '0.78rem', cursor: 'pointer' }}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '0.8rem 1.2rem', borderTop: '1px solid var(--border)', fontSize: '0.78rem', color: 'var(--muted)', fontFamily: 'var(--mono)' }}>
            {leads.length} lead{leads.length !== 1 ? 's' : ''} found
          </div>
        </div>
      </div>

      {showModal && <LeadModal lead={editLead} onSave={handleSave} onClose={() => { setShowModal(false); setEditLead(null); }} />}
      {detailLead && <LeadDetailModal lead={detailLead} onClose={() => setDetailLead(null)} onDelete={handleDelete} onEdit={l => { setEditLead(l); setShowModal(true); setDetailLead(null); }} onRefresh={async () => { const { data } = await api.get('/leads'); setDetailLead(data.find(l => l._id === detailLead._id)); fetchLeads(); }} />}
    </div>
  );
}
