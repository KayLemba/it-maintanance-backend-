// src/App.jsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  PieChart, Pie, Cell,
  BarChart, Bar,
  XAxis, YAxis, Tooltip,
  ResponsiveContainer
} from "recharts";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "./styles.css";
import Login from "./Login";
import { recordsApi, checklistApi, authApi, getToken, clearToken } from "./api";

const checklistDefault = [
  { task: "Check physical condition (no cracks, damage, loose parts)", done: false, category: "General Equipment Inspection" },
  { task: "Ensure all cables are properly connected and labeled", done: false, category: "General Equipment Inspection" },
  { task: "Verify proper ventilation (no blocked air vents)", done: false, category: "General Equipment Inspection" },
  { task: "Clean dust from devices (external surfaces)", done: false, category: "General Equipment Inspection" },
  { task: "Boot-up and shutdown functioning properly", done: false, category: "Computers & Laptops" },
  { task: "Check system performance (speed, freezing issues)", done: false, category: "Computers & Laptops" },
  { task: "Update operating system and drivers", done: false, category: "Computers & Laptops" },
  { task: "Run antivirus scan", done: false, category: "Computers & Laptops" },
  { task: "Check storage space (minimum 20% free)", done: false, category: "Computers & Laptops" },
  { task: "Clean keyboard, screen, and ports", done: false, category: "Computers & Laptops" },
  { task: "Verify backup is working", done: false, category: "Computers & Laptops" },
  { task: "Check server uptime and performance", done: false, category: "Servers" },
  { task: "Monitor CPU, RAM, and disk usage", done: false, category: "Servers" },
  { task: "Verify backups completed successfully", done: false, category: "Servers" },
  { task: "Check logs for errors or warnings", done: false, category: "Servers" },
  { task: "Ensure cooling systems are working", done: false, category: "Servers" },
  { task: "Test failover systems (if applicable)", done: false, category: "Servers" },
  { task: "Check internet connectivity and speed", done: false, category: "Networking Equipment" },
  { task: "Inspect cables and ports", done: false, category: "Networking Equipment" },
  { task: "Verify network uptime", done: false, category: "Networking Equipment" },
  { task: "Check firmware updates", done: false, category: "Networking Equipment" },
  { task: "Monitor unusual traffic or security threats", done: false, category: "Networking Equipment" },
  { task: "Restart devices if needed (scheduled)", done: false, category: "Networking Equipment" },
  { task: "Check print quality", done: false, category: "Printers & Scanners" },
  { task: "Refill ink/toner if low", done: false, category: "Printers & Scanners" },
  { task: "Clear paper jams", done: false, category: "Printers & Scanners" },
  { task: "Clean rollers and trays", done: false, category: "Printers & Scanners" },
  { task: "Test scanning functionality", done: false, category: "Printers & Scanners" },
  { task: "Check battery health/status", done: false, category: "UPS & Power Equipment" },
  { task: "Test backup power functionality", done: false, category: "UPS & Power Equipment" },
  { task: "Ensure no overload conditions", done: false, category: "UPS & Power Equipment" },
  { task: "Inspect power cables and sockets", done: false, category: "UPS & Power Equipment" },
  { task: "Ensure antivirus is updated", done: false, category: "Software & Security" },
  { task: "Apply system patches and updates", done: false, category: "Software & Security" },
  { task: "Check user access controls", done: false, category: "Software & Security" },
  { task: "Verify firewall status", done: false, category: "Software & Security" },
  { task: "Review security logs", done: false, category: "Software & Security" },
  { task: "Perform scheduled backups", done: false, category: "Backup & Data Management" },
  { task: "Test data restoration", done: false, category: "Backup & Data Management" },
  { task: "Verify backup storage (external/cloud)", done: false, category: "Backup & Data Management" },
  { task: "Check backup logs for errors", done: false, category: "Backup & Data Management" },
  { task: "Update asset register", done: false, category: "Inventory & Asset Tracking" },
  { task: "Verify serial numbers and tags", done: false, category: "Inventory & Asset Tracking" },
  { task: "Track equipment allocation", done: false, category: "Inventory & Asset Tracking" },
  { task: "Identify faulty or unused equipment", done: false, category: "Inventory & Asset Tracking" },
  { task: "Ensure room temperature is optimal", done: false, category: "Environmental Checks" },
  { task: "Check air conditioning functionality", done: false, category: "Environmental Checks" },
  { task: "Confirm dust-free environment", done: false, category: "Environmental Checks" },
  { task: "Verify proper lighting and humidity levels", done: false, category: "Environmental Checks" },
  { task: "Identify the problem (user explanation or system alert)", done: false, category: "Initial Issue Assessment" },
  { task: "Ask key questions (When did it start? Any changes made?)", done: false, category: "Initial Issue Assessment" },
  { task: "Check if issue is hardware or software related", done: false, category: "Initial Issue Assessment" },
  { task: "Replicate the issue (if possible)", done: false, category: "Initial Issue Assessment" },
  { task: "Record error messages/screenshots", done: false, category: "Initial Issue Assessment" },
  { task: "Restart the computer/device", done: false, category: "Basic Troubleshooting" },
  { task: "Check power supply and cables", done: false, category: "Basic Troubleshooting" },
  { task: "Verify network connection", done: false, category: "Basic Troubleshooting" },
  { task: "Close/reopen affected application", done: false, category: "Basic Troubleshooting" },
  { task: "Test with another user account (if applicable)", done: false, category: "Basic Troubleshooting" },
  { task: "Confirm issue is resolved", done: false, category: "Resolution & Testing" },
  { task: "Test all related functions", done: false, category: "Resolution & Testing" },
  { task: "Get user confirmation", done: false, category: "Resolution & Testing" },
  { task: "Monitor system for stability", done: false, category: "Resolution & Testing" },
  { task: "Record issue details and root cause", done: false, category: "Documentation & Reporting" },
  { task: "Document steps taken to resolve", done: false, category: "Documentation & Reporting" },
  { task: "Update ticketing system/logbook", done: false, category: "Documentation & Reporting" },
  { task: "Note recurring issues for future prevention", done: false, category: "Documentation & Reporting" },
  { task: "Escalate unresolved issues to higher-level support/vendor", done: false, category: "Escalation Procedure" },
  { task: "Provide full documentation and logs", done: false, category: "Escalation Procedure" },
  { task: "Track escalation status", done: false, category: "Escalation Procedure" },
  { task: "Apply updates or patches", done: false, category: "Preventive Actions After Fix" },
  { task: "Educate user (if issue was user-related)", done: false, category: "Preventive Actions After Fix" },
  { task: "Schedule regular maintenance", done: false, category: "Preventive Actions After Fix" },
  { task: "Replace aging or failing equipment", done: false, category: "Preventive Actions After Fix" },
];

const PIE_COLORS = ["#f59e0b", "#38bdf8", "#4ade80"];
const STATUS_COLORS = {
  Open:          { bg: "#fef3c7", text: "#92400e", dot: "#f59e0b" },
  "In Progress": { bg: "#e0f2fe", text: "#0c4a6e", dot: "#38bdf8" },
  Closed:        { bg: "#dcfce7", text: "#14532d", dot: "#4ade80" },
};
const PRIORITY_COLORS = {
  Low:    { bg: "#f0fdf4", text: "#15803d" },
  Medium: { bg: "#fefce8", text: "#a16207" },
  High:   { bg: "#fff1f2", text: "#be123c" },
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="recharts-tooltip">
      <strong>{payload[0].name}</strong>: {payload[0].value}
    </div>
  );
};

const KpiSectionLabel = ({ children }) => (
  <div className="kpi-section-label">
    <span className="kpi-section-label__line" />
    {children}
  </div>
);

const EMPTY_FORM = {
  date: "", serialNumber: "", equipmentId: "", issue: "",
  status: "Open", priority: "Medium", assignedTo: "", fixed: "Not Fixed", comment: ""
};

export default function App() {
  // ── Auth state ────────────────────────────────────────────────────────────
  const [currentUser, setCurrentUser] = useState(null);
  const [authReady,   setAuthReady]   = useState(false);

  // ── Data state ────────────────────────────────────────────────────────────
  const [records,   setRecords]   = useState([]);
  const [checklist, setChecklist] = useState(checklistDefault);
  const [loading,   setLoading]   = useState(false);

  // ── UI state ──────────────────────────────────────────────────────────────
  const [dark,         setDark]         = useState(() => localStorage.getItem("it_dark") !== "false");
  const [activeTab,    setActiveTab]    = useState("dashboard");
  const [form,         setForm]         = useState(EMPTY_FORM);
  const [editingId,    setEditingId]    = useState(null);
  const [searchTerm,   setSearchTerm]   = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [toast,        setToast]        = useState(null);

  useEffect(() => { localStorage.setItem("it_dark", dark); }, [dark]);

  // ── On mount: check for existing JWT token ────────────────────────────────
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setAuthReady(true);
      return;
    }
    authApi.me()
      .then(user => { setCurrentUser(user); setAuthReady(true); })
      .catch(() => { clearToken(); setAuthReady(true); });
  }, []);

  // ── Load data once user is authenticated ──────────────────────────────────
  const loadData = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const [recs, items] = await Promise.all([
        recordsApi.getAll(),
        checklistApi.get(),
      ]);
      setRecords(recs);
      setChecklist(items);
    } catch (err) {
      showToast("Failed to load data: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => { loadData(); }, [loadData]);

  // ── Helpers ───────────────────────────────────────────────────────────────
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    clearToken();
    setCurrentUser(null);
    setRecords([]);
    setChecklist(checklistDefault);
    setActiveTab("dashboard");
  };

  const saveRecord = async () => {
    if (!form.issue.trim()) { showToast("Issue description is required.", "error"); return; }
    try {
      if (editingId) {
        const updated = await recordsApi.update(editingId, form);
        setRecords(records.map(r => r.id === editingId ? updated : r));
        setEditingId(null);
        showToast("Record updated successfully.");
      } else {
        const created = await recordsApi.create(form);
        setRecords(prev => [created, ...prev]);
        showToast("Record added successfully.");
      }
      setForm(EMPTY_FORM);
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const getSLA = (r) => {
    if (!r.createdAt) return "—";
    const mins = Math.floor((new Date(r.closedAt || Date.now()) - new Date(r.createdAt)) / 60000);
    if (mins < 60)   return `${mins}m`;
    if (mins < 1440) return `${Math.floor(mins / 60)}h ${mins % 60}m`;
    return `${Math.floor(mins / 1440)}d ${Math.floor((mins % 1440) / 60)}h`;
  };

  const stats = useMemo(() => ({
    total:        records.length,
    open:         records.filter(r => r.status === "Open").length,
    closed:       records.filter(r => r.status === "Closed").length,
    progress:     records.filter(r => r.status === "In Progress").length,
    fixed:        records.filter(r => r.fixed === "Fixed").length,
    notFixed:     records.filter(r => r.fixed === "Not Fixed").length,
    highPriority: records.filter(r => r.priority === "High").length,
  }), [records]);

  const pieData = [
    { name: "Open",        value: stats.open },
    { name: "In Progress", value: stats.progress },
    { name: "Closed",      value: stats.closed },
  ];
  const barData = [
    { name: "Fixed",     value: stats.fixed },
    { name: "Not Fixed", value: stats.notFixed },
  ];

  const filteredRecords = useMemo(() => records.filter(r => {
    const q = searchTerm.toLowerCase();
    const matchSearch = !q || [r.serialNumber, r.equipmentId, r.assignedTo].some(v => v?.toLowerCase().includes(q));
    return matchSearch && (filterStatus === "All" || r.status === filterStatus);
  }), [records, searchTerm, filterStatus]);

  const exportCSV = () => {
    const headers = ["Date", "Serial Number", "Equipment ID", "Issue", "Status", "Priority", "Assigned To", "Fixed", "Comment", "SLA"];
    const rows = records.map(r =>
      [r.date, r.serialNumber, r.equipmentId, r.issue, r.status, r.priority, r.assignedTo, r.fixed, r.comment, getSLA(r)]
        .map(v => `"${v ?? ""}"`).join(",")
    );
    const blob = new Blob([[headers.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "it_tracker.csv"; a.click();
    showToast("CSV exported successfully.");
  };

  const highlight = (text, query) => {
    if (!query || !text) return text || "—";
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return <>{text.slice(0, idx)}<mark>{text.slice(idx, idx + query.length)}</mark>{text.slice(idx + query.length)}</>;
  };

  const toggleChecklist = async (i) => {
    const updated = [...checklist];
    updated[i] = { ...updated[i], done: !updated[i].done };
    setChecklist(updated);
    try { await checklistApi.save(updated); }
    catch (err) { showToast("Failed to save checklist", "error"); }
  };

  const checklistProgress   = checklist.length ? Math.round((checklist.filter(i => i.done).length / checklist.length) * 100) : 0;
  const checklistCategories = [...new Set(checklist.map(i => i.category || "General"))];

  const kpi = useMemo(() => {
    const total      = records.length;
    const open       = records.filter(r => r.status === "Open").length;
    const inProgress = records.filter(r => r.status === "In Progress").length;
    const closed     = records.filter(r => r.status === "Closed").length;
    const fixed      = records.filter(r => r.fixed === "Fixed").length;
    const highPriority = records.filter(r => r.priority === "High").length;
    const medPriority  = records.filter(r => r.priority === "Medium").length;
    const lowPriority  = records.filter(r => r.priority === "Low").length;

    const closedRecs = records.filter(r => r.closedAt && r.createdAt);
    const avgMins = closedRecs.length
      ? Math.round(closedRecs.reduce((s, r) => s + Math.floor((new Date(r.closedAt) - new Date(r.createdAt)) / 60000), 0) / closedRecs.length)
      : 0;
    const fmtAvg = avgMins >= 1440 ? `${Math.floor(avgMins / 1440)}d ${Math.floor((avgMins % 1440) / 60)}h`
                 : avgMins >= 60   ? `${Math.floor(avgMins / 60)}h ${avgMins % 60}m`
                 : `${avgMins}m`;

    const resolutionRate = total > 0 ? Math.round((fixed / total) * 100) : 0;
    const closureRate    = total > 0 ? Math.round((closed / total) * 100) : 0;

    const assigneeCounts = {};
    records.forEach(r => { if (r.assignedTo) assigneeCounts[r.assignedTo] = (assigneeCounts[r.assignedTo] || 0) + 1; });
    const topAssignees = Object.entries(assigneeCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    const equipCounts = {};
    records.forEach(r => { if (r.equipmentId) equipCounts[r.equipmentId] = (equipCounts[r.equipmentId] || 0) + 1; });
    const topEquipment = Object.entries(equipCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    const clTotal = checklist.length;
    const clDone  = checklist.filter(i => i.done).length;
    const clRate  = clTotal > 0 ? Math.round((clDone / clTotal) * 100) : 0;
    const catProgress = checklistCategories.map(cat => {
      const items = checklist.filter(i => (i.category || "General") === cat);
      const done  = items.filter(i => i.done).length;
      return { cat, done, total: items.length, pct: Math.round((done / items.length) * 100) };
    });

    return {
      total, open, inProgress, closed, fixed, highPriority, medPriority, lowPriority,
      resolutionRate, closureRate, fmtAvg, topAssignees, topEquipment,
      clTotal, clDone, clRate, catProgress
    };
  }, [records, checklist, checklistCategories]);

  const kpiRef = useRef(null);

  const exportPDF = async () => {
    const el = kpiRef.current;
    if (!el) return;
    showToast("Generating PDF…");
    try {
      const canvas  = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        backgroundColor: dark ? "#0a0f1e" : "#f0f4f8",
        logging: false,
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf     = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW   = pdf.internal.pageSize.getWidth();
      const pageH   = pdf.internal.pageSize.getHeight();
      const imgH    = (canvas.height * pageW) / canvas.width;
      let y = 0;
      while (y < imgH) {
        if (y > 0) pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, -y, pageW, imgH);
        y += pageH;
      }
      pdf.save("IT_KPI_Report.pdf");
      showToast("PDF downloaded successfully.");
    } catch (err) {
      console.error(err);
      showToast("PDF generation failed.", "error");
    }
  };

  const isViewer = currentUser?.role === "viewer";

  const navItems = [
    { id: "dashboard", icon: "◈", label: "Dashboard" },
    { id: "records",   icon: "⊞", label: "Records" },
    { id: "checklist", icon: "◻", label: "Checklist" },
    { id: "kpi",       icon: "▦", label: "KPI Report" },
  ];

  // ── Auth guards ───────────────────────────────────────────────────────────
  if (!authReady) return null;
  if (!currentUser) return <Login onLogin={handleLogin} />;

  if (loading && records.length === 0) {
    return (
      <div className="app" data-theme={dark ? "dark" : "light"}
        style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <div style={{ textAlign: "center", color: "var(--text-secondary)" }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>⟳</div>
          Loading your data…
        </div>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="app" data-theme={dark ? "dark" : "light"}>
      <div className="app-bg-overlay" />

      {toast && (
        <div className={`toast toast--${toast.type}`}>
          {toast.type === "error" ? "✕ " : "✓ "}{toast.msg}
        </div>
      )}

      {/* ── SIDEBAR ── */}
      <aside className="sidebar">
        <div className="sidebar__brand">
          <div className="sidebar__brand-tag">IT Operations</div>
          <div className="sidebar__brand-name">Maintenance<br />Tracker</div>
          <div className="sidebar__brand-date">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
          </div>
          <div style={{ marginTop: 8, fontSize: 11, color: "var(--accent)", fontWeight: 600 }}>
            {currentUser.name || currentUser.email}
            {currentUser.role === "admin" && (
              <span style={{ marginLeft: 6, background: "var(--accent)", color: "#fff", borderRadius: 4, padding: "1px 6px", fontSize: 10 }}>
                ADMIN
              </span>
            )}
          </div>
        </div>

        <nav className="sidebar__nav">
          {navItems.map(item => (
            <button key={item.id}
              className={`nav-btn${activeTab === item.id ? " nav-btn--active" : ""}`}
              onClick={() => setActiveTab(item.id)}>
              <span className="nav-btn__icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar__stats">
          <div className="sidebar__stats-label">Quick Stats</div>
          {[
            { label: "Open",          val: stats.open,         color: "#f59e0b" },
            { label: "In Progress",   val: stats.progress,     color: "#38bdf8" },
            { label: "High Priority", val: stats.highPriority, color: "#ef4444" },
          ].map(s => (
            <div key={s.label} className="sidebar__stat-row">
              <span className="sidebar__stat-key">
                <span className="sidebar__stat-dot" style={{ background: s.color }} />
                {s.label}
              </span>
              <span className="sidebar__stat-val">{s.val}</span>
            </div>
          ))}

          <button className="theme-btn" onClick={() => setDark(!dark)}>
            {dark ? "🌤 Light Mode" : "🌙 Dark Mode"}
          </button>
          <button className="theme-btn" style={{ color: "var(--color-danger)", borderColor: "var(--color-danger)" }}
            onClick={handleLogout}>
            ⏻ Sign Out
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main className="main">

        {/* ── DASHBOARD ── */}
        {activeTab === "dashboard" && (
          <>
            <div className="page-header">
              <h1>Dashboard</h1>
              <p>Overview of all IT maintenance activity</p>
            </div>

            <div className="stat-grid-4">
              {[
                { label: "Total Records", val: stats.total,    icon: "⊞", color: "#6366f1" },
                { label: "Open Issues",   val: stats.open,     icon: "◉", color: "#f59e0b" },
                { label: "In Progress",   val: stats.progress, icon: "◑", color: "#38bdf8" },
                { label: "Closed",        val: stats.closed,   icon: "◎", color: "#4ade80" },
              ].map(c => (
                <div key={c.label} className="stat-card">
                  <div className="stat-card__watermark" style={{ color: c.color }}>{c.icon}</div>
                  <div className="stat-card__label">{c.label}</div>
                  <div className="stat-card__value" style={{ color: c.color }}>{c.val}</div>
                </div>
              ))}
            </div>

            <div className="charts-grid">
              <div className="card card--pad-lg">
                <div className="chart-card__title">Issue Status</div>
                <div className="chart-card__sub">Distribution by current status</div>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={80} innerRadius={45}>
                      {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="chart-legend">
                  {pieData.map((e, i) => (
                    <div key={e.name} className="chart-legend__item">
                      <span className="chart-legend__dot" style={{ background: PIE_COLORS[i] }} />
                      {e.name}: <strong>{e.value}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card card--pad-lg">
                <div className="chart-card__title">Resolution Rate</div>
                <div className="chart-card__sub">Fixed vs unresolved issues</div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={barData} barSize={40}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "var(--text-secondary)", fontSize: 13 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--text-secondary)", fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(99,102,241,0.08)" }} />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {barData.map((_, i) => <Cell key={i} fill={i === 0 ? "#4ade80" : "#f87171"} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="card card--pad-lg charts-grid--full">
                <div className="chart-card__title">Recent Activity</div>
                <div className="chart-card__sub">Last 5 records</div>
                {records.length === 0
                  ? <div className="empty-state">No records yet. Add one in the Records tab.</div>
                  : records.slice(0, 5).map(r => {
                      const sc = STATUS_COLORS[r.status] || {};
                      const pc = PRIORITY_COLORS[r.priority] || {};
                      return (
                        <div key={r.id} className="activity-row">
                          <span className="activity-row__dot" style={{ background: sc.dot || "#94a3b8" }} />
                          <span className="activity-row__issue">{r.issue}</span>
                          <span className="activity-row__equip">{r.equipmentId}</span>
                          <span className="badge" style={{ background: sc.bg, color: sc.text }}>{r.status}</span>
                          <span className="badge" style={{ background: pc.bg, color: pc.text }}>{r.priority}</span>
                          <span className="activity-row__sla">{getSLA(r)}</span>
                        </div>
                      );
                    })
                }
              </div>
            </div>
          </>
        )}

        {/* ── RECORDS ── */}
        {activeTab === "records" && (
          <>
            <div className="page-header">
              <h1>Records</h1>
              <p>Log and manage all IT maintenance issues</p>
            </div>

            {!isViewer && <div className="card card--pad-form" style={{ marginBottom: 24 }}>
              <div className="form-title">{editingId ? "✎ Edit Record" : "+ New Record"}</div>
              <div className="form-grid">
                {[
                  { key: "date",         type: "date", placeholder: "Date" },
                  { key: "serialNumber", type: "text", placeholder: "Serial Number" },
                  { key: "equipmentId",  type: "text", placeholder: "Equipment ID" },
                  { key: "issue",        type: "text", placeholder: "Issue Description *" },
                  { key: "assignedTo",   type: "text", placeholder: "Assigned To" },
                  { key: "comment",      type: "text", placeholder: "Comment / Notes" },
                ].map(f => (
                  <input key={f.key} className="form-input" type={f.type} placeholder={f.placeholder}
                    value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
                ))}
                {[
                  { key: "status",   options: ["Open", "In Progress", "Closed"] },
                  { key: "priority", options: ["Low", "Medium", "High"] },
                  { key: "fixed",    options: ["Fixed", "Not Fixed"] },
                ].map(sel => (
                  <select key={sel.key} className="form-select" value={form[sel.key]}
                    onChange={e => setForm({ ...form, [sel.key]: e.target.value })}>
                    {sel.options.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                ))}
              </div>
              <div className="form-actions">
                <button className={`btn ${editingId ? "btn--update" : "btn--save"}`} onClick={saveRecord}>
                  {editingId ? "✓ Update Record" : "+ Add Record"}
                </button>
                {editingId && <button className="btn btn--cancel" onClick={cancelEdit}>Cancel</button>}
                <button className="btn btn--export" onClick={exportCSV}>↓ Export CSV</button>
              </div>
            </div>}

            <div className="search-bar">
              <div className="search-bar__wrap">
                <input className="search-bar__input"
                  placeholder="🔍 Search by serial number, equipment ID, or assignee…"
                  value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                {searchTerm && <button className="search-bar__clear" onClick={() => setSearchTerm("")}>✕</button>}
              </div>
              {["All", "Open", "In Progress", "Closed"].map(s => (
                <button key={s} className={`filter-btn${filterStatus === s ? " filter-btn--active" : ""}`}
                  onClick={() => setFilterStatus(s)}>{s}</button>
              ))}
            </div>

            <div className="card card--overflow">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Date", "Serial", "Equip. ID", "Issue", "Status", "Priority", "Assigned", "Fixed", "Comment", "SLA", "Actions"].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.length === 0
                      ? <tr><td colSpan={11} className="td--secondary" style={{ padding: "32px 0", textAlign: "center" }}>No records found.</td></tr>
                      : filteredRecords.map((r, idx) => {
                          const sc = STATUS_COLORS[r.status] || {};
                          const pc = PRIORITY_COLORS[r.priority] || {};
                          const rowClass = r.priority === "High" ? "tr--high" : idx % 2 === 0 ? "tr--even" : "tr--odd";
                          return (
                            <tr key={r.id} className={rowClass}>
                              <td className="td--secondary" style={{ whiteSpace: "nowrap" }}>{r.date || "—"}</td>
                              <td className="td--mono">{highlight(r.serialNumber, searchTerm)}</td>
                              <td className="td--mono">{highlight(r.equipmentId, searchTerm)}</td>
                              <td className="td--bold">{r.issue}</td>
                              <td>
                                <span className="badge" style={{ background: sc.bg, color: sc.text }}>
                                  <span className="badge__dot" style={{ background: sc.dot }} />
                                  {r.status}
                                </span>
                              </td>
                              <td>
                                <span className="badge" style={{ background: pc.bg, color: pc.text }}>{r.priority}</span>
                              </td>
                              <td className="td--secondary">{highlight(r.assignedTo, searchTerm)}</td>
                              <td>
                                <span className={r.fixed === "Fixed" ? "fixed-yes" : "fixed-no"}>
                                  {r.fixed === "Fixed" ? "✓ Fixed" : "✗ Not Fixed"}
                                </span>
                              </td>
                              <td className="td--truncate">{r.comment || "—"}</td>
                              <td className="td--sla">{getSLA(r)}</td>
                              <td>
                                <div className="action-btns">
                                  {!isViewer && <button className="btn-edit" onClick={() => { setForm(r); setEditingId(r.id); }}>Edit</button>}
                                  {!isViewer && <button className="btn-del" onClick={async () => {
                                    try {
                                      await recordsApi.remove(r.id);
                                      setRecords(records.filter(x => x.id !== r.id));
                                      showToast("Record deleted.", "error");
                                    } catch (err) { showToast(err.message, "error"); }
                                  }}>Del</button>}
                                  {isViewer && <span className="td--secondary" style={{ fontSize: 12 }}>View only</span>}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                    }
                  </tbody>
                </table>
              </div>
              {filteredRecords.length > 0 && (
                <div className="table-footer">Showing {filteredRecords.length} of {records.length} records</div>
              )}
            </div>
          </>
        )}

        {/* ── CHECKLIST ── */}
        {activeTab === "checklist" && (
          <>
            <div className="page-header">
              <h1>Maintenance Checklist</h1>
              <p>{checklist.filter(i => i.done).length} of {checklist.length} tasks completed across {checklistCategories.length} categories</p>
            </div>

            <div className="card card--pad checklist-progress-card">
              <div className="checklist-progress-header">
                <div className="checklist-progress-title">Overall Progress</div>
                <div className="checklist-progress-pct" style={{ color: checklistProgress === 100 ? "#4ade80" : "var(--accent)" }}>
                  {checklistProgress}%
                </div>
              </div>
              <div className="progress-track">
                <div className="progress-bar" style={{
                  width: `${checklistProgress}%`,
                  background: checklistProgress === 100 ? "#4ade80" : "linear-gradient(90deg,var(--accent),#38bdf8)"
                }} />
              </div>
              <div className="checklist-progress-sub">{checklist.filter(i => i.done).length} of {checklist.length} tasks completed</div>
            </div>

            <div className="checklist-categories">
              {checklistCategories.map(cat => {
                const items  = checklist.map((item, idx) => ({ ...item, idx })).filter(i => (i.category || "General") === cat);
                const catDone = items.filter(i => i.done).length;
                const catPct  = Math.round((catDone / items.length) * 100);
                return (
                  <div key={cat} className="cat-card">
                    <div className="cat-header">
                      <div className="cat-header__title">{cat}</div>
                      <div className="cat-header__meta">
                        <div className="cat-header__track">
                          <div className="progress-bar" style={{ width: `${catPct}%`, background: catPct === 100 ? "#4ade80" : "var(--accent)" }} />
                        </div>
                        <span className={`cat-header__count${catPct === 100 ? " cat-header__count--done" : ""}`}>
                          {catDone}/{items.length}
                        </span>
                      </div>
                    </div>
                    <div className="cat-tasks">
                      {items.map(item => (
                        <div key={item.idx} className={`task-row${item.done ? " task-row--done" : ""}`}
                          onClick={() => toggleChecklist(item.idx)}>
                          <div className={`task-checkbox${item.done ? " task-checkbox--done" : ""}`}>
                            {item.done && "✓"}
                          </div>
                          <span className={`task-label${item.done ? " task-label--done" : ""}`}>{item.task}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ── KPI REPORT ── */}
        {activeTab === "kpi" && (
          <div className="kpi-wrap" ref={kpiRef}>
            <div className="kpi-header">
              <div>
                <div className="kpi-header__tag">IT Operations</div>
                <h1 className="kpi-header__title">KPI Report</h1>
                <p className="kpi-header__date">
                  {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                </p>
              </div>
              <button className="btn btn--primary" onClick={exportPDF}>⬇ Export PDF</button>
            </div>

            <div className="kpi-section">
              <KpiSectionLabel>01 — Records Overview</KpiSectionLabel>
              <div className="stat-grid-4" style={{ marginBottom: 12 }}>
                {[
                  { label: "Total Issues", val: kpi.total,      color: "#6366f1", icon: "⊞", sub: "All time" },
                  { label: "Open",         val: kpi.open,       color: "#f59e0b", icon: "◉", sub: `${kpi.total > 0 ? Math.round((kpi.open / kpi.total) * 100) : 0}% of total` },
                  { label: "In Progress",  val: kpi.inProgress, color: "#38bdf8", icon: "◑", sub: `${kpi.total > 0 ? Math.round((kpi.inProgress / kpi.total) * 100) : 0}% of total` },
                  { label: "Closed",       val: kpi.closed,     color: "#4ade80", icon: "◎", sub: `${kpi.closureRate}% closure rate` },
                ].map(c => (
                  <div key={c.label} className="kpi-stat-card">
                    <div className="kpi-stat-card__watermark" style={{ color: c.color }}>{c.icon}</div>
                    <div className="kpi-stat-card__label">{c.label}</div>
                    <div className="kpi-stat-card__value" style={{ color: c.color }}>{c.val}</div>
                    <div className="kpi-stat-card__sub">{c.sub}</div>
                  </div>
                ))}
              </div>
              <div className="stat-grid-3">
                {[
                  { label: "Resolution Rate",     val: `${kpi.resolutionRate}%`, color: "#4ade80", desc: `${kpi.fixed} of ${kpi.total} issues fixed`,              bar: kpi.resolutionRate },
                  { label: "Avg Resolution Time", val: kpi.fmtAvg || "—",        color: "#38bdf8", desc: "Based on closed records",                                bar: null },
                  { label: "High Priority Issues", val: kpi.highPriority,         color: "#f87171", desc: `${kpi.medPriority} medium · ${kpi.lowPriority} low`,    bar: kpi.total > 0 ? Math.round((kpi.highPriority / kpi.total) * 100) : 0 },
                ].map(c => (
                  <div key={c.label} className="kpi-metric-card">
                    <div className="kpi-metric-card__label">{c.label}</div>
                    <div className="kpi-metric-card__value" style={{ color: c.color }}>{c.val}</div>
                    <div className="kpi-metric-card__desc">{c.desc}</div>
                    {c.bar !== null && (
                      <div className="kpi-metric-card__bar">
                        <div className="kpi-metric-card__bar-fill" style={{ width: `${c.bar}%`, background: c.color }} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="kpi-section">
              <KpiSectionLabel>02 — Priority Breakdown</KpiSectionLabel>
              <div className="kpi-breakdown-card">
                {[
                  { label: "High",   val: kpi.highPriority, color: "#f87171" },
                  { label: "Medium", val: kpi.medPriority,  color: "#fbbf24" },
                  { label: "Low",    val: kpi.lowPriority,  color: "#4ade80" },
                ].map(p => (
                  <div key={p.label} className="kpi-breakdown-row">
                    <div className="kpi-breakdown-row__header">
                      <div className="kpi-breakdown-row__left">
                        <span className="kpi-breakdown-row__dot" style={{ background: p.color }} />
                        <span className="kpi-breakdown-row__name">{p.label} Priority</span>
                      </div>
                      <div className="kpi-breakdown-row__right">
                        <span className="kpi-breakdown-row__pct">{kpi.total > 0 ? Math.round((p.val / kpi.total) * 100) : 0}%</span>
                        <span className="kpi-breakdown-row__val" style={{ color: p.color }}>{p.val}</span>
                      </div>
                    </div>
                    <div className="kpi-breakdown-track">
                      <div className="kpi-breakdown-fill" style={{ width: `${kpi.total > 0 ? (p.val / kpi.total) * 100 : 0}%`, background: p.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="kpi-section kpi-two-col">
              <div>
                <KpiSectionLabel>03 — Top Assignees</KpiSectionLabel>
                <div className="kpi-list-card">
                  {kpi.topAssignees.length === 0
                    ? <div className="kpi-list-empty"><div className="kpi-list-empty__icon">👤</div>No assignee data yet</div>
                    : kpi.topAssignees.map(([name, count]) => (
                        <div key={name} className="kpi-list-item">
                          <div className="kpi-list-item__row">
                            <div className="kpi-list-item__avatar">{name.charAt(0).toUpperCase()}</div>
                            <span className="kpi-list-item__name">{name}</span>
                            <span className="kpi-list-item__count-accent">{count}</span>
                          </div>
                          <div className="kpi-list-item__minibar">
                            <div className="kpi-list-item__minibar-fill" style={{ width: `${(count / kpi.topAssignees[0][1]) * 100}%`, background: "var(--accent)" }} />
                          </div>
                        </div>
                      ))
                  }
                </div>
              </div>
              <div>
                <KpiSectionLabel>04 — Most Affected Equipment</KpiSectionLabel>
                <div className="kpi-list-card">
                  {kpi.topEquipment.length === 0
                    ? <div className="kpi-list-empty"><div className="kpi-list-empty__icon">💻</div>No equipment data yet</div>
                    : kpi.topEquipment.map(([id, count]) => (
                        <div key={id} className="kpi-list-item">
                          <div className="kpi-list-item__row">
                            <div className="kpi-list-item__equip-icon">💻</div>
                            <span className="kpi-list-item__mono">{id}</span>
                            <span className="kpi-list-item__count-warning">{count}</span>
                          </div>
                          <div className="kpi-list-item__minibar">
                            <div className="kpi-list-item__minibar-fill" style={{ width: `${(count / kpi.topEquipment[0][1]) * 100}%`, background: "#f59e0b" }} />
                          </div>
                        </div>
                      ))
                  }
                </div>
              </div>
            </div>

            <div className="kpi-section">
              <KpiSectionLabel>05 — Checklist Completion</KpiSectionLabel>
              <div className="kpi-checklist-summary">
                <div className="kpi-checklist-summary__top">
                  <div className="kpi-checklist-summary__stats">
                    {[
                      { label: "Total Tasks", val: kpi.clTotal,              color: "#6366f1" },
                      { label: "Completed",   val: kpi.clDone,               color: "#4ade80" },
                      { label: "Remaining",   val: kpi.clTotal - kpi.clDone, color: "var(--text-secondary)" },
                    ].map(c => (
                      <div key={c.label}>
                        <div className="kpi-checklist-summary__stat-label">{c.label}</div>
                        <div className="kpi-checklist-summary__stat-val" style={{ color: c.color }}>{c.val}</div>
                      </div>
                    ))}
                  </div>
                  <div className="kpi-checklist-summary__pct"
                    style={{ color: kpi.clRate === 100 ? "#4ade80" : kpi.clRate >= 50 ? "var(--accent)" : "#f87171" }}>
                    {kpi.clRate}%
                  </div>
                </div>
                <div className="kpi-checklist-summary__track">
                  <div className="kpi-checklist-summary__fill" style={{
                    width: `${kpi.clRate}%`,
                    background: kpi.clRate === 100 ? "#4ade80" : "linear-gradient(90deg,var(--accent),#38bdf8)"
                  }} />
                </div>
                <div className="kpi-checklist-summary__note">
                  {kpi.clDone} of {kpi.clTotal} tasks completed across {checklistCategories.length} categories
                </div>
              </div>

              <div className="kpi-cat-grid">
                {kpi.catProgress.map(({ cat, done, total, pct }) => (
                  <div key={cat} className={`kpi-cat-item${pct === 100 ? " kpi-cat-item--done" : ""}`}>
                    <div className="kpi-cat-item__header">
                      <span className="kpi-cat-item__name">{cat}</span>
                      <span className={`kpi-cat-item__pct${pct === 100 ? " kpi-cat-item__pct--done" : " kpi-cat-item__pct--pending"}`}>{pct}%</span>
                    </div>
                    <div className="kpi-cat-item__track">
                      <div className="kpi-cat-item__fill" style={{ width: `${pct}%`, background: pct === 100 ? "#4ade80" : "var(--accent)" }} />
                    </div>
                    <div className="kpi-cat-item__sub">{done} of {total} tasks</div>
                  </div>
                ))}
              </div>
            </div>

            {kpi.open > 0 && (
              <div className="kpi-section">
                <KpiSectionLabel>06 — Open Issues Requiring Attention</KpiSectionLabel>
                <div className="kpi-table-card">
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead className="kpi-table-head">
                      <tr>{["Issue", "Equipment ID", "Priority", "Assigned To", "Open For"].map(h => <th key={h} className="kpi-th">{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {records.filter(r => r.status === "Open").map((r, i, arr) => {
                        const pc = PRIORITY_COLORS[r.priority] || {};
                        return (
                          <tr key={r.id}
                            style={{ borderBottom: i < arr.length - 1 ? "1px solid var(--surface-border)" : "none" }}
                            onMouseEnter={e => e.currentTarget.style.background = "var(--row-hover-bg)"}
                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                            <td className="kpi-td-issue">{r.issue}</td>
                            <td className="kpi-td-mono">{r.equipmentId || "—"}</td>
                            <td className="kpi-td"><span className="badge" style={{ background: pc.bg, color: pc.text }}>{r.priority}</span></td>
                            <td className="kpi-td">{r.assignedTo || "—"}</td>
                            <td className="kpi-td-sla">{getSLA(r)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
