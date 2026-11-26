import { useEffect, useState } from 'react';
import { attendanceAPI, marksAPI } from '../../api/client';
import {
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";
// import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export default function StudentDashboard() {
  const [attendance, setAttendance] = useState(null);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      attendanceAPI.getMy(),
      marksAPI.getMy({}),
    ]).then(([aRes, mRes]) => {
      setAttendance(aRes.data.data);
      setMarks(mRes.data.data);
    }).catch(console.error)
    .finally(() => setLoading(false));
  }, []);

  const attPieData = attendance ? [
    { name: 'Present', value: attendance.presentDays },
    { name: 'Absent', value: attendance.totalDays - attendance.presentDays },
  ] : [];

  const avgMarks = marks.length > 0
    ? (marks.reduce((sum, m) => sum + m.percentage, 0) / marks.length).toFixed(1)
    : 0;

  const attPct = attendance?.percentage || 0;
  const attColor = attPct >= 85 ? '#10b981' : attPct >= 75 ? '#f59e0b' : '#ef4444';

  const recentMarks = marks.slice(0, 5).map(m => ({
    name: m.subject?.name?.split(' ')[0] || '?',
    percentage: m.percentage,
  }));

  return (
    <div>
      {/* Low attendance alert */}
      {!loading && attendance && attendance.percentage < 75 && attendance.totalDays > 0 && (
        <div className="alert alert-danger" style={{ marginBottom: 20 }}>
          <span>🚨</span>
          <div>
            <strong>Low Attendance Warning!</strong> Your attendance is <strong>{attendance.percentage}%</strong>,
            which is below the required 75% threshold. You are at risk of being marked as a defaulter.
          </div>
        </div>
      )}

      <div className="stat-grid">
        {[
          {
            label: 'Attendance %', icon: '📅',
            value: loading ? '—' : `${attPct}%`,
            gradient: `linear-gradient(90deg, ${attColor}, ${attColor}aa)`,
          },
          {
            label: 'Days Present', icon: '✅',
            value: loading ? '—' : attendance?.presentDays || 0,
            gradient: 'linear-gradient(90deg,#10b981,#0ea5e9)',
          },
          {
            label: 'Avg Marks %', icon: '📊',
            value: loading ? '—' : `${avgMarks}%`,
            gradient: 'linear-gradient(90deg,#6366f1,#0ea5e9)',
          },
          {
            label: 'Subjects', icon: '📚',
            value: loading ? '—' : new Set(marks.map(m => m.subject?._id)).size,
            gradient: 'linear-gradient(90deg,#f59e0b,#ef4444)',
          },
        ].map(card => (
          <div key={card.label} className="stat-card" style={{ '--card-gradient': card.gradient }}>
            <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.12)', fontSize: 24 }}>{card.icon}</div>
            <div className="stat-info">
              <div className="stat-label">{card.label}</div>
              <div className="stat-value" style={{ fontSize: typeof card.value === 'string' && card.value.includes('%') ? 24 : 28 }}>
                {card.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Attendance Overview</div>
            <span className={`badge ${attPct >= 85 ? 'badge-success' : attPct >= 75 ? 'badge-warning' : 'badge-danger'}`}>
              {attPct >= 85 ? '✅ Good' : attPct >= 75 ? '⚠️ Average' : '🚨 Low'}
            </span>
          </div>
          {attPieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={attPieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                  <Cell fill="#10b981" />
                  <Cell fill="#ef4444" />
                </Pie>
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-dim)' }}>No attendance data yet</div>
          )}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 20, fontSize: 12, marginTop: 8 }}>
            <span style={{ color: '#10b981' }}>● Present: {attendance?.presentDays || 0}</span>
            <span style={{ color: '#ef4444' }}>● Absent: {(attendance?.totalDays || 0) - (attendance?.presentDays || 0)}</span>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Marks</div>
          </div>
          {recentMarks.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={recentMarks}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                <Bar dataKey="percentage" fill="#6366f1" radius={[4,4,0,0]} name="Percentage" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-dim)' }}>No marks data yet</div>
          )}
        </div>
      </div>
    </div>
  );
}
