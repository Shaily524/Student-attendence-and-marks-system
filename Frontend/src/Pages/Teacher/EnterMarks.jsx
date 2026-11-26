import { useEffect, useState } from 'react';
import { adminAPI, marksAPI } from '../../api/client';
import { useToast } from '../../components/Toast';

export default function EnterMarks() {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState([]); // existing marks
  const [marksInput, setMarksInput] = useState({});
  const [remarks, setRemarks] = useState({});

  const [filterClass, setFilterClass] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterExam, setFilterExam] = useState('');
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    Promise.all([adminAPI.getClasses(), adminAPI.getSubjects(), adminAPI.getExams()])
      .then(([cRes, sRes, eRes]) => {
        setClasses(cRes.data.data);
        setSubjects(sRes.data.data);
        setExams(eRes.data.data);
      })
      .catch(() => toast('Failed to load data', 'error'));
  }, []);

  const filteredSubjects = filterClass
    ? subjects.filter(s => s.class?._id === filterClass)
    : subjects;

  const currentExam = exams.find(e => e._id === filterExam);

  const loadStudents = async () => {
    if (!filterClass || !filterExam || !filterSubject) {
      toast('Please select class, subject, and exam', 'info');
      return;
    }
    setStudentsLoading(true);
    try {
      const [sRes, mRes] = await Promise.all([
        adminAPI.getStudents({ class: filterClass }),
        marksAPI.getAll({ exam: filterExam, subject: filterSubject }),
      ]);
      setStudents(sRes.data.data);
      setMarks(mRes.data.data);
      const inp = {};
      const rem = {};
      mRes.data.data.forEach(m => {
        inp[m.student?._id] = m.marksObtained;
        rem[m.student?._id] = m.remarks || '';
      });
      setMarksInput(inp);
      setRemarks(rem);
    } catch { toast('Failed to load students', 'error'); }
    finally { setStudentsLoading(false); }
  };

  const handleSubmit = async () => {
    if (!filterClass || !filterSubject || !filterExam || students.length === 0) {
      toast('Load students first', 'info');
      return;
    }
    setSubmitting(true);
    let success = 0, errors = 0;
    for (const student of students) {
      const val = marksInput[student._id];
      if (val === undefined || val === '') continue;
      const existingMark = marks.find(m => String(m.student?._id) === String(student._id));
      try {
        if (existingMark) {
          await marksAPI.update(existingMark._id, { marksObtained: Number(val), remarks: remarks[student._id] || '' });
        } else {
          await marksAPI.create({ student: student._id, subject: filterSubject, exam: filterExam, marksObtained: Number(val), remarks: remarks[student._id] || '' });
        }
        success++;
      } catch { errors++; }
    }
    toast(`Saved ${success} records${errors > 0 ? `, ${errors} failed` : ''}`, errors > 0 ? 'error' : 'success');
    setSubmitting(false);
    await loadStudents();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Enter Marks</h2>
          <p className="page-subtitle">Record and update student marks</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-title" style={{ marginBottom: 16 }}>Select Session</div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Class *</label>
            <select className="form-select" value={filterClass} onChange={e => { setFilterClass(e.target.value); setFilterSubject(''); setStudents([]); }} id="marks-class">
              <option value="">Select Class</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}-{c.section}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Subject *</label>
            <select className="form-select" value={filterSubject} onChange={e => setFilterSubject(e.target.value)} disabled={!filterClass} id="marks-subject">
              <option value="">Select Subject</option>
              {filteredSubjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Exam *</label>
            <select className="form-select" value={filterExam} onChange={e => setFilterExam(e.target.value)} id="marks-exam">
              <option value="">Select Exam</option>
              {exams.map(e => <option key={e._id} value={e._id}>{e.name} (Max: {e.maxMarks})</option>)}
            </select>
          </div>
        </div>
        <button className="btn btn-primary" onClick={loadStudents} disabled={studentsLoading} id="load-marks-students-btn">
          {studentsLoading ? 'Loading...' : '📋 Load Students'}
        </button>
      </div>

      {students.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Marks Entry Sheet</div>
              <div className="card-subtitle">Max marks: {currentExam?.maxMarks || 100}</div>
            </div>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting} id="save-marks-btn">
              {submitting ? 'Saving...' : '💾 Save All Marks'}
            </button>
          </div>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr><th>#</th><th>Student</th><th>Roll No</th><th>Marks (/ {currentExam?.maxMarks || 100})</th><th>Remarks</th><th>Status</th></tr>
              </thead>
              <tbody>
                {students.map((s, i) => {
                  const hasExisting = marks.some(m => String(m.student?._id) === String(s._id));
                  const val = marksInput[s._id];
                  const pct = val !== undefined && val !== '' && currentExam?.maxMarks
                    ? ((Number(val) / currentExam.maxMarks) * 100).toFixed(1)
                    : null;
                  return (
                    <tr key={s._id}>
                      <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                      <td style={{ fontWeight: 600 }}>{s.user?.name}</td>
                      <td><span className="badge badge-info">{s.rollNo}</span></td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          max={currentExam?.maxMarks || 100}
                          className="form-input"
                          style={{ width: 100 }}
                          value={val !== undefined ? val : ''}
                          onChange={e => setMarksInput(prev => ({ ...prev, [s._id]: e.target.value }))}
                          placeholder="0"
                          id={`marks-input-${s._id}`}
                        />
                        {pct && <span style={{ marginLeft: 8, fontSize: 12, color: 'var(--text-muted)' }}>{pct}%</span>}
                      </td>
                      <td>
                        <input
                          type="text"
                          className="form-input"
                          style={{ width: 140 }}
                          value={remarks[s._id] || ''}
                          onChange={e => setRemarks(prev => ({ ...prev, [s._id]: e.target.value }))}
                          placeholder="Optional..."
                        />
                      </td>
                      <td>
                        <span className={`badge ${hasExisting ? 'badge-success' : 'badge-info'}`}>
                          {hasExisting ? '✅ Saved' : '⏳ New'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
