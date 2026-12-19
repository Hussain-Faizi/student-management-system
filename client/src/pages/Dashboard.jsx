import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats } from '../api/students';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getStats().then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert alert-error">Could not load dashboard: {error}. Is the backend running on port 5000?</div>;
  if (!stats) return <p className="muted">Loading dashboard…</p>;

  const cards = [
    { label: 'Total Students', value: stats.total, icon: '👥' },
    { label: 'Active Students', value: stats.active, icon: '✅' },
    { label: 'Departments', value: stats.departmentCount, icon: '🏫' },
    { label: 'Graduated', value: stats.graduated, icon: '🎓' },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Overview of registered students.</p>
        </div>
        <Link to="/students/new" className="btn btn-primary">➕ Add Student</Link>
      </div>

      <div className="stats-grid">
        {cards.map((c) => (
          <div key={c.label} className="card stat-card">
            <span className="stat-icon">{c.icon}</span>
            <div>
              <strong>{c.value}</strong>
              <span>{c.label}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <section className="card">
          <h2>Students by Department</h2>
          {stats.departments.length === 0 && <p className="muted">No students yet.</p>}
          <ul className="dept-list">
            {stats.departments.map((d) => (
              <li key={d.department}>
                <span>{d.department}</span>
                <span className="badge">{d.count}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>Recently Added</h2>
          {stats.recent.length === 0 && <p className="muted">No students yet.</p>}
          <ul className="recent-list">
            {stats.recent.map((s) => (
              <li key={s.id}>
                <Link to={`/students/${s.id}`}>{s.full_name}</Link>
                <span className="muted">{s.roll_number} · {s.department}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
