import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Swal from "sweetalert2";
import api from "../api/api";
import GlobalLoader from "../components/GlobalLoader";
import { useDomain } from "../context/DomainContext";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import {
  ShieldAlert,
  Users,
  Layers,
  Package,
  Activity,
  ShieldCheck,
  Lock,
  Server,
  FileKey,
  Key,
  Sparkles,
  PieChart as PieIcon,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
  FileText,
  Zap,
  Globe,
  ShoppingBag,
  HeartPulse,
  GraduationCap,
  Check,
  RotateCcw
} from "lucide-react";

const COLORS = ["#f59e0b", "#22d3ee", "#f43f5e"];

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 }
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 90, damping: 18 }
  }
};

const DOMAIN_META = [
  {
    id: "marketplace",
    icon: <ShoppingBag size={15} />,
    activeBg: "from-cyan-400 via-white to-cyan-300",
    cardBorder: "border-cyan-400/45 bg-cyan-500/10",
    badge: "text-cyan-300 bg-cyan-500/15 border-cyan-400/30"
  },
  {
    id: "hospital",
    icon: <HeartPulse size={15} />,
    activeBg: "from-emerald-400 via-white to-teal-300",
    cardBorder: "border-emerald-400/45 bg-emerald-500/10",
    badge: "text-emerald-300 bg-emerald-500/15 border-emerald-400/30"
  },
  {
    id: "school",
    icon: <GraduationCap size={15} />,
    activeBg: "from-violet-400 via-white to-fuchsia-300",
    cardBorder: "border-violet-400/45 bg-violet-500/10",
    badge: "text-violet-300 bg-violet-500/15 border-violet-400/30"
  }
];

function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(244,63,94,0.14)"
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

function CircularGauge({
  percentage,
  label,
  sublabel,
  gradId,
  fromColor,
  toColor
}) {
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="8"
            fill="none"
          />
          <motion.circle
            cx="60"
            cy="60"
            r={radius}
            stroke={`url(#${gradId})`}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          />
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={fromColor} />
              <stop offset="100%" stopColor={toColor} />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black text-white tracking-tighter">
            {clamped}%
          </span>
          <span className="text-[9px] font-mono uppercase tracking-[0.18em] text-white/45 mt-0.5">
            {label}
          </span>
        </div>
      </div>
      {sublabel && (
        <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-2.5 text-center">
          {sublabel}
        </p>
      )}
    </div>
  );
}

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [resettingSandbox, setResettingSandbox] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);

  const { domainId, domain, setDomainId, presets, isDemoDomainEnabled } =
    useDomain();

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get("/admin/stats");
      setStats(res.data);
    } catch (err) {
      console.error("SUPER ADMIN STATS ERROR", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleSandboxReset = async () => {
    const result = await Swal.fire({
      title: "Reset Demo Sandbox?",
      text: "Clears ONLY demo orders and logs, then seeds 3 fresh records. Real user data stays untouched.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#f59e0b",
      cancelButtonColor: "#1e293b",
      confirmButtonText: "Reset Sandbox",
      cancelButtonText: "Cancel",
      background: "#080B14",
      color: "#f8fafc",
      customClass: {
        popup:
          "border border-amber-400/30 rounded-3xl shadow-[0_25px_90px_rgba(0,0,0,0.9)]",
        confirmButton:
          "text-black font-black uppercase tracking-widest text-xs px-5 py-2.5 rounded-xl",
        cancelButton:
          "font-bold uppercase tracking-widest text-xs px-5 py-2.5 rounded-xl"
      }
    });

    if (!result.isConfirmed) return;

    setResettingSandbox(true);
    setStatusBanner(null);

    try {
      const res = await api.post("/admin/sandbox/reset");
      setStatusBanner({
        type: "success",
        text: res.data?.message || "Demo Sandbox reset & re-seeded cleanly!"
      });
      await fetchStats();
    } catch (err) {
      setStatusBanner({
        type: "error",
        text: err.response?.data?.message || "Failed to reset demo sandbox."
      });
    } finally {
      setResettingSandbox(false);
      setTimeout(() => setStatusBanner(null), 5000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030308] flex items-center justify-center">
        <GlobalLoader text="Initializing platform intelligence..." />
      </div>
    );
  }

  const approvedTotal =
    (stats?.approvedOrders || 0) +
    (stats?.processingOrders || 0) +
    (stats?.shippedOrders || 0) +
    (stats?.completedOrders || 0);

  const pendingTotal = stats?.pendingOrders || 0;
  const rejectedTotal = stats?.rejectedOrders || 0;
  const totalOrders = stats?.totalOrders || 0;

  const fulfillmentRate =
    approvedTotal + rejectedTotal > 0
      ? Math.round((approvedTotal / (approvedTotal + rejectedTotal)) * 100)
      : 0;

  const clearanceRate =
    totalOrders > 0
      ? Math.round(((approvedTotal + rejectedTotal) / totalOrders) * 100)
      : 0;

  const chartData = [
    { name: "Pending", value: pendingTotal },
    { name: "Approved", value: approvedTotal },
    { name: "Rejected", value: rejectedTotal }
  ];

  const tabs = [
    { id: "overview", label: "Overview", icon: <Server size={14} /> },
    { id: "analytics", label: "Analytics", icon: <PieIcon size={14} /> },
    { id: "governance", label: "Governance", icon: <ShieldCheck size={14} /> }
  ];

  const labels = domain.labels;

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-rose-500/40 selection:text-rose-100">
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
        <AnimatePresence>
          {statusBanner && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className={`px-5 py-3.5 rounded-2xl border text-xs sm:text-sm font-mono font-bold flex items-center justify-between gap-3 ${
                statusBanner.type === "success"
                  ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
                  : "bg-rose-500/15 border-rose-400/35 text-rose-200"
              }`}
            >
              <span>{statusBanner.text}</span>
              <button
                type="button"
                onClick={() => setStatusBanner(null)}
                className="text-white/60 hover:text-white text-xs uppercase"
              >
                Dismiss
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(244,63,94,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.8)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-rose-500 via-white to-cyan-400" />
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> Tier 04 :: {labels.roles.superadmin} Override
                </div>
                <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500/20 to-cyan-400/20 border border-rose-400/30 flex items-center justify-center shrink-0">
                    <Key size={22} className="text-rose-300" />
                  </span>
                  SYSTEM{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-white to-cyan-300">
                    COMMAND CENTER.
                  </span>
                </h1>
                <p className="text-white/50 mt-2 text-sm sm:text-base font-medium max-w-xl">
                  {domain.name} — {domain.tagline}.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="bg-emerald-500/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-emerald-500/25 flex items-center gap-2.5 shrink-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_#34d399]" />
                  <span className="text-xs font-mono font-bold tracking-wider uppercase text-emerald-300">
                    System Secure
                  </span>
                </div>

                <button
                  type="button"
                  disabled={resettingSandbox}
                  onClick={handleSandboxReset}
                  className="px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-400 hover:text-black border border-amber-400/35 text-amber-300 text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <RotateCcw
                    size={14}
                    className={resettingSandbox ? "animate-spin" : ""}
                  />
                  {resettingSandbox ? "Resetting..." : "Reset Sandbox"}
                </button>

                <Link
                  to="/superadmin/audit-logs"
                  className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-rose-500 hover:text-white border border-white/15 hover:border-rose-400 text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2"
                >
                  <FileText size={14} /> Audit Logs
                </Link>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="inline-flex flex-wrap items-center p-1.5 rounded-2xl sm:rounded-full bg-black/60 border border-white/[0.08] backdrop-blur-xl w-fit">
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                        isActive
                          ? "text-black"
                          : "text-white/55 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="superAdminDashPill"
                          transition={{
                            type: "spring",
                            stiffness: 350,
                            damping: 30
                          }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-rose-400 via-white to-cyan-300 shadow-[0_0_20px_rgba(244,63,94,0.4)]"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        {tab.icon} {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {isDemoDomainEnabled && (
                  <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-black/60 border border-white/[0.08]">
                    <span className="px-2.5 text-[10px] font-mono font-bold uppercase tracking-widest text-white/40 flex items-center gap-1">
                      <Globe size={12} className="text-cyan-400" /> Mode
                    </span>
                    {DOMAIN_META.map((item) => {
                      const preset = presets[item.id];
                      const isSelected = domainId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setDomainId(item.id)}
                          className={`relative px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                            isSelected
                              ? "text-black"
                              : "text-white/55 hover:text-white"
                          }`}
                        >
                          {isSelected && (
                            <motion.span
                              layoutId="domainPresetPill"
                              transition={{
                                type: "spring",
                                stiffness: 350,
                                damping: 30
                              }}
                              className={`absolute inset-0 rounded-full bg-gradient-to-r ${item.activeBg} shadow-[0_0_18px_rgba(34,211,238,0.3)]`}
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-1.5">
                            {item.icon} {preset.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <Link
                  to="/superadmin/manage-roles"
                  className="text-xs font-mono font-bold text-rose-300 hover:text-rose-200 transition-colors flex items-center gap-1.5"
                >
                  Manage Admins <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        <motion.div
          variants={fadeUp}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <StatCard
            title={`Total ${labels.users}`}
            value={stats?.totalUsers || 0}
            icon={<Users size={20} />}
            theme="cyan"
          />
          <StatCard
            title={`Total ${labels.services}`}
            value={stats?.totalServices || 0}
            icon={<Layers size={20} />}
            theme="indigo"
          />
          <StatCard
            title={`Total ${labels.orders}`}
            value={totalOrders}
            icon={<Package size={20} />}
            theme="fuchsia"
          />
          <StatCard
            title={`${labels.orders} Today`}
            value={stats?.todayOrders || 0}
            icon={<Activity size={20} />}
            theme="emerald"
          />
        </motion.div>

        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5"
            >
              <SpotlightCard
                glowColor="rgba(34,211,238,0.12)"
                className="lg:col-span-7 bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[1.75rem] border border-white/[0.08] shadow-xl flex flex-col justify-between"
              >
                <h2 className="text-base font-black uppercase tracking-wider mb-6 flex items-center gap-2.5 text-white pb-4 border-b border-white/[0.07]">
                  <span className="p-2 bg-cyan-500/10 border border-cyan-500/25 rounded-xl text-cyan-400">
                    <Server size={16} />
                  </span>
                  {isDemoDomainEnabled ? domain.shortLabel : "Platform"} Health Overview
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <HealthCard
                    title="Pending Queue"
                    value={pendingTotal}
                    color="amber"
                    icon={<Clock size={18} />}
                  />
                  <HealthCard
                    title="Approved Flow"
                    value={approvedTotal}
                    color="emerald"
                    icon={<CheckCircle size={18} />}
                  />
                  <HealthCard
                    title="Rejected"
                    value={rejectedTotal}
                    color="rose"
                    icon={<XCircle size={18} />}
                  />
                </div>
              </SpotlightCard>

              <SpotlightCard
                glowColor="rgba(244,63,94,0.14)"
                className="lg:col-span-5 bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[1.75rem] border border-white/[0.08] shadow-xl flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-rose-500/10 border border-rose-500/25 rounded-xl text-rose-400">
                      <Zap size={18} />
                    </div>
                    <h3 className="font-black uppercase tracking-wider text-white text-sm">
                      Root Telemetry
                    </h3>
                  </div>
                  <button
                    onClick={() => setActiveTab("analytics")}
                    className="text-[11px] font-mono font-bold text-cyan-300 hover:text-cyan-200 flex items-center gap-1"
                  >
                    Charts <ArrowRight size={13} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 py-2">
                  <CircularGauge
                    percentage={fulfillmentRate}
                    label="Fulfilled"
                    sublabel="Approval Ratio"
                    gradId="superFulfillGrad"
                    fromColor="#FB7185"
                    toColor="#22D3EE"
                  />
                  <CircularGauge
                    percentage={clearanceRate}
                    label="Cleared"
                    sublabel="Queue Velocity"
                    gradId="superClearGrad"
                    fromColor="#22D3EE"
                    toColor="#34D399"
                  />
                </div>
              </SpotlightCard>
            </motion.div>
          )}

          {activeTab === "analytics" && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-5"
            >
              <SpotlightCard
                glowColor="rgba(34,211,238,0.14)"
                className="bg-[#080B14]/85 backdrop-blur-2xl p-6 rounded-[1.75rem] border border-white/[0.08] shadow-xl"
              >
                <h2 className="text-base font-black uppercase tracking-wider mb-6 flex items-center gap-2.5 text-white">
                  <span className="p-2 bg-indigo-500/10 border border-indigo-500/25 rounded-xl text-indigo-400">
                    <PieIcon size={16} />
                  </span>
                  {labels.orders} Status Analytics
                </h2>

                <div className="h-[280px]">
                  {chartData.every((d) => d.value === 0) ? (
                    <div className="h-full flex items-center justify-center text-white/35 text-sm font-medium border border-dashed border-white/10 rounded-2xl">
                      No data available
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={98}
                          paddingAngle={6}
                          label={{
                            fontSize: 12,
                            fill: "#94a3b8",
                            fontWeight: 700
                          }}
                        >
                          {chartData.map((_, i) => (
                            <Cell
                              key={i}
                              fill={COLORS[i % COLORS.length]}
                              stroke="#080B14"
                              strokeWidth={3}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            borderRadius: "14px",
                            border: "1px solid rgba(255,255,255,0.12)",
                            boxShadow: "0 15px 40px rgba(0,0,0,0.8)",
                            fontSize: "13px",
                            backgroundColor: "#090D18",
                            color: "#f8fafc"
                          }}
                          itemStyle={{ fontWeight: "bold", color: "#22d3ee" }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </SpotlightCard>

              <SpotlightCard
                glowColor="rgba(217,70,239,0.14)"
                className="bg-[#080B14]/85 backdrop-blur-2xl p-6 rounded-[1.75rem] border border-white/[0.08] shadow-xl flex flex-col"
              >
                <h2 className="text-base font-black uppercase tracking-wider mb-6 flex items-center gap-2.5 text-white">
                  <span className="p-2 bg-fuchsia-500/10 border border-fuchsia-500/25 rounded-xl text-fuchsia-400">
                    <TrendingUp size={16} />
                  </span>
                  Platform Insights
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1">
                  <Insight
                    text={`${stats?.totalUsers || 0} Active ${labels.users}`}
                    color="cyan"
                  />
                  <Insight
                    text={`${stats?.totalServices || 0} Hosted ${labels.services}`}
                    color="indigo"
                  />
                  <Insight
                    text={`${totalOrders} Total ${labels.orders}`}
                    color="fuchsia"
                  />
                  <Insight text={`${pendingTotal} Pending`} color="amber" />
                  <Insight text={`${approvedTotal} Fulfilled`} color="emerald" />
                  <Insight text={`${rejectedTotal} Blocked`} color="rose" />
                </div>
              </SpotlightCard>
            </motion.div>
          )}

          {activeTab === "governance" && (
            <motion.div
              key="governance"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              {isDemoDomainEnabled && (
                <SpotlightCard
                  glowColor="rgba(34,211,238,0.14)"
                  className="bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[1.75rem] border border-white/[0.08] shadow-xl"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-6 border-b border-white/[0.07]">
                    <h2 className="text-base font-black uppercase tracking-wider flex items-center gap-2.5 text-white">
                      <span className="p-2 bg-cyan-500/10 border border-cyan-500/25 rounded-xl text-cyan-400">
                        <Globe size={16} />
                      </span>
                      Dynamic Domain White-Label Engine
                    </h2>
                    <span className="text-[11px] font-mono text-white/45">
                      Sandbox Demo Only — instant multi-tab terminology & role morphing
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {DOMAIN_META.map((item) => {
                      const preset = presets[item.id];
                      const isSelected = domainId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setDomainId(item.id)}
                          className={`text-left p-5 rounded-2xl border transition-all duration-300 ${
                            isSelected
                              ? `${item.cardBorder} shadow-[0_10px_35px_rgba(0,0,0,0.45)]`
                              : "bg-white/[0.02] border-white/[0.08] hover:border-white/20 hover:bg-white/[0.04]"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold uppercase tracking-wider ${item.badge}`}
                            >
                              {item.icon} {preset.shortLabel}
                            </span>
                            {isSelected && (
                              <span className="w-6 h-6 rounded-full bg-white text-black flex items-center justify-center">
                                <Check size={14} strokeWidth={3} />
                              </span>
                            )}
                          </div>
                          <p className="font-black text-white text-sm tracking-tight">
                            {preset.name}
                          </p>
                          <p className="text-xs text-white/45 mt-1 leading-relaxed">
                            {preset.tagline}
                          </p>
                          <div className="mt-4 pt-3 border-t border-white/[0.07] flex flex-wrap gap-1.5 text-[10px] font-mono text-white/65">
                            <span className="px-2 py-0.5 rounded bg-black/40 border border-white/10">
                              {preset.labels.services}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-black/40 border border-white/10">
                              {preset.labels.orders}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-black/40 border border-white/10">
                              {preset.labels.roles.user} / {preset.labels.roles.manager}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </SpotlightCard>
              )}

              <SpotlightCard
                glowColor="rgba(52,211,153,0.12)"
                className="bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[1.75rem] border border-white/[0.08] shadow-xl"
              >
                <h2 className="text-base font-black uppercase tracking-wider mb-6 flex items-center gap-2.5 text-white pb-4 border-b border-white/[0.07]">
                  <span className="p-2 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-emerald-400">
                    <ShieldCheck size={16} />
                  </span>
                  Security & Governance
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <SecurityCard
                    icon={<FileKey size={20} />}
                    title="Role Access Logs"
                    value="Tracked via immutable audit records"
                    color="indigo"
                  />
                  <SecurityCard
                    icon={<ShieldAlert size={20} />}
                    title="Failed Authentications"
                    value="Zero critical breaches detected"
                    color="emerald"
                  />
                  <SecurityCard
                    icon={<Lock size={20} />}
                    title="System Governance"
                    value={`${labels.roles.superadmin} root override active`}
                    color="rose"
                  />
                </div>
              </SpotlightCard>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function StatCard({ title, value, icon, theme }) {
  const themeMap = {
    cyan: {
      iconBox: "bg-cyan-500/10 text-cyan-400 border-cyan-500/25",
      glow: "rgba(34,211,238,0.16)",
      hoverBorder: "hover:border-cyan-400/40"
    },
    indigo: {
      iconBox: "bg-indigo-500/10 text-indigo-400 border-indigo-500/25",
      glow: "rgba(129,140,248,0.16)",
      hoverBorder: "hover:border-indigo-400/40"
    },
    fuchsia: {
      iconBox: "bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/25",
      glow: "rgba(217,70,239,0.16)",
      hoverBorder: "hover:border-fuchsia-400/40"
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
      className={`bg-[#080B14]/85 backdrop-blur-2xl p-6 rounded-3xl border border-white/[0.08] ${t.hoverBorder} hover:-translate-y-1 group`}
    >
      <div className="flex justify-between items-start mb-4">
        <p className="text-[11px] font-bold text-white/45 tracking-widest uppercase">
          {title}
        </p>
        <div
          className={`p-2.5 rounded-xl border ${t.iconBox} group-hover:scale-110 transition-transform duration-300`}
        >
          {icon}
        </div>
      </div>
      <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tighter">
        {value}
      </h3>
    </SpotlightCard>
  );
}

function HealthCard({ title, value, color, icon }) {
  const colorClasses = {
    amber: "bg-amber-500/10 text-amber-300 border-amber-500/25",
    emerald: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
    rose: "bg-rose-500/10 text-rose-300 border-rose-500/25"
  };

  return (
    <div
      className={`p-5 rounded-2xl border ${
        colorClasses[color] || colorClasses.amber
      } transition-all hover:scale-[1.01]`}
    >
      <div className="flex items-center gap-2.5 mb-3">
        <span>{icon}</span>
        <p className="text-[11px] font-mono font-bold uppercase tracking-widest opacity-85">
          {title}
        </p>
      </div>
      <h3 className="text-3xl sm:text-4xl font-black text-white tracking-tighter">
        {value}
      </h3>
    </div>
  );
}

function Insight({ text, color = "cyan" }) {
  const colorClasses = {
    amber: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    emerald: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    rose: "bg-rose-500/10 text-rose-300 border-rose-500/20",
    cyan: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
    indigo: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
    fuchsia: "bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/20"
  };

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3.5 w-full rounded-xl border font-mono font-bold text-xs sm:text-sm transition-all hover:scale-[1.01] ${
        colorClasses[color] || colorClasses.cyan
      }`}
    >
      <span className="w-2 h-2 rounded-full bg-current shadow-[0_0_8px_currentColor] shrink-0" />
      {text}
    </div>
  );
}

function SecurityCard({ title, value, icon, color }) {
  const colorClasses = {
    indigo: "bg-indigo-500/10 text-indigo-400 border-indigo-500/25",
    emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
    rose: "bg-rose-500/10 text-rose-400 border-rose-500/25"
  };

  return (
    <div className="flex items-start gap-4 bg-white/[0.02] p-5 rounded-2xl border border-white/[0.08] hover:border-white/20 hover:bg-white/[0.04] transition-all duration-300 group">
      <div
        className={`p-3 rounded-xl border ${
          colorClasses[color] || colorClasses.indigo
        } group-hover:scale-110 transition-transform`}
      >
        {icon}
      </div>
      <div>
        <p className="text-sm font-black uppercase tracking-tight text-white">
          {title}
        </p>
        <p className="text-xs font-medium text-white/45 mt-1 leading-relaxed">
          {value}
        </p>
      </div>
    </div>
  );
}