import { useEffect, useMemo, useState } from "react";
import { mockInvoices } from "../data/mockData";
import "./Invoices.css";

export default function Invoices() {
  const [invoices, setInvoices] = useState(() => {
    try {
      const saved = localStorage.getItem("mockInvoices");
      return saved ? JSON.parse(saved) : mockInvoices;
    } catch {
      return mockInvoices;
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    client: "",
    amount: "",
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: "",
    status: "Pending",
  });

  useEffect(() => {
    localStorage.setItem("mockInvoices", JSON.stringify(invoices));
  }, [invoices]);

  const today = new Date().toISOString().slice(0, 10);

  const getStatus = (invoice) => {
    if (invoice.status === "Paid") return "Paid";
    if (invoice.dueDate < today) return "Overdue";
    return "Pending";
  };

  const paidInvoices = invoices.filter(
    (invoice) => getStatus(invoice) === "Paid",
  ).length;

  const pendingInvoices = invoices.filter(
    (invoice) => getStatus(invoice) === "Pending",
  ).length;

  const overdueInvoices = invoices.filter(
    (invoice) => getStatus(invoice) === "Overdue",
  ).length;

  const filteredInvoices = useMemo(() => {
    return invoices.filter((invoice) => {
      const query = search.toLowerCase();

      const matchesSearch =
        invoice.id.toLowerCase().includes(query) ||
        invoice.client.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || getStatus(invoice) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [invoices, search, statusFilter, today]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  const createInvoice = (event) => {
    event.preventDefault();

    if (form.dueDate < form.issueDate) {
      alert("Due date cannot be earlier than the issue date.");
      return;
    }

    const invoice = {
      ...form,
      id: `INV-${Date.now().toString().slice(-6)}`,
      amount: Number(form.amount),
      organizationId: "org1",
    };

    setInvoices((current) => [invoice, ...current]);
    setShowForm(false);
    setForm({
      client: "",
      amount: "",
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: "",
      status: "Pending",
    });
  };

  const markAsPaid = (invoiceId) => {
    setInvoices((current) =>
      current.map((invoice) =>
        invoice.id === invoiceId
          ? { ...invoice, status: "Paid" }
          : invoice,
      ),
    );
  };

  return (
    <section className="invoices-page">
      <div className="invoices-heading">
        <div>
          <h1>Invoices</h1>
          <p>Create and track customer invoices and payments.</p>
        </div>

        <button
          className="invoice-primary-btn"
          onClick={() => setShowForm(true)}
        >
          + Create Invoice
        </button>
      </div>

      <div className="invoice-stats">
        <div className="invoice-stat">
          <span>Total Invoices</span>
          <strong>{invoices.length}</strong>
        </div>
        <div className="invoice-stat">
          <span>Paid</span>
          <strong>{paidInvoices}</strong>
        </div>
        <div className="invoice-stat">
          <span>Pending</span>
          <strong>{pendingInvoices}</strong>
        </div>
        <div className="invoice-stat">
          <span>Overdue</span>
          <strong>{overdueInvoices}</strong>
        </div>
      </div>

      <div className="invoice-panel">
        <div className="invoice-toolbar">
          <input
            type="search"
            placeholder="Search invoice ID or client..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>

        <div className="invoice-table-wrapper">
          <table className="invoice-table">
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Client</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredInvoices.map((invoice) => {
                const status = getStatus(invoice);

                return (
                  <tr key={invoice.id}>
                    <td className="invoice-id">{invoice.id}</td>
                    <td>{invoice.client}</td>
                    <td>{invoice.issueDate}</td>
                    <td>{invoice.dueDate}</td>
                    <td>{formatCurrency(invoice.amount)}</td>
                    <td>
                      <span
                        className={`invoice-status ${status.toLowerCase()}`}
                      >
                        {status}
                      </span>
                    </td>
                    <td>
                      {status !== "Paid" && (
                        <button
                          className="invoice-action-btn"
                          onClick={() => markAsPaid(invoice.id)}
                        >
                          Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan="7" className="invoice-empty">
                    No invoices found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="invoice-modal-backdrop">
          <form className="invoice-form" onSubmit={createInvoice}>
            <h2>Create Invoice</h2>

            <label>
              Client Name
              <input
                required
                maxLength={100}
                value={form.client}
                onChange={(event) =>
                  setForm({ ...form, client: event.target.value })
                }
                placeholder="Enter client name"
              />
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
                placeholder="Enter invoice amount"
              />
            </label>

            <label>
              Issue Date
              <input
                required
                type="date"
                value={form.issueDate}
                onChange={(event) =>
                  setForm({ ...form, issueDate: event.target.value })
                }
              />
            </label>

            <label>
              Due Date
              <input
                required
                type="date"
                min={form.issueDate}
                value={form.dueDate}
                onChange={(event) =>
                  setForm({ ...form, dueDate: event.target.value })
                }
              />
            </label>

            <div className="invoice-form-actions">
              <button
                type="button"
                className="invoice-cancel-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="invoice-primary-btn">
                Save Invoice
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}