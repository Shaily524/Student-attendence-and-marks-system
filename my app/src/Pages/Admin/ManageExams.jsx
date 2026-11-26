import { useEffect, useState } from 'react';
import { adminAPI } from '../../api/client';
import Modal from '../../components/Modal';
import Table from '../../components/Table';
import { useToast } from '../../components/Toast';

const emptyForm = { name: '', class: '', maxMarks: 100, date: '' };

export default function ManageExams() {
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editExam, setEditExam] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const toast = useToast();

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [eRes, cRes] = await Promise.all([adminAPI.getExams(), adminAPI.getClasses()]);
      setExams(eRes.data.data);
      setClasses(cRes.data.data);
    } catch { toast('Failed to load exams', 'error'); }
    finally { setLoading(false); }
  };

  const openCreate = () => { setEditExam(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (e) => {
    setEditExam(e);
    setForm({ name: e.name, class: e.class?._id || '', maxMarks: e.maxMarks, date: e.date?.slice(0, 10) || '' });
    setShowModal(true);
  };

  const handleSave = async (evt) => {
    evt.preventDefault(); setSaving(true);
    try {
      if (editExam) await adminAPI.updateExam(editExam._id, form);
      else await adminAPI.createExam(form);
      toast(editExam ? 'Exam updated' : 'Exam created', 'success');
      setShowModal(false); loadAll();
    } catch (err) { toast(err.response?.data?.message || 'Error', 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await adminAPI.deleteExam(id); toast('Exam deleted', 'success'); setDeleteConfirm(null); loadAll(); }
    catch { toast('Error deleting exam', 'error'); }
  };

  const columns = [
    { label: 'Exam Name', key: 'name' },
    { label: 'Class', render: e => e.class ? `${e.class.name}-${e.class.section}` : 'All Classes' },
    { label: 'Max Marks', key: 'maxMarks' },
    { label: 'Date', render: e => e.date ? new Date(e.date).toLocaleDateString('en-IN') : '—' },
    { label: 'Actions', render: e => (
      <div className="action-buttons">
        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(e)}>✏️ Edit</button>
        <button className="btn btn-danger btn-sm" onClick={() => setDeleteConfirm(e)}>🗑️</button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Exams</h2>
          <p className="page-subtitle">{exams.length} exams configured</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate} id="add-exam-btn">+ Add Exam</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <Table columns={columns} data={exams} loading={loading} />
      </div>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editExam ? 'Edit Exam' : 'Add Exam'}>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">Exam Name *</label>
            <input className="form-input" required placeholder="e.g. Mid-Term" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Class</label>
              <select className="form-select" value={form.class} onChange={e => setForm({ ...form, class: e.target.value })}>
                <option value="">All Classes</option>
                {classes.map(c => <option key={c._id} value={c._id}>{c.name}-{c.section}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Max Marks *</label>
              <input className="form-input" type="number" required min="1" value={form.maxMarks} onChange={e => setForm({ ...form, maxMarks: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Exam Date</label>
            <input className="form-input" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editExam ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Exam">
        <p style={{ color: 'var(--text-muted)' }}>Delete exam <strong style={{ color: 'var(--text)' }}>{deleteConfirm?.name}</strong>?</p>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm._id)}>Delete</button>
        </div>
      </Modal>
    </div>
  );
}
