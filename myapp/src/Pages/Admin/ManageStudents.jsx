import { useEffect, useState } from 'react';
import { adminAPI } from '../../api/client';
import Modal from '../../components/Modal';
import Table from '../../components/Table';
import { useToast } from '../../components/Toast';

const emptyForm = {
  name: '', email: '', password: '', rollNo: '', class: '',
  guardianName: '', guardianPhone: '', dob: ''
};

export default function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const toast = useToast();

  useEffect(() => {
    loadAll();
  }, [filterClass]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, cRes] = await Promise.all([
        adminAPI.getStudents(filterClass ? { class: filterClass } : {}),
        adminAPI.getClasses()
      ]);
      setStudents(sRes.data.data);
      setClasses(cRes.data.data);
    } catch { toast('Failed to load students', 'error'); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditStudent(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (s) => {
    setEditStudent(s);
    setForm({
      name: s.user?.name || '', email: s.user?.email || '', password: '',
      rollNo: s.rollNo || '', class: s.class?._id || '',
      guardianName: s.guardianName || '', guardianPhone: s.guardianPhone || '',
      dob: s.dob ? s.dob.slice(0, 10) : ''
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editStudent) {
        await adminAPI.updateStudent(editStudent._id, {
          rollNo: form.rollNo, class: form.class,
          guardianName: form.guardianName, guardianPhone: form.guardianPhone,
          dob: form.dob
        });
        toast('Student updated', 'success');
      } else {
        await adminAPI.createStudent(form);
        toast('Student created', 'success');
      }
      setShowModal(false);
      loadAll();
    } catch (err) {
      toast(err.response?.data?.message || 'Error saving student', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await adminAPI.deleteStudent(id);
      toast('Student deleted', 'success');
      setDeleteConfirm(null);
      loadAll();
    } catch { toast('Error deleting student', 'error'); }
  };

  const filtered = students.filter(s =>
    !search || s.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.rollNo?.includes(search)
  );

  const columns = [
    { label: 'Name', render: s => s.user?.name || '—' },
    { label: 'Email', render: s => <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{s.user?.email || '—'}</span> },
    { label: 'Roll No', key: 'rollNo' },
    { label: 'Class', render: s => s.class ? `${s.class.name}-${s.class.section}` : '—' },
    { label: 'Guardian', render: s => s.guardianName || '—' },
    { label: 'Status', render: s => (
      <span className={`badge ${s.user?.isActive ? 'badge-success' : 'badge-danger'}`}>
        {s.user?.isActive ? 'Active' : 'Inactive'}
      </span>
    )},
    { label: 'Actions', render: s => (
      <div className="action-buttons">
        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>✏️ Edit</button>
        <button className="btn btn-danger btn-sm" onClick={() => setDeleteConfirm(s)}>🗑️</button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Students</h2>
          <p className="page-subtitle">{students.length} total students</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} id="add-student-btn">
          + Add Student
        </button>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <span className="search-box-icon">🔍</span>
          <input
            id="student-search"
            placeholder="Search by name or roll no..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-select"
          value={filterClass}
          onChange={e => setFilterClass(e.target.value)}
          id="student-class-filter"
        >
          <option value="">All Classes</option>
          {classes.map(c => (
            <option key={c._id} value={c._id}>{c.name}-{c.section}</option>
          ))}
        </select>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <Table columns={columns} data={filtered} loading={loading} />
      </div>

      {/* Create/Edit Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title={editStudent ? 'Edit Student' : 'Add Student'}>
        <form onSubmit={handleSave}>
          {!editStudent && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="John Doe" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-input" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="john@school.edu" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input className="form-input" type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" />
              </div>
            </>
          )}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Roll Number *</label>
              <input className="form-input" required value={form.rollNo} onChange={e => setForm({ ...form, rollNo: e.target.value })} placeholder="S001" />
            </div>
            <div className="form-group">
              <label className="form-label">Class *</label>
              <select className="form-select" required value={form.class} onChange={e => setForm({ ...form, class: e.target.value })}>
                <option value="">Select Class</option>
                {classes.map(c => <option key={c._id} value={c._id}>{c.name}-{c.section}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Guardian Name</label>
              <input className="form-input" value={form.guardianName} onChange={e => setForm({ ...form, guardianName: e.target.value })} placeholder="Parent Name" />
            </div>
            <div className="form-group">
              <label className="form-label">Guardian Phone</label>
              <input className="form-input" value={form.guardianPhone} onChange={e => setForm({ ...form, guardianPhone: e.target.value })} placeholder="+91..." />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Date of Birth</label>
            <input className="form-input" type="date" value={form.dob} onChange={e => setForm({ ...form, dob: e.target.value })} />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editStudent ? 'Update Student' : 'Create Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Student">
        <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
          Are you sure you want to delete <strong style={{ color: 'var(--text)' }}>{deleteConfirm?.user?.name}</strong>? This action cannot be undone.
        </p>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm._id)}>Delete Student</button>
        </div>
      </Modal>
    </div>
  );
}
