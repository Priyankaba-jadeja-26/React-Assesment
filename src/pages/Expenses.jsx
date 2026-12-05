import { useEffect, useMemo, useState } from "react";
import { mockTransactions } from "../data/mockData";
import "./Expenses.css";

export default function Expenses() {
  const [expenses, setExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem("mockTransactions");
      const transactions = saved ? JSON.parse(saved) : mockTransactions;
      return transactions.filter((item) => item.type === "Expense");
    } catch {
      return mockTransactions.filter((item) => item.type === "Expense");
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    description: "",
    category: "Supplies",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
    status: "Completed",
  });

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  // Keep the shared transaction data synchronized with Accounting.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("mockTransactions");
      const allTransactions = saved ? JSON.parse(saved) : mockTransactions;
      const otherTransactions = allTransactions.filter(
        (item) => item.type !== "Expense",
      );

      localStorage.setItem(
        "mockTransactions",
        JSON.stringify([...otherTransactions, ...expenses]),
      );
    } catch (error) {
      console.error("Unable to save expenses:", error);
    }
  }, [expenses]);

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0,
  );

  const completedExpenses = expenses.filter(
    (expense) => expense.status === "Completed",
  ).length;

  const pendingExpenses = expenses.filter(
    (expense) => expense.status === "Pending",
  ).length;

  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const query = search.toLowerCase();

      const matchesSearch =
        expense.description.toLowerCase().includes(query) ||
        expense.id.toLowerCase().includes(query) ||
        expense.category.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || expense.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [expenses, search, statusFilter]);

  const addExpense = (event) => {
    event.preventDefault();

    const expense = {
      id: `TXN${Date.now().toString().slice(-7)}`,
      description: form.description.trim(),
      category: form.category,
      type: "Expense",
      amount: Number(form.amount),
      date: form.date,
      status: form.status,
      organizationId: "org1",
    };

    setExpenses((current) => [expense, ...current]);

    setForm({
      description: "",
      category: "Supplies",
      amount: "",
      date: new Date().toISOString().slice(0, 10),
      status: "Completed",
    });

    setShowForm(false);
  };

  return (
    <section className="expenses-page">
      <div className="expenses-heading">
        <div>
          <h1>Expenses</h1>
          <p>Record and track your business expenses.</p>
        </div>

        <button
          className="expense-primary-btn"
          onClick={() => setShowForm(true)}
        >
          + Add Expense
        </button>
      </div>

      <div className="expenses-stats">
        <div className="expense-stat">
          <span>Total Expenses</span>
          <strong>{formatCurrency(totalExpenses)}</strong>
        </div>

        <div className="expense-stat">
          <span>Total Records</span>
          <strong>{expenses.length}</strong>
        </div>

        <div className="expense-stat">
          <span>Completed</span>
          <strong>{completedExpenses}</strong>
        </div>

        <div className="expense-stat">
          <span>Pending</span>
          <strong>{pendingExpenses}</strong>
        </div>
      </div>

      <div className="expenses-panel">
        <div className="expenses-toolbar">
          <input
            type="search"
            placeholder="Search expenses..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <div className="expenses-table-wrapper">
          <table className="expenses-table">
            <thead>
              <tr>
                <th>Expense ID</th>
                <th>Description</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredExpenses.map((expense) => (
                <tr key={expense.id}>
                  <td className="expense-id">{expense.id}</td>
                  <td>{expense.description}</td>
                  <td>{expense.category}</td>
                  <td>{expense.date}</td>
                  <td className="expense-amount">
                    {formatCurrency(expense.amount)}
                  </td>
                  <td>
                    <span
                      className={`expense-status ${expense.status.toLowerCase()}`}
                    >
                      {expense.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredExpenses.length === 0 && (
                <tr>
                  <td colSpan="6" className="expenses-empty">
                    No expenses found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="expense-modal-backdrop">
          <form className="expense-form" onSubmit={addExpense}>
            <h2>Add Expense</h2>

            <label>
              Description
              <input
                required
                maxLength={100}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                placeholder="e.g. Electricity bill"
              />
            </label>

            <label>
              Category
              <select
                value={form.category}
                onChange={(event) =>
                  setForm({ ...form, category: event.target.value })
                }
              >
                {[
                  "Rent",
                  "Supplies",
                  "Software",
                  "Utilities",
                  "Salary",
                  "Travel",
                  "Maintenance",
                  "Other",
                ].map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Amount (₹)
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={(event) =>
                  setForm({ ...form, amount: event.target.value })
                }
                placeholder="Enter amount"
              />
            </label>

            <label>
              Date
              <input
                required
                type="date"
                value={form.date}
                onChange={(event) =>
                  setForm({ ...form, date: event.target.value })
                }
              />
            </label>

            <label>
              Status
              <select
                value={form.status}
                onChange={(event) =>
                  setForm({ ...form, status: event.target.value })
                }
              >
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
              </select>
            </label>

            <div className="expense-form-actions">
              <button
                type="button"
                className="expense-cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button type="submit" className="expense-primary-btn">
                Save Expense
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}