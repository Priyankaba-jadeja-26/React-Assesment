
import { useEffect, useState } from "react";
import { mockUsers } from "../data/mockUser";
import "./Users.css";

const ROLES = [
  "Super Admin",
  "Admin",
  "Accountant",
  "Inventory Manager",
  "HR Manager",
  "Viewer",
];

export default function Users() {
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem("mockUsers");
      return saved ? JSON.parse(saved) : mockUsers;
    } catch {
      return mockUsers;
    }
  });

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "Viewer",
    organizationId: "org1",
  });

  useEffect(() => {
    localStorage.setItem("mockUsers", JSON.stringify(users));
  }, [users]);

  const filteredUsers = users.filter((user) =>
    `${user.username} ${user.role} ${user.organizationId || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function openForm(user = null) {
    setEditingId(user?.id ?? null);
    setForm(
      user
        ? {
            username: user.username,
            password: user.password,
            role: user.role,
            organizationId: user.organizationId || "org1",
          }
        : {
            username: "",
            password: "",
            role: "Viewer",
            organizationId: "org1",
          }
    );
    setShowForm(true);
  }

  function saveUser(event) {
    event.preventDefault();

    const username = form.username.trim();

    if (!username || !form.password.trim()) {
      alert("Please enter a username and password.");
      return;
    }

    const duplicate = users.some(
      (user) =>
        user.username.toLowerCase() === username.toLowerCase() &&
        user.id !== editingId
    );

    if (duplicate) {
      alert("This username already exists.");
      return;
    }

    const permissionsByRole = {
      "Super Admin": ["*"],
      Admin: [
        "dashboard.view",
        "inventory.view",
        "inventory.create",
        "accounting.view",
        "invoices.view",
        "expenses.view",
        "users.view",
        "users.create",
        "users.edit",
        "users.delete",
      ],
      Accountant: [
        "dashboard.view",
        "accounting.view",
        "invoices.view",
        "expenses.view",
      ],
      "Inventory Manager": [
        "dashboard.view",
        "inventory.view",
        "inventory.create",
      ],
      "HR Manager": [
        "dashboard.view",
        "attendance.view",
        "users.view",
      ],
      Viewer: ["dashboard.view"],
    };

    if (editingId) {
      setUsers((current) =>
        current.map((user) =>
          user.id === editingId
            ? {
                ...user,
                ...form,
                username,
                permissions: permissionsByRole[form.role],
              }
            : user
        )
      );
    } else {
      setUsers((current) => [
        ...current,
        {
          id: `u${Date.now()}`,
          ...form,
          username,
          permissions: permissionsByRole[form.role],
        },
      ]);
    }

    setShowForm(false);
  }

  function deleteUser(id) {
    const user = users.find((item) => item.id === id);

    if (user?.role === "Super Admin") {
      alert("Super Admin accounts cannot be deleted here.");
      return;
    }

    if (window.confirm("Are you sure you want to delete this user?")) {
      setUsers((current) => current.filter((user) => user.id !== id));
    }
  }

  return (
    <div className="users-page">
      <div className="users-header">
        <div>
          <h1>Users</h1>
          <p>Manage users, roles and organization access.</p>
        </div>

        <button onClick={() => openForm()}>+ Add User</button>
      </div>

      <div className="users-toolbar">
        <input
          type="search"
          placeholder="Search by username, role or organization..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <span>{filteredUsers.length} users</span>
      </div>

      <div className="users-table-wrapper">
        <table className="users-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Role</th>
              <th>Organization</th>
              <th>Permissions</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id}>
                <td>{user.username}</td>
                <td>
                  <span className="user-role">{user.role}</span>
                </td>
                <td>
                  {user.organizationId || "All Organizations"}
                </td>
                <td>
                  {user.permissions?.includes("*")
                    ? "All permissions"
                    : `${user.permissions?.length || 0} permissions`}
                </td>
                <td>
                  <div className="user-actions">
                    <button onClick={() => openForm(user)}>Edit</button>
                    <button
                      className="delete-user-btn"
                      onClick={() => deleteUser(user.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan="5">No users found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="user-modal-overlay">
          <form className="user-form" onSubmit={saveUser}>
            <h2>{editingId ? "Edit User" : "Add User"}</h2>

            <label>Username</label>
            <input
              value={form.username}
              onChange={(event) =>
                setForm({ ...form, username: event.target.value })
              }
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(event) =>
                setForm({ ...form, password: event.target.value })
              }
              required
            />

            <label>Role</label>
            <select
              value={form.role}
              onChange={(event) =>
                setForm({ ...form, role: event.target.value })
              }
            >
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>

            <label>Organization ID</label>
            <input
              value={form.organizationId}
              disabled={form.role === "Super Admin"}
              onChange={(event) =>
                setForm({
                  ...form,
                  organizationId: event.target.value,
                })
              }
              placeholder="e.g. org1"
            />

            <div className="user-form-actions">
              <button type="button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit">Save User</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
