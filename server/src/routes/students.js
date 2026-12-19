const express = require('express');
const db = require('../db/database');
const { validateStudent } = require('../validation');

const router = express.Router();

function clean(body) {
  return {
    full_name: String(body.full_name).trim(),
    roll_number: String(body.roll_number).trim(),
    email: String(body.email).trim().toLowerCase(),
    phone: String(body.phone).trim(),
    department: body.department,
    semester: Number(body.semester),
    gender: body.gender,
    date_of_birth: body.date_of_birth,
    address: body.address ? String(body.address).trim() : '',
    enrollment_date: body.enrollment_date,
    status: body.status || 'Active',
  };
}

function duplicateCheck(s, excludeId) {
  const errors = {};
  const byRoll = db.prepare('SELECT id FROM students WHERE roll_number = ?').get(s.roll_number);
  if (byRoll && byRoll.id !== excludeId) errors.roll_number = 'This roll number is already registered.';
  const byEmail = db.prepare('SELECT id FROM students WHERE email = ?').get(s.email);
  if (byEmail && byEmail.id !== excludeId) errors.email = 'This email is already registered.';
  return errors;
}

// GET /api/students?search=ali&department=Computer%20Science
router.get('/', (req, res) => {
  const { search = '', department = '' } = req.query;
  let sql = 'SELECT * FROM students WHERE 1=1';
  const params = [];
  if (search) {
    sql += ' AND (full_name LIKE ? OR roll_number LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  if (department) {
    sql += ' AND department = ?';
    params.push(department);
  }
  sql += ' ORDER BY full_name ASC';
  res.json(db.prepare(sql).all(...params));
});

// GET /api/students/:id
router.get('/:id', (req, res) => {
  const student = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
  if (!student) return res.status(404).json({ error: 'Student not found.' });
  res.json(student);
});

// POST /api/students
router.post('/', (req, res) => {
  const errors = validateStudent(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  const s = clean(req.body);
  const dup = duplicateCheck(s, null);
  if (Object.keys(dup).length) return res.status(409).json({ errors: dup });
  const info = db.prepare(`INSERT INTO students
    (full_name, roll_number, email, phone, department, semester, gender, date_of_birth, address, enrollment_date, status)
    VALUES (@full_name, @roll_number, @email, @phone, @department, @semester, @gender, @date_of_birth, @address, @enrollment_date, @status)`).run(s);
  const created = db.prepare('SELECT * FROM students WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

// PUT /api/students/:id
router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Student not found.' });
  const errors = validateStudent(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ errors });
  const s = clean(req.body);
  const dup = duplicateCheck(s, existing.id);
  if (Object.keys(dup).length) return res.status(409).json({ errors: dup });
  db.prepare(`UPDATE students SET full_name=@full_name, roll_number=@roll_number, email=@email,
    phone=@phone, department=@department, semester=@semester, gender=@gender,
    date_of_birth=@date_of_birth, address=@address, enrollment_date=@enrollment_date,
    status=@status, updated_at=datetime('now') WHERE id=@id`).run({ ...s, id: existing.id });
  res.json(db.prepare('SELECT * FROM students WHERE id = ?').get(existing.id));
});

// DELETE /api/students/:id
router.delete('/:id', (req, res) => {
  const info = db.prepare('DELETE FROM students WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Student not found.' });
  res.json({ message: 'Student deleted successfully.' });
});

module.exports = router;
