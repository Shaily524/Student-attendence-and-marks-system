import { useEffect, useState } from 'react';
import { adminAPI, attendanceAPI, marksAPI } from '../../api/client';
import { useToast } from '../../components/Toast';
import * as XLSX from 'xlsx';

export default function AdminReports() {
  const [classes, setClasses] = useState([]);
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [defaulters, setDefaulters] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [marksData, setMarksData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('defaulters');
  const [threshold, setThreshold] = useState(75);
  const [filterClass, setFilterClass] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterExam, setFilterExam] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const toast = useToast();

  useEffect(() => {
    Promise.all([adminAPI.getClasses(), adminAPI.getExams(), adminAPI.getSubjects()])
      .then(([cRes, eRes, sRes]) => {
        setClasses(cRes.data.data);
        setExams(eRes.data.data);
        setSubjects(sRes.data.data);
      });
    loadDefaulters();
  }, []);

  const loadDefaulters = async (t = threshold) => {
    setLoading(true);
    try {
      const res = await adminAPI.getDefaulters(t);
      setDefaulters(res.data.data);
    } catch { toast('Failed to load defaulters', 'error'); }
    finally { setLoading(false); }
  };

  const loadAttendance = async () => {
    if (!filterClass) { toast('Please select a class', 'info'); return; }
    setLoading(true);
    try {
      const res = await attendanceAPI.getAll({ class: filterClass, month: filterMonth || undefined });
      setAttendanceData(res.data.data);
    } catch { toast('Failed to load attendance', 'error'); }
    finally { setLoading(false); }
  };

  const loadMarks = async () => {
    if (!filterExam) { toast('Please select an exam', 'info'); return; }
    setLoading(true);
    try {
      const res = await marksAPI.getAll({ exam: filterExam, subject: filterSubject || undefined });
      setMarksData(res.data.data);
    } catch { toast('Failed to load marks', 'error'); }
    finally { setLoading(false); }
  };

  const exportAttendanceExcel = () => {
    const rows = attendanceData.flatMap(rec =>
      rec.records.map(r => ({
        Date: new Date(rec.date).toLocaleDateString(),
        Subject: rec.subject?.name,
        Student: r.student?.user?.name,
        Status: r.status,
      }))
    );
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Attendance');
    XLSX.writeFile(wb, 'attendance_report.xlsx');
  };

  const exportMarksExcel = () => {
    const rows = marksData.map(m => ({
      Student: m.student?.user?.name,
      RollNo: m.student?.rollNo,
      Subject: m.subject?.name,
      Exam: m.exam?.name,
      MaxMarks: m.exam?.maxMarks,
      MarksObtained: m.marksObtained,
      Percentage: m.exam?.maxMarks ? ((m.marksObtained / m.exam.maxMarks) * 100).toFixed(1) : 0,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Marks');
    XLSX.writeFile(wb, 'marks_report.xlsx');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Reports</h2>
          <p className="page-subtitle">Generate and export attendance and result reports</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { key: 'defaulters', label: '⚠️ Defaulters' },
          { key: 'attendance', label: '✅ Attendance Report' },
          { key: 'marks', label: '📝 Marks Report' },
        ].map(tab => (
          <button
            key={tab.key}
            className={`btn ${activeTab === tab.key ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab(tab.key)}
            id={`report-tab-${tab.key}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Defaulters */}
      {activeTab === 'defaulters' && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">Low Attendance Defaulters</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>Threshold:</label>
              <input
                type="number" min="0" max="100"
                className="form-input" style={{ width: 70 }}
                value={threshold}
                onChange={e => setThreshold(e.target.value)}
              />
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>%</span>
              <button className="btn btn-primary btn-sm" onClick={() => loadDefaulters(threshold)}>
                Apply
              </button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Roll No</th>
                  <th>Present Days</th>
                  <th>Total Days</th>
                  <th>Attendance %</th>
                  <th>Shortfall</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30 }}><div className="spinner" style={{ width: 28, height: 28, margin: '0 auto' }} /></td></tr>
                ) : defaulters.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>✅ No defaulters found at this threshold</td></tr>
                ) : defaulters.map((d, i) => {
                  const shortfall = Math.max(0, Math.ceil(threshold / 100 * d.totalDays - d.presentDays));
                  return (
                    <tr key={i}>
                      <td>{d.student?.user?.name}</td>
                      <td>{d.student?.class ? `${d.student.class.name}-${d.student.class.section}` : '—'}</td>
                      <td>{d.student?.rollNo}</td>
                      <td>{d.presentDays}</td>
                      <td>{d.totalDays}</td>
                      <td>
                        <span className={`badge ${d.percentage < 60 ? 'badge-danger' : 'badge-warning'}`}>
                          {d.percentage}%
                        </span>
                      </td>
                      <td style={{ color: '#f87171' }}>{shortfall} more days needed</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Attendance Report */}
      {activeTab === 'attendance' && (
        <div className="card">
          <div className="filter-bar" style={{ marginBottom: 20 }}>
            <select className="form-select" value={filterClass} onChange={e => setFilterClass(e.target.value)} id="att-report-class">
              <option value="">Select Class *</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}-{c.section}</option>)}
            </select>
            <input
              type="month" className="form-input" style={{ width: 180 }}
              value={filterMonth}
              onChange={e => setFilterMonth(e.target.value)}
              id="att-report-month"
            />
            <button className="btn btn-primary" onClick={loadAttendance} disabled={loading}>
              {loading ? 'Loading...' : '🔍 Generate Report'}
            </button>
            {attendanceData.length > 0 && (
              <button className="btn btn-success" onClick={exportAttendanceExcel}>📊 Export Excel</button>
            )}
          </div>

          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr><th>Date</th><th>Subject</th><th>Present</th><th>Absent</th><th>Late</th><th>Total</th></tr>
              </thead>
              <tbody>
                {attendanceData.length === 0
                  ? <tr><td colSpan={6} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>Select a class and generate the report</td></tr>
                  : attendanceData.map((rec, i) => {
                    const present = rec.records.filter(r => r.status === 'present').length;
                    const absent = rec.records.filter(r => r.status === 'absent').length;
                    const late = rec.records.filter(r => r.status === 'late').length;
                    return (
                      <tr key={i}>
                        <td>{new Date(rec.date).toLocaleDateString('en-IN')}</td>
                        <td>{rec.subject?.name}</td>
                        <td><span className="badge badge-success">{present}</span></td>
                        <td><span className="badge badge-danger">{absent}</span></td>
                        <td><span className="badge badge-warning">{late}</span></td>
                        <td>{rec.records.length}</td>
                      </tr>
                    );
                  })
                }
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Marks Report */}
      {activeTab === 'marks' && (
        <div className="card">
          <div className="filter-bar" style={{ marginBottom: 20 }}>
            <select className="form-select" value={filterExam} onChange={e => setFilterExam(e.target.value)} id="marks-report-exam">
              <option value="">Select Exam *</option>
              {exams.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
            </select>
            <select className="form-select" value={filterSubject} onChange={e => setFilterSubject(e.target.value)} id="marks-report-subject">
              <option value="">All Subjects</option>
              {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
            <button className="btn btn-primary" onClick={loadMarks} disabled={loading}>
              {loading ? 'Loading...' : '🔍 Generate Report'}
            </button>
            {marksData.length > 0 && (
              <button className="btn btn-success" onClick={exportMarksExcel}>📊 Export Excel</button>
            )}
          </div>

          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr><th>Student</th><th>Roll No</th><th>Subject</th><th>Max Marks</th><th>Obtained</th><th>%</th><th>Grade</th></tr>
              </thead>
              <tbody>
                {marksData.length === 0
                  ? <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>Select an exam to generate the report</td></tr>
                  : marksData.map((m, i) => {
                    const pct = m.exam?.maxMarks ? ((m.marksObtained / m.exam.maxMarks) * 100).toFixed(1) : 0;
                    const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : 'F';
                    return (
                      <tr key={i}>
                        <td>{m.student?.user?.name || '—'}</td>
                        <td>{m.student?.rollNo || '—'}</td>
                        <td>{m.subject?.name}</td>
                        <td>{m.exam?.maxMarks}</td>
                        <td>{m.marksObtained}</td>
                        <td>{pct}%</td>
                        <td><span className={`grade-${grade.toLowerCase().replace('+', '-plus')}`}>{grade}</span></td>
                      </tr>
                    );
                  })
                }
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
