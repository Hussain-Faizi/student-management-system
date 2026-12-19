// All input rules in one place, so the API rejects bad data
// even if someone bypasses the frontend form.
const DEPARTMENTS = [
  'Software Engineering',
  'Computer Science',
  'Information Technology',
  'Electrical Engineering',
  'Business Administration',
];
const GENDERS = ['Male', 'Female', 'Other'];
const STATUSES = ['Active', 'Inactive', 'Graduated'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s-]{6,19}$/;

function validateStudent(body) {
  const errors = {};
  const b = body || {};
  const req = (field, label) => {
    if (b[field] === undefined || b[field] === null || String(b[field]).trim() === '') {
      errors[field] = `${label} is required.`;
      return false;
    }
    return true;
  };

  if (req('full_name', 'Full name') && String(b.full_name).trim().length < 3)
    errors.full_name = 'Full name must be at least 3 characters.';
  req('roll_number', 'Roll number');
  if (req('email', 'Email') && !EMAIL_RE.test(String(b.email).trim()))
    errors.email = 'Enter a valid email address.';
  if (req('phone', 'Phone') && !PHONE_RE.test(String(b.phone).trim()))
    errors.phone = 'Enter a valid phone number (digits, spaces, dashes, optional +).';
  if (req('department', 'Department') && !DEPARTMENTS.includes(b.department))
    errors.department = 'Choose a valid department.';
  if (req('semester', 'Semester')) {
    const s = Number(b.semester);
    if (!Number.isInteger(s) || s < 1 || s > 12)
      errors.semester = 'Semester must be a whole number between 1 and 12.';
  }
  if (req('gender', 'Gender') && !GENDERS.includes(b.gender))
    errors.gender = 'Choose a valid gender.';
  if (req('date_of_birth', 'Date of birth')) {
    const dob = new Date(b.date_of_birth);
    if (isNaN(dob)) errors.date_of_birth = 'Enter a valid date of birth.';
    else {
      const age = (Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000);
      if (age < 10 || age > 100) errors.date_of_birth = 'Age must be between 10 and 100 years.';
    }
  }
  if (req('enrollment_date', 'Enrollment date') && isNaN(new Date(b.enrollment_date)))
    errors.enrollment_date = 'Enter a valid enrollment date.';
  if (b.status && !STATUSES.includes(b.status))
    errors.status = 'Choose a valid status.';
  if (b.address && String(b.address).length > 300)
    errors.address = 'Address is too long (max 300 characters).';

  return errors;
}

module.exports = { validateStudent, DEPARTMENTS, GENDERS, STATUSES };
