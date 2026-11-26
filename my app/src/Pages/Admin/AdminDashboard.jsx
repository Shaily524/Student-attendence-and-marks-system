import { useEffect, useState } from 'react';
import { adminAPI } from '../../api/client';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
  const [stats, setStats] = useState({ students: 0, attendanceRecords: 0, marksRecords: 0 });
  const [defaulters, setDefaulters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminAPI.getDashboard(), adminAPI.getDefaulters(75)])
      .then(([dashRes, defRes]) => {
        setStats(dashRes.data.data);
        setDefaulters(defRes.data.data || []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    {
      label: 'Total Students', value: stats.students, icon: '🎓',
      gradient: 'linear-gradient(90deg, #6366f1, #0ea5e9)',
    },
    {
      label: 'Attendance Records', value: stats.attendanceRecords, icon: '✅',
      gradient: 'linear-gradient(90deg, #10b981, #0ea5e9)',
    },
    {
      label: 'Marks Records', value: stats.marksRecords, icon: '📝',
      gradient: 'linear-gradient(90deg, #f59e0b, #ef4444)',
    },
    {
      label: 'Low Attendance', value: defaulters.length, icon: '⚠️',
      gradient: 'linear-gradient(90deg, #ef4444, #f59e0b)',
    },
  ];

  const attendancePieData = [
    { name: 'Above 75%', value: stats.students - defaulters.length },
    { name: 'Below 75%', value: defaulters.length },
  ];

  return (
    <div>
      {/* Stat Cards */}
      <div className="stat-grid">
        {statCards.map(card => (
          <div
            key={card.label}
            className="stat-card"
            style={{ '--card-gradient': card.gradient }}
          >
            <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.12)', fontSize: 24 }}>
              {card.icon}
            </div>
            <div className="stat-info">
              <div className="stat-label">{card.label}</div>
              <div className="stat-value">{loading ? '—' : card.value.toLocaleString()}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Attendance Overview</div>
              <div className="card-subtitle">Students above vs below 75%</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={attendancePieData}
                cx="50%" cy="50%"
                innerRadius={60} outerRadius={90}
                paddingAngle={4}
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {attendancePieData.map((_, i) => (
                  <Cell key={i} fill={i === 0 ? '#10b981' : '#ef4444'} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                labelStyle={{ color: '#e2e8f0' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">System Summary</div>
              <div className="card-subtitle">Quick metrics</div>
            </div>
          </div>
          <div style={{ padding: '8px 0' }}>
            {[
              { label: 'Students Enrolled', value: stats.students, max: Math.max(stats.students, 1), color: '#6366f1' },
              { label: 'Attendance Records', value: stats.attendanceRecords, max: Math.max(stats.attendanceRecords, 1), color: '#10b981' },
              { label: 'Marks Records', value: stats.marksRecords, max: Math.max(stats.marksRecords, 1), color: '#0ea5e9' },
              { label: 'Low Attendance', value: defaulters.length, max: Math.max(stats.students, 1), color: '#ef4444' },
            ].map(item => (
              <div key={item.label} className="att-bar-wrap">
                <div className="att-bar-label">{item.label}</div>
                <div className="att-bar-track">
                  <div
                    className="att-bar-fill"
                    style={{
                      width: `${Math.min(100, (item.value / item.max) * 100)}%`,
                      background: item.color,
                    }}
                  />
                </div>
                <div className="att-bar-pct">{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Defaulters */}
      {defaulters.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">⚠️ Low Attendance Defaulters</div>
              <div className="card-subtitle">Students below 75% attendance threshold</div>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Roll No</th>
                  <th>Days Present</th>
                  <th>Total Days</th>
                  <th>Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {defaulters.slice(0, 10).map((d, i) => (
                  <tr key={i}>
                    <td>{d.student?.user?.name || '—'}</td>
                    <td>
                      {d.student?.class
                        ? `${d.student.class.name}-${d.student.class.section}`
                        : '—'}
                    </td>
                    <td>{d.student?.rollNo || '—'}</td>
                    <td>{d.presentDays}</td>
                    <td>{d.totalDays}</td>
                    <td>
                      <span className={`badge ${d.percentage < 60 ? 'badge-danger' : 'badge-warning'}`}>
                        {d.percentage}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
