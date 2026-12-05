import { useEffect, useMemo, useState } from "react";
import { mockTransactions } from "../data/mockData";
import "./Accounting.css";

export default function Accounting() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("mockTransactions");
      return saved ? JSON.parse(saved) : mockTransactions;
    } catch {
      return mockTransactions;
    }
  });

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    description: "",
    category: "Sales",
    type: "Income",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
    status: "Completed",
  });

  useEffect(() => {
    localStorage.setItem("mockTransactions", JSON.stringify(transactions));
  }, [transactions]);

  const totalIncome = transactions
    .filter((t) => t.type === "Income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "Expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const netProfit = totalIncome - totalExpenses;

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchesSearch =
        t.description.toLowerCase().includes(search.toLowerCase()) ||
        t.id.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase());

      const matchesType = typeFilter === "All" || t.type === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [transactions, search, typeFilter]);

  const addTransaction = (event) => {
    event.preventDefault();

    const transaction = {
      ...form,
      id: `TXN${Date.now().toString().slice(-7)}`,
      amount: Number(form.amount),
      organizationId: "org1",
    };

    setTransactions((current) => [transaction, ...current]);
    setShowForm(false);
    setForm({
      description: "",
      category: "Sales",
      type: "Income",
      amount: "",
      date: new Date().toISOString().slice(0, 10),
      status: "Completed",
    });
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <section className="accounting-page">
      <div className="accounting-heading">
        <div>
          <h1>Accounting</h1>
          <p>Track income, expenses, and business performance.</p>
        </div>

        <button
          className="accounting-primary-btn"
          onClick={() => setShowForm(true)}
        >
          + Add Transaction
        </button>
      </div>

      <div className="accounting-stats">
        <div className="accounting-stat">
          <span>Total Income</span>
          <strong>{formatCurrency(totalIncome)}</strong>
          <small>All recorded income</small>
        </div>

        <div className="accounting-stat">
          <span>Total Expenses</span>
          <strong>{formatCurrency(totalExpenses)}</strong>
          <small>All recorded expenses</small>
        </div>

        <div className="accounting-stat">
          <span>Net Profit</span>
          <strong className={netProfit < 0 ? "negative-value" : ""}>
            {formatCurrency(netProfit)}
          </strong>
          <small>Income minus expenses</small>
        </div>

        <div className="accounting-stat">
          <span>Transactions</span>
          <strong>{transactions.length}</strong>
          <small>All recorded entries</small>
        </div>
      </div>

      <div className="accounting-panel">
        <div className="accounting-panel-heading">
          <div>
            <h2>Recent Transactions</h2>
            <p>Review and filter your financial records.</p>
          </div>
        </div>

        <div className="accounting-toolbar">
          <input
            type="search"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All Types</option>
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
          </select>
        </div>

        <div className="accounting-table-wrapper">
          <table className="accounting-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Category</th>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>
                    <strong>{transaction.description}</strong>
                    <small>{transaction.id}</small>
                  </td>
                  <td>{transaction.category}</td>
                  <td>{transaction.date}</td>
                  <td>
                    <span
                      className={`transaction-type ${transaction.type.toLowerCase()}`}
                    >
                      {transaction.type}
                    </span>
                  </td>
                  <td
                    className={
                      transaction.type === "Income"
                        ? "income-amount"
                        : "expense-amount"
                    }
                  >
                    {transaction.type === "Income" ? "+" : "−"}
                    {formatCurrency(transaction.amount)}
                  </td>
                  <td>
                    <span
                      className={`transaction-status ${transaction.status.toLowerCase()}`}
                    >
                      {transaction.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="6" className="accounting-empty">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="accounting-modal-backdrop">
          <form className="accounting-form" onSubmit={addTransaction}>
            <h2>Add Transaction</h2>

            <label>
              Description
              <input
                required
                maxLength={100}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="e.g. Client payment"
              />
            </label>

            <label>
              Category
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                {[
                  "Sales",
                  "Services",
                  "Rent",
                  "Software",
                  "Supplies",
                  "Utilities",
                  "Salary",
                  "Other",
                ].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Transaction Type
              <select
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value })
                }
              >
                <option value="Income">Income</option>
                <option value="Expense">Expense</option>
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
                onChange={(e) =>
                  setForm({ ...form, amount: e.target.value })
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
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </label>

            <label>
              Status
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
              </select>
            </label>

            <div className="accounting-form-actions">
              <button
                type="button"
                className="accounting-cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="accounting-primary-btn">
                Save Transaction
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}