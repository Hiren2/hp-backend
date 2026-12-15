import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/api";
import { getUser } from "../utils/auth";

import {
  ShoppingCart,
  Package,
  CheckCircle,
  Clock,
  TrendingUp,
  Activity,
  ArrowRight,
  XCircle,
  Sparkles,
  Rocket,
  User
} from "lucide-react";

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 70, damping: 16 }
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

export default function UserDashboard() {
  const user = getUser();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    processing: 0,
    shipped: 0,
    completed: 0,
    rejected: 0
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Good Morning";
    if (hour >= 12 && hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get("/orders/my");
        const orders = res.data || [];

        const total = orders.length;
        const pending = orders.filter((o) => o.status === "Pending").length;
        const approved = orders.filter((o) => o.status === "Approved").length;
        const processing = orders.filter((o) => o.status === "Processing").length;
        const shipped = orders.filter((o) => o.status === "Shipped").length;
        const completed = orders.filter((o) => o.status === "Completed").length;
        const rejected = orders.filter((o) => o.status === "Rejected").length;

        setStats({
          total,
          pending,
          approved,
          processing,
          shipped,
          completed,
          rejected
        });
      } catch (err) {
        console.error("USER DASHBOARD ERROR", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const validOrders = stats.total - stats.rejected;
  const completionRate =
    validOrders <= 0 ? 0 : Math.round((stats.completed / validOrders) * 100);

  const activeOrders = stats.approved + stats.processing + stats.shipped;

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-cyan-500/40 selection:text-cyan-100">
      {/* Subtle Ambient Background Orbs & Architectural Grid */}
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
        {/* Luxury Client Header */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(34,211,238,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.75)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-emerald-400" />
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> Tier 01 :: Client Node
                </div>
                <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-emerald-400/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
                    <User size={22} className="text-cyan-300" />
                  </span>
                  <span>
                    {getGreeting()},{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-emerald-300">
                      {user?.name?.split(" ")[0] || "Client"}.
                    </span>
                  </span>
                </h1>
                <p className="text-white/50 mt-2 text-sm sm:text-base font-medium max-w-xl">
                  Welcome to your personal enterprise service workspace and order tracker.
                </p>
              </div>

              <div className="bg-emerald-500/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-emerald-500/25 flex items-center gap-2.5 shrink-0 w-fit">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_#34d399]" />
                <span className="text-xs font-mono font-bold tracking-wider uppercase text-emerald-300">
                  Client Portal
                </span>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Core KPI Grid */}
        <motion.div
          variants={fadeUp}
          className="grid grid-cols-1 sm:grid-cols-3 gap-5"
        >
          <StatCard
            icon={<Clock size={20} />}
            title="Pending Orders"
            value={loading ? "—" : stats.pending}
            note="Waiting for approval"
            theme="amber"
          />
          <StatCard
            icon={<CheckCircle size={20} />}
            title="Completed Orders"
            value={loading ? "—" : stats.completed}
            note="Delivered successfully"
            theme="emerald"
          />
          <StatCard
            icon={<Package size={20} />}
            title="Total Orders"
            value={loading ? "—" : stats.total}
            note="All time requests"
            theme="cyan"
          />
        </motion.div>

        {/* Success Rate & Activity Insight Row */}
        <motion.div
          variants={fadeUp}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {/* Success Rate */}
          <SpotlightCard
            glowColor="rgba(52,211,153,0.14)"
            className="bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[1.75rem] border border-white/[0.08] shadow-xl"
          >
            <div className="flex items-center gap-2.5 mb-5">
              <div className="p-2 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-emerald-400">
                <TrendingUp size={18} />
              </div>
              <h3 className="font-black uppercase tracking-wider text-white text-sm">
                Success Rate
              </h3>
            </div>

            <div className="flex items-end gap-3 mb-4">
              <p className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-cyan-300 tracking-tighter">
                {completionRate}%
              </p>
              <span className="text-xs font-mono font-bold text-white/45 uppercase tracking-widest mb-2">
                Completion
              </span>
            </div>

            {/* Animated Neon Progress Bar */}
            <div className="w-full bg-white/[0.06] h-3 rounded-full mt-4 overflow-hidden border border-white/[0.05]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completionRate}%` }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                className="bg-gradient-to-r from-emerald-400 to-cyan-400 h-full rounded-full shadow-[0_0_20px_rgba(52,211,153,0.5)]"
              />
            </div>

            <p className="text-[11px] font-mono font-bold text-white/40 mt-4 tracking-widest uppercase">
              Based on delivered vs valid orders
            </p>
          </SpotlightCard>

          {/* Activity Insight */}
          <SpotlightCard
            glowColor="rgba(34,211,238,0.14)"
            className="bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[1.75rem] border border-white/[0.08] shadow-xl"
          >
            <div className="flex items-center gap-2.5 mb-5">
              <div className="p-2 bg-cyan-500/10 border border-cyan-500/25 rounded-xl text-cyan-400">
                <Activity size={18} />
              </div>
              <h3 className="font-black uppercase tracking-wider text-white text-sm">
                Activity Insight
              </h3>
            </div>

            <div className="space-y-3">
              {loading ? (
                <div className="animate-pulse space-y-3">
                  <div className="h-12 bg-white/[0.05] rounded-xl w-full" />
                  <div className="h-12 bg-white/[0.05] rounded-xl w-full" />
                </div>
              ) : (
                <>
                  {stats.pending > 0 && (
                    <ActivityRow
                      icon={<Clock size={16} />}
                      text={`${stats.pending} order(s) waiting for approval`}
                      color="amber"
                    />
                  )}

                  {activeOrders > 0 && (
                    <ActivityRow
                      icon={<Rocket size={16} />}
                      text={`${activeOrders} order(s) currently in progress`}
                      color="cyan"
                    />
                  )}

                  {stats.completed > 0 && (
                    <ActivityRow
                      icon={<CheckCircle size={16} />}
                      text={`${stats.completed} order(s) delivered successfully`}
                      color="emerald"
                    />
                  )}

                  {stats.rejected > 0 && (
                    <ActivityRow
                      icon={<XCircle size={16} />}
                      text={`${stats.rejected} order(s) rejected`}
                      color="rose"
                    />
                  )}

                  {stats.total === 0 && (
                    <div className="flex flex-col items-center justify-center py-6 text-white/35 border border-dashed border-white/10 rounded-2xl">
                      <Package size={30} className="mb-2 opacity-60" />
                      <p className="text-sm font-medium">No orders found yet</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Quick Navigation Action Cards */}
        <motion.div
          variants={fadeUp}
          className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1"
        >
          <Link to="/services" className="block group">
            <SpotlightCard
              glowColor="rgba(34,211,238,0.18)"
              className="bg-[#080B14]/85 backdrop-blur-2xl rounded-[1.75rem] p-6 sm:p-7 border border-white/[0.08] group-hover:border-cyan-400/45 group-hover:-translate-y-1 shadow-xl"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-4">
                  <div className="p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 group-hover:scale-110 transition-transform duration-300">
                    <ShoppingCart size={24} />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white group-hover:text-cyan-300 transition-colors">
                    Browse Services
                  </h2>
                </div>
                <ArrowRight className="text-white/30 group-hover:text-cyan-400 group-hover:translate-x-1.5 transition-all" />
              </div>
              <p className="text-sm font-medium text-white/45 pl-16">
                Explore our enterprise catalog and place new service requests.
              </p>
            </SpotlightCard>
          </Link>

          <Link to="/my-orders" className="block group">
            <SpotlightCard
              glowColor="rgba(217,70,239,0.18)"
              className="bg-[#080B14]/85 backdrop-blur-2xl rounded-[1.75rem] p-6 sm:p-7 border border-white/[0.08] group-hover:border-fuchsia-400/45 group-hover:-translate-y-1 shadow-xl"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-4">
                  <div className="p-3.5 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/25 text-fuchsia-400 group-hover:scale-110 transition-transform duration-300">
                    <Package size={24} />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white group-hover:text-fuchsia-300 transition-colors">
                    My Orders
                  </h2>
                </div>
                <ArrowRight className="text-white/30 group-hover:text-fuchsia-400 group-hover:translate-x-1.5 transition-all" />
              </div>
              <p className="text-sm font-medium text-white/45 pl-16">
                Track live fulfillment status and review your complete order history.
              </p>
            </SpotlightCard>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function StatCard({ icon, title, value, note, theme }) {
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
    }
  };
  const t = themeMap[theme] || themeMap.cyan;

  return (
    <SpotlightCard
      glowColor={t.glow}
      className={`bg-[#080B14]/85 backdrop-blur-2xl p-6 rounded-3xl border border-white/[0.08] ${t.hoverBorder} hover:-translate-y-1 group`}
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-[11px] font-bold text-white/45 uppercase tracking-widest">
          {title}
        </h3>
        <div
          className={`p-2.5 rounded-xl border ${t.iconBox} group-hover:scale-110 transition-transform duration-300`}
        >
          {icon}
        </div>
      </div>
      <p className="text-3xl sm:text-4xl font-black text-white tracking-tighter">
        {value}
      </p>
      <p className="text-xs font-medium text-white/40 mt-1.5">{note}</p>
    </SpotlightCard>
  );
}

function ActivityRow({ icon, text, color }) {
  const colorClasses = {
    amber: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    cyan: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
    emerald: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    rose: "bg-rose-500/10 text-rose-300 border-rose-500/20"
  };

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border ${
        colorClasses[color] || colorClasses.cyan
      } text-xs sm:text-sm font-mono font-bold transition-all hover:scale-[1.01]`}
    >
      <span className="shrink-0">{icon}</span>
      <span>{text}</span>
    </div>
  );
}