// Database setup using Node's built-in SQLite (node:sqlite).
// No extra database server to install: all data lives in one file,
// server/data/students.db, and survives restarts.
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const dataDir = path.join(__dirname, '..', '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = process.env.DB_PATH || path.join(dataDir, 'students.db');
const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    roll_number TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    department TEXT NOT NULL,
    semester INTEGER NOT NULL,
    gender TEXT NOT NULL,
    date_of_birth TEXT NOT NULL,
    address TEXT DEFAULT '',
    enrollment_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Active',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Seed a few sample students only the first time (empty table).
const count = db.prepare('SELECT COUNT(*) AS c FROM students').get().c;
if (count === 0) {
  const insert = db.prepare(`INSERT INTO students
    (full_name, roll_number, email, phone, department, semester, gender, date_of_birth, address, enrollment_date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const samples = [
    ['Muhammad Hussain Faizi', '25-SE-50', 'hussain.faizi@example.com', '0300-1234567', 'Software Engineering', 3, 'Male', '2005-04-12', 'Rawalpindi, Pakistan', '2025-09-01', 'Active'],
    ['Ayesha Khan', '25-CS-12', 'ayesha.khan@example.com', '0321-9876543', 'Computer Science', 3, 'Female', '2005-08-23', 'Islamabad, Pakistan', '2025-09-01', 'Active'],
    ['Ali Raza', '24-IT-08', 'ali.raza@example.com', '0333-5551234', 'Information Technology', 5, 'Male', '2004-01-30', 'Lahore, Pakistan', '2024-09-01', 'Active'],
    ['Fatima Noor', '23-EE-21', 'fatima.noor@example.com', '0345-7778899', 'Electrical Engineering', 7, 'Female', '2003-11-05', 'Karachi, Pakistan', '2023-09-01', 'Active'],
    ['Usman Tariq', '22-BA-03', 'usman.tariq@example.com', '0312-4445566', 'Business Administration', 8, 'Male', '2002-06-17', 'Faisalabad, Pakistan', '2022-09-01', 'Graduated'],
  ];
  for (const s of samples) insert.run(...s);
  console.log('Seeded 5 sample students.');
}

module.exports = db;
