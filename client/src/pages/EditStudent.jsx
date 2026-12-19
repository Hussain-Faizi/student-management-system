import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import StudentForm from '../components/StudentForm';
import { getStudent, updateStudent } from '../api/students';
import { useToast } from '../components/Toast';

export default function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [student, setStudent] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getStudent(id).then(setStudent).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!student) return <p className="muted">Loading student…</p>;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Edit Student</h1>
          <p className="muted">Updating {student.full_name} ({student.roll_number}).</p>
        </div>
      </div>
      <StudentForm
        initial={student}
        submitLabel="Save Changes"
        onSubmit={async (data) => {
          const updated = await updateStudent(id, data);
          toast(`Student ${updated.full_name} updated successfully.`);
          navigate(`/students/${id}`);
        }}
      />
    </>
  );
}
