import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/api";
import Toast from "../components/Toast";
import useToast from "../components/useToast";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

import {
  Activity,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Briefcase,
  Sparkles,
  PieChart as PieIcon,
  BarChart3,
  Zap,
  Rocket,
  ArrowRight,
  ClipboardList
} from "lucide-react";

const COLORS_MAP = {
  Pending: "#f59e0b",
  Approved: "#22d3ee",
  Rejected: "#f43f5e"
};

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

// --- Mouse-Tracking Spotlight Glass Container ---
function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(217,70,239,0.14)"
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

// --- V25 Glowing Circular SVG Ring Gauge ---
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

export default function ManagerDashboard() {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const { toast, showToast } = useToast();

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get("/manager/stats");

      setStats(
        res.data || {
          totalOrders: 0,
          todayOrders: 0,
          pendingOrders: 0,
          approvedOrders: 0,
          rejectedOrders: 0,
          processingOrders: 0,
          shippedOrders: 0,
          completedOrders: 0
        }
      );
    } catch (err) {
      showToast("Failed to load manager dashboard", "error");
      setStats({
        totalOrders: 0,
        todayOrders: 0,
        pendingOrders: 0,
        approvedOrders: 0,
        rejectedOrders: 0,
        processingOrders: 0,
        shippedOrders: 0,
        completedOrders: 0
      });
    }
  }, [showToast]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const { pieData, barData } = useMemo(() => {
    if (!stats) return { pieData: [], barData: [] };

    const approvedTotal =
      (stats.approvedOrders || 0) +
      (stats.processingOrders || 0) +
      (stats.shippedOrders || 0) +
      (stats.completedOrders || 0);

    const rawData = [
      { name: "Pending", value: Number(stats.pendingOrders || 0) },
      { name: "Approved", value: Number(approvedTotal) },
      { name: "Rejected", value: Number(stats.rejectedOrders || 0) }
    ];

    const filteredPieData = rawData.filter((item) => item.value > 0);

    return { pieData: filteredPieData, barData: rawData };
  }, [stats]);

  if (!stats) {
    return <SkeletonManagerDashboard />;
  }

  const approvedTotal =
    (stats.approvedOrders || 0) +
    (stats.processingOrders || 0) +
    (stats.shippedOrders || 0) +
    (stats.completedOrders || 0);

  const processed = approvedTotal + (stats.rejectedOrders || 0);

  const processingRate =
    stats.totalOrders > 0
      ? Math.round((processed / stats.totalOrders) * 100)
      : 0;

  const approvalRate =
    processed > 0 ? Math.round((approvedTotal / processed) * 100) : 0;

  const workload =
    stats.pendingOrders === 0
      ? "Low"
      : stats.pendingOrders <= 5
      ? "Medium"
      : "High";

  const workloadColor =
    workload === "Low"
      ? "text-emerald-400"
      : workload === "Medium"
      ? "text-amber-400"
      : "text-rose-400";

  const tabs = [
    { id: "overview", label: "Overview", icon: <Activity size={14} /> },
    { id: "analytics", label: "Analytics", icon: <BarChart3 size={14} /> },
    { id: "insights", label: "Smart Insights", icon: <Zap size={14} /> }
  ];

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-fuchsia-500/40 selection:text-fuchsia-100">
      <Toast message={toast.message} type={toast.type} />

      {/* Subtle Ambient Background Orbs & Architectural Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-fuchsia-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-cyan-600/10 rounded-full blur-[160px]" />
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="relative z-10 max-w-7xl mx-auto pt-8 px-4 pb-16 space-y-6"
      >
        {/* V25 Liquid Glass Command Header + Talmo Pill Switcher */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(217,70,239,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.75)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-fuchsia-500 via-white to-cyan-400" />
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/25 text-fuchsia-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> Tier 02 :: Manager Node
                </div>
                <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-fuchsia-500/20 to-cyan-400/20 border border-fuchsia-400/30 flex items-center justify-center shrink-0">
                    <Rocket size={22} className="text-fuchsia-300" />
                  </span>
                  MANAGER{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-cyan-300">
                    OPERATIONS.
                  </span>
                </h1>
                <p className="text-white/50 mt-2 text-sm sm:text-base font-medium max-w-xl">
                  Real-time order pipeline monitoring, queue velocity, and operational throughput.
                </p>
              </div>

              {/* Talmo Instant Pill Switcher + Manage Orders Jump */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center p-1.5 rounded-full bg-black/60 border border-white/[0.08] backdrop-blur-xl">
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
                            layoutId="managerDashPill"
                            transition={{
                              type: "spring",
                              stiffness: 350,
                              damping: 30
                            }}
                            className="absolute inset-0 rounded-full bg-gradient-to-r from-fuchsia-300 via-white to-cyan-300 shadow-[0_0_20px_rgba(217,70,239,0.4)]"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-1.5">
                          {tab.icon} {tab.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <Link
                  to="/manager/orders"
                  className="px-5 py-2.5 rounded-full bg-white/[0.05] hover:bg-fuchsia-400 hover:text-black border border-white/15 hover:border-fuchsia-400 text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2"
                >
                  <ClipboardList size={14} /> Queue <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Core KPI Grid */}
        <motion.div
          variants={fadeUp}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <StatCard
            title="Total Orders"
            value={stats.totalOrders}
            icon={<Activity size={20} />}
            theme="cyan"
          />
          <StatCard
            title="Today's Orders"
            value={stats.todayOrders}
            icon={<TrendingUp size={20} />}
            theme="emerald"
          />
          <StatCard
            title="Pending Orders"
            value={stats.pendingOrders}
            icon={<AlertTriangle size={20} />}
            theme="amber"
          />
          <StatCard
            title="Processed Orders"
            value={processed}
            icon={<CheckCircle size={20} />}
            theme="fuchsia"
          />
        </motion.div>

        {/* Instant Morphing Tab Content */}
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
              {/* Left: Workload + Throughput Cards */}
              <div className="lg:col-span-6 space-y-5">
                <GlassCard
                  title="Current Workload"
                  icon={<Briefcase size={18} className={workloadColor} />}
                >
                  <div className="flex items-end gap-3 mt-2">
                    <h2
                      className={`text-4xl sm:text-5xl font-black tracking-tighter ${workloadColor}`}
                    >
                      {workload}
                    </h2>
                    <span className="mb-1.5 text-[11px] font-mono font-bold text-white/60 bg-white/[0.05] border border-white/10 px-2.5 py-0.5 rounded-full uppercase">
                      Queue Status
                    </span>
                  </div>
                  <p className="text-white/45 mt-2 text-xs sm:text-sm font-medium">
                    Calculated from active pending order queue
                  </p>
                </GlassCard>

                <GlassCard
                  title="Pending vs Processed"
                  icon={<Clock size={18} className="text-cyan-400" />}
                >
                  <div className="flex items-baseline gap-2.5 mt-2">
                    <h2 className="text-4xl sm:text-5xl font-black text-amber-400 tracking-tighter">
                      {stats.pendingOrders}
                    </h2>
                    <span className="text-2xl font-black text-white/25">/</span>
                    <h2 className="text-4xl sm:text-5xl font-black text-cyan-300 tracking-tighter">
                      {processed}
                    </h2>
                  </div>
                  <p className="text-white/45 mt-2 text-xs sm:text-sm font-medium">
                    Total operational throughput ratio
                  </p>
                </GlassCard>
              </div>

              {/* Right: V25 Dual Circular SVG Gauges */}
              <SpotlightCard
                glowColor="rgba(34,211,238,0.14)"
                className="lg:col-span-6 bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[1.75rem] border border-white/[0.08] shadow-xl flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-fuchsia-500/10 border border-fuchsia-500/25 rounded-xl text-fuchsia-400">
                      <Zap size={18} />
                    </div>
                    <h3 className="font-black uppercase tracking-wider text-white text-sm">
                      Velocity Gauges
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE SYNC
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 py-2">
                  <CircularGauge
                    percentage={processingRate}
                    label="Processed"
                    sublabel="Queue Clearance"
                    gradId="mgrProcGrad"
                    fromColor="#E879F9"
                    toColor="#22D3EE"
                  />
                  <CircularGauge
                    percentage={approvalRate}
                    label="Approved"
                    sublabel="Approval Ratio"
                    gradId="mgrApprGrad"
                    fromColor="#22D3EE"
                    toColor="#34D399"
                  />
                </div>

                <div className="mt-6 pt-5 border-t border-white/[0.07] flex items-center justify-between text-xs font-mono text-white/45">
                  <span>Pending Queue: {stats.pendingOrders}</span>
                  <button
                    onClick={() => setActiveTab("analytics")}
                    className="text-cyan-300 hover:text-cyan-200 font-bold flex items-center gap-1"
                  >
                    View Charts <ArrowRight size={13} />
                  </button>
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
              {/* Pie Chart */}
              <SpotlightCard
                glowColor="rgba(34,211,238,0.14)"
                className="bg-[#080B14]/85 backdrop-blur-2xl p-6 rounded-[1.75rem] border border-white/[0.08] shadow-xl"
              >
                <h2 className="text-base font-black uppercase tracking-wider mb-6 flex items-center gap-2.5 text-white">
                  <span className="p-2 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
                    <PieIcon size={16} />
                  </span>
                  Order Distribution
                </h2>

                {pieData.length === 0 ? (
                  <div className="h-[260px] flex items-center justify-center text-white/35 text-sm font-medium border border-dashed border-white/10 rounded-2xl">
                    No orders data available to display
                  </div>
                ) : (
                  <div className="w-full h-[260px]">
                    <ResponsiveContainer width="100%" height={260}>
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={95}
                          paddingAngle={6}
                          isAnimationActive={false}
                          label={{
                            fontSize: 12,
                            fill: "#94a3b8",
                            fontWeight: 700
                          }}
                        >
                          {pieData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS_MAP[entry.name]}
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
                  </div>
                )}
              </SpotlightCard>

              {/* Bar Chart */}
              <SpotlightCard
                glowColor="rgba(217,70,239,0.14)"
                className="bg-[#080B14]/85 backdrop-blur-2xl p-6 rounded-[1.75rem] border border-white/[0.08] shadow-xl"
              >
                <h2 className="text-base font-black uppercase tracking-wider mb-6 flex items-center gap-2.5 text-white">
                  <span className="p-2 bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-xl text-fuchsia-400">
                    <BarChart3 size={16} />
                  </span>
                  Order Insights
                </h2>

                {barData.every((d) => d.value === 0) ? (
                  <div className="h-[260px] flex items-center justify-center text-white/35 text-sm font-medium border border-dashed border-white/10 rounded-2xl">
                    No orders data available to display
                  </div>
                ) : (
                  <div className="w-full h-[260px]">
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart
                        data={barData}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#ffffff"
                          strokeOpacity={0.06}
                        />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                            fontWeight: 600
                          }}
                          dy={10}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{
                            fill: "#94a3b8",
                            fontSize: 12,
                            fontWeight: 600
                          }}
                        />
                        <Tooltip
                          cursor={{ fill: "#ffffff", opacity: 0.04 }}
                          contentStyle={{
                            borderRadius: "14px",
                            border: "1px solid rgba(255,255,255,0.12)",
                            boxShadow: "0 15px 40px rgba(0,0,0,0.8)",
                            fontSize: "13px",
                            backgroundColor: "#090D18",
                            color: "#f8fafc"
                          }}
                          itemStyle={{ fontWeight: "bold", color: "#e879f9" }}
                        />
                        <Bar
                          dataKey="value"
                          radius={[8, 8, 0, 0]}
                          maxBarSize={48}
                          isAnimationActive={false}
                        >
                          {barData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS_MAP[entry.name]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </SpotlightCard>
            </motion.div>
          )}

          {activeTab === "insights" && (
            <motion.div
              key="insights"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <SpotlightCard className="bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[1.75rem] border border-white/[0.08] shadow-xl">
                <h2 className="text-base font-black uppercase tracking-wider mb-5 flex items-center gap-2.5 text-white">
                  <span className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
                    <Zap size={16} />
                  </span>
                  Smart Insights
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <Insight
                    text={`${stats.pendingOrders} Pending`}
                    color="amber"
                  />
                  <Insight
                    text={`${approvedTotal} Approved`}
                    color="emerald"
                  />
                  <Insight
                    text={`${stats.rejectedOrders} Rejected`}
                    color="rose"
                  />
                  <Insight text={`${processed} Processed`} color="cyan" />
                  <Insight
                    text={`Today: ${stats.todayOrders}`}
                    color="indigo"
                  />
                  <Insight
                    text={`Workload: ${workload}`}
                    color={
                      workload === "Low"
                        ? "emerald"
                        : workload === "Medium"
                        ? "amber"
                        : "rose"
                    }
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

// --- SUB-COMPONENTS ---

function StatCard({ title, value, icon, theme }) {
  const themeMap = {
    cyan: {
      iconBox: "bg-cyan-500/10 text-cyan-400 border-cyan-500/25",
      glow: "rgba(34,211,238,0.16)",
      hoverBorder: "hover:border-cyan-400/40"
    },
    emerald: {
      iconBox: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
      glow: "rgba(52,211,153,0.16)",
      hoverBorder: "hover:border-emerald-400/40"
    },
    amber: {
      iconBox: "bg-amber-500/10 text-amber-400 border-amber-500/25",
      glow: "rgba(245,158,11,0.16)",
      hoverBorder: "hover:border-amber-400/40"
    },
    fuchsia: {
      iconBox: "bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/25",
      glow: "rgba(217,70,239,0.16)",
      hoverBorder: "hover:border-fuchsia-400/40"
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

function GlassCard({ title, icon, children }) {
  return (
    <SpotlightCard className="bg-[#080B14]/85 backdrop-blur-2xl p-6 rounded-[1.75rem] border border-white/[0.08] hover:border-white/20 hover:-translate-y-0.5">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <p className="text-[11px] font-bold text-white/50 uppercase tracking-widest">
          {title}
        </p>
      </div>
      <div>{children}</div>
    </SpotlightCard>
  );
}

function Insight({ text, color = "cyan" }) {
  const colorClasses = {
    cyan: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
    indigo: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
    amber: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    emerald: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    rose: "bg-rose-500/10 text-rose-300 border-rose-500/20"
  };

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3.5 w-full rounded-xl border font-mono font-bold text-xs sm:text-sm transition-all hover:scale-[1.01] ${
        colorClasses[color] || colorClasses.cyan
      }`}
    >
      <span className="w-2 h-2 rounded-full bg-current shadow-[0_0_8px_currentColor]" />
      {text}
    </div>
  );
}

function SkeletonManagerDashboard() {
  return (
    <div className="min-h-screen bg-[#030308] pt-8 px-4 pb-12">
      <div className="max-w-7xl mx-auto space-y-6 w-full">
        <div className="h-32 bg-white/[0.04] border border-white/[0.06] animate-pulse rounded-[2rem] w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-32 bg-white/[0.04] border border-white/[0.06] animate-pulse rounded-3xl"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="h-36 bg-white/[0.04] border border-white/[0.06] animate-pulse rounded-[1.75rem]" />
          <div className="h-36 bg-white/[0.04] border border-white/[0.06] animate-pulse rounded-[1.75rem]" />
        </div>
      </div>
    </div>
  );
}