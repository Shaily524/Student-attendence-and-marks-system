import { useEffect, useState } from 'react';
import { marksAPI, adminAPI } from '../../api/client';

const calculateGrade = (pct) => {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B';
  if (pct >= 60) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
};

export default function MyMarks() {
  const [marks, setMarks] = useState([]);
  const [exams, setExams] = useState([]);
  const [filterExam, setFilterExam] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([marksAPI.getMy({}), adminAPI.getExams()])
      .then(([mRes, eRes]) => {
        setMarks(mRes.data.data);
        setExams(eRes.data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = filterExam ? marks.filter(m => m.exam?._id === filterExam || m.exam === filterExam) : marks;

  const totalPct = filtered.length > 0
    ? (filtered.reduce((s, m) => s + m.percentage, 0) / filtered.length).toFixed(1)
    : 0;

  const gradeClasses = {
    'A+': 'grade-a-plus', A: 'grade-a', B: 'grade-b', C: 'grade-c', D: 'grade-d', F: 'grade-f'
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">My Marks</h2>
          <p className="page-subtitle">View your exam results and grades</p>
        </div>
        <select
          className="form-select"
          value={filterExam}
          onChange={e => setFilterExam(e.target.value)}
          style={{ width: 200 }}
          id="marks-exam-filter"
        >
          <option value="">All Exams</option>
          {exams.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
        </select>
      </div>

      {!loading && filtered.length > 0 && (
        <div className="card" style={{ marginBottom: 24, display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>AVERAGE PERCENTAGE</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: 'var(--primary-light)' }}>{totalPct}%</div>
          </div>
          <div className="divider" style={{ height: 60, width: 1, margin: '0 8px' }} />
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>OVERALL GRADE</div>
            <span className={gradeClasses[calculateGrade(Number(totalPct))] || 'grade-f'} style={{ fontSize: 24, padding: '4px 14px' }}>
              {calculateGrade(Number(totalPct))}
            </span>
          </div>
          <div className="divider" style={{ height: 60, width: 1, margin: '0 8px' }} />
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>SUBJECTS</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text)' }}>{filtered.length}</div>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Exam</th>
                <th>Marks</th>
                <th>Max</th>
                <th>Percentage</th>
                <th>Grade</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30 }}><div className="spinner" style={{ width: 28, height: 28, margin: '0 auto' }} /></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>No marks records found</td></tr>
              ) : filtered.map(m => {
                const grade = calculateGrade(m.percentage);
                return (
                  <tr key={m._id}>
                    <td style={{ fontWeight: 600 }}>{m.subject?.name}</td>
                    <td>
                      <span className="badge badge-primary">{m.exam?.name}</span>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--text)' }}>{m.marksObtained}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{m.exam?.maxMarks}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, maxWidth: 80, height: 4, background: 'rgba(255,255,255,0.07)', borderRadius: 2 }}>
                          <div style={{
                            height: '100%', borderRadius: 2,
                            width: `${m.percentage}%`,
                            background: m.percentage >= 75 ? '#10b981' : '#ef4444',
                          }} />
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: m.percentage >= 75 ? '#34d399' : '#f87171' }}>
                          {m.percentage}%
                        </span>
                      </div>
                    </td>
                    <td><span className={gradeClasses[grade] || 'grade-f'}>{grade}</span></td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.remarks || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
