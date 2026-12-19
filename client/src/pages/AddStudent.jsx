import { useNavigate } from 'react-router-dom';
import StudentForm from '../components/StudentForm';
import { createStudent } from '../api/students';
import { useToast } from '../components/Toast';

export default function AddStudent() {
  const navigate = useNavigate();
  const toast = useToast();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Add Student</h1>
          <p className="muted">Fill in the student's details. Fields marked * are required.</p>
        </div>
      </div>
      <StudentForm
        submitLabel="Add Student"
        onSubmit={async (data) => {
          const created = await createStudent(data);
          toast(`Student ${created.full_name} added successfully.`);
          navigate(`/students/${created.id}`);
        }}
      />
    </>
  );
}
