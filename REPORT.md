# Student Management System — Project Report

**A full-stack web application to manage student records — add, edit, delete, search, filter, and view profiles from a clean dashboard.**

**Author:** Muhammad Hussain Faizi — Software Engineering student, Pakistan

**Repository:** [github.com/Hussain-Faizi/student-management-system](https://github.com/Hussain-Faizi/student-management-system)

> This report explains what the project does, how it is built, and — in
> simple words — where and why Node.js is used. For quick setup steps, see
> [README.md](README.md).

---

## 1. Overview — the problem it solves

Schools, colleges, academies, and tuition centers keep student records every
day: names, roll numbers, contact details, departments, semesters, and
enrollment status. When these records live in paper registers or scattered
spreadsheets, finding one student is slow, duplicates creep in, and simple
questions like *"How many active students do we have?"* or *"How many
students are in Software Engineering?"* take manual counting.

This Student Management System solves that with one simple web app:

- Every student record is stored in a single database.
- An admin can add, edit, and delete records through friendly forms.
- Any student can be found in seconds by searching their name or roll
  number, or by filtering by department.
- A dashboard shows the totals at a glance — total students, active
  students, number of departments, graduated students, a
  students-by-department breakdown, and the most recently added students.

It is built as a learning-friendly, real full-stack project: a React
frontend talking to a Node.js + Express backend, with SQLite storing the
data in one file — no separate database server to install.

## 2. Features

- **Admin dashboard** with sidebar navigation and statistics cards: total
  students, active students, departments, and graduated students.
- **Students-by-department breakdown** and a **recently added students**
  list on the dashboard.
- **Full CRUD** — create, read, update, and delete student records.
  Deleting asks for confirmation first, so records are not removed by
  accident.
- **Search** students by name or roll number.
- **Filter** students by department.
- **Student profile page** for each student, showing all their details
  including calculated age.
- **Validation on both frontend and backend**: required fields, email
  format, unique roll number, unique email, phone format, semester between
  1 and 12, sensible age (10–100 years), and valid department, gender, and
  status values.
- **Toast messages** for success and error feedback, plus inline error
  messages under the exact form field that needs fixing.
- **Responsive layout** — the sidebar collapses to a top bar on small
  screens, so the app works on mobile as well as desktop.
- **Persistent SQLite database** — data is saved in
  `server/data/students.db` and survives server restarts.
- **Seed data** — on the very first run, 5 sample students are inserted
  automatically so the dashboard is not empty.

### Student fields

Full name, roll number (unique), email (unique), phone, department
(Software Engineering, Computer Science, Information Technology,
Electrical Engineering, or Business Administration), semester, gender,
date of birth, address, enrollment date, and status
(Active / Inactive / Graduated).

## 3. Tech stack

| Layer | Technology | What it does here |
|---|---|---|
| Frontend | React 18 + Vite | Builds the user interface from components; Vite is the fast dev server and build tool, and it proxies `/api` calls to the backend |
| Frontend routing | React Router | Page navigation (dashboard, list, add, edit, details) without page reloads |
| Backend | Node.js + Express | Runs JavaScript on the server; Express provides the REST API |
| Database | SQLite via `node:sqlite` | Stores all records in one file, using the SQLite module built into Node itself — no database package to install and no native compilation |
| Styling | Plain CSS | One stylesheet (`client/src/index.css`), no CSS framework |
| Dev tooling | concurrently, Node `--watch` | `concurrently` runs frontend + backend with one command; the backend restarts automatically on file changes via Node's built-in `node --watch` |

> **Node version:** this project uses Node's built-in SQLite, so it needs
> **Node.js 22.5 or newer** (Node 24 LTS recommended).

## 4. Where Node.js is used

Node.js is the runtime that executes all the JavaScript on the server side.
In simple words: the browser runs the React frontend, and **Node.js runs
everything behind it** — the API, the validation, and the database access.
Here is exactly where it appears in this project:

### 4.1 The Express server — `server/src/index.js`

This is the entry point Node.js runs. It creates the Express app, enables
CORS (so the frontend on port 5173 may call the backend on port 5000),
parses JSON request bodies, and starts listening:

```js
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
```

It also defines two endpoints directly: `GET /api/health` (checks the
server is alive) and `GET /api/stats` (the dashboard numbers — totals,
department counts, and recent students, calculated with SQL queries).

### 4.2 The REST API routes — `server/src/routes/students.js`

All student operations live here as Express routes running under Node.js:
listing students with optional search/filter, fetching one student,
creating, updating, and deleting. Before saving, each create/update runs
validation and a duplicate check (roll number and email must be unique),
then runs a parameterized SQL statement. Responses use proper HTTP status
codes: `201` for created, `400` for validation errors, `409` for
duplicates, and `404` when a student is not found.

### 4.3 Input validation — `server/src/validation.js`

All input rules are kept in one place and executed by Node.js on every
create/update request: required fields, email and phone formats, semester
1–12, age 10–100, address length, and allowed department/gender/status
values. This matters because frontend validation alone can be bypassed —
the server is the final guard that protects the database.

### 4.4 Database access — `server/src/db/database.js`

This file uses Node's built-in `node:sqlite` module
(`const { DatabaseSync } = require('node:sqlite')`) to open (or create)
`server/data/students.db`, create the `students` table if it does not
exist, and seed 5 sample students when the table is empty. Because SQLite
ships inside Node itself, there is **no extra database package to install
and no native compilation step** — which avoids the most common beginner
installation failures on Windows.

### 4.5 npm scripts and development tooling — `package.json` files

Node.js also powers the whole development workflow through npm scripts:

| Command | What it does |
|---|---|
| `npm run install:all` | Installs dependencies for the root, `server/`, and `client/` |
| `npm run dev` | Runs backend + frontend together using **concurrently** |
| `npm run server` | Runs only the backend (`node --watch src/index.js` in `server/`, so it auto-restarts when server code changes — Node's built-in watch mode, no nodemon needed) |
| `npm run client` | Runs only the frontend (Vite dev server on port 5173) |
| `npm run build` | Builds the production frontend into `client/dist/` |

The backend itself can also be started directly with `npm start` inside
`server/` (`node src/index.js`).

## 5. Architecture

Think of the app as a restaurant:

- **Frontend (`client/`)** is the dining area — what the user sees and
  clicks. It is a React app and never touches the database directly.
- **Backend (`server/`)** is the kitchen — an Express API running on
  Node.js that receives requests like "give me all students" or "add this
  student", checks the data is valid, and talks to the database.
- **Database (SQLite file)** is the storeroom — one file,
  `server/data/students.db`, holding every student record.

Request flow:

```
Browser (React, http://localhost:5173)
   │  fetch('/api/students')
   ▼
Vite proxy forwards /api → Express on Node.js (http://localhost:5000)
   │  validates input, runs SQL via node:sqlite
   ▼
SQLite file: server/data/students.db
```

The Vite proxy (configured in `client/vite.config.js`) makes `/api/...`
look same-origin in development, so the frontend code stays simple and the
browser does not block the calls.

### Folder structure

```
student-management-system/
├── package.json            Root scripts: install:all, dev, server, client, build
├── README.md               Setup and usage guide
├── REPORT.md               This project report
├── .gitignore              Files Git should ignore
├── screenshots/            Screenshots used in README and this report
├── server/                 Backend (Node.js + Express)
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
            ├── Dashboard.jsx      Stats cards, departments, recent
            ├── Students.jsx       Table + search + filter + delete
            ├── AddStudent.jsx     Add form page
            ├── EditStudent.jsx    Edit form page
            └── StudentDetails.jsx Student profile page
```

## 6. Screenshots

### Admin dashboard

Live statistics — total students, active students, departments and
graduated — with students by department and recently added students.

![Admin dashboard](screenshots/dashboard.png)

### Students list

Search by name or roll number, filter by department, and view, edit or
delete any record from the table.

![Students list with search and department filter](screenshots/students-page.png)

### Add Student form

Validated form — required fields, email format and unique roll number
are checked in the frontend and again on the Node.js server.

![Add Student form with validation](screenshots/add-student.png)

### Project code in VS Code

The project opened in Visual Studio Code, showing the folder structure.

![Project code in VS Code](screenshots/vscode-code.png)

### Node.js backend code

The Express backend running on Node.js — `server/src/index.js` open, with the VS Code terminal below showing the backend running at http://localhost:5000 and the Vite frontend at http://localhost:5173 (`npm run dev`).

![Node.js and Express backend code](screenshots/nodejs-backend.png)


## 7. Installation and how to run

**Prerequisite:** Node.js **22.5 or newer** (Node 24 LTS recommended).
Check your version with `node -v`. Download Node from
[https://nodejs.org](https://nodejs.org) if needed.

Clone the repository, then open a terminal in the project folder:

```bash
git clone https://github.com/Hussain-Faizi/student-management-system.git
cd student-management-system
```

Install all dependencies (root, `server/`, and `client/`) — run once:

```bash
npm run install:all
```

Start the frontend and backend together:

```bash
npm run dev
```

Then open **http://localhost:5173** in your browser. The backend API runs
at **http://localhost:5000** (try http://localhost:5000/api/health).

Alternatively, run them separately in two terminals with `npm run server`
and `npm run client`. Stop either with `Ctrl + C`. To build the production
frontend, run `npm run build` (output goes to `client/dist/`).

On the first run the database file and table are created automatically and
5 sample students are seeded. To start completely fresh, stop the server,
delete `server/data/students.db`, and start again.

## 8. API endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check the server is alive |
| GET | `/api/stats` | Totals, department counts, recent students |
| GET | `/api/students?search=&department=` | List students, with optional search (name or roll number) and department filter |
| GET | `/api/students/:id` | Get one student |
| POST | `/api/students` | Create a student (`201` on success, `400` validation errors, `409` duplicate roll number/email) |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |

Validation errors return JSON like
`{ "errors": { "email": "Enter a valid email address." } }`, so the form
can show each message under the right field.

## 9. Testing done

The project was tested honestly and end to end — no automated test suite
is included; testing was done with API calls and manual checks:

- **Backend first, via curl:** the API was exercised directly before the
  UI was built — creating a student, searching by name/roll number,
  filtering by department, updating a record, and deleting a record.
- **Error cases via curl:** submitting a duplicate roll number/email
  correctly returned `409`, and invalid input (bad email, missing fields,
  out-of-range semester, etc.) correctly returned `400` with per-field
  error messages.
- **Persistence:** the server was restarted and the previously saved
  records were still present, confirming data survives restarts in the
  SQLite file.
- **Frontend build:** `npm run build` completes successfully and produces
  the production bundle in `client/dist/`.
- **Run on the author's laptop:** the app was installed and run locally
  (`npm run install:all`, then `npm run dev`), and the dashboard loaded
  correctly showing the 5 seeded sample students.

## 10. Limitations and future work

This is a local learning project, so some things are intentionally not
included yet. Good next steps:

- **Authentication** — there is no login; anyone who can open the app can
  manage records. Adding admin login (with hashed passwords and sessions
  or JWT) is the first priority for real use.
- **Pagination** — the students list currently loads all matching
  records; pagination (or infinite scroll) would help with large datasets.
- **Photo upload** — student profile photos are not supported yet.
- **Deployment** — the app currently runs locally only. Deploying the
  backend and frontend (and moving to a hosted database if needed) would
  make it accessible online.
- Other possible improvements: export to CSV/PDF, sorting options,
  attendance or grades modules, and automated tests.

## 11. License

This is an educational project built for learning and portfolio purposes.
No license file is included in this repository; please contact the author
before reusing the code beyond personal learning.

---

*Built by Muhammad Hussain Faizi — Software Engineering student, Pakistan.*
