import { useEffect, useState } from 'react';
import { adminAPI } from '../../api/client';
import Modal from '../../components/Modal';
import Table from '../../components/Table';
import { useToast } from '../../components/Toast';

const emptyClass = { name: '', section: '', academicYear: '' };
const emptySubject = { name: '', code: '', class: '', teacher: '' };

export default function ManageClasses() {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('classes');

  const [classModal, setClassModal] = useState(false);
  const [subjectModal, setSubjectModal] = useState(false);
  const [editClass, setEditClass] = useState(null);
  const [editSubject, setEditSubject] = useState(null);
  const [classForm, setClassForm] = useState(emptyClass);
  const [subjectForm, setSubjectForm] = useState(emptySubject);
  const [saving, setSaving] = useState(false);
  const [deleteClassConfirm, setDeleteClassConfirm] = useState(null);
  const [deleteSubjectConfirm, setDeleteSubjectConfirm] = useState(null);
  const toast = useToast();

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cRes, sRes, tRes] = await Promise.all([
        adminAPI.getClasses(), adminAPI.getSubjects(), adminAPI.getTeachers()
      ]);
      setClasses(cRes.data.data);
      setSubjects(sRes.data.data);
      setTeachers(tRes.data.data);
    } catch { toast('Failed to load data', 'error'); }
    finally { setLoading(false); }
  };

  // Class handlers
  const openClassCreate = () => { setEditClass(null); setClassForm(emptyClass); setClassModal(true); };
  const openClassEdit = (c) => {
    setEditClass(c);
    setClassForm({ name: c.name, section: c.section, academicYear: c.academicYear });
    setClassModal(true);
  };
  const saveClass = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editClass) await adminAPI.updateClass(editClass._id, classForm);
      else await adminAPI.createClass(classForm);
      toast(editClass ? 'Class updated' : 'Class created', 'success');
      setClassModal(false); loadAll();
    } catch (err) { toast(err.response?.data?.message || 'Error', 'error'); }
    finally { setSaving(false); }
  };
  const deleteClass = async (id) => {
    try { await adminAPI.deleteClass(id); toast('Class deleted', 'success'); setDeleteClassConfirm(null); loadAll(); }
    catch { toast('Error deleting class', 'error'); }
  };

  // Subject handlers
  const openSubjectCreate = () => { setEditSubject(null); setSubjectForm(emptySubject); setSubjectModal(true); };
  const openSubjectEdit = (s) => {
    setEditSubject(s);
    setSubjectForm({ name: s.name, code: s.code, class: s.class?._id || '', teacher: s.teacher?._id || '' });
    setSubjectModal(true);
  };
  const saveSubject = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editSubject) await adminAPI.updateSubject(editSubject._id, subjectForm);
      else await adminAPI.createSubject(subjectForm);
      toast(editSubject ? 'Subject updated' : 'Subject created', 'success');
      setSubjectModal(false); loadAll();
    } catch (err) { toast(err.response?.data?.message || 'Error', 'error'); }
    finally { setSaving(false); }
  };
  const deleteSubject = async (id) => {
    try { await adminAPI.deleteSubject(id); toast('Subject deleted', 'success'); setDeleteSubjectConfirm(null); loadAll(); }
    catch { toast('Error deleting subject', 'error'); }
  };

  const classColumns = [
    { label: 'Class', render: c => `${c.name}-${c.section}` },
    { label: 'Academic Year', key: 'academicYear' },
    { label: 'Actions', render: c => (
      <div className="action-buttons">
        <button className="btn btn-secondary btn-sm" onClick={() => openClassEdit(c)}>✏️ Edit</button>
        <button className="btn btn-danger btn-sm" onClick={() => setDeleteClassConfirm(c)}>🗑️</button>
      </div>
    )},
  ];

  const subjectColumns = [
    { label: 'Subject', key: 'name' },
    { label: 'Code', key: 'code' },
    { label: 'Class', render: s => s.class ? `${s.class.name}-${s.class.section}` : '—' },
    { label: 'Teacher', render: s => s.teacher?.user?.name || '—' },
    { label: 'Actions', render: s => (
      <div className="action-buttons">
        <button className="btn btn-secondary btn-sm" onClick={() => openSubjectEdit(s)}>✏️ Edit</button>
        <button className="btn btn-danger btn-sm" onClick={() => setDeleteSubjectConfirm(s)}>🗑️</button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Classes & Subjects</h2>
          <p className="page-subtitle">Manage class sections and subject assignments</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={activeTab === 'classes' ? openClassCreate : openSubjectCreate}
          id="add-class-subject-btn"
        >
          + Add {activeTab === 'classes' ? 'Class' : 'Subject'}
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
        {['classes', 'subjects'].map(tab => (
          <button
            key={tab}
            className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab(tab)}
            id={`tab-${tab}`}
          >
            {tab === 'classes' ? '🏫 Classes' : '📚 Subjects'} ({tab === 'classes' ? classes.length : subjects.length})
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 0 }}>
        {activeTab === 'classes'
          ? <Table columns={classColumns} data={classes} loading={loading} />
          : <Table columns={subjectColumns} data={subjects} loading={loading} />
        }
      </div>

      {/* Class Modal */}
      <Modal open={classModal} onClose={() => setClassModal(false)} title={editClass ? 'Edit Class' : 'Add Class'}>
        <form onSubmit={saveClass}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Class Name *</label>
              <input className="form-input" required placeholder="e.g. 10" value={classForm.name} onChange={e => setClassForm({ ...classForm, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Section *</label>
              <input className="form-input" required placeholder="e.g. A" value={classForm.section} onChange={e => setClassForm({ ...classForm, section: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Academic Year *</label>
            <input className="form-input" required placeholder="e.g. 2025-26" value={classForm.academicYear} onChange={e => setClassForm({ ...classForm, academicYear: e.target.value })} />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setClassModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editClass ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      {/* Subject Modal */}
      <Modal open={subjectModal} onClose={() => setSubjectModal(false)} title={editSubject ? 'Edit Subject' : 'Add Subject'}>
        <form onSubmit={saveSubject}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Subject Name *</label>
              <input className="form-input" required placeholder="e.g. Mathematics" value={subjectForm.name} onChange={e => setSubjectForm({ ...subjectForm, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Subject Code *</label>
              <input className="form-input" required placeholder="e.g. MATH10" value={subjectForm.code} onChange={e => setSubjectForm({ ...subjectForm, code: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Class</label>
              <select className="form-select" value={subjectForm.class} onChange={e => setSubjectForm({ ...subjectForm, class: e.target.value })}>
                <option value="">Select Class</option>
                {classes.map(c => <option key={c._id} value={c._id}>{c.name}-{c.section}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Teacher</label>
              <select className="form-select" value={subjectForm.teacher} onChange={e => setSubjectForm({ ...subjectForm, teacher: e.target.value })}>
                <option value="">Select Teacher</option>
                {teachers.map(t => <option key={t._id} value={t._id}>{t.user?.name}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setSubjectModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editSubject ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirms */}
      <Modal open={!!deleteClassConfirm} onClose={() => setDeleteClassConfirm(null)} title="Delete Class">
        <p style={{ color: 'var(--text-muted)' }}>Delete class <strong style={{ color: 'var(--text)' }}>{deleteClassConfirm?.name}-{deleteClassConfirm?.section}</strong>?</p>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setDeleteClassConfirm(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={() => deleteClass(deleteClassConfirm._id)}>Delete</button>
        </div>
      </Modal>
      <Modal open={!!deleteSubjectConfirm} onClose={() => setDeleteSubjectConfirm(null)} title="Delete Subject">
        <p style={{ color: 'var(--text-muted)' }}>Delete subject <strong style={{ color: 'var(--text)' }}>{deleteSubjectConfirm?.name}</strong>?</p>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setDeleteSubjectConfirm(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={() => deleteSubject(deleteSubjectConfirm._id)}>Delete</button>
        </div>
      </Modal>
    </div>
  );
}
