import { useEffect, useState } from 'react';
import { adminAPI, attendanceAPI } from '../../api/client';
import Modal from '../../components/Modal';
import { useToast } from '../../components/Toast';

export default function AttendanceHistory() {
  const [classes, setClasses] = useState([]);
  const [records, setRecords] = useState([]);
  const [filterClass, setFilterClass] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [loading, setLoading] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [editRecords, setEditRecords] = useState([]);
  const [updating, setUpdating] = useState(false);
  const toast = useToast();

  useEffect(() => {
    adminAPI.getClasses().then(res => setClasses(res.data.data)).catch(() => {});
  }, []);

  const loadRecords = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterClass) params.class = filterClass;
      if (filterMonth) params.month = filterMonth;
      const res = await attendanceAPI.getAll(params);
      setRecords(res.data.data);
    } catch { toast('Failed to load records', 'error'); }
    finally { setLoading(false); }
  };

  const openEdit = (rec) => {
    setEditRecord(rec);
    setEditRecords(rec.records.map(r => ({ ...r })));
  };

  const setStatus = (studentId, status) => {
    setEditRecords(prev => prev.map(r =>
      String(r.student?._id || r.student) === String(studentId) ? { ...r, status } : r
    ));
  };

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      await attendanceAPI.update(editRecord._id, { records: editRecords.map(r => ({ student: r.student?._id || r.student, status: r.status })) });
      toast('Attendance updated successfully', 'success');
      setEditRecord(null);
      loadRecords();
    } catch (err) { toast(err.response?.data?.message || 'Error updating', 'error'); }
    finally { setUpdating(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Attendance History</h2>
          <p className="page-subtitle">View and edit past attendance records</p>
        </div>
      </div>

      <div className="filter-bar">
        <select className="form-select" value={filterClass} onChange={e => setFilterClass(e.target.value)} id="hist-class-filter">
          <option value="">All Classes</option>
          {classes.map(c => <option key={c._id} value={c._id}>{c.name}-{c.section}</option>)}
        </select>
        <input type="month" className="form-input" style={{ width: 180 }} value={filterMonth} onChange={e => setFilterMonth(e.target.value)} />
        <button className="btn btn-primary" onClick={loadRecords} disabled={loading}>
          {loading ? 'Loading...' : '🔍 Search'}
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr><th>Date</th><th>Class</th><th>Subject</th><th>Present</th><th>Absent</th><th>Late</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30 }}><div className="spinner" style={{ width: 28, height: 28, margin: '0 auto' }} /></td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>No records found. Apply filters and search.</td></tr>
              ) : records.map(rec => {
                const present = rec.records.filter(r => r.status === 'present').length;
                const absent = rec.records.filter(r => r.status === 'absent').length;
                const late = rec.records.filter(r => r.status === 'late').length;
                return (
                  <tr key={rec._id}>
                    <td>{new Date(rec.date).toLocaleDateString('en-IN')}</td>
                    <td>{rec.class ? `${rec.class.name}-${rec.class.section}` : '—'}</td>
                    <td>{rec.subject?.name || '—'}</td>
                    <td><span className="badge badge-success">{present}</span></td>
                    <td><span className="badge badge-danger">{absent}</span></td>
                    <td><span className="badge badge-warning">{late}</span></td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(rec)}>✏️ Edit</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal open={!!editRecord} onClose={() => setEditRecord(null)} title="Edit Attendance" size="lg">
        <p style={{ color: 'var(--text-muted)', marginBottom: 16, fontSize: 13 }}>
          {editRecord && `${new Date(editRecord.date).toLocaleDateString('en-IN')} • ${editRecord.subject?.name}`}
        </p>
        <div className="table-wrapper" style={{ maxHeight: 400, overflowY: 'auto' }}>
          <table className="table">
            <thead>
              <tr><th>Student</th><th>Roll No</th><th>Status</th></tr>
            </thead>
            <tbody>
              {editRecords.map(r => {
                const studentId = r.student?._id || r.student;
                return (
                  <tr key={String(studentId)}>
                    <td>{r.student?.user?.name || r.student?.name || '—'}</td>
                    <td>{r.student?.rollNo || '—'}</td>
                    <td>
                      <div className="attendance-toggle">
                        {['present', 'absent', 'late'].map(status => (
                          <button
                            key={status}
                            className={`att-btn ${status} ${r.status === status ? 'active' : ''}`}
                            onClick={() => setStatus(studentId, status)}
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
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setEditRecord(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={handleUpdate} disabled={updating}>
            {updating ? 'Saving...' : '💾 Save Changes'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
