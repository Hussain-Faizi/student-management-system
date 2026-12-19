import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getStudent, deleteStudent } from '../api/students';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';

function ageFrom(dob) {
  const years = (Date.now() - new Date(dob)) / (365.25 * 24 * 3600 * 1000);
  return Math.floor(years);
}

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [student, setStudent] = useState(null);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getStudent(id).then(setStudent).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!student) return <p className="muted">Loading student…</p>;

  const rows = [
    ['Roll Number', student.roll_number],
    ['Email', student.email],
    ['Phone', student.phone],
    ['Department', student.department],
    ['Semester', student.semester],
    ['Gender', student.gender],
    ['Date of Birth', `${student.date_of_birth} (age ${ageFrom(student.date_of_birth)})`],
    ['Address', student.address || '—'],
    ['Enrollment Date', student.enrollment_date],
    ['Status', student.status],
  ];

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteStudent(id);
      toast(`Deleted ${student.full_name}.`);
      navigate('/students');
    } catch (e) {
      toast(e.message, 'error');
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{student.full_name}</h1>
          <p className="muted">{student.roll_number} · {student.department}</p>
        </div>
        <div className="head-actions">
          <Link to={`/students/${id}/edit`} className="btn btn-primary">✏️ Edit</Link>
          <button className="btn btn-danger" onClick={() => setConfirming(true)}>🗑 Delete</button>
        </div>
      </div>

      <section className="card">
        <dl className="details-grid">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {confirming && (
        <ConfirmDialog
          title="Delete student?"
          message={`This will permanently delete ${student.full_name} (${student.roll_number}). This cannot be undone.`}
          onConfirm={confirmDelete}
          onCancel={() => setConfirming(false)}
          busy={deleting}
        />
      )}
    </>
  );
}
