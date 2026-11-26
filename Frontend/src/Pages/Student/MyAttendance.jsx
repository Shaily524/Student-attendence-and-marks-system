import { useEffect, useState } from 'react';
import { attendanceAPI } from '../../api/client';

export default function MyAttendance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterSubject, setFilterSubject] = useState('');

  useEffect(() => {
    attendanceAPI.getMy()
      .then(res => setData(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><div className="spinner" /></div>;
  if (!data) return <div className="alert alert-danger">Failed to load attendance data.</div>;

  const subjects = [...new Set(data.records.map(r => r.subject?.name).filter(Boolean))];

  const filtered = filterSubject
    ? data.records.filter(r => r.subject?.name === filterSubject)
    : data.records;

  const attPct = data.percentage;
  const attColor = attPct >= 85 ? '#10b981' : attPct >= 75 ? '#f59e0b' : '#ef4444';

  // Per-subject breakdown
  const subjectBreakdown = subjects.map(subName => {
    const subRecords = data.records.filter(r => r.subject?.name === subName);
    const present = subRecords.filter(r => r.status === 'present' || r.status === 'late').length;
    const total = subRecords.length;
    const pct = total ? ((present / total) * 100).toFixed(1) : 0;
    return { name: subName, present, total, pct };
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">My Attendance</h2>
          <p className="page-subtitle">Subject-wise attendance details</p>
        </div>
      </div>

      {/* Alert for low attendance */}
      {attPct < 75 && data.totalDays > 0 && (
        <div className="alert alert-danger">
          <span>🚨</span>
          <div>
            Your overall attendance is <strong>{attPct}%</strong> which is below the 75% requirement.
            You need to attend more classes to avoid being a defaulter.
          </div>
        </div>
      )}
      {attPct >= 75 && attPct < 85 && (
        <div className="alert alert-warning">
          <span>⚠️</span>
          <div>Your attendance is {attPct}%. Keep it up to stay above the 85% green zone!</div>
        </div>
      )}

      {/* Overall stats */}
      <div className="stat-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Overall %', value: `${attPct}%`, color: attColor },
          { label: 'Total Days', value: data.totalDays, color: '#94a3b8' },
          { label: 'Present Days', value: data.presentDays, color: '#10b981' },
          { label: 'Absent Days', value: data.totalDays - data.presentDays, color: '#ef4444' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ '--card-gradient': `linear-gradient(90deg, ${s.color}, ${s.color}88)` }}>
            <div className="stat-info" style={{ textAlign: 'center', width: '100%' }}>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Subject breakdown */}
      {subjectBreakdown.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-title" style={{ marginBottom: 16 }}>Subject-wise Attendance</div>
          {subjectBreakdown.map(sub => {
            const color = sub.pct >= 85 ? '#10b981' : sub.pct >= 75 ? '#f59e0b' : '#ef4444';
            return (
              <div key={sub.name} className="att-bar-wrap" style={{ marginBottom: 14 }}>
                <div className="att-bar-label" style={{ width: 120 }}>{sub.name}</div>
                <div className="att-bar-track" style={{ height: 8 }}>
                  <div className="att-bar-fill" style={{ width: `${sub.pct}%`, background: color }} />
                </div>
                <div className="att-bar-pct" style={{ color, width: 60 }}>{sub.pct}%</div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)', width: 80 }}>{sub.present}/{sub.total} days</div>
              </div>
            );
          })}
        </div>
      )}

      {/* Records table */}
      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="card-title">Attendance Records</div>
          <select className="form-select" value={filterSubject} onChange={e => setFilterSubject(e.target.value)} style={{ width: 200, marginLeft: 'auto' }}>
            <option value="">All Subjects</option>
            {subjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr><th>Date</th><th>Subject</th><th>Class</th><th>Status</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>No records found</td></tr>
              ) : filtered.sort((a,b) => new Date(b.date) - new Date(a.date)).map((rec, i) => (
                <tr key={i}>
                  <td>{new Date(rec.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td>{rec.subject?.name || '—'}</td>
                  <td>{rec.class ? `${rec.class.name}-${rec.class.section}` : '—'}</td>
                  <td>
                    <span className={`badge ${rec.status === 'present' ? 'badge-success' : rec.status === 'late' ? 'badge-late' : 'badge-danger'}`}>
                      {rec.status === 'present' ? '✅ Present' : rec.status === 'late' ? '⏰ Late' : '❌ Absent'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
