export const mockUsers = [
  {
    id: "u1",
    username: "superadmin",
    password: "Super@123",
    role: "Super Admin",
    organizationId: null,
    permissions: ["*"],
  },
  {
    id: "u2",
    username: "priya_admin",
    password: "Admin@123",
    role: "Admin",
    organizationId: "org1",
    permissions: [
      "dashboard.view",
      "inventory.view",
      "inventory.create",
      "accounting.view",
      "users.view",
    ],
  },
  {
    id: "u3",
    username: "accountant",
    password: "Account@123",
    role: "Accountant",
    organizationId: "org1",
    permissions: [
      "dashboard.view",
      "accounting.view",
      "invoices.view",
      "expenses.view",
    ],
  },
];