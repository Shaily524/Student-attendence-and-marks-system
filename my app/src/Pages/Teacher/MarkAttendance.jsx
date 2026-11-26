import { useEffect, useState } from 'react';
import { adminAPI, attendanceAPI } from '../../api/client';
import { useToast } from '../../components/Toast';

export default function MarkAttendance() {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [filterClass, setFilterClass] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    Promise.all([adminAPI.getClasses(), adminAPI.getSubjects()])
      .then(([cRes, sRes]) => { setClasses(cRes.data.data); setSubjects(sRes.data.data); })
      .catch(() => toast('Failed to load data', 'error'));
  }, []);

  const filteredSubjects = filterClass
    ? subjects.filter(s => s.class?._id === filterClass)
    : subjects;

  const loadStudents = async () => {
    if (!filterClass) { toast('Please select a class', 'info'); return; }
    setStudentsLoading(true);
    try {
      const res = await adminAPI.getStudents({ class: filterClass });
      const studentList = res.data.data;
      setStudents(studentList);
      setRecords(studentList.map(s => ({ student: s._id, status: 'present' })));
    } catch { toast('Failed to load students', 'error'); }
    finally { setStudentsLoading(false); }
  };

  const setStatus = (studentId, status) => {
    setRecords(prev => prev.map(r => r.student === studentId ? { ...r, status } : r));
  };

  const markAll = (status) => {
    setRecords(prev => prev.map(r => ({ ...r, status })));
  };

  const handleSubmit = async () => {
    if (!filterClass || !filterSubject || !date || records.length === 0) {
      toast('Please select class, subject, date, and load students first', 'info');
      return;
    }
    setSubmitting(true);
    try {
      await attendanceAPI.mark({
        class: filterClass,
        subject: filterSubject,
        date,
        records,
      });
      toast('Attendance marked successfully! ✅', 'success');
      setStudents([]);
      setRecords([]);
    } catch (err) {
      const msg = err.response?.data?.message || 'Error marking attendance';
      toast(msg, 'error');
    } finally { setSubmitting(false); }
  };

  const getStatusCount = (status) => records.filter(r => r.status === status).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Mark Attendance</h2>
          <p className="page-subtitle">Record daily attendance for your class</p>
        </div>
      </div>

      {/* Filter Section */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-title" style={{ marginBottom: 16 }}>Select Session</div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Class *</label>
            <select
              className="form-select"
              value={filterClass}
              onChange={e => { setFilterClass(e.target.value); setFilterSubject(''); setStudents([]); setRecords([]); }}
              id="att-class-select"
            >
              <option value="">Select Class</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}-{c.section}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Subject *</label>
            <select
              className="form-select"
              value={filterSubject}
              onChange={e => setFilterSubject(e.target.value)}
              disabled={!filterClass}
              id="att-subject-select"
            >
              <option value="">Select Subject</option>
              {filteredSubjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Date *</label>
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={e => setDate(e.target.value)}
              id="att-date-input"
            />
          </div>
        </div>
        <button
          className="btn btn-primary"
          onClick={loadStudents}
          disabled={!filterClass || studentsLoading}
          id="load-students-btn"
        >
          {studentsLoading ? 'Loading...' : '📋 Load Students'}
        </button>
      </div>

      {/* Attendance Sheet */}
      {students.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Attendance Sheet</div>
              <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
                <span className="badge badge-success">✅ Present: {getStatusCount('present')}</span>
                <span className="badge badge-danger">❌ Absent: {getStatusCount('absent')}</span>
                <span className="badge badge-warning">⏰ Late: {getStatusCount('late')}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-success btn-sm" onClick={() => markAll('present')}>✅ All Present</button>
              <button className="btn btn-danger btn-sm" onClick={() => markAll('absent')}>❌ All Absent</button>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student Name</th>
                  <th>Roll No</th>
                  <th>Attendance</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, i) => {
                  const record = records.find(r => r.student === student._id);
                  return (
                    <tr key={student._id}>
                      <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{student.user?.name}</div>
                      </td>
                      <td><span className="badge badge-info">{student.rollNo}</span></td>
                      <td>
                        <div className="attendance-toggle">
                          {['present', 'absent', 'late'].map(status => (
                            <button
                              key={status}
                              className={`att-btn ${status} ${record?.status === status ? 'active' : ''}`}
                              onClick={() => setStatus(student._id, status)}
                            >
                              {status === 'present' ? '✅ P' : status === 'absent' ? '❌ A' : '⏰ L'}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
            <button
              className="btn btn-primary btn-lg"
              onClick={handleSubmit}
              disabled={submitting}
              id="submit-attendance-btn"
            >
              {submitting ? 'Submitting...' : '✅ Submit Attendance'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
