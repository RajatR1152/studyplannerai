import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BookOpen, CalendarDays, Clock3, LayoutDashboard, LogOut, Menu, Sparkles, WandSparkles, X, Layers3 } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/subjects", label: "Subjects", icon: BookOpen },
  { to: "/exams", label: "Exam Dates", icon: CalendarDays },
  { to: "/availability", label: "Availability", icon: Clock3 },
  { to: "/generate", label: "Generate Plan", icon: WandSparkles },
  { to: "/plans", label: "Saved Plans", icon: Layers3 }
];

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div className="app-shell">
      <div className="bg-orb orb-one" />
      <div className="bg-orb orb-two" />
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Sparkles size={20} /></div>
          <div><strong>StudyFlow<span>AI</span></strong><small>Plan smarter, not harder</small></div>
          <button className="icon-btn mobile-only" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="nav-list">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
              <Icon size={18} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="user-chip">
            <div className="avatar">{user?.name?.charAt(0)?.toUpperCase()}</div>
            <div><strong>{user?.name}</strong><small>{user?.email}</small></div>
          </div>
          <button className="btn btn-ghost full" onClick={handleLogout}><LogOut size={16} /> Sign out</button>
        </div>
      </aside>
      {open && <div className="overlay" onClick={() => setOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="icon-btn mobile-only" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="topbar-title">Your academic command center</div>
          <NavLink to="/generate" className="btn btn-primary btn-sm"><WandSparkles size={16} /> New plan</NavLink>
        </header>
        <div className="page-wrap"><Outlet /></div>
      </main>
    </div>
  );
}
