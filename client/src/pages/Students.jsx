import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStudents, deleteStudent } from '../api/students';
import { DEPARTMENTS } from '../constants';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setStudents(await getStudents({ search, department }));
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [search, department]);

  // Small debounce so we don't call the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteStudent(toDelete.id);
      toast(`Deleted ${toDelete.full_name}.`);
      setToDelete(null);
      load();
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Students</h1>
          <p className="muted">{students.length} record(s) found.</p>
        </div>
        <Link to="/students/new" className="btn btn-primary">➕ Add Student</Link>
      </div>

      <div className="card toolbar">
        <input
          className="search-input"
          placeholder="Search by name or roll number…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={department} onChange={(e) => setDepartment(e.target.value)}>
          <option value="">All Departments</option>
          {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card table-card">
        {loading ? (
          <p className="muted pad">Loading students…</p>
        ) : students.length === 0 ? (
          <p className="muted pad">No students match. Try a different search, or add a new student.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th><th>Roll No</th><th>Department</th>
                  <th>Semester</th><th>Email</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td><Link to={`/students/${s.id}`}>{s.full_name}</Link></td>
                    <td>{s.roll_number}</td>
                    <td>{s.department}</td>
                    <td>{s.semester}</td>
                    <td>{s.email}</td>
                    <td><span className={`status status-${s.status.toLowerCase()}`}>{s.status}</span></td>
                    <td className="actions">
                      <Link className="btn btn-small btn-ghost" to={`/students/${s.id}`}>View</Link>
                      <Link className="btn btn-small btn-ghost" to={`/students/${s.id}/edit`}>Edit</Link>
                      <button className="btn btn-small btn-danger-ghost" onClick={() => setToDelete(s)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {toDelete && (
        <ConfirmDialog
          title="Delete student?"
          message={`This will permanently delete ${toDelete.full_name} (${toDelete.roll_number}). This cannot be undone.`}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
          busy={deleting}
        />
      )}
    </>
  );
}
