import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { hasPermission } from "../utils/permissions";
import "./DashboardLayout.css";

const navigation = [
  { label: "Dashboard", path: "/dashboard", permission: "dashboard.view", icon: "▦" },
  { label: "Inventory", path: "/inventory", permission: "inventory.view", icon: "□" },
  { label: "Accounting", path: "/accounting", permission: "accounting.view", icon: "₹" },
  { label: "Invoices", path: "/invoices", permission: "invoices.view", icon: "▤" },
  { label: "Expenses", path: "/expenses", permission: "expenses.view", icon: "↗" },
  { label: "Users", path: "/users", permission: "users.view", icon: "♙" },
  { label: "Attendance", path: "/attendance", permission: "attendance.view", icon: "◷" },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const visibleNavigation = navigation.filter((item) =>
    hasPermission(user, item.permission)
  );

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">P</div>
          <span>Padmnet</span>
        </div>

        <p className="sidebar-heading">WORKSPACE</p>

        <nav className="sidebar-navigation">
          {visibleNavigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <strong>{user?.username}</strong>
              <span>{user?.role}</span>
            </div>
          </div>

          <button className="sidebar-logout" onClick={handleLogout}>
            ↪ &nbsp; Sign out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h2>Business Workspace</h2>
            <p>Manage your business in one place</p>
          </div>

          <div className="header-user">
            <div className="user-avatar">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <strong>{user?.username}</strong>
              <span>{user?.role}</span>
            </div>
          </div>
        </header>

        <section className="dashboard-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}