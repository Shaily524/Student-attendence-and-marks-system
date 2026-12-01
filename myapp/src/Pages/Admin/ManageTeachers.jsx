import { useEffect, useState } from 'react';
import { adminAPI } from '../../api/client';
import Modal from '../../components/Modal';
import Table from '../../components/Table';
import { useToast } from '../../components/Toast';

export default function ManageTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', employeeId: '' });
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const toast = useToast();

  useEffect(() => { loadTeachers(); }, []);

  const loadTeachers = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getTeachers();
      setTeachers(res.data.data);
    } catch { toast('Failed to load teachers', 'error'); }
    finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminAPI.createTeacher(form);
      toast('Teacher created successfully', 'success');
      setShowModal(false);
      setForm({ name: '', email: '', password: '', employeeId: '' });
      loadTeachers();
    } catch (err) {
      toast(err.response?.data?.message || 'Error creating teacher', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await adminAPI.deleteTeacher(id);
      toast('Teacher deleted', 'success');
      setDeleteConfirm(null);
      loadTeachers();
    } catch { toast('Error deleting teacher', 'error'); }
  };

  const filtered = teachers.filter(t =>
    !search ||
    t.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    t.employeeId?.includes(search)
  );

  const columns = [
    { label: 'Name', render: t => t.user?.name || '—' },
    { label: 'Email', render: t => <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{t.user?.email}</span> },
    { label: 'Employee ID', key: 'employeeId' },
    { label: 'Subjects', render: t => (
      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
        {t.subjects?.length > 0 ? t.subjects.map(s => s.name).join(', ') : 'None assigned'}
      </span>
    )},
    { label: 'Status', render: t => (
      <span className={`badge ${t.user?.isActive ? 'badge-success' : 'badge-danger'}`}>
        {t.user?.isActive ? 'Active' : 'Inactive'}
      </span>
    )},
    { label: 'Actions', render: t => (
      <button className="btn btn-danger btn-sm" onClick={() => setDeleteConfirm(t)}>🗑️ Delete</button>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Teachers</h2>
          <p className="page-subtitle">{teachers.length} total teachers</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)} id="add-teacher-btn">
          + Add Teacher
        </button>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <span className="search-box-icon">🔍</span>
          <input
            id="teacher-search"
            placeholder="Search by name or employee ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <Table columns={columns} data={filtered} loading={loading} />
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Add Teacher">
        <form onSubmit={handleCreate}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Jane Smith" />
            </div>
            <div className="form-group">
              <label className="form-label">Employee ID *</label>
              <input className="form-input" required value={form.employeeId} onChange={e => setForm({ ...form, employeeId: e.target.value })} placeholder="EMP001" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input className="form-input" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="teacher@school.edu" />
          </div>
          <div className="form-group">
            <label className="form-label">Password *</label>
            <input className="form-input" type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Creating...' : 'Create Teacher'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Teacher">
        <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
          Are you sure you want to delete <strong style={{ color: 'var(--text)' }}>{deleteConfirm?.user?.name}</strong>?
        </p>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm._id)}>Delete Teacher</button>
        </div>
      </Modal>
    </div>
  );
}
