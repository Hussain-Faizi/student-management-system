# Student Management System

A complete, beginner-friendly web application to manage student records:
add, edit, delete, search, filter, and view student profiles, with a
dashboard showing totals and department breakdowns.

Built with **React** (frontend), **Node.js + Express** (backend),
**SQLite** (database), and plain **CSS** (styling).

By **Muhammad Hussain Faizi** — Software Engineering student, Pakistan.

📄 **Full project report:** [REPORT.md](REPORT.md) — overview, features,
tech stack, where Node.js is used, architecture, screenshots, API
reference, testing, and future work.

![Admin dashboard](screenshots/dashboard.png)

![Students list with search and department filter](screenshots/students-page.png)

![Add Student form with validation](screenshots/add-student.png)

![Project code in VS Code](screenshots/vscode-code.png)

![Node.js and Express backend running](screenshots/nodejs-backend.png)

---

## 1. Architecture — how it works, in simple words

Think of the app as a restaurant:

- **Frontend (`client/`)** is the dining area — what the user sees and clicks.
  It is a React app. It never touches the database directly.
- **Backend (`server/`)** is the kitchen — an Express API that receives
  requests like "give me all students" or "add this student", checks the
  data is valid, and talks to the database.
- **Database (SQLite file)** is the storeroom — one file,
  `server/data/students.db`, holding every student record. No separate
  database server to install or configure. Data survives restarts because
  it is saved in that file.

Flow of a request:

```
Browser (React, port 5173)
   │  fetch('/api/students')
   ▼
Vite proxy forwards /api → Express (port 5000)
   │  validates input, runs SQL
   ▼
SQLite file: server/data/students.db
```

### Development plan that was followed

1. Designed the student fields and database table.
2. Built the backend API first (CRUD + stats + validation) and tested it
   with curl before writing any UI.
3. Built the React pages (dashboard, list, add, edit, details) and wired
   them to the API.
4. Styled everything with one CSS file, made it responsive.
5. Tested end to end: create, search, filter, edit, delete, validation
   errors, and database persistence across a server restart.

## 2. Features

- Admin dashboard with sidebar navigation
- Statistics cards: total students, active students, departments, graduated
- Students-by-department breakdown and recently added students
- Add new student records
- Edit existing student records
- Delete student records with a confirmation dialog
- Search students by name or roll number
- Filter students by department
- Individual student profile/details page (including calculated age)
- Persistent SQLite database, seeded with 5 sample students on first run
- Validation on **both** frontend and backend: required fields, email
  format, unique roll number, unique email, phone format, semester 1–12,
  sensible age (10–100), valid department/gender/status
- Success/error toast messages and inline field errors
- Responsive layout (sidebar collapses to a top bar on small screens)

### Student fields

Full name, roll number (unique), email (unique), phone, department
(Software Engineering, Computer Science, Information Technology,
Electrical Engineering, Business Administration), semester, gender,
date of birth, address, enrollment date, status
(Active / Inactive / Graduated).

## 3. Technologies and dependencies — and why

| Piece | Why it is used |
|---|---|
| React 18 | Builds the user interface from reusable components |
| Vite | Fast dev server and build tool for React; also proxies `/api` to the backend |
| React Router | Page navigation (dashboard, list, add, edit, details) without page reloads |
| Node.js | Runs JavaScript on the server |
| Express | Small, simple web framework for the REST API |
| cors | Lets the frontend (port 5173) call the backend (port 5000) |
| SQLite via `node:sqlite` | Database built into Node itself — **no database package to install and no native compilation**, which avoids the most common beginner install failures |
| concurrently | Runs frontend + backend with one command (`npm run dev`) |

> **Node version:** this project uses Node's built-in SQLite, so you need
> **Node.js 22.5 or newer** (Node 24 LTS recommended). Check with
> `node -v`. Download from https://nodejs.org if needed.

## 4. Installation

Open a terminal in the project folder, then run **once**:

```bash
npm run install:all
```

This installs dependencies for the root, `server/`, and `client/`.

## 5. How to run

### Easiest: both together

```bash
npm run dev
```

Then open **http://localhost:5173** in your browser.
The backend API runs at http://localhost:5000.

### Or separately (two terminals)

```bash
# Terminal 1 — backend
npm run server

# Terminal 2 — frontend
npm run client
```

Stop either with `Ctrl + C`.

### Production build of the frontend

```bash
npm run build
```

This creates `client/dist/` with static files.

## 6. Database information

- Engine: SQLite, through Node's built-in `node:sqlite` module.
- File location: `server/data/students.db` (created automatically on
  first run, along with the `students` table).
- On the very first run, 5 sample students are inserted so the dashboard
  is not empty. Seeding only happens when the table is empty.
- To start completely fresh: stop the server, delete
  `server/data/students.db`, and start again.
- The `.db` file is listed in `.gitignore` — never commit your database.

## 7. API summary

Base URL: `http://localhost:5000`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check the server is alive |
| GET | `/api/stats` | Totals, department counts, recent students |
| GET | `/api/students?search=&department=` | List students, optional search/filter |
| GET | `/api/students/:id` | One student |
| POST | `/api/students` | Create a student (201, or 400/409 with field errors) |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |

Validation errors return JSON like
`{ "errors": { "email": "Enter a valid email address." } }` so the form
can show the message under the right field.

## 8. Project folder structure

```
student-management-system/
├── package.json            Root scripts: install:all, dev, server, client, build
├── README.md               This file
├── REPORT.md               Full project report
├── screenshots/            Screenshots used in README and REPORT
├── .gitignore              Files Git should ignore
├── server/                 Backend (Node + Express)
│   ├── package.json
│   ├── data/
│   │   └── students.db     SQLite database file (auto-created, git-ignored)
│   └── src/
│       ├── index.js        Starts Express, /api/health, /api/stats
│       ├── validation.js   All input rules in one place
│       ├── db/
│       │   └── database.js Opens SQLite, creates table, seeds samples
│       └── routes/
│           └── students.js REST endpoints for students (CRUD)
└── client/                 Frontend (React + Vite)
    ├── package.json
    ├── index.html          Page shell
    ├── vite.config.js      Vite settings + /api proxy to port 5000
    └── src/
        ├── main.jsx        App entry point
        ├── App.jsx         Routes (which page shows for which URL)
        ├── index.css       All styling
        ├── constants.js    Departments, genders, statuses
        ├── api/
        │   └── students.js All fetch() calls to the backend
        ├── components/
        │   ├── Layout.jsx        Sidebar + page frame
        │   ├── StudentForm.jsx   Shared add/edit form with validation
        │   ├── ConfirmDialog.jsx Delete confirmation popup
        │   └── Toast.jsx         Success/error pop-up messages
        └── pages/
            ├── Dashboard.jsx     Stats cards, departments, recent
            ├── Students.jsx      Table + search + filter + delete
            ├── AddStudent.jsx    Add form page
            ├── EditStudent.jsx   Edit form page
            └── StudentDetails.jsx Student profile page
```

## 9. Beginner notes

- **Why validate twice?** Frontend validation gives instant feedback;
  backend validation protects the database even if someone bypasses the
  form. Real projects always validate on the server.
- **Why a proxy?** The browser would block calls from port 5173 to 5000
  (different origins). Vite's proxy makes `/api/...` look same-origin in
  development, so frontend code stays simple.
- **Where to change things:** colors/spacing → `client/src/index.css`;
  departments list → `client/src/constants.js` **and**
  `server/src/validation.js` (keep both in sync); API behavior →
  `server/src/routes/students.js`.
- **Not included (by design, for a local learning project):** login/auth,
  pagination, photo uploads, and deployment. These are good next steps.
