const express = require('express');
const cors = require('cors');
const db = require('./db/database');
const studentsRouter = require('./routes/students');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.get('/api/stats', (req, res) => {
  const total = db.prepare('SELECT COUNT(*) AS c FROM students').get().c;
  const active = db.prepare("SELECT COUNT(*) AS c FROM students WHERE status = 'Active'").get().c;
  const graduated = db.prepare("SELECT COUNT(*) AS c FROM students WHERE status = 'Graduated'").get().c;
  const departments = db.prepare('SELECT department, COUNT(*) AS count FROM students GROUP BY department ORDER BY count DESC').all();
  const recent = db.prepare('SELECT * FROM students ORDER BY created_at DESC, id DESC LIMIT 5').all();
  res.json({ total, active, graduated, departmentCount: departments.length, departments, recent });
});

app.use('/api/students', studentsRouter);
app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
