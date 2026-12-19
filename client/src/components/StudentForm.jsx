import { useState } from 'react';
import { DEPARTMENTS, GENDERS, STATUSES } from '../constants';

const EMPTY = {
  full_name: '', roll_number: '', email: '', phone: '',
  department: DEPARTMENTS[0], semester: 1, gender: 'Male',
  date_of_birth: '', address: '',
  enrollment_date: new Date().toISOString().slice(0, 10), status: 'Active',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s-]{6,19}$/;

function validate(f) {
  const e = {};
  if (!f.full_name.trim()) e.full_name = 'Full name is required.';
  else if (f.full_name.trim().length < 3) e.full_name = 'Full name must be at least 3 characters.';
  if (!f.roll_number.trim()) e.roll_number = 'Roll number is required.';
  if (!f.email.trim()) e.email = 'Email is required.';
  else if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address.';
  if (!f.phone.trim()) e.phone = 'Phone is required.';
  else if (!PHONE_RE.test(f.phone.trim())) e.phone = 'Enter a valid phone number.';
  if (!f.semester || Number(f.semester) < 1 || Number(f.semester) > 12)
    e.semester = 'Semester must be between 1 and 12.';
  if (!f.date_of_birth) e.date_of_birth = 'Date of birth is required.';
  else {
    const age = (Date.now() - new Date(f.date_of_birth)) / (365.25 * 24 * 3600 * 1000);
    if (isNaN(age) || age < 10 || age > 100) e.date_of_birth = 'Age must be between 10 and 100 years.';
  }
  if (!f.enrollment_date) e.enrollment_date = 'Enrollment date is required.';
  return e;
}

export default function StudentForm({ initial, submitLabel, onSubmit }) {
  const [form, setForm] = useState({ ...EMPTY, ...(initial || {}) });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (field) => (ev) => {
    setForm((f) => ({ ...f, [field]: ev.target.value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  async function handleSubmit(ev) {
    ev.preventDefault();
    const localErrors = validate(form);
    if (Object.keys(localErrors).length) { setErrors(localErrors); return; }
    setBusy(true);
    try {
      await onSubmit({ ...form, semester: Number(form.semester) });
    } catch (err) {
      // Backend validation errors (e.g. duplicate roll number) land here.
      if (err.errors && Object.keys(err.errors).length) setErrors(err.errors);
      else setErrors({ form: err.message });
    } finally {
      setBusy(false);
    }
  }

  const field = (label, name, input) => (
    <label className="form-field">
      <span>{label} *</span>
      {input}
      {errors[name] && <small className="field-error">{errors[name]}</small>}
    </label>
  );

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      {errors.form && <div className="alert alert-error">{errors.form}</div>}
      <div className="form-grid">
        {field('Full name', 'full_name',
          <input value={form.full_name} onChange={set('full_name')} placeholder="e.g. Muhammad Hussain Faizi" />)}
        {field('Roll number', 'roll_number',
          <input value={form.roll_number} onChange={set('roll_number')} placeholder="e.g. 25-SE-50" />)}
        {field('Email', 'email',
          <input type="email" value={form.email} onChange={set('email')} placeholder="student@example.com" />)}
        {field('Phone', 'phone',
          <input value={form.phone} onChange={set('phone')} placeholder="0300-1234567" />)}
        {field('Department', 'department',
          <select value={form.department} onChange={set('department')}>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>)}
        {field('Semester', 'semester',
          <input type="number" min="1" max="12" value={form.semester} onChange={set('semester')} />)}
        {field('Gender', 'gender',
          <select value={form.gender} onChange={set('gender')}>
            {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>)}
        {field('Date of birth', 'date_of_birth',
          <input type="date" value={form.date_of_birth} onChange={set('date_of_birth')} />)}
        {field('Enrollment date', 'enrollment_date',
          <input type="date" value={form.enrollment_date} onChange={set('enrollment_date')} />)}
        {field('Status', 'status',
          <select value={form.status} onChange={set('status')}>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>)}
        <label className="form-field span-2">
          <span>Address</span>
          <input value={form.address} onChange={set('address')} placeholder="City, Pakistan" />
          {errors.address && <small className="field-error">{errors.address}</small>}
        </label>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
