import { useEffect, useState } from 'react';
import { adminAPI, attendanceAPI, marksAPI } from '../../api/client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useToast } from '../../components/Toast';

export default function TeacherReports() {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);
  const [filterClass, setFilterClass] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterExam, setFilterExam] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [activeTab, setActiveTab] = useState('attendance');
  const [attendanceData, setAttendanceData] = useState([]);
  const [marksData, setMarksData] = useState([]);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    Promise.all([adminAPI.getClasses(), adminAPI.getSubjects(), adminAPI.getExams()])
      .then(([cRes, sRes, eRes]) => {
        setClasses(cRes.data.data);
        setSubjects(sRes.data.data);
        setExams(eRes.data.data);
      });
  }, []);

  const filteredSubjects = filterClass ? subjects.filter(s => s.class?._id === filterClass) : subjects;

  const loadAttendance = async () => {
    if (!filterClass) { toast('Select a class', 'info'); return; }
    setLoading(true);
    try {
      const params = { class: filterClass };
      if (filterSubject) params.subject = filterSubject;
      if (filterMonth) params.month = filterMonth;
      const res = await attendanceAPI.getAll(params);
      setAttendanceData(res.data.data);
    } catch { toast('Failed to load attendance', 'error'); }
    finally { setLoading(false); }
  };

  const loadMarks = async () => {
    if (!filterExam) { toast('Select an exam', 'info'); return; }
    setLoading(true);
    try {
      const params = { exam: filterExam };
      if (filterSubject) params.subject = filterSubject;
      const res = await marksAPI.getAll(params);
      setMarksData(res.data.data);
    } catch { toast('Failed to load marks', 'error'); }
    finally { setLoading(false); }
  };

  // Build per-session chart data
  const attChartData = attendanceData.slice(-10).map(rec => ({
    name: new Date(rec.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    present: rec.records.filter(r => r.status === 'present').length,
    absent: rec.records.filter(r => r.status === 'absent').length,
    late: rec.records.filter(r => r.status === 'late').length,
  }));

  const marksChartData = marksData.slice(0, 15).map(m => ({
    name: m.student?.user?.name?.split(' ')[0] || '?',
    marks: m.marksObtained,
    max: m.exam?.maxMarks || 100,
  }));

  const calculateGrade = (pct) => {
    if (pct >= 90) return 'A+';
    if (pct >= 80) return 'A';
    if (pct >= 70) return 'B';
    if (pct >= 60) return 'C';
    if (pct >= 50) return 'D';
    return 'F';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Class Reports</h2>
          <p className="page-subtitle">View attendance and performance reports</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
        {[
          { key: 'attendance', label: '✅ Attendance Report' },
          { key: 'marks', label: '📝 Marks Report' },
        ].map(tab => (
          <button
            key={tab.key}
            className={`btn ${activeTab === tab.key ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'attendance' && (
        <>
          <div className="filter-bar">
            <select className="form-select" value={filterClass} onChange={e => { setFilterClass(e.target.value); setFilterSubject(''); }}>
              <option value="">Select Class *</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}-{c.section}</option>)}
            </select>
            <select className="form-select" value={filterSubject} onChange={e => setFilterSubject(e.target.value)} disabled={!filterClass}>
              <option value="">All Subjects</option>
              {filteredSubjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
            <input type="month" className="form-input" style={{ width: 180 }} value={filterMonth} onChange={e => setFilterMonth(e.target.value)} />
            <button className="btn btn-primary" onClick={loadAttendance} disabled={loading}>🔍 Generate</button>
          </div>

          {attChartData.length > 0 && (
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-title" style={{ marginBottom: 16 }}>Attendance Trend</div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={attChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                  <Legend />
                  <Bar dataKey="present" fill="#10b981" radius={[4,4,0,0]} />
                  <Bar dataKey="absent" fill="#ef4444" radius={[4,4,0,0]} />
                  <Bar dataKey="late" fill="#f59e0b" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr><th>Date</th><th>Subject</th><th>Present</th><th>Absent</th><th>Late</th><th>Total</th><th>%</th></tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30 }}><div className="spinner" style={{ width: 28, height: 28, margin: '0 auto' }} /></td></tr>
                  ) : attendanceData.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>Generate a report using the filters above</td></tr>
                  ) : attendanceData.map(rec => {
                    const present = rec.records.filter(r => r.status === 'present').length;
                    const absent = rec.records.filter(r => r.status === 'absent').length;
                    const late = rec.records.filter(r => r.status === 'late').length;
                    const total = rec.records.length;
                    const pct = total ? (((present + late) / total) * 100).toFixed(0) : 0;
                    return (
                      <tr key={rec._id}>
                        <td>{new Date(rec.date).toLocaleDateString('en-IN')}</td>
                        <td>{rec.subject?.name}</td>
                        <td><span className="badge badge-success">{present}</span></td>
                        <td><span className="badge badge-danger">{absent}</span></td>
                        <td><span className="badge badge-warning">{late}</span></td>
                        <td>{total}</td>
                        <td className={pct >= 75 ? 'att-high' : pct >= 60 ? 'att-medium' : 'att-low'}>{pct}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'marks' && (
        <>
          <div className="filter-bar">
            <select className="form-select" value={filterExam} onChange={e => setFilterExam(e.target.value)}>
              <option value="">Select Exam *</option>
              {exams.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
            </select>
            <select className="form-select" value={filterSubject} onChange={e => setFilterSubject(e.target.value)}>
              <option value="">All Subjects</option>
              {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
            <button className="btn btn-primary" onClick={loadMarks} disabled={loading}>🔍 Generate</button>
          </div>

          {marksChartData.length > 0 && (
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-title" style={{ marginBottom: 16 }}>Student Marks Distribution</div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={marksChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                  <Bar dataKey="marks" fill="#6366f1" radius={[4,4,0,0]} name="Marks" />
                  <Bar dataKey="max" fill="rgba(99,102,241,0.2)" radius={[4,4,0,0]} name="Max" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr><th>Student</th><th>Roll No</th><th>Subject</th><th>Marks</th><th>Max</th><th>%</th><th>Grade</th></tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30 }}><div className="spinner" style={{ width: 28, height: 28, margin: '0 auto' }} /></td></tr>
                  ) : marksData.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>Generate a report using the filters above</td></tr>
                  ) : marksData.map(m => {
                    const pct = m.exam?.maxMarks ? ((m.marksObtained / m.exam.maxMarks) * 100).toFixed(1) : 0;
                    const grade = calculateGrade(Number(pct));
                    return (
                      <tr key={m._id}>
                        <td style={{ fontWeight: 600 }}>{m.student?.user?.name}</td>
                        <td>{m.student?.rollNo}</td>
                        <td>{m.subject?.name}</td>
                        <td>{m.marksObtained}</td>
                        <td>{m.exam?.maxMarks}</td>
                        <td>{pct}%</td>
                        <td><span className={`grade-${grade.toLowerCase().replace('+', '-plus')}`}>{grade}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
