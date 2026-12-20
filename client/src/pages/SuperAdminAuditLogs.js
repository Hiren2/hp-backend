import React, { useEffect, useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/api";
import Toast from "../components/Toast";
import useToast from "../components/useToast";
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  Terminal,
  Clock,
  UserCircle,
  Target,
  AlertOctagon,
  FileText,
  ArrowRight,
  Sparkles,
  RefreshCw,
  Download,
  AlertTriangle,
  CheckCircle2,
  X,
  Copy,
  Check,
  Eye,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 90, damping: 18 }
  }
};

// --- Mouse-Tracking Spotlight Glass Container ---
function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(244,63,94,0.14)"
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative overflow-hidden transition-all duration-300 w-full min-w-0 ${className}`}
    >
      <div
        className="hidden md:block pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`
        }}
      />
      <div className="relative z-10 w-full min-w-0">{children}</div>
    </div>
  );
}

const getSeverityCategory = (severity) => {
  const s = severity?.toLowerCase();
  if (s === "critical" || s === "high" || s === "danger") return "critical";
  if (s === "warning" || s === "medium") return "warning";
  return "info";
};

// Identifies high-signal security/auth/privilege events to cut through normal INFO noise
const isSecurityAlertLog = (log) => {
  const cat = getSeverityCategory(log.severity);
  if (cat === "critical" || cat === "warning") return true;

  const actionStr = String(log.action || "").toLowerCase();
  const msgStr = String(log.meta?.message || "").toLowerCase();
  const keywords = [
    "fail",
    "unauth",
    "forbidden",
    "suspend",
    "block",
    "ban",
    "password",
    "reset",
    "role",
    "promote",
    "demote",
    "delete",
    "revoke",
    "override"
  ];
  return keywords.some((k) => actionStr.includes(k) || msgStr.includes(k));
};

// Neutralize CSV formula injection (=, +, -, @) and escape quotes
const sanitizeCsvCell = (value) => {
  const str = String(value ?? "").replace(/\r?\n/g, " ");
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
};

export default function SuperAdminAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);
  const [copied, setCopied] = useState(false);

  const { toast, showToast } = useToast();

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => clearTimeout(t);
  }, [search]);

  // Reset to page 1 whenever filters or page size change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, severityFilter, pageSize]);

  const fetchLogs = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      try {
        const res = await api.get("/admin/audit-logs");
        // Backward compatible with both raw array and future { logs: [...] } responses
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.logs)
          ? res.data.logs
          : [];
        setLogs(list);
        if (isManual) showToast("Audit stream synced", "success");
      } catch {
        showToast("Failed to load audit logs", "error");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const counts = useMemo(() => {
    let critical = 0;
    let warning = 0;
    let info = 0;
    let securityAlerts = 0;
    logs.forEach((l) => {
      const cat = getSeverityCategory(l.severity);
      if (cat === "critical") critical++;
      else if (cat === "warning") warning++;
      else info++;
      if (isSecurityAlertLog(l)) securityAlerts++;
    });
    return { total: logs.length, critical, warning, info, securityAlerts };
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return logs.filter((log) => {
      const cat = getSeverityCategory(log.severity);
      const matchesFilter =
        severityFilter === "all"
          ? true
          : severityFilter === "security"
          ? isSecurityAlertLog(log)
          : cat === severityFilter;

      if (!matchesFilter) return false;
      if (!q) return true;

      return (
        String(log.action || "").toLowerCase().includes(q) ||
        String(log.target || "").toLowerCase().includes(q) ||
        String(log.targetId || "").toLowerCase().includes(q) ||
        String(log.actor?.name || "").toLowerCase().includes(q) ||
        String(log.actor?.email || "").toLowerCase().includes(q) ||
        String(log.actorRole || "").toLowerCase().includes(q) ||
        JSON.stringify(log.meta || {}).toLowerCase().includes(q)
      );
    });
  }, [logs, debouncedSearch, severityFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedLogs = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredLogs.slice(start, start + pageSize);
  }, [filteredLogs, safePage, pageSize]);

  const showingStart =
    filteredLogs.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingEnd = Math.min(safePage * pageSize, filteredLogs.length);

  const handleExportCSV = () => {
    if (filteredLogs.length === 0) {
      showToast("No logs to export", "error");
      return;
    }

    const headers = [
      "Timestamp",
      "Actor",
      "Email",
      "Role",
      "Action",
      "Target",
      "Target ID",
      "Severity",
      "Message"
    ];

    const rows = filteredLogs.map((l) => [
      new Date(l.createdAt).toISOString(),
      l.actor?.name || "System Automated",
      l.actor?.email || "internal_process",
      l.actorRole || "system",
      l.action || "",
      l.target || "GLOBAL",
      l.targetId || "GLOBAL",
      getSeverityCategory(l.severity).toUpperCase(),
      l.meta?.message || ""
    ]);

    const csvString = [headers, ...rows]
      .map((row) => row.map(sanitizeCsvCell).join(","))
      .join("\n");

    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `HP_Audit_Logs_${severityFilter}_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredLogs.length} audit records`, "success");
  };

  const handleCopyPayload = () => {
    if (!selectedLog) return;
    navigator.clipboard.writeText(JSON.stringify(selectedLog, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const severityBadge = (severity) => {
    const cat = getSeverityCategory(severity);
    if (cat === "critical") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[10px] font-mono font-black uppercase tracking-wider bg-rose-500/15 text-rose-300 border border-rose-500/35 shadow-[0_0_12px_rgba(244,63,94,0.2)]">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
          Critical
        </span>
      );
    }
    if (cat === "warning") {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[10px] font-mono font-black uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/35">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          Warning
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[10px] font-mono font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
        Info
      </span>
    );
  };

  const renderMetaDetails = (meta) => {
    if (!meta || Object.keys(meta).length === 0) return null;

    return (
      <div className="mt-2.5 p-3 rounded-xl bg-black/50 border border-white/[0.08] space-y-2 text-xs">
        {meta.message && (
          <div className="flex items-start gap-2 text-white/75">
            <FileText size={13} className="mt-0.5 text-cyan-400 shrink-0" />
            <span className="font-medium leading-snug break-words">
              {meta.message}
            </span>
          </div>
        )}
        {meta.from && meta.to && (
          <div className="flex items-center gap-2 font-mono font-bold text-[10px] bg-white/[0.04] w-fit px-2.5 py-1 rounded-lg border border-white/10">
            <span className="text-white/50">{meta.from.toUpperCase()}</span>
            <ArrowRight size={12} className="text-cyan-400" />
            <span className="text-cyan-300">{meta.to.toUpperCase()}</span>
          </div>
        )}
        {meta.amount && (
          <div className="flex items-center gap-1.5 text-emerald-300 font-mono font-bold text-[11px]">
            ₹{Number(meta.amount).toLocaleString("en-IN")} Processed
          </div>
        )}
      </div>
    );
  };

  const filterTabs = [
    { id: "all", label: `All (${counts.total})` },
    { id: "security", label: `Security Alerts (${counts.securityAlerts})` },
    { id: "critical", label: `Critical (${counts.critical})` },
    { id: "warning", label: `Warning (${counts.warning})` },
    { id: "info", label: `Info (${counts.info})` }
  ];

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-clip selection:bg-rose-500/40 selection:text-rose-100">
      <Toast message={toast.message} type={toast.type} />

      {/* Subtle Ambient Background Orbs & Architectural Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-rose-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-cyan-600/10 rounded-full blur-[160px]" />
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="relative z-10 max-w-7xl mx-auto pt-8 px-4 pb-16 space-y-6"
      >
        {/* V25 Cyber-Command Header */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(244,63,94,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-5 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.85)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-rose-500 via-white to-cyan-400" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> Tier 04 :: Immutable Ledger
                </div>
                <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500/20 to-cyan-400/20 border border-rose-400/30 flex items-center justify-center shrink-0">
                    <ShieldCheck size={22} className="text-cyan-300" />
                  </span>
                  <span className="break-words">
                    SECURITY{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-white to-cyan-300">
                      AUDIT LOGS.
                    </span>
                  </span>
                </h1>
                <p className="text-white/50 mt-2 text-sm sm:text-base font-medium max-w-2xl">
                  Real-time, tamper-evident monitoring of platform security events, transactions, and privilege changes.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <div className="bg-emerald-500/10 backdrop-blur-md px-3.5 sm:px-4 py-2.5 rounded-xl border border-emerald-500/25 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_#34d399]" />
                  <span className="text-[11px] sm:text-xs font-mono font-bold tracking-wider uppercase text-emerald-300">
                    System Secure
                  </span>
                </div>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => fetchLogs(true)}
                  disabled={refreshing}
                  className="px-3.5 sm:px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-xs font-black uppercase tracking-wider text-white flex items-center gap-2 transition-all"
                >
                  <RefreshCw
                    size={14}
                    className={refreshing ? "animate-spin text-cyan-400" : ""}
                  />
                  Sync
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleExportCSV}
                  className="px-3.5 sm:px-4 py-2.5 rounded-xl bg-white hover:bg-cyan-300 text-black text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                >
                  <Download size={14} /> Export CSV
                </motion.button>
              </div>
            </div>

            {/* Instant Severity & Security Bucket Filter Pills + Search */}
            <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="w-full lg:w-fit flex items-center gap-1 p-1.5 rounded-full bg-black/60 border border-white/[0.08] backdrop-blur-xl overflow-x-auto no-scrollbar">
                {filterTabs.map((tab) => {
                  const isActive = severityFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setSeverityFilter(tab.id)}
                      className={`relative px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-colors shrink-0 whitespace-nowrap ${
                        isActive
                          ? "text-black"
                          : "text-white/55 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="auditSeverityPill"
                          transition={{
                            type: "spring",
                            stiffness: 350,
                            damping: 30
                          }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-rose-400 via-white to-cyan-300 shadow-[0_0_20px_rgba(244,63,94,0.35)]"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        {tab.id === "security" && <ShieldAlert size={12} />}
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-96 group">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
                />
                <input
                  type="text"
                  placeholder="Search by actor, action, target, or metadata..."
                  className="w-full bg-black/50 border border-white/[0.1] pl-10 pr-4 py-2.5 rounded-xl focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-500/15 outline-none transition-all text-xs font-medium text-white placeholder-white/30"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* 4-Column Severity KPI Strip */}
        <motion.div
          variants={fadeUp}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <AuditStatCard
            title="Total Records"
            value={counts.total}
            icon={<Terminal size={18} />}
            theme="cyan"
          />
          <AuditStatCard
            title="Security Alerts"
            value={counts.securityAlerts}
            icon={<ShieldAlert size={18} />}
            theme="rose"
          />
          <AuditStatCard
            title="Warnings"
            value={counts.warning}
            icon={<AlertTriangle size={18} />}
            theme="amber"
          />
          <AuditStatCard
            title="Info Events"
            value={counts.info}
            icon={<CheckCircle2 size={18} />}
            theme="emerald"
          />
        </motion.div>

        {/* Obsidian Glass Audit Table + Pagination Footer */}
        <motion.div variants={fadeUp}>
          <div className="bg-[#080B14]/85 backdrop-blur-2xl rounded-[2rem] border border-white/[0.08] shadow-[0_25px_80px_rgba(0,0,0,0.8)] overflow-hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 text-white/45">
                <div className="animate-spin h-10 w-10 border-4 border-white/10 border-t-cyan-400 rounded-full mb-4" />
                <p className="text-xs font-mono font-bold tracking-widest uppercase">
                  Decrypting audit logs...
                </p>
              </div>
            ) : filteredLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-white/40 px-4 text-center">
                <ShieldCheck size={56} className="mb-4 opacity-25 text-cyan-300" />
                <p className="text-lg font-black text-white/75">
                  No records found
                </p>
                <p className="text-xs font-medium mt-1 text-white/40">
                  Try adjusting your search or severity filter.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-[720px]">
                    <thead>
                      <tr className="bg-white/[0.03] border-b border-white/[0.07] text-[10px] font-mono font-bold text-white/45 uppercase tracking-widest">
                        <th className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <UserCircle size={13} /> Actor Details
                          </div>
                        </th>
                        <th className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Terminal size={13} /> Action & Meta
                          </div>
                        </th>
                        <th className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Target size={13} /> Target
                          </div>
                        </th>
                        <th className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <AlertOctagon size={13} /> Status
                          </div>
                        </th>
                        <th className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Clock size={13} /> Timestamp
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {paginatedLogs.map((log) => (
                        <tr
                          key={log._id}
                          onClick={() => setSelectedLog(log)}
                          className="hover:bg-white/[0.03] transition-colors group cursor-pointer"
                        >
                          <td className="px-6 py-5 whitespace-nowrap align-top">
                            <div className="font-bold text-white text-sm group-hover:text-cyan-200 transition-colors">
                              {log.actor?.name || "System Automated"}
                            </div>
                            <div className="text-xs font-mono text-white/45 mt-0.5">
                              {log.actor?.email || "internal_process"}
                            </div>
                            <div className="mt-2 inline-block px-2 py-0.5 bg-white/[0.05] text-white/60 text-[9px] font-mono font-black uppercase tracking-widest rounded border border-white/10">
                              {log.actorRole || "system"}
                            </div>
                          </td>

                          <td className="px-6 py-5 align-top max-w-md">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[11px] font-black text-cyan-300 bg-cyan-500/10 px-2.5 py-1 rounded-lg border border-cyan-500/25">
                                {log.action}
                              </span>
                              <Eye
                                size={13}
                                className="text-white/20 group-hover:text-cyan-400 transition-colors shrink-0"
                              />
                            </div>
                            {renderMetaDetails(log.meta)}
                          </td>

                          <td className="px-6 py-5 align-top">
                            <div className="text-white/85 font-bold text-sm">
                              {log.target}
                            </div>
                            <div className="text-[10px] font-mono font-bold text-white/35 mt-1">
                              ID:{" "}
                              {log.targetId
                                ? log.targetId.toString().slice(-6).toUpperCase()
                                : "GLOBAL"}
                            </div>
                          </td>

                          <td className="px-6 py-5 whitespace-nowrap align-top">
                            {severityBadge(log.severity)}
                          </td>

                          <td className="px-6 py-5 whitespace-nowrap text-right align-top">
                            <div className="text-xs font-bold text-white/80">
                              {new Date(log.createdAt).toLocaleDateString(
                                undefined,
                                {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric"
                                }
                              )}
                            </div>
                            <div className="text-[11px] font-mono font-bold text-white/40 mt-0.5">
                              {new Date(log.createdAt).toLocaleTimeString(
                                undefined,
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  second: "2-digit"
                                }
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Bar */}
                <div className="px-5 sm:px-6 py-4 bg-white/[0.02] border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-xs font-mono text-white/50">
                    <span>
                      Showing{" "}
                      <span className="text-white font-bold">
                        {showingStart}–{showingEnd}
                      </span>{" "}
                      of{" "}
                      <span className="text-white font-bold">
                        {filteredLogs.length}
                      </span>
                    </span>
                    <select
                      value={pageSize}
                      onChange={(e) => setPageSize(Number(e.target.value))}
                      className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1 text-[11px] font-mono text-white/80 outline-none focus:border-cyan-400/50 cursor-pointer"
                    >
                      <option value={25}>25 / page</option>
                      <option value={50}>50 / page</option>
                      <option value={100}>100 / page</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] disabled:opacity-35 disabled:pointer-events-none border border-white/10 text-xs font-mono font-bold text-white inline-flex items-center gap-1 transition-colors"
                    >
                      <ChevronLeft size={14} /> Prev
                    </button>

                    <span className="px-3 py-1.5 rounded-xl bg-black/50 border border-white/[0.08] text-xs font-mono font-bold text-cyan-300">
                      {safePage} / {totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] disabled:opacity-35 disabled:pointer-events-none border border-white/10 text-xs font-mono font-bold text-white inline-flex items-center gap-1 transition-colors"
                    >
                      Next <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* Forensic JSON Payload Inspector Modal */}
      <AnimatePresence>
        {selectedLog && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
              onClick={() => setSelectedLog(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              className="bg-[#080B14] border border-white/15 rounded-[2rem] w-full max-w-2xl p-6 sm:p-8 shadow-[0_0_100px_rgba(34,211,238,0.18)] relative z-10 overflow-hidden max-h-[85vh] flex flex-col"
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-rose-500 via-white to-cyan-400" />

              <div className="flex items-start justify-between gap-4 mb-5">
                <div className="min-w-0">
                  <p className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-cyan-400 mb-1">
                    Forensic Inspector
                  </p>
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight break-words">
                    {selectedLog.action}
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedLog(null)}
                  className="text-white/40 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-2 transition-colors shrink-0"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  {severityBadge(selectedLog.severity)}
                  <span className="text-[11px] font-mono text-white/45">
                    {new Date(selectedLog.createdAt).toLocaleString()}
                  </span>
                </div>
                <button
                  onClick={handleCopyPayload}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5 transition-colors"
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  {copied ? "Copied" : "Copy JSON"}
                </button>
              </div>

              <div className="flex-1 overflow-y-auto bg-black/70 border border-white/[0.08] rounded-2xl p-4 font-mono text-xs text-cyan-200/90 leading-relaxed">
                <pre className="whitespace-pre-wrap break-all">
                  {JSON.stringify(selectedLog, null, 2)}
                </pre>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            .no-scrollbar::-webkit-scrollbar { display: none; }
            .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
          `
        }}
      />
    </div>
  );
}

// --- SUB-COMPONENT ---

function AuditStatCard({ title, value, icon, theme }) {
  const themeMap = {
    cyan: {
      iconBox: "bg-cyan-500/10 text-cyan-400 border-cyan-500/25",
      glow: "rgba(34,211,238,0.16)",
      hoverBorder: "hover:border-cyan-400/40"
    },
    rose: {
      iconBox: "bg-rose-500/10 text-rose-400 border-rose-500/25",
      glow: "rgba(244,63,94,0.16)",
      hoverBorder: "hover:border-rose-400/40"
    },
    amber: {
      iconBox: "bg-amber-500/10 text-amber-400 border-amber-500/25",
      glow: "rgba(245,158,11,0.16)",
      hoverBorder: "hover:border-amber-400/40"
    },
    emerald: {
      iconBox: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
      glow: "rgba(52,211,153,0.16)",
      hoverBorder: "hover:border-emerald-400/40"
    }
  };
  const t = themeMap[theme] || themeMap.cyan;

  return (
    <SpotlightCard
      glowColor={t.glow}
      className={`bg-[#080B14]/85 backdrop-blur-2xl p-5 rounded-3xl border border-white/[0.08] ${t.hoverBorder} hover:-translate-y-0.5 group`}
    >
      <div className="flex justify-between items-start mb-3">
        <p className="text-[10px] font-mono font-bold text-white/45 tracking-widest uppercase">
          {title}
        </p>
        <div
          className={`p-2 rounded-xl border ${t.iconBox} group-hover:scale-110 transition-transform`}
        >
          {icon}
        </div>
      </div>
      <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tighter">
        {value}
      </h3>
    </SpotlightCard>
  );
}