
import { useEffect, useMemo, useState } from "react";
import "./Attendance.css";

const STORAGE_KEY = "mockAttendance";

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const getMockRecords = () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayString = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;

  return [
    {
      id: "ATT-001",
      employee: "Priya Sharma",
      employeeId: "EMP-001",
      date: today(),
      checkIn: "09:05",
      checkOut: "",
      status: "Present",
      organizationId: "org1",
    },
    {
      id: "ATT-002",
      employee: "Rahul Patel",
      employeeId: "EMP-002",
      date: today(),
      checkIn: "09:20",
      checkOut: "",
      status: "Late",
      organizationId: "org1",
    },
    {
      id: "ATT-003",
      employee: "Neha Joshi",
      employeeId: "EMP-003",
      date: today(),
      checkIn: "",
      checkOut: "",
      status: "Absent",
      organizationId: "org1",
    },
    {
      id: "ATT-004",
      employee: "Amit Shah",
      employeeId: "EMP-004",
      date: yesterdayString,
      checkIn: "09:00",
      checkOut: "17:30",
      status: "Present",
      organizationId: "org1",
    },
    {
      id: "ATT-005",
      employee: "Kavya Mehta",
      employeeId: "EMP-005",
      date: yesterdayString,
      checkIn: "",
      checkOut: "",
      status: "On Leave",
      organizationId: "org1",
    },
  ];
};

function calculateHours(checkIn, checkOut) {
  if (!checkIn || !checkOut) return "—";

  const [inHours, inMinutes] = checkIn.split(":").map(Number);
  const [outHours, outMinutes] = checkOut.split(":").map(Number);

  const minutes =
    outHours * 60 + outMinutes - (inHours * 60 + inMinutes);

  if (minutes < 0) return "—";

  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export default function Attendance() {
  const [records, setRecords] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : getMockRecords();
    } catch {
      return getMockRecords();
    }
  });

  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState(today());
  const [dateTo, setDateTo] = useState(today());
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const matchesSearch =
        `${record.employee} ${record.employeeId}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFrom = !dateFrom || record.date >= dateFrom;
      const matchesTo = !dateTo || record.date <= dateTo;
      const matchesStatus =
        statusFilter === "All" || record.status === statusFilter;

      return (
        matchesSearch &&
        matchesFrom &&
        matchesTo &&
        matchesStatus
      );
    });
  }, [records, search, dateFrom, dateTo, statusFilter]);

  const todayRecords = records.filter(
    (record) => record.date === today()
  );

  const presentCount = todayRecords.filter(
    (record) => ["Present", "Late"].includes(record.status)
  ).length;

  function updateRecord(id, updates) {
    setRecords((current) =>
      current.map((record) =>
        record.id === id ? { ...record, ...updates } : record
      )
    );
  }

  function checkIn(record) {
    if (record.checkIn) return;

    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    updateRecord(record.id, {
      checkIn: time,
      status: time > "09:15" ? "Late" : "Present",
    });
  }

  function checkOut(record) {
    if (!record.checkIn || record.checkOut) return;

    if (record.date !== today()) {
      alert("Check-out is available only for today's records.");
      return;
    }

    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    if (time < record.checkIn) {
      alert("Check-out time cannot be earlier than check-in.");
      return;
    }

    updateRecord(record.id, { checkOut: time });
  }

  function resetFilters() {
    setSearch("");
    setDateFrom("");
    setDateTo("");
    setStatusFilter("All");
  }

  return (
    <div className="attendance-page">
      <div className="attendance-header">
        <div>
          <h1>Attendance</h1>
          <p>Monitor employee attendance and working hours.</p>
        </div>
        <span className="attendance-date">{today()}</span>
      </div>

      <div className="attendance-stats">
        <div className="attendance-stat-card">
          <span>Total Employees</span>
          <h2>5</h2>
          <p>Sample employee records</p>
        </div>

        <div className="attendance-stat-card">
          <span>Present Today</span>
          <h2>{presentCount}</h2>
          <p>Present and late arrivals</p>
        </div>

        <div className="attendance-stat-card">
          <span>Absent Today</span>
          <h2>
            {todayRecords.filter((r) => r.status === "Absent").length}
          </h2>
          <p>Today's records</p>
        </div>

        <div className="attendance-stat-card">
          <span>On Leave</span>
          <h2>
            {todayRecords.filter((r) => r.status === "On Leave").length}
          </h2>
          <p>Today's records</p>
        </div>
      </div>

      <section className="attendance-records">
        <div className="attendance-records-header">
          <div>
            <h2>Employee Attendance</h2>
            <p>View and manage daily check-in and check-out records.</p>
          </div>
        </div>

        <div className="attendance-filters">
          <input
            type="search"
            placeholder="Search employee or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="attendance-date-filter">
            <label htmlFor="dateFrom">From</label>
            <input
              id="dateFrom"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>

          <div className="attendance-date-filter">
            <label htmlFor="dateTo">To</label>
            <input
              id="dateTo"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter by attendance status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="Absent">Absent</option>
            <option value="On Leave">On Leave</option>
          </select>

          <button
            type="button"
            className="attendance-reset-btn"
            onClick={resetFilters}
          >
            Reset
          </button>
        </div>

        <div className="attendance-table-wrapper">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Working Hours</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id}>
                  <td>
                    <div className="attendance-employee">
                      <strong>{record.employee}</strong>
                      <span>{record.employeeId}</span>
                    </div>
                  </td>

                  <td>{record.date}</td>
                  <td>{record.checkIn || "—"}</td>
                  <td>{record.checkOut || "—"}</td>
                  <td>
                    {calculateHours(record.checkIn, record.checkOut)}
                  </td>

                  <td>
                    <span
                      className={`attendance-badge ${record.status
                        .toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      {record.status}
                    </span>
                  </td>

                  <td>
                    <div className="attendance-row-actions">
                      <button
                        type="button"
                        disabled={
                          Boolean(record.checkIn) ||
                          record.date !== today() ||
                          record.status === "Absent" ||
                          record.status === "On Leave"
                        }
                        onClick={() => checkIn(record)}
                      >
                        Check In
                      </button>

                      <button
                        type="button"
                        className="checkout-btn"
                        disabled={
                          !record.checkIn ||
                          Boolean(record.checkOut) ||
                          record.date !== today()
                        }
                        onClick={() => checkOut(record)}
                      >
                        Check Out
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan="7" className="attendance-empty">
                    No attendance records match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="attendance-table-footer">
          Showing {filteredRecords.length} of {records.length} records
        </div>
      </section>
    </div>
  );
}
