import { NavLink, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">🎓</div>
          <div>
            <strong>StudentMS</strong>
            <span>Admin Panel</span>
          </div>
        </div>
        <nav>
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            📊 Dashboard
          </NavLink>
          <NavLink to="/students" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            👥 Students
          </NavLink>
          <NavLink to="/students/new" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            ➕ Add Student
          </NavLink>
        </nav>
        <p className="sidebar-foot">React · Express · SQLite</p>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
