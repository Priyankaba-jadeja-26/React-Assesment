import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/login";
import { useAuth } from "./context/useAuth";
import PermissionGuard from "./components/PermissionGuard";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import Accounting from "./pages/Accounting";
import Invoices from "./pages/Invoices";
import Expenses from "./pages/Expenses";
import Users from "./pages/Users";
import Attendance from "./pages/Attendance";

function ProtectedRoute({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/dashboard"
            element={
              <PermissionGuard
                permission="dashboard.view"
                fallback={<h2>403 — Access Denied</h2>}
              >
                <Dashboard />
              </PermissionGuard>
            }
          />
        </Route>

        <Route path="/inventory" element={
          <PermissionGuard
            permission="inventory.view"
            fallback={<h2>403 — Access Denied</h2>}
          >
            <Inventory />
          </PermissionGuard>
        }
      />

      <Route
        path="/accounting"
        element={
          <PermissionGuard
            permission="accounting.view"
            fallback={<h2>403 — Access Denied</h2>}
          >
            <Accounting />
          </PermissionGuard>
        }
      />

      <Route
        path="/invoices"
        element={
          <PermissionGuard
            permission="invoices.view"
            fallback={<h2>403 — Access Denied</h2>}
          >
            <Invoices />
          </PermissionGuard>
        }
      />

      <Route
        path="/expenses"
        element={
          <PermissionGuard
            permission="expenses.view"
            fallback={<h2>403 — Access Denied</h2>}
          >
            <Expenses />
          </PermissionGuard>
        }
      />

      <Route
        path="/Users"
        element={
          <PermissionGuard
            permission="expenses.view"
            fallback={<h2>403 — Access Denied</h2>}
          >
            <Users />
          </PermissionGuard>
        }
      />

      <Route
        path="/Attendance"
        element={
          <PermissionGuard
            permission="expenses.view"
            fallback={<h2>403 — Access Denied</h2>}
          >
            <Attendance />
          </PermissionGuard>
        }
      />

      </Routes>
    </BrowserRouter>
  );
}

export default App;