import React, { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import api from "../utils/api";
import Toast from "../components/Toast";
import useToast from "../components/useToast";

import {
  Search,
  FileText,
  UserCircle,
  Package,
  Activity,
  ShieldCheck,
  Clock,
  Inbox,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  XCircle,
  Download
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
  glowColor = "rgba(34,211,238,0.14)"
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative overflow-hidden transition-all duration-300 ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export default function AdminOrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const { toast, showToast } = useToast();

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.get("/admin/orders");

      const priority = {
        Pending: 1,
        Approved: 2,
        processing: 2,
        shipped: 2,
        completed: 2,
        Rejected: 3
      };

      const sorted = [...(res.data || [])].sort((a, b) => {
        const statusA = a.status ? a.status.trim() : "";
        const statusB = b.status ? b.status.trim() : "";

        if (priority[statusA] !== priority[statusB]) {
          return (priority[statusA] || 99) - (priority[statusB] || 99);
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });

      setOrders(sorted);
    } catch {
      showToast("Failed to load order history", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const counts = useMemo(() => {
    const approvedStatuses = ["approved", "processing", "shipped", "completed"];
    let pending = 0;
    let approved = 0;
    let rejected = 0;

    orders.forEach((o) => {
      const s = o.status ? o.status.trim().toLowerCase() : "";
      if (s === "pending") pending++;
      else if (approvedStatuses.includes(s)) approved++;
      else if (s === "rejected") rejected++;
    });

    return { total: orders.length, pending, approved, rejected };
  }, [orders]);

  /* ====================================================================
     BULLETPROOF FILTERING ENGINE (Using .trim() to kill hidden spaces)
  ==================================================================== */
  const filtered = useMemo(() => {
    let data = [...orders];

    if (filter !== "All") {
      if (filter === "Approved") {
        const approvedStatuses = [
          "approved",
          "processing",
          "shipped",
          "completed"
        ];
        data = data.filter(
          (o) =>
            o.status && approvedStatuses.includes(o.status.trim().toLowerCase())
        );
      } else {
        data = data.filter(
          (o) =>
            o.status && o.status.trim().toLowerCase() === filter.toLowerCase()
        );
      }
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      data = data.filter(
        (o) =>
          o.user?.email?.toLowerCase().includes(q) ||
          o.service?.name?.toLowerCase().includes(q) ||
          o._id?.toLowerCase().includes(q)
      );
    }

    return data;
  }, [search, filter, orders]);

  const handleExportCSV = () => {
    if (filtered.length === 0) {
      showToast("No orders to export", "error");
      return;
    }

    const headers = [
      "Order ID",
      "Client Email",
      "Service",
      "Status",
      "Processed By",
      "Manager Notes",
      "Created At"
    ];

    const rows = filtered.map((o) => [
      o._id?.slice(-6).toUpperCase() || "",
      o.user?.email || "Unknown User",
      o.service?.name || "Service Unavailable",
      o.status ? o.status.trim() : "Unknown",
      o.processedBy?.email || "Pending",
      (o.managerNotes || "").replace(/"/g, '""'),
      new Date(o.createdAt).toLocaleString()
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows]
        .map((e) => e.map((cell) => `"${cell}"`).join(","))
        .join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `HP_Order_History_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Order history exported as CSV", "success");
  };

  const badgeStyle = (status) => {
    const s = status ? status.trim().toLowerCase() : "";
    if (["approved", "completed"].includes(s))
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    if (s === "rejected")
      return "bg-rose-500/15 text-rose-300 border-rose-500/30";
    if (["processing", "shipped"].includes(s))
      return "bg-cyan-500/15 text-cyan-300 border-cyan-500/30";
    return "bg-amber-500/15 text-amber-300 border-amber-500/30";
  };

  const filterTabs = [
    { id: "All", label: `All (${counts.total})` },
    { id: "Pending", label: `Pending (${counts.pending})` },
    { id: "Approved", label: `Approved (${counts.approved})` },
    { id: "Rejected", label: `Rejected (${counts.rejected})` }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030308] pt-8 px-4 pb-12">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="h-36 bg-white/[0.04] border border-white/[0.06] animate-pulse rounded-[2rem]" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 bg-white/[0.04] border border-white/[0.06] animate-pulse rounded-3xl"
              />
            ))}
          </div>
          <div className="h-96 bg-white/[0.04] border border-white/[0.06] animate-pulse rounded-[2rem]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-cyan-500/40 selection:text-cyan-100">
      <Toast message={toast.message} type={toast.type} />

      {/* Subtle Ambient Background Orbs & Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-cyan-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-fuchsia-600/10 rounded-full blur-[160px]" />
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="relative z-10 max-w-7xl mx-auto pt-8 px-4 pb-16 space-y-6"
      >
        {/* V25 Liquid Glass Header + Filter Pills + Search */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(34,211,238,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.8)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> Tier 03 :: Master Order Ledger
                </div>
                <h2 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-fuchsia-500/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
                    <FileText size={22} className="text-cyan-300" />
                  </span>
                  ORDER{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-fuchsia-400">
                    HISTORY.
                  </span>
                </h2>
                <p className="text-white/50 mt-2 text-sm sm:text-base font-medium max-w-xl">
                  Priority-sorted enterprise service ledger with real-time manager attribution.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="bg-white/[0.04] backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/10 flex items-center gap-2.5 shrink-0">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-white/50">
                    Showing:
                  </span>
                  <span className="text-sm font-mono font-black text-cyan-300">
                    {filtered.length}
                  </span>
                </div>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleExportCSV}
                  className="bg-white hover:bg-cyan-300 text-black px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-[0_0_25px_rgba(34,211,238,0.2)] transition-all"
                >
                  <Download size={15} /> Export CSV
                </motion.button>
              </div>
            </div>

            {/* Talmo Instant Pill Filters + Search */}
            <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="inline-flex flex-wrap items-center p-1.5 rounded-2xl sm:rounded-full bg-black/60 border border-white/[0.08] backdrop-blur-xl w-fit">
                {filterTabs.map((tab) => {
                  const isActive = filter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setFilter(tab.id)}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                        isActive
                          ? "text-black"
                          : "text-white/55 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="adminOrdersFilterPill"
                          transition={{
                            type: "spring",
                            stiffness: 350,
                            damping: 30
                          }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-300 via-white to-fuchsia-300 shadow-[0_0_20px_rgba(34,211,238,0.35)]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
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
                  placeholder="Search user email, service, or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-black/50 border border-white/[0.1] pl-10 pr-4 py-2.5 rounded-xl focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-500/15 outline-none transition-all text-xs font-medium text-white placeholder-white/30"
                />
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* 4-Column Order KPI Strip */}
        <motion.div
          variants={fadeUp}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <OrderStatCard
            title="Total Orders"
            value={counts.total}
            icon={<Package size={18} />}
            theme="cyan"
          />
          <OrderStatCard
            title="Pending Queue"
            value={counts.pending}
            icon={<Clock size={18} />}
            theme="amber"
          />
          <OrderStatCard
            title="Approved / Flow"
            value={counts.approved}
            icon={<CheckCircle2 size={18} />}
            theme="emerald"
          />
          <OrderStatCard
            title="Rejected"
            value={counts.rejected}
            icon={<XCircle size={18} />}
            theme="rose"
          />
        </motion.div>

        {/* Obsidian Glass Orders Table */}
        <motion.div variants={fadeUp}>
          <div className="bg-[#080B14]/85 backdrop-blur-2xl rounded-[2rem] border border-white/[0.08] shadow-[0_25px_80px_rgba(0,0,0,0.8)] overflow-hidden">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-white/40 px-4">
                <Inbox size={56} className="mb-4 opacity-25 text-cyan-300" />
                <p className="text-lg font-black text-white/75">
                  No matching orders found
                </p>
                <p className="text-xs font-medium mt-1 text-white/40">
                  Try adjusting your search or filter criteria.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/[0.03] border-b border-white/[0.07] text-[10px] font-mono font-bold text-white/45 uppercase tracking-widest">
                      <th className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <UserCircle size={13} /> User / Client
                        </div>
                      </th>
                      <th className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Package size={13} /> Service
                        </div>
                      </th>
                      <th className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Activity size={13} /> Status
                        </div>
                      </th>
                      <th className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <ShieldCheck size={13} /> Processed By
                        </div>
                      </th>
                      <th className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Clock size={13} /> Created At
                        </div>
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.06]">
                    {filtered.map((o) => (
                      <tr
                        key={o._id}
                        className="hover:bg-white/[0.03] transition-colors group"
                      >
                        <td className="px-6 py-5 whitespace-nowrap align-top">
                          <div className="font-bold text-white text-sm group-hover:text-cyan-200 transition-colors">
                            {o.user?.email || "Unknown User"}
                          </div>
                          <div className="text-[11px] font-mono font-bold text-cyan-300/70 mt-1">
                            ID: #{o._id.slice(-6).toUpperCase()}
                          </div>
                        </td>

                        <td className="px-6 py-5 align-top">
                          <div className="font-bold text-white/85 text-sm line-clamp-1">
                            {o.service?.name || "Service Unavailable"}
                          </div>
                        </td>

                        <td className="px-6 py-5 align-top">
                          <span
                            className={`px-3 py-1 rounded-xl text-[10px] font-mono font-black uppercase tracking-wider border inline-block ${badgeStyle(
                              o.status
                            )}`}
                          >
                            {o.status ? o.status.trim() : "Unknown"}
                          </span>

                          {o.status?.trim().toLowerCase() === "rejected" &&
                            o.managerNotes && (
                              <div className="mt-3 p-3 bg-rose-500/10 border border-rose-500/25 rounded-xl flex flex-col gap-1 max-w-[240px] whitespace-normal">
                                <div className="flex items-center gap-1.5 text-rose-300 font-mono font-bold text-[10px] uppercase tracking-widest">
                                  <AlertCircle size={12} /> Reason
                                </div>
                                <p className="text-xs font-medium text-rose-100/85 leading-relaxed">
                                  "{o.managerNotes}"
                                </p>
                              </div>
                            )}
                        </td>

                        <td className="px-6 py-5 whitespace-nowrap align-top">
                          {o.processedBy?.email ? (
                            <span className="font-mono text-[11px] font-bold text-fuchsia-300 bg-fuchsia-500/10 px-2.5 py-1.5 rounded-lg border border-fuchsia-500/25">
                              {o.processedBy.email}
                            </span>
                          ) : (
                            <span className="text-white/30 font-mono text-xs">
                              — Pending —
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-5 whitespace-nowrap text-right align-top">
                          <div className="text-xs font-bold text-white/80">
                            {new Date(o.createdAt).toLocaleDateString(
                              undefined,
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric"
                              }
                            )}
                          </div>
                          <div className="text-[11px] font-mono font-bold text-white/40 mt-0.5">
                            {new Date(o.createdAt).toLocaleTimeString(
                              undefined,
                              {
                                hour: "2-digit",
                                minute: "2-digit"
                              }
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

// --- SUB-COMPONENT ---

function OrderStatCard({ title, value, icon, theme }) {
  const themeMap = {
    cyan: {
      iconBox: "bg-cyan-500/10 text-cyan-400 border-cyan-500/25",
      glow: "rgba(34,211,238,0.16)",
      hoverBorder: "hover:border-cyan-400/40"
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
    },
    rose: {
      iconBox: "bg-rose-500/10 text-rose-400 border-rose-500/25",
      glow: "rgba(244,63,94,0.16)",
      hoverBorder: "hover:border-rose-400/40"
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