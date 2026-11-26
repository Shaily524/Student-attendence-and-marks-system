import { useEffect, useState } from 'react';
import { adminAPI, attendanceAPI, marksAPI } from '../../api/client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function TeacherDashboard() {
  const [subjects, setSubjects] = useState([]);
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminAPI.getSubjects(),
      attendanceAPI.getAll({}),
    ]).then(([sRes, aRes]) => {
      setSubjects(sRes.data.data);
      setRecentAttendance(aRes.data.data.slice(-7).reverse());
    }).catch(console.error)
    .finally(() => setLoading(false));
  }, []);

  const totalSubjects = subjects.length;
  const chartData = recentAttendance.slice(0, 5).map(rec => ({
    name: new Date(rec.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    present: rec.records.filter(r => r.status === 'present').length,
    absent: rec.records.filter(r => r.status === 'absent').length,
    late: rec.records.filter(r => r.status === 'late').length,
  }));

  return (
    <div>
      <div className="stat-grid">
        {[
          { label: 'Subjects Assigned', value: totalSubjects, icon: '📚', gradient: 'linear-gradient(90deg,#6366f1,#0ea5e9)' },
          { label: 'Attendance Sessions', value: recentAttendance.length, icon: '✅', gradient: 'linear-gradient(90deg,#10b981,#0ea5e9)' },
          { label: 'Today', value: new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }), icon: '📅', gradient: 'linear-gradient(90deg,#f59e0b,#ef4444)' },
        ].map(card => (
          <div key={card.label} className="stat-card" style={{ '--card-gradient': card.gradient }}>
            <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.12)', fontSize: 24 }}>{card.icon}</div>
            <div className="stat-info">
              <div className="stat-label">{card.label}</div>
              <div className="stat-value" style={{ fontSize: typeof card.value === 'string' ? 16 : 28 }}>
                {loading ? '—' : card.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Attendance Sessions</div>
            <div className="card-subtitle">Last 5 sessions</div>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                <Bar dataKey="present" fill="#10b981" radius={[4,4,0,0]} />
                <Bar dataKey="absent" fill="#ef4444" radius={[4,4,0,0]} />
                <Bar dataKey="late" fill="#f59e0b" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-dim)' }}>No attendance data yet</div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">My Subjects</div>
          </div>
          {subjects.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-dim)' }}>No subjects assigned</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {subjects.slice(0, 6).map(s => (
                <div key={s._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg-input)', borderRadius: 8 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{s.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.code} • {s.class ? `${s.class.name}-${s.class.section}` : 'No class'}</div>
                  </div>
                  <span className="badge badge-primary">📚</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
